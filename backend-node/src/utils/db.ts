import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/notification_engine';

export const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB successfully connected.');

        // Initialize AI Health Singleton if not exists
        const AiHealth = (await import('../models/AiHealth')).default;
        const health = await AiHealth.findOne({ doc_id: 'singleton' });
        if (!health) {
            await AiHealth.create({ doc_id: 'singleton' });
        }
    } catch (error) {
        console.error('MongoDB connection failure:', error);
        process.exit(1);
    }
};
