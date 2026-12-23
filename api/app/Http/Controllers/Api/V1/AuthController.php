<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $guard = Auth::guard('web');

        if (! $guard->validate($request->safe()->only(['email', 'password']))) {
            return response()->json(['message' => 'Credenciais inválidas.'], Response::HTTP_UNAUTHORIZED);
        }

        /** @var User $user */
        $user = $guard->getLastAttempted();
        $token = $user->createToken('api');

        return response()->json([
            'token' => [
                'type' => 'Bearer',
                'value' => $token->plainTextToken,
                'created_at' => $token->accessToken->created_at,
            ],
            'user' => new UserResource($user),
        ]);
    }

    public function logout(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $user->currentAccessToken()->delete();

        return response()->noContent();
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }
}
