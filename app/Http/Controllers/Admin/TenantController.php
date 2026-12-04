<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TenantStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Tenant;
use App\Models\Vehicle;
use App\Models\WhatsappMessage;
use App\Services\AuditLogger;
use App\Services\SubscriptionReminderService;
use App\Services\SubscriptionService;
use App\Support\Present;
use App\Support\StoreCode;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Super Admin tenant management. Runs without a tenant context, so every
 * query here is explicit about which tenant it touches.
 */
class TenantController extends Controller
{
    public function index(SubscriptionReminderService $reminders): Response
    {
        $vehicleCounts = Vehicle::query()->selectRaw('tenant_id, COUNT(*) as total')->groupBy('tenant_id')->pluck('total', 'tenant_id');
        $bookingCounts = Booking::query()->selectRaw('tenant_id, COUNT(*) as total')->groupBy('tenant_id')->pluck('total', 'tenant_id');

        return Inertia::render('admin/tenants', [
            'tenants' => Tenant::query()->with(['members' => fn ($q) => $q->where('role', 'owner')->with('user:id,name,email,phone')])
                ->latest('id')->paginate(20)
                ->through(fn (Tenant $t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'store_code' => $t->store_code,
                    'status' => $t->status->value,
                    'billing' => $t->isSuspendedForBilling(),
                    'ends_at' => Present::time($t, $t->accessEndsAt()),
                    'can_remind' => $reminders->canRemind($t),
                    'last_reminder' => $this->lastReminder($t),
                    'created_at' => $t->created_at->toIso8601String(),
                    'owner' => $t->members->first()?->user?->only(['name', 'email', 'phone']),
                    'vehicles' => (int) ($vehicleCounts[$t->id] ?? 0),
                    'bookings' => (int) ($bookingCounts[$t->id] ?? 0),
                    'portal_url' => $t->portalUrl(),
                ]),
            'statuses' => collect(TenantStatus::cases())->map(fn ($s) => ['value' => $s->value, 'label' => $s->label()]),
        ]);
    }

    public function remind(Request $request, Tenant $tenant, SubscriptionService $subscriptions, SubscriptionReminderService $reminders, AuditLogger $audit): RedirectResponse
    {
        $message = $reminders->sendNow($subscriptions->enforce($tenant));

        if ($message === null) {
            $this->flash('error', 'Tidak ada yang bisa diingatkan: toko ini tidak punya tagihan berjalan, buktinya sedang menunggu verifikasi, atau nomornya tidak valid.');

            return back();
        }

        $audit->record('subscription.reminder_sent', $tenant, ['template' => $message->template], $request->user());
        $this->flash('success', "Pengingat untuk {$tenant->name} masuk antrean WhatsApp.");

        return back();
    }

    /**
     * @return array<string, mixed>|null
     */
    private function lastReminder(Tenant $tenant): ?array
    {
        $message = WhatsappMessage::query()->where('tenant_id', $tenant->id)->where('template', 'like', 'subscription%')->latest('id')->first();

        return $message ? [
            'at' => Present::time($tenant, $message->created_at),
            'status' => $message->status->label(),
            'error' => $message->last_error,
        ] : null;
    }

    public function update(Request $request, Tenant $tenant, AuditLogger $audit, SubscriptionService $subscriptions): RedirectResponse
    {
        $request->merge(['store_code' => StoreCode::normalize($request->input('store_code', $tenant->store_code))]);

        $data = $request->validate([
            'status' => ['required', Rule::enum(TenantStatus::class)],
            'store_code' => ['required', 'regex:'.StoreCode::PATTERN, ...StoreCode::availableRules($tenant->id)],
        ], ['store_code.unique' => 'Kode toko sudah dipakai tenant lain.']);

        $before = $tenant->only(['status', 'store_code']);
        $changes = $this->statusChanges($tenant, TenantStatus::from($data['status']), $subscriptions);

        DB::transaction(fn () => $tenant->update([...$data, ...$changes]));
        $audit->record('tenant.updated_by_super_admin', $tenant, ['before' => array_map(fn ($v) => $v instanceof \BackedEnum ? $v->value : $v, $before), 'after' => $data], $request->user());

        // Reopening a store whose period is over puts it straight back behind the payment page.
        if ($changes !== [] && $tenant->isActive() && ! $subscriptions->enforce($tenant)->isActive()) {
            $this->flash('info', 'Masa aktif toko sudah habis, sehingga toko tetap ditangguhkan menunggu pembayaran.');
        } else {
            $this->flash('success', 'Tenant diperbarui.');
        }

        return back();
    }

    /**
     * Reopening never grants free time: a store with a trial or subscription on
     * record returns to it. "Trial" on a store without either starts a new trial.
     *
     * @return array<string, mixed>
     */
    private function statusChanges(Tenant $tenant, TenantStatus $status, SubscriptionService $subscriptions): array
    {
        if ($status === $tenant->status) {
            return [];
        }

        $changes = ['status' => $status, 'suspension_reason' => null];

        if (! in_array($status, [TenantStatus::Trial, TenantStatus::Active], true)) {
            return $changes;
        }

        if ($tenant->subscription_ends_at !== null) {
            return [...$changes, 'status' => TenantStatus::Active];
        }

        if ($tenant->trial_ends_at !== null) {
            return [...$changes, 'status' => TenantStatus::Trial];
        }

        return $status === TenantStatus::Trial ? [...$changes, ...$subscriptions->trialAttributes($tenant->timezone)] : $changes;
    }
}
