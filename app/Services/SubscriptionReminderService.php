<?php

namespace App\Services;

use App\Enums\MemberRole;
use App\Enums\SubscriptionInvoiceStatus;
use App\Enums\TenantStatus;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\WhatsappMessage;
use App\Services\Whatsapp\WhatsappService;
use Carbon\CarbonImmutable;
use InvalidArgumentException;

/**
 * WhatsApp reminders from the platform to a store's owner about its trial or
 * subscription. Nothing is sent while a payment proof is waiting to be checked.
 */
class SubscriptionReminderService
{
    public function __construct(
        private readonly WhatsappService $whatsapp,
        private readonly SubscriptionService $subscriptions,
    ) {}

    /**
     * The scheduled reminder: once per step in `billing.reminder_days`, once
     * after suspension, and only during the day in the store's timezone.
     */
    public function sendDue(Tenant $tenant): ?WhatsappMessage
    {
        [$from, $until] = config('billing.reminder_hours');
        $hour = $tenant->toLocal(now())->hour;

        if ($hour < $from || $hour >= $until || ($reminder = $this->reminderFor($tenant)) === null) {
            return null;
        }

        if ($reminder['template'] === 'subscription_suspended') {
            $step = 'suspended';
        } else {
            // The nearest step not yet passed, so a day the scheduler missed is caught up once.
            $steps = array_filter((array) config('billing.reminder_days'), fn (int $d) => $d >= $reminder['days_left']);

            if ($steps === []) {
                return null;
            }

            $step = 'h'.min($steps);
        }

        return $this->deliver($tenant, $reminder, "subscription:{$reminder['end']->format('Ymd')}:{$step}");
    }

    /**
     * A reminder the Super Admin sends by hand, at any hour. A double click
     * within the same minute is one message.
     */
    public function sendNow(Tenant $tenant): ?WhatsappMessage
    {
        $reminder = $this->reminderFor($tenant);

        return $reminder === null ? null : $this->deliver($tenant, $reminder, 'subscription:manual:'.intdiv(now()->getTimestamp(), 60));
    }

    public function canRemind(Tenant $tenant): bool
    {
        return $this->reminderFor($tenant) !== null;
    }

    /**
     * What the store should be reminded of right now, if anything.
     *
     * @return array{template: string, end: CarbonImmutable, days_left: int, invoice: SubscriptionInvoice|null}|null
     */
    private function reminderFor(Tenant $tenant): ?array
    {
        $suspended = $tenant->isSuspendedForBilling();

        if (! $suspended && ! $tenant->isActive()) {
            return null;
        }

        $end = $suspended ? ($tenant->subscription_ends_at ?? $tenant->trial_ends_at) : $tenant->accessEndsAt();

        if ($end === null) {
            return null;
        }

        $invoice = $this->subscriptions->openInvoice($tenant);

        if ($invoice?->status === SubscriptionInvoiceStatus::Pending) {
            return null;
        }

        $daysLeft = $tenant->daysUntil($end);

        // A paid subscriber with no open invoice owes nothing yet.
        if (! $suspended && ($daysLeft < 0 || ($invoice === null && $tenant->status === TenantStatus::Active))) {
            return null;
        }

        return [
            'template' => $suspended ? 'subscription_suspended' : ($invoice ? 'subscription_due' : 'subscription_trial_ending'),
            'end' => $tenant->toLocal($end),
            'days_left' => $daysLeft,
            'invoice' => $invoice,
        ];
    }

    /**
     * @param  array{template: string, end: CarbonImmutable, days_left: int, invoice: SubscriptionInvoice|null}  $reminder
     */
    private function deliver(Tenant $tenant, array $reminder, string $key): ?WhatsappMessage
    {
        $owner = $tenant->members()->where('role', MemberRole::Owner)->with('user')->first()?->user;
        // The owner pays; the store's public numbers are only a fallback.
        $recipient = $owner?->phone ?: ($tenant->whatsapp_number ?: $tenant->contact_phone);

        if (blank($recipient)) {
            return null;
        }

        try {
            return $this->whatsapp->send(
                $tenant,
                $recipient,
                $reminder['template'],
                [
                    'name' => $owner->name ?? $tenant->name,
                    'store' => $tenant->name,
                    'invoice' => $reminder['invoice']?->number,
                    'amount' => 'Rp '.number_format($reminder['invoice']->amount ?? config('billing.price'), 0, ',', '.'),
                    'when' => match ($reminder['days_left']) {
                        0 => 'hari ini',
                        1 => 'besok',
                        default => "{$reminder['days_left']} hari lagi",
                    },
                    'date' => $reminder['end']->settings(['locale' => 'id'])->translatedFormat('j F Y'),
                    'link' => route('billing.index'),
                ],
                $key,
                $reminder['invoice'],
            );
        } catch (InvalidArgumentException) {
            // The saved number is not a valid WhatsApp number; nothing to send to.
            return null;
        }
    }
}
