"use client";

import type { Task } from "@/types/app-state";
import { TaskCard } from "./task-card";
import type { TaskFormValues } from "./task-form";

type TaskListProps = {
  title: string;
  emptyMessage: string;
  tasks: Task[];
  onComplete: (taskId: string) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
  onRestore: (taskId: string) => Promise<void>;
  onUpdate: (taskId: string, values: TaskFormValues) => Promise<void>;
};

export function TaskList(props: TaskListProps) {
  return (
    <section className="task-list">
      <h2>{props.title}</h2>
      {props.tasks.length === 0 ? (
        <p>{props.emptyMessage}</p>
      ) : (
        <ul>
          {props.tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={props.onComplete}
              onDelete={props.onDelete}
              onRestore={props.onRestore}
              onUpdate={props.onUpdate}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
