<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class OptionalAuth
{
    public function handle(Request $request, Closure $next)
    {
        // Use the token guard for this request. If a valid Bearer token is sent, 
        // $request->user() returns that user; if not, it returns null (no error). 
        Auth::shouldUse('sanctum');
        return $next($request);
    }
}
