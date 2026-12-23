import type { Player, MatchStatus, Innings } from "./match-types";

// User types
export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: Date;
  preferences: UserPreferences;
};

export type UserPreferences = {
  favoriteTeams: string[];
  notificationPreferences: NotificationPreferences;
  theme: "light" | "dark" | "system";
};

export type NotificationPreferences = {
  matchUpdates: boolean;
  chatMessages: boolean;
  predictions: boolean;
};

// Match types
export type Innings = {
  overs: number;
  balls: number;
  score: number;
  wickets: number;
  batsmen: Batsman[];
  bowlers: Bowler[];
  extras: Extras;
};

export type Extras = {
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
  penaltyRuns: number;
};

export type Batsman = {
  name: string;
  status: "not_out" | "out";
  runs: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  strikeRate: number;
};

export type Bowler = {
  name: string;
  overs: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  economy: number;
};

export type FallOfWicket = {
  over: number;
  ball: number;
  batsman: string;
  runsAtStrike: number;
  totalScore: number;
};

export type MatchStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "cancelled";

export type Match = {
  id: string;
  status: MatchStatus;
  tournament: string;
  team1: string;
  team2: string;
  venue: string;
  startTime: Date;
  currentInnings: "1st" | "2nd";
  winner?: string;
  manOfTheMatch?: string;
  scorecard: Innings | null;
  commentary: CommentaryEntry[];
};

export type CommentaryEntry = {
  id: string;
  timecode: string; // e.g., "12.3 overs"
  speaker: "commentator" | "narrator" | "user";
  text: string;
  type: "commentary" | "prediction" | "analysis";
};

export type Prediction = {
  id: string;
  matchId: string;
  type: "result" | "top_scorer" | "highest_wicket_taker";
  prediction: string;
  confidence: number; // 0-100
  createdAt: Date;
  userId: string;
};

// API types
export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type PaginationParams = {
  page: number;
  limit: number;
  search?: string;
};
