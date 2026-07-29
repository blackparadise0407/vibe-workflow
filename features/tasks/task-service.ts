import { z } from "zod";
import type { StateRepository } from "@/lib/storage/state-repository";
import type { AppState, Task } from "@/types/app-state";
import { prioritySchema } from "@/types/app-state";

const optionalTextSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().min(1).nullable().optional(),
);

export const createTaskInputSchema = z.object({
  title: z.string().trim().min(1),
  priority: prioritySchema.default("medium"),
  category: optionalTextSchema,
  dueDate: optionalTextSchema,
  plannedDate: optionalTextSchema,
});

export const updateTaskInputSchema = createTaskInputSchema.partial().refine(
  (input) => Object.keys(input).length > 0,
  "At least one task field must be provided",
);

export type CreateTaskInput = z.infer<typeof createTaskInputSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskInputSchema>;

export async function createTask(
  repository: StateRepository,
  userId: string,
  input: CreateTaskInput,
): Promise<AppState> {
  const parsed = createTaskInputSchema.parse(input);
  const state = await repository.readState(userId);
  const now = new Date().toISOString();
  const task: Task = {
    id: crypto.randomUUID(),
    title: parsed.title,
    priority: parsed.priority,
    category: parsed.category ?? null,
    dueDate: parsed.dueDate ?? null,
    plannedDate: parsed.plannedDate ?? null,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: [task, ...state.tasks],
  });
}

export async function updateTask(
  repository: StateRepository,
  userId: string,
  taskId: string,
  input: UpdateTaskInput,
): Promise<AppState> {
  const parsed = updateTaskInputSchema.parse(input);
  const state = await repository.readState(userId);
  assertTaskExists(state, taskId);
  const now = new Date().toISOString();

  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            ...parsed,
            category: parsed.category === undefined ? task.category : parsed.category,
            dueDate: parsed.dueDate === undefined ? task.dueDate : parsed.dueDate,
            plannedDate: parsed.plannedDate === undefined ? task.plannedDate : parsed.plannedDate,
            updatedAt: now,
          }
        : task,
    ),
  });
}

export async function deleteTask(
  repository: StateRepository,
  userId: string,
  taskId: string,
): Promise<AppState> {
  const state = await repository.readState(userId);
  assertTaskExists(state, taskId);
  const now = new Date().toISOString();

  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.filter((task) => task.id !== taskId),
    dailyPlans: state.dailyPlans.map((plan) => ({
      ...plan,
      taskIds: plan.taskIds.filter((id) => id !== taskId),
      topPriorityTaskIds: plan.topPriorityTaskIds.filter((id) => id !== taskId),
    })),
    focusSessions: state.focusSessions.filter((session) => session.taskId !== taskId),
  });
}

export async function completeTask(
  repository: StateRepository,
  userId: string,
  taskId: string,
): Promise<AppState> {
  const state = await repository.readState(userId);
  assertTaskExists(state, taskId);
  const now = new Date().toISOString();
  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.map((task) =>
      task.id === taskId ? { ...task, completedAt: task.completedAt ?? now, updatedAt: now } : task,
    ),
  });
}

export async function restoreTask(
  repository: StateRepository,
  userId: string,
  taskId: string,
): Promise<AppState> {
  const state = await repository.readState(userId);
  assertTaskExists(state, taskId);
  const now = new Date().toISOString();
  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.map((task) =>
      task.id === taskId ? { ...task, completedAt: null, updatedAt: now } : task,
    ),
  });
}

function assertTaskExists(state: AppState, taskId: string): void {
  if (!state.tasks.some((task) => task.id === taskId)) {
    throw new TaskNotFoundError(taskId);
  }
}

export class TaskNotFoundError extends Error {
  constructor(taskId: string) {
    super(`Task not found: ${taskId}`);
    this.name = "TaskNotFoundError";
  }
}
