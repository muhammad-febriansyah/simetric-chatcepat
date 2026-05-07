import { useCallback, useEffect, type ReactNode } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { CheckCircle2, Inbox, Mail, Users, Zap } from 'lucide-react';
import { z } from 'zod';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { ChatCepatLogo } from '@/components/shared/chatcepat-logo';
import { Mascot } from '@/components/shared/mascot';
import { LoadingButton } from '@/components/feedback/loading-button';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email wajib diisi')
        .email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    remember: z.boolean().optional().default(false),
});

type LoginInput = z.input<typeof loginSchema>;
type LoginValues = z.output<typeof loginSchema>;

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

function BrandShowcase() {
    const features = [
        { icon: <Inbox className="h-4 w-4 text-brand" />, label: 'Multi-channel messaging' },
        { icon: <Users className="h-4 w-4 text-brand" />, label: 'Tim kolaborasi real-time' },
        { icon: <Zap className="h-4 w-4 text-brand" />, label: 'Otomasi & chatbot' },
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
            <div className="pointer-events-none absolute top-1/4 left-10 h-3 w-3 animate-pulse rounded-full bg-white/40 motion-reduce:animate-none" />
            <div className="pointer-events-none absolute top-1/2 right-16 h-2 w-2 animate-pulse rounded-full bg-white/30 motion-reduce:animate-none" />
            <div className="pointer-events-none absolute bottom-1/4 left-1/3 h-2.5 w-2.5 animate-pulse rounded-full bg-white/30 motion-reduce:animate-none" />

            <div className="relative z-10">
                <ChatCepatLogo variant="white" size={40} />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center">
                <div className="relative">
                    <Mascot />
                    <div className="absolute -top-2 -left-6 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        <ChannelIcon channel="whatsapp" size={20} />
                    </div>
                    <div className="absolute -top-4 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        <ChannelIcon channel="instagram" size={20} />
                    </div>
                    <div className="absolute right-2 -bottom-2 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        <ChannelIcon channel="facebook" size={20} />
                    </div>
                    <div className="absolute -bottom-4 left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">
                        <ChannelIcon channel="telegram" size={20} />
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
    const page = usePage<{ errors: Record<string, string> }>();
    const serverErrors = page.props.errors;

    const form = useForm<LoginInput, undefined, LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
            remember: true,
        },
    });

    useEffect(() => {
        if (serverErrors?.email) {
            form.setError('email', { message: serverErrors.email });
        }
        if (serverErrors?.password) {
            form.setError('password', { message: serverErrors.password });
        }
    }, [serverErrors, form]);

    const { executeRecaptcha } = useGoogleReCaptcha();

    const getRecaptchaToken = useCallback(async (): Promise<string | null> => {
        if (!executeRecaptcha) {
            return null;
        }
        try {
            return await executeRecaptcha('login');
        } catch {
            return null;
        }
    }, [executeRecaptcha]);

    const onSubmit = form.handleSubmit(async (values) => {
        const token = await getRecaptchaToken();

        if (!token) {
            form.setError('email', {
                message: 'Verifikasi reCAPTCHA belum siap. Coba beberapa detik lagi.',
            });
            return;
        }

        router.post(
            store().url,
            {
                email: values.email,
                password: values.password,
                remember: values.remember ? '1' : '',
                recaptcha_token: token,
            },
            {
                onError: (errors) => {
                    if (errors.email) {
                        form.setError('email', { message: errors.email });
                    }
                    if (errors.password) {
                        form.setError('password', { message: errors.password });
                    }
                },
                onFinish: () => form.resetField('password'),
            },
        );
    });

    return (
        <>
            <Head title="Masuk" />
            <main className="grid min-h-svh w-full grid-cols-1 bg-slate-50 lg:grid-cols-[60fr_40fr]">
                <BrandShowcase />

                <section className="relative flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
                    <div className="lg:hidden mb-8 -mx-6 -mt-10 bg-gradient-to-br from-[#1E2A78] via-[#3B82F6] to-[#60A5FA] px-6 py-8">
                        <ChatCepatLogo variant="white" size={36} />
                    </div>

                    <div className="mx-auto w-full max-w-md">
                        <div className="mb-5 hidden lg:block">
                            <ChatCepatLogo variant="dark" size={36} />
                        </div>

                        <h2 className="text-2xl font-bold text-brand sm:text-3xl">
                            Selamat Datang Kembali{' '}
                            <span
                                aria-hidden
                                className="inline-block animate-pulse motion-reduce:animate-none"
                            >
                                👋
                            </span>
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Masuk ke akun ChatCepat Anda
                        </p>

                        {status && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-center text-sm font-medium text-emerald-600"
                            >
                                {status}
                            </div>
                        )}

                        <form
                            onSubmit={onSubmit}
                            className="mt-7 flex flex-col gap-5"
                            noValidate
                        >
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
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder="nama@email.com"
                                        aria-invalid={
                                            !!form.formState.errors.email
                                        }
                                        className="h-12 rounded-[10px] border-slate-200 bg-white pl-10 text-sm focus-visible:border-brand-accent focus-visible:ring-brand-accent/20"
                                        {...form.register('email')}
                                    />
                                </div>
                                <InputError
                                    message={form.formState.errors.email?.message}
                                />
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
                                            href={request().url}
                                            tabIndex={5}
                                            className="text-sm font-medium text-brand-accent hover:underline"
                                        >
                                            Lupa password?
                                        </Link>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Masukkan password Anda"
                                    aria-invalid={
                                        !!form.formState.errors.password
                                    }
                                    className="h-12 rounded-[10px] border-slate-200 bg-white text-sm"
                                    {...form.register('password')}
                                />
                                <InputError
                                    message={
                                        form.formState.errors.password?.message
                                    }
                                />
                            </div>

                            <Controller
                                control={form.control}
                                name="remember"
                                render={({ field }) => (
                                    <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-600">
                                        <Checkbox
                                            id="remember"
                                            checked={!!field.value}
                                            onCheckedChange={(v) =>
                                                field.onChange(v === true)
                                            }
                                            tabIndex={3}
                                        />
                                        <span>Ingat saya selama 30 hari</span>
                                    </label>
                                )}
                            />

                            <LoadingButton
                                type="submit"
                                tabIndex={4}
                                isLoading={form.formState.isSubmitting}
                                loadingText="Memproses..."
                                data-test="login-button"
                                className="h-12 w-full rounded-[10px] bg-gradient-to-br from-brand to-brand-accent text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:from-brand hover:to-brand-secondary hover:shadow-xl"
                            >
                                Masuk
                            </LoadingButton>

                            <div className="relative my-1 flex items-center gap-3 text-xs text-slate-400">
                                <span className="h-px flex-1 bg-slate-200" />
                                <span>atau lanjutkan dengan</span>
                                <span className="h-px flex-1 bg-slate-200" />
                            </div>

                            <a
                                href="/auth/google"
                                className="flex h-12 min-h-12 w-full items-center justify-center gap-3 rounded-[10px] border border-slate-200 bg-white text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:outline-none"
                            >
                                <GoogleIcon />
                                <span>Masuk dengan Google</span>
                            </a>

                            {canRegister && (
                                <p className="mt-1 text-center text-sm text-slate-500">
                                    Belum punya akun?{' '}
                                    <Link
                                        href={register().url}
                                        tabIndex={6}
                                        className="font-semibold text-brand-accent hover:underline"
                                    >
                                        Daftar gratis
                                    </Link>
                                </p>
                            )}

                            <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                Aman dengan enkripsi end-to-end
                            </p>
                        </form>
                    </div>
                </section>
            </main>
        </>
    );
}

Login.layout = (page: ReactNode) => <>{page}</>;
