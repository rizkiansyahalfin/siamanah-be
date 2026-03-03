import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/notfound.middleware';
import { env } from './config/env';
import { healthRoutes } from './modules/health/health.routes';
import { userRoutes } from './modules/users/user.routes';
import  authRoutes  from './modules/auth/auth.routes';
import campaignRoutes from './modules/campaign/campaign.route';
import adminRoutes from './modules/admin/admin.route';
import categoryRoutes from './modules/category/category.route';
import paymentRoutes from './modules/payment/payment.route';
import donationRoutes from './modules/donation/donation.route';
import profileRoutes from './modules/profile/profile.routes';
import { successResponse } from './utils/response';
import publicRoutes from './modules/public/public.route';

const app = express();

// CORS configuration
const corsOptions = {
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Type', 'Authorization'],
};

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors(corsOptions));
app.use(helmet());
app.use(morgan('dev'));

app.get('/', (_req: Request, res: Response) => {
  successResponse(
    res,
    "Selamat datang di API SIA-Amanah!"
  )
})

// Routes
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/campaigns', campaignRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/payment', paymentRoutes);
app.use('/api/v1/donations', donationRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/public', publicRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
