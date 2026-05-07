<?php

namespace Database\Factories;

use App\Enums\MessageDirection;
use App\Enums\MessageStatus;
use App\Enums\MessageType;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Message>
 */
class MessageFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $conversation = Conversation::factory()->create();

        return [
            'conversation_id' => $conversation->id,
            'channel_id' => $conversation->channel_id,
            'direction' => MessageDirection::Incoming,
            'type' => MessageType::Text,
            'content' => fake()->sentence(),
            'media_url' => null,
            'media_metadata' => null,
            'reply_to_message_id' => null,
            'external_message_id' => fake()->uuid(),
            'status' => MessageStatus::Sent,
            'sent_by_user_id' => null,
            'sent_by_ai' => false,
            'sent_at' => now(),
        ];
    }

    public function outgoing(): static
    {
        return $this->state(fn () => [
            'direction' => MessageDirection::Outgoing,
        ]);
    }
}
