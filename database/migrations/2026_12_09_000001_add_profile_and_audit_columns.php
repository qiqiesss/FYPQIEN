<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dentists', function (Blueprint $table) {
            if (!Schema::hasColumn('dentists', 'specialisation')) {
                $table->string('specialisation', 100)->default('General Dentistry');
            }
            if (!Schema::hasColumn('dentists', 'age')) {
                $table->string('age', 30)->nullable()->after('specialisation');
            }
            if (!Schema::hasColumn('dentists', 'experience')) {
                $table->string('experience', 100)->nullable()->after('age');
            }
            if (!Schema::hasColumn('dentists', 'join_date')) {
                $table->date('join_date')->nullable()->after('experience');
            }
            if (!Schema::hasColumn('dentists', 'room')) {
                $table->string('room', 30)->nullable()->after('join_date');
            }
            if (!Schema::hasColumn('dentists', 'license_number')) {
                $table->string('license_number', 50)->nullable()->after('email');
            }
            if (!Schema::hasColumn('dentists', 'apc_start_date')) {
                $table->date('apc_start_date')->nullable()->after('apc_expiry_date');
            }
            if (!Schema::hasColumn('dentists', 'updated_at')) {
                $table->timestamp('updated_at')->nullable()->after('created_at');
            }
        });

        Schema::table('appointments', function (Blueprint $table) {
            if (!Schema::hasColumn('appointments', 'updated_at')) {
                $table->timestamp('updated_at')->nullable()->after('created_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('dentists', function (Blueprint $table) {
            $cols = array_filter([
                'age',
                'experience',
                'join_date',
                'room',
                'license_number',
                'apc_start_date',
                'updated_at',
            ], fn($c) => Schema::hasColumn('dentists', $c));
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('appointments', function (Blueprint $table) {
            if (Schema::hasColumn('appointments', 'updated_at')) {
                $table->dropColumn('updated_at');
            }
        });
    }
};
