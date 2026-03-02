'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { DashboardStats } from '@/types';
import { Activity, AlertTriangle, CheckCircle, Clock, Zap } from 'lucide-react';

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await api.getDashboardStats();
                setStats(data);
                setError(null);
            } catch (err: any) {
                console.error(err);
                setError('Failed to connect to backend.');
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 5000); // 5 sec auto refresh
        return () => clearInterval(interval);
    }, []);

    const healthColor = {
        ONLINE: 'text-green-400',
        DEGRADED: 'text-yellow-400',
        OFFLINE: 'text-red-400',
    };

    const circuitColor = {
        CLOSED: 'text-green-400',
        HALF_OPEN: 'text-yellow-400',
        OPEN: 'text-red-400',
    };

    return (
        <div className="p-8 md:p-12 max-w-7xl mx-auto space-y-10 min-h-screen">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-zinc-800/50">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">Command Center</h1>
                    <p className="text-zinc-400 text-lg">Real-time metrics on ingestion, queuing, and AI decisions.</p>
                </div>
                <div className="flex items-center space-x-3 text-sm bg-zinc-900/80 px-5 py-2.5 border border-zinc-800 rounded-full shadow-lg backdrop-blur-md shrink-0">
                    <div className={`w-2.5 h-2.5 rounded-full ${error ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.6)]' : 'bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.6)]'}`}></div>
                    <span className={`font-medium tracking-wide text-xs uppercase ${error ? 'text-rose-400' : 'text-zinc-300'}`}>
                        {error ? error : 'Live Updating (5s)'}
                    </span>
                </div>
            </div>

            {!stats && !error ? (
                <div className="flex justify-center py-32">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                        <div className="w-16 h-16 border-4 border-purple-500/20 border-b-purple-500 rounded-full animate-spin absolute inset-0 style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}"></div>
                    </div>
                </div>
            ) : stats ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    {/* AI Health Banner */}
                    <div className="bg-gradient-to-r from-zinc-900 to-zinc-900/50 border border-zinc-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                        <div className="flex items-center space-x-5 relative z-10">
                            <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80 shadow-inner">
                                <Activity className={`w-8 h-8 ${healthColor[stats.ai_health.status]}`} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white mb-1 tracking-tight">AI Classification Engine</h3>
                                <p className="text-sm font-medium text-zinc-400">
                                    Failures: <span className="text-zinc-200">{stats.ai_health.failure_count}</span> <span className="mx-2 text-zinc-700">|</span>
                                    Last Error: <span className="text-zinc-200">{stats.ai_health.last_failure_time ? new Date(stats.ai_health.last_failure_time).toLocaleTimeString() : 'None'}</span>
                                </p>
                            </div>
                        </div>
                        <div className="text-left md:text-right w-full md:w-auto p-4 md:p-0 bg-zinc-950/50 md:bg-transparent rounded-xl md:rounded-none relative z-10">
                            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">Circuit Breaker State</div>
                            <div className={`text-2xl font-black tracking-tight ${circuitColor[stats.ai_health.circuit_state]} flex items-center md:justify-end gap-2`}>
                                {stats.ai_health.circuit_state === 'CLOSED' && <div className="w-2 h-2 rounded-full bg-green-500"></div>}
                                {stats.ai_health.circuit_state}
                            </div>
                            <div className="text-sm font-medium text-zinc-400 mt-1">
                                {stats.ai_health.status === 'ONLINE' ? 'Operating nominally' : 'Rule fallback active'}
                            </div>
                        </div>
                    </div>

                    {/* Core Metrics Deck */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-6 xl:p-8 relative overflow-hidden group hover:bg-zinc-800/50 transition-colors">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap className="w-24 h-24 text-indigo-400 -mr-6 -mt-6" />
                            </div>
                            <div className="flex items-center justify-between mb-6 relative z-10">
                                <h3 className="text-zinc-400 font-semibold tracking-wide text-xs uppercase">Total Processed</h3>
                                <div className="p-2 bg-indigo-500/10 rounded-lg">
                                    <Zap className="w-5 h-5 text-indigo-400" />
                                </div>
                            </div>
                            <div className="text-5xl font-black text-white mb-2 tracking-tighter relative z-10">{stats.total_events}</div>
                            <p className="text-sm font-medium text-zinc-500 relative z-10 block">Events ingested</p>
                        </div>

                        <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-6 xl:p-8 relative overflow-hidden group hover:border-emerald-500/30 transition-all shadow-[0_0_0_rgba(16,185,129,0)] hover:shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <CheckCircle className="w-24 h-24 text-emerald-400 -mr-6 -mt-6" />
                            </div>
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                            <div className="flex items-center justify-between mb-6 relative z-10">
                                <h3 className="text-zinc-400 font-semibold tracking-wide text-xs uppercase">NOW Decisions</h3>
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                                </div>
                            </div>
                            <div className="text-5xl font-black text-white mb-2 tracking-tighter relative z-10">{stats.now_count}</div>
                            <p className="text-sm font-medium text-zinc-500 relative z-10">Immediate dispatch</p>
                        </div>

                        <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-6 xl:p-8 relative overflow-hidden group hover:border-blue-500/30 transition-all shadow-[0_0_0_rgba(59,130,246,0)] hover:shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <Clock className="w-24 h-24 text-blue-400 -mr-6 -mt-6" />
                            </div>
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                            <div className="flex items-center justify-between mb-6 relative z-10">
                                <h3 className="text-zinc-400 font-semibold tracking-wide text-xs uppercase">LATER Deferrals</h3>
                                <div className="p-2 bg-blue-500/10 rounded-lg">
                                    <Clock className="w-5 h-5 text-blue-400" />
                                </div>
                            </div>
                            <div className="text-5xl font-black text-white mb-2 tracking-tighter relative z-10">{stats.later_count}</div>
                            <p className="text-sm font-medium text-zinc-500 relative z-10">Resting in queue</p>
                        </div>

                        <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-6 xl:p-8 relative overflow-hidden group hover:border-rose-500/30 transition-all shadow-[0_0_0_rgba(244,63,94,0)] hover:shadow-[0_0_20px_rgba(244,63,94,0.1)]">
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <AlertTriangle className="w-24 h-24 text-rose-400 -mr-6 -mt-6" />
                            </div>
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-orange-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                            <div className="flex items-center justify-between mb-6 relative z-10">
                                <h3 className="text-zinc-400 font-semibold tracking-wide text-xs uppercase">NEVER Drops</h3>
                                <div className="p-2 bg-rose-500/10 rounded-lg">
                                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                                </div>
                            </div>
                            <div className="text-5xl font-black text-white mb-2 tracking-tighter relative z-10">{stats.never_count}</div>
                            <p className="text-sm font-medium text-zinc-500 relative z-10">Filtered duplicates</p>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
