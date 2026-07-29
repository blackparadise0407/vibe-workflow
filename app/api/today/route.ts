import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { addTaskToToday, carryOverUnfinishedTasks, removeTaskFromToday, setTopPriorities } from "@/features/today/daily-plan-service";
import { memoryStateRepository } from "@/lib/storage/memory-state-repository";

const userId = "local-user";

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const date = url.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
    const body = await request.json();
    const action = body.action;

    if (action === "add") return NextResponse.json(await addTaskToToday(memoryStateRepository, userId, date, body));
    if (action === "remove") return NextResponse.json(await removeTaskFromToday(memoryStateRepository, userId, date, body));
    if (action === "top-priorities") return NextResponse.json(await setTopPriorities(memoryStateRepository, userId, date, body));
    if (action === "carry-over") return NextResponse.json(await carryOverUnfinishedTasks(memoryStateRepository, userId, date));

    return NextResponse.json({ error: "Unsupported today action" }, { status: 400 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Invalid daily plan payload", issues: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message.startsWith("Task not found")) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    throw error;
  }
}
