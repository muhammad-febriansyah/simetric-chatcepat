<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('channel_id')->constrained();
            $table->string('direction');
            $table->string('type')->default('text');
            $table->longText('content')->nullable();
            $table->string('media_url')->nullable();
            $table->json('media_metadata')->nullable();
            $table->foreignId('reply_to_message_id')->nullable()
                ->constrained('messages')->nullOnDelete();
            $table->string('external_message_id')->nullable();
            $table->string('status')->default('queued');
            $table->foreignId('sent_by_user_id')->nullable()
                ->constrained('users')->nullOnDelete();
            $table->boolean('sent_by_ai')->default(false);
            $table->text('failure_reason')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index(['conversation_id', 'created_at']);
            $table->index('external_message_id');
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
