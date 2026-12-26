import { Router } from 'express';
import { User } from '../db.js';
import { hashPassword, verifyPassword, signToken } from '../auth.js';

const r = Router();

r.post('/signup', async(req, res) => {
    const { email, password, name } = req.body || {};
    if (!email || !password || !name)
        return res.status(400).json({ error: 'email, password, name required' });

    const exists = await User.findOne({ email }).lean();
    if (exists) return res.status(409).json({ error: 'email already registered' });

    const isAdmin =
        email === (process.env.ADMIN_EMAIL || 'admin@krikbuzz.dev') &&
        password === (process.env.ADMIN_PASSWORD || 'admin123');

    const user = await User.create({
        email,
        password_hash: hashPassword(password),
        name,
        role: isAdmin ? 'admin' : 'fan',
    });

    const safe = {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
    };
    res.json({ token: signToken(safe), user: safe });
});

r.post('/login', async(req, res) => {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email }).lean();
    if (!user || !verifyPassword(password, user.password_hash))
        return res.status(401).json({ error: 'invalid credentials' });
    const safe = {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
    };
    res.json({ token: signToken(safe), user: safe });
});

export default r;