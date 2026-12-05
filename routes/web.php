<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

require __DIR__.'/auth.php';
require __DIR__.'/booking.php';
require __DIR__.'/merchant.php';
require __DIR__.'/admin.php';
require __DIR__.'/settings.php';
require __DIR__.'/midtrans.php';
