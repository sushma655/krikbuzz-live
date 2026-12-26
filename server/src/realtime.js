import { Server } from 'socket.io';
import { Ball } from './db.js';

let io = null;

export function initRealtime(httpServer) {
    io = new Server(httpServer, {
        cors: { origin: '*' },
        path: '/socket.io',
    });

    io.on('connection', async(socket) => {
        const { matchId, since } = socket.handshake.query;
        if (!matchId) return socket.disconnect(true);
        socket.join(`match:${matchId}`);

        if (since !== undefined && since !== '') {
            const sinceSeq = Number(since) || 0;
            const missed = await Ball.find({
                    match_id: matchId,
                    seq: { $gt: sinceSeq },
                })
                .sort({ seq: 1 })
                .lean();
            for (const b of missed) socket.emit('ball', serializeBall(b));
        }
    });

    return io;
}

export function serializeBall(b) {
    return {
        type: 'ball',
        seq: b.seq,
        matchId: b.match_id,
        innings: b.innings,
        over: b.over_no,
        ballInOver: b.ball_in_over,
        runs: b.runs,
        extras: b.extras,
        extraType: b.extra_type,
        wicket: !!b.wicket,
        wicketType: b.wicket_type,
        batter: b.batter,
        bowler: b.bowler,
        commentary: b.commentary,
        createdAt: b.created_at,
    };
}

export function broadcastBall(matchId, ball) {
    if (!io) return;
    io.to(`match:${matchId}`).emit('ball', serializeBall(ball));
}
export function broadcastChat(matchId, msg) {
    if (!io) return;
    io.to(`match:${matchId}`).emit('chat', msg);
}
export function broadcastLeaderboard(matchId, rows) {
    if (!io) return;
    io.to(`match:${matchId}`).emit('leaderboard', rows);
}
export function getIo() {
    return io;
}