import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { deleteTask, TaskNotFoundError, updateTask } from "@/features/tasks/task-service";
import { memoryStateRepository } from "@/lib/storage/memory-state-repository";

const userId = "local-user";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const state = await updateTask(memoryStateRepository, userId, id, await request.json());
    return NextResponse.json(state);
  } catch (error) {
    return handleTaskRouteError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const state = await deleteTask(memoryStateRepository, userId, id);
    return NextResponse.json(state);
  } catch (error) {
    return handleTaskRouteError(error);
  }
}

function handleTaskRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Invalid task payload", issues: error.issues }, { status: 400 });
  }

  if (error instanceof TaskNotFoundError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  throw error;
}
