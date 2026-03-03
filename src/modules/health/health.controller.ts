import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { healthService } from './health.service';

export class HealthController {
    getHealth = asyncHandler(async (req: Request, res: Response) => {
        const health = healthService.getHealth();
        res.status(200).json({
            success: true,
            data: health,
        });
    });
}

export const healthController = new HealthController();
