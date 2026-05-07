<?php

namespace Database\Factories;

use App\Enums\PlanTier;
use App\Models\Plan;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Plan>
 */
class PlanFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->word();

        return [
            'name' => Str::title($name),
            'slug' => Str::slug($name),
            'tier' => PlanTier::Pro,
            'price_monthly' => 199_000,
            'price_yearly' => 1_910_400,
            'currency' => 'IDR',
            'message_quota' => 1_000,
            'channel_limit' => 1,
            'agent_limit' => 2,
            'ai_reply_quota' => 100,
            'features' => ['Multi-channel', 'AI auto-reply'],
            'trial_days' => 14,
            'is_active' => true,
            'is_popular' => false,
            'sort_order' => 0,
        ];
    }

    public function business(): static
    {
        return $this->state(fn () => [
            'name' => 'Business',
            'slug' => 'business',
            'tier' => PlanTier::Business,
            'price_monthly' => 499_000,
            'price_yearly' => 4_790_400,
            'message_quota' => 10_000,
            'channel_limit' => 5,
            'agent_limit' => 10,
            'ai_reply_quota' => 1_000,
        ]);
    }

    public function enterprise(): static
    {
        return $this->state(fn () => [
            'name' => 'Enterprise',
            'slug' => 'enterprise',
            'tier' => PlanTier::Enterprise,
            'price_monthly' => 1_499_000,
            'price_yearly' => 14_390_400,
            'message_quota' => 50_000,
            'channel_limit' => 999,
            'agent_limit' => 999,
            'ai_reply_quota' => 999_999,
        ]);
    }
}
