import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRouter from './routes/auth.js';
import farmsRouter from './routes/farms.js';
import cropsRouter from './routes/crops.js';
import livestockRouter from './routes/livestock.js';
import inventoryRouter from './routes/inventory.js';
import tasksRouter from './routes/tasks.js';
import financeRouter from './routes/finance.js';
import usersRouter from './routes/users.js';
import notificationsRouter from './routes/notifications.js';
import weatherRouter from './routes/weather.js';
import recommendationsRouter from './routes/recommendations.js';
import catalogRouter from './routes/catalog.js';

const app = express();

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests from this IP, please try again later.' }
});

app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(globalLimiter);
app.use(express.json({ limit: '10kb' }));

app.use('/api/auth', authRouter);
app.use('/api/farms', farmsRouter);
app.use('/api/crops', cropsRouter);
app.use('/api/livestock', livestockRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/finance', financeRouter);
app.use('/api/users', usersRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/weather', weatherRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api/catalog', catalogRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

export default app;