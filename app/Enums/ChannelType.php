<?php

namespace App\Enums;

enum ChannelType: string
{
    case WhatsAppCloud = 'whatsapp_cloud';
    case WhatsAppBaileys = 'whatsapp_baileys';
    case Instagram = 'instagram';
    case Facebook = 'facebook';
    case Telegram = 'telegram';

    public function label(): string
    {
        return match ($this) {
            self::WhatsAppCloud => 'WhatsApp Cloud (Official)',
            self::WhatsAppBaileys => 'WhatsApp (Unofficial)',
            self::Instagram => 'Instagram DM',
            self::Facebook => 'Facebook Messenger',
            self::Telegram => 'Telegram Bot',
        };
    }
}
