<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Dentist extends Model
{
    protected $table = 'dentists';
    protected $primaryKey = 'dentist_id';
    public $timestamps = false;

    protected $fillable = [
        'full_name',
        'specialisation',
        'age',
        'experience',
        'join_date',
        'room',
        'phone',
        'email',
        'license_number',
        'photo_path',
        'apc_expiry_date',
        'apc_start_date',
        'apc_status'
    ];

    protected $casts = [
        'apc_expiry_date' => 'date:Y-m-d',
        'apc_start_date' => 'date:Y-m-d',
        'join_date' => 'date:Y-m-d',
    ];

    public static function computeApcStatus($expiryDate): string
    {
        if (empty($expiryDate)) {
            return 'valid';
        }
        try {
            $expiry = \Illuminate\Support\Carbon::parse($expiryDate)->startOfDay();
            $today = \Illuminate\Support\Carbon::today();
            $diff = $today->diffInDays($expiry, false);
            if ($diff < 0) {
                return 'expired';
            }
            if ($diff <= 30) {
                return 'expiring';
            }
            return 'valid';
        } catch (\Throwable $e) {
            return 'valid';
        }
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'dentist_id', 'dentist_id');
    }

    public function leaves()
    {
        return $this->hasMany(DentistLeave::class, 'dentist_id', 'dentist_id');
    }

    public function user()
    {
        return $this->hasOne(User::class, 'dentist_id', 'dentist_id');
    }
}

