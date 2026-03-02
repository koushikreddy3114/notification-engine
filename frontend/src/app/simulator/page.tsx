'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { NotificationEventPayload } from '@/types';
import { Send, Terminal } from 'lucide-react';

export default function SimulatorPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const [formData, setFormData] = useState({
        event_type: 'server_alert',
        message: 'CPU usage exceeded 90%',
        priority_hint: 'HIGH',
        channel: 'SMS',
        dedupe_key: `dedupe_${Date.now()}`,
        metadata_json: '{"server_id": "us-east-1a", "metric": "cpu"}',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);
        try {
            const payload: NotificationEventPayload = {
                user_id: process.env.NEXT_PUBLIC_MOCK_USER_ID || 'user_123',
                event_type: formData.event_type,
                message: formData.message,
                source: 'simulator',
                priority_hint: formData.priority_hint,
                channel: formData.channel,
                dedupe_key: formData.dedupe_key,
                metadata: JSON.parse(formData.metadata_json),
            };

            const res = await api.submitEvent(payload);
            setResult({ status: 'success', data: res });
        } catch (err: any) {
            setResult({ status: 'error', data: err.response?.data || err.message });
        }
        setLoading(false);
    };

    const generateDedupe = () => {
        setFormData(prev => ({ ...prev, dedupe_key: `dedupe_${Date.now()}` }));
    };

    return (
        <div className="p-8 md:p-12 max-w-6xl mx-auto space-y-10 min-h-screen">
            <div className="border-b border-zinc-800/50 pb-6">
                <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">Event Simulator</h1>
                <p className="text-zinc-400 text-lg">Inject test events directly into the pipeline to observe classification routing.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Form */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <form onSubmit={handleSubmit} className="space-y-6 relative z-10">

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Event Type</label>
                                <input
                                    type="text"
                                    value={formData.event_type}
                                    onChange={e => setFormData({ ...formData, event_type: e.target.value })}
                                    className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all hover:bg-zinc-950/80 shadow-inner"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Channel</label>
                                <select
                                    value={formData.channel}
                                    onChange={e => setFormData({ ...formData, channel: e.target.value })}
                                    className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all hover:bg-zinc-950/80 shadow-inner appearance-none"
                                >
                                    <option value="EMAIL">EMAIL</option>
                                    <option value="SMS">SMS</option>
                                    <option value="PUSH">PUSH</option>
                                    <option value="IN_APP">IN_APP</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Message Content</label>
                            <textarea
                                rows={3}
                                value={formData.message}
                                onChange={e => setFormData({ ...formData, message: e.target.value })}
                                className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all hover:bg-zinc-950/80 shadow-inner resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Priority Hint</label>
                                <select
                                    value={formData.priority_hint}
                                    onChange={e => setFormData({ ...formData, priority_hint: e.target.value })}
                                    className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all hover:bg-zinc-950/80 shadow-inner appearance-none"
                                >
                                    <option value="LOW">LOW</option>
                                    <option value="NORMAL">NORMAL</option>
                                    <option value="HIGH">HIGH</option>
                                    <option value="URGENT">URGENT</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1 flex justify-between">
                                    <span>Dedupe Key</span>
                                    <button type="button" onClick={generateDedupe} className="text-indigo-400 hover:text-indigo-300 hover:underline transition-colors">Regenerate</button>
                                </label>
                                <input
                                    type="text"
                                    value={formData.dedupe_key}
                                    onChange={e => setFormData({ ...formData, dedupe_key: e.target.value })}
                                    className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono text-xs transition-all hover:bg-zinc-950/80 shadow-inner"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Metadata (JSON)</label>
                            <textarea
                                rows={2}
                                value={formData.metadata_json}
                                onChange={e => setFormData({ ...formData, metadata_json: e.target.value })}
                                className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono text-xs transition-all hover:bg-zinc-950/80 shadow-inner resize-none"
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold py-4 px-4 rounded-xl transition-all duration-300 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] disabled:opacity-70 transform hover:-translate-y-0.5 active:translate-y-0"
                            >
                                {loading ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Dispatching...
                                    </div>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5 mr-3" />
                                        Dispatch Event
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Console output */}
                <div className="bg-[#0c0c0e] border border-zinc-800/80 rounded-2xl overflow-hidden flex flex-col shadow-2xl relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-50"></div>
                    <div className="bg-zinc-900/40 border-b border-zinc-800/80 px-6 py-4 flex items-center">
                        <Terminal className="w-5 h-5 mr-3 text-zinc-400" />
                        <span className="text-sm font-semibold tracking-wide text-zinc-300 uppercase">Ingestion Response</span>
                    </div>
                    <div className="p-6 flex-1 overflow-auto font-mono text-sm leading-relaxed">
                        {!result ? (
                            <div className="flex items-center text-zinc-600 h-full">
                                <span className="animate-pulse">_ Waiting for payload injection...</span>
                            </div>
                        ) : (
                            <pre className={`${result.status === 'success' ? 'text-emerald-400' : 'text-rose-400'} whitespace-pre-wrap`}>
                                {JSON.stringify(result.data, null, 2)}
                            </pre>
                        )}

                        {result?.status === 'success' && (
                            <div className="mt-8 text-zinc-500 text-xs border-t border-zinc-800/50 pt-6">
                                <span className="text-indigo-400">INFO:</span> Ingestion is asynchronous and always returns 202 Accepted if structurally valid. Check the Audit Log or Dashboard for the final AI classification decision.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
