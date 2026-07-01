import { getDatabase, getStats } from './dataStore';
import type { DifficultyPhase, IPLDatabase, QuestionDraft, SeasonBowlingLeader } from './types';

function stats() {
  return getStats();
}

let questionCounter = 0;

function nextId(): string {
  questionCounter += 1;
  return `q-${Date.now()}-${questionCounter}`;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uniquePlayers(): IPLDatabase['players'] {
  const seen = new Set<string>();
  return getDatabase().players.filter((p) => {
    if (seen.has(p.name)) return false;
    seen.add(p.name);
    return true;
  });
}

function allPlayerNames(): string[] {
  const names = new Set<string>();
  for (const p of uniquePlayers()) names.add(p.name);
  for (const r of stats().career_most_runs) names.add(r.player);
  for (const w of stats().career_most_wickets) names.add(w.player);
  for (const s of stats().season_purple_cap) names.add(s.player);
  for (const s of stats().season_orange_cap_runs) names.add(s.player);
  names.add(stats().highest_innings_ever.player);
  names.add(stats().first_season_highest_innings.player);
  names.add(stats().most_runs_single_season.player);
  return [...names];
}

function buildPlayerOptions(correct: string): { options: string[]; correctIndex: number } {
  const pool = allPlayerNames().filter((n) => n !== correct);
  const distractors = shuffle(pool).slice(0, 3);
  const options = shuffle([correct, ...distractors]);
  return { options, correctIndex: options.indexOf(correct) };
}

function scoreLabel(score: number, notOut?: boolean): string {
  return notOut ? `${score}*` : String(score);
}

export function generateHighestScoreEver(difficulty: DifficultyPhase): QuestionDraft {
  const record = stats().highest_innings_ever;
  const { options, correctIndex } = buildPlayerOptions(record.player);

  return {
    id: nextId(),
    category: 'HIGHEST SCORE',
    text: `Who holds the record for the highest individual score in IPL history (${scoreLabel(record.score, record.not_out)} runs)?`,
    options,
    correctIndex,
    difficulty,
  };
}

export function generateFirstIplHighestScore(difficulty: DifficultyPhase): QuestionDraft {
  const record = stats().first_season_highest_innings;
  const { options, correctIndex } = buildPlayerOptions(record.player);

  return {
    id: nextId(),
    category: 'HIGHEST SCORE',
    text: `Who scored the highest individual innings in the first IPL season (${record.year}) — ${scoreLabel(record.score, record.not_out)} runs in the opening match?`,
    options,
    correctIndex,
    difficulty,
  };
}

export function generateMostRunsCareer(difficulty: DifficultyPhase): QuestionDraft {
  const leader = stats().career_most_runs[0];
  const { options, correctIndex } = buildPlayerOptions(leader.player);

  return {
    id: nextId(),
    category: 'MOST RUNS',
    text: 'Who has scored the most runs in IPL history (all seasons combined)?',
    options,
    correctIndex,
    difficulty,
  };
}

export function generateMostWicketsCareer(difficulty: DifficultyPhase): QuestionDraft {
  const leader = stats().career_most_wickets[0];
  const { options, correctIndex } = buildPlayerOptions(leader.player);

  return {
    id: nextId(),
    category: 'MOST WICKETS',
    text: 'Who has taken the most wickets in IPL history (all seasons combined)?',
    options,
    correctIndex,
    difficulty,
  };
}

export function generateMostRunsSingleSeason(difficulty: DifficultyPhase): QuestionDraft {
  const record = stats().most_runs_single_season;
  const { options, correctIndex } = buildPlayerOptions(record.player);

  return {
    id: nextId(),
    category: 'MOST RUNS',
    text: `Who scored the most runs in a single IPL season — ${record.runs} runs in ${record.year}?`,
    options,
    correctIndex,
    difficulty,
  };
}

const SEASON_WICKET_TEMPLATES = [
  (s: SeasonBowlingLeader) =>
    `Who took the most wickets in IPL Season ${s.season_num} (${s.year})?`,
  (s: SeasonBowlingLeader) =>
    `Who won the Purple Cap (most wickets) in the ${s.year} IPL?`,
  (s: SeasonBowlingLeader) =>
    `In IPL Season ${s.season_num} (${s.year}), who was the leading wicket-taker with ${s.wickets} wickets?`,
];

export function generateSeasonMostWickets(difficulty: DifficultyPhase): QuestionDraft {
  const season = pickRandom(stats().season_purple_cap);
  const template = pickRandom(SEASON_WICKET_TEMPLATES);
  const { options, correctIndex } = buildPlayerOptions(season.player);

  return {
    id: nextId(),
    category: 'MOST WICKETS',
    text: template(season),
    options,
    correctIndex,
    difficulty,
  };
}

/** Harder: only early/mid seasons (1–10) where names are less obvious. */
export function generateSeasonMostWicketsHard(difficulty: DifficultyPhase): QuestionDraft {
  const early = stats().season_purple_cap.filter((s) => s.season_num <= 10);
  const season = pickRandom(early);
  const others = stats().season_purple_cap
    .filter((s) => s.season_num !== season.season_num)
    .map((s) => s.player);
  const distractors = shuffle(others).slice(0, 3);
  const options = shuffle([season.player, ...distractors]);

  return {
    id: nextId(),
    category: 'MOST WICKETS',
    text: `Who took the most wickets in IPL Season ${season.season_num} (${season.year})?`,
    options,
    correctIndex: options.indexOf(season.player),
    difficulty,
  };
}

export function generateSeasonOrangeCapRuns(difficulty: DifficultyPhase): QuestionDraft {
  const season = pickRandom(stats().season_orange_cap_runs);
  const { options, correctIndex } = buildPlayerOptions(season.player);

  return {
    id: nextId(),
    category: 'MOST RUNS',
    text: `Who won the Orange Cap in ${season.year} with ${season.runs} runs?`,
    options,
    correctIndex,
    difficulty,
  };
}

export function generateTopRunsLeaderboard(difficulty: DifficultyPhase): QuestionDraft {
  const entries = shuffle(stats().career_most_runs.slice(0, 4));
  const correct = entries.reduce((a, b) => (a.runs >= b.runs ? a : b));
  const options = shuffle(entries.map((e) => e.player));

  return {
    id: nextId(),
    category: 'MOST RUNS',
    text: 'Among these players, who has scored the MOST runs in IPL history?',
    options,
    correctIndex: options.indexOf(correct.player),
    difficulty,
  };
}

export function generateTopWicketsLeaderboard(difficulty: DifficultyPhase): QuestionDraft {
  const entries = shuffle(stats().career_most_wickets.slice(0, 4));
  const correct = entries.reduce((a, b) => (a.wickets >= b.wickets ? a : b));
  const options = shuffle(entries.map((e) => e.player));

  return {
    id: nextId(),
    category: 'MOST WICKETS',
    text: 'Among these bowlers, who has taken the MOST wickets in IPL history?',
    options,
    correctIndex: options.indexOf(correct.player),
    difficulty,
  };
}

export { getStats as iplStatsData } from './dataStore';
