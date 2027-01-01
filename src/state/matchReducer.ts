import { MatchEvent, MatchEventType, MatchState, TeamState } from '../types';

export type MatchAction =
  | { type: 'START_MATCH' }
  | { type: 'PAUSE_MATCH' }
  | { type: 'TICK_MINUTE' }
  | { type: 'SET_LANGUAGE'; language: MatchState['language'] }
  | { type: 'SET_COMMENTATOR'; commentator: MatchState['commentator'] }
  | {
      type: 'RECORD_EVENT';
      eventType: MatchEventType;
      side: 'home' | 'away';
      playerName?: string;
      commentary: string;
    }
  | { type: 'RESET_MATCH'; homeName: string; awayName: string };

const createTeam = (id: string, name: string, shortName: string): TeamState => ({
  id,
  name,
  shortName,
  score: 0,
  possession: 50,
  shots: 0,
  yellowCards: 0,
  redCards: 0,
});

export const createInitialMatchState = (
  roomCode = 'PITCH-01',
  homeName = 'Home XI',
  awayName = 'Away XI'
): MatchState => ({
  roomCode,
  minute: 0,
  isRunning: false,
  language: 'ar',
  commentator: 'chawali',
  homeTeam: createTeam('home', homeName, homeName.slice(0, 3).toUpperCase()),
  awayTeam: createTeam('away', awayName, awayName.slice(0, 3).toUpperCase()),
  events: [],
  updatedAt: Date.now(),
});

export function matchReducer(state: MatchState, action: MatchAction): MatchState {
  switch (action.type) {
    case 'START_MATCH':
      return { ...state, isRunning: true, updatedAt: Date.now() };

    case 'PAUSE_MATCH':
      return { ...state, isRunning: false, updatedAt: Date.now() };

    case 'TICK_MINUTE': {
      if (!state.isRunning) return state;
      const nextMinute = Math.min(90, state.minute + 1);
      const isRunning = nextMinute < 90;
      return {
        ...state,
        minute: nextMinute,
        isRunning,
        updatedAt: Date.now(),
      };
    }

    case 'SET_LANGUAGE':
      return { ...state, language: action.language, updatedAt: Date.now() };

    case 'SET_COMMENTATOR':
      return { ...state, commentator: action.commentator, updatedAt: Date.now() };

    case 'RECORD_EVENT': {
      const isHome = action.side === 'home';
      const target = isHome ? state.homeTeam : state.awayTeam;
      const other = isHome ? state.awayTeam : state.homeTeam;

      const updatedTarget: TeamState = {
        ...target,
        score: action.eventType === 'goal' ? target.score + 1 : target.score,
        shots:
          action.eventType === 'goal' || action.eventType === 'chance'
            ? target.shots + 1
            : target.shots,
        yellowCards:
          action.eventType === 'card' ? target.yellowCards + 1 : target.yellowCards,
        possession: Math.min(75, target.possession + 2),
      };

      const updatedOther: TeamState = {
        ...other,
        possession: Math.max(25, 100 - updatedTarget.possession),
      };

      const newEvent: MatchEvent = {
        id: `${state.minute}-${Date.now()}`,
        minute: state.minute,
        type: action.eventType,
        teamId: target.id,
        playerName: action.playerName,
        commentary: action.commentary,
      };

      return {
        ...state,
        homeTeam: isHome ? updatedTarget : updatedOther,
        awayTeam: isHome ? updatedOther : updatedTarget,
        events: [newEvent, ...state.events],
        updatedAt: Date.now(),
      };
    }

    case 'RESET_MATCH':
      return createInitialMatchState(
        state.roomCode,
        action.homeName || state.homeTeam.name,
        action.awayName || state.awayTeam.name
      );

    default:
      return state;
  }
}
