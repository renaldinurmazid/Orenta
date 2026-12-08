<?php

namespace App\Services;

use App\Enums\SubscriptionInvoiceStatus;
use App\Enums\TenantStatus;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Services\Telegram\TelegramNotifier;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Trial, monthly invoices and suspension. Payments are handled by SubscriptionPaymentService.
 *
 * Billing dates are whole days in the store's timezone, counted from the anchor
 * (the day the subscription started): the 31st falls back to the last day of a
 * shorter month and returns to the 31st afterwards.
 */
class SubscriptionService
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly TelegramNotifier $telegram,
    ) {}

    /**
     * @return array{status: TenantStatus, trial_ends_at: CarbonImmutable}
     */
    public function trialAttributes(string $timezone = 'Asia/Jakarta'): array
    {
        return [
            'status' => TenantStatus::Trial,
            'trial_ends_at' => $this->endOfDay(now()->setTimezone($timezone)->addDays(config('billing.trial_days'))),
        ];
    }

    /**
     * Whether an open store is still entitled to be open.
     */
    public function covers(Tenant $tenant): bool
    {
        if (! $tenant->isActive()) {
            return false;
        }

        $end = $tenant->accessEndsAt();

        return $end === null || now()->lte($end);
    }

    /**
     * Suspend the store if its trial or paid period is over. Called on every
     * merchant and portal request as well as by the scheduler, so a store is
     * locked on time even when the scheduler is late.
     */
    public function enforce(Tenant $tenant): Tenant
    {
        if (! $tenant->isActive() || $this->covers($tenant)) {
            return $tenant;
        }

        DB::transaction(function () use ($tenant) {
            $locked = $this->lock($tenant->id);

            if (! $locked->isActive() || $this->covers($locked)) {
                return;
            }

            $endedAt = $locked->accessEndsAt()?->toIso8601String();
            $locked->update(['status' => TenantStatus::Suspended, 'suspension_reason' => Tenant::SUSPENDED_FOR_BILLING]);
            $this->audit->record('subscription.suspended', $locked, ['ended_at' => $endedAt], actorLabel: 'system');
        });

        return $tenant->refresh();
    }

    public function openInvoice(Tenant $tenant): ?SubscriptionInvoice
    {
        return $tenant->subscriptionInvoices()->where('status', '!=', SubscriptionInvoiceStatus::Paid)->latest('id')->first();
    }

    /**
     * The store asks to subscribe by itself during the trial or once locked.
     * After that, invoices are issued automatically.
     */
    public function canSubscribe(Tenant $tenant): bool
    {
        return $tenant->status === TenantStatus::Trial || $tenant->isSuspendedForBilling();
    }

    /**
     * Return the unpaid invoice, creating it if there is none. A store never has
     * two, so unpaid months do not pile up while it is suspended.
     */
    public function issueInvoice(Tenant $tenant): SubscriptionInvoice
    {
        return DB::transaction(function () use ($tenant) {
            $locked = $this->lock($tenant->id);

            if ($open = $this->openInvoice($locked)) {
                return $open;
            }

            $end = $locked->subscription_ends_at ?? $locked->trial_ends_at;

            $invoice = SubscriptionInvoice::create([
                'tenant_id' => $locked->id,
                'number' => 'SUB-'.now()->format('Ym').'-'.strtoupper(Str::random(6)),
                'amount' => config('billing.price'),
                'due_at' => $end?->isFuture() ? $end : $this->endOfDay(now()->setTimezone($locked->timezone)),
            ]);

            $this->audit->record('subscription.invoice_issued', $invoice, ['number' => $invoice->number, 'amount' => $invoice->amount]);

            return $invoice;
        });
    }

    /**
     * Issue next month's invoice once a paid period is close to ending.
     */
    public function issueRenewalIfDue(Tenant $tenant): ?SubscriptionInvoice
    {
        $end = $tenant->subscription_ends_at;

        if ($tenant->status !== TenantStatus::Active || $end === null || $tenant->daysUntil($end) > config('billing.invoice_lead_days')) {
            return null;
        }

        return $this->issueInvoice($tenant);
    }

    /**
     * Settle an invoice and add one month. Paying before the current period ends
     * continues from that end (no days are lost). Paying after it starts a new
     * subscription on the payment day, which becomes the billing date.
     *
     * Returns false when the invoice was already paid.
     */
    public function markPaid(SubscriptionInvoice $invoice, CarbonImmutable $paidAt): bool
    {
        return DB::transaction(function () use ($invoice, $paidAt) {
            $tenant = $this->lock($invoice->tenant_id);
            $locked = SubscriptionInvoice::query()->lockForUpdate()->findOrFail($invoice->id);

            if ($locked->status === SubscriptionInvoiceStatus::Paid) {
                return false;
            }

            $end = $tenant->subscription_ends_at ?? $tenant->trial_ends_at;

            if ($end !== null && $paidAt->lte($end)) {
                $renewing = $tenant->subscription_ends_at !== null;
                $anchor = $renewing ? $tenant->subscription_anchor_at : $end;
                $cycles = $renewing ? $tenant->subscription_cycles : 0;
                $start = $end;
            } else {
                $anchor = $this->endOfDay($paidAt->setTimezone($tenant->timezone));
                $cycles = 0;
                $start = $paidAt;
            }

            $periodEnd = $anchor->setTimezone($tenant->timezone)->addMonthsNoOverflow($cycles + 1)->utc();

            $locked->update([
                'status' => SubscriptionInvoiceStatus::Paid,
                'period_start' => $start,
                'period_end' => $periodEnd,
                'paid_at' => $paidAt,
            ]);

            $tenant->fill([
                'subscription_anchor_at' => $anchor,
                'subscription_cycles' => $cycles + 1,
                'subscription_ends_at' => $periodEnd,
            ]);

            // Paying lifts a billing lock only, never a Super Admin suspension.
            if ($tenant->isActive() || $tenant->isSuspendedForBilling()) {
                $tenant->fill(['status' => TenantStatus::Active, 'suspension_reason' => null]);
            }

            $tenant->save();

            $this->audit->record('subscription.paid', $locked, ['number' => $locked->number, 'period_end' => $periodEnd->toIso8601String()], actorLabel: 'midtrans');
            $this->telegram->subscriptionPaid($locked);

            return true;
        });
    }

    private function lock(int $tenantId): Tenant
    {
        return Tenant::query()->lockForUpdate()->findOrFail($tenantId);
    }

    private function endOfDay(CarbonImmutable $local): CarbonImmutable
    {
        return $local->endOfDay()->startOfSecond()->utc();
    }
}
