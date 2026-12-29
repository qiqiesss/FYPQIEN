<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->index(['appointment_date', 'start_time'], 'idx_appt_date_time');
            $table->index(['dentist_id', 'appointment_date'], 'idx_dentist_appt_date');
            $table->index('status', 'idx_appt_status');
        });

        Schema::table('patients', function (Blueprint $table) {
            $table->index('phone_number', 'idx_patient_phone');
        });

        Schema::table('reminders', function (Blueprint $table) {
            $table->index('status', 'idx_reminder_status');
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropIndex('idx_appt_date_time');
            $table->dropIndex('idx_dentist_appt_date');
            $table->dropIndex('idx_appt_status');
        });

        Schema::table('patients', function (Blueprint $table) {
            $table->dropIndex('idx_patient_phone');
        });

        Schema::table('reminders', function (Blueprint $table) {
            $table->dropIndex('idx_reminder_status');
        });
    }
};
