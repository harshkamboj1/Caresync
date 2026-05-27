<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

class Doctor extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'specialization', 'experience_years', 'phone', 'consultation_fee', 'bio', 'qualification', 'profile_photo'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
