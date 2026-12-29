<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Dentists
        DB::table('dentists')->insertOrIgnore([
            [
                'dentist_id' => 1,
                'full_name' => 'Dr. Zarul Ikhwan',
                'specialisation' => 'Orthodontics & General',
                'phone' => '+60 19-876 5432',
                'email' => 'dr.zarul@kpstt.com',
                'license_number' => 'MDC-2018-4921',
                'room' => 'Room 2',
                'photo_path' => 'assets/img/dentist-zar.jpg',
                'apc_expiry_date' => '2026-12-31',
                'apc_status' => 'valid',
            ],
            [
                'dentist_id' => 2,
                'full_name' => 'Dr. Faizal bin Azman',
                'specialisation' => 'Oral Surgery & Implants',
                'phone' => '+60 17-654 3210',
                'email' => 'dr.faizal@kpstt.com',
                'license_number' => 'MDC-2020-6184',
                'room' => 'Room 1',
                'photo_path' => 'assets/img/dentist-faizal.jpg',
                'apc_expiry_date' => '2026-11-20',
                'apc_status' => 'expiring',
            ]
        ]);

        // 2. Users (Admin: admin / admin123, Dentists: drzarul / doctor123, drfaizal / dentist123)
        DB::table('users')->insertOrIgnore([
            [
                'user_id' => 1,
                'username' => 'admin',
                'password_hash' => Hash::make('admin123'),
                'role' => 'admin',
                'dentist_id' => null,
                'is_active' => true,
            ],
            [
                'user_id' => 2,
                'username' => 'drzarul',
                'password_hash' => Hash::make('doctor123'),
                'role' => 'dentist',
                'dentist_id' => 1,
                'is_active' => true,
            ],
            [
                'user_id' => 3,
                'username' => 'drfaizal',
                'password_hash' => Hash::make('dentist123'),
                'role' => 'dentist',
                'dentist_id' => 2,
                'is_active' => true,
            ]
        ]);

        // 3. Patients
        DB::table('patients')->insertOrIgnore([
            ['patient_id' => 1, 'full_name' => 'Aina Sofea Abdullah', 'phone_number' => '+60 12-345 6789', 'email' => 'aina.sofea@example.com'],
            ['patient_id' => 2, 'full_name' => 'Tan Wei Ming', 'phone_number' => '+60 16-789 0123', 'email' => 'weiming.tan@example.com'],
            ['patient_id' => 3, 'full_name' => 'Priya a/p Mohan', 'phone_number' => '+60 17-345 6789', 'email' => 'priya.mohan@example.com'],
            ['patient_id' => 4, 'full_name' => 'Muhammad Faiz bin Harun', 'phone_number' => '+60 13-456 7890', 'email' => 'faiz.harun@example.com'],
            ['patient_id' => 5, 'full_name' => 'Lee Siew Lan', 'phone_number' => '+60 19-331 4482', 'email' => 'siewlan.lee@example.com'],
            ['patient_id' => 6, 'full_name' => 'Suresh a/l Krishnan', 'phone_number' => '+60 14-567 8901', 'email' => 'suresh.k@example.com'],
            ['patient_id' => 7, 'full_name' => 'Siti Khadijah binti Rahman', 'phone_number' => '+60 18-901 2345', 'email' => 'khadijah.rahman@example.com'],
            ['patient_id' => 8, 'full_name' => 'Chong Wei Lun', 'phone_number' => '+60 12-881 2938', 'email' => 'weilun.chong@example.com'],
            ['patient_id' => 9, 'full_name' => 'Kavitha a/p Subramaniam', 'phone_number' => '+60 11-234 5678', 'email' => 'kavitha.s@example.com'],
            ['patient_id' => 10, 'full_name' => 'Nurul Hidayah binti Ahmad', 'phone_number' => '+60 19-012 3456', 'email' => 'nurul.hidayah@example.com'],
            ['patient_id' => 21, 'full_name' => 'Ahmad Kamil', 'phone_number' => '+60 11-2345 6789', 'email' => null],
        ]);

        // 4. Treatments
        DB::table('treatments')->insertOrIgnore([
            ['treatment_id' => 1, 'treatment_name' => 'Check-up & Consultation', 'duration_minutes' => 30],
            ['treatment_id' => 2, 'treatment_name' => 'Scaling & Polishing', 'duration_minutes' => 30],
            ['treatment_id' => 3, 'treatment_name' => 'Dental Fillings', 'duration_minutes' => 30],
            ['treatment_id' => 4, 'treatment_name' => 'Tooth Extraction', 'duration_minutes' => 30],
            ['treatment_id' => 5, 'treatment_name' => 'Teeth Whitening', 'duration_minutes' => 60],
            ['treatment_id' => 6, 'treatment_name' => 'Minor Oral Surgery (MOS)', 'duration_minutes' => 60],
            ['treatment_id' => 7, 'treatment_name' => 'Crowns & Dental Bridges', 'duration_minutes' => 60],
            ['treatment_id' => 8, 'treatment_name' => 'Veneers', 'duration_minutes' => 60],
            ['treatment_id' => 9, 'treatment_name' => 'Braces Consultation & Treatment', 'duration_minutes' => 45],
        ]);

        // 5. Clinic Settings
        DB::table('clinic_settings')->insertOrIgnore([
            ['setting_key' => 'clinic_open_time', 'setting_value' => '09:00', 'description' => 'Clinic opening time'],
            ['setting_key' => 'clinic_close_time', 'setting_value' => '17:00', 'description' => 'Clinic closing time'],
            ['setting_key' => 'break_start', 'setting_value' => '13:00', 'description' => 'Lunch break start time'],
            ['setting_key' => 'break_end', 'setting_value' => '14:00', 'description' => 'Lunch break end time'],
            ['setting_key' => 'phone_buffer_minutes', 'setting_value' => '60', 'description' => 'Buffer time for phone bookings'],
            ['setting_key' => 'slot_interval_minutes', 'setting_value' => '30', 'description' => 'Standard appointment slot granularity'],
        ]);

        // 6. Dentist Leave
        DB::table('dentist_leave')->insertOrIgnore([
            [
                'leave_id' => 1,
                'dentist_id' => 2,
                'leave_date' => '2026-11-15',
                'reason' => 'Attending National Dental Surgery Conference in KL',
                'created_by' => 1,
            ]
        ]);

        // 7. Appointments
        DB::table('appointments')->insertOrIgnore([
            [
                'appointment_id' => 1,
                'patient_id' => 1,
                'dentist_id' => 1,
                'treatment_id' => 2,
                'appointment_date' => '2026-10-28',
                'start_time' => '09:00:00',
                'end_time' => '09:30:00',
                'status' => 'Completed',
                'notes' => 'Subgingival calculus thoroughly removed around anterior region. Patient advised on using soft bristle brush.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 2,
                'patient_id' => 2,
                'dentist_id' => 1,
                'treatment_id' => 3,
                'appointment_date' => '2026-10-29',
                'start_time' => '10:30:00',
                'end_time' => '11:00:00',
                'status' => 'Completed',
                'notes' => 'Class I composite restoration placed on tooth 36 occlusal. Etched, bonded, cured, and occlusion adjusted.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 3,
                'patient_id' => 3,
                'dentist_id' => 2,
                'treatment_id' => 4,
                'appointment_date' => '2026-10-30',
                'start_time' => '14:00:00',
                'end_time' => '14:30:00',
                'status' => 'Completed',
                'notes' => 'Simple extraction of mobile tooth 48. Hemostasis achieved.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 4,
                'patient_id' => 4,
                'dentist_id' => 1,
                'treatment_id' => 2,
                'appointment_date' => '2026-11-01',
                'start_time' => '09:30:00',
                'end_time' => '10:00:00',
                'status' => 'Completed',
                'notes' => 'Supragingival scaling completed without complications.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 5,
                'patient_id' => 5,
                'dentist_id' => 1,
                'treatment_id' => 1,
                'appointment_date' => '2026-11-01',
                'start_time' => '10:30:00',
                'end_time' => '11:00:00',
                'status' => 'In Progress',
                'notes' => 'Patient presented with intermittent pain on upper right quadrant. Periapical X-ray taken.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 6,
                'patient_id' => 6,
                'dentist_id' => 2,
                'treatment_id' => 9,
                'appointment_date' => '2026-11-01',
                'start_time' => '11:00:00',
                'end_time' => '11:45:00',
                'status' => 'Canceled',
                'notes' => 'Patient notified clinic to cancel appointment due to medical emergency.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 7,
                'patient_id' => 1,
                'dentist_id' => 1,
                'treatment_id' => 5,
                'appointment_date' => '2026-11-02',
                'start_time' => '09:00:00',
                'end_time' => '10:00:00',
                'status' => 'Completed',
                'notes' => null,
                'created_by' => 1,
            ],
            [
                'appointment_id' => 8,
                'patient_id' => 7,
                'dentist_id' => 1,
                'treatment_id' => 2,
                'appointment_date' => '2026-11-02',
                'start_time' => '10:30:00',
                'end_time' => '11:00:00',
                'status' => 'No-Show',
                'notes' => null,
                'created_by' => 1,
            ],
            [
                'appointment_id' => 9,
                'patient_id' => 8,
                'dentist_id' => 2,
                'treatment_id' => 6,
                'appointment_date' => '2026-11-02',
                'start_time' => '14:00:00',
                'end_time' => '15:00:00',
                'status' => 'No-Show',
                'notes' => null,
                'created_by' => 1,
            ],
            [
                'appointment_id' => 10,
                'patient_id' => 9,
                'dentist_id' => 1,
                'treatment_id' => 8,
                'appointment_date' => '2026-11-02',
                'start_time' => '15:30:00',
                'end_time' => '16:30:00',
                'status' => 'No-Show',
                'notes' => null,
                'created_by' => 1,
            ],
            [
                'appointment_id' => 11,
                'patient_id' => 10,
                'dentist_id' => 1,
                'treatment_id' => 3,
                'appointment_date' => '2026-11-04',
                'start_time' => '09:30:00',
                'end_time' => '10:00:00',
                'status' => 'No-Show',
                'notes' => null,
                'created_by' => 1,
            ],
            [
                'appointment_id' => 12,
                'patient_id' => 2,
                'dentist_id' => 1,
                'treatment_id' => 2,
                'appointment_date' => '2026-11-05',
                'start_time' => '11:00:00',
                'end_time' => '11:30:00',
                'status' => 'No-Show',
                'notes' => null,
                'created_by' => 1,
            ],
            [
                'appointment_id' => 13,
                'patient_id' => 3,
                'dentist_id' => 2,
                'treatment_id' => 1,
                'appointment_date' => '2026-11-06',
                'start_time' => '14:30:00',
                'end_time' => '15:00:00',
                'status' => 'No-Show',
                'notes' => null,
                'created_by' => 1,
            ],
            [
                'appointment_id' => 26,
                'patient_id' => 5,
                'dentist_id' => 1,
                'treatment_id' => 1,
                'appointment_date' => '2026-10-31',
                'start_time' => '10:00:00',
                'end_time' => '10:30:00',
                'status' => 'Canceled',
                'notes' => 'Patient called to cancel appointment due to work emergency.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 27,
                'patient_id' => 2,
                'dentist_id' => 1,
                'treatment_id' => 3,
                'appointment_date' => '2026-11-02',
                'start_time' => '11:00:00',
                'end_time' => '11:30:00',
                'status' => 'Completed',
                'notes' => 'Composite restoration on tooth 16 completed without pain.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 28,
                'patient_id' => 10,
                'dentist_id' => 1,
                'treatment_id' => 4,
                'appointment_date' => '2026-11-02',
                'start_time' => '12:00:00',
                'end_time' => '12:30:00',
                'status' => 'No-Show',
                'notes' => 'Suture removal post tooth extraction.',
                'created_by' => 1,
            ],
            [
                'appointment_id' => 29,
                'patient_id' => 4,
                'dentist_id' => 1,
                'treatment_id' => 1,
                'appointment_date' => '2026-11-02',
                'start_time' => '16:30:00',
                'end_time' => '17:00:00',
                'status' => 'Canceled',
                'notes' => 'Patient called to reschedule due to traffic.',
                'created_by' => 1,
            ],
        ]);

        // 8. Reminders
        DB::table('reminders')->insertOrIgnore([
            [
                'reminder_id' => 1,
                'appointment_id' => 7,
                'patient_id' => 1,
                'message' => 'Peringatan Temujanji: Aina Sofea Abdullah di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 09:00 AM (Teeth Whitening) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.',
                'status' => 'Sent',
                'sent_at' => '2026-11-08 21:44:44',
                'lang' => 'bm',
                'is_customized' => false,
            ],
            [
                'reminder_id' => 2,
                'appointment_id' => 8,
                'patient_id' => 7,
                'message' => 'Peringatan Temujanji: Siti Khadijah binti Rahman di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 10:30 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.',
                'status' => 'Sent',
                'sent_at' => '2026-11-01 20:20:00',
                'lang' => 'bm',
                'is_customized' => false,
            ],
            [
                'reminder_id' => 3,
                'appointment_id' => 9,
                'patient_id' => 8,
                'message' => 'Appointment Reminder: Chong Wei Lun at Klinik Pergigian Sofea Taman Tas on Monday, 02 Nov 2026 at 02:00 PM (Minor Oral Surgery) with Dr. Faizal bin Azman. Please reply Y to confirm.',
                'status' => 'Pending',
                'sent_at' => null,
                'lang' => 'en',
                'is_customized' => false,
            ],
            [
                'reminder_id' => 4,
                'appointment_id' => 10,
                'patient_id' => 9,
                'message' => 'Peringatan Temujanji: Kavitha a/p Subramaniam di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 03:30 PM (Veneers) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.',
                'status' => 'Pending',
                'sent_at' => null,
                'lang' => 'bm',
                'is_customized' => false,
            ],
            [
                'reminder_id' => 5,
                'appointment_id' => 11,
                'patient_id' => 10,
                'message' => 'Peringatan Temujanji: Nurul Hidayah binti Ahmad di Klinik Pergigian Sofea Taman Tas pada Rabu, 04 Nov 2026 jam 09:30 AM (Dental Fillings) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.',
                'status' => 'Pending',
                'sent_at' => null,
                'lang' => 'bm',
                'is_customized' => false,
            ],
            [
                'reminder_id' => 6,
                'appointment_id' => 12,
                'patient_id' => 2,
                'message' => 'Peringatan Temujanji: Tan Wei Ming di Klinik Pergigian Sofea Taman Tas pada Khamis, 05 Nov 2026 jam 11:00 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.',
                'status' => 'Pending',
                'sent_at' => null,
                'lang' => 'bm',
                'is_customized' => false,
            ],
        ]);
    }
}

