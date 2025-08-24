<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * @OA\Schema(
 *     schema="StoreBookingRequest",
 *     type="object",
 *     required={"workspace_id", "start_time", "end_time"},
 *
 *     @OA\Property(property="workspace_id", type="integer", example=1),
 *     @OA\Property(property="start_time", type="string", format="date-time", example="2024-01-15T09:00:00Z"),
 *     @OA\Property(property="end_time", type="string", format="date-time", example="2024-01-15T17:00:00Z"),
 *     @OA\Property(property="notes", type="string", maxLength=500, nullable=true, example="Team meeting")
 * )
 */
class StoreBookingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'workspace_id' => 'required|integer',
            'start_time' => 'required|date|after:now',
            'end_time' => 'required|date|after:start_time',
            'notes' => 'nullable|string|max:500',
        ];
    }
}
