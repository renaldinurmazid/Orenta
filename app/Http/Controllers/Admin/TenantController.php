<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\TenantStatus;
use App\Enums\VehicleStatus;
use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\TenantMember;
use App\Models\Vehicle;
use App\Models\WhatsappMessage;
use App\Services\AuditLogger;
use App\Services\SubscriptionReminderService;
use App\Services\SubscriptionService;
use App\Support\Present;
use App\Support\StoreCode;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Super Admin tenant management. Runs without a tenant context, so every
 * query here is explicit about which tenant it touches.
 */
class TenantController extends Controller
{
    public function index(Request $request, SubscriptionReminderService $reminders): JsonResponse
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(TenantStatus::class)],
        ]);

        $vehicleCounts = Vehicle::query()->selectRaw('tenant_id, COUNT(*) as total')->groupBy('tenant_id')->pluck('total', 'tenant_id');
        $bookingCounts = Booking::query()->selectRaw('tenant_id, COUNT(*) as total')->groupBy('tenant_id')->pluck('total', 'tenant_id');

        return response()->json([
            'tenants' => Tenant::query()->with(['members' => fn ($q) => $q->where('role', 'owner')->with('user:id,name,email,phone')])
                ->when($filters['q'] ?? null, fn (Builder $query, string $q) => $query->where(fn (Builder $w) => $w
                    ->whereLike('name', "%{$q}%")
                    ->orWhereLike('store_code', "%{$q}%")
                    ->orWhereHas('members.user', fn (Builder $u) => $u->whereLike('name', "%{$q}%")->orWhereLike('phone', "%{$q}%"))))
                ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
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

    public function show(Tenant $tenant, SubscriptionReminderService $reminders): JsonResponse
    {
        $bookings = Booking::query()->where('tenant_id', $tenant->id);
        $byStatus = (clone $bookings)->toBase()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');
        $vehicles = Vehicle::query()->where('tenant_id', $tenant->id);
        $lastBooking = (clone $bookings)->latest()->first();

        return response()->json([
            'tenant' => [
                'id' => $tenant->id,
                'name' => $tenant->name,
                'store_code' => $tenant->store_code,
                'status' => $tenant->status->value,
                'status_label' => $tenant->status->label(),
                'billing' => $tenant->isSuspendedForBilling(),
                'address' => $tenant->address,
                'contact_phone' => $tenant->contact_phone,
                'whatsapp_number' => $tenant->whatsapp_number,
                // Only whether one is set: the token itself never leaves the server.
                'own_whatsapp_token' => filled($tenant->getRawOriginal('fonnte_token')),
                'timezone' => $tenant->timezone,
                'portal_url' => $tenant->portalUrl(),
                'created_at' => Present::time($tenant, $tenant->created_at),
                'trial_ends_at' => Present::time($tenant, $tenant->trial_ends_at),
                'subscription_ends_at' => Present::time($tenant, $tenant->subscription_ends_at),
                'can_remind' => $reminders->canRemind($tenant),
                'last_reminder' => $this->lastReminder($tenant),
            ],
            'members' => $tenant->members()->with('user')->orderBy('id')->get()->map(fn (TenantMember $m) => [
                'id' => $m->id,
                'name' => $m->user->name,
                'phone' => $m->user->phone,
                'role' => $m->role->value,
                'verified' => $m->user->hasVerifiedPhone(),
            ])->all(),
            'stats' => [
                'vehicles' => (clone $vehicles)->count(),
                'active_vehicles' => $vehicles->where('status', VehicleStatus::Active)->count(),
                'customers' => Customer::query()->where('tenant_id', $tenant->id)->count(),
                'bookings' => (int) $byStatus->sum(),
                'booking_value' => (int) (clone $bookings)
                    ->whereNotIn('status', [BookingStatus::Cancelled, BookingStatus::Rejected, BookingStatus::Expired])
                    ->sum('total_amount'),
                'last_booking_at' => Present::time($tenant, $lastBooking?->getAttribute('created_at')),
                'by_status' => collect(BookingStatus::cases())
                    ->map(fn (BookingStatus $s) => ['label' => $s->label(), 'total' => (int) ($byStatus[$s->value] ?? 0)])
                    ->filter(fn (array $row) => $row['total'] > 0)->values()->all(),
            ],
            'invoices' => $tenant->subscriptionInvoices()->with('latestPayment')->latest('id')->limit(12)->get()
                ->map(fn (SubscriptionInvoice $i) => Present::subscriptionInvoice($tenant, $i))->all(),
            'activity' => AuditLog::query()->with(['actor:id,name', 'admin:id,name'])->where('tenant_id', $tenant->id)->latest('id')->limit(15)->get()
                ->map(fn (AuditLog $log) => AuditLogController::present($log, $tenant->name))->all(),
        ]);
    }

    public function remind(Request $request, Tenant $tenant, SubscriptionService $subscriptions, SubscriptionReminderService $reminders, AuditLogger $audit): JsonResponse
    {
        $message = $reminders->sendNow($subscriptions->enforce($tenant));

        if ($message === null) {
            return response()->json(['message' => 'Tidak ada yang bisa diingatkan: toko ini tidak punya tagihan berjalan atau nomornya tidak valid.'], 422);
        }

        $audit->record('subscription.reminder_sent', $tenant, ['template' => $message->template], $request->user());

        return response()->json(['message' => "Pengingat untuk {$tenant->name} masuk antrean WhatsApp."]);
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

    public function update(Request $request, Tenant $tenant, AuditLogger $audit, SubscriptionService $subscriptions): JsonResponse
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
            return response()->json(['message' => 'Masa aktif toko sudah habis, sehingga toko tetap ditangguhkan menunggu pembayaran.']);
        }

        return response()->json(['message' => 'Tenant diperbarui.']);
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
