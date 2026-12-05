<?php

use App\Http\Controllers\MidtransNotificationController;
use Illuminate\Support\Facades\Route;

// Set this address as the "Payment Notification URL" in the Midtrans dashboard.
Route::post('midtrans/notification', MidtransNotificationController::class)->middleware('throttle:120,1')->name('midtrans.notification');
