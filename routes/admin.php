<?php

use App\Http\Controllers\Admin\SubscriptionController;
use App\Http\Controllers\Admin\TenantController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'phone.verified', 'super_admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('tenants', [TenantController::class, 'index'])->name('tenants.index');
    Route::patch('tenants/{tenant}', [TenantController::class, 'update'])->name('tenants.update');
    Route::post('tenants/{tenant}/remind', [TenantController::class, 'remind'])->middleware('throttle:10,1')->name('tenants.remind');

    Route::get('subscriptions', [SubscriptionController::class, 'index'])->name('subscriptions.index');
    Route::post('subscriptions/qris', [SubscriptionController::class, 'updateQris'])->name('subscriptions.qris');
    Route::post('subscriptions/{invoice}/approve', [SubscriptionController::class, 'approve'])->name('subscriptions.approve');
    Route::post('subscriptions/{invoice}/reject', [SubscriptionController::class, 'reject'])->name('subscriptions.reject');
    Route::get('subscriptions/{invoice}/proof', [SubscriptionController::class, 'proof'])->name('subscriptions.proof');
});
