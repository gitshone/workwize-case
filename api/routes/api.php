<?php

use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\WorkspaceController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public authentication routes with rate limiting
Route::prefix('auth')->middleware('throttle:10,1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

// Protected routes with rate limiting
Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    // Authentication routes
    Route::prefix('auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });

    // Workspace routes
    Route::apiResource('workspaces', WorkspaceController::class);
    Route::get('workspaces/{workspace}/availability', [WorkspaceController::class, 'availability']);

    // Booking routes
    Route::apiResource('bookings', BookingController::class);
    Route::get('my-bookings', [BookingController::class, 'myBookings']);
    Route::post('bookings/{booking}/cancel', [BookingController::class, 'cancel']);

    // Analytics endpoint (role-based data)
    Route::get('analytics', [AnalyticsController::class, 'analytics']);

    // Admin only routes with stricter rate limiting
    Route::middleware(['admin', 'throttle:30,1'])->group(function () {
        Route::post('admin/bookings/{booking}/accept', [BookingController::class, 'accept']);
        Route::post('admin/bookings/{booking}/decline', [BookingController::class, 'decline']);
        Route::post('admin/analytics/clear-cache', [AnalyticsController::class, 'clearCache']);
    });
});
