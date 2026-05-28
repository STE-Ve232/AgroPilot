import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { PrismaClient } from '@prisma/client';
import { Server } from 'socket.io';
import authRouter from './routes/auth';
import farmsRouter from './routes/farms';
import cropsRouter from './routes/crops';
import livestockRouter from './routes/livestock';
import inventoryRouter from './routes/inventory';
import tasksRouter from './routes/tasks';
import financeRouter from './routes/finance';
import usersRouter from './routes/users';
import notificationsRouter from './routes/notifications';
import weatherRouter from './routes/weather';
import recommendationsRouter from './routes/recommendations';
import catalogRouter from './routes/catalog';

dotenv.config();
const app = express();
const server = http.createServer(app);
const prisma = new PrismaClient();
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log('Realtime client connected', socket.id);
  socket.on('joinFarm', (farmId: string) => {
    socket.join(farmId);
  });
});

app.use(cors());
app.use(express.json());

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

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log(`AgroPilot API running on ${port}`);
});

export { prisma, io };
