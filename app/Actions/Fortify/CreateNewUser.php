<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use App\Services\PhoneVerificationService;
use App\Services\Telegram\TelegramNotifier;
use App\Services\Whatsapp\WhatsappService;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    public function __construct(
        private readonly PhoneVerificationService $verification,
        private readonly TelegramNotifier $telegram,
    ) {}

    /**
     * Validate and create a newly registered account, then text it a verification code.
     *
     * The store is created later, after the phone number is verified (see OnboardingController).
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $input['phone'] = WhatsappService::normalizePhone((string) ($input['phone'] ?? '')) ?? ($input['phone'] ?? null);

        Validator::make($input, [
            'name' => $this->nameRules(),
            'phone' => ['required', 'string', 'regex:'.WhatsappService::PHONE_PATTERN, Rule::unique(User::class, 'phone')],
            'password' => $this->passwordRules(),
        ], [
            'phone.regex' => 'Nomor WhatsApp tidak valid. Contoh: 081234567890.',
            'phone.unique' => 'Nomor WhatsApp sudah terdaftar. Silakan masuk.',
        ])->validate();

        $user = User::create([
            'name' => $input['name'],
            'phone' => $input['phone'],
            'password' => $input['password'],
        ]);

        $this->telegram->newRegistration($user);

        try {
            $this->verification->send($user);
        } catch (ValidationException) {
            // The account exists; the verification page offers a resend.
        }

        return $user;
    }
}
