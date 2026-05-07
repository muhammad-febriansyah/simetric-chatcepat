<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SubscriptionUsage extends Model
{
    protected $table = 'subscription_usage';

    protected $fillable = [
        'subscription_id',
        'period_start',
        'period_end',
        'messages_sent',
        'ai_replies_used',
        'channels_active',
        'agents_active',
        'last_calculated_at',
    ];

    protected function casts(): array
    {
        return [
            'period_start' => 'datetime',
            'period_end' => 'datetime',
            'last_calculated_at' => 'datetime',
            'messages_sent' => 'integer',
            'ai_replies_used' => 'integer',
            'channels_active' => 'integer',
            'agents_active' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Subscription, $this>
     */
    public function subscription(): BelongsTo
    {
        return $this->belongsTo(Subscription::class);
    }
}
