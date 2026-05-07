<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->string('model')->default('gpt-4o-mini');
            $table->text('system_prompt')->nullable();
            $table->decimal('temperature', 3, 2)->default(0.7);
            $table->boolean('auto_reply_enabled')->default(false);
            $table->json('auto_reply_conditions')->nullable();
            $table->unsignedInteger('monthly_token_limit')->default(0);
            $table->unsignedBigInteger('tokens_used_this_month')->default(0);
            $table->timestamps();

            $table->unique('tenant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_settings');
    }
};
