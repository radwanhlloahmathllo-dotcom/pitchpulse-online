export type Language = 'ar' | 'fr' | 'en';

export type CommentatorPersona = 'chawali' | 'derradji' | 'khlif';

export type MatchEventType =
  | 'kickoff'
  | 'goal'
  | 'chance'
  | 'card'
  | 'substitution'
  | 'halftime'
  | 'fulltime';

export interface TeamState {
  id: string;
  name: string;
  shortName: string;
  score: number;
  possession: number;
  shots: number;
  yellowCards: number;
  redCards: number;
}

export interface MatchEvent {
  id: string;
  minute: number;
  type: MatchEventType;
  teamId?: string;
  playerName?: string;
  commentary: string;
}

export interface MatchState {
  roomCode: string;
  minute: number;
  isRunning: boolean;
  language: Language;
  commentator: CommentatorPersona;
  homeTeam: TeamState;
  awayTeam: TeamState;
  events: MatchEvent[];
  updatedAt: number;
}
