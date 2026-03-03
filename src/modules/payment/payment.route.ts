import { Router } from "express";
import { optionalAuth } from "../../middlewares/auth.middleware";
import PrismaInstance from "../../database";
import { PaymentRepository } from "./payment.repo";
import { PaymentService } from "./payment.service";
import { PaymentController } from "./payment.controller";

const router = Router()

const repo = new PaymentRepository(PrismaInstance)
const service = new PaymentService(repo)
const controller = new PaymentController(service)

// Guest + Authenticated (optionalAuth decodes JWT if present)
router.post("/", optionalAuth, controller.createPayment);

// Midtrans webhook (server-to-server, validated by signature)
router.post("/webhook", controller.handleWebhook);

// Public status check
router.get("/status/:orderId", controller.checkStatus);

export default router
