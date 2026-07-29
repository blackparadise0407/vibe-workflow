import type { AppState, Task } from "@/types/app-state";

export function selectActiveTasks(state: AppState): Task[] {
  return state.tasks.filter((task) => task.completedAt === null);
}

export function selectCompletedTasks(state: AppState): Task[] {
  return state.tasks.filter((task) => task.completedAt !== null);
}

export function selectBacklogTasks(state: AppState): Task[] {
  return selectActiveTasks(state).filter((task) => task.plannedDate === null);
}
