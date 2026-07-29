import { NextResponse } from "next/server";
import { memoryStateRepository } from "@/lib/storage/memory-state-repository";

const userId = "local-user";

export async function GET() {
  const state = await memoryStateRepository.readState(userId);
  return NextResponse.json(state);
}
