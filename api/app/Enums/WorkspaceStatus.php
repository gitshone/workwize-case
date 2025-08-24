<?php

namespace App\Enums;

enum WorkspaceStatus: string
{
    case INACTIVE = 'inactive';
    case ACTIVE = 'active';

    /**
     * Get all status values as an array.
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Get the display label for the status.
     */
    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'Active',
            self::INACTIVE => 'Inactive',
        };
    }

    /**
     * Check if the workspace is available for booking.
     */
    public function isAvailable(): bool
    {
        return $this === self::ACTIVE;
    }

    /**
     * Convert to boolean for database compatibility.
     */
    public function toBool(): bool
    {
        return $this === self::ACTIVE;
    }

    /**
     * Create from boolean value.
     */
    public static function fromBool(bool $value): self
    {
        return $value ? self::ACTIVE : self::INACTIVE;
    }
}
