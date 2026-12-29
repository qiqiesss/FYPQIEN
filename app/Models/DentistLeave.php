<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DentistLeave extends Model
{
    protected $table = 'dentist_leave';
    protected $primaryKey = 'leave_id';
    public $timestamps = false;

    protected $fillable = [
        'dentist_id',
        'leave_date',
        'reason',
        'created_by'
    ];

    protected $casts = [
        'leave_date' => 'date:Y-m-d',
    ];

    public function dentist()
    {
        return $this->belongsTo(Dentist::class, 'dentist_id', 'dentist_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by', 'user_id');
    }
}

