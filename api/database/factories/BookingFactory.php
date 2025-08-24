<?php

namespace Database\Factories;

use App\Enums\BookingStatus;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Booking>
 */
class BookingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startTime = fake()->dateTimeBetween('now', '+2 weeks');
        $endTime = clone $startTime;
        $endTime->modify('+'.fake()->numberBetween(1, 8).' hours');

        return [
            'user_id' => User::factory(),
            'workspace_id' => Workspace::factory(),
            'start_time' => $startTime,
            'end_time' => $endTime,
            'status' => fake()->randomElement(BookingStatus::cases()),
            'notes' => fake()->optional(0.7)->sentence(),
            'total_amount' => fake()->randomFloat(2, 25, 500),
        ];
    }

    /**
     * Indicate that the booking is pending.
     */
    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BookingStatus::PENDING,
        ]);
    }

    /**
     * Indicate that the booking is confirmed.
     */
    public function confirmed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BookingStatus::CONFIRMED,
        ]);
    }

    /**
     * Indicate that the booking is cancelled.
     */
    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BookingStatus::CANCELLED,
        ]);
    }

    /**
     * Indicate that the booking is completed.
     */
    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BookingStatus::COMPLETED,
        ]);
    }

    /**
     * Indicate that the booking is for today.
     */
    public function today(): static
    {
        $startTime = now()->setHour(fake()->numberBetween(9, 16));
        $endTime = clone $startTime;
        $endTime->modify('+'.fake()->numberBetween(1, 4).' hours');

        return $this->state(fn (array $attributes) => [
            'start_time' => $startTime,
            'end_time' => $endTime,
        ]);
    }

    /**
     * Indicate that the booking is for tomorrow.
     */
    public function tomorrow(): static
    {
        $startTime = now()->addDay()->setHour(fake()->numberBetween(9, 16));
        $endTime = clone $startTime;
        $endTime->modify('+'.fake()->numberBetween(1, 4).' hours');

        return $this->state(fn (array $attributes) => [
            'start_time' => $startTime,
            'end_time' => $endTime,
        ]);
    }
}
