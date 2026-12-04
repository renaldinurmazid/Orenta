<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tenants', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('store_code', 30)->unique();
            $table->string('status', 20)->default('active')->index();
            $table->string('logo_path')->nullable();
            $table->string('contact_phone', 30)->nullable();
            $table->string('whatsapp_number', 30)->nullable();
            $table->text('address')->nullable();
            $table->string('timezone', 64)->default('Asia/Jakarta');
            $table->unsignedSmallInteger('hold_minutes')->default(15);
            $table->unsignedSmallInteger('payment_deadline_minutes')->default(120);
            $table->unsignedTinyInteger('dp_percent')->nullable();
            $table->boolean('kyc_required')->default(true);
            $table->text('payment_instructions')->nullable();
            $table->text('rental_terms')->nullable();
            $table->timestamps();
        });

        Schema::create('tenant_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('role', 20);
            $table->json('permissions')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tenant_members');
        Schema::dropIfExists('tenants');
    }
};
