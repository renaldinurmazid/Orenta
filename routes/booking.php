<?php

use App\Http\Controllers\Booking\InvoiceController;
use App\Http\Controllers\Booking\PortalController;
use App\Http\Controllers\Booking\StatusController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public booking portal
|--------------------------------------------------------------------------
| Every URL carries the store code as `?store=KODE`. The `public.store`
| middleware resolves it to a tenant; it never grants merchant access.
*/
Route::middleware('public.store')->prefix('booking')->group(function () {
    Route::get('/', [PortalController::class, 'index'])->name('booking.index');
    Route::get('vehicle/{vehicle}', [PortalController::class, 'show'])->name('booking.vehicle');
    Route::post('vehicle/{vehicle}/hold', [PortalController::class, 'hold'])->middleware('throttle:20,1')->name('booking.hold');
    Route::get('checkout', [PortalController::class, 'checkout'])->name('booking.checkout');
    Route::post('/', [PortalController::class, 'store'])->middleware('throttle:10,1')->name('booking.store');

    Route::get('invoice', InvoiceController::class)->middleware(['signed', 'throttle:30,1'])->name('booking.invoice');

    Route::get('status', [StatusController::class, 'show'])->middleware('throttle:30,1')->name('booking.status');
    Route::post('status/verify', [StatusController::class, 'verify'])->middleware('throttle:6,1')->name('booking.status.verify');
    Route::post('status/documents', [StatusController::class, 'uploadDocuments'])->middleware('throttle:10,1')->name('booking.status.documents');
    Route::post('status/payment', [StatusController::class, 'submitPayment'])->middleware('throttle:10,1')->name('booking.status.payment');
});
