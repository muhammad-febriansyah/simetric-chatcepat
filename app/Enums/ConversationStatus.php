<?php

namespace App\Enums;

enum ConversationStatus: string
{
    case Open = 'open';
    case Pending = 'pending';
    case Resolved = 'resolved';
    case Archived = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::Open => 'Terbuka',
            self::Pending => 'Menunggu',
            self::Resolved => 'Selesai',
            self::Archived => 'Diarsipkan',
        };
    }
}
