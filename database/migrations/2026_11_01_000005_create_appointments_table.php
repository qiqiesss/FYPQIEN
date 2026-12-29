<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->increments('appointment_id');
            $table->unsignedInteger('patient_id');
            $table->unsignedInteger('dentist_id');
            $table->unsignedInteger('treatment_id');
            $table->date('appointment_date');
            $table->time('start_time');
            $table->time('end_time');
            $table->enum('status', ['Scheduled', 'Waiting', 'In Progress', 'Completed', 'Canceled', 'No-Show', 'Past Scheduled'])->default('Scheduled');
            $table->text('notes')->nullable();
            $table->unsignedInteger('created_by');
            $table->timestamp('created_at')->useCurrent();

            $table->foreign('patient_id')->references('patient_id')->on('patients')->onDelete('restrict')->onUpdate('cascade');
            $table->foreign('dentist_id')->references('dentist_id')->on('dentists')->onDelete('restrict')->onUpdate('cascade');
            $table->foreign('treatment_id')->references('treatment_id')->on('treatments')->onDelete('restrict')->onUpdate('cascade');
            $table->foreign('created_by')->references('user_id')->on('users')->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};

