<?php

namespace Database\Factories;

use App\Enums\ConversationStatus;
use App\Models\Channel;
use App\Models\Contact;
use App\Models\Conversation;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Conversation>
 */
class ConversationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $tenant = Tenant::factory()->create();

        return [
            'tenant_id' => $tenant->id,
            'channel_id' => Channel::factory()->state(['tenant_id' => $tenant->id]),
            'contact_id' => Contact::factory()->state(['tenant_id' => $tenant->id]),
            'assigned_user_id' => null,
            'status' => ConversationStatus::Open,
            'priority' => 0,
            'last_message_at' => now(),
            'unread_count' => 0,
            'is_pinned' => false,
            'metadata' => [],
        ];
    }
}
