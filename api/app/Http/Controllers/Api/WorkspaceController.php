<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreWorkspaceRequest;
use App\Http\Requests\UpdateWorkspaceRequest;
use App\Http\Resources\WorkspaceResource;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WorkspaceController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/workspaces",
     *     operationId="getWorkspaces",
     *     tags={"Workspaces"},
     *     summary="Get list of workspaces",
     *     description="Get paginated list of workspaces with optional filtering",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\Parameter(
     *         name="location",
     *         in="query",
     *         description="Filter by location (partial match)",
     *         required=false,
     *
     *         @OA\Schema(type="string")
     *     ),
     *
     *     @OA\Parameter(
     *         name="min_capacity",
     *         in="query",
     *         description="Minimum capacity required",
     *         required=false,
     *
     *         @OA\Schema(type="integer")
     *     ),
     *
     *     @OA\Parameter(
     *         name="amenities",
     *         in="query",
     *         description="Comma-separated list of required amenities",
     *         required=false,
     *
     *         @OA\Schema(type="string")
     *     ),
     *
     *     @OA\Parameter(
     *         name="start_date",
     *         in="query",
     *         description="Check availability from date",
     *         required=false,
     *
     *         @OA\Schema(type="string", format="date-time")
     *     ),
     *
     *     @OA\Parameter(
     *         name="end_date",
     *         in="query",
     *         description="Check availability to date",
     *         required=false,
     *
     *         @OA\Schema(type="string", format="date-time")
     *     ),
     *
     *     @OA\Response(
     *         response=200,
     *         description="List of workspaces",
     *
     *         @OA\JsonContent(
     *             allOf={
     *
     *                 @OA\Schema(ref="#/components/schemas/PaginatedResponse"),
     *                 @OA\Schema(
     *
     *                     @OA\Property(property="data", type="array", @OA\Items(ref="#/components/schemas/WorkspaceResource"))
     *                 )
     *             }
     *         )
     *     )
     * )
     */
    public function index(Request $request): JsonResponse
    {
        $query = Workspace::query();

        // Filter by location
        if ($request->has('location')) {
            $query->where('location', 'like', '%'.$request->location.'%');
        }

        // Filter by capacity
        if ($request->has('min_capacity')) {
            $query->where('capacity', '>=', $request->min_capacity);
        }

        // Filter by amenities
        if ($request->has('amenities')) {
            $amenities = explode(',', $request->amenities);
            foreach ($amenities as $amenity) {
                $query->whereJsonContains('amenities', trim($amenity));
            }
        }

        // Filter by date availability
        if ($request->has('start_date') && $request->has('end_date')) {
            $startDate = $request->start_date;
            $endDate = $request->end_date;

            $query->whereDoesntHave('activeBookings', function ($q) use ($startDate, $endDate) {
                $q->where(function ($subQ) use ($startDate, $endDate) {
                    $subQ->where('start_time', '<', $endDate)
                        ->where('end_time', '>', $startDate);
                });
            });
        }

        // Filter by active status
        if (! $request->boolean('include_inactive', false)) {
            $query->active();
        }

        $workspaces = $query->paginate(15);

        return WorkspaceResource::collection($workspaces)->response();
    }

    /**
     * @OA\Post(
     *     path="/api/workspaces",
     *     operationId="storeWorkspace",
     *     tags={"Workspaces"},
     *     summary="Create a new workspace",
     *     description="Create a new workspace (admin only)",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\RequestBody(
     *         required=true,
     *
     *         @OA\JsonContent(ref="#/components/schemas/StoreWorkspaceRequest")
     *     ),
     *
     *     @OA\Response(
     *         response=201,
     *         description="Workspace created successfully",
     *
     *         @OA\JsonContent(
     *             allOf={
     *
     *                 @OA\Schema(ref="#/components/schemas/ResourceResponse"),
     *                 @OA\Schema(
     *
     *                     @OA\Property(property="workspace", ref="#/components/schemas/WorkspaceResource"))
     *             }
     *         )
     *     ),
     *
     *     @OA\Response(
     *         response=422,
     *         description="Validation error",
     *
     *         @OA\JsonContent(ref="#/components/schemas/ValidationError")
     *     )
     * )
     */
    public function store(StoreWorkspaceRequest $request): JsonResponse
    {
        $this->authorize('create', Workspace::class);

        $workspace = Workspace::create($request->validated());

        return response()->json([
            'message' => 'Workspace created successfully',
            'workspace' => new WorkspaceResource($workspace),
        ], 201);
    }

    /**
     * @OA\Get(
     *     path="/api/workspaces/{id}",
     *     operationId="showWorkspace",
     *     tags={"Workspaces"},
     *     summary="Get workspace details",
     *     description="Get detailed information about a specific workspace",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\Parameter(
     *         name="id",
     *         in="path",
     *         description="Workspace ID",
     *         required=true,
     *
     *         @OA\Schema(type="integer")
     *     ),
     *
     *     @OA\Response(
     *         response=200,
     *         description="Workspace details",
     *
     *         @OA\JsonContent(
     *
     *             @OA\Property(property="workspace", ref="#/components/schemas/WorkspaceResource")
     *         )
     *     ),
     *
     *     @OA\Response(
     *         response=404,
     *         description="Workspace not found"
     *     )
     * )
     */
    public function show(Workspace $workspace): JsonResponse
    {
        $workspace->load(['bookings' => function ($query) {
            $query->with(['user:id,name,email'])->latest()->take(5);
        }]);

        return response()->json([
            'workspace' => new WorkspaceResource($workspace),
        ]);
    }

    /**
     * @OA\Put(
     *     path="/api/workspaces/{id}",
     *     operationId="updateWorkspace",
     *     tags={"Workspaces"},
     *     summary="Update workspace",
     *     description="Update an existing workspace (admin only)",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\Parameter(
     *         name="id",
     *         in="path",
     *         description="Workspace ID",
     *         required=true,
     *
     *         @OA\Schema(type="integer")
     *     ),
     *
     *     @OA\RequestBody(
     *         required=true,
     *
     *         @OA\JsonContent(ref="#/components/schemas/UpdateWorkspaceRequest")
     *     ),
     *
     *     @OA\Response(
     *         response=200,
     *         description="Workspace updated successfully",
     *
     *         @OA\JsonContent(
     *             allOf={
     *
     *                 @OA\Schema(ref="#/components/schemas/ResourceResponse"),
     *                 @OA\Schema(
     *
     *                     @OA\Property(property="workspace", ref="#/components/schemas/WorkspaceResource"))
     *             }
     *         )
     *     ),
     *
     *     @OA\Response(
     *         response=422,
     *         description="Validation error",
     *
     *         @OA\JsonContent(ref="#/components/schemas/ValidationError")
     *     )
     * )
     */
    public function update(UpdateWorkspaceRequest $request, Workspace $workspace): JsonResponse
    {
        $this->authorize('update', $workspace);

        $workspace->update($request->validated());

        return response()->json([
            'message' => 'Workspace updated successfully',
            'workspace' => new WorkspaceResource($workspace),
        ]);
    }

    /**
     * @OA\Delete(
     *     path="/api/workspaces/{id}",
     *     operationId="deleteWorkspace",
     *     tags={"Workspaces"},
     *     summary="Delete workspace",
     *     description="Delete a workspace (admin only)",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\Parameter(
     *         name="id",
     *         in="path",
     *         description="Workspace ID",
     *         required=true,
     *
     *         @OA\Schema(type="integer")
     *     ),
     *
     *     @OA\Response(
     *         response=200,
     *         description="Workspace deleted successfully",
     *
     *         @OA\JsonContent(ref="#/components/schemas/ResourceResponse")
     *     )
     * )
     */
    public function destroy(Request $request, Workspace $workspace): JsonResponse
    {
        $this->authorize('delete', $workspace);

        $workspace->delete();

        return response()->json([
            'message' => 'Workspace deleted successfully',
        ]);
    }

    /**
     * @OA\Get(
     *     path="/api/workspaces/{id}/availability",
     *     operationId="checkWorkspaceAvailability",
     *     tags={"Workspaces"},
     *     summary="Check workspace availability",
     *     description="Check if a workspace is available for a specific time period",
     *     security={{"bearerAuth": {}}},
     *
     *     @OA\Parameter(
     *         name="id",
     *         in="path",
     *         description="Workspace ID",
     *         required=true,
     *
     *         @OA\Schema(type="string")
     *     ),
     *
     *     @OA\Parameter(
     *         name="start_date",
     *         in="query",
     *         description="Start date and time",
     *         required=true,
     *
     *         @OA\Schema(type="string", format="date-time")
     *     ),
     *
     *     @OA\Parameter(
     *         name="end_date",
     *         in="query",
     *         description="End date and time",
     *         required=true,
     *
     *         @OA\Schema(type="string", format="date-time")
     *     ),
     *
     *     @OA\Response(
     *         response=200,
     *         description="Availability check result",
     *
     *         @OA\JsonContent(ref="#/components/schemas/AvailabilityResponse")
     *     )
     * )
     */
    public function availability(Request $request, Workspace $workspace): JsonResponse
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
        ]);

        $startDate = $request->start_date;
        $endDate = $request->end_date;

        $conflictingBookings = $workspace->activeBookings()
            ->with(['user:id,name,email'])
            ->where(function ($query) use ($startDate, $endDate) {
                $query->where('start_time', '<', $endDate)
                    ->where('end_time', '>', $startDate);
            })->get();

        $isAvailable = $conflictingBookings->isEmpty();

        return response()->json([
            'available' => $isAvailable,
            'conflicting_bookings' => \App\Http\Resources\BookingResource::collection($conflictingBookings),
        ]);
    }
}
