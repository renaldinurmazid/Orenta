<?php

use App\Http\Controllers\Auth\OnboardingController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\PhoneVerificationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Registration steps after sign-up
|--------------------------------------------------------------------------
| register -> verify WhatsApp number (OTP) -> create store -> dashboard.
*/
Route::middleware('auth')->group(function () {
    Route::get('phone/verify', [PhoneVerificationController::class, 'show'])->name('phone.verify');
    Route::post('phone/verify', [PhoneVerificationController::class, 'store'])->middleware('throttle:10,1')->name('phone.verify.store');
    Route::post('phone/verify/resend', [PhoneVerificationController::class, 'resend'])->middleware('throttle:5,1')->name('phone.verify.resend');
    Route::patch('phone/verify', [PhoneVerificationController::class, 'update'])->middleware('throttle:5,1')->name('phone.verify.update');
});

Route::middleware(['auth', 'phone.verified'])->group(function () {
    Route::get('onboarding', [OnboardingController::class, 'create'])->name('onboarding.create');
    Route::post('onboarding', [OnboardingController::class, 'store'])->name('onboarding.store');
});

/*
|--------------------------------------------------------------------------
| Forgot password (reset link sent over WhatsApp)
|--------------------------------------------------------------------------
*/
Route::middleware('guest')->group(function () {
    Route::get('forgot-password', [PasswordResetController::class, 'create'])->name('password.request');
    Route::post('forgot-password', [PasswordResetController::class, 'store'])->middleware('throttle:5,1')->name('password.email');
    Route::get('reset-password/{token}', [PasswordResetController::class, 'edit'])->name('password.reset');
    Route::post('reset-password', [PasswordResetController::class, 'update'])->middleware('throttle:5,1')->name('password.update');
});
