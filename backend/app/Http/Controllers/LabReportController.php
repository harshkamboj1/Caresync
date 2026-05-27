<?php
namespace App\Http\Controllers;
use App\Models\LabReport;
use App\Models\Notification;
use Illuminate\Http\Request;

class LabReportController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'patient') {
            return LabReport::with(['doctor'])->where('patient_id', (string) $user->id)->get();
        } elseif ($user->role === 'doctor') {
            return LabReport::with(['patient'])->where('doctor_id', (string) $user->id)->get();
        }
        return LabReport::with(['patient', 'doctor'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'patient_id' => 'required|exists:users,id',
            'test_name' => 'required|string',
            'result' => 'nullable|string',
            'report_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120', // 5MB max
        ]);

        $filePath = null;
        $fileType = null;

        if ($request->hasFile('report_file')) {
            $file = $request->file('report_file');
            $filePath = $file->store('lab_reports', 'public');
            $fileType = $file->getClientMimeType();
        }

        $doctorId = null;
        if ($request->user()->role === 'doctor') {
            $doctorId = $request->user()->id;
        } elseif ($request->has('doctor_id') && !empty($request->doctor_id)) {
            $doctorId = $request->doctor_id;
        }

        $report = LabReport::create([
            'patient_id' => $request->patient_id,
            'doctor_id' => $doctorId,
            'test_name' => $request->test_name,
            'result' => $request->result,
            'date_conducted' => now(),
            'file_path' => $filePath,
            'file_type' => $fileType,
        ]);
        
        if ($doctorId && $request->user()->role === 'patient') {
            Notification::create([
                'user_id' => $doctorId,
                'type' => 'lab_report_uploaded',
                'message' => 'Patient ' . $request->user()->name . ' uploaded a new lab report.',
                'is_read' => false,
                'related_id' => $report->id
            ]);
        }

        return response()->json($report, 201);
    }
}
