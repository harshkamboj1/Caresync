<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\PrescriptionController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::post('/logout', [AuthController::class, 'logout']);
    
    // Core Modules
    Route::apiResource('patients', PatientController::class);
    Route::apiResource('doctors', DoctorController::class);
    
    // Appointments & Prescriptions
    Route::apiResource('appointments', AppointmentController::class)->only(['index', 'store', 'update']);
    Route::apiResource('prescriptions', PrescriptionController::class)->only(['index', 'store']);
});
