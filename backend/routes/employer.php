<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EmployeeController;

Route::middleware('auth:sanctum')->group(function () {

    /*
    | EMPLOYEE ROUTES
    */

    // Dashboard
    Route::get('/employee/dashboard', [EmployeeController::class, 'index']);

    // Get user's leaves
    Route::get('/employee/conges', [EmployeeController::class, 'getConges']);

    // Create leave request (En attente = 1)
    Route::post('/employee/conges', [EmployeeController::class, 'storeConge']);

    // Delete leave request (only if En attente)
    Route::delete('/employee/conges/{id}', [EmployeeController::class, 'destroyConge']);

    // Get user's attestations
    Route::get('/employee/attestations', [EmployeeController::class, 'getAttestations']);

    // Request attestation
    Route::post('/employee/attestation', [EmployeeController::class, 'requestAttestation']);

    // Download document
    Route::get('/employee/documents/{id}/download', [EmployeeController::class, 'downloadDocument']);

    // Upload document
    Route::post('/employee/documents', [EmployeeController::class, 'uploadDocument']);

    // Get user's absences
    Route::get('/employee/absences', [\App\Http\Controllers\AbsenceController::class, 'getMyAbsences']);

    // Justify absence
    Route::post('/employee/absences/{id}/justify', [\App\Http\Controllers\AbsenceController::class, 'justifyAbsence']);
});