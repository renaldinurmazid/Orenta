<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TenantMember;
use App\Models\User;
use App\Support\Present;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Read-only directory of merchant accounts. Platform admins live in their own table.
 */
class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', 'in:unverified,without_store'],
        ]);
        $type = $filters['type'] ?? null;

        return response()->json([
            'users' => User::query()->with('memberships.tenant:id,name')
                ->when($filters['q'] ?? null, fn (Builder $query, string $q) => $query->where(fn (Builder $w) => $w
                    ->whereLike('name', "%{$q}%")->orWhereLike('phone', "%{$q}%")->orWhereLike('email', "%{$q}%")))
                ->when($type === 'unverified', fn (Builder $query) => $query->whereNull('phone_verified_at'))
                // Signed up but never created a store: registrations that stalled.
                ->when($type === 'without_store', fn (Builder $query) => $query->whereDoesntHave('memberships'))
                ->latest('id')->paginate(20)
                ->through(fn (User $u) => [
                    'id' => $u->id,
                    'name' => $u->name,
                    'phone' => $u->phone,
                    'email' => $u->email,
                    'verified' => $u->hasVerifiedPhone(),
                    'stores' => $u->memberships->map(fn (TenantMember $m) => [
                        'id' => $m->tenant_id, 'name' => $m->tenant->name, 'role' => $m->role->value,
                    ])->all(),
                    'created_at' => Present::platformTime($u->created_at),
                ]),
        ]);
    }
}
