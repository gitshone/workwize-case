<?php

namespace App\Http\Resources;

use App\Enums\BookingStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

/**
 * @OA\Schema(
 *     schema="BookingCollection",
 *     type="object",
 *     title="Booking Collection",
 *     description="Collection of booking resources with metadata",
 *
 *     @OA\Property(
 *         property="data",
 *         type="array",
 *
 *         @OA\Items(ref="#/components/schemas/BookingResource")
 *     ),
 *
 *     @OA\Property(
 *         property="meta",
 *         type="object",
 *         @OA\Property(property="total_bookings", type="integer", example=25),
 *         @OA\Property(property="active_bookings", type="integer", example=18),
 *         @OA\Property(property="total_revenue", type="number", format="float", example=1250.00)
 *     )
 * )
 */
class BookingCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => BookingResource::collection($this->collection),
            'meta' => [
                'total_bookings' => $this->collection->count(),
                'active_bookings' => $this->collection->where('status', '!=', BookingStatus::CANCELLED)->count(),
                'total_revenue' => $this->collection->where('status', BookingStatus::COMPLETED)->sum('total_amount'),
            ],
        ];
    }
}
