<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Cache;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\ReminderController;
use App\Http\Controllers\DentistController;
use App\Models\Patient;
use App\Models\Treatment;
use App\Models\ClinicSetting;

/*
|--------------------------------------------------------------------------
| API Routes - RESTful Full CRUD Architecture
|--------------------------------------------------------------------------
*/

// System Health & Diagnostics API
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'system' => 'KPSTT Dental Clinic Management Portal',
        'framework' => 'Laravel ' . app()->version(),
        'database' => 'MySQL (kpstt_db)',
        'records' => [
            'appointments' => \App\Models\Appointment::count(),
            'patients' => \App\Models\Patient::count(),
            'reminders' => \App\Models\Reminder::count(),
            'dentists' => \App\Models\Dentist::count(),
            'treatments' => \App\Models\Treatment::count(),
        ]
    ]);
});

// Shared API (Admin and Dentist): read appointments, consultation status, clinical notes, lookups
Route::middleware(['web', 'role:admin,dentist'])->group(function () {
    Route::get('/appointments', [AppointmentController::class, 'index']);
    Route::get('/appointments/{id}', [AppointmentController::class, 'show']);
    Route::put('/appointments/{id}/status', [AppointmentController::class, 'updateStatus']);
    Route::put('/appointments/{id}/notes', [AppointmentController::class, 'updateNotes']);

    // Master Data Lookups (Cached in Database Cache with Auto Invalidation)
    Route::get('/treatments', fn() => response()->json(Cache::remember('kpstt.treatments.all', 86400, fn() => Treatment::all())));
    Route::get('/settings', fn() => response()->json(Cache::remember('kpstt.settings.all', 86400, fn() => ClinicSetting::all())));
});

// Admin-only API: booking CRUD, reminders, dentist roster, patient directory
Route::middleware(['web', 'role:admin'])->group(function () {
    // Appointments API (create, reschedule, cancel)
    Route::post('/appointments', [AppointmentController::class, 'store']);
    Route::put('/appointments/{id}', [AppointmentController::class, 'update']);
    Route::patch('/appointments/{id}', [AppointmentController::class, 'update']);
    Route::delete('/appointments/{id}', [AppointmentController::class, 'destroy']);

    // Reminders API (WhatsApp Delivery Pipeline)
    Route::get('/reminders', [ReminderController::class, 'index']);
    Route::post('/reminders/{id}/mark-sent', [ReminderController::class, 'markSent']);
    Route::put('/reminders/{id}/message', [ReminderController::class, 'updateMessage']);
    Route::post('/reminders/{id}/message', [ReminderController::class, 'updateMessage']);

    // Dentists API (Full CRUD & License Verification)
    Route::get('/dentists', [DentistController::class, 'index']);
    Route::post('/dentists', [DentistController::class, 'store']);
    Route::get('/dentists/{id}', [DentistController::class, 'show']);
    Route::put('/dentists/{id}', [DentistController::class, 'update']);
    Route::put('/dentists/{id}/renew-license', [DentistController::class, 'renewLicense']);
    Route::delete('/dentists/{id}', [DentistController::class, 'destroy']);

    // Patient directory (front-desk lookup only)
    Route::get('/patients', fn() => response()->json(Patient::all()));
});
