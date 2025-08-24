<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\AnalyticsService;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class WarmAnalyticsCache extends Command
{
    protected $signature = 'analytics:warm-cache {--days=90 : Number of days to warm cache for} {--user-id= : Warm cache for specific user only}';

    protected $description = 'Warm up analytics cache for better performance';

    public function handle(AnalyticsService $analyticsService): int
    {
        $days = (int) $this->option('days');
        $userId = $this->option('user-id');

        $startDate = Carbon::now()->subDays($days)->startOfDay();
        $endDate = Carbon::now()->endOfDay();

        $this->info("Warming analytics cache for the last {$days} days...");
        $this->info("Date range: {$startDate->format('Y-m-d')} to {$endDate->format('Y-m-d')}");

        if ($userId) {
            $user = User::find($userId);
            if (! $user) {
                $this->error("User with ID {$userId} not found!");

                return 1;
            }

            $this->info("Warming cache for user: {$user->name} ({$user->email})");
            $analyticsService->getUserAnalytics($user, $startDate, $endDate);
            $this->info('✅ User analytics cache warmed successfully!');
        } else {
            $this->info('Warming system analytics cache...');
            $analyticsService->getSystemAnalytics($startDate, $endDate);
            $this->info('✅ System analytics cache warmed successfully!');

            $this->info('Warming cache for active users...');
            $activeUsers = User::whereHas('bookings', function ($query) {
                $query->where('created_at', '>=', Carbon::now()->subDays(30));
            })->take(50)->get();

            $bar = $this->output->createProgressBar($activeUsers->count());
            $bar->start();

            foreach ($activeUsers as $user) {
                $analyticsService->getUserAnalytics($user, $startDate, $endDate);
                $bar->advance();
            }

            $bar->finish();
            $this->newLine();
            $this->info("✅ Cache warmed for {$activeUsers->count()} active users!");
        }

        $this->info('🎉 Analytics cache warming completed successfully!');

        return 0;
    }
}
