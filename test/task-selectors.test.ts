import { describe, expect, it } from "vitest";
import {
  selectBacklogTasks,
  selectOverdueTasks,
  selectTasksDueToday,
  selectTasksPlannedForDate,
} from "@/features/tasks/task-selectors";
import { createInitialState } from "@/lib/storage/state-repository";
import type { AppState, Task } from "@/types/app-state";

const baseTask: Task = {
  id: "task-1",
  title: "Task",
  priority: "medium",
  category: null,
  dueDate: null,
  plannedDate: null,
  completedAt: null,
  createdAt: "2026-07-29T00:00:00.000Z",
  updatedAt: "2026-07-29T00:00:00.000Z",
};

function createState(tasks: Task[]): AppState {
  return { ...createInitialState(new Date("2026-07-29T00:00:00.000Z")), tasks };
}

describe("task selectors", () => {
  it("selects due today, overdue, planned, and backlog tasks", () => {
    const dueToday = { ...baseTask, id: "due-today", dueDate: "2026-07-29" };
    const overdue = { ...baseTask, id: "overdue", dueDate: "2026-07-28" };
    const planned = { ...baseTask, id: "planned", plannedDate: "2026-07-29" };
    const backlog = { ...baseTask, id: "backlog" };
    const completed = { ...baseTask, id: "completed", completedAt: "2026-07-29T01:00:00.000Z" };
    const state = createState([dueToday, overdue, planned, backlog, completed]);

    expect(selectTasksDueToday(state, "2026-07-29")).toEqual([dueToday]);
    expect(selectOverdueTasks(state, "2026-07-29")).toEqual([overdue]);
    expect(selectTasksPlannedForDate(state, "2026-07-29")).toEqual([planned]);
    expect(selectBacklogTasks(state)).toEqual([dueToday, overdue, backlog]);
  });
});
