"use client";

import { useMemo } from "react";
import { Badge, Button, Card } from "@/components/ui";
import { selectActiveTasks, selectBacklogTasks, selectOverdueTasks, selectTasksDueToday, selectTasksPlannedForDate } from "@/features/tasks/task-selectors";
import type { AppState } from "@/types/app-state";

type Props = {
  state: AppState;
  today: string;
  onAdd: (taskId: string) => Promise<void>;
  onRemove: (taskId: string) => Promise<void>;
  onCarryOver: () => Promise<void>;
  onSetTopPriorities: (taskIds: string[]) => Promise<void>;
};

export function DailyDashboard({ state, today, onAdd, onRemove, onCarryOver, onSetTopPriorities }: Props) {
  const plan = state.dailyPlans.find((item) => item.date === today);
  const planned = selectTasksPlannedForDate(state, today);
  const backlog = selectBacklogTasks(state).slice(0, 8);
  const dueToday = selectTasksDueToday(state, today);
  const overdue = selectOverdueTasks(state, today);
  const completedToday = state.tasks.filter((task) => task.completedAt?.startsWith(today)).length;
  const topPriorityIds = useMemo(() => plan?.topPriorityTaskIds ?? [], [plan]);

  function toggleTopPriority(taskId: string) {
    const next = topPriorityIds.includes(taskId)
      ? topPriorityIds.filter((id) => id !== taskId)
      : [...topPriorityIds, taskId].slice(0, 3);
    return onSetTopPriorities(next);
  }

  return (
    <div className="grid">
      <div className="page-header">
        <div>
          <span className="eyebrow">Today · {today}</span>
          <h1>Daily plan</h1>
          <p>Limit the day to a focused plan, elevate up to three priorities, and pull unfinished work forward.</p>
        </div>
        <Button className="button-primary" onClick={onCarryOver}>Carry over unfinished</Button>
      </div>
      <div className="stats">
        <div className="stat"><strong>{planned.length}</strong><span>planned tasks</span></div>
        <div className="stat"><strong>{topPriorityIds.length}/3</strong><span>top priorities</span></div>
        <div className="stat"><strong>{completedToday}</strong><span>completed today</span></div>
      </div>
      <section className="task-sections">
        <Card>
          <h2>Today's work</h2>
          {planned.length === 0 ? <p>No tasks planned yet. Add from the backlog below.</p> : null}
          <div className="grid">
            {planned.map((task) => (
              <article className="task-card" key={task.id}>
                <div className="task-card__body">
                  <strong>{task.title}</strong>
                  <div className="task-card__meta">
                    <Badge className={`badge-${task.priority}`}>{task.priority}</Badge>
                    {task.category ? <Badge>{task.category}</Badge> : null}
                    {task.dueDate ? <Badge>Due {task.dueDate}</Badge> : null}
                  </div>
                </div>
                <div className="task-card__actions">
                  <Button className={topPriorityIds.includes(task.id) ? "button-primary" : undefined} onClick={() => toggleTopPriority(task.id)}>
                    {topPriorityIds.includes(task.id) ? "Top priority" : "Make top"}
                  </Button>
                  <Button onClick={() => onRemove(task.id)}>Remove from today</Button>
                </div>
              </article>
            ))}
          </div>
        </Card>
        <Card>
          <h2>Backlog to add</h2>
          {backlog.length === 0 ? <p>Your backlog is clear.</p> : null}
          <div className="grid">
            {backlog.map((task) => (
              <article className="task-card" key={task.id}>
                <strong>{task.title}</strong>
                <div className="task-card__actions">
                  <Badge className={`badge-${task.priority}`}>{task.priority}</Badge>
                  <Button onClick={() => onAdd(task.id)}>Add to today</Button>
                </div>
              </article>
            ))}
          </div>
        </Card>
        <Card>
          <h2>Due today</h2>
          <p>{dueToday.length === 0 ? "No active tasks are due today." : `${dueToday.length} task(s) need attention.`}</p>
        </Card>
        <Card>
          <h2>Overdue</h2>
          <p>{overdue.length === 0 ? "Nothing is overdue." : `${overdue.length} overdue task(s) should be replanned.`}</p>
        </Card>
      </section>
    </div>
  );
}
