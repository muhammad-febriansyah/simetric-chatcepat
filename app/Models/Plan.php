<?php

namespace App\Models;

use App\Enums\PlanTier;
use Database\Factories\PlanFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plan extends Model
{
    /** @use HasFactory<PlanFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'tier',
        'price_monthly',
        'price_yearly',
        'currency',
        'message_quota',
        'channel_limit',
        'agent_limit',
        'ai_reply_quota',
        'features',
        'trial_days',
        'is_active',
        'is_popular',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'tier' => PlanTier::class,
            'features' => 'array',
            'is_active' => 'boolean',
            'is_popular' => 'boolean',
            'price_monthly' => 'integer',
            'price_yearly' => 'integer',
            'message_quota' => 'integer',
            'channel_limit' => 'integer',
            'agent_limit' => 'integer',
            'ai_reply_quota' => 'integer',
            'trial_days' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return HasMany<Subscription, $this>
     */
    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    /**
     * @return HasMany<Tenant, $this>
     */
    public function tenants(): HasMany
    {
        return $this->hasMany(Tenant::class);
    }
}
