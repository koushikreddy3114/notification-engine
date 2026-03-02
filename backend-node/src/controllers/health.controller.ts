import { Request, Response } from 'express';
import mongoose from 'mongoose';
import AiHealth from '../models/AiHealth';

export const getHealth = async (req: Request, res: Response) => {
    const health = await AiHealth.findOne({ doc_id: 'singleton' });
    const dbState = mongoose.connection.readyState === 1 ? 'UP' : 'DOWN';

    res.json({
        status: dbState === 'UP' && health?.status !== 'OFFLINE' ? 'UP' : 'DEGRADED',
        database: dbState,
        ai_service: health?.status || 'UNKNOWN',
        ai_circuit_state: health?.circuit_state || 'UNKNOWN',
        ai_failures: health?.failure_count || 0
    });
};
