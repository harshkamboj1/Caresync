<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\BillController;
use App\Http\Controllers\LabReportController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        $user = $request->user();
        $user->load(['doctor', 'patient']);
        return $user;
    });
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/profile', [AuthController::class, 'updateProfile']);
    
    // Dashboard Stats
    Route::get('/dashboard/stats', [App\Http\Controllers\DashboardController::class, 'index']);
    
    // Core Modules
    Route::get('/patients/{patient}/history', [PatientController::class, 'history']);
    Route::apiResource('patients', PatientController::class);
    Route::apiResource('doctors', DoctorController::class);
    
    // Appointments & Prescriptions
    Route::apiResource('appointments', AppointmentController::class)->only(['index', 'store', 'update']);
    Route::apiResource('prescriptions', PrescriptionController::class)->only(['index', 'store']);
    
    // Billing & Lab Reports
    Route::apiResource('bills', BillController::class)->only(['index', 'store', 'update']);
    Route::apiResource('lab-reports', LabReportController::class)->only(['index', 'store']);
    
    // Reviews
    Route::apiResource('reviews', App\Http\Controllers\ReviewController::class)->only(['index', 'store']);

    // Notifications
    Route::get('/notifications', [App\Http\Controllers\NotificationController::class, 'index']);
    Route::put('/notifications/{notification}/read', [App\Http\Controllers\NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [App\Http\Controllers\NotificationController::class, 'markAllAsRead']);
});
