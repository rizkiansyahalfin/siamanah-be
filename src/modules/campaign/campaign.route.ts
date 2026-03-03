import { Router } from "express";
import { CampaignController } from "./campaign.controller";
import { CampaignRepository } from "./campaign.repo";
import { CampaignService } from "./campaign.service";
import PrismaInstance from "../../database";
import { authenticate } from "../../middlewares/auth.middleware";
import { roleGuard } from "../../middlewares/role.middleware";
import { upload } from "../../middlewares/upload.middleware";
import { env } from "../../config/env";
import { generateOrganizationSchema } from "../../utils/schemaGenerator";
import { UserRole } from "@prisma/client";

const router = Router();

const repo = new CampaignRepository(PrismaInstance);
const service = new CampaignService(repo);
const controller = new CampaignController(service);

/* ===============================
   SEO ROUTES (HARUS DI ATAS)
================================ */

// Organization Schema
router.get("/seo/organization", (req, res) => {
    const baseUrl = env.FRONTEND_URL;
    const schema = generateOrganizationSchema(
        "Fundraising Platform",
        baseUrl,
        `${baseUrl}/logo.png`
    );
    res.json(schema);
});

// Campaign Schema Validation
router.get("/:id/schema", controller.validateSchema);

// Content Quality Analysis
router.get("/:id/quality-score", controller.getQualityScore);

/* ===============================
   NORMAL ROUTES
================================ */

router.get("/", controller.getAll);
router.get("/stats", controller.getStats);
router.get("/:id", controller.getDetail);

router.post("/", authenticate, roleGuard(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.FUNDRAISER, UserRole.DONOR), upload.single("image"), controller.create);
router.put("/:id", authenticate, upload.single("image"), controller.update);
router.delete("/:id", authenticate, controller.delete);
router.patch(
  "/:id/approve",
  authenticate,
  roleGuard(UserRole.SUPERADMIN, UserRole.ADMIN),
  controller.approveCampaign
);
router.patch(
  "/:id/reject",
  authenticate,
  roleGuard(UserRole.SUPERADMIN, UserRole.ADMIN),
  controller.rejectCampaign
);
router.patch(
  "/:id/archive",
  authenticate,
  roleGuard(UserRole.ADMIN),
  controller.archiveCampaign
);

export default router;