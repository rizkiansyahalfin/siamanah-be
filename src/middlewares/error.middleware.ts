import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // Handle Prisma Specific Errors
    if (err.code === 'P2002') {
        statusCode = 409;
        const field = err.meta?.target?.[0] || 'field';
        message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    }

    // If it's a known ApiError, it might already have the right status
    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        message = err.message;
    }

    res.status(statusCode).json({
        success: false,
        status: statusCode,
        message,
        stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};
