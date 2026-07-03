<?php

use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')->middleware(['auth:sanctum', 'role:Admin'])->group(function () {

    /*
    | DASHBOARD
    */
    Route::get('/dashboard', [AdminController::class, 'index']);

    /*
    | USERS MANAGEMENT
    */
    Route::get('/users', [AdminController::class, 'getUsers']);
    Route::get('/users/{id}', [AdminController::class, 'getUser']);
    Route::post('/users', [AdminController::class, 'storeUser']);
    Route::put('/users/{id}', [AdminController::class, 'updateUser']);
    Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);

    /*
    | DEPARTEMENTS
    */
    Route::get('/departements', [AdminController::class, 'getDepartements']);
    Route::post('/departements', [AdminController::class, 'storeDept']);
    Route::delete('/departements/{id}', [AdminController::class, 'deleteDept']);

    /*
    | TYPES CONGES
    */
    Route::get('/types-conges', [AdminController::class, 'getTypeConges']);
    Route::post('/types-conges', [AdminController::class, 'storeTypeConge']);
    Route::delete('/types-conges/{id}', [AdminController::class, 'deleteTypeConge']);

});