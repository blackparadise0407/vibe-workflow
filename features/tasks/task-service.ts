import { z } from "zod";
import type { StateRepository } from "@/lib/storage/state-repository";
import type { AppState, Task } from "@/types/app-state";
import { prioritySchema } from "@/types/app-state";

export const createTaskInputSchema = z.object({
  title: z.string().trim().min(1),
  priority: prioritySchema.default("medium"),
  category: z.string().trim().min(1).nullable().optional(),
  dueDate: z.string().nullable().optional(),
  plannedDate: z.string().nullable().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskInputSchema>;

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

export async function completeTask(
  repository: StateRepository,
  userId: string,
  taskId: string,
): Promise<AppState> {
  const state = await repository.readState(userId);
  const now = new Date().toISOString();
  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.map((task) =>
      task.id === taskId ? { ...task, completedAt: now, updatedAt: now } : task,
    ),
  });
}
