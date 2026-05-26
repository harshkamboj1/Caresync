<?php

namespace App\Http\Controllers;

use App\Models\Doctor;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    public function index()
    {
        return Doctor::with('user')->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id|unique:doctors,user_id',
            'specialization' => 'required|string',
            'experience_years' => 'nullable|integer',
            'phone' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric'
        ]);

        $doctor = Doctor::create($request->all());
        return response()->json($doctor->load('user'), 201);
    }

    public function show(Doctor $doctor)
    {
        return $doctor->load('user');
    }

    public function update(Request $request, Doctor $doctor)
    {
        $doctor->update($request->all());
        return response()->json($doctor->load('user'));
    }

    public function destroy(Doctor $doctor)
    {
        $doctor->delete();
        return response()->json(['message' => 'Doctor deleted successfully']);
    }
}
