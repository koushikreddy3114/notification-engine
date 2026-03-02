import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './src/utils/db';
import { startScheduler } from './src/schedulers/queue.scheduler';
import routes from './src/routes';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/v1', routes);

connectDB().then(() => {
    startScheduler();
    app.listen(PORT, () => {
        console.log(`Node.js MERN Backend listening on port ${PORT}`);
    });
});
