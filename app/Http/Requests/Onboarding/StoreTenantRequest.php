<?php

namespace App\Http\Requests\Onboarding;

use App\Support\StoreCode;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreTenantRequest extends FormRequest
{
    /**
     * The store code always follows the business name; whatever the browser sends is ignored.
     */
    protected function prepareForValidation(): void
    {
        $name = $this->input('business_name');

        $this->merge(['store_code' => StoreCode::fromName(is_string($name) ? $name : null)]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'business_name' => ['required', 'string', 'max:255'],
            'store_code' => StoreCode::rules(),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'business_name.required' => 'Nama usaha wajib diisi.',
            ...StoreCode::messages('store_code'),
        ];
    }
}
