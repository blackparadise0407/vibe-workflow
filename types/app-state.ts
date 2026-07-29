import { z } from "zod";

export const prioritySchema = z.enum(["high", "medium", "low"]);

export const taskSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  priority: prioritySchema.default("medium"),
  category: z.string().nullable().default(null),
  dueDate: z.string().nullable().default(null),
  plannedDate: z.string().nullable().default(null),
  completedAt: z.string().nullable().default(null),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const appStateSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string(),
  tasks: z.array(taskSchema),
  dailyPlans: z.array(z.object({
    date: z.string(),
    taskIds: z.array(z.string()),
    topPriorityTaskIds: z.array(z.string()).max(3),
  })),
  focusSessions: z.array(z.object({
    id: z.string(),
    taskId: z.string(),
    plannedMinutes: z.number().int().positive(),
    status: z.enum(["active", "paused", "finished", "cancelled"]),
    startedAt: z.string(),
    endedAt: z.string().nullable(),
    distractionNotes: z.array(z.object({ note: z.string(), createdAt: z.string() })),
  })),
  telegram: z.object({
    chatId: z.string().nullable(),
    allowedUserId: z.string().nullable(),
    lastReminderSentAt: z.object({
      morningPlanning: z.string().nullable(),
      eveningReview: z.string().nullable(),
      dueToday: z.string().nullable(),
    }),
  }),
  settings: z.object({
    timezone: z.string(),
    defaultFocusMinutes: z.number().int().positive(),
  }),
});

export type Priority = z.infer<typeof prioritySchema>;
export type Task = z.infer<typeof taskSchema>;
export type AppState = z.infer<typeof appStateSchema>;
