<?php

namespace App\Models;

use App\Enums\BookingStatus;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'workspace_id',
        'start_time',
        'end_time',
        'status',
        'notes',
        'total_amount',
    ];

    protected function casts(): array
    {
        return [
            'start_time' => 'datetime',
            'end_time' => 'datetime',
            'total_amount' => 'decimal:2',
            'status' => BookingStatus::class,
        ];
    }

    /**
     * Get the user that owns the booking.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the workspace that belongs to the booking.
     */
    public function workspace()
    {
        return $this->belongsTo(Workspace::class);
    }

    /**
     * Calculate the duration in hours.
     */
    public function getDurationInHours()
    {
        return round($this->start_time->diffInHours($this->end_time), 2);
    }

    /**
     * Calculate total amount based on workspace hourly rate.
     */
    public function calculateTotalAmount()
    {
        if ($this->workspace) {
            return $this->getDurationInHours() * $this->workspace->hourly_rate;
        }

        return 0;
    }

    /**
     * Check if booking is currently active.
     */
    public function isActive()
    {
        $now = Carbon::now();

        return $this->status === BookingStatus::CONFIRMED &&
               $this->start_time <= $now &&
               $this->end_time >= $now;
    }

    /**
     * Check if booking is upcoming.
     */
    public function isUpcoming()
    {
        return $this->status === BookingStatus::CONFIRMED && $this->start_time > Carbon::now();
    }

    /**
     * Scope a query to only include active bookings.
     */
    public function scopeActive($query)
    {
        return $query->whereIn('status', [BookingStatus::PENDING, BookingStatus::CONFIRMED]);
    }

    /**
     * Scope a query to only include confirmed bookings.
     */
    public function scopeConfirmed($query)
    {
        return $query->where('status', BookingStatus::CONFIRMED);
    }

    /**
     * Scope a query to filter by date range.
     */
    public function scopeBetweenDates($query, $startDate, $endDate)
    {
        return $query->where('start_time', '>=', $startDate)
            ->where('end_time', '<=', $endDate);
    }
}
