<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            if (!Schema::hasColumn('appointments', 'consultation_start_time')) {
                $table->timestamp('consultation_start_time')->nullable()->after('notes');
            }
            if (!Schema::hasColumn('appointments', 'actual_end_time')) {
                $table->timestamp('actual_end_time')->nullable()->after('consultation_start_time');
            }
            if (!Schema::hasColumn('appointments', 'timing_status')) {
                $table->string('timing_status', 20)->nullable()->after('actual_end_time');
            }
            if (!Schema::hasColumn('appointments', 'timing_diff_minutes')) {
                $table->integer('timing_diff_minutes')->nullable()->after('timing_status');
            }
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $cols = array_filter([
                'consultation_start_time',
                'actual_end_time',
                'timing_status',
                'timing_diff_minutes',
            ], fn($c) => Schema::hasColumn('appointments', $c));
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};
