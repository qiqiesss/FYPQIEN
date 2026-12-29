<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    protected $table = 'appointments';
    protected $primaryKey = 'appointment_id';
    public $timestamps = true;
    const CREATED_AT = 'created_at';
    const UPDATED_AT = 'updated_at';

    protected $fillable = [
        'patient_id',
        'dentist_id',
        'treatment_id',
        'appointment_date',
        'start_time',
        'end_time',
        'status',
        'notes',
        'consultation_start_time',
        'actual_end_time',
        'timing_status',
        'timing_diff_minutes',
        'created_by'
    ];

    protected $casts = [
        'appointment_date' => 'date:Y-m-d',
        'consultation_start_time' => 'datetime',
        'actual_end_time' => 'datetime',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class, 'patient_id', 'patient_id');
    }

    public function dentist()
    {
        return $this->belongsTo(Dentist::class, 'dentist_id', 'dentist_id');
    }

    public function treatment()
    {
        return $this->belongsTo(Treatment::class, 'treatment_id', 'treatment_id');
    }

    public function reminder()
    {
        return $this->hasOne(Reminder::class, 'appointment_id', 'appointment_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by', 'user_id');
    }
}

