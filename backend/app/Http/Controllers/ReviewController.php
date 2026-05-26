<?php
namespace App\Http\Controllers;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $request->validate(['doctor_id' => 'required|exists:users,id']);
        $reviews = Review::with(['patient'])->where('doctor_id', $request->doctor_id)->latest()->get();

        $reviews->transform(function ($review) {
            if ($review->is_anonymous && $review->patient) {
                $review->patient->name = 'Anonymous';
            }
            return $review;
        });

        return response()->json($reviews);
    }

    public function store(Request $request)
    {
        $request->validate([
            'doctor_id' => 'required|exists:users,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string',
            'is_anonymous' => 'nullable|boolean'
        ]);

        $review = Review::create([
            'doctor_id' => $request->doctor_id,
            'patient_id' => $request->user()->id,
            'rating' => $request->rating,
            'comment' => $request->comment,
            'is_anonymous' => $request->is_anonymous ?? false,
        ]);

        return response()->json($review, 201);
    }
}
