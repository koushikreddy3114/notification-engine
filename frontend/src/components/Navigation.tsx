'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Send, Clock, ListOrdered, Activity, FileText } from 'lucide-react';

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Simulator', href: '/simulator', icon: Send },
    { name: 'LATER Queue', href: '/queue', icon: Clock },
    { name: 'Rules Manager', href: '/rules', icon: ListOrdered },
    { name: 'Audit Log', href: '/audit', icon: FileText },
    { name: 'Metrics', href: '/metrics', icon: Activity },
];

export function Navigation() {
    const pathname = usePathname();

    // Hide nav on login page
    if (pathname === '/') return null;

    return (
        <div className="w-72 bg-zinc-950/80 backdrop-blur-xl border-r border-zinc-900/50 text-white min-h-screen flex flex-col hidden md:flex shadow-2xl relative z-10">
            <div className="p-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <Activity className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent bg-300% animate-gradient">
                        PriorityEngine
                    </h1>
                </div>
                <div className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase ml-11">Production Hub</div>
            </div>
            <nav className="flex-1 px-4 space-y-2 mt-6">
                {navItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center px-4 py-3.5 text-sm font-medium rounded-xl transition-all duration-200 group ${isActive
                                ? 'bg-gradient-to-r from-indigo-500/15 to-purple-500/5 text-indigo-300 border border-indigo-500/10 shadow-sm'
                                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200 border border-transparent'
                                }`}
                        >
                            <item.icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-400'}`} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
            <div className="p-6 m-4 mt-auto rounded-2xl bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-sm">
                <div className="text-xs font-semibold tracking-wider text-zinc-500 uppercase mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    Backend Target
                </div>
                <div className="text-xs font-mono bg-zinc-950 p-2.5 rounded-lg text-emerald-400 truncate border border-emerald-900/30 shadow-inner">
                    {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}
                </div>
            </div>
        </div>
    );
}
