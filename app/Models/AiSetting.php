<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiSetting extends Model
{
    protected $fillable = [
        'tenant_id',
        'model',
        'system_prompt',
        'temperature',
        'auto_reply_enabled',
        'auto_reply_conditions',
        'monthly_token_limit',
        'tokens_used_this_month',
    ];

    protected function casts(): array
    {
        return [
            'temperature' => 'float',
            'auto_reply_enabled' => 'boolean',
            'auto_reply_conditions' => 'array',
            'monthly_token_limit' => 'integer',
            'tokens_used_this_month' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Tenant, $this>
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }
}
