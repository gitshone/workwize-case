<?php

namespace App\Http\Controllers\Api;

use App\Enums\BookingStatus;
use App\Events\BookingCancelled;
use App\Events\BookingCreated;
use App\Events\BookingUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Requests\UpdateBookingRequest;
use App\Http\Resources\BookingResource;
use App\Mail\BookingCancelled as BookingCancelledMail;
use App\Mail\BookingConfirmation;
use App\Mail\BookingUpdated as BookingUpdatedMail;
use App\Models\Booking;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class BookingController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/bookings",
     *     operationId="getBookings",
     *     tags={"Bookings"},
     *     summary="Get list of bookings with optional filters",
     *     description="Users see their own bookings, admins see all bookings. Supports filtering by status, date range, workspace, and user (admin only).",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\Parameter(
     *         name="status",
     *         in="query",
     *         description="Filter by booking status",
     *         required=false,
     *
     *         @OA\Schema(type="string", enum={"pending", "confirmed", "cancelled", "completed"}, example="confirmed")
     *     ),
     *
     *     @OA\Parameter(
     *         name="start_date",
     *         in="query",
     *         description="Filter by start date (YYYY-MM-DD)",
     *         required=false,
     *
     *         @OA\Schema(type="string", format="date")
     *     ),
     *
     *     @OA\Parameter(
     *         name="end_date",
     *         in="query",
     *         description="Filter by end date (YYYY-MM-DD)",
     *         required=false,
     *
     *         @OA\Schema(type="string", format="date")
     *     ),
     *
     *     @OA\Parameter(
     *         name="workspace_id",
     *         in="query",
     *         description="Filter by workspace ID",
     *         required=false,
     *
     *         @OA\Schema(type="integer")
     *     ),
     *
     *     @OA\Parameter(
     *         name="user_id",
     *         in="query",
     *         description="Filter by user ID (admin only)",
     *         required=false,
     *
     *         @OA\Schema(type="integer")
     *     ),
     *
     *     @OA\Response(
     *         response=200,
     *         description="List of bookings",
     *
     *         @OA\JsonContent(
     *             allOf={
     *
     *                 @OA\Schema(ref="#/components/schemas/PaginatedResponse"),
     *                 @OA\Schema(
     *
     *                     @OA\Property(property="data", type="array", @OA\Items(ref="#/components/schemas/BookingResource"))
     *                 )
     *             }
     *         )
     *     )
     * )
     */
    /**
     * Display a listing of bookings with optional filters.
     * Users see their own bookings, admins see all bookings.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Booking::with(['user:id,name,email', 'workspace:id,name,location']);

        // If not admin, only show user's own bookings
        if (! $request->user()->isAdmin()) {
            $query->where('user_id', $request->user()->id);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range
        if ($request->has('start_date')) {
            $query->whereDate('start_time', '>=', $request->start_date);
        }

        if ($request->has('end_date')) {
            $query->whereDate('end_time', '<=', $request->end_date);
        }

        // Filter by workspace
        if ($request->has('workspace_id')) {
            $query->where('workspace_id', $request->workspace_id);
        }

        // Filter by user (admin only)
        if ($request->has('user_id') && $request->user()->isAdmin()) {
            $query->where('user_id', $request->user_id);
        }

        $bookings = $query->latest()->paginate(5);

        return BookingResource::collection($bookings)->response();
    }

    /**
     * @OA\Post(
     *     path="/api/bookings",
     *     operationId="createBooking",
     *     tags={"Bookings"},
     *     summary="Create new booking",
     *     description="Create a new workspace booking",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\RequestBody(
     *         required=true,
     *
     *         @OA\JsonContent(ref="#/components/schemas/StoreBookingRequest")
     *     ),
     *
     *     @OA\Response(
     *         response=201,
     *         description="Booking created successfully",
     *
     *         @OA\JsonContent(
     *             allOf={
     *
     *                 @OA\Schema(ref="#/components/schemas/ResourceResponse"),
     *                 @OA\Schema(
     *
     *                     @OA\Property(property="booking", ref="#/components/schemas/BookingResource")
     *                 )
     *             }
     *         )
     *     ),
     *
     *     @OA\Response(response=422, description="Validation error or workspace not available"),
     *     @OA\Response(response=404, description="Workspace not found")
     * )
     */
    public function store(StoreBookingRequest $request): JsonResponse
    {
        $workspace = Workspace::findOrFail($request->workspace_id);

        // Check workspace availability
        if (! $workspace->isAvailable($request->start_time, $request->end_time)) {
            return response()->json([
                'message' => 'Workspace is not available for the selected time',
            ], 422);
        }

        $booking = new Booking($request->validated());
        $booking->user_id = $request->user()->id;

        // Calculate total amount
        $booking->total_amount = $booking->calculateTotalAmount();
        $booking->save();

        $booking->load(['workspace:id,name,location,hourly_rate', 'user:id,name,email']);

        // Dispatch event and send email
        event(new BookingCreated($booking));
        Mail::to($booking->user->email)->send(new BookingConfirmation($booking));

        return response()->json([
            'message' => 'Booking created successfully',
            'booking' => new BookingResource($booking),
        ], 201);
    }

    /**
     * Display the specified booking.
     */
    public function show(Request $request, Booking $booking): JsonResponse
    {
        $this->authorize('view', $booking);

        $booking->load(['workspace', 'user:id,name,email']);

        return response()->json([
            'booking' => new BookingResource($booking),
        ]);
    }

    /**
     * Update the specified booking.
     */
    public function update(UpdateBookingRequest $request, Booking $booking): JsonResponse
    {
        $this->authorize('update', $booking);

        // Don't allow updates to completed or cancelled bookings
        if (in_array($booking->status, [BookingStatus::COMPLETED, BookingStatus::CANCELLED])) {
            return response()->json([
                'message' => 'Cannot update completed or cancelled bookings',
            ], 422);
        }

        // If time is being changed, check availability
        if ($request->has('start_time') || $request->has('end_time')) {
            $startTime = $request->start_time ?? $booking->start_time;
            $endTime = $request->end_time ?? $booking->end_time;

            $workspace = $booking->workspace;

            // Check availability excluding current booking
            $conflictingBookings = $workspace->bookings()
                ->where('id', '!=', $booking->id)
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

            if ($conflictingBookings) {
                return response()->json([
                    'message' => 'Workspace is not available for the selected time',
                ], 422);
            }
        }

        $booking->update($request->validated());

        // Recalculate total if time changed
        if ($request->has('start_time') || $request->has('end_time')) {
            $booking->total_amount = $booking->calculateTotalAmount();
            $booking->save();
        }

        $booking->load(['workspace:id,name,location', 'user:id,name,email']);

        // Dispatch event and send email
        $changes = $request->validated();
        event(new BookingUpdated($booking, $changes));
        Mail::to($booking->user->email)->send(new BookingUpdatedMail($booking, $changes));

        return response()->json([
            'message' => 'Booking updated successfully',
            'booking' => new BookingResource($booking),
        ]);
    }

    /**
     * Remove the specified booking.
     */
    public function destroy(Request $request, Booking $booking): JsonResponse
    {
        $this->authorize('delete', $booking);

        // Don't allow deletion of completed bookings
        if ($booking->status === BookingStatus::COMPLETED) {
            return response()->json([
                'message' => 'Cannot delete completed bookings',
            ], 422);
        }

        $booking->delete();

        return response()->json([
            'message' => 'Booking deleted successfully',
        ]);
    }

    /**
     * Cancel a booking.
     */
    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        $this->authorize('cancel', $booking);

        if ($booking->status === BookingStatus::CANCELLED) {
            return response()->json([
                'message' => 'Booking is already cancelled',
            ], 422);
        }

        if ($booking->status === BookingStatus::COMPLETED) {
            return response()->json([
                'message' => 'Cannot cancel completed bookings',
            ], 422);
        }

        $booking->update(['status' => BookingStatus::CANCELLED]);

        // Dispatch event and send email
        $booking->load(['workspace:id,name,location', 'user:id,name,email']);
        event(new BookingCancelled($booking));
        Mail::to($booking->user->email)->send(new BookingCancelledMail($booking));

        return response()->json([
            'message' => 'Booking cancelled successfully',
            'booking' => new BookingResource($booking),
        ]);
    }

    /**
     * Accept a booking (admin only).
     */
    public function accept(Request $request, Booking $booking): JsonResponse
    {
        $this->authorize('accept', $booking);

        if ($booking->status !== BookingStatus::PENDING) {
            return response()->json([
                'message' => 'Only pending bookings can be accepted',
            ], 422);
        }

        $booking->update(['status' => BookingStatus::CONFIRMED]);

        return response()->json([
            'message' => 'Booking accepted successfully',
            'booking' => new BookingResource($booking),
        ]);
    }

    /**
     * Decline a booking (admin only).
     */
    public function decline(Request $request, Booking $booking): JsonResponse
    {
        $this->authorize('decline', $booking);

        if ($booking->status !== BookingStatus::PENDING) {
            return response()->json([
                'message' => 'Only pending bookings can be declined',
            ], 422);
        }

        $booking->update(['status' => BookingStatus::CANCELLED]);

        return response()->json([
            'message' => 'Booking declined successfully',
            'booking' => new BookingResource($booking),
        ]);
    }
}
