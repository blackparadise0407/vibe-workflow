"use client";

import { type FormEvent, useState } from "react";
import type { Priority, Task } from "@/types/app-state";
import type { TaskFormValues } from "./task-form";

type TaskCardProps = {
  task: Task;
  onComplete: (taskId: string) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
  onRestore: (taskId: string) => Promise<void>;
  onUpdate: (taskId: string, values: TaskFormValues) => Promise<void>;
};

export function TaskCard({ task, onComplete, onDelete, onRestore, onUpdate }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [values, setValues] = useState<TaskFormValues>({
    title: task.title,
    priority: task.priority,
    category: task.category ?? "",
    dueDate: task.dueDate ?? "",
    plannedDate: task.plannedDate ?? "",
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onUpdate(task.id, values);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <li className="task-card">
        <form onSubmit={handleSubmit} className="task-card__edit-form">
          <input
            required
            value={values.title}
            onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
          />
          <select
            value={values.priority}
            onChange={(event) => setValues((current) => ({ ...current, priority: event.target.value as Priority }))}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <input
            value={values.category}
            onChange={(event) => setValues((current) => ({ ...current, category: event.target.value }))}
            placeholder="Category"
          />
          <input
            type="date"
            value={values.dueDate}
            onChange={(event) => setValues((current) => ({ ...current, dueDate: event.target.value }))}
          />
          <input
            type="date"
            value={values.plannedDate}
            onChange={(event) => setValues((current) => ({ ...current, plannedDate: event.target.value }))}
          />
          <button type="submit">Save</button>
          <button type="button" onClick={() => setIsEditing(false)}>
            Cancel
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className="task-card">
      <div>
        <strong>{task.title}</strong>
        <span>Priority: {task.priority}</span>
        {task.category ? <span>Category: {task.category}</span> : null}
        {task.dueDate ? <span>Due: {task.dueDate}</span> : null}
        {task.plannedDate ? <span>Planned: {task.plannedDate}</span> : null}
      </div>
      <div className="task-card__actions">
        <button type="button" onClick={() => setIsEditing(true)}>
          Edit
        </button>
        {task.completedAt ? (
          <button type="button" onClick={() => onRestore(task.id)}>
            Restore
          </button>
        ) : (
          <button type="button" onClick={() => onComplete(task.id)}>
            Complete
          </button>
        )}
        <button type="button" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
