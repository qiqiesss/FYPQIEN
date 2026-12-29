<?php

namespace App\Http\Controllers;

use App\Models\Dentist;
use App\Models\DentistLeave;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class DentistController extends Controller
{
    public function index()
    {
        $dentists = Cache::remember('kpstt.dentists.with_leaves', 3600, fn() => Dentist::with('leaves')->get());
        return response()->json($dentists);
    }

    public function show($id)
    {
        $dentist = Dentist::with(['leaves', 'appointments.patient', 'appointments.treatment'])->find($id);
        if (!$dentist) {
            return response()->json(['error' => 'Dentist not found'], 404);
        }
        return response()->json($dentist);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:100',
            'specialisation' => 'required|string|max:100',
            'phone' => ['required', 'string', 'max:20', Rule::unique('dentists', 'phone')],
            'email' => ['required', 'email', 'max:100', Rule::unique('dentists', 'email')],
            'license_number' => 'nullable|string|max:50',
            'room' => 'nullable|string|max:30',
            'photo_path' => 'nullable|string|max:255',
            'apc_expiry_date' => 'required|date',
        ], [
            'email.unique' => 'A dentist with this email or phone number is already registered.',
            'phone.unique' => 'A dentist with this email or phone number is already registered.',
        ]);

        $dentist = Dentist::create([
            'full_name' => $validated['full_name'],
            'specialisation' => $validated['specialisation'],
            'phone' => $validated['phone'],
            'email' => $validated['email'],
            'license_number' => $validated['license_number'] ?? null,
            'room' => $validated['room'] ?? null,
            'photo_path' => $validated['photo_path'] ?? 'assets/images/default-profile.jpg',
            'apc_expiry_date' => $validated['apc_expiry_date'],
            'apc_status' => Dentist::computeApcStatus($validated['apc_expiry_date']),
        ]);

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Dentist registered successfully into MySQL.',
            'dentist' => $dentist
        ], 201);
    }

    public function update(Request $request, $id)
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
            'room' => 'nullable|string|max:30',
            'photo_path' => 'nullable|string|max:255',
            'apc_expiry_date' => 'nullable|date',
            'apc_status' => 'nullable|string|in:valid,expiring,expired',
        ], [
            'email.unique' => 'A dentist with this email or phone number is already registered.',
            'phone.unique' => 'A dentist with this email or phone number is already registered.',
        ]);

        $updates = array_filter($validated, fn($v) => $v !== null && $v !== '');
        if (isset($updates['apc_expiry_date'])) {
            $updates['apc_status'] = Dentist::computeApcStatus($updates['apc_expiry_date']);
        }
        $dentist->update($updates);

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'Dentist profile updated successfully in MySQL.',
            'dentist' => $dentist
        ]);
    }

    public function renewLicense(Request $request, $id)
    {
        $dentist = Dentist::find($id);
        if (!$dentist) {
            return response()->json(['error' => 'Dentist not found'], 404);
        }

        $validated = $request->validate([
            'apc_expiry_date' => 'required|date|after:today',
        ], [
            'apc_expiry_date.after' => 'APC renewal date must be a future date.',
        ]);

        $dentist->apc_expiry_date = $validated['apc_expiry_date'];
        $dentist->apc_status = Dentist::computeApcStatus($validated['apc_expiry_date']);
        $dentist->save();

        Cache::forget('kpstt.dentists.all');
        Cache::forget('kpstt.dentists.with_leaves');

        return response()->json([
            'success' => true,
            'message' => 'APC License successfully renewed in MySQL until ' . $dentist->apc_expiry_date->format('Y-m-d'),
            'dentist' => $dentist
        ]);
    }

    public function destroy($id)
    {
        $dentist = Dentist::find($id);
        if (!$dentist) {
            return response()->json(['error' => 'Dentist not found'], 404);
        }

        $hasScheduled = Appointment::where('dentist_id', $id)
            ->whereIn('status', ['Scheduled', 'Waiting', 'In Progress'])
            ->exists();

        if ($hasScheduled) {
            return response()->json([
                'error' => 'Conflict',
                'message' => 'Cannot delete dentist with scheduled or in-progress appointments. Reassign or cancel their appointments first.'
            ], 422);
        }

        if (Appointment::where('dentist_id', $id)->exists()) {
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
}
