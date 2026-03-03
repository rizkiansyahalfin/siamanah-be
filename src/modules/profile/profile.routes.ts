import { Router } from "express";
import PrismaInstance from "../../database";
import { authenticate } from "../../middlewares/auth.middleware";
import { upload } from "../../middlewares/upload.middleware";
import ProfileRepo from "./profile.repo";
import ProfileService from "./profile.service";
import ProfileController from "./profile.controller";

const router = Router();

const repo = new ProfileRepo(PrismaInstance);
const service = new ProfileService(repo);
const controller = new ProfileController(service);

router.use(authenticate);
router.get("/", controller.getProfile);
router.put("/", upload.single("avatar"), controller.updateProfile);
router.post("/change-password", controller.changePassword);

export default router;
