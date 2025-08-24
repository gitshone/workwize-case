<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * @OA\Schema(
 *     schema="UpdateWorkspaceRequest",
 *     title="Update Workspace Request",
 *     description="Request data for updating a workspace",
 *
 *     @OA\Property(property="name", type="string", maxLength=255, example="Updated Conference Room A"),
 *     @OA\Property(property="location", type="string", maxLength=255, example="Floor 2, Building A"),
 *     @OA\Property(property="capacity", type="integer", minimum=1, maximum=1000, example=20),
 *     @OA\Property(property="description", type="string", maxLength=1000, example="Updated description"),
 *     @OA\Property(property="amenities", type="array", @OA\Items(type="string"), example={"WiFi", "Projector", "Whiteboard"}),
 *     @OA\Property(property="hourly_rate", type="number", format="float", minimum=0, maximum=999999.99, example=50.00),
 *     @OA\Property(property="is_active", type="boolean", example=true),
 *     @OA\Property(property="image_url", type="string", format="uri", maxLength=500, example="https://example.com/image.jpg")
 * )
 */
class UpdateWorkspaceRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'sometimes|string|max:255',
            'location' => 'sometimes|string|max:255',
            'capacity' => 'sometimes|integer|min:1|max:1000',
            'description' => 'nullable|string|max:1000',
            'amenities' => 'nullable|array',
            'amenities.*' => 'string|max:100',
            'hourly_rate' => 'sometimes|numeric|min:0|max:999999.99',
            'is_active' => 'sometimes|boolean',
            'image_url' => 'nullable|url|max:500',
        ];
    }
}
