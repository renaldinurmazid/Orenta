<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\PhoneVerificationService;
use App\Services\Whatsapp\WhatsappService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PhoneVerificationController extends Controller
{
    public function __construct(private readonly PhoneVerificationService $verification) {}

    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->hasVerifiedPhone()) {
            return redirect()->route('onboarding.create');
        }

        return Inertia::render('auth/verify-phone', [
            'phone' => $user->phone,
            'resend_in' => $this->verification->secondsUntilResend($user),
            'code_length' => PhoneVerificationService::CODE_LENGTH,
            'ttl_minutes' => PhoneVerificationService::TTL_MINUTES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'digits:'.PhoneVerificationService::CODE_LENGTH],
        ], [
            'code.required' => 'Masukkan kode verifikasi.',
            'code.digits' => 'Kode terdiri dari '.PhoneVerificationService::CODE_LENGTH.' angka.',
        ]);

        $this->verification->verify($request->user(), $data['code']);

        return redirect()->route('onboarding.create');
    }

    public function resend(Request $request): RedirectResponse
    {
        $this->verification->send($request->user());

        $this->flash('success', 'Kode verifikasi baru telah dikirim ke WhatsApp Anda.');

        return back();
    }

    /**
     * Fix a mistyped number. Only possible while the number is still unverified.
     */
    public function update(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        abort_if($user->hasVerifiedPhone(), 403);

        $request->merge(['phone' => WhatsappService::normalizePhone((string) $request->input('phone')) ?? $request->input('phone')]);

        $data = $request->validate([
            'phone' => ['required', 'string', 'regex:'.WhatsappService::PHONE_PATTERN, Rule::unique(User::class, 'phone')->ignore($user->id)],
        ], [
            'phone.regex' => 'Nomor WhatsApp tidak valid. Contoh: 081234567890.',
            'phone.unique' => 'Nomor WhatsApp sudah terdaftar.',
        ]);

        if ($data['phone'] !== $user->phone) {
            $user->update(['phone' => $data['phone']]);
            $user->phoneVerification()->delete();
        }

        $this->verification->send($user);

        $this->flash('success', 'Kode verifikasi dikirim ke nomor baru.');

        return back();
    }
}
