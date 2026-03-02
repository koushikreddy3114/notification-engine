'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { QueueItem } from '@/types';
import { Clock } from 'lucide-react';

export default function QueuePage() {
    const [items, setItems] = useState<QueueItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQueue();
        const interval = setInterval(fetchQueue, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const fetchQueue = async () => {
        try {
            const data = await api.getLaterQueue();
            setItems(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 md:p-12 max-w-6xl mx-auto space-y-10 min-h-screen">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-zinc-800/50">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">Deferred LATER Queue</h1>
                    <p className="text-zinc-400 text-lg">Events that lack immediate priority and wait for background scheduler validation.</p>
                </div>
                <div className="bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl px-5 py-3 flex items-center shadow-lg shrink-0">
                    <Clock className="w-5 h-5 text-blue-400 mr-3 animate-pulse" />
                    <span className="text-zinc-200 font-semibold tracking-wide"><span className="text-white">{items.length}</span> items enqueued</span>
                </div>
            </div>

            <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl overflow-hidden shadow-2xl relative animate-in fade-in slide-in-from-bottom-4 duration-700">
                {loading && items.length === 0 ? (
                    <div className="p-16 flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                        <div className="text-zinc-500 font-medium tracking-wide">Synchronizing queue state...</div>
                    </div>
                ) : items.length === 0 ? (
                    <div className="p-24 flex flex-col items-center justify-center text-zinc-500">
                        <div className="w-20 h-20 bg-zinc-800/50 rounded-full flex items-center justify-center mb-6">
                            <Clock className="w-10 h-10 text-zinc-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-zinc-300 mb-2">Queue is Empty</h3>
                        <p className="text-zinc-500 max-w-sm text-center">All deferred events have been processed or no new LATER events have been ingested.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="bg-zinc-950/80 border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
                                    <th className="font-semibold p-5 pl-8">ID</th>
                                    <th className="font-semibold p-5">Event Type</th>
                                    <th className="font-semibold p-5">Message</th>
                                    <th className="font-semibold p-5">Enqueued At</th>
                                    <th className="font-semibold p-5">Expires At</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-zinc-800/50">
                                {items.map((item) => (
                                    <tr key={item.id || item._id} className="hover:bg-zinc-800/40 transition-colors group">
                                        <td className="p-5 pl-8 font-mono text-xs text-zinc-500">{(item.id || item._id)?.slice(-8)}</td>
                                        <td className="p-5">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded bg-zinc-800 text-zinc-200 text-xs font-semibold whitespace-nowrap">
                                                {item.event_type}
                                            </span>
                                        </td>
                                        <td className="p-5 text-zinc-300 truncate max-w-[20rem] xl:max-w-md group-hover:text-white transition-colors">{item.message}</td>
                                        <td className="p-5 text-zinc-400 tabular-nums">
                                            {new Date(item.created_at).toLocaleString(undefined, {
                                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
                                            })}
                                        </td>
                                        <td className="p-5 text-indigo-400 font-medium tabular-nums">
                                            {item.expires_at ? new Date(item.expires_at).toLocaleString(undefined, {
                                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
                                            }) : <span className="text-zinc-500 italic">Pending calculation...</span>}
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
