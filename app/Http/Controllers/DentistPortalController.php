<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Dentist;
use App\Models\DentistLeave;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class DentistPortalController extends Controller
{
    public function home()
    {
        $dentistId = auth()->user()->dentist_id ?? 1;
        $dentist = Dentist::find($dentistId) ?? Dentist::find(1);

        $today = now()->toDateString();

        if (Appointment::where('appointment_date', '<', $today)->whereIn('status', ['Scheduled', 'Waiting'])->exists()) {
            Appointment::where('appointment_date', '<', $today)
                ->whereIn('status', ['Scheduled', 'Waiting'])
                ->update(['status' => 'No-Show']);
        }

        $todayAppointments = Appointment::with(['patient', 'treatment', 'dentist'])
            ->where('dentist_id', $dentist->dentist_id ?? 1)
            ->where('appointment_date', $today)
            ->orderBy('start_time')
            ->get();

        $appointments = Appointment::with(['patient', 'treatment', 'dentist'])
            ->where('dentist_id', $dentist->dentist_id ?? 1)
            ->orderBy('appointment_date')
            ->orderBy('start_time')
            ->get();

        return view('dentist.home', compact('dentist', 'todayAppointments', 'appointments'));
    }

    public function calendar()
    {
        $dentistId = auth()->user()->dentist_id ?? 1;
        $dentist = Dentist::find($dentistId) ?? Dentist::find(1);

        $today = now()->toDateString();
        if (Appointment::where('appointment_date', '<', $today)->whereIn('status', ['Scheduled', 'Waiting'])->exists()) {
            Appointment::where('appointment_date', '<', $today)
                ->whereIn('status', ['Scheduled', 'Waiting'])
                ->update(['status' => 'No-Show']);
        }

        $appointments = Appointment::with(['patient', 'treatment', 'dentist'])
            ->where('dentist_id', $dentist->dentist_id ?? 1)
            ->orderBy('appointment_date')
            ->orderBy('start_time')
            ->get();

        return view('dentist.dashboard', compact('dentist', 'appointments'));
    }

    public function profile()
    {
        $dentistId = auth()->user()->dentist_id ?? 1;
        $dentist = Dentist::with('leaves')->find($dentistId) ?? Dentist::with('leaves')->find(1);
        return view('dentist.profile', compact('dentist'));
    }

    /**
     * Dentist Self-Service Profile Update (MySQL Persistence — UC-13 Path A)
     */
    public function updateProfile(Request $request)
    {
        $dentistId = auth()->user()->dentist_id ?? 1;
        $dentist = Dentist::find($dentistId) ?? Dentist::find(1);

        $validated = $request->validate([
            'full_name' => 'required|string|max:100',
            'phone' => ['required', 'string', 'max:20', Rule::unique('dentists', 'phone')->ignore($dentist->dentist_id, 'dentist_id')],
            'email' => ['required', 'email', 'max:100', Rule::unique('dentists', 'email')->ignore($dentist->dentist_id, 'dentist_id')],
            'age' => 'nullable|string|max:30',
            'experience' => 'nullable|string|max:100',
            'join_date' => 'nullable|date',
            'license_number' => 'nullable|string|max:50',
            'remove_photo' => 'nullable|boolean',
        ], [
            'email.unique' => 'A dentist with this email or phone number is already registered.',
            'phone.unique' => 'A dentist with this email or phone number is already registered.',
        ]);

        $uploadedPath = AdminController::processPhotoUpload($request);
        if (is_array($uploadedPath) && isset($uploadedPath['error'])) {
            return response()->json(['error' => 'Validation', 'message' => $uploadedPath['error']], 422);
        }

        $dentist->full_name = $validated['full_name'];
        $dentist->phone = $validated['phone'];
        $dentist->email = $validated['email'];
        if (array_key_exists('age', $validated)) $dentist->age = $validated['age'];
        if (array_key_exists('experience', $validated)) $dentist->experience = $validated['experience'];
        if (!empty($validated['join_date'])) $dentist->join_date = $validated['join_date'];
        if (array_key_exists('license_number', $validated)) $dentist->license_number = $validated['license_number'];
        if ($uploadedPath) {
            $dentist->photo_path = $uploadedPath;
        } elseif (!empty($validated['remove_photo'])) {
            $dentist->photo_path = 'assets/images/default-profile.jpg';
        }
        $dentist->save();

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully!',
            'dentist' => $dentist->fresh(['leaves'])
        ]);
    }

    /**
     * Dentist Self-Service APC License Renewal (UC-13 Path B)
     */
    public function renewLicense(Request $request)
    {
        $dentistId = auth()->user()->dentist_id ?? 1;
        $dentist = Dentist::find($dentistId) ?? Dentist::find(1);

        $validated = $request->validate([
            'apc_expiry_date' => 'required|date|after:today',
            'apc_start_date' => 'nullable|date',
            'license_number' => 'nullable|string|max:50'
        ], [
            'apc_expiry_date.after' => 'APC renewal date must be a future date.'
        ]);

        $dentist->apc_expiry_date = $validated['apc_expiry_date'];
        if (!empty($validated['apc_start_date'])) {
            $dentist->apc_start_date = $validated['apc_start_date'];
        }
        if (!empty($validated['license_number'])) {
            $dentist->license_number = $validated['license_number'];
        }
        $dentist->apc_status = Dentist::computeApcStatus($validated['apc_expiry_date']);
        $dentist->save();

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'APC License successfully renewed in MySQL until ' . $dentist->apc_expiry_date->format('Y-m-d'),
            'dentist' => $dentist->fresh(['leaves'])
        ]);
    }

    /**
     * Dentist Self-Service Leave Scheduling (MySQL dentist_leave)
     */
    public function storeLeave(Request $request)
    {
        $dentistId = auth()->user()->dentist_id ?? 1;
        $dentist = Dentist::find($dentistId) ?? Dentist::find(1);

        $validated = $request->validate([
            'leave_date' => 'required|date',
            'reason' => 'nullable|string|max:255',
        ]);

        $exists = DentistLeave::where('dentist_id', $dentist->dentist_id)
            ->where('leave_date', $validated['leave_date'])
            ->exists();

        if ($exists) {
            return response()->json([
                'error' => 'Conflict',
                'message' => 'Leave is already scheduled for this date.'
            ], 422);
        }

        $leave = DentistLeave::create([
            'dentist_id' => $dentist->dentist_id,
            'leave_date' => $validated['leave_date'],
            'reason' => $validated['reason'] ?? 'Approved Leave',
            'created_by' => auth()->id() ?? 1,
        ]);

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Leave date added successfully.',
            'leave' => $leave,
            'dentist' => $dentist->fresh(['leaves'])
        ], 201);
    }

    public function deleteLeave($leaveId)
    {
        $dentistId = auth()->user()->dentist_id ?? 1;
        $leave = DentistLeave::where('dentist_id', $dentistId)->where('leave_id', $leaveId)->first();
        if (!$leave) {
            return response()->json(['error' => 'Leave record not found'], 404);
        }

        $leave->delete();

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Leave date removed successfully.'
        ]);
    }
}
