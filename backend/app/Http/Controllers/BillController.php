<?php
namespace App\Http\Controllers;
use App\Models\Bill;
use Illuminate\Http\Request;

class BillController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'patient') {
            return Bill::with(['appointment', 'patient'])->where('patient_id', (string) $user->id)->get();
        } elseif ($user->role === 'doctor') {
            return Bill::with(['appointment', 'patient'])
                ->whereHas('appointment', function ($query) use ($user) {
                    $query->where('doctor_id', (string) $user->id);
                })
                ->get();
        }
        return Bill::with(['appointment', 'patient'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'patient_id' => 'required|exists:users,id',
            'amount' => 'required|numeric',
            'description' => 'required|string',
            'status' => 'nullable|in:unpaid,paid'
        ]);

        $bill = Bill::create($request->all());
        return response()->json($bill, 201);
    }

    public function update(Request $request, Bill $bill)
    {
        $request->validate(['status' => 'required|in:unpaid,paid']);
        $bill->update(['status' => $request->status]);
        return response()->json($bill);
    }
}
