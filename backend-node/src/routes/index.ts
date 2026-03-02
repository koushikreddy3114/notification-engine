import { Router } from 'express';
import { ingestEvent, getDashboardStats, getAuditLogs, getQueue } from '../controllers/notification.controller';
import { getRules, createRule, deleteRule } from '../controllers/rule.controller';
import { getHealth } from '../controllers/health.controller';

const router = Router();

// Ingestion Pipeline
router.post('/notifications/events', ingestEvent);

// Dashboard & UI Endpoints
router.get('/notifications/dashboard', getDashboardStats);
router.get('/notifications/audit', getAuditLogs);
router.get('/notifications/queue', getQueue);

// Rules Endpoints
router.get('/rules', getRules);
router.post('/rules', createRule);
router.delete('/rules/:id', deleteRule);

// Health
router.get('/health', getHealth);

export default router;
