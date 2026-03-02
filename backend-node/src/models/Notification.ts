import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
    user_id: string;
    event_type: string;
    message: string;
    source: string;
    priority_hint: string;
    channel: string;
    metadata: Record<string, any>;
    dedupe_key: string;
    status: 'PENDING' | 'NOW' | 'LATER' | 'NEVER' | 'FAILED';
    ai_processed: boolean;
    ai_confidence?: number;
    ai_model_used?: string;
    created_at: Date;
    updated_at: Date;
    expires_at?: Date;
}

const NotificationSchema: Schema = new Schema({
    user_id: { type: String, required: true },
    event_type: { type: String, required: true },
    message: { type: String, required: true },
    source: { type: String, required: true },
    priority_hint: { type: String, required: true },
    channel: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    dedupe_key: { type: String, required: true, index: true },
    status: {
        type: String,
        enum: ['PENDING', 'NOW', 'LATER', 'NEVER', 'FAILED'],
        default: 'PENDING',
        index: true
    },
    ai_processed: { type: Boolean, default: false },
    ai_confidence: { type: Number },
    ai_model_used: { type: String },
    expires_at: { type: Date }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

export default mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
