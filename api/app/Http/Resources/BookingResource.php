<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @OA\Schema(
 *     schema="BookingResource",
 *     type="object",
 *     title="Booking Resource",
 *     description="Booking resource response",
 *
 *     @OA\Property(property="id", type="integer", example=1),
 *     @OA\Property(property="user_id", type="integer", example=1),
 *     @OA\Property(property="workspace_id", type="integer", example=1),
 *     @OA\Property(property="start_time", type="string", format="date-time", example="2024-01-15T09:00:00Z"),
 *     @OA\Property(property="end_time", type="string", format="date-time", example="2024-01-15T17:00:00Z"),
 *     @OA\Property(property="status", type="string", enum={"pending", "confirmed", "cancelled", "completed"}, example="confirmed"),
 *     @OA\Property(property="notes", type="string", nullable=true, example="Team meeting"),
 *     @OA\Property(property="total_amount", type="number", format="float", example=360.00),
 *     @OA\Property(property="duration_hours", type="integer", example=8),
 *     @OA\Property(property="is_active", type="boolean", example=true),
 *     @OA\Property(property="is_upcoming", type="boolean", example=false),
 *     @OA\Property(property="created_at", type="string", format="date-time"),
 *     @OA\Property(property="updated_at", type="string", format="date-time"),
 *     @OA\Property(property="user", ref="#/components/schemas/UserResource", description="Available when user is loaded"),
 *     @OA\Property(property="workspace", ref="#/components/schemas/WorkspaceResource", description="Available when workspace is loaded")
 * )
 */
class BookingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'workspace_id' => $this->workspace_id,
            'start_time' => $this->start_time?->toISOString(),
            'end_time' => $this->end_time?->toISOString(),
            'status' => $this->status,
            'notes' => $this->notes,
            'total_amount' => $this->total_amount,
            'duration_hours' => $this->getDurationInHours(),
            'is_active' => $this->isActive(),
            'is_upcoming' => $this->isUpcoming(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),

            // Conditional includes
            'user' => new UserResource($this->whenLoaded('user')),
            'workspace' => new WorkspaceResource($this->whenLoaded('workspace')),
        ];
    }
}
