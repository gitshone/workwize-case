<?php

namespace App\Models;

use App\Enums\BookingStatus;
use App\Enums\WorkspaceStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Workspace extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'location',
        'capacity',
        'description',
        'amenities',
        'hourly_rate',
        'is_active',
        'image_url',
    ];

    protected function casts(): array
    {
        return [
            'amenities' => 'array',
            'hourly_rate' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the workspace status as an enum.
     */
    public function getStatusAttribute(): WorkspaceStatus
    {
        return WorkspaceStatus::fromBool($this->is_active);
    }

    /**
     * Set the workspace status from an enum.
     */
    public function setStatusAttribute(WorkspaceStatus $status): void
    {
        $this->is_active = $status->toBool();
    }

    /**
     * Get the bookings for the workspace.
     */
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Get active bookings for the workspace.
     */
    public function activeBookings()
    {
        return $this->hasMany(Booking::class)->whereIn('status', [BookingStatus::PENDING, BookingStatus::CONFIRMED]);
    }

    /**
     * Check if workspace is available for a given time range.
     */
    public function isAvailable($startTime, $endTime)
    {
        return ! $this->bookings()
            ->where('status', '!=', BookingStatus::CANCELLED)
            ->where(function ($query) use ($startTime, $endTime) {
                $query->whereBetween('start_time', [$startTime, $endTime])
                    ->orWhereBetween('end_time', [$startTime, $endTime])
                    ->orWhere(function ($q) use ($startTime, $endTime) {
                        $q->where('start_time', '<=', $startTime)
                            ->where('end_time', '>=', $endTime);
                    });
            })
            ->exists();
    }

    /**
     * Scope a query to only include active workspaces.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
