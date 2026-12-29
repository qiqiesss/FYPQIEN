<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\DentistPortalController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\ReminderController;

/*
|--------------------------------------------------------------------------
| Web Routes (True MVC Architecture with Role Guard Middleware)
|--------------------------------------------------------------------------
*/

// Authentication (Public)
Route::get('/', [AuthController::class, 'showLogin'])->name('login');
Route::get('/login', [AuthController::class, 'showLogin']);
Route::get('/index.html', [AuthController::class, 'showLogin']);
Route::post('/login', [AuthController::class, 'login'])->name('login.post');
Route::post('/FYPQIEN-main/public/login', [AuthController::class, 'login']);
Route::post('/FYPQIEN/login', [AuthController::class, 'login']);
Route::any('/logout', [AuthController::class, 'logout'])->name('logout');

// Legacy Laragon / Static Folder Compatibility Routes (Guarantees Login opens without 404)
Route::get('/FYPQIEN/index.html', [AuthController::class, 'showLogin']);
Route::get('/FYPQIEN-main/public/FYPQIEN/index.html', [AuthController::class, 'showLogin']);
Route::get('/FYPQIEN-main/public/index.html', [AuthController::class, 'showLogin']);
Route::get('/FYPQIEN-main/public', [AuthController::class, 'showLogin']);
Route::get('/FYPQIEN-main/public/login', [AuthController::class, 'showLogin']);

// Shared Past Records & License Renewal (Accessible by Admin and Dentist)
Route::middleware(['role:admin,dentist'])->group(function () {
    Route::get('/past-records', [AdminController::class, 'pastRecords'])->name('admin.past-records');
    Route::get('/past-records.html', [AdminController::class, 'pastRecords']);
    Route::put('/dentists/{id}/renew-license', [AdminController::class, 'renewLicense'])->name('dentists.renew');
});

// Admin Portal (Protected by role:admin)
Route::middleware(['role:admin'])->group(function () {
    Route::get('/front-desk', [AdminController::class, 'frontDesk'])->name('admin.front-desk');
    Route::get('/front-desk.html', [AdminController::class, 'frontDesk']);

    Route::get('/reminders', [AdminController::class, 'reminders'])->name('admin.reminders');
    Route::get('/reminders.html', [AdminController::class, 'reminders']);

    Route::get('/dentist-management', [AdminController::class, 'dentists'])->name('admin.dentists');
    Route::get('/dentist-management.html', [AdminController::class, 'dentists']);

    // Dentist Roster & Leave CRUD (MySQL Persistence)
    Route::post('/dentists', [AdminController::class, 'storeDentist'])->name('dentists.store');
    Route::put('/dentists/{id}', [AdminController::class, 'updateDentist'])->name('dentists.update');
    Route::delete('/dentists/{id}', [AdminController::class, 'deleteDentist'])->name('dentists.destroy');
    Route::post('/dentists/{id}/leaves', [AdminController::class, 'storeDentistLeave'])->name('dentists.leaves.store');
    Route::delete('/dentists/{id}/leaves/{leaveId}', [AdminController::class, 'deleteDentistLeave'])->name('dentists.leaves.destroy');
});

// Dentist Portal (Protected by role:dentist)
Route::middleware(['role:dentist'])->group(function () {
    Route::get('/home-dentist', [DentistPortalController::class, 'home'])->name('dentist.home');
    Route::get('/home-dentist.html', [DentistPortalController::class, 'home']);

    Route::get('/dentist', [DentistPortalController::class, 'calendar'])->name('dentist.calendar');
    Route::get('/dentist.html', [DentistPortalController::class, 'calendar']);

    Route::get('/dentist-profile', [DentistPortalController::class, 'profile'])->name('dentist.profile');
    Route::get('/dentist-profile.html', [DentistPortalController::class, 'profile']);
    Route::put('/dentist/profile', [DentistPortalController::class, 'updateProfile'])->name('dentist.profile.update');
    Route::post('/dentist/renew-apc', [DentistPortalController::class, 'renewLicense'])->name('dentist.renew-apc');
    Route::post('/dentist/leaves', [DentistPortalController::class, 'storeLeave'])->name('dentist.leaves.store');
    Route::delete('/dentist/leaves/{leaveId}', [DentistPortalController::class, 'deleteLeave'])->name('dentist.leaves.destroy');
});

// Operational Web Actions (Appointment & Reminder Lifecycle)
Route::middleware(['role:admin,dentist'])->group(function () {
    Route::put('/appointments/{id}/status', [AppointmentController::class, 'updateStatus'])->name('appointments.status');
    Route::put('/appointments/{id}/notes', [AppointmentController::class, 'updateNotes'])->name('appointments.notes');
});

// Booking create / reschedule / cancel (Admin front desk only)
Route::middleware(['role:admin'])->group(function () {
    Route::post('/appointments', [AppointmentController::class, 'store'])->name('appointments.store');
    Route::put('/appointments/{id}', [AppointmentController::class, 'update'])->name('appointments.update');
    Route::delete('/appointments/{id}', [AppointmentController::class, 'destroy'])->name('appointments.destroy');
    Route::post('/reminders/{id}/mark-sent', [ReminderController::class, 'markSent'])->name('reminders.sent');
    Route::put('/reminders/{id}/message', [ReminderController::class, 'updateMessage'])->name('reminders.updateMessage');
    Route::post('/reminders/{id}/message', [ReminderController::class, 'updateMessage']);
});

// Legacy catch-all for any old bookmarks / paths: route cleanly to new endpoints
Route::any('/FYPQIEN-main/public/{path?}', function ($path = null) {
    if (!$path || $path === 'index.html' || $path === 'FYPQIEN/index.html' || $path === 'login') {
        return redirect()->route('login');
    }
    return redirect('/' . ltrim($path, '/'));
})->where('path', '.*');

Route::any('/FYPQIEN/{path?}', function ($path = null) {
    if (!$path || $path === 'index.html') {
        return redirect()->route('login');
    }
    return redirect('/' . ltrim($path, '/'));
})->where('path', '.*');
