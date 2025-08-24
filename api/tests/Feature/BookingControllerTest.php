<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Events\BookingCancelled;
use App\Events\BookingCreated;
use App\Events\BookingUpdated;
use App\Mail\BookingCancelled as BookingCancelledMail;
use App\Mail\BookingConfirmation;
use App\Mail\BookingUpdated as BookingUpdatedMail;
use App\Models\Booking;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BookingControllerTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected User $user;

    protected User $admin;

    protected Workspace $workspace;

    protected function setUp(): void
    {
        parent::setUp();

        // Create test users
        $this->user = User::factory()->create(['role' => 'employee']);
        $this->admin = User::factory()->create(['role' => 'admin']);

        // Create test workspace
        $this->workspace = Workspace::factory()->create([
            'name' => 'Test Workspace',
            'location' => 'Test Location',
            'hourly_rate' => 25.00,
            'is_active' => true,
        ]);
    }

    /** @test */
    public function user_can_create_booking_with_valid_data()
    {
        Event::fake();
        Mail::fake();

        Sanctum::actingAs($this->user);

        $bookingData = [
            'workspace_id' => $this->workspace->id,
            'start_time' => now()->addDay()->setHour(9)->setMinute(0),
            'end_time' => now()->addDay()->setHour(17)->setMinute(0),
            'notes' => 'Test booking notes',
        ];

        $response = $this->postJson('/api/bookings', $bookingData);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'message',
                'booking' => [
                    'id',
                    'user_id',
                    'workspace_id',
                    'start_time',
                    'end_time',
                    'status',
                    'notes',
                    'total_amount',
                    'workspace' => ['id', 'name', 'location', 'hourly_rate'],
                    'user' => ['id', 'name', 'email'],
                ],
            ]);

        $this->assertDatabaseHas('bookings', [
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'status' => BookingStatus::PENDING,
            'notes' => 'Test booking notes',
        ]);

        // Check if total amount was calculated correctly (8 hours * $25 = $200)
        $this->assertDatabaseHas('bookings', [
            'total_amount' => 200.00,
        ]);

        Event::assertDispatched(BookingCreated::class);
        Mail::assertSent(BookingConfirmation::class);
    }

    /** @test */
    public function user_cannot_create_booking_when_workspace_is_unavailable()
    {
        Sanctum::actingAs($this->user);

        // Create a conflicting booking
        Booking::factory()->create([
            'workspace_id' => $this->workspace->id,
            'start_time' => now()->addDay()->setHour(10)->setMinute(0),
            'end_time' => now()->addDay()->setHour(16)->setMinute(0),
            'status' => BookingStatus::CONFIRMED,
        ]);

        $bookingData = [
            'workspace_id' => $this->workspace->id,
            'start_time' => now()->addDay()->setHour(9)->setMinute(0),
            'end_time' => now()->addDay()->setHour(17)->setMinute(0),
            'notes' => 'Test booking notes',
        ];

        $response = $this->postJson('/api/bookings', $bookingData);

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Workspace is not available for the selected time',
            ]);

        $this->assertDatabaseMissing('bookings', [
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
        ]);
    }

    /** @test */
    public function user_cannot_create_booking_with_invalid_workspace()
    {
        Sanctum::actingAs($this->user);

        $bookingData = [
            'workspace_id' => 99999, // Non-existent workspace
            'start_time' => now()->addDay()->setHour(9)->setMinute(0),
            'end_time' => now()->addDay()->setHour(17)->setMinute(0),
            'notes' => 'Test booking notes',
        ];

        $response = $this->postJson('/api/bookings', $bookingData);

        $response->assertStatus(404);
    }

    /** @test */
    public function user_can_update_own_booking_with_valid_data()
    {
        Event::fake();
        Mail::fake();

        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'start_time' => now()->addDay()->setHour(9)->setMinute(0),
            'end_time' => now()->addDay()->setHour(17)->setMinute(0),
            'status' => BookingStatus::PENDING,
        ]);

        $updateData = [
            'start_time' => now()->addDay()->setHour(10)->setMinute(0),
            'end_time' => now()->addDay()->setHour(18)->setMinute(0),
            'notes' => 'Updated notes',
        ];

        $response = $this->putJson("/api/bookings/{$booking->id}", $updateData);

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Booking updated successfully',
            ]);

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'notes' => 'Updated notes',
        ]);

        // Check if total amount was recalculated (8 hours * $25 = $200)
        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'total_amount' => 200.00,
        ]);

        Event::assertDispatched(BookingUpdated::class);
        Mail::assertSent(BookingUpdatedMail::class);
    }

    /** @test */
    public function user_cannot_update_completed_booking()
    {
        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'status' => BookingStatus::COMPLETED,
        ]);

        $updateData = [
            'notes' => 'Updated notes',
        ];

        $response = $this->putJson("/api/bookings/{$booking->id}", $updateData);

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Cannot update completed or cancelled bookings',
            ]);

        $this->assertDatabaseMissing('bookings', [
            'id' => $booking->id,
            'notes' => 'Updated notes',
        ]);
    }

    /** @test */
    public function user_cannot_update_cancelled_booking()
    {
        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'status' => BookingStatus::CANCELLED,
        ]);

        $updateData = [
            'notes' => 'Updated notes',
        ];

        $response = $this->putJson("/api/bookings/{$booking->id}", $updateData);

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Cannot update completed or cancelled bookings',
            ]);
    }

    /** @test */
    public function user_cannot_update_booking_to_conflicting_time()
    {
        Sanctum::actingAs($this->user);

        // Create the booking to update
        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'start_time' => now()->addDay()->setHour(9)->setMinute(0),
            'end_time' => now()->addDay()->setHour(17)->setMinute(0),
            'status' => BookingStatus::PENDING,
        ]);

        // Create a conflicting booking
        Booking::factory()->create([
            'workspace_id' => $this->workspace->id,
            'start_time' => now()->addDay()->setHour(10)->setMinute(0),
            'end_time' => now()->addDay()->setHour(16)->setMinute(0),
            'status' => BookingStatus::CONFIRMED,
        ]);

        $updateData = [
            'start_time' => now()->addDay()->setHour(9)->setMinute(0),
            'end_time' => now()->addDay()->setHour(17)->setMinute(0),
        ];

        $response = $this->putJson("/api/bookings/{$booking->id}", $updateData);

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Workspace is not available for the selected time',
            ]);
    }

    /** @test */
    public function user_can_cancel_own_pending_booking()
    {
        Event::fake();
        Mail::fake();

        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'status' => BookingStatus::PENDING,
        ]);

        $response = $this->postJson("/api/bookings/{$booking->id}/cancel");

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Booking cancelled successfully',
            ]);

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => BookingStatus::CANCELLED,
        ]);

        Event::assertDispatched(BookingCancelled::class);
        Mail::assertSent(BookingCancelledMail::class);
    }

    /** @test */
    public function user_cannot_cancel_already_cancelled_booking()
    {
        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'status' => BookingStatus::CANCELLED,
        ]);

        $response = $this->postJson("/api/bookings/{$booking->id}/cancel");

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Booking is already cancelled',
            ]);

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => BookingStatus::CANCELLED,
        ]);
    }

    /** @test */
    public function user_cannot_cancel_completed_booking()
    {
        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $this->user->id,
            'workspace_id' => $this->workspace->id,
            'status' => BookingStatus::COMPLETED,
        ]);

        $response = $this->postJson("/api/bookings/{$booking->id}/cancel");

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Cannot cancel completed bookings',
            ]);

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => BookingStatus::COMPLETED,
        ]);
    }

    /** @test */
    public function user_cannot_cancel_another_users_booking()
    {
        $otherUser = User::factory()->create(['role' => 'employee']);

        Sanctum::actingAs($this->user);

        $booking = Booking::factory()->create([
            'user_id' => $otherUser->id,
            'workspace_id' => $this->workspace->id,
            'status' => BookingStatus::PENDING,
        ]);

        $response = $this->postJson("/api/bookings/{$booking->id}/cancel");

        $response->assertStatus(403);
    }
}
