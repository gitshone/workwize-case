<?php

namespace App\Observers;

use App\Models\Workspace;
use App\Services\AnalyticsService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class WorkspaceObserver
{
    public function __construct(
        private AnalyticsService $analyticsService
    ) {}

    public function created(Workspace $workspace): void
    {
        Log::info('Workspace created - invalidating analytics cache', [
            'workspace_id' => $workspace->id,
            'name' => $workspace->name,
            'is_active' => $workspace->is_active,
        ]);

        $this->invalidateRelevantCache();
    }

    public function updated(Workspace $workspace): void
    {
        $changes = $workspace->getChanges();
        Log::info('Workspace updated - invalidating analytics cache', [
            'workspace_id' => $workspace->id,
            'name' => $workspace->name,
            'changes' => $changes,
        ]);

        $this->invalidateRelevantCache();
    }

    public function deleted(Workspace $workspace): void
    {
        Log::info('Workspace deleted - invalidating analytics cache', [
            'workspace_id' => $workspace->id,
            'name' => $workspace->name,
        ]);

        $this->invalidateRelevantCache();
    }

    public function restored(Workspace $workspace): void
    {
        Log::info('Workspace restored - invalidating analytics cache', [
            'workspace_id' => $workspace->id,
            'name' => $workspace->name,
        ]);

        $this->invalidateRelevantCache();
    }

    public function forceDeleted(Workspace $workspace): void
    {
        Log::info('Workspace force deleted - invalidating analytics cache', [
            'workspace_id' => $workspace->id,
            'name' => $workspace->name,
        ]);

        $this->invalidateRelevantCache();
    }

    private function invalidateRelevantCache(): void
    {
        $startDate = Carbon::now()->subDays(90)->startOfDay();
        $endDate = Carbon::now()->endOfDay();

        Log::info('Invalidating analytics cache for workspace change', [
            'date_range' => [
                'start' => $startDate->toISOString(),
                'end' => $endDate->toISOString(),
            ],
        ]);

        $this->analyticsService->clearSystemCache($startDate, $endDate);
        $this->analyticsService->clearAllCache();
    }
}
