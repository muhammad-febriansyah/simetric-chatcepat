import { Link } from '@inertiajs/react';
import {
    BarChart3,
    FileText,
    HelpCircle,
    LayoutDashboard,
    LogOut,
    MessageSquare,
    Plug,
    Send,
    Settings,
    Tag,
    UserPlus,
    Users,
    Zap,
} from 'lucide-react';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    useSidebar,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

type NavLeaf = {
    id: string;
    icon: typeof LayoutDashboard;
    label: string;
    href: string;
    badge?: number;
    dot?: 'ok' | 'warn' | 'err';
};

type NavSection = { label: string; items: NavLeaf[] };

const sections: NavSection[] = [
    {
        label: 'MENU UTAMA',
        items: [
            { id: 'inbox', icon: MessageSquare, label: 'Inbox', href: '#', badge: 12 },
            { id: 'kontak', icon: Users, label: 'Kontak', href: '#' },
            { id: 'broadcast', icon: Send, label: 'Broadcast', href: '#' },
            { id: 'otomasi', icon: Zap, label: 'Otomasi', href: '#' },
            { id: 'template', icon: FileText, label: 'Template', href: '#' },
        ],
    },
    {
        label: 'ANALITIK',
        items: [
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', href: dashboard().url },
            { id: 'laporan', icon: BarChart3, label: 'Laporan', href: '#' },
        ],
    },
    {
        label: 'PENGATURAN',
        items: [
            { id: 'channel', icon: Plug, label: 'Channel', href: '#', dot: 'ok' },
            { id: 'tim', icon: UserPlus, label: 'Tim', href: '#' },
            { id: 'tag', icon: Tag, label: 'Tag & Label', href: '#' },
            { id: 'settings', icon: Settings, label: 'Pengaturan', href: '#' },
        ],
    },
];

const dotColors: Record<NonNullable<NavLeaf['dot']>, string> = {
    ok: 'bg-emerald-500',
    warn: 'bg-amber-500',
    err: 'bg-rose-500',
};

export function AppSidebar() {
    const { state } = useSidebar();
    const collapsed = state === 'collapsed';
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-slate-200 bg-white"
        >
            <SidebarHeader className="border-b border-slate-200 bg-white p-3">
                <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#1E2A78] to-[#3B82F6] text-sm font-bold text-white">
                        TS
                    </span>
                    {!collapsed && (
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-semibold text-slate-900">
                                    Toko Sembako Maju
                                </span>
                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                                    Pro
                                </span>
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">
                                3/5 channel terhubung
                            </div>
                        </div>
                    )}
                </div>
            </SidebarHeader>

            <SidebarContent className="bg-white px-2 py-3">
                <nav className="flex flex-col gap-5">
                    {sections.map((sec) => (
                        <div key={sec.label} className="flex flex-col gap-1">
                            {!collapsed && (
                                <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-400">
                                    {sec.label}
                                </div>
                            )}
                            <ul className="flex flex-col gap-0.5">
                                {sec.items.map((it) => {
                                    const Ico = it.icon;
                                    const active = isCurrentUrl(it.href);
                                    return (
                                        <li key={it.id}>
                                            <Link
                                                href={it.href}
                                                title={collapsed ? it.label : undefined}
                                                aria-current={active ? 'page' : undefined}
                                                className={cn(
                                                    'group relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none',
                                                    active
                                                        ? 'bg-gradient-to-r from-blue-50 to-blue-100/40 text-[#1E2A78] shadow-sm'
                                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                                )}
                                            >
                                                {active && (
                                                    <span className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-full bg-[#3B82F6]" />
                                                )}
                                                <Ico
                                                    className={cn(
                                                        'h-[18px] w-[18px] shrink-0',
                                                        active
                                                            ? 'text-[#3B82F6]'
                                                            : 'text-slate-500 group-hover:text-slate-700',
                                                    )}
                                                />
                                                {!collapsed && (
                                                    <span className="flex-1 truncate">
                                                        {it.label}
                                                    </span>
                                                )}
                                                {!collapsed &&
                                                    it.badge != null && (
                                                        <span className="ml-auto rounded-full bg-[#3B82F6] px-2 py-0.5 text-[10px] font-bold text-white">
                                                            {it.badge}
                                                        </span>
                                                    )}
                                                {it.dot && (
                                                    <>
                                                        <span
                                                            aria-hidden
                                                            className={cn(
                                                                'ml-auto h-2 w-2 rounded-full',
                                                                dotColors[it.dot],
                                                                collapsed && 'absolute top-1.5 right-1.5 ml-0',
                                                            )}
                                                        />
                                                        <span className="sr-only">
                                                            {it.dot === 'ok'
                                                                ? 'Terhubung'
                                                                : it.dot === 'warn'
                                                                  ? 'Peringatan'
                                                                  : 'Bermasalah'}
                                                        </span>
                                                    </>
                                                )}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200 bg-white p-3">
                {!collapsed && (
                    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-600">
                                Pesan terkirim
                            </span>
                            <span className="font-semibold text-slate-900">
                                1.234 / 5.000
                            </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#1E2A78] to-[#3B82F6]"
                                style={{ width: '24.7%' }}
                            />
                        </div>
                        <button
                            type="button"
                            className="mt-3 w-full rounded-lg border border-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#3B82F6] transition hover:bg-[#3B82F6] hover:text-white"
                        >
                            Upgrade Paket
                        </button>
                    </div>
                )}
                <div
                    className={cn(
                        'flex gap-2',
                        collapsed ? 'flex-col items-center' : 'mt-2 justify-center',
                    )}
                >
                    <button
                        type="button"
                        title="Bantuan"
                        aria-label="Bantuan"
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none"
                    >
                        <HelpCircle className="h-[18px] w-[18px]" />
                    </button>
                    <button
                        type="button"
                        title="Logout"
                        aria-label="Logout"
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none"
                    >
                        <LogOut className="h-[18px] w-[18px]" />
                    </button>
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
