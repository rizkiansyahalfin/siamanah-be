import { Router } from "express";
import { publicController } from "./public.controller";

const router = Router();

router.get("/about", publicController.getAbout);

export default router;
