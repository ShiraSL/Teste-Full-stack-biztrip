<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CredentialController;
use App\Http\Controllers\Api\V1\ProviderController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/providers', [ProviderController::class, 'index']);

    Route::get('/credentials/providers/{provider}/parameters', [ProviderController::class, 'parameters']);
    Route::post('/credentials/providers/{provider}', [CredentialController::class, 'store']);

    Route::get('/credentials', [CredentialController::class, 'index']);
    Route::get('/credentials/{credential}', [CredentialController::class, 'show']);
    Route::put('/credentials/{credential}', [CredentialController::class, 'update']);
    Route::patch('/credentials/{credential}/inactive', [CredentialController::class, 'inactivate']);
    Route::patch('/credentials/{credential}/active', [CredentialController::class, 'activate']);
});
