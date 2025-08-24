<?php

namespace App\Observers;

use App\Models\Booking;
use App\Services\AnalyticsService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class BookingObserver
{
    public function __construct(
        private AnalyticsService $analyticsService
    ) {}

    public function created(Booking $booking): void
    {
        Log::info('Booking created - invalidating analytics cache', [
            'booking_id' => $booking->id,
            'user_id' => $booking->user_id,
            'workspace_id' => $booking->workspace_id,
        ]);

        $this->invalidateRelevantCache($booking);
    }

    public function updated(Booking $booking): void
    {
        $changes = $booking->getChanges();
        Log::info('Booking updated - invalidating analytics cache', [
            'booking_id' => $booking->id,
            'user_id' => $booking->user_id,
            'workspace_id' => $booking->workspace_id,
            'changes' => $changes,
        ]);

        $this->invalidateRelevantCache($booking);
    }

    public function deleted(Booking $booking): void
    {
        Log::info('Booking deleted - invalidating analytics cache', [
            'booking_id' => $booking->id,
            'user_id' => $booking->user_id,
            'workspace_id' => $booking->workspace_id,
        ]);

        $this->invalidateRelevantCache($booking);
    }

    public function restored(Booking $booking): void
    {
        Log::info('Booking restored - invalidating analytics cache', [
            'booking_id' => $booking->id,
            'user_id' => $booking->user_id,
            'workspace_id' => $booking->workspace_id,
        ]);

        $this->invalidateRelevantCache($booking);
    }

    public function forceDeleted(Booking $booking): void
    {
        Log::info('Booking force deleted - invalidating analytics cache', [
            'booking_id' => $booking->id,
            'user_id' => $booking->user_id,
            'workspace_id' => $booking->workspace_id,
        ]);

        $this->invalidateRelevantCache($booking);
    }

    private function invalidateRelevantCache(Booking $booking): void
    {
        $startDate = Carbon::now()->subDays(90)->startOfDay();
        $endDate = Carbon::now()->endOfDay();

        Log::info('Invalidating analytics cache for booking change', [
            'booking_id' => $booking->id,
            'date_range' => [
                'start' => $startDate->toISOString(),
                'end' => $endDate->toISOString(),
            ],
        ]);

        $this->analyticsService->clearSystemCache($startDate, $endDate);
        $this->analyticsService->clearUserCache($booking->user_id, $startDate, $endDate);

        if ($this->isSignificantChange($booking)) {
            Log::info('Significant booking change detected - clearing all user cache', [
                'booking_id' => $booking->id,
                'user_id' => $booking->user_id,
            ]);

            $this->analyticsService->clearAllUserCache($booking->user_id);
        }
    }

    private function isSignificantChange(Booking $booking): bool
    {
        return $booking->wasChanged(['status', 'total_amount', 'start_time', 'end_time']);
    }
}
