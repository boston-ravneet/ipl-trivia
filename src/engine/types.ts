export interface Franchise {
  id: string;
  name: string;
  colors: [string, string];
}

export interface Season {
  season_num: number;
  year: number;
  champion: string;
  champion_id: string;
  orange_cap: string;
  purple_cap: string;
  runner_up?: string;
  final_score?: string;
}

export interface Player {
  name: string;
  teams_played_for: string[];
  orange_caps: number[];
  purple_caps: number[];
  is_active: boolean;
}

export interface IPLDatabase {
  franchises: Franchise[];
  seasons: Season[];
  players: Player[];
}

export interface InningsRecord {
  player: string;
  score: number;
  not_out?: boolean;
  year: number;
  season_num: number;
}

export interface CareerRunsLeader {
  player: string;
  runs: number;
}

export interface CareerWicketsLeader {
  player: string;
  wickets: number;
}

export interface SeasonBowlingLeader {
  season_num: number;
  year: number;
  player: string;
  wickets: number;
}

export interface SeasonBattingLeader {
  season_num: number;
  year: number;
  player: string;
  runs: number;
}

export interface IPLStats {
  as_of: string;
  highest_innings_ever: InningsRecord;
  first_season_highest_innings: InningsRecord;
  career_most_runs: CareerRunsLeader[];
  career_most_wickets: CareerWicketsLeader[];
  most_runs_single_season: CareerRunsLeader & { year: number; season_num: number };
  season_purple_cap: SeasonBowlingLeader[];
  season_orange_cap_runs: SeasonBattingLeader[];
}

export type GameStatus = 'playing' | 'feedback' | 'gameover';

export type QuestionCategory =
  | 'FRANCHISE HOPPER'
  | 'CAP WINNERS'
  | 'TITLE COUNT'
  | 'CHAMPION'
  | 'FRANCHISE ID'
  | 'HIGHEST SCORE'
  | 'MOST RUNS'
  | 'MOST WICKETS';

export type DifficultyPhase = 'powerplay' | 'middle' | 'death';

export interface Question {
  id: string;
  category: QuestionCategory;
  text: string;
  options: string[];
  correctIndex: number;
  difficulty: DifficultyPhase;
  insight: string;
}

export type QuestionDraft = Omit<Question, 'insight'>;

export interface GameConfig {
  death_overs_timer_seconds: number;
  insight_display_seconds: number;
}

export interface GameState {
  status: GameStatus;
  score: number;
  questionNumber: number;
  wicketsRemaining: number;
  maxWickets: number;
  currentQuestion: Question | null;
  selectedIndex: number | null;
  highScore: number;
  adRefreshKey: number;
  timeRemaining: number;
  timerActive: boolean;
  hintsRemaining: number;
  hintText: string | null;
  eliminatedIndices: number[];
  lastEndedPhase: DifficultyPhase;
}
