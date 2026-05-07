<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('channels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->string('type');
            $table->string('name');
            $table->string('identifier');
            $table->text('credentials')->nullable();
            $table->string('status')->default('disconnected');
            $table->string('webhook_secret')->nullable();
            $table->timestamp('last_health_check')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['tenant_id', 'type', 'is_active']);
            $table->index(['tenant_id', 'status']);
            $table->unique(['tenant_id', 'type', 'identifier']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('channels');
    }
};
