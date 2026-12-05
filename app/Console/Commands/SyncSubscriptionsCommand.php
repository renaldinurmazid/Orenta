<?php

namespace App\Console\Commands;

use App\Enums\TenantStatus;
use App\Models\Tenant;
use App\Services\SubscriptionPaymentService;
use App\Services\SubscriptionReminderService;
use App\Services\SubscriptionService;
use Illuminate\Console\Command;
use Throwable;

class SyncSubscriptionsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'subscriptions:sync';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Issue monthly subscription invoices, suspend expired stores and send billing reminders';

    public function handle(SubscriptionService $subscriptions, SubscriptionReminderService $reminders, SubscriptionPaymentService $payments): int
    {
        // First, so nobody is suspended or reminded over a payment whose notification got lost.
        $payments->syncPending();

        $issued = $suspended = $reminded = 0;

        Tenant::query()
            ->where(fn ($q) => $q->whereIn('status', [TenantStatus::Trial, TenantStatus::Active])->orWhere('suspension_reason', Tenant::SUSPENDED_FOR_BILLING))
            ->eachById(function (Tenant $tenant) use ($subscriptions, $reminders, &$issued, &$suspended, &$reminded) {
                if ($subscriptions->issueRenewalIfDue($tenant)?->wasRecentlyCreated) {
                    $issued++;
                }

                $wasOpen = $tenant->isActive();
                $tenant = $subscriptions->enforce($tenant);

                if ($wasOpen && ! $tenant->isActive()) {
                    $suspended++;
                }

                // One store's delivery problem must not stop the others.
                try {
                    if ($reminders->sendDue($tenant)?->wasRecentlyCreated) {
                        $reminded++;
                    }
                } catch (Throwable $e) {
                    report($e);
                }
            });

        $this->info("Issued {$issued} invoice(s), suspended {$suspended} store(s), queued {$reminded} reminder(s).");

        return self::SUCCESS;
    }
}
