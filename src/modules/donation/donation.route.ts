import { Router } from "express";
import { DonationController } from "./donation.controller";
import { DonationService } from "./donation.service";
import { DonationRepository } from "./donation.repo";
import PrismaInstance from "../../database";
import { authenticate, optionalAuth } from "../../middlewares/auth.middleware";

const router = Router()

const donationRepo = new DonationRepository(PrismaInstance)
const donationService = new DonationService(donationRepo)
const donationController = new DonationController(donationService)

// Public routes
router.get("/payment-methods", donationController.getPaymentMethods)
router.get("/", donationController.getAll)
router.get("/:id", donationController.getDetail)

// Guest + Authenticated (optionalAuth decodes JWT if present)
router.post("/", optionalAuth, donationController.create)

// Protected routes (require authentication)
router.get("/my-donations", authenticate, donationController.getMyDonations)
router.put("/:id", authenticate, donationController.update)
router.delete("/:id", authenticate, donationController.delete)

export default router