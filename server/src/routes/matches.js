import { Router } from 'express';
import { Match, Ball } from '../db.js';
import { adminRequired } from '../auth.js';
import { serializeBall } from '../realtime.js';
import { getLeaderboardRows } from '../simulator.js';

const r = Router();

r.get('/matches', async(_req, res) => {
    const rows = await Match.find().sort({ created_at: -1 }).lean();
    res.json({ matches: rows.map(formatMatch) });
});

r.get('/matches/:id/balls', async(req, res) => {
    const since = Number(req.query.since || 0);
    const rows = await Ball.find({ match_id: req.params.id, seq: { $gt: since } })
        .sort({ seq: 1 })
        .lean();
    res.json({ balls: rows.map(serializeBall) });
});

r.get('/matches/:id/leaderboard', async(req, res) => {
    res.json({ leaderboard: await getLeaderboardRows(req.params.id) });
});

r.post('/matches/:id/simulate', adminRequired, (_req, res) => {
    res.json({ ok: true, note: 'simulator runs every 2s automatically' });
});

function formatMatch(m) {
    const overs =
        Math.floor((m.legal_balls || 0) / 6) + '.' + ((m.legal_balls || 0) % 6);
    const rr = m.legal_balls ?
        (m.runs / (m.legal_balls / 6)).toFixed(2) :
        '0.00';
    return {
        id: m._id,
        title: m.title,
        status: m.status,
        innings: m.innings,
        runs: m.runs,
        wickets: m.wickets,
        overs,
        runRate: rr,
        target: m.target,
        legalBalls: m.legal_balls,
    };
}

export default r;