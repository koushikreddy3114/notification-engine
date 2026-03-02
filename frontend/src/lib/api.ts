import axios from 'axios';
import { Rule, NotificationEventPayload, DashboardStats, AuditLog, QueueItem } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
    baseURL: `${API_URL}/api/v1`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const api = {
    // Simulator
    submitEvent: async (payload: NotificationEventPayload) => {
        const res = await apiClient.post('/notifications/events', payload);
        return res.data;
    },

    // Dashboard
    getDashboardStats: async (): Promise<DashboardStats> => {
        const res = await apiClient.get('/notifications/dashboard');
        return res.data;
    },

    // Audit Logs
    getAuditLogs: async (): Promise<AuditLog[]> => {
        const res = await apiClient.get('/notifications/audit');
        return res.data;
    },

    // Queue
    getLaterQueue: async (): Promise<QueueItem[]> => {
        const res = await apiClient.get('/notifications/queue');
        return res.data;
    },

    // Rules
    getRules: async (): Promise<Rule[]> => {
        const res = await apiClient.get('/rules');
        return res.data;
    },
    createRule: async (rule: Rule) => {
        const res = await apiClient.post('/rules', rule);
        return res.data;
    },
    deleteRule: async (id: string) => {
        const res = await apiClient.delete(`/rules/${id}`);
        return res.data;
    },

    // Health
    getHealth: async () => {
        const res = await apiClient.get('/health');
        return res.data;
    },
};
