import { useEffect, useMemo, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import {
    Calendar,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    Clock,
    Inbox,
    MessageSquare,
    Plug,
    Send,
    Tag,
    TrendingDown,
    TrendingUp,
    UserPlus,
    Zap,
} from 'lucide-react';
import { DataTable } from '@/components/data-table/data-table';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

const cleanIDR = (n: number | string) =>
    typeof n === 'number' ? n.toLocaleString('id-ID') : n;

const channels = {
    whatsapp: { name: 'WhatsApp', color: '#25D366' },
    instagram: { name: 'Instagram', color: '#E1306C' },
    messenger: { name: 'Messenger', color: '#1877F2' },
    telegram: { name: 'Telegram', color: '#229ED9' },
};

type StatItem = {
    id: string;
    label: string;
    num: number | string;
    suffix?: string;
    trend: number;
    trendUp: boolean;
    icon: typeof MessageSquare;
    color: string;
    spark: number[];
};

const STATS: StatItem[] = [
    {
        id: 'msgs',
        label: 'Pesan Hari Ini',
        num: 1234,
        suffix: '',
        trend: 12.5,
        trendUp: true,
        icon: MessageSquare,
        color: '#3B82F6',
        spark: [22, 28, 26, 34, 40, 52, 64],
    },
    {
        id: 'active',
        label: 'Percakapan Aktif',
        num: 87,
        suffix: '',
        trend: 4.2,
        trendUp: true,
        icon: Inbox,
        color: '#10B981',
        spark: [70, 72, 75, 80, 78, 84, 87],
    },
    {
        id: 'resp',
        label: 'Waktu Respon Rata-rata',
        num: '2m 34s',
        suffix: '',
        trend: 8.1,
        trendUp: false,
        icon: Clock,
        color: '#F59E0B',
        spark: [180, 165, 170, 160, 155, 150, 154],
    },
    {
        id: 'res',
        label: 'Tingkat Resolusi',
        num: '94.2',
        suffix: '%',
        trend: 1.8,
        trendUp: true,
        icon: CheckCircle2,
        color: '#8B5CF6',
        spark: [90, 91, 92, 93, 92, 94, 94.2],
    },
];

const CHANNEL_VOLUMES = [
    { ch: 'whatsapp' as const, value: 4280 },
    { ch: 'instagram' as const, value: 1860 },
    { ch: 'messenger' as const, value: 1240 },
    { ch: 'telegram' as const, value: 720 },
];

type TeamRow = {
    rank: number;
    name: string;
    color: string;
    convs: number;
    response: string;
    csat: number;
};

const TEAM: TeamRow[] = [
    { rank: 1, name: 'Budi Santoso', color: '#3B82F6', convs: 47, response: '1m 12s', csat: 4.9 },
    { rank: 2, name: 'Dewi Rahayu', color: '#EC4899', convs: 41, response: '1m 38s', csat: 4.8 },
    { rank: 3, name: 'Ari Rizki', color: '#10B981', convs: 38, response: '2m 04s', csat: 4.7 },
    { rank: 4, name: 'Sari Indah', color: '#F59E0B', convs: 32, response: '2m 21s', csat: 4.6 },
    { rank: 5, name: 'Maya Putri', color: '#8B5CF6', convs: 28, response: '2m 45s', csat: 4.5 },
];

type ActivityType =
    | 'resolved'
    | 'channel'
    | 'broadcast'
    | 'tag'
    | 'team'
    | 'automation';

const ACTIVITY: { id: number; type: ActivityType; text: string; time: string }[] = [
    { id: 1, type: 'resolved', text: 'Budi menyelesaikan percakapan dengan Andi P.', time: '2m lalu' },
    { id: 2, type: 'channel', text: 'Channel Instagram terhubung kembali', time: '18m lalu' },
    { id: 3, type: 'broadcast', text: "Broadcast 'Promo Akhir Pekan' terkirim ke 234 kontak", time: '1j lalu' },
    { id: 4, type: 'tag', text: "Tag 'VIP' ditambahkan ke Dewi Lestari", time: '2j lalu' },
    { id: 5, type: 'team', text: 'Sari Indah bergabung sebagai agent', time: 'Kemarin' },
    { id: 6, type: 'automation', text: "Otomasi 'Salam Pembuka' dijalankan 47x", time: 'Kemarin' },
];

const ACT_META: Record<
    ActivityType,
    { icon: typeof CheckCircle2; bg: string; fg: string }
> = {
    resolved: { icon: CheckCircle2, bg: 'bg-emerald-100', fg: 'text-emerald-600' },
    channel: { icon: Plug, bg: 'bg-blue-100', fg: 'text-blue-600' },
    broadcast: { icon: Send, bg: 'bg-violet-100', fg: 'text-violet-600' },
    tag: { icon: Tag, bg: 'bg-amber-100', fg: 'text-amber-600' },
    team: { icon: UserPlus, bg: 'bg-pink-100', fg: 'text-pink-600' },
    automation: { icon: Zap, bg: 'bg-cyan-100', fg: 'text-cyan-600' },
};

function Sparkline({
    data,
    color,
    w = 80,
    h = 28,
}: {
    data: number[];
    color: string;
    w?: number;
    h?: number;
}) {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const stepX = w / (data.length - 1);
    const points = data
        .map((v, i) => `${i * stepX},${h - ((v - min) / range) * h}`)
        .join(' ');
    return (
        <svg width={w} height={h} aria-hidden>
            <polyline
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
            />
        </svg>
    );
}

function StatCard({ s }: { s: StatItem }) {
    const Ico = s.icon;
    const Trend = s.trendUp ? TrendingUp : TrendingDown;
    const trendColor = s.trendUp ? 'text-emerald-500' : 'text-rose-500';
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between">
                <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ background: s.color + '1F', color: s.color }}
                >
                    <Ico className="h-5 w-5" style={{ color: s.color }} />
                </span>
                <Sparkline data={s.spark} color={s.color} />
            </div>
            <div className="mt-4 text-sm font-medium text-slate-500">
                {s.label}
            </div>
            <div className="mt-1 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-[#1E2A78]">
                    {typeof s.num === 'number' ? cleanIDR(s.num) : s.num}
                </span>
                {s.suffix && (
                    <span className="text-lg font-semibold text-slate-400">
                        {s.suffix}
                    </span>
                )}
            </div>
            <div className={cn('mt-2 flex items-center gap-1 text-xs font-medium', trendColor)}>
                <Trend className="h-3.5 w-3.5" />
                <span>
                    {s.trendUp ? '+' : ''}
                    {s.trend}%
                </span>
                <span className="ml-1 font-normal text-slate-400">
                    dari kemarin
                </span>
            </div>
        </div>
    );
}

