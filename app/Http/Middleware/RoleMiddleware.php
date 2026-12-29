<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (!Auth::check()) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'Unauthenticated', 'message' => 'Please sign in to continue.'], 401);
            }
            return redirect()->route('login')->with('error', 'Please sign in to access this page.');
        }

        $user = Auth::user();

        // If specific roles required, check if user has access
        if (!empty($roles) && !in_array(strtolower($user->role), array_map('strtolower', $roles))) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'Forbidden', 'message' => 'Access denied for your role.'], 403);
            }

            return strtolower($user->role) === 'dentist'
                ? redirect()->route('dentist.home')->with('warning', 'Access restricted to Administrator personnel.')
                : redirect()->route('admin.front-desk')->with('warning', 'Access restricted to Dentist personnel.');
        }

        return $next($request);
    }
}

