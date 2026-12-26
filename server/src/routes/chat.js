import { Router } from 'express';
import { Chat } from '../db.js';
import { authRequired } from '../auth.js';
import { moderateChat } from '../ai.js';
import { broadcastChat } from '../realtime.js';

const r = Router();
const hits = new Map();

r.post('/matches/:id/chat', authRequired, async(req, res) => {
    const { id } = req.params;
    const text = String(req.body ?.text || '').trim();
    if (!text) return res.status(400).json({ error: 'text required' });
    if (text.length > 300)
        return res.status(422).json({ error: 'message too long' });

    const key = `${req.user.id}:${id}`;
    const now = Date.now();
    const arr = (hits.get(key) || []).filter((t) => now - t < 10_000);
    if (arr.length >= 5)
        return res.status(429).json({ error: 'rate limit: 5 messages per 10s' });
    arr.push(now);
    hits.set(key, arr);

    const mod = await moderateChat(text);
    if (!mod.allowed)
        return res.status(422).json({ error: 'blocked by moderation', reason: mod.reason });

    const doc = await Chat.create({
        match_id: id,
        user_id: req.user.id,
        user_name: req.user.name,
        text,
    });

    const msg = {
        id: String(doc._id),
        matchId: id,
        userId: req.user.id,
        userName: req.user.name,
        text,
        createdAt: doc.created_at,
    };
    broadcastChat(id, msg);
    res.json({ ok: true, message: msg });
});

export default r;