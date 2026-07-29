"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui";
import type { Priority } from "@/types/app-state";

export type TaskFormValues = {
  title: string;
  priority: Priority;
  category: string;
  dueDate: string;
  plannedDate: string;
};

const initialValues: TaskFormValues = {
  title: "",
  priority: "medium",
  category: "",
  dueDate: "",
  plannedDate: "",
};

type TaskFormProps = {
  onSubmit: (values: TaskFormValues) => Promise<void>;
};

export function TaskForm({ onSubmit }: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(values);
      setValues(initialValues);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <label>
        Task
        <input
          required
          value={values.title}
          onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
          placeholder="What needs to get done?"
        />
      </label>
      <label>
        Priority
        <select
          value={values.priority}
          onChange={(event) => setValues((current) => ({ ...current, priority: event.target.value as Priority }))}
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>
      <label>
        Category
        <input
          value={values.category}
          onChange={(event) => setValues((current) => ({ ...current, category: event.target.value }))}
          placeholder="Optional tag"
        />
      </label>
      <label>
        Due date
        <input
          type="date"
          value={values.dueDate}
          onChange={(event) => setValues((current) => ({ ...current, dueDate: event.target.value }))}
        />
      </label>
      <label>
        Planned date
        <input
          type="date"
          value={values.plannedDate}
          onChange={(event) => setValues((current) => ({ ...current, plannedDate: event.target.value }))}
        />
      </label>
      <Button className="button-primary" type="submit" disabled={isSubmitting || values.title.trim().length === 0}>
        {isSubmitting ? "Adding…" : "Add task"}
      </Button>
    </form>
  );
}
