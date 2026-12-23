<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Credential;
use App\Models\CredentialValue;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Credential
 */
class CredentialResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'credential_uuid' => $this->uuid,
            'description' => $this->description,
            'service_type' => $this->service_type,
            'active' => $this->active,
            'provider' => new ProviderResource($this->provider),
            'credential_values' => CredentialValueResource::collection(
                $this->credentialValues
                    ->sortBy(fn (CredentialValue $value): array => [$value->parameter->sort_order, $value->parameter->id])
                    ->values(),
            ),
        ];
    }
}
