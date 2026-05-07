<?php

namespace App\Rules;

use App\Services\RecaptchaService;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class Recaptcha implements ValidationRule
{
    public function __construct(private readonly string $action) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $service = RecaptchaService::fromConfig();

        if (! $service->verify(is_string($value) ? $value : null, $this->action)) {
            $fail('Verifikasi reCAPTCHA gagal. Coba lagi.');
        }
    }
}
