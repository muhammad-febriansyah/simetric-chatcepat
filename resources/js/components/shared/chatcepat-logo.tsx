type Variant = 'white' | 'dark';

type Props = {
    variant?: Variant;
    size?: number;
    withWordmark?: boolean;
};

export function ChatCepatLogo({
    variant = 'dark',
    size = 36,
    withWordmark = true,
}: Props) {
    if (variant === 'dark' && withWordmark) {
        return (
            <img
                src="/favicon.png"
                alt="ChatCepat"
                style={{ height: size, width: 'auto' }}
                className="object-contain"
            />
        );
    }

    if (variant === 'dark' && !withWordmark) {
        return (
            <span
                className="inline-flex overflow-hidden"
                style={{ height: size, width: size }}
            >
                <img
                    src="/favicon.png"
                    alt="ChatCepat"
                    className="h-full w-full scale-[1.9] object-cover object-left"
                />
            </span>
        );
    }

    const accent = '#60A5FA';

    return (
        <div className="inline-flex items-center gap-2.5">
            <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
                <path
                    d="M 36 24 A 12 12 0 1 1 24 12 A 9 9 0 1 0 36 24 Z"
                    fill="#FFFFFF"
                />
                <circle cx="32" cy="14" r="5" fill={accent} />
                <circle cx="30" cy="14" r="1" fill="#FFFFFF" />
                <circle cx="32" cy="14" r="1" fill="#FFFFFF" />
                <circle cx="34" cy="14" r="1" fill="#FFFFFF" />
            </svg>
            {withWordmark && (
                <span
                    className="font-bold tracking-tight text-white"
                    style={{ fontSize: size * 0.55 }}
                >
                    Chat<span style={{ color: accent }}>Cepat</span>
                </span>
            )}
        </div>
    );
}
