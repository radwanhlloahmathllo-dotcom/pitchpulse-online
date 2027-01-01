import { MatchState } from './types';

const STORAGE_KEY_PREFIX = 'pitchpulse_match_';

export function saveMatchState(state: MatchState): void {
  try {
    const key = `${STORAGE_KEY_PREFIX}${state.roomCode}`;
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function loadMatchState(roomCode: string): MatchState | null {
  try {
    const key = `${STORAGE_KEY_PREFIX}${roomCode}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as MatchState;
  } catch {
    return null;
  }
}

export function clearMatchState(roomCode: string): void {
  try {
    const key = `${STORAGE_KEY_PREFIX}${roomCode}`;
    localStorage.removeItem(key);
  } catch {
    // Ignore errors
  }
}
