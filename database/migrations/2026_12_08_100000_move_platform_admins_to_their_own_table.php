<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Platform admins stop being rows in `users`. They sign in by email, so super
 * admins with an email address are moved.
 */
return new class extends Migration
{
    /** Audit actions only an admin could have recorded. */
    private const ADMIN_ACTIONS = ['tenant.updated_by_super_admin', 'subscription.reminder_sent', 'whatsapp.retried'];

    public function up(): void
    {
        Schema::create('admins', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->timestamps();
        });

        Schema::table('audit_logs', function (Blueprint $table) {
            $table->foreignId('actor_admin_id')->nullable()->after('actor_user_id')->constrained('admins')->nullOnDelete();
        });

        $superAdmins = DB::table('users')->where('is_super_admin', true)->whereNotNull('email')->get();

        foreach ($superAdmins as $user) {
            $adminId = DB::table('admins')->insertGetId([
                'name' => $user->name,
                'email' => strtolower($user->email),
                'password' => $user->password,
                'created_at' => $user->created_at,
                'updated_at' => now(),
            ]);

            // Someone who also belongs to a store stays a user for that store.
            $isMerchant = DB::table('tenant_members')->where('user_id', $user->id)->exists();

            DB::table('audit_logs')->where('actor_user_id', $user->id)
                ->when($isMerchant, fn ($q) => $q->whereIn('action', self::ADMIN_ACTIONS))
                ->update(['actor_admin_id' => $adminId, 'actor_user_id' => null]);

            if (! $isMerchant) {
                DB::table('users')->where('id', $user->id)->delete();
            }
        }

        // Every token so far was issued to the admin app on a user account.
        DB::table('personal_access_tokens')->where('tokenable_type', 'App\\Models\\User')->delete();

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('is_super_admin');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_super_admin')->default(false)->after('password');
        });

        foreach (DB::table('admins')->get() as $admin) {
            $userId = DB::table('users')->where('email', $admin->email)->value('id')
                ?? DB::table('users')->insertGetId([
                    'name' => $admin->name,
                    'email' => $admin->email,
                    'password' => $admin->password,
                    'email_verified_at' => now(),
                    'phone_verified_at' => now(),
                    'created_at' => $admin->created_at,
                    'updated_at' => now(),
                ]);

            DB::table('users')->where('id', $userId)->update(['is_super_admin' => true]);
            DB::table('audit_logs')->where('actor_admin_id', $admin->id)->update(['actor_user_id' => $userId]);
        }

        DB::table('personal_access_tokens')->where('tokenable_type', 'App\\Models\\Admin')->delete();

        Schema::table('audit_logs', function (Blueprint $table) {
            $table->dropConstrainedForeignId('actor_admin_id');
        });

        Schema::dropIfExists('admins');
    }
};
