<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RecaptchaService
{
    public function __construct(
        private readonly string $secret,
        private readonly float $minScore,
    ) {}

    public static function fromConfig(): self
    {
        return new self(
            secret: (string) config('services.recaptcha.secret'),
            minScore: (float) config('services.recaptcha.min_score', 0.5),
        );
    }

    public function verify(?string $token, string $expectedAction): bool
    {
        if (blank($token) || blank($this->secret)) {
            return false;
        }

        try {
            $response = Http::asForm()
                ->timeout(5)
                ->post('https://www.google.com/recaptcha/api/siteverify', [
                    'secret' => $this->secret,
                    'response' => $token,
                ])
                ->json();
        } catch (\Throwable $e) {
            Log::warning('reCAPTCHA verification failed', ['error' => $e->getMessage()]);

            return false;
        }

        $success = (bool) ($response['success'] ?? false);
        $action = (string) ($response['action'] ?? '');
        $score = (float) ($response['score'] ?? 0);

        return $success
            && $action === $expectedAction
            && $score >= $this->minScore;
    }
}
