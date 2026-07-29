"use client";

import { useEffect, useState } from "react";
import { DailyDashboard } from "@/components/today/daily-dashboard";
import type { AppState } from "@/types/app-state";

export default function TodayPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    fetch("/api/state").then((response) => response.json()).then(setState).catch(() => setError("Could not load today's plan"));
  }, []);

  async function mutate(body: unknown) {
    const response = await fetch(`/api/today?date=${today}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error("Could not update daily plan");
    setState(await response.json());
  }

  return (
    <main className="tasks-page">
      {error ? <p className="alert" role="alert">{error}</p> : null}
      {state ? (
        <DailyDashboard
          state={state}
          today={today}
          onAdd={(taskId) => mutate({ action: "add", taskId })}
          onRemove={(taskId) => mutate({ action: "remove", taskId })}
          onCarryOver={() => mutate({ action: "carry-over" })}
          onSetTopPriorities={(taskIds) => mutate({ action: "top-priorities", taskIds })}
        />
      ) : <p>Loading today's plan…</p>}
    </main>
  );
}
