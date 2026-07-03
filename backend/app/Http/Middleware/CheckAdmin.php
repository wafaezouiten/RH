<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth; // <--- ADD THIS LINE

class CheckAdmin
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // 1. Check if the user is logged
        if (Auth::check()) {
            
            // 2. Get data
            $user = Auth::user();

            // 3. Check if they have the 'Admin' role
            if ($user->role && $user->role->name === 'Admin') {
                return $next($request); 
            }
        }

        // 4. If they fail any check, send them away
        return redirect('/')->with('error', 'Only Admins can enter here.');
    }
}