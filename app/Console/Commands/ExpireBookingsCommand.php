<?php

namespace App\Console\Commands;

use App\Services\BookingService;
use Illuminate\Console\Command;

class ExpireBookingsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'bookings:expire';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Release expired checkout holds and expire unpaid bookings';

    public function handle(BookingService $bookings): int
    {
        $result = $bookings->expireStale();

        $this->info("Expired {$result['holds']} hold(s) and {$result['bookings']} booking(s).");

        return self::SUCCESS;
    }
}
