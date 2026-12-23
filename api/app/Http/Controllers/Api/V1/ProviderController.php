<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ListProvidersRequest;
use App\Http\Resources\Api\V1\CredentialParameterResource;
use App\Http\Resources\Api\V1\ProviderResource;
use App\Models\Provider;
use Illuminate\Http\JsonResponse;

class ProviderController extends Controller
{
    public function index(ListProvidersRequest $request): JsonResponse
    {
        $providers = Provider::query()
            ->when(
                $request->validated('service_type'),
                fn ($query, string $serviceType) => $query->supportingServiceType($serviceType),
            )
            ->orderBy('name')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => ProviderResource::collection($providers)]);
    }

    public function parameters(Provider $provider): JsonResponse
    {
        return response()->json([
            'data' => [
                'service_types' => $provider->supportedServiceTypes(),
                'parameters' => CredentialParameterResource::collection($provider->parameters),
            ],
        ]);
    }
}
