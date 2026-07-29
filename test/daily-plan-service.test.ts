import { describe, expect, it } from "vitest";
import { createTask } from "@/features/tasks/task-service";
import { addTaskToToday, carryOverUnfinishedTasks, removeTaskFromToday, setTopPriorities } from "@/features/today/daily-plan-service";
import { createInitialState, type StateRepository } from "@/lib/storage/state-repository";

function createRepository(): StateRepository {
  let state = createInitialState(new Date("2026-07-29T00:00:00.000Z"));
  return {
    async readState() { return state; },
    async writeState(_userId, nextState) { state = nextState; return state; },
  };
}

describe("daily plan service", () => {
  it("adds and removes tasks from today's plan", async () => {
    const repository = createRepository();
    const created = await createTask(repository, "user-1", { title: "Plan" });
    const taskId = created.tasks[0].id;

    const planned = await addTaskToToday(repository, "user-1", "2026-07-29", { taskId });
    expect(planned.tasks[0].plannedDate).toBe("2026-07-29");
    expect(planned.dailyPlans[0].taskIds).toContain(taskId);

    const removed = await removeTaskFromToday(repository, "user-1", "2026-07-29", { taskId });
    expect(removed.tasks[0].plannedDate).toBeNull();
    expect(removed.dailyPlans[0].taskIds).not.toContain(taskId);
  });

  it("limits top priorities to planned tasks", async () => {
    const repository = createRepository();
    const first = await createTask(repository, "user-1", { title: "First" });
    const second = await createTask(repository, "user-1", { title: "Second" });
    const plannedId = first.tasks[0].id;
    const backlogId = second.tasks[0].id;
    await addTaskToToday(repository, "user-1", "2026-07-29", { taskId: plannedId });

    const state = await setTopPriorities(repository, "user-1", "2026-07-29", { taskIds: [plannedId, backlogId] });

    expect(state.dailyPlans[0].topPriorityTaskIds).toEqual([plannedId]);
  });

  it("carries over unfinished tasks from previous days", async () => {
    const repository = createRepository();
    const created = await createTask(repository, "user-1", { title: "Carry", plannedDate: "2026-07-28" });
    const state = await carryOverUnfinishedTasks(repository, "user-1", "2026-07-29");

    expect(state.tasks.find((task) => task.id === created.tasks[0].id)?.plannedDate).toBe("2026-07-29");
  });
});
