<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $notifications = Notification::where('user_id', (string) $request->user()->id)
                            ->orderBy('created_at', 'desc')
                            ->take(50)
                            ->get();
        return response()->json($notifications);
    }

    public function markAsRead(Request $request, Notification $notification)
    {
        if ($notification->user_id !== (string) $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $notification->update(['is_read' => true]);
        return response()->json($notification);
    }

    public function markAllAsRead(Request $request)
    {
        Notification::where('user_id', (string) $request->user()->id)
                    ->where('is_read', false)
                    ->update(['is_read' => true]);
                    
        return response()->json(['message' => 'All notifications marked as read']);
    }
}
