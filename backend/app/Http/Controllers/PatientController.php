<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    public function index()
    {
        // On-the-fly database healing: ensure every User with role 'patient' has an associated Patient profile
        $patientUsers = \App\Models\User::where('role', 'patient')->get();
        foreach ($patientUsers as $u) {
            Patient::firstOrCreate(
                ['user_id' => $u->id],
                [
                    'phone' => 'N/A',
                    'blood_group' => 'Unspecified',
                    'address' => '',
                    'date_of_birth' => null
                ]
            );
        }

        return Patient::with('user')->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id|unique:patients,user_id',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|string',
            'phone' => 'nullable|string',
            'address' => 'nullable|string',
            'blood_group' => 'nullable|string',
            'emergency_contact' => 'nullable|string'
        ]);

        $patient = Patient::create($request->all());
        return response()->json($patient->load('user'), 201);
    }

    public function show(Patient $patient)
    {
        return $patient->load('user');
    }

    public function update(Request $request, Patient $patient)
    {
        $patient->update($request->all());
        return response()->json($patient->load('user'));
    }

    public function destroy(Patient $patient)
    {
        $patient->delete();
        return response()->json(['message' => 'Patient deleted successfully']);
    }

    public function history(Patient $patient)
    {
        $patient->load('user');

        $appointments = \App\Models\Appointment::with('doctor')
            ->where('patient_id', $patient->user_id)
            ->orderBy('appointment_date', 'desc')
            ->get();

        $prescriptions = \App\Models\Prescription::with(['doctor', 'appointment'])
            ->where('patient_id', $patient->user_id)
            ->get();

        $labReports = \App\Models\LabReport::with('doctor')
            ->where('patient_id', $patient->user_id)
            ->get();

        return response()->json([
            'patient' => $patient,
            'appointments' => $appointments,
            'prescriptions' => $prescriptions,
            'lab_reports' => $labReports
        ]);
    }
}
