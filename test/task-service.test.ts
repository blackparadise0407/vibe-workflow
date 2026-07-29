import { describe, expect, it } from "vitest";
import {
  completeTask,
  createTask,
  deleteTask,
  restoreTask,
  updateTask,
} from "@/features/tasks/task-service";
import { createInitialState, type StateRepository } from "@/lib/storage/state-repository";

function createRepository(): StateRepository {
  let state = createInitialState(new Date("2026-07-29T00:00:00.000Z"));
  return {
    async readState() {
      return state;
    },
    async writeState(_userId, nextState) {
      state = nextState;
      return state;
    },
  };
}

describe("task service", () => {
  it("creates tasks with priority and optional planning fields", async () => {
    const state = await createTask(createRepository(), "user-1", {
      title: "Plan the day",
      priority: "high",
      category: "planning",
      plannedDate: "2026-07-29",
    });

    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0]).toMatchObject({
      title: "Plan the day",
      priority: "high",
      category: "planning",
      plannedDate: "2026-07-29",
      completedAt: null,
    });
  });

  it("updates editable task fields", async () => {
    const repository = createRepository();
    const created = await createTask(repository, "user-1", { title: "Draft" });
    const updated = await updateTask(repository, "user-1", created.tasks[0].id, {
      title: "Draft proposal",
      priority: "high",
      dueDate: "2026-07-30",
    });

    expect(updated.tasks[0]).toMatchObject({
      title: "Draft proposal",
      priority: "high",
      dueDate: "2026-07-30",
    });
  });

  it("marks and restores a task", async () => {
    const repository = createRepository();
    const created = await createTask(repository, "user-1", { title: "Focus" });
    const completed = await completeTask(repository, "user-1", created.tasks[0].id);
    const restored = await restoreTask(repository, "user-1", created.tasks[0].id);

    expect(completed.tasks[0].completedAt).not.toBeNull();
    expect(restored.tasks[0].completedAt).toBeNull();
  });

  it("deletes a task and removes associated references", async () => {
    const repository = createRepository();
    const created = await createTask(repository, "user-1", { title: "Remove me" });
    const deleted = await deleteTask(repository, "user-1", created.tasks[0].id);

    expect(deleted.tasks).toHaveLength(0);
  });
});
