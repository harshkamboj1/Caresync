<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'nullable|string|in:admin,doctor,nurse,patient',
            'specialization' => 'nullable|required_if:role,doctor|string',
            'experience_years' => 'nullable|integer',
            'bio' => 'nullable|string',
            'qualification' => 'nullable|string',
            'phone' => 'nullable|required_if:role,patient|string',
            'blood_group' => 'nullable|required_if:role,patient|string|in:A+,A-,B+,B-,AB+,AB-,O+,O-'
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role ?? 'patient'
        ]);

        if ($user->role === 'doctor') {
            \App\Models\Doctor::create([
                'user_id' => $user->id,
                'specialization' => $request->specialization,
                'experience_years' => $request->experience_years ?? 0,
                'bio' => $request->bio,
                'qualification' => $request->qualification
            ]);
        } elseif ($user->role === 'patient') {
            \App\Models\Patient::create([
                'user_id' => $user->id,
                'phone' => $request->phone,
                'blood_group' => $request->blood_group,
                'address' => '',
                'date_of_birth' => null
            ]);
        }

        $user->load(['doctor', 'patient']);
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $user->load(['doctor', 'patient']);
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ]);
    }
    
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $rules = [
            'name' => 'required|string|max:255',
            'profile_photo' => 'nullable|file|image|max:5120', // max 5MB
        ];

        if ($user->role === 'doctor') {
            $rules = array_merge($rules, [
                'specialization' => 'nullable|string',
                'experience_years' => 'nullable|integer',
                'bio' => 'nullable|string',
                'qualification' => 'nullable|string',
            ]);
        } elseif ($user->role === 'patient') {
            $rules = array_merge($rules, [
                'phone' => 'nullable|string',
                'blood_group' => 'nullable|string',
                'address' => 'nullable|string',
                'date_of_birth' => 'nullable|date',
            ]);
        }

        $request->validate($rules);

        $user->name = $request->name;

        if ($request->hasFile('profile_photo')) {
            $file = $request->file('profile_photo');
            $path = $file->store('profile_photos', 'public');
            $user->profile_photo = asset('storage/' . $path);
        }

        $user->save();

        if ($user->role === 'doctor') {
            $doctor = \App\Models\Doctor::firstOrCreate(['user_id' => $user->id]);
            $doctor->update([
                'specialization' => $request->specialization,
                'experience_years' => $request->experience_years ? (int)$request->experience_years : 0,
                'bio' => $request->bio,
                'qualification' => $request->qualification,
                'profile_photo' => $user->profile_photo
            ]);
        } elseif ($user->role === 'patient') {
            $patient = \App\Models\Patient::firstOrCreate(['user_id' => $user->id]);
            $patient->update([
                'phone' => $request->phone,
                'blood_group' => $request->blood_group,
                'address' => $request->address,
                'date_of_birth' => $request->date_of_birth,
                'profile_photo' => $user->profile_photo
            ]);
        }

        $user->load(['doctor', 'patient']);

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => $user
        ]);
    }
}
