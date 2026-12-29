<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Treatment extends Model
{
    protected $table = 'treatments';
    protected $primaryKey = 'treatment_id';
    public $timestamps = false;

    protected $fillable = [
        'treatment_name',
        'duration_minutes'
    ];

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'treatment_id', 'treatment_id');
    }
}

