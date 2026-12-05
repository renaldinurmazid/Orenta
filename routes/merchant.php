<?php

use App\Http\Controllers\Merchant\AddonController;
use App\Http\Controllers\Merchant\BookingController;
use App\Http\Controllers\Merchant\CalendarController;
use App\Http\Controllers\Merchant\DashboardController;
use App\Http\Controllers\Merchant\DepositController;
use App\Http\Controllers\Merchant\DocumentController;
use App\Http\Controllers\Merchant\FinanceController;
use App\Http\Controllers\Merchant\InspectionController;
use App\Http\Controllers\Merchant\InvoiceController;
use App\Http\Controllers\Merchant\MaintenanceController;
use App\Http\Controllers\Merchant\PaymentController;
use App\Http\Controllers\Merchant\PaymentMethodController;
use App\Http\Controllers\Merchant\SettingsController;
use App\Http\Controllers\Merchant\SubscriptionController;
use App\Http\Controllers\Merchant\VehicleController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Merchant dashboard
|--------------------------------------------------------------------------
| The tenant comes from the signed-in user's membership (`merchant`
| middleware), never from a request parameter.
*/
Route::middleware(['auth', 'phone.verified', 'merchant'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('calendar', [CalendarController::class, 'index'])->name('calendar');

    Route::get('vehicles', [VehicleController::class, 'index'])->name('vehicles.index');

    Route::get('bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::get('bookings/create', [BookingController::class, 'create'])->name('bookings.create');
    Route::post('bookings', [BookingController::class, 'store'])->name('bookings.store');
    Route::get('bookings/{booking}', [BookingController::class, 'show'])->name('bookings.show');
    Route::patch('bookings/{booking}/status', [BookingController::class, 'updateStatus'])->name('bookings.status');
    Route::post('bookings/{booking}/assign-vehicle', [BookingController::class, 'assignVehicle'])->name('bookings.assign-vehicle');
    Route::get('bookings/{booking}/invoice', [InvoiceController::class, 'show'])->name('bookings.invoice');
    Route::post('bookings/{booking}/invoice/send', [InvoiceController::class, 'send'])->middleware('throttle:10,1')->name('bookings.send-invoice');

    Route::post('bookings/{booking}/payments', [PaymentController::class, 'store'])->name('payments.store');
    Route::post('payments/{payment}/confirm', [PaymentController::class, 'confirm'])->name('payments.confirm');
    Route::post('payments/{payment}/reject', [PaymentController::class, 'reject'])->name('payments.reject');
    Route::get('payments/{payment}/proof', [PaymentController::class, 'proof'])->name('payments.proof');

    Route::post('bookings/{booking}/deposit/receive', [DepositController::class, 'receive'])->name('deposits.receive');
    Route::post('bookings/{booking}/deposit/settle', [DepositController::class, 'settle'])->name('deposits.settle');

    Route::get('documents/{document}', [DocumentController::class, 'show'])->name('documents.show');
    Route::post('documents/{document}/review', [DocumentController::class, 'review'])->name('documents.review');

    Route::post('bookings/{booking}/inspections', [InspectionController::class, 'store'])->name('inspections.store');
    Route::get('inspection-photos/{photo}', [InspectionController::class, 'photo'])->name('inspections.photo');

    // Owner/admin only: fleet and pricing changes, money reports, store configuration.
    Route::middleware('merchant.manage')->group(function () {
        Route::get('vehicles/create', [VehicleController::class, 'create'])->name('vehicles.create');
        Route::post('vehicles', [VehicleController::class, 'store'])->name('vehicles.store');
        Route::get('vehicles/{vehicle}/edit', [VehicleController::class, 'edit'])->name('vehicles.edit');
        Route::put('vehicles/{vehicle}', [VehicleController::class, 'update'])->name('vehicles.update');
        Route::delete('vehicles/{vehicle}', [VehicleController::class, 'destroy'])->name('vehicles.destroy');
        Route::post('vehicles/{vehicle}/photos', [VehicleController::class, 'storePhotos'])->name('vehicles.photos.store');
        Route::delete('vehicles/{vehicle}/photos/{photo}', [VehicleController::class, 'destroyPhoto'])->name('vehicles.photos.destroy');

        Route::post('bookings/{booking}/refunds', [PaymentController::class, 'refund'])->name('payments.refund');

        Route::get('finance', [FinanceController::class, 'index'])->name('finance');
        Route::post('finance/expenses', [FinanceController::class, 'storeExpense'])->name('expenses.store');
        Route::delete('finance/expenses/{expense}', [FinanceController::class, 'destroyExpense'])->name('expenses.destroy');

        Route::get('maintenance', [MaintenanceController::class, 'index'])->name('maintenance.index');
        Route::post('maintenance', [MaintenanceController::class, 'store'])->name('maintenance.store');
        Route::patch('maintenance/{record}', [MaintenanceController::class, 'update'])->name('maintenance.update');

        Route::get('addons', [AddonController::class, 'index'])->name('addons.index');
        Route::post('addons', [AddonController::class, 'store'])->name('addons.store');
        Route::put('addons/{addon}', [AddonController::class, 'update'])->name('addons.update');
        Route::delete('addons/{addon}', [AddonController::class, 'destroy'])->name('addons.destroy');

        Route::get('payment-methods', [PaymentMethodController::class, 'index'])->name('payment-methods.index');
        Route::post('payment-methods', [PaymentMethodController::class, 'store'])->name('payment-methods.store');
        Route::put('payment-methods/{method}', [PaymentMethodController::class, 'update'])->name('payment-methods.update');
        Route::delete('payment-methods/{method}', [PaymentMethodController::class, 'destroy'])->name('payment-methods.destroy');

        Route::get('settings/store', [SettingsController::class, 'edit'])->name('store.edit');
        Route::put('settings/store', [SettingsController::class, 'update'])->name('store.update');
    });
});

// Separate group: this must stay reachable while the store is suspended for non-payment.
Route::middleware(['auth', 'phone.verified', 'merchant:billing', 'merchant.manage'])->prefix('billing')->name('billing.')->group(function () {
    Route::get('/', [SubscriptionController::class, 'index'])->name('index');
    Route::post('invoices', [SubscriptionController::class, 'store'])->middleware('throttle:10,1')->name('invoices.store');
    Route::post('invoices/{invoice}/pay', [SubscriptionController::class, 'pay'])->middleware('throttle:10,1')->name('invoices.pay');
    Route::post('invoices/{invoice}/refresh', [SubscriptionController::class, 'refresh'])->middleware('throttle:10,1')->name('invoices.refresh');
});
