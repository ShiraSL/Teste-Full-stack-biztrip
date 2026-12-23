<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ListCredentialsRequest;
use App\Http\Requests\Api\V1\StoreCredentialRequest;
use App\Http\Requests\Api\V1\UpdateCredentialRequest;
use App\Http\Resources\Api\V1\CredentialResource;
use App\Models\Credential;
use App\Models\Provider;
use App\Services\CredentialService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class CredentialController extends Controller
{
    private const PER_PAGE = 10;

    public function __construct(private readonly CredentialService $credentials) {}

    public function index(ListCredentialsRequest $request): JsonResponse
    {
        $page = Credential::query()
            ->with(Credential::RESPONSE_RELATIONS)
            ->when(
                $request->validated('name'),
                fn ($query, string $name) => $query->descriptionContains($name),
            )
            ->when(
                $request->validated('provider'),
                fn ($query, string $provider) => $query->providerNameContains($provider),
            )
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(self::PER_PAGE);

        return response()->json([
            'data' => CredentialResource::collection($page->items()),
            'meta' => [
                'current_page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
                'per_page' => $page->perPage(),
                'total' => $page->total(),
            ],
        ]);
    }

    public function store(StoreCredentialRequest $request, Provider $provider): JsonResponse
    {
        /** @var array{description: string, service_type: string} $attributes */
        $attributes = $request->safe()->only(['description', 'service_type']);

        $credential = $this->credentials->create(
            $provider,
            $attributes,
            $request->valuesByParameterId(),
        );

        return (new CredentialResource($credential))->response()->setStatusCode(Response::HTTP_CREATED);
    }

    public function show(Credential $credential): CredentialResource
    {
        return new CredentialResource($credential->load(Credential::RESPONSE_RELATIONS));
    }

    public function update(UpdateCredentialRequest $request, Credential $credential): CredentialResource
    {
        return new CredentialResource($this->credentials->update(
            $credential,
            $request->safe()->only(['description', 'service_type']),
            $request->valuesByCredentialValueId(),
        ));
    }

    public function activate(Credential $credential): Response
    {
        $credential->update(['active' => true]);

        return response()->noContent();
    }

    public function inactivate(Credential $credential): Response
    {
        $credential->update(['active' => false]);

        return response()->noContent();
    }
}
