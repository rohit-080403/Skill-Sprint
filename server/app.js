import express from 'express';
import cors from 'cors';
import sprintRoutes from './routes/sprints.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/sprints', sprintRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;