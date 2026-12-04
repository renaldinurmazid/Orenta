<?php

namespace App\Http\Requests\Booking;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreBookingRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'hold' => ['required', 'string', 'max:64'],
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^\+?[0-9\s\-]{8,20}$/'],
            'email' => ['nullable', 'email', 'max:255'],
            'social_media' => ['nullable', 'string', 'max:255'],
            'with_driver' => ['boolean'],
            'pickup_type' => ['required', 'in:pool,airport,delivery'],
            'pickup_location' => ['nullable', 'string', 'max:255', 'required_if:pickup_type,delivery'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'addons' => ['nullable', 'array'],
            'addons.*' => ['integer', 'min:1', 'max:20'],
            'terms_accepted' => ['accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'phone.regex' => 'Nomor telepon tidak valid.',
            'terms_accepted.accepted' => 'Anda harus menyetujui syarat sewa.',
            'pickup_location.required_if' => 'Alamat antar wajib diisi.',
        ];
    }
}
