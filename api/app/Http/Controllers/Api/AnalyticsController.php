<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AnalyticsResource;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class AnalyticsController extends Controller
{
    public function __construct(
        private AnalyticsService $analyticsService
    ) {}

    public function analytics(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();

            $startDate = $this->parseDate($request->get('start_date', now()->subDays(90)->startOfDay()));
            $endDate = $this->parseDate($request->get('end_date', now()->endOfDay()));

            if ($startDate->isAfter($endDate)) {
                return response()->json([
                    'message' => 'Start date must be before end date',
                    'error' => 'invalid_date_range',
                ], 422);
            }

            if ($user->isAdmin()) {
                $analyticsData = $this->analyticsService->getSystemAnalytics($startDate, $endDate);
            } else {
                $analyticsData = $this->analyticsService->getUserAnalytics($user, $startDate, $endDate);
            }

            return (new AnalyticsResource($analyticsData))->response();

        } catch (\Exception $e) {
            Log::error('Analytics error', [
                'user_id' => Auth::id(),
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'message' => 'Failed to retrieve analytics data',
                'error' => 'analytics_error',
            ], 500);
        }
    }

    private function parseDate($date): \Carbon\Carbon
    {
        if ($date instanceof \Carbon\Carbon) {
            return $date;
        }

        if (is_string($date)) {
            return \Carbon\Carbon::parse($date);
        }

        return \Carbon\Carbon::now();
    }

    public function clearCache(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();

            if (! $user->isAdmin()) {
                return response()->json([
                    'message' => 'Unauthorized. Admin access required.',
                    'error' => 'insufficient_permissions',
                ], 403);
            }

            $this->analyticsService->clearAllCache();

            return response()->json([
                'message' => 'Analytics cache cleared successfully',
                'timestamp' => now()->toISOString(),
            ]);

        } catch (\Exception $e) {
            Log::error('Cache clear error', [
                'user_id' => Auth::id(),
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'Failed to clear cache',
                'error' => 'cache_clear_error',
            ], 500);
        }
    }
}
