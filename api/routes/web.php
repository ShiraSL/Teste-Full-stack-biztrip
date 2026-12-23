<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/api/documentation');
Route::view('/api/documentation', 'documentation');
Route::get('/api/documentation/openapi.yaml', fn () => response()->file(
    base_path('../contracts/openapi.yaml'),
    ['Content-Type' => 'application/yaml'],
));
