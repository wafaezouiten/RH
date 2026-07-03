<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;

/*
|----------------------------------------
| PUBLIC ROUTE
|----------------------------------------
| API health check
*/
Route::get('/', function () {
    return response()->json([
        'message' => 'HR API is running'
    ]);
});

/* AUTH ROUTES*/
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/password', [AuthController::class, 'changePassword']);
});

/* MODULE ROUTES*/
require __DIR__.'/rh.php';
require __DIR__.'/admin.php';
require __DIR__.'/manager.php';
require __DIR__.'/employer.php';