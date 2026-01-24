import { verifyToken } from '../utils/jwt.js';
import { tokenCache } from '../config/cache.js';
import { error } from 'console';

export function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    try {
        req.user = verifyToken(token);
        next();
    } catch {
        res.status(401).json({ message: 'Invalid token' });
    }
}

export const checkAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const token = authHeader.split(' ')[1];

        // Blacklist check
        if (tokenCache.has(token)) {
            return res.status(401).json({ error: 'Token revoked' });
        }

        const decoded = verifyToken(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        console.log(error)
        return res.status(401).json({ error: 'Invalid token' });
    }
};

