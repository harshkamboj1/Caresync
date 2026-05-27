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

class FalguniSeeder extends Seeder
{
    public function run(): void
    {
        // Find or create Dr. Falguni
        $falguniUser = User::where('name', 'like', '%falguni%')->where('role', 'doctor')->first();

        if (!$falguniUser) {
            $falguniUser = User::create([
                'name' => 'Dr. Falguni',
                'email' => 'falguni@caresync.com',
                'password' => Hash::make('password123'),
                'role' => 'doctor'
            ]);
        }

        // Doctor profile
        $doctorProfile = Doctor::firstOrCreate(
            ['user_id' => $falguniUser->id],
            [
                'specialization' => 'General Physician',
                'experience_years' => 12,
                'phone' => '555-9999',
                'consultation_fee' => 150.00,
                'bio' => 'Dedicated General Physician with over 12 years of experience. Specializing in family medicine and preventive care.'
            ]
        );

        // Ensure we have at least 5 patients to assign to Falguni
        $patientsCount = Patient::count();
        if ($patientsCount < 5) {
            for ($i = 1; $i <= (5 - $patientsCount); $i++) {
                $pUser = User::create([
                    'name' => "Falguni Patient {$i}",
                    'email' => "falgunipatient{$i}@caresync.com",
                    'password' => Hash::make('password123'),
                    'role' => 'patient'
                ]);
                Patient::create([
                    'user_id' => $pUser->id,
                    'phone' => '555-000' . $i,
                    'blood_group' => 'O+',
                    'address' => "123 Patient St, Apt {$i}",
                    'date_of_birth' => Carbon::now()->subYears(20 + $i)->format('Y-m-d')
                ]);
            }
        }

        $patients = Patient::with('user')->take(5)->get();

        foreach ($patients as $index => $patient) {
            // Create past and future appointments
            $isPast = $index % 2 === 0;
            $appointmentDate = $isPast ? Carbon::now()->subDays(10 + $index) : Carbon::now()->addDays($index + 1);
            $status = $isPast ? 'approved' : 'pending';
            
            $app = Appointment::create([
                'patient_id' => $patient->user_id,
                'doctor_id' => $falguniUser->id,
                'appointment_date' => $appointmentDate->format('Y-m-d H:i:s'),
                'status' => $status,
                'reason' => 'Routine checkup and consultation'
            ]);

            if ($status === 'approved') {
                Prescription::create([
                    'appointment_id' => $app->id,
                    'patient_id' => $patient->user_id,
                    'doctor_id' => $falguniUser->id,
                    'medicine_details' => 'Amoxicillin 500mg, Ibuprofen 400mg',
                    'dosage' => '1 tablet twice a day',
                    'instructions' => 'Take with food. Drink plenty of water.',
                    'diagnosis' => 'Mild respiratory infection'
                ]);

                // Create paid bills for past appointments
                Bill::create([
                    'patient_id' => $patient->user_id,
                    'appointment_id' => $app->id,
                    'doctor_id' => $falguniUser->id,
                    'amount' => $doctorProfile->consultation_fee,
                    'status' => 'paid',
                    'description' => 'Consultation Fee - Dr. Falguni',
                    'paid_at' => $appointmentDate->copy()->addHours(1)->format('Y-m-d H:i:s')
                ]);

                // Create a Lab Report for the patient
                LabReport::create([
                    'patient_id' => $patient->user_id,
                    'doctor_id' => $falguniUser->id,
                    'test_name' => 'Complete Blood Count (CBC)',
                    'result' => 'WBC: 7500 cells/mcL, RBC: 4.8 million cells/mcL, Hemoglobin: 14.2 g/dL. All parameters within normal limits.',
                    'date_conducted' => $appointmentDate->copy()->addDays(1)->format('Y-m-d')
                ]);
                
                // Add reviews (alternate anonymous)
                $isAnonymous = $index % 2 !== 0;
                Review::create([
                    'doctor_id' => $falguniUser->id,
                    'patient_id' => $patient->user_id,
                    'rating' => rand(4, 5),
                    'comment' => $isAnonymous ? 'Great doctor, very helpful and professional.' : 'Dr. Falguni is amazing. Highly recommended!',
                    'is_anonymous' => $isAnonymous
                ]);
            }
        }
        
        echo "Successfully added patients, appointments, prescriptions, paid bills, and anonymous reviews for Doctor Falguni!\n";
    }
}
