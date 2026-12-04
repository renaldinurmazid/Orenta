<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('tenants')->update(['store_code' => DB::raw('LOWER(store_code)')]);
    }

    public function down(): void
    {
        DB::table('tenants')->update(['store_code' => DB::raw('UPPER(store_code)')]);
    }
};
