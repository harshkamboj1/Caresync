<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

class LabReport extends Model
{
    use HasFactory;

    protected $fillable = ['patient_id', 'doctor_id', 'test_name', 'result', 'date_conducted', 'file_path', 'file_type'];

    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function doctor()
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }
}
