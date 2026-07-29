import type { AppState } from "@/types/app-state";

export type StateRepository = {
  readState(userId: string): Promise<AppState>;
  writeState(userId: string, state: AppState): Promise<AppState>;
};

export function createInitialState(now = new Date()): AppState {
  return {
    version: 1,
    updatedAt: now.toISOString(),
    tasks: [],
    dailyPlans: [],
    focusSessions: [],
    telegram: {
      chatId: null,
      allowedUserId: null,
      lastReminderSentAt: {
        morningPlanning: null,
        eveningReview: null,
        dueToday: null,
      },
    },
    settings: {
      timezone: "Etc/UTC",
      defaultFocusMinutes: 25,
    },
  };
}
