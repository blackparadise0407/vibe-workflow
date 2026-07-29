"use client";

import { useEffect, useMemo, useState } from "react";
import { TaskForm, type TaskFormValues } from "@/components/tasks/task-form";
import { TaskList } from "@/components/tasks/task-list";
import {
  selectActiveTasks,
  selectBacklogTasks,
  selectCompletedTasks,
  selectOverdueTasks,
  selectTasksDueToday,
} from "@/features/tasks/task-selectors";
import type { AppState } from "@/types/app-state";

export default function TasksPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchState().then(setState).catch((unknownError: unknown) => {
      setError(unknownError instanceof Error ? unknownError.message : "Could not load tasks");
    });
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const taskGroups = useMemo(() => {
    if (!state) {
      return null;
    }

    return {
      active: selectActiveTasks(state),
      backlog: selectBacklogTasks(state),
      completed: selectCompletedTasks(state),
      dueToday: selectTasksDueToday(state, today),
      overdue: selectOverdueTasks(state, today),
    };
  }, [state, today]);

  async function createTask(values: TaskFormValues) {
    setState(await jsonMutation("/api/tasks", "POST", values));
  }

  async function updateTask(taskId: string, values: TaskFormValues) {
    setState(await jsonMutation(`/api/tasks/${taskId}`, "PATCH", values));
  }

  async function completeTask(taskId: string) {
    setState(await jsonMutation(`/api/tasks/${taskId}/complete`, "POST"));
  }

  async function restoreTask(taskId: string) {
    setState(await jsonMutation(`/api/tasks/${taskId}/restore`, "POST"));
  }

  async function deleteTask(taskId: string) {
    setState(await jsonMutation(`/api/tasks/${taskId}`, "DELETE"));
  }

  return (
    <main className="tasks-page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Trusted backlog</span>
          <h1>Tasks</h1>
          <p>Capture work, add priority and dates, and keep the backlog trustworthy.</p>
        </div>
      </div>
      <TaskForm onSubmit={createTask} />
      {error ? <p className="alert" role="alert">{error}</p> : null}
      {!state || !taskGroups ? (
        <p>Loading tasks…</p>
      ) : (
        <div className="task-sections">
          <TaskList
            title="Due today"
            emptyMessage="No active tasks due today."
            tasks={taskGroups.dueToday}
            onComplete={completeTask}
            onDelete={deleteTask}
            onRestore={restoreTask}
            onUpdate={updateTask}
          />
          <TaskList
            title="Overdue"
            emptyMessage="Nothing is overdue."
            tasks={taskGroups.overdue}
            onComplete={completeTask}
            onDelete={deleteTask}
            onRestore={restoreTask}
            onUpdate={updateTask}
          />
          <TaskList
            title="Backlog"
            emptyMessage="No unplanned active tasks."
            tasks={taskGroups.backlog}
            onComplete={completeTask}
            onDelete={deleteTask}
            onRestore={restoreTask}
            onUpdate={updateTask}
          />
          <TaskList
            title="All active tasks"
            emptyMessage="No active tasks."
            tasks={taskGroups.active}
            onComplete={completeTask}
            onDelete={deleteTask}
            onRestore={restoreTask}
            onUpdate={updateTask}
          />
          <TaskList
            title="Completed"
            emptyMessage="No completed tasks yet."
            tasks={taskGroups.completed}
            onComplete={completeTask}
            onDelete={deleteTask}
            onRestore={restoreTask}
            onUpdate={updateTask}
          />
        </div>
      )}
    </main>
  );
}

async function fetchState(): Promise<AppState> {
  const response = await fetch("/api/state");
  if (!response.ok) {
    throw new Error("Could not load app state");
  }
  return response.json();
}

async function jsonMutation(path: string, method: string, body?: unknown): Promise<AppState> {
  const response = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}
