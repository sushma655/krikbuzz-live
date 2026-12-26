import { WebSocketServer } from 'ws';
import { Ball } from './db.js';
import { serializeBall } from './realtime.js';

const clients = new Set();

export function initRawWs(server) {
    const wss = new WebSocketServer({ server, path: '/ws' });
    wss.on('connection', async(ws, req) => {
        const url = new URL(req.url, 'http://x');
        const matchId = url.searchParams.get('matchId');
        const since = url.searchParams.get('since');
        if (!matchId) return ws.close();
        ws.matchId = matchId;
        clients.add(ws);

        if (since !== null && since !== '') {
            const sinceSeq = Number(since) || 0;
            const missed = await Ball.find({
                    match_id: matchId,
                    seq: { $gt: sinceSeq },
                })
                .sort({ seq: 1 })
                .lean();
            for (const b of missed) ws.send(JSON.stringify(serializeBall(b)));
        }

        ws.on('close', () => clients.delete(ws));
    });
}

export function rawBroadcastBall(matchId, ball) {
    const payload = JSON.stringify(serializeBall(ball));
    for (const ws of clients) {
        if (ws.matchId === matchId && ws.readyState === 1) ws.send(payload);
    }
}