import dotenv from 'dotenv';
dotenv.config();
import http from 'http';
import app from './app.js';
import { initSocket } from './lib/socket.js';

const server = http.createServer(app);
initSocket(server);

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log(`AgroPilot API running on ${port}`);
});
