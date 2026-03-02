import cron from 'node-cron';
import Notification from '../models/Notification';
import AuditLog from '../models/AuditLog';
import { classifyNotification } from '../services/ai.service';
import { evaluateRules } from '../services/rule.service';

export const startScheduler = () => {
    // Run every 2 minutes
    cron.schedule('*/2 * * * *', async () => {
        console.log('[Scheduler] Running LATER queue processor...');

        // Find all LATER that have not explicitly expired yet
        const pendingItems = await Notification.find({ status: 'LATER' });

        for (const item of pendingItems) {
            if (item.expires_at && item.expires_at < new Date()) {
                // Expired, move to NEVER or drop
                item.status = 'NEVER';
                await item.save();

                await AuditLog.create({
                    notification_id: item._id,
                    decision: 'NEVER',
                    reason: 'Scheduler: Item expired in LATER queue without priority elevation.',
                    ai_used: false,
                    fallback_used: false
                });
                continue;
            }

            // Re-evaluate rules
            const ruleDecision = await evaluateRules(item.toObject());
            if (ruleDecision) {
                if (ruleDecision.decision !== 'LATER') {
                    item.status = ruleDecision.decision as any;
                    await item.save();
                    await AuditLog.create({
                        notification_id: item._id,
                        decision: ruleDecision.decision,
                        reason: `Scheduler: Re-evaluated and matched rule during background sweep`,
                        rule_triggered: ruleDecision.rule_triggered,
                        ai_used: false,
                        fallback_used: false
                    });
                }
                continue; // Handled by rule
            }

            // Otherwise, optionally re-run AI (omitted to save LLM costs unless priority hint changed)
            // For this spec, we will leave it as LATER until it expires, unless rules elevate it.
        }
    });
    console.log('[Scheduler] Background jobs initialized');
};
