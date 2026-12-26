import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from './db.js';

const SECRET = process.env.JWT_SECRET || 'dev-secret';

export function hashPassword(pw) {
    return bcrypt.hashSync(pw, 10);
}
export function verifyPassword(pw, hash) {
    return bcrypt.compareSync(pw, hash);
}
export function signToken(user) {
    return jwt.sign({ sub: String(user._id || user.id), role: user.role, email: user.email },
        SECRET, { expiresIn: '7d' }
    );
}
export function verifyToken(token) {
    return jwt.verify(token, SECRET);
}

export async function authRequired(req, res, next) {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'missing token' });
    try {
        const payload = verifyToken(token);
        const user = await User.findById(payload.sub).lean();
        if (!user) return res.status(401).json({ error: 'invalid user' });
        req.user = {
            id: String(user._id),
            email: user.email,
            name: user.name,
            role: user.role,
        };
        next();
    } catch {
        return res.status(401).json({ error: 'invalid token' });
    }
}

export function adminRequired(req, res, next) {
    authRequired(req, res, () => {
        if (req.user.role !== 'admin')
            return res.status(403).json({ error: 'admin only' });
        next();
    });
}