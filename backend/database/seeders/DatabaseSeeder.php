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

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Truncate all collections to ensure a perfectly clean demo database
        echo "Resetting database collections for demo...\n";
        User::truncate();
        Doctor::truncate();
        Patient::truncate();
        Appointment::truncate();
        Prescription::truncate();
        Bill::truncate();
        LabReport::truncate();
        Review::truncate();

        $password = Hash::make('password123');

        // 2. Seed System Admin
        echo "Seeding System Admin...\n";
        User::create([
            'name' => 'System Admin',
            'email' => 'admin@caresync.com',
            'password' => $password,
            'role' => 'admin'
        ]);

        // 3. Seed Doctors
        echo "Seeding Doctors...\n";
        
        $doc1User = User::create([
            'name' => 'Dr. Sarah Jenkins',
            'email' => 'dr.jenkins@caresync.com',
            'password' => $password,
            'role' => 'doctor'
        ]);
        Doctor::create([
            'user_id' => $doc1User->id,
            'specialization' => 'Cardiologist',
            'experience_years' => 12,
            'phone' => '555-0101',
            'consultation_fee' => 150.00,
            'qualification' => 'MBBS, MD in Cardiology',
            'bio' => 'Experienced cardiologist specializing in heart failure, coronary artery disease, and advanced non-invasive echocardiography.'
        ]);

        $doc2User = User::create([
            'name' => 'Dr. Michael Chen',
            'email' => 'dr.chen@caresync.com',
            'password' => $password,
            'role' => 'doctor'
        ]);
        Doctor::create([
            'user_id' => $doc2User->id,
            'specialization' => 'Dermatologist',
            'experience_years' => 8,
            'phone' => '555-0102',
            'consultation_fee' => 120.00,
            'qualification' => 'MBBS, MD in Dermatology',
            'bio' => 'Board-certified dermatologist focusing on clinical skin cancer screenings, acute acne treatments, and cosmetic laser procedures.'
        ]);

        $doc3User = User::create([
            'name' => 'Dr. Emily Thorne',
            'email' => 'dr.thorne@caresync.com',
            'password' => $password,
            'role' => 'doctor'
        ]);
        Doctor::create([
            'user_id' => $doc3User->id,
            'specialization' => 'Neurologist',
            'experience_years' => 15,
            'phone' => '555-0103',
            'consultation_fee' => 200.00,
            'qualification' => 'MBBS, MD in Neurology, PhD',
            'bio' => 'Nationally recognized neurologist specializing in treating chronic migraines, epilepsy, neuromuscular disorders, and multiple sclerosis.'
        ]);

        $doc4User = User::create([
            'name' => 'Dr. Falguni',
            'email' => 'falguni@caresync.com',
            'password' => $password,
            'role' => 'doctor'
        ]);
        Doctor::create([
            'user_id' => $doc4User->id,
            'specialization' => 'General Physician',
            'experience_years' => 10,
            'phone' => '555-9999',
            'consultation_fee' => 100.00,
            'qualification' => 'MBBS, MD in Internal Medicine',
            'bio' => 'Compassionate Internal Medicine specialist with over 10 years of experience providing comprehensive family practice and primary care.'
        ]);

        // 4. Seed Patients
        echo "Seeding Patients...\n";

        $pat1User = User::create([
            'name' => 'John Doe',
            'email' => 'john.doe@example.com',
            'password' => $password,
            'role' => 'patient'
        ]);
        $pat1 = Patient::create([
            'user_id' => $pat1User->id,
            'date_of_birth' => '1985-05-15',
            'gender' => 'Male',
            'phone' => '555-0201',
            'address' => '123 Maple Street, New York, NY 10001',
            'blood_group' => 'O+',
            'emergency_contact' => 'Jane Doe (555-0202)'
        ]);

        $pat2User = User::create([
            'name' => 'Alice Smith',
            'email' => 'alice.smith@example.com',
            'password' => $password,
            'role' => 'patient'
        ]);
        $pat2 = Patient::create([
            'user_id' => $pat2User->id,
            'date_of_birth' => '1992-11-20',
            'gender' => 'Female',
            'phone' => '555-0203',
            'address' => '456 Oak Avenue, Chicago, IL 60605',
            'blood_group' => 'A-',
            'emergency_contact' => 'Bob Smith (555-0204)'
        ]);

        $pat3User = User::create([
            'name' => 'Robert Johnson',
            'email' => 'robert.j@example.com',
            'password' => $password,
            'role' => 'patient'
        ]);
        $pat3 = Patient::create([
            'user_id' => $pat3User->id,
            'date_of_birth' => '1978-02-10',
            'gender' => 'Male',
            'phone' => '555-0205',
            'address' => '789 Pine Road, Los Angeles, CA 90024',
            'blood_group' => 'B+',
            'emergency_contact' => 'Mary Johnson (555-0206)'
        ]);

        $pat4User = User::create([
            'name' => 'Shikhar',
            'email' => 'shikhar@gmail.com',
            'password' => $password,
            'role' => 'patient'
        ]);
        $pat4 = Patient::create([
            'user_id' => $pat4User->id,
            'date_of_birth' => '1995-08-25',
            'gender' => 'Male',
            'phone' => '555-0301',
            'address' => '101 Lotus Boulevard, Noida, UP 201301',
            'blood_group' => 'O+',
            'emergency_contact' => 'Karan Sharma (555-0303)'
        ]);

        $pat5User = User::create([
            'name' => 'Test Patient',
            'email' => 'testpatient@example.com',
            'password' => $password,
            'role' => 'patient'
        ]);
        $pat5 = Patient::create([
            'user_id' => $pat5User->id,
            'date_of_birth' => '1990-04-12',
            'gender' => 'Female',
            'phone' => '555-0302',
            'address' => '505 Green Gardens, Sector 62, Noida, UP 201309',
            'blood_group' => 'AB+',
            'emergency_contact' => 'Preeti Verma (555-0304)'
        ]);

        // 5. Seed Appointments
        echo "Seeding Appointments...\n";

        // Historical Approved/Completed Appointments (With Prescriptions and Bills)
        $app1 = Appointment::create([
            'patient_id' => $pat1User->id,
            'doctor_id' => $doc1User->id,
            'appointment_date' => Carbon::now()->subDays(6)->format('Y-m-d 10:30:00'),
            'status' => 'approved',
            'reason' => 'Routine heart health checkup and lipid profile review.'
        ]);

        $app2 = Appointment::create([
            'patient_id' => $pat2User->id,
            'doctor_id' => $doc2User->id,
            'appointment_date' => Carbon::now()->subDays(4)->format('Y-m-d 14:15:00'),
            'status' => 'approved',
            'reason' => 'Acute contact dermatitis skin rash consultation.'
        ]);

        $app3 = Appointment::create([
            'patient_id' => $pat3User->id,
            'doctor_id' => $doc3User->id,
            'appointment_date' => Carbon::now()->subDays(3)->format('Y-m-d 11:00:00'),
            'status' => 'approved',
            'reason' => 'Severe neurological migraine follow-up consultation.'
        ]);

        // Live Pending Appointments (For Doctor interactive modal action during demo!)
        $app4 = Appointment::create([
            'patient_id' => $pat4User->id,
            'doctor_id' => $doc4User->id,
            'appointment_date' => Carbon::now()->addDay()->format('Y-m-d 09:30:00'),
            'status' => 'pending',
            'reason' => 'Persistent seasonal viral fever, chest congestion, and body aches.'
        ]);

        $app5 = Appointment::create([
            'patient_id' => $pat5User->id,
            'doctor_id' => $doc2User->id,
            'appointment_date' => Carbon::now()->addDays(3)->format('Y-m-d 15:30:00'),
            'status' => 'pending',
            'reason' => 'Review of allergic skin reactions and routine screening.'
        ]);

        // Cancelled Appointment
        Appointment::create([
            'patient_id' => $pat4User->id,
            'doctor_id' => $doc1User->id,
            'appointment_date' => Carbon::now()->subDay()->format('Y-m-d 16:00:00'),
            'status' => 'cancelled',
            'reason' => 'Rescheduled due to patient personal emergency.'
        ]);

        // 6. Seed Prescriptions
        echo "Seeding Prescriptions...\n";

        Prescription::create([
            'appointment_id' => $app1->id,
            'patient_id' => $pat1User->id,
            'doctor_id' => $doc1User->id,
            'diagnosis' => 'Mild Essential Hypertension',
            'medicine_details' => 'Amlodipine 5mg (Tab), Atorvastatin 20mg (Tab)',
            'dosage' => 'Amlodipine: 1 tab once daily in morning. Atorvastatin: 1 tab once daily at bedtime.',
            'instructions' => 'Monitor blood pressure twice daily. Avoid high-sodium diet. Follow up in 30 days.'
        ]);

        Prescription::create([
            'appointment_id' => $app2->id,
            'patient_id' => $pat2User->id,
            'doctor_id' => $doc2User->id,
            'diagnosis' => 'Acute Contact Dermatitis',
            'medicine_details' => 'Hydrocortisone Cream 1%, Cetirizine 10mg (Tab)',
            'dosage' => 'Cream: Apply a thin layer to rash twice daily. Cetirizine: 1 tab once daily at night.',
            'instructions' => 'Avoid harsh chemical soaps. Keep skin well hydrated. Do not scratch affected area.'
        ]);

        Prescription::create([
            'appointment_id' => $app3->id,
            'patient_id' => $pat3User->id,
            'doctor_id' => $doc3User->id,
            'diagnosis' => 'Chronic Migraine Headaches',
            'medicine_details' => 'Sumatriptan 50mg (Tab), Magnesium Oxide 400mg (Tab)',
            'dosage' => 'Sumatriptan: 1 tab immediately at migraine onset. Magnesium: 1 tab daily with dinner.',
            'instructions' => 'Limit screen exposure. Rest in dark quiet room during migraine. Limit caffeine.'
        ]);

        // 7. Seed Bills
        echo "Seeding Bills...\n";

        Bill::create([
            'patient_id' => $pat1User->id,
            'appointment_id' => $app1->id,
            'amount' => 150.00,
            'status' => 'unpaid',
            'description' => 'Cardiology Consultation Fee - Dr. Sarah Jenkins'
        ]);

        Bill::create([
            'patient_id' => $pat2User->id,
            'appointment_id' => $app2->id,
            'amount' => 120.00,
            'status' => 'paid',
            'description' => 'Dermatology Consultation Fee - Dr. Michael Chen'
        ]);

        Bill::create([
            'patient_id' => $pat3User->id,
            'appointment_id' => $app3->id,
            'amount' => 200.00,
            'status' => 'unpaid',
            'description' => 'Neurology Consultation Fee - Dr. Emily Thorne'
        ]);

        // 8. Seed Lab Reports
        echo "Seeding Lab Reports...\n";

        LabReport::create([
            'patient_id' => $pat1User->id,
            'doctor_id' => $doc1User->id,
            'test_name' => 'Lipid Profile Panel',
            'result' => 'Cholesterol slightly elevated. Total Cholesterol: 210 mg/dL (High), LDL: 132 mg/dL (High), HDL: 46 mg/dL (Normal), Triglycerides: 165 mg/dL (Borderline).',
            'date_conducted' => Carbon::now()->subDays(10)->format('Y-m-d H:i:s')
        ]);

        LabReport::create([
            'patient_id' => $pat3User->id,
            'doctor_id' => $doc3User->id,
            'test_name' => 'MRI Brain Scan',
            'result' => 'Brain structures normal. No acute infarction, hemorrhage or mass effect. Mild thickening in sinus cavities noted.',
            'date_conducted' => Carbon::now()->subDays(8)->format('Y-m-d H:i:s')
        ]);

        // 9. Seed Reviews
        echo "Seeding Reviews...\n";

        Review::create([
            'doctor_id' => $doc1User->id,
            'patient_id' => $pat1User->id,
            'rating' => 5,
            'comment' => 'Dr. Jenkins was exceptionally knowledgeable, attentive, and answered all my questions regarding cardiovascular health. Highly recommended!',
            'is_anonymous' => false
        ]);

        Review::create([
            'doctor_id' => $doc2User->id,
            'patient_id' => $pat2User->id,
            'rating' => 4,
            'comment' => 'A very clean and professional clinic. The hydrocortisone cream Dr. Chen prescribed cleared up my contact dermatitis within three days.',
            'is_anonymous' => true
        ]);

        Review::create([
            'doctor_id' => $doc3User->id,
            'patient_id' => $pat3User->id,
            'rating' => 5,
            'comment' => 'A wonderful neurological specialist. The Sumatriptan plan she drafted has dramatically reduced my chronic migraine severity.',
            'is_anonymous' => false
        ]);

        echo "\nSuccessfully seeded pristine clinical demo database for MedConnect!\n";
    }
}
