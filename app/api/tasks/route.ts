import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createTask } from "@/features/tasks/task-service";
import { memoryStateRepository } from "@/lib/storage/memory-state-repository";

const userId = "local-user";

export async function POST(request: Request) {
  try {
    const state = await createTask(memoryStateRepository, userId, await request.json());
    return NextResponse.json(state, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Invalid task payload", issues: error.issues }, { status: 400 });
    }
    throw error;
  }
}
