<?php

namespace App\Console\Commands;

use App\Services\AnalyticsService;
use Illuminate\Console\Command;

class ClearAnalyticsCache extends Command
{
    protected $signature = 'analytics:clear-cache {--user-id= : Clear cache for specific user} {--all : Clear all analytics cache}';

    protected $description = 'Clear analytics cache for better performance management';

    public function handle(AnalyticsService $analyticsService): int
    {
        $userId = $this->option('user-id');
        $clearAll = $this->option('all');

        if ($clearAll) {
            $this->info('Clearing all analytics cache...');
            $analyticsService->clearAllCache();
            $this->info('✅ All analytics cache cleared successfully!');

            return 0;
        }

        if ($userId) {
            $this->info("Clearing analytics cache for user ID: {$userId}...");
            $analyticsService->clearAllUserCache((int) $userId);
            $this->info("✅ Analytics cache cleared for user ID: {$userId}!");

            return 0;
        }

        $this->info('Clearing system analytics cache for last 90 days...');
        $startDate = now()->subDays(90)->startOfDay();
        $endDate = now()->endOfDay();
        $analyticsService->clearSystemCache($startDate, $endDate);
        $this->info('✅ System analytics cache cleared successfully!');

        return 0;
    }
}
