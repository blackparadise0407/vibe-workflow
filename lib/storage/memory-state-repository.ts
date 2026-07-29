import { appStateSchema, type AppState } from "@/types/app-state";
import { createInitialState, type StateRepository } from "./state-repository";

const states = new Map<string, AppState>();

export const memoryStateRepository: StateRepository = {
  async readState(userId) {
    const state = states.get(userId) ?? createInitialState();
    states.set(userId, state);
    return appStateSchema.parse(state);
  },
  async writeState(userId, state) {
    const parsed = appStateSchema.parse({ ...state, updatedAt: new Date().toISOString() });
    states.set(userId, parsed);
    return parsed;
  },
};
