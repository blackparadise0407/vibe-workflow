import { NextResponse } from "next/server";
import { completeTask, TaskNotFoundError } from "@/features/tasks/task-service";
import { memoryStateRepository } from "@/lib/storage/memory-state-repository";

const userId = "local-user";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const state = await completeTask(memoryStateRepository, userId, id);
    return NextResponse.json(state);
  } catch (error) {
    if (error instanceof TaskNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    throw error;
  }
}
