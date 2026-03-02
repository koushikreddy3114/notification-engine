'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { DashboardStats } from '@/types';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

export default function MetricsPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await api.getDashboardStats();
                setStats(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchStats();
        const interval = setInterval(fetchStats, 10000);
        return () => clearInterval(interval);
    }, []);

    if (!stats) return (
        <div className="p-8 md:p-12 min-h-screen flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
            <div className="text-zinc-500 font-medium tracking-wide">Loading analytics engine...</div>
        </div>
    );

    const distributionData = [
        { name: 'NOW', value: stats.now_count, color: '#10b981' }, // emerald-500
        { name: 'LATER', value: stats.later_count, color: '#3b82f6' }, // blue-500
        { name: 'NEVER', value: stats.never_count, color: '#f43f5e' }, // rose-500
    ];

    // Dummy time series data for demonstration
    // In a real app, this would be fetched from the backend aggregating by hour
    const timeSeriesData = [
        { time: '08:00', events: Math.floor(stats.total_events * 0.1) },
        { time: '09:00', events: Math.floor(stats.total_events * 0.2) },
        { time: '10:00', events: Math.floor(stats.total_events * 0.4) },
        { time: '11:00', events: Math.floor(stats.total_events * 0.15) },
        { time: '12:00', events: Math.floor(stats.total_events * 0.1) },
        { time: '13:00', events: Math.floor(stats.total_events * 0.05) },
    ];

    return (
        <div className="p-8 md:p-12 max-w-7xl mx-auto space-y-10 min-h-screen">
            <div className="border-b border-zinc-800/50 pb-6">
                <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">System Analytics</h1>
                <p className="text-zinc-400 text-lg">Visual analytical overview of prioritization distributions and ingestion volume.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Pie Chart: Distribution */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-8 h-[28rem] flex flex-col items-center shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                    <h3 className="text-xl font-bold text-white mb-6 self-start tracking-tight relative z-10">Historical Decision Distribution</h3>
                    <ResponsiveContainer width="100%" height="100%" className="relative z-10">
                        <PieChart>
                            <Pie
                                data={distributionData}
                                cx="50%"
                                cy="50%"
                                innerRadius={90}
                                outerRadius={140}
                                paddingAngle={6}
                                dataKey="value"
                                stroke="none"
                            >
                                {distributionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#09090b', border: '1px solid rgba(63, 63, 70, 0.5)', borderRadius: '12px', color: '#fff', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                                itemStyle={{ color: '#e4e4e7', fontWeight: 600 }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex space-x-8 mt-6 pb-2 relative z-10">
                        {distributionData.map(d => (
                            <div key={d.name} className="flex items-center">
                                <div className="w-3.5 h-3.5 rounded-full mr-3 shadow-lg" style={{ backgroundColor: d.color, boxShadow: `0 0 10px ${d.color}60` }}></div>
                                <span className="text-sm font-semibold tracking-wide text-zinc-300">{d.name} <span className="text-zinc-500 font-mono ml-1">({d.value})</span></span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Line Chart: Event Volume */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-8 h-[28rem] flex flex-col shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>
                    <h3 className="text-xl font-bold text-white mb-8 tracking-tight relative z-10">Ingestion Volume (Trailing 6 Hours)</h3>
                    <ResponsiveContainer width="100%" height="100%" className="relative z-10">
                        <LineChart data={timeSeriesData} margin={{ top: 10, right: 20, bottom: 5, left: -20 }}>
                            <CartesianGrid strokeDasharray="4 4" stroke="rgba(63, 63, 70, 0.3)" vertical={false} />
                            <XAxis dataKey="time" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                            <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#09090b', border: '1px solid rgba(63, 63, 70, 0.5)', borderRadius: '12px', color: '#fff', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                                itemStyle={{ color: '#818cf8', fontWeight: 600 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="events"
                                stroke="#6366f1"
                                strokeWidth={4}
                                dot={{ fill: '#09090b', stroke: '#6366f1', strokeWidth: 3, r: 6 }}
                                activeDot={{ r: 8, fill: '#818cf8', strokeWidth: 0 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

            </div>
        </div>
    );
}
