<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @OA\Schema(
 *     schema="WorkspaceResource",
 *     type="object",
 *     title="Workspace Resource",
 *     description="Workspace resource response",
 *
 *     @OA\Property(property="id", type="integer", example=1),
 *     @OA\Property(property="name", type="string", example="Modern Office Suite"),
 *     @OA\Property(property="location", type="string", example="Downtown, New York"),
 *     @OA\Property(property="capacity", type="integer", example=8),
 *     @OA\Property(property="description", type="string", nullable=true, example="Bright and spacious office suite"),
 *     @OA\Property(property="amenities", type="array", @OA\Items(type="string"), example={"WiFi", "Air Conditioning"}),
 *     @OA\Property(property="hourly_rate", type="number", format="float", example=45.00),
 *     @OA\Property(property="is_active", type="boolean", example=true),
 *     @OA\Property(property="image_url", type="string", nullable=true, example="https://example.com/image.jpg"),
 *     @OA\Property(property="created_at", type="string", format="date-time"),
 *     @OA\Property(property="updated_at", type="string", format="date-time"),
 *     @OA\Property(property="bookings", type="array", @OA\Items(ref="#/components/schemas/BookingResource"), description="Available when bookings are loaded"),
 *     @OA\Property(property="active_bookings_count", type="integer", example=3, description="Count of active bookings")
 * )
 */
class WorkspaceResource extends JsonResource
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
            'name' => $this->name,
            'location' => $this->location,
            'capacity' => $this->capacity,
            'description' => $this->description,
            'amenities' => $this->amenities,
            'hourly_rate' => $this->hourly_rate,
            'is_active' => $this->is_active,
            'image_url' => $this->image_url,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),

            // Conditional includes
            'bookings' => BookingResource::collection($this->whenLoaded('bookings')),
            'active_bookings_count' => $this->when(
                $this->relationLoaded('activeBookings'),
                fn () => $this->activeBookings->count()
            ),
        ];
    }
}
