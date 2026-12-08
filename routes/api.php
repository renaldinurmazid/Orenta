<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\SubscriptionController;
use App\Http\Controllers\Admin\TenantController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WhatsappMessageController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Platform admin API
|--------------------------------------------------------------------------
| Consumed by the separate admin-sewarapi app. Bearer tokens only: the
| merchant web session never grants access here.
*/
Route::prefix('admin')->name('api.admin.')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:admin-login')->name('login');

    Route::middleware(['auth:admin', 'admin'])->group(function () {
        Route::get('me', [AuthController::class, 'me'])->name('me');
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');

        Route::get('dashboard', DashboardController::class)->name('dashboard');

        Route::get('tenants', [TenantController::class, 'index'])->name('tenants.index');
        Route::get('tenants/{tenant}', [TenantController::class, 'show'])->name('tenants.show');
        Route::patch('tenants/{tenant}', [TenantController::class, 'update'])->name('tenants.update');
        Route::post('tenants/{tenant}/remind', [TenantController::class, 'remind'])->middleware('throttle:10,1')->name('tenants.remind');

        Route::get('subscriptions', [SubscriptionController::class, 'index'])->name('subscriptions.index');
        Route::post('subscriptions/{invoice}/refresh', [SubscriptionController::class, 'refresh'])->middleware('throttle:20,1')->name('subscriptions.refresh');

        Route::get('users', [UserController::class, 'index'])->name('users.index');

        Route::get('whatsapp', [WhatsappMessageController::class, 'index'])->name('whatsapp.index');
        Route::post('whatsapp/{message}/retry', [WhatsappMessageController::class, 'retry'])->middleware('throttle:20,1')->name('whatsapp.retry');

        Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
    });
});
