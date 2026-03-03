import { Router } from 'express';
import { healthController } from './health.controller';
import { generateOrganizationSchema } from '../../utils/schemaGenerator';
import { env } from '../../config/env';

const router = Router();

router.get('/', healthController.getHealth);

// Organization Schema for Homepage
router.get('/seo/organization', (req, res) => {
    const baseUrl = env.FRONTEND_URL;
    const schema = generateOrganizationSchema(
        "Fundraising Platform",
        baseUrl,
        `${baseUrl}/logo.png`
    );
    res.json(schema);
});

export const healthRoutes = router;
