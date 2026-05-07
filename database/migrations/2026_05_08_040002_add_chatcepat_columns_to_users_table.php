<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('google_id')->nullable()->unique()->after('email');
            $table->string('avatar_path')->nullable()->after('google_id');
            $table->foreignId('current_tenant_id')->nullable()->after('avatar_path')
                ->constrained('tenants')->nullOnDelete();
            $table->timestamp('last_login_at')->nullable()->after('current_tenant_id');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('current_tenant_id');
            $table->dropColumn(['google_id', 'avatar_path', 'last_login_at']);
        });
    }
};
