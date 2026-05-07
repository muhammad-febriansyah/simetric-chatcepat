<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('tier');
            $table->unsignedBigInteger('price_monthly');
            $table->unsignedBigInteger('price_yearly');
            $table->string('currency', 3)->default('IDR');
            $table->unsignedInteger('message_quota');
            $table->unsignedInteger('channel_limit');
            $table->unsignedInteger('agent_limit');
            $table->unsignedInteger('ai_reply_quota');
            $table->json('features')->nullable();
            $table->unsignedSmallInteger('trial_days')->default(14);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_popular')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['tier', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plans');
    }
};
