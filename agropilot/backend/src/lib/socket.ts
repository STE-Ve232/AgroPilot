import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: Server;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: '*',
    },
  });

  io.on('connection', (socket) => {
    console.log('Realtime client connected', socket.id);
    socket.on('joinFarm', (farmId: string) => {
      socket.join(farmId);
    });
  });

  return io;
};

export { io };