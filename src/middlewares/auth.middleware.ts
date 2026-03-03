import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import config from '../utils/env';
import { errorResponse } from '../utils/response';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        const err: any = new Error("Token tidak ditemukan");
        err.statusCode = 401;
        throw err;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        const err: any = new Error("Token tidak ditemukan");
        err.statusCode = 401;
        throw err;
    }

    const secret = config.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not set");
    }

    try {
        const payload = jwt.verify(token, secret) as unknown as { id: string, role: string, isPro: boolean };

        req.user = payload;

        next();
    } catch (error) {
        errorResponse(res, "Token tidak valid", 401);
    }
}

/**
 * Optional authentication middleware.
 * Decodes JWT if present but does NOT reject unauthenticated requests.
 * Used for routes that support both guest and authenticated access (e.g. donation, payment).
 */
export const optionalAuth = (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return next();

    const token = authHeader.split(' ')[1];
    if (!token) return next();

    const secret = config.JWT_SECRET;
    if (!secret) return next();

    try {
        const payload = jwt.verify(token, secret) as unknown as { id: string; role: string; isPro: boolean };
        req.user = payload;
    } catch {
        // Invalid token — treat as guest, don't reject
    }
    next();
}