<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\ClinicSetting;
use App\Models\Dentist;
use App\Models\DentistLeave;
use App\Models\Patient;
use App\Models\Reminder;
use App\Models\Treatment;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class AppointmentController extends Controller
{
    private const CLEANING_BUFFER_MINUTES = 5;
    private const SLOT_INTERVAL_MINUTES = 30;

    /**
     * Normalize Malaysian phone numbers to international 60... format.
     * Returns null when invalid.
     */
    private function normalizeMalaysianPhone(?string $raw): ?string
    {
        if ($raw === null) {
            return null;
        }
        $digits = preg_replace('/\D+/', '', trim($raw));
        if ($digits === '') {
            return null;
        }
        if (str_starts_with($digits, '0')) {
            $digits = '6' . $digits; // 012... -> 6012...
        } elseif (!str_starts_with($digits, '60')) {
            if (strlen($digits) >= 9 && strlen($digits) <= 10 && str_starts_with($digits, '1')) {
                $digits = '60' . $digits;
            } else {
                return null;
            }
        }
        // Valid Malaysian international phone: 60 + 8 to 11 digits (total 10..13 digits)
        if (!preg_match('/^60[0-9]{8,11}$/', $digits)) {
            return null;
        }
        return $digits;
    }

    /**
     * Find an existing patient by comparing normalized phone digits.
     */
    private function findPatientByPhone(string $normalizedDigits, string $rawPhone): ?Patient
    {
        $direct = Patient::where('phone_number', $rawPhone)
            ->orWhere('phone_number', $normalizedDigits)
            ->orWhere('phone_number', '+' . $normalizedDigits)
            ->first();
        if ($direct) {
            return $direct;
        }

        foreach (Patient::all() as $candidate) {
            $candDigits = $this->normalizeMalaysianPhone($candidate->phone_number);
            if ($candDigits !== null && $candDigits === $normalizedDigits) {
                return $candidate;
            }
        }
        return null;
    }

    /**
     * Format date with Bahasa Melayu day and month labels for BM WhatsApp templates.
     */
    private function formatMalayDate(Carbon $date): string
    {
        $days = [
            'Sunday' => 'Ahad',
            'Monday' => 'Isnin',
            'Tuesday' => 'Selasa',
            'Wednesday' => 'Rabu',
            'Thursday' => 'Khamis',
            'Friday' => 'Jumaat',
            'Saturday' => 'Sabtu',
        ];
        $months = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mac', 4 => 'Apr',
            5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Ogo',
            9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Dis',
        ];
        $dayName = $days[$date->format('l')] ?? $date->format('l');
        $monthName = $months[(int) $date->format('n')] ?? $date->format('M');
        return "{$dayName}, {$date->format('d')} {$monthName} {$date->format('Y')}";
    }

    /**
     * Build standard BM reminder text for an appointment.
     */
    private function buildDefaultReminderMessage(Patient $patient, string $appointmentDate, string $startTimeStr, ?Treatment $treatment, ?Dentist $dentist): string
    {
        $dentistName = $dentist ? $dentist->full_name : 'Doktor';
        $treatmentName = $treatment ? $treatment->treatment_name : 'Konsultasi Pergigian';
        $formattedDate = $this->formatMalayDate(Carbon::parse($appointmentDate));
        $formattedTime = Carbon::createFromFormat('H:i:s', $startTimeStr)->format('h:i A');

        return "Peringatan Temujanji: {$patient->full_name} di Klinik Pergigian Sofea Taman Tas pada {$formattedDate} jam {$formattedTime} ({$treatmentName}) bersama {$dentistName}. Sila balas Y untuk sahkan.";
    }

    /**
     * Validate clinic operating rules: Sunday closure, past date, operating hours, lunch break.
     */
    private function validateClinicWindow(string $appointmentDate, Carbon $startCarbon, Carbon $endCarbon, bool $rejectPastDate = true): ?string
    {
        $dateCarbon = Carbon::parse($appointmentDate)->startOfDay();
        $today = Carbon::today();

        if ($rejectPastDate && $dateCarbon->lt($today)) {
            return 'Cannot book or reschedule an appointment on a past date.';
        }

        if ($dateCarbon->isSunday()) {
            return 'Clinic is closed on Sundays. Operating hours are Monday to Saturday, 09:00 AM – 05:00 PM.';
        }

        $settings = ClinicSetting::all()->pluck('setting_value', 'setting_key');
        $openStr = $settings->get('clinic_open_time', '09:00');
        $closeStr = $settings->get('clinic_close_time', '17:00');
        $breakStartStr = $settings->get('break_start', '13:00');
        $breakEndStr = $settings->get('break_end', '14:00');

        $startMin = $startCarbon->hour * 60 + $startCarbon->minute;
        $endMin = $endCarbon->hour * 60 + $endCarbon->minute;

        [$openH, $openM] = array_pad(explode(':', $openStr), 2, 0);
        [$closeH, $closeM] = array_pad(explode(':', $closeStr), 2, 0);
        [$brkSH, $brkSM] = array_pad(explode(':', $breakStartStr), 2, 0);
        [$brkEH, $brkEM] = array_pad(explode(':', $breakEndStr), 2, 0);

        $openMin = ((int) $openH) * 60 + ((int) $openM);
        $closeMin = ((int) $closeH) * 60 + ((int) $closeM);
        $breakStartMin = ((int) $brkSH) * 60 + ((int) $brkSM);
        $breakEndMin = ((int) $brkEH) * 60 + ((int) $brkEM);

        if ($startMin < $openMin || $endMin > $closeMin) {
            return 'Appointment must fall within clinic operating hours (09:00 AM – 05:00 PM).';
        }

        if ($startMin < $breakEndMin && $endMin > $breakStartMin) {
            return 'Selected time overlaps with the clinic lunch break (01:00 PM – 02:00 PM).';
        }

        return null;
    }

    /**
     * Check dentist interval overlap and mandatory 5-minute cleaning buffer.
     */
    private function checkDentistSlotConflict(int $dentistId, string $appointmentDate, Carbon $startCarbon, Carbon $endCarbon, ?int $ignoreAppointmentId = null): ?string
    {
        $reqStartMin = $startCarbon->hour * 60 + $startCarbon->minute;
        $reqEndMin = $endCarbon->hour * 60 + $endCarbon->minute;

        $existing = Appointment::where('dentist_id', $dentistId)
            ->where('appointment_date', $appointmentDate)
            ->whereNotIn('status', ['Canceled'])
            ->when($ignoreAppointmentId !== null, fn($q) => $q->where('appointment_id', '!=', $ignoreAppointmentId))
            ->get();

        foreach ($existing as $appt) {
            $eStart = Carbon::parse($appt->start_time);
            $eEnd = Carbon::parse($appt->end_time);
            $eStartMin = $eStart->hour * 60 + $eStart->minute;
            $eEndMin = $eEnd->hour * 60 + $eEnd->minute;

            // Standard overlap: start < newEnd AND end > newStart
            if ($eStartMin < $reqEndMin && $eEndMin > $reqStartMin) {
                return 'The selected dentist/room already has a booking at this time slot. Please choose another time.';
            }

            // Mandatory 5-minute cleaning buffer after non-boundary endings (e.g. 45-min procedures)
            if (($eEndMin % self::SLOT_INTERVAL_MINUTES) !== 0) {
                $bufEndMin = $eEndMin + self::CLEANING_BUFFER_MINUTES;
                if ($reqStartMin >= $eEndMin && $reqStartMin < $bufEndMin) {
                    return 'Selected slot falls within the mandatory 5-minute cleaning buffer following another appointment. Please choose a later time.';
                }
            }

            if (($reqEndMin % self::SLOT_INTERVAL_MINUTES) !== 0) {
                $reqBufEndMin = $reqEndMin + self::CLEANING_BUFFER_MINUTES;
                if ($eStartMin >= $reqEndMin && $eStartMin < $reqBufEndMin) {
                    return 'Selected appointment leaves insufficient 5-minute cleaning buffer before the next booking.';
                }
            }
        }

        return null;
    }

    /**
     * Get all appointments with relations
     */
    public function index(Request $request)
    {
        $today = Carbon::today()->toDateString();
        if (Appointment::where('appointment_date', '<', $today)->whereIn('status', ['Scheduled', 'Waiting'])->exists()) {
            Appointment::where('appointment_date', '<', $today)
                ->whereIn('status', ['Scheduled', 'Waiting'])
                ->update(['status' => 'No-Show']);
        }

        $query = Appointment::with(['patient', 'dentist', 'treatment']);

        if ($request->has('dentist_id') && !empty($request->dentist_id)) {
            $query->where('dentist_id', $request->dentist_id);
        }

        if ($request->has('date') && !empty($request->date)) {
            $query->where('appointment_date', $request->date);
        }

        return response()->json($query->orderBy('appointment_date')->orderBy('start_time')->get());
    }

    /**
     * Get single appointment
     */
    public function show($id)
    {
        $appointment = Appointment::with(['patient', 'dentist', 'treatment', 'reminder'])->find($id);
        if (!$appointment) {
            return response()->json(['error' => 'Appointment not found'], 404);
        }
        return response()->json($appointment);
    }

    /**
     * Store new appointment (MVC Pattern - saves to MySQL)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_name' => 'required|string|max:100',
            'phone_number' => 'required|string|max:20',
            'patient_email' => 'nullable|email|max:100',
            'dentist_id' => 'required|integer|exists:dentists,dentist_id',
            'treatment_id' => 'required|integer|exists:treatments,treatment_id',
            'appointment_date' => 'required|date',
            'start_time' => 'required',
            'notes' => 'nullable|string'
        ], [
            'patient_name.required' => 'Patient name, phone number, and time slot are required.',
            'phone_number.required' => 'Patient name, phone number, and time slot are required.',
            'start_time.required' => 'Patient name, phone number, and time slot are required.',
        ]);

        // 1. Validate & standardize Malaysian phone number
        $normalizedPhone = $this->normalizeMalaysianPhone($validated['phone_number']);
        if ($normalizedPhone === null) {
            return response()->json([
                'error' => 'Validation',
                'message' => 'Enter a valid phone number (e.g., 012-3456789).'
            ], 422);
        }

        // 2. Calculate end_time based on treatment duration
        $treatment = Treatment::find($validated['treatment_id']);
        $duration = $treatment ? (int) $treatment->duration_minutes : 30;

        try {
            $startCarbon = Carbon::parse($validated['start_time']);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Validation',
                'message' => 'Patient name, phone number, and time slot are required.'
            ], 422);
        }
        $startTimeStr = $startCarbon->format('H:i:s');
        $endCarbon = (clone $startCarbon)->addMinutes($duration);
        $endTimeStr = $endCarbon->format('H:i:s');

        // 3. Enforce clinic operating window, Sunday closure, lunch break, past date
        $windowErr = $this->validateClinicWindow($validated['appointment_date'], $startCarbon, $endCarbon, true);
        if ($windowErr !== null) {
            return response()->json([
                'error' => 'Conflict',
                'message' => $windowErr
            ], 422);
        }

        // 4. Check if dentist is on approved leave
        $isOnLeave = DentistLeave::where('dentist_id', $validated['dentist_id'])
            ->where('leave_date', $validated['appointment_date'])
            ->exists();

        if ($isOnLeave) {
            return response()->json([
                'error' => 'Conflict',
                'message' => 'Selected dentist is on leave on this date. Please choose another date or doctor.'
            ], 422);
        }

        // 5. Check interval overlap & mandatory 5-minute cleaning buffer
        $conflictErr = $this->checkDentistSlotConflict(
            (int) $validated['dentist_id'],
            $validated['appointment_date'],
            $startCarbon,
            $endCarbon,
            null
        );
        if ($conflictErr !== null) {
            return response()->json([
                'error' => 'Conflict',
                'message' => $conflictErr
            ], 422);
        }

        // 6. Find or create patient by normalized phone digits
        $patient = $this->findPatientByPhone($normalizedPhone, $validated['phone_number']);
        if (!$patient) {
            $patient = Patient::create([
                'full_name' => $validated['patient_name'],
                'phone_number' => $normalizedPhone,
                'email' => $validated['patient_email'] ?? null,
            ]);
        } else {
            $dirty = false;
            if ($patient->full_name !== $validated['patient_name']) {
                $patient->full_name = $validated['patient_name'];
                $dirty = true;
            }
            if (!empty($validated['patient_email']) && $patient->email !== $validated['patient_email']) {
                $patient->email = $validated['patient_email'];
                $dirty = true;
            }
            if ($dirty) {
                $patient->save();
            }
        }

        // 7. Create Appointment in MySQL
        $appointment = Appointment::create([
            'patient_id' => $patient->patient_id,
            'dentist_id' => $validated['dentist_id'],
            'treatment_id' => $validated['treatment_id'],
            'appointment_date' => $validated['appointment_date'],
            'start_time' => $startTimeStr,
            'end_time' => $endTimeStr,
            'status' => 'Scheduled',
            'notes' => $validated['notes'] ?? null,
            'created_by' => auth()->id() ?? 1,
        ]);

        // 8. Generate matching Pending WhatsApp Reminder with Malay date
        $dentist = Dentist::find($validated['dentist_id']);
        $defaultMessage = $this->buildDefaultReminderMessage(
            $patient,
            $validated['appointment_date'],
            $startTimeStr,
            $treatment,
            $dentist
        );

        Reminder::create([
            'appointment_id' => $appointment->appointment_id,
            'patient_id' => $patient->patient_id,
            'message' => $defaultMessage,
            'status' => 'Pending',
            'sent_at' => null,
            'lang' => 'bm',
            'is_customized' => false
        ]);

        $freshAppt = Appointment::with(['patient', 'dentist', 'treatment'])->find($appointment->appointment_id);

        return response()->json([
            'success' => true,
            'message' => 'Appointment booked successfully and saved to MySQL database!',
            'appointment' => $freshAppt
        ], 201);
    }

    /**
     * Reschedule or update appointment details (date, time, treatment, notes)
     */
    public function update(Request $request, $id)
    {
        $appointment = Appointment::find($id);
        if (!$appointment) {
            return response()->json(['error' => 'Appointment not found'], 404);
        }

        $validated = $request->validate([
            'patient_name' => 'nullable|string|max:100',
            'phone_number' => 'nullable|string|max:20',
            'patient_email' => 'nullable|email|max:100',
            'dentist_id' => 'nullable|integer|exists:dentists,dentist_id',
            'treatment_id' => 'nullable|integer|exists:treatments,treatment_id',
            'appointment_date' => 'nullable|date',
            'start_time' => 'nullable',
            'notes' => 'nullable|string',
            'status' => 'nullable|string'
        ]);

        $normalizedPhone = null;
        if (!empty($validated['phone_number'])) {
            $normalizedPhone = $this->normalizeMalaysianPhone($validated['phone_number']);
            if ($normalizedPhone === null) {
                return response()->json([
                    'error' => 'Validation',
                    'message' => 'Enter a valid phone number (e.g., 012-3456789).'
                ], 422);
            }
        }

        $dentistId = (int) ($validated['dentist_id'] ?? $appointment->dentist_id);
        $treatmentId = (int) ($validated['treatment_id'] ?? $appointment->treatment_id);
        $appointmentDate = $validated['appointment_date'] ?? Carbon::parse($appointment->appointment_date)->toDateString();
        $startTime = $validated['start_time'] ?? $appointment->start_time;

        $treatment = Treatment::find($treatmentId);
        $duration = $treatment ? (int) $treatment->duration_minutes : 30;

        try {
            $startCarbon = Carbon::parse($startTime);
        } catch (\Exception $e) {
            $startCarbon = Carbon::parse($appointment->start_time);
        }
        $startTimeStr = $startCarbon->format('H:i:s');
        $endCarbon = (clone $startCarbon)->addMinutes($duration);
        $endTimeStr = $endCarbon->format('H:i:s');

        // Enforce clinic hours, Sunday closure, lunch break (and past date if date changed)
        $dateChanged = $appointmentDate !== Carbon::parse($appointment->appointment_date)->toDateString();
        $windowErr = $this->validateClinicWindow($appointmentDate, $startCarbon, $endCarbon, $dateChanged);
        if ($windowErr !== null) {
            return response()->json([
                'error' => 'Conflict',
                'message' => $windowErr
            ], 422);
        }

        // Check if dentist is on leave
        $isOnLeave = DentistLeave::where('dentist_id', $dentistId)
            ->where('leave_date', $appointmentDate)
            ->exists();

        if ($isOnLeave) {
            return response()->json([
                'error' => 'Conflict',
                'message' => 'Selected dentist is on leave on this date. Please choose another date or doctor.'
            ], 422);
        }

        // Check overlap & 5-min buffer against other appointments (excluding self)
        $conflictErr = $this->checkDentistSlotConflict($dentistId, $appointmentDate, $startCarbon, $endCarbon, (int) $id);
        if ($conflictErr !== null) {
            return response()->json([
                'error' => 'Conflict',
                'message' => $conflictErr
            ], 422);
        }

        // Update patient safely (avoid unique phone collision crash)
        $patient = Patient::find($appointment->patient_id);
        if ($patient && (!empty($validated['patient_name']) || $normalizedPhone !== null || !empty($validated['patient_email']))) {
            if ($normalizedPhone !== null) {
                $existingOther = $this->findPatientByPhone($normalizedPhone, $validated['phone_number']);
                if ($existingOther && $existingOther->patient_id !== $patient->patient_id) {
                    $appointment->patient_id = $existingOther->patient_id;
                    $patient = $existingOther;
                } else {
                    $patient->phone_number = $normalizedPhone;
                }
            }
            if (!empty($validated['patient_name'])) {
                $patient->full_name = $validated['patient_name'];
            }
            if (!empty($validated['patient_email'])) {
                $patient->email = $validated['patient_email'];
            }
            $patient->save();
        }

        $appointment->dentist_id = $dentistId;
        $appointment->treatment_id = $treatmentId;
        $appointment->appointment_date = $appointmentDate;
        $appointment->start_time = $startTimeStr;
        $appointment->end_time = $endTimeStr;
        if (array_key_exists('notes', $validated)) {
            $appointment->notes = $validated['notes'];
        }
        if (isset($validated['status'])) {
            $appointment->status = $validated['status'];
        }
        $appointment->save();

        // Sync linked non-customized Pending reminder after reschedule
        $reminder = Reminder::where('appointment_id', $appointment->appointment_id)->first();
        if ($reminder && !$reminder->is_customized && $patient) {
            $dentist = Dentist::find($dentistId);
            $reminder->patient_id = $patient->patient_id;
            $reminder->message = $this->buildDefaultReminderMessage(
                $patient,
                $appointmentDate,
                $startTimeStr,
                $treatment,
                $dentist
            );
            $reminder->status = 'Pending';
            $reminder->sent_at = null;
            $reminder->save();
        }

        $freshAppt = Appointment::with(['patient', 'dentist', 'treatment'])->find($id);

        return response()->json([
            'success' => true,
            'message' => 'Appointment updated successfully in MySQL database!',
            'appointment' => $freshAppt
        ]);
    }

    /**
     * Update status (Scheduled -> Waiting -> In Progress -> Completed / Canceled / No-Show)
     */
    public function updateStatus(Request $request, $id)
    {
        $appointment = Appointment::with('treatment')->find($id);
        if (!$appointment) {
            return response()->json(['error' => 'Appointment not found'], 404);
        }

        $validated = $request->validate([
            'status' => 'required|in:Scheduled,Waiting,In Progress,In Consultation,Completed,Canceled,Cancelled,No-Show,Past Scheduled',
            'notes' => 'nullable|string'
        ]);

        $status = $validated['status'];
        if ($status === 'In Consultation') $status = 'In Progress';
        if ($status === 'Cancelled') $status = 'Canceled';

        $now = Carbon::now();

        // Enforce single active 'In Progress' consultation per dentist/operatory room
        if ($status === 'In Progress') {
            Appointment::where('dentist_id', $appointment->dentist_id)
                ->where('appointment_id', '!=', $appointment->appointment_id)
                ->where('status', 'In Progress')
                ->update([
                    'status' => 'Completed',
                    'actual_end_time' => $now,
                ]);

            if (!$appointment->consultation_start_time) {
                $appointment->consultation_start_time = $now;
            }
        } elseif ($status === 'Completed') {
            $appointment->actual_end_time = $now;
            try {
                $schedEnd = Carbon::parse(
                    Carbon::parse($appointment->appointment_date)->toDateString() . ' ' . $appointment->end_time
                );
                $diffMins = (int) round($schedEnd->diffInMinutes($now, false));
                $appointment->timing_diff_minutes = $diffMins;
                $appointment->timing_status = $diffMins > 2 ? 'overrun' : ($diffMins < -2 ? 'earlier' : 'on-time');
            } catch (\Throwable $e) {
                $appointment->timing_status = 'on-time';
                $appointment->timing_diff_minutes = 0;
            }
        }

        $appointment->status = $status;
        if (array_key_exists('notes', $validated) && $validated['notes'] !== null) {
            $appointment->notes = $validated['notes'];
        }
        $appointment->save();

        return response()->json([
            'success' => true,
            'message' => 'Appointment status updated to ' . $appointment->status,
            'appointment' => $appointment->fresh(['patient', 'dentist', 'treatment'])
        ]);
    }

    /**
     * Update clinical notes and optional patient contact info (UC-11 A1)
     */
    public function updateNotes(Request $request, $id)
    {
        $appointment = Appointment::with('patient')->find($id);
        if (!$appointment) {
            return response()->json(['error' => 'Appointment not found'], 404);
        }

        $validated = $request->validate([
            'notes' => 'nullable|string',
            'patient_phone' => 'nullable|string|max:20',
            'patient_email' => 'nullable|email|max:100',
        ]);

        if ($appointment->patient && (!empty($validated['patient_phone']) || array_key_exists('patient_email', $validated))) {
            if (!empty($validated['patient_phone'])) {
                $normPhone = $this->normalizeMalaysianPhone($validated['patient_phone']);
                if ($normPhone === null) {
                    return response()->json([
                        'error' => 'Validation',
                        'message' => 'Enter a valid phone number (e.g., 012-3456789).'
                    ], 422);
                }
                $duplicate = $this->findPatientByPhone($normPhone, $validated['patient_phone']);
                if ($duplicate && $duplicate->patient_id !== $appointment->patient->patient_id) {
                    return response()->json([
                        'error' => 'Conflict',
                        'message' => 'This phone number is already registered to another patient.'
                    ], 422);
                }
                $appointment->patient->phone_number = $normPhone;
            }
            if (array_key_exists('patient_email', $validated)) {
                $appointment->patient->email = $validated['patient_email'] ?: null;
            }
            $appointment->patient->save();
        }

        $appointment->notes = $validated['notes'] ?? '';
        $appointment->save();

        $updatedAtLabel = 'Last updated: Today, ' . ($appointment->updated_at ? $appointment->updated_at->format('h:i A') : Carbon::now()->format('h:i A'));

        return response()->json([
            'success' => true,
            'message' => 'Clinical record & post-treatment notes saved successfully!',
            'updated_at_formatted' => $updatedAtLabel,
            'appointment' => $appointment->fresh(['patient', 'dentist', 'treatment'])
        ]);
    }

    /**
     * Delete / Cancel appointment from MySQL
     */
    public function destroy($id)
    {
        $appointment = Appointment::find($id);
        if (!$appointment) {
            return response()->json(['error' => 'Appointment not found'], 404);
        }

        Reminder::where('appointment_id', $id)->delete();
        $appointment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Appointment deleted successfully from database.'
        ]);
    }
}
