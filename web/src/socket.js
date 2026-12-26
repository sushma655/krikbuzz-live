import { io } from 'socket.io-client';

export function connectMatch(matchId, sinceSeq, handlers) {
  const socket = io('/', {
    path: '/socket.io',
    query: { matchId, since: sinceSeq },
    transports: ['websocket', 'polling'],
  });

  socket.on('ball', (b) => handlers.onBall?.(b));
  socket.on('chat', (m) => handlers.onChat?.(m));
  socket.on('leaderboard', (l) => handlers.onLeaderboard?.(l));
  socket.on('connect', () => handlers.onConnect?.());
  socket.on('disconnect', () => handlers.onDisconnect?.());

  return socket;
}