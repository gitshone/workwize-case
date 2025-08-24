<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BookingIndexTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected User $user;

    protected User $admin;

    protected Workspace $workspace;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->employee()->create();
        $this->admin = User::factory()->admin()->create();
        $this->workspace = Workspace::factory()->create();
    }

    /** @test */
    public function user_can_see_own_bookings_only()
    {
        Sanctum::actingAs($this->user);

        // Create bookings for different users
        $userBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $otherUser = User::factory()->create();
        $otherUserBooking = Booking::factory()->create([
            'user_id' => $otherUser->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $response = $this->getJson('/api/bookings');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $userBooking->id)
            ->assertJsonMissing(['data' => [['id' => $otherUserBooking->id]]]);
    }

    /** @test */
    public function admin_can_see_all_bookings()
    {
        Sanctum::actingAs($this->admin);

        // Create bookings for different users
        $userBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $otherUser = User::factory()->create();
        $otherUserBooking = Booking::factory()->create([
            'user_id' => $otherUser->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $response = $this->getJson('/api/bookings');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data');
    }

    /** @test */
    public function can_filter_bookings_by_status()
    {
        Sanctum::actingAs($this->user);

        // Create bookings with different statuses
        $pendingBooking = Booking::factory()->pending()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $confirmedBooking = Booking::factory()->confirmed()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $cancelledBooking = Booking::factory()->cancelled()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        // Filter by pending status
        $response = $this->getJson('/api/bookings?status=pending');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $pendingBooking->id);

        // Filter by confirmed status
        $response = $this->getJson('/api/bookings?status=confirmed');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $confirmedBooking->id);
    }

    /** @test */
    public function can_filter_bookings_by_date_range()
    {
        Sanctum::actingAs($this->user);

        $today = now()->setHour(9);
        $tomorrow = now()->addDay()->setHour(9);
        $nextWeek = now()->addWeek()->setHour(9);

        // Create bookings for different dates
        $todayBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'start_time' => $today,
            'end_time' => $today->copy()->addHours(2),
        ]);

        $tomorrowBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'start_time' => $tomorrow,
            'end_time' => $tomorrow->copy()->addHours(2),
        ]);

        $nextWeekBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'start_time' => $nextWeek,
            'end_time' => $nextWeek->copy()->addHours(2),
        ]);

        // Filter by start date (tomorrow onwards)
        $response = $this->getJson('/api/bookings?start_date='.$tomorrow->format('Y-m-d'));

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data')
            ->assertJsonMissing(['data' => [['id' => $todayBooking->id]]]);

        // Filter by end date (up to tomorrow)
        $response = $this->getJson('/api/bookings?end_date='.$tomorrow->format('Y-m-d'));

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data')
            ->assertJsonMissing(['data' => [['id' => $nextWeekBooking->id]]]);
    }

    /** @test */
    public function can_filter_bookings_by_workspace()
    {
        Sanctum::actingAs($this->user);

        $workspace2 = Workspace::factory()->create();

        $booking1 = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $booking2 = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $workspace2->id,
        ]);

        $response = $this->getJson('/api/bookings?workspace_id='.$this->workspace->id);

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $booking1->id)
            ->assertJsonMissing(['data' => [['id' => $booking2->id]]]);
    }

    /** @test */
    public function admin_can_filter_bookings_by_user()
    {
        Sanctum::actingAs($this->admin);

        $otherUser = User::factory()->create();

        $userBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $otherUserBooking = Booking::factory()->create([
            'user_id' => $otherUser->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $response = $this->getJson('/api/bookings?user_id='.$this->user->id);

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $userBooking->id)
            ->assertJsonMissing(['data' => [['id' => $otherUserBooking->id]]]);
    }

    /** @test */
    public function regular_user_cannot_filter_by_user_id()
    {
        Sanctum::actingAs($this->user);

        $otherUser = User::factory()->create();

        $userBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $otherUserBooking = Booking::factory()->create([
            'user_id' => $otherUser->id,
            'workspace_id' => $this->workspace->id,
        ]);

        // User tries to filter by another user's ID
        $response = $this->getJson('/api/bookings?user_id='.$otherUser->id);

        // Should still only show user's own bookings
        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $userBooking->id);
    }

    /** @test */
    public function bookings_are_paginated()
    {
        Sanctum::actingAs($this->user);

        // Create 7 bookings (more than the default pagination of 5)
        Booking::factory()->count(7)->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $response = $this->getJson('/api/bookings');

        $response->assertStatus(200)
            ->assertJsonCount(5, 'data') // First page should have 5 items
            ->assertJsonStructure([
                'data',
                'links',
                'meta' => [
                    'current_page',
                    'per_page',
                    'total',
                    'last_page',
                ],
            ])
            ->assertJsonPath('meta.per_page', 5)
            ->assertJsonPath('meta.total', 7)
            ->assertJsonPath('meta.last_page', 2);
    }

    /** @test */
    public function bookings_are_ordered_by_latest_first()
    {
        Sanctum::actingAs($this->user);

        $oldBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'created_at' => now()->subDays(2),
        ]);

        $newBooking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'created_at' => now(),
        ]);

        $response = $this->getJson('/api/bookings');

        $response->assertStatus(200)
            ->assertJsonPath('data.0.id', $newBooking->id)
            ->assertJsonPath('data.1.id', $oldBooking->id);
    }

    /** @test */
    public function response_includes_workspace_and_user_relationships()
    {
        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);

        $response = $this->getJson('/api/bookings');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    [
                        'id',
                        'workspace' => [
                            'id',
                            'name',
                            'location',
                        ],
                        'user' => [
                            'id',
                            'name',
                            'email',
                        ],
                    ],
                ],
            ]);
    }
}