function ChannelVolumeChart() {
    const data = CHANNEL_VOLUMES;
    const max = Math.max(...data.map((d) => d.value));
    const yTicks = 5;
    const step = Math.ceil(max / yTicks / 500) * 500;
    const yMax = step * yTicks;

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-base font-semibold text-[#1E2A78]">
                        Volume Pesan per Channel
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        7 hari terakhir
                    </p>
                </div>
                <button className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50">
                    7 Hari <ChevronDown className="h-3 w-3" />
                </button>
            </div>

            <div className="mt-6 flex gap-3">
                <div className="flex h-56 flex-col justify-between text-[10px] text-slate-400">
                    {[...Array(yTicks + 1)].map((_, i) => (
                        <span key={i}>{cleanIDR(yMax - i * step)}</span>
                    ))}
                </div>
                <div className="relative flex-1">
                    {[...Array(yTicks + 1)].map((_, i) => (
                        <span
                            key={i}
                            className="absolute right-0 left-0 h-px bg-slate-100"
                            style={{ top: `${(i / yTicks) * 100}%` }}
                        />
                    ))}
                    <div className="relative flex h-56 items-end justify-around gap-3">
                        {data.map((d) => {
                            const ch = channels[d.ch];
                            const pct = (d.value / yMax) * 100;
                            const label = `${ch.name}: ${cleanIDR(d.value)} pesan`;
                            return (
                                <button
                                    type="button"
                                    key={d.ch}
                                    aria-label={label}
                                    title={label}
                                    className="group relative flex w-full max-w-[64px] cursor-default flex-col items-center justify-end focus-visible:outline-none"
                                >
                                    <div className="pointer-events-none absolute -top-7 rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                                        {cleanIDR(d.value)}
                                    </div>
                                    <div
                                        className="w-full rounded-t-lg transition-all group-hover:brightness-110 group-focus-visible:ring-2 group-focus-visible:ring-[#3B82F6] group-focus-visible:ring-offset-2"
                                        style={{
                                            height: `${pct}%`,
                                            background: `linear-gradient(180deg, ${ch.color}, ${ch.color}CC)`,
                                        }}
                                    />
                                </button>
                            );
                        })}
                    </div>
                    <div className="mt-3 flex justify-around gap-3">
                        {data.map((d) => (
                            <div
                                key={d.ch}
                                className="flex w-full max-w-[64px] items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500"
                            >
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ background: channels[d.ch].color }}
                                />
                                <span className="truncate">
                                    {channels[d.ch].name}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ChannelDonut() {
    const data = CHANNEL_VOLUMES;
    const total = data.reduce((a, b) => a + b.value, 0);
    const R = 70;
    const C = 2 * Math.PI * R;
    let offset = 0;

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
                <h3 className="text-base font-semibold text-[#1E2A78]">
                    Distribusi Channel
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                    Total {cleanIDR(total)} pesan
                </p>
            </div>

            <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-around">
                <svg
                    width="200"
                    height="200"
                    viewBox="0 0 200 200"
                    role="img"
                    aria-label={`Distribusi channel: ${data
                        .map(
                            (d) =>
                                `${channels[d.ch].name} ${Math.round(
                                    (d.value / total) * 100,
                                )}%`,
                        )
                        .join(', ')}`}
                >
                    <circle
                        cx="100"
                        cy="100"
                        r={R}
                        fill="none"
                        stroke="#F1F5F9"
                        strokeWidth="22"
                    />
                    {data.map((d) => {
                        const len = (d.value / total) * C;
                        const ch = channels[d.ch];
                        const dash = `${len} ${C - len}`;
                        const el = (
                            <circle
                                key={d.ch}
                                cx="100"
                                cy="100"
                                r={R}
                                fill="none"
                                stroke={ch.color}
                                strokeWidth="22"
                                strokeDasharray={dash}
                                strokeDashoffset={-offset}
                                strokeLinecap="butt"
                                transform="rotate(-90 100 100)"
                            />
                        );
                        offset += len;
                        return el;
                    })}
                    <text
                        x="100"
                        y="96"
                        textAnchor="middle"
                        fontSize="14"
                        fill="#64748B"
                        fontWeight="500"
                    >
                        Total
                    </text>
                    <text
                        x="100"
                        y="118"
                        textAnchor="middle"
                        fontSize="22"
                        fill="#1E2A78"
                        fontWeight="700"
                    >
                        {cleanIDR(total)}
                    </text>
                </svg>

                <ul className="flex flex-col gap-2 text-sm">
                    {data.map((d) => (
                        <li
                            key={d.ch}
                            className="grid grid-cols-[16px_1fr_auto_auto] items-center gap-3"
                        >
                            <span
                                className="h-3 w-3 rounded-sm"
                                style={{ background: channels[d.ch].color }}
                            />
                            <span className="text-slate-700">
                                {channels[d.ch].name}
                            </span>
                            <span className="text-right font-semibold text-slate-900">
                                {cleanIDR(d.value)}
                            </span>
                            <span className="text-right text-xs text-slate-400">
                                {Math.round((d.value / total) * 100)}%
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

function Avatar({
    name,
    color,
    size = 32,
}: {
    name: string;
    color: string;
    size?: number;
}) {
    const initials = name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
    return (
        <span
            className="inline-flex shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ background: color, width: size, height: size }}
        >
            {initials}
        </span>
    );
}

const teamColumns: ColumnDef<TeamRow>[] = [
    {
        id: 'rank',
        header: '#',
        accessorKey: 'rank',
        enableSorting: false,
        cell: ({ row }) => {
            const rank = row.original.rank;
            return (
                <span
                    className={cn(
                        'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
                        rank === 1 && 'bg-amber-100 text-amber-700',
                        rank === 2 && 'bg-slate-200 text-slate-700',
                        rank === 3 && 'bg-orange-100 text-orange-700',
                        rank > 3 && 'bg-slate-100 text-slate-500',
                    )}
                >
                    {rank}
                </span>
            );
        },
    },
    {
        id: 'agent',
        header: 'Agent',
        accessorKey: 'name',
        cell: ({ row }) => (
            <span className="flex items-center gap-2.5">
                <Avatar
                    name={row.original.name}
                    color={row.original.color}
                    size={32}
                />
                <span className="truncate text-sm font-medium text-slate-800">
                    {row.original.name}
                </span>
            </span>
        ),
    },
    {
        id: 'convs',
        header: 'Percakapan',
        accessorKey: 'convs',
        cell: ({ row }) => (
            <span className="text-sm font-semibold text-slate-700">
                {row.original.convs}
            </span>
        ),
    },
    {
        id: 'response',
        header: 'Respon',
        accessorKey: 'response',
        cell: ({ row }) => (
            <span className="font-mono text-sm text-slate-600">
                {row.original.response}
            </span>
        ),
    },
    {
        id: 'csat',
        header: 'CSAT',
        accessorKey: 'csat',
        cell: ({ row }) => (
            <span className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700">
                    {row.original.csat}
                </span>
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                    <span
                        className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500"
                        style={{ width: `${(row.original.csat / 5) * 100}%` }}
                    />
                </span>
            </span>
        ),
    },
];

function TopPerformers() {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-base font-semibold text-brand">
                        Top Performer Tim
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Berdasarkan resolusi minggu ini
                    </p>
                </div>
                <button className="flex items-center gap-1 text-xs font-semibold text-brand-accent hover:underline">
                    Lihat Semua <ChevronRight className="h-3 w-3" />
                </button>
            </div>

            <div className="mt-5">
                <DataTable
                    columns={teamColumns}
                    data={TEAM}
                    className="border-0"
                    emptyState="Belum ada data tim"
                />
            </div>
        </div>
    );
}

function ActivityFeed() {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-base font-semibold text-[#1E2A78]">
                        Aktivitas Terbaru
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span aria-hidden className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                        </span>
                        Live update
                    </p>
                </div>
                <button className="flex items-center gap-1 text-xs font-semibold text-[#3B82F6] hover:underline">
                    Lihat Semua <ChevronRight className="h-3 w-3" />
                </button>
            </div>
            <ul className="mt-5 flex flex-col gap-3">
                {ACTIVITY.map((a) => {
                    const meta = ACT_META[a.type];
                    const Ico = meta.icon;
                    return (
                        <li key={a.id} className="flex gap-3">
                            <span
                                className={cn(
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                                    meta.bg,
                                )}
                            >
                                <Ico className={cn('h-4 w-4', meta.fg)} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm leading-snug text-slate-700">
                                    {a.text}
                                </p>
                                <span className="text-xs text-slate-400">
                                    {a.time}
                                </span>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

const RANGES = [
    { id: 'today', label: 'Hari Ini' },
    { id: '7d', label: '7 Hari Terakhir' },
    { id: '30d', label: '30 Hari Terakhir' },
    { id: 'ytd', label: 'Tahun Berjalan' },
];

export default function Dashboard() {
    const [range, setRange] = useState('7d');
    const [open, setOpen] = useState(false);
    const rangeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }
        const handleClick = (e: MouseEvent) => {
            if (
                rangeRef.current &&
                !rangeRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    const today = useMemo(() => {
        return new Date().toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    }, []);

    const activeRange = RANGES.find((r) => r.id === range)!;

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 bg-slate-50 p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#1E2A78] sm:text-3xl">
                            Selamat Pagi, Budi!
                            <span
                                aria-hidden
                                className="inline-block animate-pulse motion-reduce:animate-none"
                            >
                                👋
                            </span>
                        </h1>
                        <p className="mt-1 text-sm text-slate-500 capitalize">
                            {today}
                        </p>
                    </div>
                    <div className="relative" ref={rangeRef}>
                        <button
                            type="button"
                            onClick={() => setOpen((o) => !o)}
                            aria-haspopup="listbox"
                            aria-expanded={open}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none"
                        >
                            <Calendar className="h-4 w-4 text-slate-500" />
                            <span>{activeRange.label}</span>
                            <ChevronDown className="h-4 w-4 text-slate-400" />
                        </button>
                        {open && (
                            <div
                                role="listbox"
                                className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                            >
                                {RANGES.map((r) => (
                                    <button
                                        key={r.id}
                                        type="button"
                                        role="option"
                                        aria-selected={r.id === range}
                                        onClick={() => {
                                            setRange(r.id);
                                            setOpen(false);
                                        }}
                                        className={cn(
                                            'block w-full min-h-11 px-3 py-2 text-left text-sm transition focus-visible:bg-slate-100 focus-visible:outline-none',
                                            r.id === range
                                                ? 'bg-blue-50 font-semibold text-[#1E2A78]'
                                                : 'text-slate-600 hover:bg-slate-50',
                                        )}
                                    >
                                        {r.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {STATS.map((s) => (
                        <StatCard key={s.id} s={s} />
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                    <ChannelVolumeChart />
                    <ChannelDonut />
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <TopPerformers />
                    <ActivityFeed />
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
