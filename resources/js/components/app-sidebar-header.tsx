import { Link, usePage } from '@inertiajs/react';
import { Bell, HelpCircle, Search, Settings } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChatCepatLogo } from '@/components/shared/chatcepat-logo';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { Auth } from '@/types/auth';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

const tabs = [
    { id: 'dashboard', label: 'Dashboard', href: dashboard().url },
    { id: 'inbox', label: 'Inbox', href: '#' },
];

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const page = usePage<{ auth?: Auth }>();
    const getInitials = useInitials();
    const { isCurrentUrl } = useCurrentUrl();
    const user = page.props.auth?.user;

    return (
        <header className="sticky top-0 z-30 flex flex-col border-b border-slate-200 bg-white">
            <div className="flex h-16 items-center gap-3 px-4 md:px-6">
                <SidebarTrigger className="h-9 w-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700" />

                <nav className="hidden items-center gap-1 md:flex">
                    {tabs.map((tab) => {
                        const active = isCurrentUrl(tab.href);
                        return (
                            <Link
                                key={tab.id}
                                href={tab.href}
                                className={cn(
                                    'min-h-9 rounded-lg px-3 py-1.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none',
                                    active
                                        ? 'bg-[#DBEAFE] text-[#1E2A78]'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#1E2A78]',
                                )}
                            >
                                {tab.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mx-auto hidden w-full max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 lg:flex">
                    <Search className="h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Cari kontak, percakapan, atau pesan..."
                        aria-label="Pencarian global"
                        className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
                    />
                    <kbd
                        aria-hidden
                        className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
                    >
                        ⌘K
                    </kbd>
                </div>

                <div className="ml-auto flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Notifikasi (ada pesan baru)"
                        className="relative flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none"
                    >
                        <Bell className="h-5 w-5" />
                        <span
                            aria-hidden
                            className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"
                        />
                    </button>
                    <button
                        type="button"
                        aria-label="Bantuan"
                        className="hidden h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none sm:flex"
                    >
                        <HelpCircle className="h-5 w-5" />
                    </button>
                    <button
                        type="button"
                        aria-label="Pengaturan"
                        className="hidden h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none sm:flex"
                    >
                        <Settings className="h-5 w-5" />
                    </button>

                    <button
                        type="button"
                        aria-label="Tenant aktif"
                        className="ml-1 hidden items-center rounded-xl border border-slate-200 bg-white p-1 transition hover:border-slate-300 hover:bg-slate-50 lg:flex"
                    >
                        <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg">
                            <ChatCepatLogo size={36} withWordmark={false} />
                        </span>
                    </button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="relative ml-1 flex h-9 w-9 items-center justify-center rounded-full"
                            >
                                <Avatar className="h-9 w-9 overflow-hidden rounded-full ring-2 ring-blue-100">
                                    <AvatarImage
                                        src={user?.avatar}
                                        alt={user?.name}
                                    />
                                    <AvatarFallback className="rounded-full bg-gradient-to-br from-[#1E2A78] to-[#3B82F6] text-xs font-semibold text-white">
                                        {getInitials(user?.name ?? 'BS')}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end">
                            {user && <UserMenuContent user={user} />}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {breadcrumbs.length > 1 && (
                <div className="flex h-11 items-center border-t border-slate-100 bg-slate-50/50 px-4 md:px-6">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            )}
        </header>
    );
}
