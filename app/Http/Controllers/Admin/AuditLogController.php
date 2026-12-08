<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Tenant;
use App\Support\Present;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    /** The part of an action before the dot. */
    private const CATEGORIES = ['tenant', 'subscription', 'booking', 'payment', 'deposit', 'document', 'invoice', 'inspection', 'maintenance', 'whatsapp'];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'category' => ['nullable', 'in:'.implode(',', self::CATEGORIES)],
            'tenant' => ['nullable', 'integer'],
        ]);

        $page = AuditLog::query()->with(['actor:id,name', 'admin:id,name'])
            ->when($filters['category'] ?? null, fn (Builder $q, string $c) => $q->whereLike('action', "{$c}.%"))
            ->when($filters['tenant'] ?? null, fn (Builder $q, int|string $id) => $q->where('tenant_id', $id))
            ->latest('id')->paginate(30);
        $stores = Tenant::query()->whereIn('id', $page->getCollection()->pluck('tenant_id')->filter())->pluck('name', 'id');

        return response()->json([
            'categories' => self::CATEGORIES,
            'logs' => $page->through(fn (AuditLog $log) => self::present($log, $stores[$log->tenant_id] ?? null)),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public static function present(AuditLog $log, ?string $store = null): array
    {
        return [
            'id' => $log->id,
            'at' => Present::platformTime($log->created_at),
            'action' => $log->action,
            'actor' => $log->admin->name ?? $log->actor->name ?? $log->actor_label ?? '-',
            'store' => $log->tenant_id ? ['id' => $log->tenant_id, 'name' => $store ?? '-'] : null,
            'changes' => $log->changes,
            'ip' => $log->ip_address,
        ];
    }
}
