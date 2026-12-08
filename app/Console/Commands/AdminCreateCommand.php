<?php

namespace App\Console\Commands;

use App\Models\Admin;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AdminCreateCommand extends Command
{
    protected $signature = 'admin:create';

    protected $description = 'Create a platform admin, or set a new password for an existing one';

    public function handle(): int
    {
        $email = Str::lower(trim((string) $this->ask('Email')));

        if (Validator::make(['email' => $email], ['email' => ['required', 'email', 'max:255']])->fails()) {
            $this->error('Email tidak valid.');

            return self::FAILURE;
        }

        $admin = Admin::query()->where('email', $email)->first();

        if ($admin !== null && ! $this->confirm("{$admin->name} sudah terdaftar. Ganti kata sandinya?")) {
            return self::FAILURE;
        }

        $data = [
            'name' => $admin->name ?? (string) $this->ask('Nama'),
            'password' => (string) $this->secret('Kata sandi'),
        ];

        $validator = Validator::make($data, ['name' => ['required', 'max:255'], 'password' => ['required', Password::defaults()]]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        Admin::query()->updateOrCreate(['email' => $email], $data);
        $this->info($admin === null ? "Admin {$data['name']} dibuat." : 'Kata sandi diganti.');

        return self::SUCCESS;
    }
}
