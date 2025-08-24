<?php

namespace App\Providers;

use App\Models\Booking;
use App\Models\User;
use App\Models\Workspace;
use App\Observers\BookingObserver;
use App\Observers\WorkspaceObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Workspace::observe(WorkspaceObserver::class);
        Booking::observe(BookingObserver::class);
    }
}
