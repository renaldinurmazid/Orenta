<?php

namespace App\Console\Commands;

use App\Models\Tenant;
use App\Services\Whatsapp\WhatsappService;
use App\Support\StoreCode;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class WhatsappTestCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'whatsapp:test {phone : Destination number, e.g. 08123456789} {--store= : Store code that sends the message}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Queue a WhatsApp test message through Fonnte (needs a running queue worker)';

    public function handle(WhatsappService $whatsapp): int
    {
        $store = StoreCode::normalize((string) $this->option('store'));
        $tenant = Tenant::query()->where('store_code', $store)->first();

        if ($tenant === null) {
            $this->error('Gunakan --store=KODETOKO yang valid.');

            return self::FAILURE;
        }

        $message = $whatsapp->send(
            $tenant, $this->argument('phone'), 'test', ['store' => $tenant->name], 'test:'.Str::uuid(),
        );

        $this->info("Pesan #{$message->id} masuk antrean. Jalankan `php artisan queue:work` lalu cek tabel whatsapp_messages.");

        return self::SUCCESS;
    }
}
