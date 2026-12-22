import { describe, it, expect, vi } from 'vitest';
import { DashboardService } from './dashboard.service.js';
import { tasksService } from '../tasks/tasks.service.js';
import { gamificationService } from '../gamification/gamification.service.js';
import { streaksService } from '../streaks/streaks.service.js';
import { weeklyService } from '../weekly/weekly.service.js';
import { monthlyService } from '../monthly/monthly.service.js';
import { usersRepository } from '../users/users.repository.js';

describe('DashboardService', () => {
  it('aggregates daily tasks, stats, streaks, and active goals in parallel', async () => {
    vi.spyOn(tasksService, 'getDailyOccurrences').mockResolvedValueOnce({
      date: '2026-12-22',
      occurrences: [],
      summary: { total: 0, completed: 0, completionRate: 0 },
    } as never);
    vi.spyOn(gamificationService, 'getStatus').mockResolvedValueOnce({
      userId: 'u1',
      totalXp: 250,
      level: 2,
      currentLevelXp: 50,
      nextLevelXp: 400,
      progressPercentage: 12,
      tasksCompleted: 10,
    });
    vi.spyOn(streaksService, 'getUserStreaks').mockResolvedValueOnce({
      daily: { userId: 'u1', type: 'daily', current: 5, longest: 12, lastActiveDate: '2026-12-22' },
      weekly: { userId: 'u1', type: 'weekly', current: 2, longest: 4, lastActiveDate: null },
      monthly: { userId: 'u1', type: 'monthly', current: 1, longest: 1, lastActiveDate: null },
    });
    vi.spyOn(weeklyService, 'getCurrentPlan').mockResolvedValueOnce({
      id: 'w1',
      userId: 'u1',
      weekStart: '2026-12-21',
      goals: [],
      reflection: null,
      isLocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.spyOn(monthlyService, 'getCurrentPlan').mockResolvedValueOnce({
      id: 'm1',
      userId: 'u1',
      year: 2026,
      month: 12,
      goals: [],
      reflection: null,
      isLocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.spyOn(usersRepository, 'findById').mockResolvedValueOnce({
      id: 'u1',
      firebaseUid: 'fb1',
      email: 'u1@example.com',
      name: 'Test',
      username: 'test',
      avatarUrl: null,
      timezone: 'Asia/Kolkata',
      xp: 250,
      level: 2,
      currentStreak: 5,
      longestStreak: 12,
      streakFreezes: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const service = new DashboardService();
    const res = await service.getDashboard('u1', 'Asia/Kolkata');

    expect(res.stats.totalXp).toBe(250);
    expect(res.stats.currentStreak).toBe(5);
    expect(res.stats.longestStreak).toBe(12);
    expect(res.stats.streakFreezes).toBe(1);
    expect(res.activeGoals.weekly.id).toBe('w1');
    expect(res.activeGoals.monthly.id).toBe('m1');
  });
});
