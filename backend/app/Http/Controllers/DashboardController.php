<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Patient;
use App\Models\Doctor;
use App\Models\Appointment;
use App\Models\Bill;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $stats = [];

        if ($user->role === 'patient') {
            $stats['appointments'] = Appointment::where('patient_id', (string) $user->id)->count();
            $stats['unpaid_bills'] = Bill::where('patient_id', (string) $user->id)->where('status', 'unpaid')->count();
        } elseif ($user->role === 'doctor') {
            $stats['appointments'] = Appointment::where('doctor_id', (string) $user->id)->count();
            $stats['patients'] = Patient::count(); 
        } else {
            $stats['total_patients'] = Patient::count();
            $stats['total_doctors'] = Doctor::count();
            $stats['total_appointments'] = Appointment::count();
            $stats['pending_appointments'] = Appointment::where('status', 'pending')->count();
        }

        return response()->json($stats);
    }
}
