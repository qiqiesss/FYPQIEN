<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('treatments', function (Blueprint $table) {
            $table->increments('treatment_id');
            $table->string('treatment_name', 100);
            $table->integer('duration_minutes')->default(30);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('treatments');
    }
};

