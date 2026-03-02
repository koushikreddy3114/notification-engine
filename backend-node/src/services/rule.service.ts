import Rule from '../models/Rule';
import Notification from '../models/Notification';

export const checkExactDedupe = async (dedupe_key: string): Promise<boolean> => {
    // Check for exact dedupe key in the last 24 hours
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const exists = await Notification.exists({
        dedupe_key,
        created_at: { $gte: yesterday }
    });
    return !!exists;
};

export const checkAlertFatigue = async (user_id: string): Promise<boolean> => {
    // Simple check: > 5 notifications for this user in last 1 hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const count = await Notification.countDocuments({
        user_id,
        created_at: { $gte: oneHourAgo }
    });
    return count > 5;
};

export const evaluateRules = async (payload: any) => {
    const activeRules = await Rule.find({ active: true }).sort({ priority_boost: -1 });

    for (const rule of activeRules) {
        const condition = rule.condition_json as Record<string, any>;
        let matches = true;

        // Simple top-level K/V matching for demonstration
        for (const key of Object.keys(condition)) {
            if (payload[key] !== condition[key] && payload.metadata?.[key] !== condition[key]) {
                matches = false;
                break;
            }
        }

        if (matches) {
            if (rule.action === 'FORCE_NOW') return { decision: 'NOW', rule_triggered: rule.name };
            if (rule.action === 'FORCE_NEVER') return { decision: 'NEVER', rule_triggered: rule.name };
            // PRIORITY_BOOST could pass a hint to the AI or directly upgrade to NOW if threshold met
            if (rule.action === 'PRIORITY_BOOST' && rule.priority_boost > 50) return { decision: 'NOW', rule_triggered: rule.name };
        }
    }

    return null;
};
