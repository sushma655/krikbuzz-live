import { Router } from 'express';
import { Ball, Prediction } from '../db.js';
import { authRequired } from '../auth.js';

const r = Router();
const VALID = ['0-5', '6-10', '11+'];

r.post('/matches/:id/predictions', authRequired, async(req, res) => {
    const { id } = req.params;
    const { innings, over, bucket } = req.body || {};
    if (!VALID.includes(bucket))
        return res.status(400).json({ error: 'bucket must be 0-5, 6-10 or 11+' });
    if (over === undefined || innings === undefined)
        return res.status(400).json({ error: 'innings and over required' });

    const started = await Ball.countDocuments({
        match_id: id,
        innings,
        over_no: over,
    });
    if (started > 0)
        return res.status(409).json({ error: 'prediction locked: over already started' });

    try {
        await Prediction.create({
            match_id: id,
            user_id: req.user.id,
            innings,
            over_no: over,
            bucket,
        });
    } catch (e) {
        if (e.code === 11000)
            return res.status(409).json({ error: 'already predicted for this over' });
        throw e;
    }
    res.json({ ok: true });
});

export default r;