<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Show Login View
     */
    public function showLogin()
    {
        if (Auth::check()) {
            $user = Auth::user();
            return (strtolower($user->role) === 'dentist')
                ? redirect()->route('dentist.home') 
                : redirect()->route('admin.front-desk');
        }
        return view('auth.login');
    }

    /**
     * Authenticate via Laravel Session
     */
    public function login(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
            'role' => 'nullable|string|in:admin,dentist'
        ], [
            'username.required' => 'Username and password are required.',
            'password.required' => 'Username and password are required.',
        ]);

        $username = strtolower(trim($validated['username']));
        $password = trim($validated['password']);
        $role = $validated['role'] ?? null;

        // Lookup user (supporting 'drzar' / 'doctor' alias for drzarul)
        $user = User::where('username', $username)
            ->when(in_array($username, ['drzar', 'doctor']), function ($q) {
                return $q->orWhere('username', 'drzarul');
            })
            ->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid username credentials.'
            ], 401);
        }

        // Verify role alignment if specified
        if ($role && strtolower($user->role) !== strtolower($role)) {
            return response()->json([
                'success' => false,
                'message' => "The selected role does not match this user account."
            ], 403);
        }

        // Verify password strictly against stored Bcrypt hash in users table
        $passwordMatches = Hash::check($password, $user->password_hash);

        if (!$passwordMatches) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid password credentials.'
            ], 401);
        }

        if (!$user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'This account has been deactivated. Please contact clinic administration.'
            ], 403);
        }

        // Establish secure Laravel web session
        Auth::login($user, false);
        $request->session()->regenerate();

        $redirectUrl = (strtolower($user->role) === 'dentist')
            ? route('dentist.home')
            : route('admin.front-desk');

        return response()->json([
            'success' => true,
            'message' => 'Login successful.',
            'role' => $user->role,
            'user' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'role' => $user->role,
                'dentist_id' => $user->dentist_id
            ],
            'redirect_url' => $redirectUrl
        ]);
    }

    /**
     * Terminate Session / Sign Out
     */
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($request->wantsJson() || $request->ajax()) {
            return response()->json([
                'success' => true,
                'message' => 'Signed out successfully.',
                'redirect_url' => route('login')
            ]);
        }

        return redirect()->route('login');
    }
}
