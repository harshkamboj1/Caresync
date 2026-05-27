<?php
namespace App\Http\Controllers;
use App\Models\Appointment;
use App\Models\Notification;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'patient') {
            return Appointment::with(['doctor', 'prescription'])->where('patient_id', (string) $user->id)->get();
        } elseif ($user->role === 'doctor') {
            return Appointment::with(['patient', 'prescription'])->where('doctor_id', (string) $user->id)->get();
        }
        // admin or nurse see all
        return Appointment::with(['patient', 'doctor', 'prescription'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'doctor_id' => 'required|exists:users,id',
            'appointment_date' => 'required|date|after:now',
            'reason' => 'nullable|string'
        ]);

        $conflict = Appointment::where('doctor_id', $request->doctor_id)
            ->where('appointment_date', $request->appointment_date)
            ->whereIn('status', ['pending', 'approved'])
            ->exists();
        
        if ($conflict) {
            return response()->json(['message' => 'The doctor is already booked at this time.'], 422);
        }

        $appointment = Appointment::create([
            'patient_id' => $request->user()->id,
            'doctor_id' => $request->doctor_id,
            'appointment_date' => $request->appointment_date,
            'reason' => $request->reason,
            'status' => 'pending'
        ]);

        Notification::create([
            'user_id' => $request->doctor_id,
            'type' => 'appointment_booked',
            'message' => 'Patient ' . $request->user()->name . ' requested an appointment for ' . date('M d, Y', strtotime($request->appointment_date)),
            'is_read' => false,
            'related_id' => $appointment->id
        ]);

        return response()->json($appointment, 201);
    }

    public function update(Request $request, Appointment $appointment)
    {
        $request->validate(['status' => 'required|in:pending,approved,cancelled,completed']);
        $appointment->update(['status' => $request->status]);

        if ($request->status === 'approved') {
            Notification::create([
                'user_id' => $appointment->patient_id,
                'type' => 'appointment_approved',
                'message' => 'Dr. ' . $request->user()->name . ' approved your appointment for ' . date('M d, Y', strtotime($appointment->appointment_date)),
                'is_read' => false,
                'related_id' => $appointment->id
            ]);
        }

        return response()->json($appointment);
    }
}
