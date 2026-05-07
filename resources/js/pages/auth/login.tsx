import { useState, type ReactNode } from 'react';
import { Form, Head, Link } from '@inertiajs/react';
import { CheckCircle2, Inbox, Mail, Users, Zap } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

const ChannelIcons = {
    whatsapp: (
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden>
            <circle cx="16" cy="16" r="16" fill="#25D366" />
            <path
                fill="#fff"
                d="M22.6 9.4A9 9 0 0 0 8.2 20.2l-1.2 4.5 4.6-1.2a9 9 0 0 0 4.3 1.1h0a9 9 0 0 0 6.7-15.2zm-6.7 13.7a7.5 7.5 0 0 1-3.8-1l-.3-.2-2.7.7.7-2.6-.2-.3a7.5 7.5 0 1 1 6.3 3.4zm4.1-5.6c-.2-.1-1.3-.7-1.5-.7s-.4-.1-.5.1c-.1.2-.6.7-.7.9s-.3.1-.5 0a6.1 6.1 0 0 1-3-2.6c-.2-.4.2-.4.6-1.2a.4.4 0 0 0 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.8 2 4.7 4.7 0 0 0 1 2.5 10.7 10.7 0 0 0 4.1 3.6c2.4 1 2.5.7 3 .7a2.4 2.4 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c-.1-.1-.2-.2-.4-.3z"
            />
        </svg>
    ),
    instagram: (
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden>
            <defs>
                <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor="#FEDA77" />
                    <stop offset=".3" stopColor="#F58529" />
                    <stop offset=".6" stopColor="#DD2A7B" />
                    <stop offset="1" stopColor="#8134AF" />
                </linearGradient>
            </defs>
            <rect width="32" height="32" rx="8" fill="url(#ig-grad)" />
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
    ),
    facebook: (
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden>
            <circle cx="16" cy="16" r="16" fill="#1877F2" />
            <path
                fill="#fff"
                d="M18.4 16.7H16v8h-3.4v-8H10.7v-3h1.9v-2.2c0-2.4 1-3.8 3.8-3.8h2.4v3h-1.5c-1 0-1 .4-1 1.2v1.8h2.5l-.4 3z"
            />
        </svg>
    ),
    telegram: (
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden>
            <circle cx="16" cy="16" r="16" fill="#229ED9" />
            <path
                fill="#fff"
                d="m23.5 9.6-2.7 12.7c-.2.9-.7 1.1-1.5.7L15 19.6l-2 2c-.2.2-.4.4-.8.4l.3-4 7.3-6.6c.3-.3-.1-.4-.5-.2L9.3 16.9l-3.9-1.2c-.8-.3-.9-.8.2-1.2L22.4 8.5c.7-.3 1.3.2 1.1 1.1z"
            />
        </svg>
    ),
};

function GoogleIcon() {
    return (
        <svg viewBox="0 0 48 48" className="h-[18px] w-[18px]" aria-hidden>
            <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34.4 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
            />
            <path
                fill="#FF3D00"
                d="m6.3 14.7 6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34.4 6.1 29.5 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"
            />
            <path
                fill="#4CAF50"
                d="M24 44c5.4 0 10.3-2.1 14-5.4l-6.5-5.5C29.5 34.7 26.9 36 24 36c-5.3 0-9.7-3.4-11.3-8l-6.6 5.1C9.6 39.6 16.2 44 24 44z"
            />
            <path
                fill="#1976D2"
                d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4 5.6l6.5 5.5c-.5.4 6.2-4.5 6.2-15.1 0-1.3-.1-2.3-.4-3.5z"
            />
        </svg>
    );
}

function ChatCepatLogo({
    variant = 'white',
    size = 36,
    withWordmark = true,
}: {
    variant?: 'white' | 'dark';
    size?: number;
    withWordmark?: boolean;
}) {
    const moonColor = variant === 'white' ? '#FFFFFF' : '#1E2A78';
    const accent = variant === 'white' ? '#60A5FA' : '#3B82F6';
    const wordColor = variant === 'white' ? '#FFFFFF' : '#1E2A78';
    return (
        <div className="inline-flex items-center gap-2.5">
            <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
                <path
                    d="M 36 24 A 12 12 0 1 1 24 12 A 9 9 0 1 0 36 24 Z"
                    fill={moonColor}
                />
                <circle cx="32" cy="14" r="5" fill={accent} />
                <circle cx="30" cy="14" r="1" fill={moonColor} />
                <circle cx="32" cy="14" r="1" fill={moonColor} />
                <circle cx="34" cy="14" r="1" fill={moonColor} />
            </svg>
            {withWordmark && (
                <span
                    className="font-bold tracking-tight"
                    style={{
                        fontSize: size * 0.5,
                        color: wordColor,
                    }}
                >
                    Chat<span style={{ color: accent }}>Cepat</span>
                </span>
            )}
        </div>
    );
}

