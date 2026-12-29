<?php

namespace App\Http\Controllers;

use App\Models\Reminder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class ReminderController extends Controller
{
    public function index(Request $request)
    {
        $query = Reminder::with(['appointment.dentist', 'appointment.treatment', 'patient'])
            ->whereHas('appointment', function ($q) {
                $q->whereNotIn('status', ['Canceled', 'Completed', 'No-Show']);
            });

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->orderBy('created_at', 'desc')->get());
    }

    public function markSent(Request $request, $id)
    {
        $cleanId = is_numeric($id) ? intval($id) : intval(preg_replace('/[^0-9]/', '', $id));
        $reminder = Reminder::find($cleanId)
            ?? Reminder::where('appointment_id', $cleanId)->first();

        if (!$reminder) {
            return response()->json(['error' => 'Reminder not found'], 404);
        }

        $reminder->status = 'Sent';
        $reminder->sent_at = Carbon::now();
        $reminder->save();

        return response()->json([
            'success' => true,
            'message' => 'Reminder marked as sent via WhatsApp in MySQL',
            'reminder' => $reminder
        ]);
    }

    public function updateMessage(Request $request, $id)
    {
        $cleanId = is_numeric($id) ? intval($id) : intval(preg_replace('/[^0-9]/', '', $id));
        $reminder = Reminder::find($cleanId)
            ?? Reminder::where('appointment_id', $cleanId)->first();

        if (!$reminder) {
            return response()->json(['error' => 'Reminder not found'], 404);
        }

        $validated = $request->validate([
            'message' => 'required|string',
            'lang' => 'nullable|in:bm,en',
            'is_customized' => 'nullable|boolean',
        ]);

        $reminder->message = $validated['message'];
        $reminder->is_customized = array_key_exists('is_customized', $validated)
            ? (bool) $validated['is_customized']
            : true;
        if (!empty($validated['lang'])) {
            $reminder->lang = $validated['lang'];
        }
        $reminder->save();

        return response()->json([
            'success' => true,
            'message' => 'Reminder message updated in MySQL',
            'reminder' => $reminder
        ]);
    }
}
