import { UserState } from '../types';
import { INITIAL_STATE } from '../constants';

const STORAGE_KEY = 'nihongo_zero_progress_v1';

export const saveProgress = (state: UserState): void => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serializedState);
  } catch (e) {
    console.error("Failed to save progress", e);
  }
};

export const loadProgress = (): UserState => {
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (serializedState === null) {
      return INITIAL_STATE;
    }
    return JSON.parse(serializedState);
  } catch (e) {
    console.error("Failed to load progress", e);
    return INITIAL_STATE;
  }
};

export const exportProgress = (): string => {
  const state = loadProgress();
  return JSON.stringify(state, null, 2);
};

export const importProgress = (jsonString: string): UserState | null => {
  try {
    const state = JSON.parse(jsonString) as UserState;
    // Basic validation
    if (state.currentGroupId && Array.isArray(state.unlockedGroupIds)) {
      saveProgress(state);
      return state;
    }
    return null;
  } catch (e) {
    return null;
  }
};
