<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\ClinicSetting;
use App\Models\Dentist;
use App\Models\DentistLeave;
use App\Models\Patient;
use App\Models\Reminder;
use App\Models\Treatment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    /**
     * Save validated JPG/PNG photo upload (file or base64 <= 2MB) to public/assets/images/dentists/
     * Returns relative asset path, null if no upload, or ['error' => msg] on invalid upload.
     */
    public static function processPhotoUpload(Request $request): string|array|null
    {
        if ($request->hasFile('photo')) {
            $file = $request->file('photo');
            $ext = strtolower($file->getClientOriginalExtension());
            if (!in_array($ext, ['jpg', 'jpeg', 'png']) || $file->getSize() > 2 * 1024 * 1024) {
                return ['error' => 'Please upload an image file (JPG, PNG) smaller than 2MB.'];
            }
            $dir = public_path('assets/images/dentists');
            if (!is_dir($dir)) {
                @mkdir($dir, 0775, true);
            }
            $filename = 'dentist_' . time() . '_' . Str::random(6) . '.' . $ext;
            $file->move($dir, $filename);
            return 'assets/images/dentists/' . $filename;
        }

        $photoData = $request->input('photo_data');
        if (is_string($photoData) && str_starts_with($photoData, 'data:image/')) {
            if (!preg_match('/^data:image\/(jpeg|jpg|png);base64,(.+)$/s', $photoData, $m)) {
                return ['error' => 'Please upload an image file (JPG, PNG) smaller than 2MB.'];
            }
            $binary = base64_decode($m[2], true);
            if ($binary === false || strlen($binary) > 2 * 1024 * 1024) {
                return ['error' => 'Please upload an image file (JPG, PNG) smaller than 2MB.'];
            }
            $ext = $m[1] === 'png' ? 'png' : 'jpg';
            $dir = public_path('assets/images/dentists');
            if (!is_dir($dir)) {
                @mkdir($dir, 0775, true);
            }
            $filename = 'dentist_' . time() . '_' . Str::random(6) . '.' . $ext;
            file_put_contents($dir . DIRECTORY_SEPARATOR . $filename, $binary);
            return 'assets/images/dentists/' . $filename;
        }

        return null;
    }

    /**
     * Admin Front Desk & Calendar
     */
    public function frontDesk()
    {
        $today = \Illuminate\Support\Carbon::today()->toDateString();
        if (Appointment::where('appointment_date', '<', $today)->whereIn('status', ['Scheduled', 'Waiting'])->exists()) {
            Appointment::where('appointment_date', '<', $today)
                ->whereIn('status', ['Scheduled', 'Waiting'])
                ->update(['status' => 'No-Show']);
        }

        $appointments = Appointment::with(['patient', 'dentist', 'treatment'])
            ->orderBy('appointment_date')
            ->orderBy('start_time')
            ->get();

        $dentists = Cache::remember('kpstt.dentists.with_leaves', 3600, fn() => Dentist::with('leaves')->get());
        $treatments = Cache::remember('kpstt.treatments.all', 86400, fn() => Treatment::all());
        $settings = Cache::remember('kpstt.settings.map', 86400, fn() => ClinicSetting::all()->pluck('setting_value', 'setting_key'));
        $patients = Patient::orderBy('full_name')->get();

        return view('admin.front-desk', compact('appointments', 'dentists', 'treatments', 'settings', 'patients'));
    }

    /**
     * WhatsApp Reminders Hub (active upcoming appointments)
     */
    public function reminders()
    {
        $reminders = Reminder::with(['appointment.dentist', 'appointment.treatment', 'patient'])
            ->whereHas('appointment', function ($q) {
                $q->whereNotIn('status', ['Canceled', 'Completed', 'No-Show']);
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return view('admin.reminders', compact('reminders'));
    }

    /**
     * Dentist Directory & APC Expiry Tracking
     */
    public function dentists()
    {
        $dentists = Cache::remember('kpstt.dentists.with_leaves', 3600, fn() => Dentist::with(['leaves', 'appointments'])->get());
        return view('admin.dentists', compact('dentists'));
    }

    /**
     * Past Appointment Records & Audit (scoped to dentist_id for Dentist role)
     */
    public function pastRecords()
    {
        $today = \Illuminate\Support\Carbon::today()->toDateString();

        if (Appointment::where('appointment_date', '<', $today)->whereIn('status', ['Scheduled', 'Waiting'])->exists()) {
            Appointment::where('appointment_date', '<', $today)
                ->whereIn('status', ['Scheduled', 'Waiting'])
                ->update(['status' => 'No-Show']);
        }

        $pastQuery = Appointment::with(['patient', 'dentist', 'treatment'])
            ->where(function ($query) use ($today) {
                $query->where('appointment_date', '<', $today)
                      ->orWhere(function ($q) use ($today) {
                          $q->where('appointment_date', '<=', $today)
                            ->whereIn('status', ['Completed', 'Canceled', 'Cancelled', 'No-Show']);
                      });
            });

        if (auth()->check() && strtolower(auth()->user()->role) === 'dentist') {
            $pastQuery->where('dentist_id', auth()->user()->dentist_id ?? 1);
        }

        $pastAppointments = $pastQuery
            ->orderBy('appointment_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->get();

        return view('admin.past-records', compact('pastAppointments'));
    }

    /**
     * Store new dentist in MySQL (+ auto-create dentist login user)
     */
    public function storeDentist(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:100',
            'specialisation' => 'required|string|max:100',
            'phone' => ['required', 'string', 'max:20', Rule::unique('dentists', 'phone')],
            'email' => ['required', 'email', 'max:100', Rule::unique('dentists', 'email')],
            'license_number' => 'nullable|string|max:50',
            'age' => 'nullable|string|max:30',
            'experience' => 'nullable|string|max:100',
            'join_date' => 'nullable|date',
            'room' => 'nullable|string|max:30',
            'photo_path' => 'nullable|string|max:255',
            'apc_expiry_date' => 'required|date',
            'apc_start_date' => 'nullable|date',
        ], [
            'email.unique' => 'A dentist with this email or phone number is already registered.',
            'phone.unique' => 'A dentist with this email or phone number is already registered.',
        ]);

        $uploadedPath = self::processPhotoUpload($request);
        if (is_array($uploadedPath) && isset($uploadedPath['error'])) {
            return response()->json(['error' => 'Validation', 'message' => $uploadedPath['error']], 422);
        }

        $photoPath = $uploadedPath ?? ($validated['photo_path'] ?? 'assets/images/default-profile.jpg');
        if (str_starts_with($photoPath, 'data:')) {
            $photoPath = 'assets/images/default-profile.jpg';
        }

        $dentist = Dentist::create([
            'full_name' => $validated['full_name'],
            'specialisation' => $validated['specialisation'],
            'phone' => $validated['phone'],
            'email' => $validated['email'],
            'license_number' => $validated['license_number'] ?? null,
            'age' => $validated['age'] ?? null,
            'experience' => $validated['experience'] ?? null,
            'join_date' => $validated['join_date'] ?? null,
            'room' => $validated['room'] ?? null,
            'photo_path' => $photoPath,
            'apc_expiry_date' => $validated['apc_expiry_date'],
            'apc_start_date' => $validated['apc_start_date'] ?? null,
            'apc_status' => Dentist::computeApcStatus($validated['apc_expiry_date']),
        ]);

        // Auto-create login credentials for the new dentist
        $baseSlug = Str::lower(preg_replace('/[^a-zA-Z0-9]/', '', preg_replace('/^dr\.?\s*/i', '', $dentist->full_name)));
        $username = 'dr' . (substr($baseSlug, 0, 12) ?: ('dentist' . $dentist->dentist_id));
        $suffix = 1;
        while (User::where('username', $username)->exists()) {
            $username = 'dr' . substr($baseSlug, 0, 10) . $suffix++;
        }

        User::create([
            'username' => $username,
            'password_hash' => Hash::make('dentist123'),
            'role' => 'dentist',
            'dentist_id' => $dentist->dentist_id,
            'is_active' => true,
        ]);

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => "Dentist registered successfully in MySQL (Login: {$username} / dentist123).",
            'generated_username' => $username,
            'dentist' => $dentist->load('leaves')
        ], 201);
    }

    /**
     * Update existing dentist profile in MySQL
     */
    public function updateDentist(Request $request, $id)
    {
        $dentist = Dentist::find($id);
        if (!$dentist) {
            return response()->json(['error' => 'Dentist not found'], 404);
        }

        $validated = $request->validate([
            'full_name' => 'nullable|string|max:100',
            'specialisation' => 'nullable|string|max:100',
            'phone' => ['nullable', 'string', 'max:20', Rule::unique('dentists', 'phone')->ignore($dentist->dentist_id, 'dentist_id')],
            'email' => ['nullable', 'email', 'max:100', Rule::unique('dentists', 'email')->ignore($dentist->dentist_id, 'dentist_id')],
            'license_number' => 'nullable|string|max:50',
            'age' => 'nullable|string|max:30',
            'experience' => 'nullable|string|max:100',
            'join_date' => 'nullable|date',
            'room' => 'nullable|string|max:30',
            'photo_path' => 'nullable|string|max:255',
            'apc_expiry_date' => 'nullable|date',
            'apc_start_date' => 'nullable|date',
            'apc_status' => 'nullable|string|in:valid,expiring,expired',
        ], [
            'email.unique' => 'A dentist with this email or phone number is already registered.',
            'phone.unique' => 'A dentist with this email or phone number is already registered.',
        ]);

        $uploadedPath = self::processPhotoUpload($request);
        if (is_array($uploadedPath) && isset($uploadedPath['error'])) {
            return response()->json(['error' => 'Validation', 'message' => $uploadedPath['error']], 422);
        }

        $updates = array_filter($validated, fn($v) => $v !== null && $v !== '');
        if ($uploadedPath) {
            $updates['photo_path'] = $uploadedPath;
        }
        if (isset($updates['apc_expiry_date'])) {
            $updates['apc_status'] = Dentist::computeApcStatus($updates['apc_expiry_date']);
        }

        $dentist->update($updates);

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Dentist profile updated successfully in MySQL.',
            'dentist' => $dentist->fresh(['leaves'])
        ]);
    }

    /**
     * Renew APC License in MySQL
     */
    public function renewLicense(Request $request, $id)
    {
        $dentist = Dentist::find($id);
        if (!$dentist) {
            return response()->json(['error' => 'Dentist not found'], 404);
        }

        $validated = $request->validate([
            'apc_expiry_date' => 'required|date|after:today',
            'apc_start_date' => 'nullable|date',
        ], [
            'apc_expiry_date.after' => 'APC renewal date must be a future date.',
        ]);

        $dentist->apc_expiry_date = $validated['apc_expiry_date'];
        if (!empty($validated['apc_start_date'])) {
            $dentist->apc_start_date = $validated['apc_start_date'];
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
     * Delete Dentist from MySQL (protects active AND historical appointments from FK 500)
     */
    public function deleteDentist($id)
    {
        $dentist = Dentist::find($id);
        if (!$dentist) {
            return response()->json(['error' => 'Dentist not found'], 404);
        }

        $hasActive = Appointment::where('dentist_id', $id)
            ->whereIn('status', ['Scheduled', 'Waiting', 'In Progress'])
            ->exists();

        if ($hasActive) {
            return response()->json([
                'error' => 'Conflict',
                'message' => 'Cannot delete dentist with scheduled or in-progress appointments. Reassign or cancel their appointments first.'
            ], 422);
        }

        $hasHistory = Appointment::where('dentist_id', $id)->exists();
        if ($hasHistory) {
            return response()->json([
                'error' => 'Conflict',
                'message' => 'Cannot delete dentist with historical appointment records to preserve clinical audit integrity.'
            ], 422);
        }

        User::where('dentist_id', $dentist->dentist_id)->delete();
        DentistLeave::where('dentist_id', $dentist->dentist_id)->delete();
        $dentist->delete();

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Dentist removed successfully from MySQL.'
        ]);
    }

    /**
     * Add Dentist Leave date in MySQL (dentist_leave table)
     */
    public function storeDentistLeave(Request $request, $id)
    {
        $dentist = Dentist::find($id);
        if (!$dentist) {
            return response()->json(['error' => 'Dentist not found'], 404);
        }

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
                'message' => 'A leave record already exists for this dentist on that date.'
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
            'message' => 'Dentist leave scheduled successfully in MySQL.',
            'leave' => $leave,
            'dentist' => $dentist->fresh(['leaves'])
        ], 201);
    }

    /**
     * Delete Dentist Leave date from MySQL
     */
    public function deleteDentistLeave($id, $leaveId)
    {
        $leave = DentistLeave::where('dentist_id', $id)->where('leave_id', $leaveId)->first();
        if (!$leave) {
            return response()->json(['error' => 'Leave record not found'], 404);
        }

        $leave->delete();

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Dentist leave removed successfully.'
        ]);
    }
}
