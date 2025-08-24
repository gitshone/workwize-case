<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @OA\Schema(
 *     schema="AnalyticsResource",
 *     title="Analytics Resource",
 *     description="Analytics data for dashboard and reporting",
 *
 *     @OA\Property(
 *         property="user_stats",
 *         type="object",
 *         @OA\Property(property="total_bookings", type="integer", example=12),
 *         @OA\Property(property="active_bookings", type="integer", example=3),
 *         @OA\Property(property="pending_bookings", type="integer", example=1),
 *         @OA\Property(property="completed_bookings", type="integer", example=8),
 *         @OA\Property(property="total_spent", type="number", format="float", example=240.00)
 *     ),
 *     @OA\Property(
 *         property="system_stats",
 *         type="object",
 *         @OA\Property(property="total_workspaces", type="integer", example=25),
 *         @OA\Property(property="total_revenue", type="number", format="float", example=1500.00),
 *         @OA\Property(property="total_bookings", type="integer", example=67),
 *         @OA\Property(property="bookings_by_status", type="array", @OA\Items(
 *             @OA\Property(property="status", type="string", example="confirmed"),
 *             @OA\Property(property="count", type="integer", example=25)
 *         )),
 *         @OA\Property(property="top_workspaces", type="array", @OA\Items(
 *             @OA\Property(property="id", type="integer", example=1),
 *             @OA\Property(property="name", type="string", example="Conference Room A"),
 *             @OA\Property(property="bookings_count", type="integer", example=15)
 *         ))
 *     ),
 *     @OA\Property(
 *         property="recent_activity",
 *         type="object",
 *         @OA\Property(property="recent_bookings", type="array", @OA\Items(ref="#/components/schemas/BookingResource")),
 *         @OA\Property(property="recent_workspaces", type="array", @OA\Items(ref="#/components/schemas/WorkspaceResource"))
 *     ),
 *     @OA\Property(
 *         property="period",
 *         type="object",
 *         @OA\Property(property="start_date", type="string", format="date-time"),
 *         @OA\Property(property="end_date", type="string", format="date-time")
 *     )
 * )
 */
class AnalyticsResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'user_stats' => $this->resource['user_stats'] ?? null,
            'system_stats' => $this->resource['system_stats'] ?? null,
            'recent_activity' => $this->resource['recent_activity'] ?? null,
            'period' => $this->resource['period'] ?? null,
        ];
    }
}
