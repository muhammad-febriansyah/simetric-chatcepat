<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Automation extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'tenant_id',
        'name',
        'trigger_type',
        'trigger_conditions',
        'actions',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'trigger_conditions' => 'array',
            'actions' => 'array',
            'is_active' => 'boolean',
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
