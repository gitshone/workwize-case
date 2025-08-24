<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class AnalyticsService
{
    private const CACHE_TTL = 3600;

    private const USER_CACHE_TTL = 1800;

    public function getSystemAnalytics(Carbon $startDate, Carbon $endDate): array
    {
        $cacheKey = $this->buildSystemCacheKey($startDate, $endDate);

        return Cache::remember($cacheKey, self::CACHE_TTL, function () use ($startDate, $endDate, $cacheKey) {
            Log::info('Analytics cache miss - calculating system analytics', [
                'cache_key' => $cacheKey,
                'start_date' => $startDate->toISOString(),
                'end_date' => $endDate->toISOString(),
                'ttl' => self::CACHE_TTL,
            ]);

            $data = $this->calculateSystemAnalytics($startDate, $endDate);

            Log::info('System analytics calculated and cached', [
                'cache_key' => $cacheKey,
                'expires_at' => now()->addSeconds(self::CACHE_TTL)->toISOString(),
                'data_size' => strlen(serialize($data)),
            ]);

            return $data;
        });
    }

    public function getUserAnalytics(User $user, Carbon $startDate, Carbon $endDate): array
    {
        $cacheKey = $this->buildUserCacheKey($user->id, $startDate, $endDate);

        return Cache::remember($cacheKey, self::USER_CACHE_TTL, function () use ($user, $startDate, $endDate, $cacheKey) {
            Log::info('Analytics cache miss - calculating user analytics', [
                'cache_key' => $cacheKey,
                'user_id' => $user->id,
                'start_date' => $startDate->toISOString(),
                'end_date' => $endDate->toISOString(),
                'ttl' => self::USER_CACHE_TTL,
            ]);

            $data = $this->calculateUserAnalytics($user, $startDate, $endDate);

            Log::info('User analytics calculated and cached', [
                'cache_key' => $cacheKey,
                'user_id' => $user->id,
                'expires_at' => now()->addSeconds(self::USER_CACHE_TTL)->toISOString(),
                'data_size' => strlen(serialize($data)),
            ]);

            return $data;
        });
    }

    private function buildSystemCacheKey(Carbon $startDate, Carbon $endDate): string
    {
        return "analytics:system:{$startDate->format('Y-m-d')}:{$endDate->format('Y-m-d')}";
    }

    private function buildUserCacheKey(int $userId, Carbon $startDate, Carbon $endDate): string
    {
        return "analytics:user:{$userId}:{$startDate->format('Y-m-d')}:{$endDate->format('Y-m-d')}";
    }

    private function calculateSystemAnalytics(Carbon $startDate, Carbon $endDate): array
    {
        $bookingStats = Booking::whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('
                COUNT(*) as total_bookings,
                SUM(CASE WHEN status IN (?, ?) THEN 1 ELSE 0 END) as active_bookings,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as pending_bookings,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as completed_bookings,
                SUM(CASE WHEN status IN (?, ?) THEN total_amount ELSE 0 END) as total_revenue
            ', [
                BookingStatus::CONFIRMED->value,
                BookingStatus::PENDING->value,
                BookingStatus::PENDING->value,
                BookingStatus::COMPLETED->value,
                BookingStatus::COMPLETED->value,
                BookingStatus::CONFIRMED->value,
            ])
            ->first();

        $bookingsByStatus = Booking::whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get()
            ->mapWithKeys(function ($item) {
                return [$item->status->value => $item->count];
            });

        $topWorkspaces = $this->getTopWorkspaces($startDate, $endDate);
        $recentBookings = $this->getRecentBookings($startDate, $endDate);
        $recentWorkspaces = $this->getRecentWorkspaces();

        return [
            'user_stats' => [
                'total_bookings' => $bookingStats->total_bookings ?? 0,
                'active_bookings' => $bookingStats->active_bookings ?? 0,
                'pending_bookings' => $bookingStats->pending_bookings ?? 0,
                'completed_bookings' => $bookingStats->completed_bookings ?? 0,
                'total_spent' => $bookingStats->total_revenue ?? 0,
            ],
            'system_stats' => [
                'total_workspaces' => Workspace::count(),
                'total_revenue' => $bookingStats->total_revenue ?? 0,
                'total_bookings' => $bookingStats->total_bookings ?? 0,
                'active_bookings' => $bookingStats->active_bookings ?? 0,
                'bookings_by_status' => $bookingsByStatus,
                'top_workspaces' => $topWorkspaces,
            ],
            'recent_activity' => [
                'recent_bookings' => $recentBookings,
                'recent_workspaces' => $recentWorkspaces,
            ],
            'period' => [
                'start_date' => $startDate->toISOString(),
                'end_date' => $endDate->toISOString(),
            ],
        ];
    }

    private function calculateUserAnalytics(User $user, Carbon $startDate, Carbon $endDate): array
    {
        $userStats = Booking::where('user_id', $user->id)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('
                COUNT(*) as total_bookings,
                SUM(CASE WHEN status IN (?, ?) THEN 1 ELSE 0 END) as active_bookings,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as pending_bookings,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as completed_bookings,
                SUM(CASE WHEN status IN (?, ?) THEN total_amount ELSE 0 END) as total_spent
            ', [
                BookingStatus::CONFIRMED->value,
                BookingStatus::PENDING->value,
                BookingStatus::PENDING->value,
                BookingStatus::COMPLETED->value,
                BookingStatus::COMPLETED->value,
                BookingStatus::CONFIRMED->value,
            ])
            ->first();

        $recentBookings = $this->getRecentUserBookings($user->id, $startDate, $endDate);
        $recentWorkspaces = $this->getRecentWorkspaces();

        return [
            'user_stats' => [
                'total_bookings' => $userStats->total_bookings ?? 0,
                'active_bookings' => $userStats->active_bookings ?? 0,
                'pending_bookings' => $userStats->pending_bookings ?? 0,
                'completed_bookings' => $userStats->completed_bookings ?? 0,
                'total_spent' => $userStats->total_spent ?? 0,
            ],
            'system_stats' => [
                'total_workspaces' => Workspace::where('is_active', true)->count(),
            ],
            'recent_activity' => [
                'recent_bookings' => $recentBookings,
                'recent_workspaces' => $recentWorkspaces,
            ],
            'period' => [
                'start_date' => $startDate->toISOString(),
                'end_date' => $endDate->toISOString(),
            ],
        ];
    }

    private function getTopWorkspaces(Carbon $startDate, Carbon $endDate): array
    {
        return Workspace::withCount(['bookings' => function ($query) use ($startDate, $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
        }])
            ->orderBy('bookings_count', 'desc')
            ->take(5)
            ->get()
            ->map(function ($workspace) {
                return [
                    'id' => $workspace->id,
                    'name' => $workspace->name,
                    'bookings_count' => $workspace->bookings_count,
                ];
            })
            ->toArray();
    }

    private function getRecentBookings(Carbon $startDate, Carbon $endDate): array
    {
        return Booking::with(['user:id,name,email', 'workspace:id,name,location'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->latest()
            ->take(3)
            ->get()
            ->toArray();
    }

    private function getRecentUserBookings(int $userId, Carbon $startDate, Carbon $endDate): array
    {
        return Booking::with(['workspace:id,name,location'])
            ->where('user_id', $userId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->latest()
            ->take(5)
            ->get()
            ->toArray();
    }

    private function getRecentWorkspaces(): array
    {
        return Workspace::where('is_active', true)
            ->latest()
            ->take(3)
            ->get()
            ->toArray();
    }

    public function clearAllCache(): void
    {
        Log::info('Clearing all analytics cache');
        Cache::flush();
        Log::info('All analytics cache cleared successfully');
    }

    public function clearSystemCache(Carbon $startDate, Carbon $endDate): void
    {
        $cacheKey = $this->buildSystemCacheKey($startDate, $endDate);
        Log::info('Clearing system analytics cache', [
            'cache_key' => $cacheKey,
            'start_date' => $startDate->toISOString(),
            'end_date' => $endDate->toISOString(),
        ]);

        Cache::forget($cacheKey);
        Log::info('System analytics cache cleared', ['cache_key' => $cacheKey]);
    }

    public function clearUserCache(int $userId, Carbon $startDate, Carbon $endDate): void
    {
        $cacheKey = $this->buildUserCacheKey($userId, $startDate, $endDate);
        Log::info('Clearing user analytics cache', [
            'cache_key' => $cacheKey,
            'user_id' => $userId,
            'start_date' => $startDate->toISOString(),
            'end_date' => $endDate->toISOString(),
        ]);

        Cache::forget($cacheKey);
        Log::info('User analytics cache cleared', ['cache_key' => $cacheKey, 'user_id' => $userId]);
    }

    public function clearAllUserCache(int $userId): void
    {
        $pattern = "analytics:user:{$userId}:*";
        Log::info('Clearing all user analytics cache', [
            'user_id' => $userId,
            'pattern' => $pattern,
        ]);

        $this->clearCacheByPattern($pattern);
        Log::info('All user analytics cache cleared', ['user_id' => $userId]);
    }

    private function clearCacheByPattern(string $pattern): void
    {
        if (config('cache.default') === 'redis') {
            $redis = Cache::getRedis();
            $keys = $redis->keys($pattern);
            if (! empty($keys)) {
                $redis->del($keys);
                Log::info('Cache cleared by pattern (Redis)', [
                    'pattern' => $pattern,
                    'keys_cleared' => count($keys),
                ]);
            }
        } else {
            Cache::flush();
            Log::info('Cache cleared by pattern (fallback)', ['pattern' => $pattern]);
        }
    }
}
