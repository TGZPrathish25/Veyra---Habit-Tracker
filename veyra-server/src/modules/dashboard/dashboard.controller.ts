/** Dashboard HTTP controller. */
import type { Request, Response, NextFunction } from 'express';
import { dashboardService } from './dashboard.service.js';
import { DEFAULT_TIMEZONE } from '../../lib/time.js';

export class DashboardController {
  async getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const timezone = req.user?.timezone || DEFAULT_TIMEZONE;
      const data = await dashboardService.getDashboard(userId, timezone);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const dashboardController = new DashboardController();
