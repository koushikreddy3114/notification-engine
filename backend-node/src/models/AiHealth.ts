import mongoose, { Schema, Document } from 'mongoose';

export interface IAiHealth extends Document {
    doc_id: string;
    failure_count: number;
    last_failure_time?: Date;
    circuit_state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
    status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
}

const AiHealthSchema: Schema = new Schema({
    doc_id: { type: String, default: 'singleton', unique: true },
    failure_count: { type: Number, default: 0 },
    last_failure_time: { type: Date },
    circuit_state: { type: String, enum: ['CLOSED', 'OPEN', 'HALF_OPEN'], default: 'CLOSED' },
    status: { type: String, enum: ['ONLINE', 'DEGRADED', 'OFFLINE'], default: 'ONLINE' }
});

export default mongoose.models.AiHealth || mongoose.model<IAiHealth>('AiHealth', AiHealthSchema);
