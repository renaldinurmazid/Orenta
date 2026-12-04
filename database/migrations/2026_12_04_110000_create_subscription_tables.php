<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Existing stores keep these empty, which means no expiry: they are not locked out by this migration.
        Schema::table('tenants', function (Blueprint $table) {
            $table->timestamp('trial_ends_at')->nullable();
            // The date the subscription started; every billing date is counted from it.
            $table->timestamp('subscription_anchor_at')->nullable();
            $table->timestamp('subscription_ends_at')->nullable()->index();
            // Months paid since the anchor.
            $table->unsignedSmallInteger('subscription_cycles')->default(0);
            // "billing" when the store can lift the suspension itself by paying; null for a Super Admin decision.
            $table->string('suspension_reason', 20)->nullable();
        });

        Schema::create('subscription_invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->string('number', 30)->unique();
            $table->unsignedInteger('amount');
            $table->string('status', 20)->default('unpaid')->index(); // unpaid | pending | paid
            $table->dateTime('due_at');
            // Filled when the payment is verified.
            $table->dateTime('period_start')->nullable();
            $table->dateTime('period_end')->nullable();
            $table->string('proof_key')->nullable();
            $table->dateTime('submitted_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('verified_at')->nullable();
            $table->string('rejection_note')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'status']);
        });

        // Platform-wide values managed by the Super Admin, such as the QRIS merchants pay to.
        Schema::create('platform_settings', function (Blueprint $table) {
            $table->string('key', 50)->primary();
            $table->text('value')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_settings');
        Schema::dropIfExists('subscription_invoices');

        Schema::table('tenants', function (Blueprint $table) {
            $table->dropIndex(['subscription_ends_at']);
            $table->dropColumn(['trial_ends_at', 'subscription_anchor_at', 'subscription_ends_at', 'subscription_cycles', 'suspension_reason']);
        });
    }
};
