// Shared match type definitions used by both client and server

export type Player = {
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

export type Extras = {
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
  penaltyRuns: number;
};

export type Innings = {
  overs: number;
  balls: number;
  score: number;
  wickets: number;
  batsmen: Player[];
  bowlers: Bowler[];
  extras: Extras;
};

export type MatchStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "cancelled";

export type FallOfWicket = {
  over: number;
  ball: number;
  batsman: string;
  runsAtStrike: number;
  totalScore: number;
};

export type CommentaryEntry = {
  id: string;
  matchId: string;
  speaker: string;
  text: string;
  type: "commentary" | "prediction" | "analysis";
  timecode?: string;
  createdAt: Date;
};

export type Match = {
  id: string;
  status: MatchStatus;
  tournament: string;
  team1: string;
  team2: string;
  venue: string;
  startTime: Date;
  currentInnings: "1st" | "2nd" | null;
  winner?: string;
  manOfTheMatch?: string;
  scorecard: Innings | null;
  commentary: CommentaryEntry[];
};

export type Prediction = {
  id: string;
  matchId: string;
  userId: string;
  type: "result" | "top_scorer" | "highest_wicket_taker";
  prediction: string;
  confidence: number;
  createdAt: Date;
};
