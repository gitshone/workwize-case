<?php

namespace App\Enums;

enum BookingStatus: string
{
    case PENDING = 'pending';
    case CONFIRMED = 'confirmed';
    case CANCELLED = 'cancelled';
    case COMPLETED = 'completed';

    /**
     * Get all status values as an array.
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Get all status cases as an array.
     */
    public static function allCases(): array
    {
        return [
            self::PENDING,
            self::CONFIRMED,
            self::CANCELLED,
            self::COMPLETED,
        ];
    }

    /**
     * Get the display label for the status.
     */
    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Pending',
            self::CONFIRMED => 'Confirmed',
            self::CANCELLED => 'Cancelled',
            self::COMPLETED => 'Completed',
        };
    }

    /**
     * Check if the status allows updates.
     */
    public function allowsUpdates(): bool
    {
        return ! in_array($this, [self::COMPLETED, self::CANCELLED]);
    }

    /**
     * Check if the status allows cancellation.
     */
    public function allowsCancellation(): bool
    {
        return ! in_array($this, [self::COMPLETED, self::CANCELLED]);
    }

    /**
     * Check if the status is considered active.
     */
    public function isActive(): bool
    {
        return in_array($this, [self::PENDING, self::CONFIRMED]);
    }

    /**
     * Check if the status is considered completed.
     */
    public function isCompleted(): bool
    {
        return $this === self::COMPLETED;
    }

    /**
     * Check if the status is considered cancelled.
     */
    public function isCancelled(): bool
    {
        return $this === self::CANCELLED;
    }
}
