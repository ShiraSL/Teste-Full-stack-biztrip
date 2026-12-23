<?php

namespace App\Http\Resources\Api\V1;

use App\Models\CredentialParameter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CredentialParameter
 */
class CredentialParameterResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'uuid' => $this->uuid,
            'title' => $this->title,
            'description' => $this->description,
            'input_type' => $this->input_type->value,
            'required' => $this->required,
        ];
    }
}
