<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dentists', function (Blueprint $table) {
            $table->increments('dentist_id');
            $table->string('full_name', 100);
            $table->string('specialisation', 100)->default('General Dentistry');
            $table->string('phone', 20)->nullable();
            $table->string('email', 100)->nullable();
            $table->string('photo_path', 255)->nullable();
            $table->date('apc_expiry_date')->nullable();
            $table->enum('apc_status', ['valid', 'expiring', 'expired'])->default('valid');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dentists');
    }
};

