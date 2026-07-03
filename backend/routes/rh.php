<?php

use App\Http\Controllers\AbsenceController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RHController;

Route::middleware(['auth:sanctum', 'role:RH'])->prefix('rh')->group(function () {

    /*
    |----------------------------------------
    | DASHBOARD
    |----------------------------------------
    */
    Route::get('/dashboard', [RHController::class, 'index']);

    /*
    |----------------------------------------
    | EMPLOYEES
    |----------------------------------------
    */
    Route::get('/employees', [RHController::class, 'getEmployees']);
    Route::get('/employees/{id}', [RHController::class, 'getEmployee']);
    Route::post('/employees', [RHController::class, 'storeEmployee']);
    Route::put('/employees/{id}', [RHController::class, 'updateEmployee']);
    Route::delete('/employees/{id}', [RHController::class, 'deleteEmployee']);

    /*
    |----------------------------------------
    | CONGES
    |----------------------------------------
    */
    Route::get('/conges', [RHController::class, 'getConges']);
    Route::post('/conges', [RHController::class, 'storeConge']);
    Route::patch('/conges/{id}/status', [RHController::class, 'updateCongeStatus']);
    Route::patch('/conges/{id}/cancel', [RHController::class, 'cancelConge']);
    Route::put('/conges/{id}', [RHController::class, 'updateConge']);
    Route::delete('/conges/{id}', [RHController::class, 'deleteConge']);

    /*
    |----------------------------------------
    | ABSENCES
    |----------------------------------------
    */
    Route::get('/absences', [AbsenceController::class, 'getAbsencesHr']);
    Route::post('/absences', [AbsenceController::class, 'storeAbsence']);
    Route::put('/absences/{id}', [AbsenceController::class, 'updateAbsence']);
    Route::delete('/absences/{id}', [AbsenceController::class, 'deleteAbsence']);

    /*
    |----------------------------------------
    | TYPE CONGÉ
    |----------------------------------------
    */
    Route::get('/types-conges', [RHController::class, 'getTypesConge']);
    Route::get('/types-conges/{id}', [RHController::class, 'getTypeCongeById']);
    Route::post('/types-conges', [RHController::class, 'storeTypeConge']);
    Route::put('/types-conges/{id}', [RHController::class, 'updateTypeConge']);
    Route::delete('/types-conges/{id}', [RHController::class, 'deleteTypeConge']);


    /*
    |----------------------------------------
    | TYPE DOCUMENTS
    |----------------------------------------
    */
    Route::get('/types-documents', [RHController::class, 'getTypes']);
    Route::get('/types-documents/{id}', [RHController::class, 'getType']);

    Route::post('/types-documents', [RHController::class, 'storeType']);

    Route::put('/types-documents/{id}', [RHController::class, 'updateType']);

    Route::delete('/types-documents/{id}', [RHController::class, 'deleteType']);

    /*
    |----------------------------------------
    | DOCUMENTS
    |----------------------------------------
    */
    Route::get('/documents', [RHController::class, 'getDocuments']);
    Route::get('/documents/user/{id}', [RHController::class, 'getDocumentsByUser']);
    Route::post('/documents', [RHController::class, 'uploadDocument']);
    Route::delete('/documents/{id}', [RHController::class, 'deleteDocument']);
    Route::get('/documents/{id}/download', [RHController::class, 'downloadDocument']);

    /*
    |----------------------------------------
    | DEPARTEMENTS
    |----------------------------------------
    */
    Route::get('/departements', [RHController::class, 'getDepartements']);
    Route::get('/departements/{id}', [RHController::class, 'getDepartement']);
    Route::get('/roles', [RHController::class, 'getRoles']);

    Route::post('/departements', [RHController::class, 'storeDept']);

    Route::put('/departements/{id}', [RHController::class, 'updateDepartement']);

    Route::delete('/departements/{id}', [RHController::class, 'deleteDepartement']);


    /*
    |----------------------------------------
    | ATTESTATIONS
    |----------------------------------------
    */
    Route::get('/attestations', [RHController::class, 'getAttestations']);
    Route::get('/attestations/{id}', [RHController::class, 'getAttestation']);

    Route::post('/attestations', [RHController::class, 'storeAttestation']);

    Route::put('/attestations/{id}/approve', [RHController::class, 'deliverAttestation']);
    Route::put('/attestations/{id}/reject', [RHController::class, 'rejectAttestation']);
});
