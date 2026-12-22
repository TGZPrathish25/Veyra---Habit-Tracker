/** Dashboard routes — GET /api/v1/dashboard & /api/dashboard. */
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { dashboardController } from './dashboard.controller.js';

export const dashboardRouter = Router();

dashboardRouter.use(authenticate);
dashboardRouter.get('/', (req, res, next) => dashboardController.getDashboard(req, res, next));
