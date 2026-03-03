import { Router } from "express";
import PrismaInstance from "../../database";
import AuthRepo from "./auth.repo";
import AuthService from "./auth.service";
import AuthController from "./auth.controller";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

const repo = new AuthRepo(PrismaInstance);
const service = new AuthService(repo, PrismaInstance);
const controller = new AuthController(service);

// Public routes
router.post('/login', controller.login);
router.post('/register', controller.register);
router.post('/verify-otp', controller.verifyOtp);
router.post('/resend-otp', controller.resendOtp);
router.post('/forgot-password', controller.forgotPassword);
router.post('/reset-password', controller.resetPassword);
router.post('/refresh-token', controller.refreshToken);
router.post('/google-login', controller.googleAuthHandler);
router.post('/logout', controller.logout);

// Protected routes
router.get('/me', authenticate, controller.me);
router.post('/verify-fundraiser', authenticate, controller.verifyFundraiser);

export default router;