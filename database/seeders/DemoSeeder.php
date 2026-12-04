<?php

namespace Database\Seeders;

use App\Enums\MemberRole;
use App\Models\Addon;
use App\Models\Tenant;
use App\Models\TenantMember;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;

/**
 * Local demo data: a Super Admin and one rental (rentaljaya) with a small fleet.
 * Run with `php artisan db:seed --class=DemoSeeder`. Never run in production.
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        // forceFill: is_super_admin and phone_verified_at are deliberately not mass assignable.
        User::query()->firstOrNew(['email' => 'admin@orenta.test'])
            ->forceFill(['name' => 'Super Admin', 'password' => 'password', 'phone_verified_at' => now(), 'is_super_admin' => true])
            ->save();

        $owner = User::query()->firstOrNew(['email' => 'owner@rentaljaya.test']);
        $owner->forceFill(['name' => 'Owner Rental Jaya', 'phone' => '6281234567890', 'password' => 'password', 'phone_verified_at' => now()])->save();

        $tenant = Tenant::query()->updateOrCreate(
            ['store_code' => 'rentaljaya'],
            [
                'name' => 'Rental Jaya',
                'contact_phone' => '6281234567890',
                'whatsapp_number' => '6281234567890',
                'address' => 'Jl. Merdeka No. 10, Jakarta',
                'timezone' => 'Asia/Jakarta',
                'dp_percent' => 30,
                'payment_instructions' => "Transfer ke BCA 1234567890 a.n. Rental Jaya.\nSertakan kode booking pada berita transfer.",
                'rental_terms' => "1. Penyewa wajib membawa KTP dan SIM A asli.\n2. BBM dikembalikan dengan level yang sama.\n3. Batas wilayah: Jabodetabek.\n4. Pembatalan H-1 dikenakan biaya 20%.",
            ],
        );

        TenantMember::query()->firstOrCreate(
            ['tenant_id' => $tenant->id, 'user_id' => $owner->id],
            ['role' => MemberRole::Owner],
        );

        $fleet = [
            ['Toyota Avanza', 'Toyota', 'Avanza', 2022, 'B 1234 JYA', 'MPV', 'manual', 'petrol', 7, 3, 450_000, 650_000, 300_000],
            ['Toyota Innova Reborn', 'Toyota', 'Innova', 2023, 'B 2345 JYA', 'MPV', 'automatic', 'diesel', 7, 4, 800_000, 1_000_000, 500_000],
            ['Honda Brio', 'Honda', 'Brio', 2023, 'B 3456 JYA', 'Hatchback', 'automatic', 'petrol', 5, 2, 350_000, null, 250_000],
            ['Hyundai Ioniq 5', 'Hyundai', 'Ioniq 5', 2024, 'B 4567 JYA', 'SUV', 'automatic', 'electric', 5, 3, 1_200_000, 1_500_000, 1_000_000],
        ];

        foreach ($fleet as [$name, $brand, $model, $year, $plate, $category, $transmission, $fuel, $seats, $luggage, $price, $driverPrice, $deposit]) {
            Vehicle::query()->updateOrCreate(
                ['tenant_id' => $tenant->id, 'registration_number' => $plate],
                [
                    'name' => $name, 'brand' => $brand, 'model' => $model, 'year' => $year, 'category' => $category,
                    'transmission' => $transmission, 'fuel_type' => $fuel, 'seats' => $seats, 'luggage' => $luggage,
                    'features' => ['Bluetooth', 'AC', 'USB charger'], 'price_per_day' => $price, 'driver_price_per_day' => $driverPrice,
                    'deposit_amount' => $deposit, 'buffer_minutes' => 120, 'status' => 'active',
                ],
            );
        }

        foreach ([['Kursi bayi', 50_000, 'per_day'], ['Proteksi tambahan', 100_000, 'fixed'], ['Paket makan sopir', 75_000, 'per_day']] as [$name, $price, $type]) {
            Addon::query()->firstOrCreate(
                ['tenant_id' => $tenant->id, 'name' => $name],
                ['price' => $price, 'pricing_type' => $type, 'is_active' => true],
            );
        }
    }
}
