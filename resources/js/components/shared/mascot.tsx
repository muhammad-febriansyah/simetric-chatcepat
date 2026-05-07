type Props = {
    size?: number;
};

export function Mascot({ size = 180 }: Props) {
    return (
        <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden>
            <defs>
                <radialGradient id="mascot-moon" cx="0.35" cy="0.35" r="0.85">
                    <stop offset="0" stopColor="#FFFFFF" />
                    <stop offset="0.55" stopColor="#F4F8FF" />
                    <stop offset="1" stopColor="#C7D6FF" />
                </radialGradient>
                <radialGradient id="mascot-bubble" cx="0.3" cy="0.3" r="0.9">
                    <stop offset="0" stopColor="#60A5FA" />
                    <stop offset="1" stopColor="#3B82F6" />
                </radialGradient>
                <filter
                    id="mascot-shadow"
                    x="-30%"
                    y="-30%"
                    width="160%"
                    height="160%"
                >
                    <feDropShadow
                        dx="0"
                        dy="6"
                        stdDeviation="6"
                        floodColor="#0b1648"
                        floodOpacity="0.35"
                    />
                </filter>
            </defs>
            <g filter="url(#mascot-shadow)">
                <path
                    d="M 145 100 A 55 55 0 1 1 90 45 A 42 42 0 1 0 145 100 Z"
                    fill="url(#mascot-moon)"
                    stroke="#B8C8F0"
                    strokeWidth="1"
                />
            </g>
            <ellipse
                cx="78"
                cy="115"
                rx="7"
                ry="4.5"
                fill="#FFB4C5"
                opacity="0.65"
            />
            <ellipse
                cx="120"
                cy="115"
                rx="7"
                ry="4.5"
                fill="#FFB4C5"
                opacity="0.65"
            />
            <g fill="#1E2A78">
                <ellipse cx="86" cy="98" rx="3.2" ry="4.2" />
                <ellipse cx="112" cy="98" rx="3.2" ry="4.2" />
                <circle cx="87.2" cy="96.5" r="1.1" fill="#fff" />
                <circle cx="113.2" cy="96.5" r="1.1" fill="#fff" />
            </g>
            <path
                d="M 90 118 Q 99 126 108 118"
                fill="none"
                stroke="#1E2A78"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            <g transform="translate(132 50)">
                <path
                    d="M 0 14 Q 0 0 14 0 L 42 0 Q 56 0 56 14 L 56 28 Q 56 42 42 42 L 22 42 L 12 52 L 14 42 Q 0 40 0 28 Z"
                    fill="url(#mascot-bubble)"
                    stroke="#1E2A78"
                    strokeOpacity="0.15"
                />
                <circle cx="16" cy="21" r="3" fill="#fff" />
                <circle cx="28" cy="21" r="3" fill="#fff" />
                <circle cx="40" cy="21" r="3" fill="#fff" />
            </g>
            <g fill="#FFD66B">
                <path d="M40 60 l1.6 3.2 3.4.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.5-2.4 3.4-.5z" />
                <circle cx="30" cy="140" r="2" />
                <circle cx="170" cy="160" r="1.6" />
            </g>
        </svg>
    );
}
