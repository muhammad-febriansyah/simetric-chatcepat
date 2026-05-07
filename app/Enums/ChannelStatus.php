<?php

namespace App\Enums;

enum ChannelStatus: string
{
    case Connected = 'connected';
    case Disconnected = 'disconnected';
    case Expired = 'expired';
    case Banned = 'banned';

    public function label(): string
    {
        return match ($this) {
            self::Connected => 'Terhubung',
            self::Disconnected => 'Terputus',
            self::Expired => 'Kadaluarsa',
            self::Banned => 'Diblokir',
        };
    }
}
