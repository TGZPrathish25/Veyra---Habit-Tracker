/** Unified Dashboard service — aggregates initial screen data in parallel. */
import { tasksService } from '../tasks/tasks.service.js';
import { gamificationService } from '../gamification/gamification.service.js';
import { streaksService } from '../streaks/streaks.service.js';
import { weeklyService } from '../weekly/weekly.service.js';
import { monthlyService } from '../monthly/monthly.service.js';
import { usersRepository } from '../users/users.repository.js';
import { DEFAULT_TIMEZONE } from '../../lib/time.js';

export class DashboardService {
  async getDashboard(userId: string, timezone = DEFAULT_TIMEZONE) {
    const [daily, gamification, streaks, weeklyPlan, monthlyPlan, user] = await Promise.all([
      tasksService.getDailyOccurrences(userId, undefined, timezone),
      gamificationService.getStatus(userId),
      streaksService.getUserStreaks(userId),
      weeklyService.getCurrentPlan(userId, undefined, timezone),
      monthlyService.getCurrentPlan(userId, undefined, undefined, timezone),
      usersRepository.findById(userId),
    ]);

    return {
      daily,
      stats: {
        ...gamification,
        currentStreak: streaks.daily.current,
        longestStreak: streaks.daily.longest,
        streakFreezes: user?.streakFreezes ?? 0,
      },
      streaks,
      activeGoals: {
        weekly: weeklyPlan,
        monthly: monthlyPlan,
      },
    };
  }
}

export const dashboardService = new DashboardService();
