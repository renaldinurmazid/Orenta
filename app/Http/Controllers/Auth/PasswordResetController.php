<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Fortify\ResetUserPassword;
use App\Exceptions\FonnteException;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Whatsapp\PlatformMessenger;
use App\Services\Whatsapp\WhatsappService;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Forgot-password flow keyed on the WhatsApp number: the reset link is sent
 * over WhatsApp instead of email. Tokens come from Laravel's password broker,
 * which stores them under {@see User::getEmailForPasswordReset()} (the phone).
 */
class PasswordResetController extends Controller
{
    public function __construct(private readonly PlatformMessenger $messenger) {}

    public function create(Request $request): Response
    {
        return Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $phone = WhatsappService::normalizePhone((string) $request->input('phone'));

        if ($phone === null) {
            throw ValidationException::withMessages(['phone' => 'Nomor WhatsApp tidak valid. Contoh: 081234567890.']);
        }

        $failed = false;

        Password::sendResetLink(['phone' => $phone], function (User $user, string $token) use (&$failed): void {
            try {
                $this->messenger->send((string) $user->phone, $this->message($user, $token));
            } catch (FonnteException $e) {
                $failed = true;
                Log::warning('Password reset delivery failed: '.$e->getMessage(), ['user_id' => $user->id]);
            }
        });

        if ($failed) {
            throw ValidationException::withMessages(['phone' => 'Tautan gagal dikirim ke WhatsApp. Coba lagi beberapa saat lagi.']);
        }

        // Same answer whether or not the number is registered, so it can not be probed.
        return back()->with('status', 'Jika nomor terdaftar, tautan reset password sudah dikirim ke WhatsApp Anda.');
    }

    public function edit(Request $request): Response
    {
        return Inertia::render('auth/reset-password', [
            'phone' => $request->query('phone'),
            'token' => $request->route('token'),
            'passwordRules' => PasswordRule::defaults()->toPasswordRulesString(),
        ]);
    }

    public function update(Request $request, ResetUserPassword $resetter): RedirectResponse
    {
        $request->merge(['phone' => WhatsappService::normalizePhone((string) $request->input('phone')) ?? $request->input('phone')]);

        $request->validate([
            'token' => ['required', 'string'],
            'phone' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $status = Password::reset(
            $request->only('phone', 'password', 'password_confirmation', 'token'),
            function (User $user) use ($request, $resetter): void {
                $resetter->reset($user, $request->only('password', 'password_confirmation'));

                $user->forceFill(['remember_token' => Str::random(60)])->save();

                event(new PasswordReset($user));
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['phone' => 'Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.']);
        }

        return redirect()->route('login')->with('status', 'Password berhasil diubah. Silakan masuk.');
    }

    private function message(User $user, string $token): string
    {
        $url = route('password.reset', ['token' => $token, 'phone' => $user->phone]);
        $minutes = (int) config('auth.passwords.users.expire');

        return "Atur ulang password Orenta Anda lewat tautan ini: {$url}\n\nBerlaku {$minutes} menit. Jika Anda tidak memintanya, abaikan pesan ini dan jangan bagikan tautan ke siapa pun.";
    }
}
