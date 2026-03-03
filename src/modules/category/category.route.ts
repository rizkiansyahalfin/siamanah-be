import { Router } from "express";
import { CategoryController } from "./category.controller";
import { CategoryRepository } from "./category.repo";
import PrismaInstance from "../../database";
import { CategoryService } from "./category.service";

const router = Router();

const repo = new CategoryRepository(PrismaInstance);
const service = new CategoryService(repo);
const controller = new CategoryController(service);

router.get("/", controller.getAll);
router.get("/stats", controller.getStats);

router.post("/", controller.create);
router.put("/:id", controller.update);
router.delete("/:id", controller.delete);

export default router;