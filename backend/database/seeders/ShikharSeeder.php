<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Appointment;
use App\Models\Prescription;
use App\Models\Bill;
use App\Models\LabReport;
use App\Models\Review;
use Carbon\Carbon;

class ShikharSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Patient Shikhar
        $shikharUser = User::where('email', 'shikhar@caresync.com')->first();
        if (!$shikharUser) {
            $shikharUser = User::create([
                'name' => 'Shikhar',
                'email' => 'shikhar@caresync.com',
                'password' => Hash::make('password123'),
                'role' => 'patient'
            ]);
        }

        Patient::firstOrCreate(
            ['user_id' => $shikharUser->id],
            [
                'phone' => '+91 9876543210',
                'blood_group' => 'B+',
                'address' => 'Andheri West, Mumbai, Maharashtra',
                'date_of_birth' => '1995-08-15'
            ]
        );

        // 2. Create multiple Indian Doctors
        $doctorsData = [
            ['name' => 'Dr. Sharma', 'email' => 'sharma@caresync.com', 'spec' => 'Cardiologist', 'fee' => 800.00],
            ['name' => 'Dr. Patel', 'email' => 'patel@caresync.com', 'spec' => 'Dermatologist', 'fee' => 600.00],
            ['name' => 'Dr. Gupta', 'email' => 'gupta@caresync.com', 'spec' => 'Neurologist', 'fee' => 1200.00],
        ];

        $doctors = [];
        foreach ($doctorsData as $d) {
            $u = User::firstOrCreate(
                ['email' => $d['email']],
                [
                    'name' => $d['name'],
                    'password' => Hash::make('password123'),
                    'role' => 'doctor'
                ]
            );
            $doc = Doctor::firstOrCreate(
                ['user_id' => $u->id],
                [
                    'specialization' => $d['spec'],
                    'experience_years' => rand(5, 20),
                    'phone' => '+91 9' . rand(100000000, 999999999),
                    'consultation_fee' => $d['fee'],
                    'bio' => "Experienced {$d['spec']} providing top-notch healthcare."
                ]
            );
            $doctors[] = ['user' => $u, 'profile' => $doc];
        }

        // 3. Seed Appointments, Prescriptions, Bills, and Lab Reports for Shikhar
        
        // Appointment 1: Past, Approved, Paid, with Lab Report
        $doc1 = $doctors[0];
        $app1Date = Carbon::now()->subDays(15);
        $app1 = Appointment::create([
            'patient_id' => $shikharUser->id,
            'doctor_id' => $doc1['user']->id,
            'appointment_date' => $app1Date->format('Y-m-d H:i:s'),
            'status' => 'approved',
            'reason' => 'Chest pain and irregular heartbeat'
        ]);
        Prescription::create([
            'appointment_id' => $app1->id,
            'patient_id' => $shikharUser->id,
            'doctor_id' => $doc1['user']->id,
            'diagnosis' => 'Mild Arrhythmia',
            'medicine_details' => 'Beta-blockers 25mg',
            'dosage' => 'Once daily in the morning',
            'instructions' => 'Avoid caffeine and heavy exercise. Take ECG test.'
        ]);
        Bill::create([
            'patient_id' => $shikharUser->id,
            'appointment_id' => $app1->id,
            'doctor_id' => $doc1['user']->id,
            'amount' => $doc1['profile']->consultation_fee,
            'status' => 'paid',
            'description' => "Consultation Fee - {$doc1['user']->name}",
            'paid_at' => $app1Date->copy()->addHours(2)->format('Y-m-d H:i:s')
        ]);
        LabReport::create([
            'patient_id' => $shikharUser->id,
            'doctor_id' => $doc1['user']->id,
            'test_name' => 'Electrocardiogram (ECG)',
            'result' => 'Sinus rhythm with premature ventricular contractions. No acute ischemia.',
            'date_conducted' => $app1Date->copy()->addDays(1)->format('Y-m-d')
        ]);

        // Appointment 2: Past, Approved, Unpaid
        $doc2 = $doctors[1];
        $app2Date = Carbon::now()->subDays(2);
        $app2 = Appointment::create([
            'patient_id' => $shikharUser->id,
            'doctor_id' => $doc2['user']->id,
            'appointment_date' => $app2Date->format('Y-m-d H:i:s'),
            'status' => 'approved',
            'reason' => 'Severe skin rash'
        ]);
        Prescription::create([
            'appointment_id' => $app2->id,
            'patient_id' => $shikharUser->id,
            'doctor_id' => $doc2['user']->id,
            'diagnosis' => 'Contact Dermatitis',
            'medicine_details' => 'Hydrocortisone Cream 1%, Cetirizine 10mg',
            'dosage' => 'Apply cream twice daily, 1 tablet at night',
            'instructions' => 'Avoid contact with harsh soaps. Keep skin moisturized.'
        ]);
        Bill::create([
            'patient_id' => $shikharUser->id,
            'appointment_id' => $app2->id,
            'doctor_id' => $doc2['user']->id,
            'amount' => $doc2['profile']->consultation_fee,
            'status' => 'unpaid',
            'description' => "Consultation Fee - {$doc2['user']->name}"
        ]);

        // Appointment 3: Future, Pending
        $doc3 = $doctors[2];
        $app3Date = Carbon::now()->addDays(5);
        Appointment::create([
            'patient_id' => $shikharUser->id,
            'doctor_id' => $doc3['user']->id,
            'appointment_date' => $app3Date->format('Y-m-d H:i:s'),
            'status' => 'pending',
            'reason' => 'Frequent migraines'
        ]);
        
        // Add one more Lab Report (independent)
        LabReport::create([
            'patient_id' => $shikharUser->id,
            'doctor_id' => $doc1['user']->id,
            'test_name' => 'Complete Blood Count (CBC)',
            'result' => 'Hemoglobin: 14.5 g/dL, WBC: 6500 cells/mcL. All parameters within normal range.',
            'date_conducted' => Carbon::now()->subDays(10)->format('Y-m-d')
        ]);

        echo "Successfully seeded comprehensive demo data for Patient Shikhar!\n";
    }
}
