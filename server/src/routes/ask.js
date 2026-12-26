import { Router } from 'express';
import { Ball } from '../db.js';
import { authRequired } from '../auth.js';
import { answerQuestion } from '../ai.js';
import { computeScorecard } from '../scoring.js';

const r = Router();

r.post('/matches/:id/ask', authRequired, async(req, res) => {
    const { id } = req.params;
    const question = String(req.body ?.question ||'').trim();
    if (!question) return res.status(400).json({ error: 'question required' });

    const balls = await Ball.find({ match_id: id }).sort({ seq: 1 }).lean();
    const card = computeScorecard(balls);

    const batterRuns = {};
    for (const b of balls) {
        if (!b.batter) continue;
        batterRuns[b.batter] =
            (batterRuns[b.batter] || 0) + b.runs + (b.extras || 0);
    }
    const topScorers = Object.entries(batterRuns)
        .map(([batter, runs]) => ({ batter, runs }))
        .sort((a, b) => b.runs - a.runs)
        .slice(0, 5);

    const stats = {
        runs: card.runs,
        wickets: card.wickets,
        overs: card.overs,
        runRate: card.runRate,
        legalBalls: card.legalBalls,
        topScorers,
    };

    const answer = await answerQuestion(question, stats);
    res.json({ answer });
});

export default r;