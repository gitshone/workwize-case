<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * @OA\Schema(
 *     schema="StoreWorkspaceRequest",
 *     type="object",
 *     required={"name", "location", "capacity", "hourly_rate"},
 *
 *     @OA\Property(property="name", type="string", maxLength=255, example="Modern Office Suite"),
 *     @OA\Property(property="location", type="string", maxLength=255, example="Downtown, New York"),
 *     @OA\Property(property="capacity", type="integer", minimum=1, maximum=1000, example=8),
 *     @OA\Property(property="description", type="string", maxLength=1000, nullable=true, example="Bright and spacious office suite"),
 *     @OA\Property(property="amenities", type="array", @OA\Items(type="string", maxLength=100), example={"WiFi", "Air Conditioning"}),
 *     @OA\Property(property="hourly_rate", type="number", format="float", minimum=0, maximum=999999.99, example=45.00),
 *     @OA\Property(property="is_active", type="boolean", example=true),
 *     @OA\Property(property="image_url", type="string", format="url", maxLength=500, nullable=true, example="https://example.com/image.jpg")
 * )
 */
class StoreWorkspaceRequest extends FormRequest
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
            'name' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'capacity' => 'required|integer|min:1|max:1000',
            'description' => 'nullable|string|max:1000',
            'amenities' => 'nullable|array',
            'amenities.*' => 'string|max:100',
            'hourly_rate' => 'required|numeric|min:0|max:999999.99',
            'is_active' => 'sometimes|boolean',
            'image_url' => 'nullable|url|max:500',
        ];
    }
}
