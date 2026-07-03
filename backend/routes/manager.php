<?php

use App\Http\Controllers\ManagerController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {

    /*
    | DASHBOARD
    */
    Route::get('/manager/dashboard', [ManagerController::class, 'index']);

    /*
    | APPROVE / REJECT CONGE
    */
    Route::patch('/manager/conges/{id}/status', [ManagerController::class, 'updateStatus']);

    /*
    | GET TEAM MEMBERS
    */
    Route::get('/manager/team', [ManagerController::class, 'getTeam']);

    /*
    | FILTER TEAM REQUESTS BY STATUS
    */
    Route::get('/manager/conges/status/{statusId}', [ManagerController::class, 'teamRequestsByStatus']);
});