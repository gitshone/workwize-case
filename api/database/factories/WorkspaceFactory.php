<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Workspace>
 */
class WorkspaceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(2, true),
            'location' => fake()->city().', '.fake()->streetAddress(),
            'capacity' => fake()->numberBetween(1, 20),
            'description' => fake()->paragraph(),
            'amenities' => fake()->randomElements(['WiFi', 'Projector', 'Whiteboard', 'Coffee', 'Parking'], fake()->numberBetween(1, 3)),
            'hourly_rate' => fake()->randomFloat(2, 15, 100),
            'is_active' => true,
            'image_url' => fake()->imageUrl(640, 480, 'office'),
        ];
    }

    /**
     * Indicate that the workspace is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }

    /**
     * Indicate that the workspace is active.
     */
    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => true,
        ]);
    }
}
