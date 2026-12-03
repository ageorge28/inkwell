<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        // Only whitelisted fields; password is hashed by the model cast. 
        $user = User::create($request->safe()->only(['name', 'username', 'email', 'password']));
        return $this->tokenResponse($user, 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();
        if (! $user || ! Hash::check($request->password, $user->password)) {
            // One vague message: never reveal whether the email exists. 
            throw ValidationException::withMessages(['email' => ['These credentials do not match our records.'],]);
        }
        return $this->tokenResponse($user);
    }
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete(); // this device only 
        return response()->noContent();
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    private function tokenResponse(User $user, int $status = 200): JsonResponse
    {
        return response()->json([
            'token' => $user->createToken('inkwell-spa')->plainTextToken,
            'user' => new UserResource($user),
        ], $status);
    }
}
