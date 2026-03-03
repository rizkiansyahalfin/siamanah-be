import { Router } from 'express';
import PrismaInstance from '../../database';
import { UserRepository } from './user.repo';
import { UserService } from './user.service';
import { UserController } from './user.controller';

const router = Router();

const repo = new UserRepository(PrismaInstance);
const service = new UserService(repo);
const controller = new UserController(service);

router.get('/', controller.getAllFundraisers);

export const userRoutes = router;
