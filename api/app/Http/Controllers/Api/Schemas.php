<?php

namespace App\Http\Controllers\Api;

/**
 * Standard Response Schemas
 */

/**
 * @OA\Schema(
 *     schema="PaginatedResponse",
 *     type="object",
 *     title="Paginated Response",
 *     description="Standard paginated response structure",
 *
 *     @OA\Property(property="data", type="array", @OA\Items(type="object")),
 *     @OA\Property(
 *         property="links",
 *         type="object",
 *         @OA\Property(property="first", type="string", example="http://localhost:8000/api/workspaces?page=1"),
 *         @OA\Property(property="last", type="string", example="http://localhost:8000/api/workspaces?page=3"),
 *         @OA\Property(property="prev", type="string", nullable=true, example=null),
 *         @OA\Property(property="next", type="string", example="http://localhost:8000/api/workspaces?page=2")
 *     ),
 *     @OA\Property(
 *         property="meta",
 *         type="object",
 *         @OA\Property(property="current_page", type="integer", example=1),
 *         @OA\Property(property="from", type="integer", example=1),
 *         @OA\Property(property="last_page", type="integer", example=3),
 *         @OA\Property(property="path", type="string", example="http://localhost:8000/api/workspaces"),
 *         @OA\Property(property="per_page", type="integer", example=15),
 *         @OA\Property(property="to", type="integer", example=15),
 *         @OA\Property(property="total", type="integer", example=42)
 *     )
 * )
 *
 * @OA\Schema(
 *     schema="AuthResponse",
 *     type="object",
 *     title="Authentication Response",
 *     description="Response for authentication endpoints",
 *
 *     @OA\Property(property="message", type="string", example="Login successful"),
 *     @OA\Property(property="user", ref="#/components/schemas/UserResource"),
 *     @OA\Property(property="access_token", type="string", example="1|abcd1234..."),
 *     @OA\Property(property="token_type", type="string", example="Bearer")
 * )
 *
 * @OA\Schema(
 *     schema="SuccessResponse",
 *     type="object",
 *     title="Success Response",
 *     description="Standard success response",
 *
 *     @OA\Property(property="message", type="string", example="Operation completed successfully")
 * )
 *
 * @OA\Schema(
 *     schema="ResourceResponse",
 *     type="object",
 *     title="Resource Response",
 *     description="Standard resource response with message",
 *
 *     @OA\Property(property="message", type="string", example="Resource created successfully"),
 *     @OA\Property(property="data", type="object", description="Resource data")
 * )
 *
 * @OA\Schema(
 *     schema="ValidationError",
 *     type="object",
 *     title="Validation Error",
 *     description="Validation error response",
 *
 *     @OA\Property(property="message", type="string", example="The given data was invalid."),
 *     @OA\Property(property="errors", type="object", additionalProperties={"type": "array", "items": {"type": "string"}})
 * )
 *
 * @OA\Schema(
 *     schema="ErrorResponse",
 *     type="object",
 *     title="Error Response",
 *     description="Standard error response",
 *
 *     @OA\Property(property="message", type="string", example="Error message")
 * )
 *
 * @OA\Schema(
 *     schema="AvailabilityResponse",
 *     type="object",
 *     title="Availability Response",
 *     description="Workspace availability check response",
 *
 *     @OA\Property(property="available", type="boolean", example=true),
 *     @OA\Property(property="conflicting_bookings", type="array", @OA\Items(ref="#/components/schemas/BookingResource"))
 * )
 */
class Schemas
{
    // This class is only for documentation purposes
}
