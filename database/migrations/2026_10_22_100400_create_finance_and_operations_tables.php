<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20)->default('payment');
            $table->unsignedBigInteger('amount');
            $table->string('method', 20)->default('transfer');
            $table->string('status', 20)->default('pending');
            $table->string('provider_reference')->nullable();
            $table->string('proof_key')->nullable();
            $table->text('note')->nullable();
            $table->dateTime('paid_at')->nullable();
            $table->foreignId('confirmed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('confirmed_at')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'booking_id']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('deposits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('amount');
            $table->unsignedBigInteger('deducted_amount')->default(0);
            $table->string('status', 20)->default('pending');
            $table->dateTime('received_at')->nullable();
            $table->dateTime('returned_at')->nullable();
            $table->text('note')->nullable();
            $table->timestamps();

            $table->unique('booking_id');
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('invoice_number', 40);
            $table->unsignedBigInteger('total');
            $table->string('status', 20)->default('unpaid');
            $table->dateTime('issued_at');
            $table->timestamps();

            $table->unique(['tenant_id', 'invoice_number']);
            $table->unique('booking_id');
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('vehicle_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('booking_id')->nullable()->constrained()->nullOnDelete();
            $table->string('category', 30);
            $table->unsignedBigInteger('amount');
            $table->date('occurred_at');
            $table->string('description')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['tenant_id', 'occurred_at']);
        });

        Schema::create('inspections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('phase', 20);
            $table->unsignedInteger('odometer')->nullable();
            $table->unsignedTinyInteger('fuel_level')->nullable();
            $table->json('accessories')->nullable();
            $table->text('notes')->nullable();
            $table->text('damage_notes')->nullable();
            $table->unsignedBigInteger('damage_cost_estimate')->default(0);
            $table->string('followup_status', 20)->nullable();
            $table->string('signed_by_name')->nullable();
            $table->dateTime('signed_at')->nullable();
            $table->string('signed_ip', 45)->nullable();
            $table->foreignId('inspected_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['booking_id', 'phase']);
        });

        Schema::create('inspection_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inspection_id')->constrained()->cascadeOnDelete();
            $table->string('storage_key');
            $table->string('caption')->nullable();
            $table->json('damage_annotations')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('actor_label')->nullable();
            $table->string('action', 60);
            $table->string('entity_type', 60);
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('changes')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['tenant_id', 'entity_type', 'entity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('inspection_photos');
        Schema::dropIfExists('inspections');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('deposits');
        Schema::dropIfExists('payments');
    }
};
