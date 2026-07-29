import { z } from "zod";
import type { StateRepository } from "@/lib/storage/state-repository";
import type { AppState } from "@/types/app-state";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const taskIdSchema = z.object({ taskId: z.string().min(1) });
const topPrioritySchema = z.object({ taskIds: z.array(z.string().min(1)).max(3) });

export async function addTaskToToday(repository: StateRepository, userId: string, date: string, input: unknown) {
  const parsedDate = dateSchema.parse(date);
  const { taskId } = taskIdSchema.parse(input);
  const state = await repository.readState(userId);
  assertTaskExists(state, taskId);
  const now = new Date().toISOString();
  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.map((task) => task.id === taskId ? { ...task, plannedDate: parsedDate, updatedAt: now } : task),
    dailyPlans: upsertPlan(state, parsedDate, (plan) => ({
      ...plan,
      taskIds: unique([...plan.taskIds, taskId]),
    })),
  });
}

export async function removeTaskFromToday(repository: StateRepository, userId: string, date: string, input: unknown) {
  const parsedDate = dateSchema.parse(date);
  const { taskId } = taskIdSchema.parse(input);
  const state = await repository.readState(userId);
  const now = new Date().toISOString();
  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.map((task) => task.id === taskId && task.plannedDate === parsedDate ? { ...task, plannedDate: null, updatedAt: now } : task),
    dailyPlans: upsertPlan(state, parsedDate, (plan) => ({
      ...plan,
      taskIds: plan.taskIds.filter((id) => id !== taskId),
      topPriorityTaskIds: plan.topPriorityTaskIds.filter((id) => id !== taskId),
    })),
  });
}

export async function setTopPriorities(repository: StateRepository, userId: string, date: string, input: unknown) {
  const parsedDate = dateSchema.parse(date);
  const { taskIds } = topPrioritySchema.parse(input);
  const state = await repository.readState(userId);
  taskIds.forEach((taskId) => assertTaskExists(state, taskId));
  const plannedIds = new Set(selectPlanTaskIds(state, parsedDate));
  const topPriorityTaskIds = unique(taskIds).filter((taskId) => plannedIds.has(taskId));
  return repository.writeState(userId, {
    ...state,
    updatedAt: new Date().toISOString(),
    dailyPlans: upsertPlan(state, parsedDate, (plan) => ({ ...plan, topPriorityTaskIds })),
  });
}

export async function carryOverUnfinishedTasks(repository: StateRepository, userId: string, date: string) {
  const parsedDate = dateSchema.parse(date);
  const state = await repository.readState(userId);
  const now = new Date().toISOString();
  const carryIds = state.tasks.filter((task) => task.completedAt === null && task.plannedDate !== null && task.plannedDate < parsedDate).map((task) => task.id);
  return repository.writeState(userId, {
    ...state,
    updatedAt: now,
    tasks: state.tasks.map((task) => carryIds.includes(task.id) ? { ...task, plannedDate: parsedDate, updatedAt: now } : task),
    dailyPlans: upsertPlan(state, parsedDate, (plan) => ({ ...plan, taskIds: unique([...plan.taskIds, ...carryIds]) })),
  });
}

function selectPlanTaskIds(state: AppState, date: string) {
  const explicit = state.dailyPlans.find((plan) => plan.date === date)?.taskIds ?? [];
  const planned = state.tasks.filter((task) => task.plannedDate === date).map((task) => task.id);
  return unique([...explicit, ...planned]);
}

function upsertPlan(state: AppState, date: string, update: (plan: AppState["dailyPlans"][number]) => AppState["dailyPlans"][number]) {
  const existing = state.dailyPlans.find((plan) => plan.date === date) ?? { date, taskIds: [], topPriorityTaskIds: [] };
  const next = update(existing);
  return state.dailyPlans.some((plan) => plan.date === date)
    ? state.dailyPlans.map((plan) => plan.date === date ? next : plan)
    : [...state.dailyPlans, next];
}

function unique(values: string[]) { return [...new Set(values)]; }
function assertTaskExists(state: AppState, taskId: string) {
  if (!state.tasks.some((task) => task.id === taskId)) throw new Error(`Task not found: ${taskId}`);
}