function Mascot() {
    return (
        <svg width="180" height="180" viewBox="0 0 200 200" aria-hidden>
            <defs>
                <radialGradient id="moonBody" cx="0.35" cy="0.35" r="0.85">
                    <stop offset="0" stopColor="#FFFFFF" />
                    <stop offset="0.55" stopColor="#F4F8FF" />
                    <stop offset="1" stopColor="#C7D6FF" />
                </radialGradient>
                <radialGradient id="bubbleFill" cx="0.3" cy="0.3" r="0.9">
                    <stop offset="0" stopColor="#60A5FA" />
                    <stop offset="1" stopColor="#3B82F6" />
                </radialGradient>
                <filter
                    id="moonShadow"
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
            <g filter="url(#moonShadow)">
                <path
                    d="M 145 100 A 55 55 0 1 1 90 45 A 42 42 0 1 0 145 100 Z"
                    fill="url(#moonBody)"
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
                    fill="url(#bubbleFill)"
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

function BrandShowcase() {
    const features = [
        { icon: <Inbox className="h-4 w-4 text-[#1E2A78]" />, label: 'Multi-channel messaging' },
        { icon: <Users className="h-4 w-4 text-[#1E2A78]" />, label: 'Tim kolaborasi real-time' },
        { icon: <Zap className="h-4 w-4 text-[#1E2A78]" />, label: 'Otomasi & chatbot' },
    ];
    const avatars = [
        { c: '#fbbf24', l: 'A' },
        { c: '#f472b6', l: 'B' },
        { c: '#34d399', l: 'S' },
        { c: '#a78bfa', l: 'D' },
        { c: '#fb7185', l: 'R' },
    ];

    return (
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1E2A78] via-[#3B82F6] to-[#60A5FA] p-10 text-white lg:flex">
            <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-white/15 blur-3xl" />
            <div className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute top-1/4 left-10 h-3 w-3 animate-pulse rounded-full bg-white/40" />
            <div className="pointer-events-none absolute top-1/2 right-16 h-2 w-2 animate-pulse rounded-full bg-white/30" />
            <div className="pointer-events-none absolute bottom-1/4 left-1/3 h-2.5 w-2.5 animate-pulse rounded-full bg-white/30" />

            <div className="relative z-10">
                <ChatCepatLogo variant="white" size={40} />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center">
                <div className="relative">
                    <Mascot />
                    <div className="absolute -top-2 -left-6 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        {ChannelIcons.whatsapp}
                    </div>
                    <div className="absolute -top-4 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        {ChannelIcons.instagram}
                    </div>
                    <div className="absolute right-2 -bottom-2 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        {ChannelIcons.facebook}
                    </div>
                    <div className="absolute -bottom-4 left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        {ChannelIcons.telegram}
                    </div>
                </div>

                <h1 className="mt-10 max-w-md text-3xl leading-tight font-bold xl:text-4xl">
                    Satu Inbox untuk Semua Pelanggan
                </h1>
                <p className="mt-3 max-w-md text-base text-white/80">
                    Kelola WhatsApp, Instagram, Facebook, dan Telegram dari satu
                    platform yang mudah digunakan.
                </p>

                <ul className="mt-6 flex flex-col gap-2.5 text-left">
                    {features.map((f) => (
                        <li
                            key={f.label}
                            className="flex items-center gap-3 text-sm font-medium"
                        >
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
                                {f.icon}
                            </span>
                            <span>{f.label}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="relative z-10 flex items-center gap-3">
                <div className="flex -space-x-2">
                    {avatars.map((a) => (
                        <span
                            key={a.l}
                            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white"
                            style={{ background: a.c }}
                        >
                            {a.l}
                        </span>
                    ))}
                </div>
                <span className="text-sm text-white/85">
                    Dipercaya oleh 1.000+ UMKM Indonesia
                </span>
            </div>
        </aside>
    );
}

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const [remember, setRemember] = useState(true);

    return (
        <>
            <Head title="Log in" />
            <main className="grid min-h-svh w-full grid-cols-1 bg-slate-50 lg:grid-cols-[60fr_40fr]">
                <BrandShowcase />

                <section className="relative flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
                    <div className="lg:hidden mb-8 -mx-6 -mt-10 bg-gradient-to-br from-[#1E2A78] via-[#3B82F6] to-[#60A5FA] px-6 py-8">
                        <ChatCepatLogo variant="white" size={36} />
                    </div>

                    <div className="mx-auto w-full max-w-md">
                        <div className="mb-5 hidden lg:block">
                            <ChatCepatLogo
                                variant="dark"
                                size={40}
                                withWordmark={false}
                            />
                        </div>

                        <h2 className="text-2xl font-bold text-[#1E2A78] sm:text-3xl">
                            Selamat Datang Kembali{' '}
                            <span className="inline-block animate-pulse">
                                👋
                            </span>
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Masuk ke akun ChatCepat Anda
                        </p>

                        {status && (
                            <div className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-center text-sm font-medium text-emerald-600">
                                {status}
                            </div>
                        )}

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="mt-7 flex flex-col gap-5"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="flex flex-col gap-2">
                                        <Label
                                            htmlFor="email"
                                            className="text-sm font-medium text-slate-700"
                                        >
                                            Email
                                        </Label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute top-1/2 left-3 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                                            <Input
                                                id="email"
                                                type="email"
                                                name="email"
                                                required
                                                autoFocus
                                                tabIndex={1}
                                                autoComplete="email"
                                                placeholder="nama@email.com"
                                                className="h-12 rounded-xl border-slate-200 bg-white pl-10 text-sm focus-visible:border-[#3B82F6] focus-visible:ring-[#3B82F6]/20"
                                            />
                                        </div>
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center justify-between">
                                            <Label
                                                htmlFor="password"
                                                className="text-sm font-medium text-slate-700"
                                            >
                                                Password
                                            </Label>
                                            {canResetPassword && (
                                                <Link
                                                    href={request()}
                                                    tabIndex={5}
                                                    className="text-sm font-medium text-[#3B82F6] hover:underline"
                                                >
                                                    Lupa password?
                                                </Link>
                                            )}
                                        </div>
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            required
                                            tabIndex={2}
                                            autoComplete="current-password"
                                            placeholder="Masukkan password Anda"
                                            className="h-12 rounded-xl border-slate-200 bg-white text-sm"
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-600">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            checked={remember}
                                            onCheckedChange={(v) =>
                                                setRemember(v === true)
                                            }
                                            tabIndex={3}
                                        />
                                        <span>Ingat saya selama 30 hari</span>
                                    </label>

                                    <Button
                                        type="submit"
                                        tabIndex={4}
                                        disabled={processing}
                                        data-test="login-button"
                                        className="h-12 w-full rounded-xl bg-gradient-to-br from-[#1E2A78] to-[#3B82F6] text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:from-[#1E2A78] hover:to-[#2563EB] hover:shadow-xl"
                                    >
                                        {processing && <Spinner />}
                                        {!processing && <span>Masuk</span>}
                                    </Button>

                                    <div className="relative my-1 flex items-center gap-3 text-xs text-slate-400">
                                        <span className="h-px flex-1 bg-slate-200" />
                                        <span>atau lanjutkan dengan</span>
                                        <span className="h-px flex-1 bg-slate-200" />
                                    </div>

                                    <button
                                        type="button"
                                        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                    >
                                        <GoogleIcon />
                                        <span>Masuk dengan Google</span>
                                    </button>

                                    {canRegister && (
                                        <p className="mt-1 text-center text-sm text-slate-500">
                                            Belum punya akun?{' '}
                                            <Link
                                                href={register()}
                                                tabIndex={6}
                                                className="font-semibold text-[#3B82F6] hover:underline"
                                            >
                                                Daftar gratis
                                            </Link>
                                        </p>
                                    )}

                                    <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                        Aman dengan enkripsi end-to-end
                                    </p>
                                </>
                            )}
                        </Form>
                    </div>
                </section>
            </main>
        </>
    );
}

Login.layout = (page: ReactNode) => page;
