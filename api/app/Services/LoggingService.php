<?php

namespace App\Services;

use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class LoggingService
{
    /**
     * Log API request information
     */
    public static function logApiRequest(Request $request, $response = null, $duration = null): void
    {
        $logData = [
            'type' => 'api_request',
            'method' => $request->method(),
            'url' => $request->fullUrl(),
            'user_id' => $request->user()?->id,
            'user_role' => $request->user()?->role,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'request_data' => $request->except(['password', 'password_confirmation']),
            'response_status' => $response?->getStatusCode(),
            'duration_ms' => $duration,
            'timestamp' => now()->toISOString(),
        ];

        Log::info('API Request', $logData);
    }

    /**
     * Log API errors with context
     */
    public static function logApiError(Exception $exception, ?Request $request = null): void
    {
        $logData = [
            'type' => 'api_error',
            'message' => $exception->getMessage(),
            'file' => $exception->getFile(),
            'line' => $exception->getLine(),
            'trace' => $exception->getTraceAsString(),
            'user_id' => $request?->user()?->id,
            'user_role' => $request?->user()?->role,
            'ip_address' => $request?->ip(),
            'url' => $request?->fullUrl(),
            'method' => $request?->method(),
            'timestamp' => now()->toISOString(),
        ];

        Log::error('API Error', $logData);
    }

    /**
     * Log security events
     */
    public static function logSecurityEvent(string $event, array $context = []): void
    {
        $logData = [
            'type' => 'security_event',
            'event' => $event,
            'context' => $context,
            'timestamp' => now()->toISOString(),
        ];

        Log::warning('Security Event', $logData);
    }

    /**
     * Log performance metrics
     */
    public static function logPerformanceMetric(string $metric, $value, array $context = []): void
    {
        $logData = [
            'type' => 'performance_metric',
            'metric' => $metric,
            'value' => $value,
            'context' => $context,
            'timestamp' => now()->toISOString(),
        ];

        Log::info('Performance Metric', $logData);
    }
}
