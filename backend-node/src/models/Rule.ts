import mongoose, { Schema, Document } from 'mongoose';

export interface IRule extends Document {
    name: string;
    condition_json: Record<string, any>;
    action: string;
    priority_boost: number;
    active: boolean;
    created_at: Date;
    updated_at: Date;
}

const RuleSchema: Schema = new Schema({
    name: { type: String, required: true },
    condition_json: { type: Schema.Types.Mixed, required: true },
    action: { type: String, required: true },
    priority_boost: { type: Number, default: 0 },
    active: { type: Boolean, default: true }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

export default mongoose.models.Rule || mongoose.model<IRule>('Rule', RuleSchema);
