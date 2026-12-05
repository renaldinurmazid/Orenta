<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subscription_invoices', function (Blueprint $table) {
            $table->dateTime('paid_at')->nullable()->after('period_end');
        });

        // Carry over anything verified by hand; a proof still waiting becomes payable again.
        DB::table('subscription_invoices')->where('status', 'paid')->update(['paid_at' => DB::raw('verified_at')]);
        DB::table('subscription_invoices')->where('status', 'pending')->update(['status' => 'unpaid']);

        Schema::table('subscription_invoices', function (Blueprint $table) {
            $table->dropConstrainedForeignId('verified_by');
            $table->dropColumn(['proof_key', 'submitted_at', 'verified_at', 'rejection_note']);
        });

        // One row per Midtrans order. An invoice gets a new one when an earlier page failed or expired.
        Schema::create('subscription_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('subscription_invoice_id')->constrained()->cascadeOnDelete();
            $table->string('order_id', 50)->unique();
            $table->unsignedInteger('amount');
            $table->string('status', 20)->default('pending')->index();
            $table->string('snap_token')->nullable();
            $table->text('redirect_url')->nullable();
            // As reported by Midtrans.
            $table->string('transaction_id', 64)->nullable();
            $table->string('transaction_status', 30)->nullable();
            $table->string('payment_type', 40)->nullable();
            $table->dateTime('expires_at');
            $table->dateTime('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_payments');

        Schema::table('subscription_invoices', function (Blueprint $table) {
            $table->dropColumn('paid_at');
            $table->string('proof_key')->nullable();
            $table->dateTime('submitted_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('verified_at')->nullable();
            $table->string('rejection_note')->nullable();
        });
    }
};
