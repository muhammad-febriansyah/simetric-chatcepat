import { cn } from '@/lib/utils';

export type ChannelType =
    | 'whatsapp'
    | 'instagram'
    | 'facebook'
    | 'telegram'
    | 'messenger';

type Props = {
    channel: ChannelType;
    size?: number;
    className?: string;
};

export function ChannelIcon({ channel, size = 22, className }: Props) {
    const dim = { width: size, height: size };

    if (channel === 'whatsapp') {
        return (
            <svg
                viewBox="0 0 32 32"
                {...dim}
                className={cn(className)}
                aria-label="WhatsApp"
            >
                <circle cx="16" cy="16" r="16" fill="#25D366" />
                <path
                    fill="#fff"
                    d="M22.6 9.4A9 9 0 0 0 8.2 20.2l-1.2 4.5 4.6-1.2a9 9 0 0 0 4.3 1.1h0a9 9 0 0 0 6.7-15.2zm-6.7 13.7a7.5 7.5 0 0 1-3.8-1l-.3-.2-2.7.7.7-2.6-.2-.3a7.5 7.5 0 1 1 6.3 3.4zm4.1-5.6c-.2-.1-1.3-.7-1.5-.7s-.4-.1-.5.1c-.1.2-.6.7-.7.9s-.3.1-.5 0a6.1 6.1 0 0 1-3-2.6c-.2-.4.2-.4.6-1.2a.4.4 0 0 0 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.8 2 4.7 4.7 0 0 0 1 2.5 10.7 10.7 0 0 0 4.1 3.6c2.4 1 2.5.7 3 .7a2.4 2.4 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c-.1-.1-.2-.2-.4-.3z"
                />
            </svg>
        );
    }

    if (channel === 'instagram') {
        const gradId = `ig-grad-${size}`;
        return (
            <svg
                viewBox="0 0 32 32"
                {...dim}
                className={cn(className)}
                aria-label="Instagram"
            >
                <defs>
                    <linearGradient id={gradId} x1="0" y1="1" x2="1" y2="0">
                        <stop offset="0" stopColor="#FEDA77" />
                        <stop offset=".3" stopColor="#F58529" />
                        <stop offset=".6" stopColor="#DD2A7B" />
                        <stop offset="1" stopColor="#8134AF" />
                    </linearGradient>
                </defs>
                <rect width="32" height="32" rx="8" fill={`url(#${gradId})`} />
                <rect
                    x="8"
                    y="8"
                    width="16"
                    height="16"
                    rx="5"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1.8"
                />
                <circle
                    cx="16"
                    cy="16"
                    r="3.6"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1.8"
                />
                <circle cx="20.6" cy="11.4" r="1" fill="#fff" />
            </svg>
        );
    }

    if (channel === 'facebook' || channel === 'messenger') {
        return (
            <svg
                viewBox="0 0 32 32"
                {...dim}
                className={cn(className)}
                aria-label={channel === 'facebook' ? 'Facebook' : 'Messenger'}
            >
                <circle cx="16" cy="16" r="16" fill="#1877F2" />
                <path
                    fill="#fff"
                    d="M18.4 16.7H16v8h-3.4v-8H10.7v-3h1.9v-2.2c0-2.4 1-3.8 3.8-3.8h2.4v3h-1.5c-1 0-1 .4-1 1.2v1.8h2.5l-.4 3z"
                />
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 32 32"
            {...dim}
            className={cn(className)}
            aria-label="Telegram"
        >
            <circle cx="16" cy="16" r="16" fill="#229ED9" />
            <path
                fill="#fff"
                d="m23.5 9.6-2.7 12.7c-.2.9-.7 1.1-1.5.7L15 19.6l-2 2c-.2.2-.4.4-.8.4l.3-4 7.3-6.6c.3-.3-.1-.4-.5-.2L9.3 16.9l-3.9-1.2c-.8-.3-.9-.8.2-1.2L22.4 8.5c.7-.3 1.3.2 1.1 1.1z"
            />
        </svg>
    );
}

export const channelMeta: Record<ChannelType, { name: string; color: string }> =
    {
        whatsapp: { name: 'WhatsApp', color: '#25D366' },
        instagram: { name: 'Instagram', color: '#E1306C' },
        facebook: { name: 'Facebook', color: '#1877F2' },
        messenger: { name: 'Messenger', color: '#1877F2' },
        telegram: { name: 'Telegram', color: '#229ED9' },
    };
