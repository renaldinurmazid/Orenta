<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Token sign-in for the platform admin app.
 */
class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $admin = Admin::query()->where('email', Str::lower($data['email']))->first();

        // One message for every failure, so this never reveals which emails are admins.
        if ($admin === null || ! Hash::check($data['password'], $admin->password)) {
            throw ValidationException::withMessages(['email' => 'Email atau kata sandi salah.']);
        }

        $admin->tokens()->where('expires_at', '<', now())->delete();
        $token = $admin->createToken('admin', ['*'], now()->addMinutes((int) config('app.admin_token_minutes')));

        return response()->json(['token' => $token->plainTextToken, 'user' => $admin->only(['id', 'name', 'email'])]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user('admin')->only(['id', 'name', 'email'])]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user('admin')->currentAccessToken()->delete();

        return response()->json(status: 204);
    }
}
