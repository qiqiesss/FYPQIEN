<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reminder extends Model
{
    protected $table = 'reminders';
    protected $primaryKey = 'reminder_id';
    public $timestamps = false;

    protected $fillable = [
        'appointment_id',
        'patient_id',
        'message',
        'status',
        'sent_at',
        'lang',
        'is_customized'
    ];

    protected $casts = [
        'sent_at' => 'datetime',
        'is_customized' => 'boolean',
    ];

    public function appointment()
    {
        return $this->belongsTo(Appointment::class, 'appointment_id', 'appointment_id');
    }

    public function patient()
    {
        return $this->belongsTo(Patient::class, 'patient_id', 'patient_id');
    }
}

