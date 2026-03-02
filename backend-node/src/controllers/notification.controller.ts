import { Request, Response } from 'express';
import Notification from '../models/Notification';
import AuditLog from '../models/AuditLog';
import AiHealth from '../models/AiHealth';
import { checkExactDedupe, checkAlertFatigue, evaluateRules } from '../services/rule.service';
import { classifyNotification } from '../services/ai.service';

export const ingestEvent = async (req: Request, res: Response): Promise<void> => {
    const payload = req.body;

    // 1. Create Pending Notification & Respond Immediate 202
    const notif = new Notification({
        ...payload,
        status: 'PENDING'
    });
    await notif.save();

    res.status(202).json({
        message: 'Event accepted for asynchronous processing',
        notification_id: notif._id
    });

    // 2. Asynchronous Processing Pipeline (Does not block API response)
    processEventAsync(notif, payload);
};

// Extracted async workflow function
const processEventAsync = async (notif: any, payload: any) => {
    try {
        // Pipeline Stage A: Exact Deduplication
        const isDuplicate = await checkExactDedupe(payload.dedupe_key);
        if (isDuplicate) {
            await updateDecision(notif, 'NEVER', 'Exact Deduplication match', false, false);
            return;
        }

        // Pipeline Stage B: Alert Fatigue
        const hasFatigue = await checkAlertFatigue(payload.user_id);
        if (hasFatigue) {
            // Defer it to later to avoid spamming
            await updateDecision(notif, 'LATER', 'Alert Fatigue limit reached (threshold > 5/hr)', false, false);
            return;
        }

        // Pipeline Stage C: Rule Engine
        const ruleMatch = await evaluateRules(payload);
        if (ruleMatch) {
            await updateDecision(notif, ruleMatch.decision, 'Matched configured system rule', false, false, ruleMatch.rule_triggered);
            return;
        }

        // Pipeline Stage D: AI Classification with Circuit Breaker
        const aiResult = await classifyNotification(payload);

        notif.ai_processed = true;
        notif.ai_confidence = aiResult.confidence;
        notif.ai_model_used = aiResult.model_used;

        await updateDecision(notif, aiResult.classification, aiResult.reasoning, !aiResult.fallback_used, aiResult.fallback_used);

    } catch (err: any) {
        console.error(`[Pipeline Error] failed for ${notif._id}`, err);
        notif.status = 'FAILED';
        await notif.save();
    }
};

const updateDecision = async (notif: any, decision: string, reason: string, ai_used: boolean, fallback_used: boolean, rule_triggered?: string) => {
    notif.status = decision;

    // Set an expiration of 1 day for LATER items
    if (decision === 'LATER') {
        notif.expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000);
    }

    await notif.save();

    await AuditLog.create({
        notification_id: notif._id,
        decision,
        reason,
        rule_triggered,
        ai_used,
        fallback_used
    });
};

export const getDashboardStats = async (req: Request, res: Response) => {
    const [total, now, later, never, failed, health] = await Promise.all([
        Notification.countDocuments(),
        Notification.countDocuments({ status: 'NOW' }),
        Notification.countDocuments({ status: 'LATER' }),
        Notification.countDocuments({ status: 'NEVER' }),
        Notification.countDocuments({ status: 'FAILED' }),
        AiHealth.findOne({ doc_id: 'singleton' })
    ]);

    res.json({
        total_events: total,
        now_count: now,
        later_count: later,
        never_count: never,
        failed_count: failed,
        ai_health: health || {
            status: 'ONLINE',
            circuit_state: 'CLOSED',
            failure_count: 0
        }
    });
};

export const getAuditLogs = async (req: Request, res: Response) => {
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
    res.json(logs);
};

export const getQueue = async (req: Request, res: Response) => {
    const items = await Notification.find({ status: 'LATER' }).sort({ created_at: -1 }).limit(50);
    res.json(items);
};
