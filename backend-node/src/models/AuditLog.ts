import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditLog extends Document {
    notification_id: string;
    decision: string;
    reason: string;
    rule_triggered?: string;
    ai_used: boolean;
    fallback_used: boolean;
    timestamp: Date;
}

const AuditLogSchema: Schema = new Schema({
    notification_id: { type: String, required: true, index: true },
    decision: { type: String, required: true },
    reason: { type: String, required: true },
    rule_triggered: { type: String },
    ai_used: { type: Boolean, default: false },
    fallback_used: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
