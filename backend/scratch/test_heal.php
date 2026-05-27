<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Patient;
use App\Models\User;

// Call the index action indirectly or run the healing logic
echo "Before Healing: " . Patient::count() . " patients in database.\n";

$patientUsers = User::where('role', 'patient')->get();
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

echo "After Healing: " . Patient::count() . " patients in database.\n";

$patients = Patient::with('user')->get();
foreach ($patients as $p) {
    echo "Patient ID: " . $p->id . "\n";
    echo "  User ID: " . $p->user_id . "\n";
    echo "  Phone: " . $p->phone . "\n";
    echo "  Blood Group: " . $p->blood_group . "\n";
    echo "  Relation Name: " . ($p->user ? $p->user->name : "NULL") . "\n";
}
