"use client";

import { type FormEvent, useState } from "react";
import type { Priority, Task } from "@/types/app-state";
import { Badge, Button } from "@/components/ui";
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
          <Button className="button-primary" type="submit">Save</Button>
          <Button type="button" onClick={() => setIsEditing(false)}>
            Cancel
          </Button>
        </form>
      </li>
    );
  }

  return (
    <li className="task-card">
      <div className="task-card__body">
        <strong>{task.title}</strong>
        <div className="task-card__meta">
          <Badge className={`badge-${task.priority}`}>{task.priority}</Badge>
          {task.category ? <Badge>{task.category}</Badge> : null}
          {task.dueDate ? <Badge>Due {task.dueDate}</Badge> : null}
          {task.plannedDate ? <Badge>Planned {task.plannedDate}</Badge> : null}
        </div>
      </div>
      <div className="task-card__actions">
        <Button type="button" onClick={() => setIsEditing(true)}>
          Edit
        </Button>
        {task.completedAt ? (
          <Button type="button" onClick={() => onRestore(task.id)}>
            Restore
          </Button>
        ) : (
          <Button className="button-primary" type="button" onClick={() => onComplete(task.id)}>
            Complete
          </Button>
        )}
        <Button className="button-danger" type="button" onClick={() => onDelete(task.id)}>
          Delete
        </Button>
      </div>
    </li>
  );
}
