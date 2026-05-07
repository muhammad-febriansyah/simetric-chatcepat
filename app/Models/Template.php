<?php

namespace App\Models;

use App\Enums\ChannelType;
use App\Enums\TemplateStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Template extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'tenant_id',
        'name',
        'channel_type',
        'category',
        'language',
        'content',
        'variables',
        'status',
        'external_template_id',
    ];

    protected function casts(): array
    {
        return [
            'channel_type' => ChannelType::class,
            'status' => TemplateStatus::class,
            'variables' => 'array',
        ];
    }

    /**
     * @return BelongsTo<Tenant, $this>
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * @return HasMany<Broadcast, $this>
     */
    public function broadcasts(): HasMany
    {
        return $this->hasMany(Broadcast::class);
    }
}
