<?php

namespace App\Enums;

enum SubscriptionStatus: string
{
    case Trialing = 'trialing';
    case Active = 'active';
    case PastDue = 'past_due';
    case Cancelled = 'cancelled';
    case Expired = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::Trialing => 'Trial',
            self::Active => 'Aktif',
            self::PastDue => 'Tunggakan',
            self::Cancelled => 'Dibatalkan',
            self::Expired => 'Kadaluarsa',
        };
    }
}
