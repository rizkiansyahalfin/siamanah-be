import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { roleGuard } from "../../middlewares/role.middleware";
import { UserRole } from "@prisma/client";
import { CampaignRepository } from "../campaign/campaign.repo";
import { CampaignService } from "../campaign/campaign.service";
import { CampaignController } from "../campaign/campaign.controller";
import PrismaInstance from "../../database";
import { UserRepository } from "../users/user.repo";
import { UserService } from "../users/user.service";
import { UserController } from "../users/user.controller";
import { prisma } from "../../config/prisma";

const router = Router();

const repo = new CampaignRepository(PrismaInstance)
const service = new CampaignService(repo)
const controller = new CampaignController(service)

const repoUser = new UserRepository(PrismaInstance);
const serviceUser = new UserService(repoUser);
const controllerUser = new UserController(serviceUser);

// Simple aggregated admin stats endpoint
router.get(
  "/stats",
  authenticate,
  roleGuard(UserRole.ADMIN, UserRole.SUPERADMIN),
  async (_req, res) => {
    try {
      const [totalCampaigns, pendingReview, activeCampaigns, totalUsers, totalDonations, paidDonations] =
        await Promise.all([
          prisma.campaign.count(),
          prisma.campaign.count({ where: { status: "PENDING" } as any }),
          prisma.campaign.count({ where: { status: "PUBLISHED" } as any }),
          prisma.user.count(),
          prisma.donation.aggregate({ _sum: { totalPaid: true } }),
          prisma.donation.count({ where: { status: "PAID" } }),
        ]);

      const distributedAmount = totalDonations._sum.totalPaid || 0;

      return res.json({
        success: true,
        message: "Admin stats retrieved successfully",
        data: {
          totalCampaigns,
          pendingReviewCampaigns: pendingReview,
          activeCampaigns,
          totalUsers,
          distributedAmount,
          activeDonors: paidDonations,
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        message: error?.message || "Failed to fetch admin stats",
      });
    }
  }
);

router.get(
  "/fundraisers",
  authenticate,
  roleGuard(UserRole.ADMIN, UserRole.SUPERADMIN),
  controllerUser.getAllFundraisers
);

router.post(
  "/fundraiser",
  authenticate,
  roleGuard(UserRole.ADMIN, UserRole.SUPERADMIN),
  controllerUser.createFundraiser
);

router.patch(
  "/campaign/:id/approve",
  authenticate,
  roleGuard(UserRole.ADMIN, UserRole.SUPERADMIN),
  controller.approveCampaign
);

router.patch(
  "/campaign/:id/reject",
  authenticate,
  roleGuard(UserRole.ADMIN, UserRole.SUPERADMIN),
  controller.rejectCampaign
);

export default router;