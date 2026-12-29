<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dentist_leave', function (Blueprint $table) {
            $table->increments('leave_id');
            $table->unsignedInteger('dentist_id');
            $table->date('leave_date');
            $table->text('reason')->nullable();
            $table->unsignedInteger('created_by');
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['dentist_id', 'leave_date'], 'uq_dentist_leave');
            $table->foreign('dentist_id')->references('dentist_id')->on('dentists')->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('created_by')->references('user_id')->on('users')->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dentist_leave');
    }
};

