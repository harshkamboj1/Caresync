<?php
namespace App\Http\Controllers;
use App\Models\Prescription;
use App\Models\Notification;
use Illuminate\Http\Request;

class PrescriptionController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'patient') {
            return Prescription::with(['doctor'])->where('patient_id', (string) $user->id)->get();
        } elseif ($user->role === 'doctor') {
            return Prescription::with(['patient'])->where('doctor_id', (string) $user->id)->get();
        }
        return Prescription::with(['patient', 'doctor'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'appointment_id' => 'required|exists:appointments,id',
            'patient_id' => 'required|exists:users,id',
            'medicine_details' => 'required|string',
            'dosage' => 'required|string',
            'instructions' => 'nullable|string',
            'diagnosis' => 'nullable|string'
        ]);

        $prescription = Prescription::create([
            'appointment_id' => $request->appointment_id,
            'doctor_id' => $request->user()->id,
            'patient_id' => $request->patient_id,
            'medicine_details' => $request->medicine_details,
            'dosage' => $request->dosage,
            'instructions' => $request->instructions,
            'diagnosis' => $request->diagnosis,
        ]);

        Notification::create([
            'user_id' => $request->patient_id,
            'type' => 'prescription_added',
            'message' => 'Dr. ' . $request->user()->name . ' uploaded a new prescription for you.',
            'is_read' => false,
            'related_id' => $prescription->id
        ]);

        return response()->json($prescription, 201);
    }
}
