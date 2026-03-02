'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AuditLog } from '@/types';
import { FileText, Search } from 'lucide-react';

export default function AuditPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const data = await api.getAuditLogs();
            setLogs(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredLogs = logs.filter(log =>
        log.decision.toLowerCase().includes(filter.toLowerCase()) ||
        log.reason.toLowerCase().includes(filter.toLowerCase()) ||
        log.notification_id.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="p-8 md:p-12 max-w-6xl mx-auto space-y-10 min-h-screen">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-zinc-800/50">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">System Audit Logs</h1>
                    <p className="text-zinc-400 text-lg">Append-only chronological record of every prioritization decision.</p>
                </div>

                <div className="relative group shrink-0">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="w-5 h-5 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search IDs, decisions, rules..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="pl-12 pr-6 py-3 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-full text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-full md:w-80 shadow-inner transition-all hover:bg-zinc-900/90"
                    />
                </div>
            </div>

            <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl overflow-hidden shadow-2xl relative animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                {loading ? (
                    <div className="p-16 flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                        <div className="text-zinc-500 font-medium tracking-wide">Fetching audit records...</div>
                    </div>
                ) : filteredLogs.length === 0 ? (
                    <div className="p-24 flex flex-col items-center justify-center text-zinc-500">
                        <div className="w-20 h-20 bg-zinc-800/50 rounded-full flex items-center justify-center mb-6">
                            <FileText className="w-10 h-10 text-zinc-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-zinc-300 mb-2">No Records Found</h3>
                        <p className="text-zinc-500 max-w-sm text-center">No audit logs match your search criteria. Try adjusting your filters.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto relative z-10">
                        <table className="w-full text-left border-collapse min-w-[900px]">
                            <thead>
                                <tr className="bg-zinc-950/80 border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
                                    <th className="font-semibold p-5 pl-8">Timestamp</th>
                                    <th className="font-semibold p-5">Notification ID</th>
                                    <th className="font-semibold p-5">Decision</th>
                                    <th className="font-semibold p-5 w-1/3">Reasoning</th>
                                    <th className="font-semibold p-5">Mechanism</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-zinc-800/50">
                                {filteredLogs.map((log) => (
                                    <tr key={log.id || log._id} className="hover:bg-zinc-800/40 transition-colors group">
                                        <td className="p-5 pl-8 text-zinc-400 font-mono text-xs tabular-nums whitespace-nowrap">
                                            {new Date(log.timestamp).toLocaleString(undefined, {
                                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
                                            })}
                                        </td>
                                        <td className="p-5 font-mono text-xs text-indigo-400 group-hover:text-indigo-300 transition-colors">{log.notification_id.slice(-8)}</td>
                                        <td className="p-5">
                                            <span className={`inline-flex px-2.5 py-1 rounded bg-zinc-800 text-zinc-200 text-xs font-black tracking-widest uppercase ${log.decision === 'NOW' ? 'text-emerald-400 border border-emerald-500/20' :
                                                log.decision === 'NEVER' ? 'text-rose-400 border border-rose-500/20' :
                                                    'text-blue-400 border border-blue-500/20'
                                                }`}>
                                                {log.decision}
                                            </span>
                                        </td>
                                        <td className="p-5 text-zinc-300 max-w-sm">
                                            <div className="leading-relaxed">
                                                {log.reason}
                                                {log.rule_triggered && (
                                                    <div className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded inline-block mt-2 border border-indigo-500/20">RULE: {log.rule_triggered}</div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex gap-2">
                                                {log.ai_used ? (
                                                    <span className="px-2.5 py-1 rounded text-[10px] font-bold tracking-widest bg-purple-500/10 text-purple-400 border border-purple-500/20">AI INFERENCE</span>
                                                ) : log.fallback_used ? (
                                                    <span className="px-2.5 py-1 rounded text-[10px] font-bold tracking-widest bg-amber-500/10 text-amber-500 border border-amber-500/20">FALLBACK</span>
                                                ) : (
                                                    <span className="px-2.5 py-1 rounded text-[10px] font-bold tracking-widest bg-zinc-800 text-zinc-300 border border-zinc-700">DEDUPE / STATIC</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
