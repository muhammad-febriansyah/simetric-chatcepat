<?php

namespace Database\Factories;

use App\Enums\ChannelStatus;
use App\Enums\ChannelType;
use App\Models\Channel;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Channel>
 */
class ChannelFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'type' => ChannelType::WhatsAppCloud,
            'name' => 'WhatsApp Utama',
            'identifier' => fake()->unique()->numerify('############'),
            'credentials' => [
                'phone_number_id' => fake()->numerify('############'),
                'access_token' => fake()->sha256(),
            ],
            'status' => ChannelStatus::Connected,
            'webhook_secret' => fake()->sha1(),
            'last_health_check' => now(),
            'expires_at' => null,
            'is_active' => true,
        ];
    }
}
