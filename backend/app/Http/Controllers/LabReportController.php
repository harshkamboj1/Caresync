<?php
namespace App\Http\Controllers;
use App\Models\LabReport;
use Illuminate\Http\Request;

class LabReportController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'patient') {
            return LabReport::with(['doctor'])->where('patient_id', $user->id)->get();
        } elseif ($user->role === 'doctor') {
            return LabReport::with(['patient'])->where('doctor_id', $user->id)->get();
        }
        return LabReport::with(['patient', 'doctor'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'patient_id' => 'required|exists:users,id',
            'test_name' => 'required|string',
            'result' => 'nullable|string',
        ]);

        $report = LabReport::create([
            'patient_id' => $request->patient_id,
            'doctor_id' => $request->user()->role === 'doctor' ? $request->user()->id : null,
            'test_name' => $request->test_name,
            'result' => $request->result,
            'date_conducted' => now(),
        ]);
        return response()->json($report, 201);
    }
}
