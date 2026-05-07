<?php

namespace Database\Factories;

use App\Models\Plan;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Tenant>
 */
class TenantFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->company();

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(4)),
            'logo_path' => null,
            'plan_id' => Plan::query()->first()?->id ?? Plan::factory(),
            'trial_ends_at' => now()->addDays(14),
            'settings' => [],
            'is_active' => true,
            'timezone' => 'Asia/Jakarta',
        ];
    }
}
