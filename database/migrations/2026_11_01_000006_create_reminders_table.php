<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reminders', function (Blueprint $table) {
            $table->increments('reminder_id');
            $table->unsignedInteger('appointment_id');
            $table->unsignedInteger('patient_id');
            $table->text('message');
            $table->enum('status', ['Pending', 'Sent'])->default('Pending');
            $table->dateTime('sent_at')->nullable();
            $table->enum('lang', ['bm', 'en'])->default('bm');
            $table->boolean('is_customized')->default(false);
            $table->timestamp('created_at')->useCurrent();

            $table->foreign('appointment_id')->references('appointment_id')->on('appointments')->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('patient_id')->references('patient_id')->on('patients')->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reminders');
    }
};

