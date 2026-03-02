'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Rule } from '@/types';
import { ListOrdered, Plus, Trash2 } from 'lucide-react';

export default function RulesPage() {
    const [rules, setRules] = useState<Rule[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const [newRule, setNewRule] = useState({
        name: 'High Priority App Crash',
        condition_json: '{"event_type": "app_crash"}',
        action: 'FORCE_NOW',
        priority_boost: 100,
        active: true
    });

    useEffect(() => {
        fetchRules();
    }, []);

    const fetchRules = async () => {
        try {
            const data = await api.getRules();
            setRules(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload: Rule = {
                name: newRule.name,
                condition_json: JSON.parse(newRule.condition_json),
                action: newRule.action,
                priority_boost: newRule.priority_boost,
                active: newRule.active
            };
            await api.createRule(payload);
            setShowForm(false);
            fetchRules();
        } catch (err) {
            alert('Failed to construct rule. Ensure condition is valid JSON.');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this rule?')) return;
        try {
            await api.deleteRule(id);
            fetchRules();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="p-8 md:p-12 max-w-6xl mx-auto space-y-10 min-h-screen">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-zinc-800/50">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">Dynamic Rules Management</h1>
                    <p className="text-zinc-400 text-lg">Create operator overrides that bypass AI classification during emergencies or known spam waves.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/30 px-5 py-2.5 rounded-xl font-semibold tracking-wide flex items-center transition-all duration-300 shadow-lg shrink-0"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Rule
                </button>
            </div>

            {showForm && (
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                    <h2 className="text-xl font-bold text-white mb-6 tracking-tight relative z-10">Create Overriding Rule</h2>
                    <form onSubmit={handleCreate} className="space-y-6 relative z-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Human Readable Name</label>
                                <input
                                    type="text"
                                    value={newRule.name}
                                    onChange={e => setNewRule({ ...newRule, name: e.target.value })}
                                    className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Action Override</label>
                                <select
                                    value={newRule.action}
                                    onChange={e => setNewRule({ ...newRule, action: e.target.value })}
                                    className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner appearance-none"
                                >
                                    <option value="FORCE_NOW">FORCE_NOW (Skip AI)</option>
                                    <option value="FORCE_NEVER">FORCE_NEVER (Drop / Blocklist)</option>
                                    <option value="PRIORITY_BOOST">PRIORITY_BOOST (Increase Score)</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Condition Predictate (JSON Object)</label>
                            <textarea
                                rows={3}
                                value={newRule.condition_json}
                                onChange={e => setNewRule({ ...newRule, condition_json: e.target.value })}
                                className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono text-sm transition-all shadow-inner resize-none"
                            />
                        </div>

                        <div className="flex justify-end space-x-4 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-6 py-2.5 bg-zinc-800/50 text-zinc-300 rounded-xl hover:bg-zinc-800 transition-colors font-medium border border-transparent"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors font-semibold shadow-lg shadow-indigo-500/20"
                            >
                                Save Rule
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    </div>
                ) : rules.length === 0 ? (
                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-16 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-zinc-800/50 rounded-full flex items-center justify-center mb-6">
                            <ListOrdered className="w-10 h-10 text-zinc-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-zinc-300 mb-2">No active rules</h3>
                        <p className="text-zinc-500 max-w-md">All events will be routed primarily using AI inference and automated deduplication.</p>
                    </div>
                ) : rules.map((rule) => (
                    <div key={rule.id || rule._id} className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-800/80 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-zinc-800/40 transition-colors group">
                        <div className="flex-1">
                            <div className="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4 mb-4 md:mb-2">
                                <h3 className="text-xl font-bold text-white tracking-tight">{rule.name}</h3>
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-black tracking-widest uppercase ${rule.action.includes('NOW') ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                    rule.action.includes('NEVER') ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                        'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                    }`}>
                                    {rule.action}
                                </span>
                            </div>
                            <div className="font-mono text-xs text-zinc-400 bg-zinc-950/80 p-3 rounded-xl border border-zinc-800/80 shadow-inner overflow-x-auto">
                                {JSON.stringify(rule.condition_json)}
                            </div>
                        </div>

                        <button
                            onClick={() => handleDelete(rule.id || rule._id || '')}
                            className="p-3 text-zinc-500 hover:text-rose-400 hover:bg-rose-400/10 rounded-xl transition-all self-start md:self-center opacity-70 group-hover:opacity-100"
                            title="Delete Rule"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
