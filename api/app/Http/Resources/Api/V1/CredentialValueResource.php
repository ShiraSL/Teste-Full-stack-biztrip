<?php

namespace App\Http\Resources\Api\V1;

use App\Models\CredentialValue;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CredentialValue
 */
class CredentialValueResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'uuid' => $this->uuid,
            'name' => $this->parameter->title,
            'value' => $this->displayValue(),
            'parameter' => new CredentialParameterResource($this->parameter),
        ];
    }
}
