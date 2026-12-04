<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('brand')->nullable();
            $table->string('model')->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('registration_number', 20);
            $table->string('category', 50)->nullable();
            $table->string('transmission', 20)->default('automatic');
            $table->string('fuel_type', 20)->default('petrol');
            $table->unsignedTinyInteger('seats')->default(4);
            $table->unsignedTinyInteger('luggage')->default(0);
            $table->json('features')->nullable();
            $table->text('description')->nullable();
            $table->unsignedBigInteger('price_per_day');
            $table->unsignedBigInteger('driver_price_per_day')->nullable();
            $table->unsignedBigInteger('deposit_amount')->default(0);
            $table->boolean('self_drive_allowed')->default(true);
            $table->unsignedSmallInteger('buffer_minutes')->default(60);
            $table->string('status', 20)->default('active');
            $table->timestamps();

            $table->unique(['tenant_id', 'registration_number']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('vehicle_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete();
            $table->string('storage_key');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['tenant_id', 'vehicle_id']);
        });

        Schema::create('maintenance_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete();
            $table->string('maintenance_type', 30);
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->unsignedInteger('odometer')->nullable();
            $table->unsignedBigInteger('cost')->default(0);
            $table->string('status', 20)->default('scheduled');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'vehicle_id', 'starts_at', 'ends_at'], 'maintenance_vehicle_interval_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_records');
        Schema::dropIfExists('vehicle_photos');
        Schema::dropIfExists('vehicles');
    }
};
