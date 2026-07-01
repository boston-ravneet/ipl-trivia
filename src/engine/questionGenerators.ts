import { getDeathOversTimerSeconds } from '../config/gameConfig';
import { getDatabase } from './dataStore';
import {
  generateFirstIplHighestScore,
  generateHighestScoreEver,
  generateMostRunsCareer,
  generateMostRunsSingleSeason,
  generateMostWicketsCareer,
  generateSeasonMostWickets,
  generateSeasonMostWicketsHard,
  generateSeasonOrangeCapRuns,
  generateTopRunsLeaderboard,
  generateTopWicketsLeaderboard,
} from './statsQuestionGenerators';
import { attachInsight } from './insights';
import type {
  DifficultyPhase,
  IPLDatabase,
  Question,
  QuestionCategory,
  QuestionDraft,
} from './types';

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

function franchiseName(id: string): string {
  return getDatabase().franchises.find((f) => f.id === id)?.name ?? id;
}

function activeFranchiseIds(): string[] {
  return ['RCB', 'CSK', 'MI', 'KKR', 'RR', 'SRH', 'DC', 'PBKS', 'GT', 'LSG'];
}

function getPhase(questionNumber: number): DifficultyPhase {
  if (questionNumber <= 10) return 'powerplay';
  if (questionNumber <= 30) return 'middle';
  return 'death';
}

function buildOptions(correct: string, pool: string[], count = 4): { options: string[]; correctIndex: number } {
  const uniquePool = [...new Set(pool.filter((o) => o !== correct))];
  const distractors = shuffle(uniquePool).slice(0, count - 1);
  const options = shuffle([correct, ...distractors]);
  return { options, correctIndex: options.indexOf(correct) };
}

function generateFranchiseHopper(difficulty: DifficultyPhase): QuestionDraft {
  const players = uniquePlayers().filter((p) => p.teams_played_for.length >= 1);
  const player = pickRandom(players);
  const playedIds = new Set(player.teams_played_for);
  const notPlayed = getDatabase().franchises.filter((f) => !playedIds.has(f.id));
  const correctFranchise = notPlayed.length > 0 ? pickRandom(notPlayed) : pickRandom(getDatabase().franchises);

  const optionPool = getDatabase().franchises.map((f) => f.name);
  const { options, correctIndex } = buildOptions(correctFranchise.name, optionPool);

  return {
    id: nextId(),
    category: 'FRANCHISE HOPPER',
    text: `Which of these teams has ${player.name} NOT played for?`,
    options,
    correctIndex,
    difficulty,
  };
}

function generateFranchiseId(difficulty: DifficultyPhase): QuestionDraft {
  const franchise = pickRandom(getDatabase().franchises.filter((f) => activeFranchiseIds().includes(f.id)));
  const wrongFranchises = getDatabase().franchises.filter((f) => f.id !== franchise.id);
  const { options, correctIndex } = buildOptions(
    franchise.name,
    wrongFranchises.map((f) => f.name),
  );

  return {
    id: nextId(),
    category: 'FRANCHISE ID',
    text: `Which franchise is known as "${franchise.id}"?`,
    options,
    correctIndex,
    difficulty,
  };
}

function generateChampion(difficulty: DifficultyPhase): QuestionDraft {
  const season = pickRandom(getDatabase().seasons);
  const wrongTeams = getDatabase().seasons
    .filter((s) => s.champion !== season.champion)
    .map((s) => s.champion);
  const { options, correctIndex } = buildOptions(season.champion, wrongTeams);

  return {
    id: nextId(),
    category: 'CHAMPION',
    text: `Which team won IPL Season ${season.season_num} (${season.year})?`,
    options,
    correctIndex,
    difficulty,
  };
}

function generateCapWinner(difficulty: DifficultyPhase): QuestionDraft {
  const season = pickRandom(getDatabase().seasons);
  const capType = Math.random() > 0.5 ? 'Orange' : 'Purple';
  const correct = capType === 'Orange' ? season.orange_cap : season.purple_cap;
  const allCaps = getDatabase().seasons.flatMap((s) => [s.orange_cap, s.purple_cap]);
  const { options, correctIndex } = buildOptions(correct, allCaps);

  return {
    id: nextId(),
    category: 'CAP WINNERS',
    text: `Who won the ${capType} Cap in ${season.year}?`,
    options,
    correctIndex,
    difficulty,
  };
}

function countChampionships(franchiseId: string): number {
  return getDatabase().seasons.filter((s) => s.champion_id === franchiseId).length;
}

function generateTitleCount(difficulty: DifficultyPhase): QuestionDraft {
  const franchise = pickRandom(getDatabase().franchises.filter((f) => activeFranchiseIds().includes(f.id)));
  const correctCount = countChampionships(franchise.id);
  const counts = new Set<number>();
  for (const f of getDatabase().franchises) {
    counts.add(countChampionships(f.id));
  }
  const wrongCounts = [...counts].filter((c) => c !== correctCount);
  const optionNumbers = shuffle([
    correctCount,
    ...shuffle(wrongCounts).slice(0, 3),
  ]).map(String);
  const correctStr = String(correctCount);

  return {
    id: nextId(),
    category: 'TITLE COUNT',
    text: `How many times did ${franchise.name} win the IPL championship (Seasons 1–19)?`,
    options: optionNumbers,
    correctIndex: optionNumbers.indexOf(correctStr),
    difficulty,
  };
}

function generatePlayerTeamHistory(difficulty: DifficultyPhase): QuestionDraft {
  const player = pickRandom(uniquePlayers().filter((p) => p.teams_played_for.length >= 2));
  const correctId = pickRandom(player.teams_played_for);
  const correct = franchiseName(correctId);
  const wrongIds = activeFranchiseIds().filter((id) => !player.teams_played_for.includes(id));
  const wrongNames = wrongIds.map(franchiseName);
  const { options, correctIndex } = buildOptions(correct, wrongNames);

  return {
    id: nextId(),
    category: 'FRANCHISE HOPPER',
    text: `Which team did ${player.name} play for in the IPL?`,
    options,
    correctIndex,
    difficulty,
  };
}

const POWERPLAY_GENERATORS = [
  generateFranchiseId,
  generateChampion,
  generateFranchiseHopper,
  generateFirstIplHighestScore,
  generateHighestScoreEver,
];

const MIDDLE_GENERATORS = [
  generateCapWinner,
  generatePlayerTeamHistory,
  generateFranchiseHopper,
  generateChampion,
  generateMostRunsCareer,
  generateMostWicketsCareer,
  generateTopRunsLeaderboard,
  generateTopWicketsLeaderboard,
  generateSeasonOrangeCapRuns,
];

const DEATH_GENERATORS = [
  generateTitleCount,
  generateCapWinner,
  generatePlayerTeamHistory,
  generateMostRunsSingleSeason,
  generateSeasonMostWickets,
  generateSeasonMostWicketsHard,
  generateHighestScoreEver,
];

export function generateQuestion(questionNumber: number): Question {
  const difficulty = getPhase(questionNumber);
  let generators: ((d: DifficultyPhase) => QuestionDraft)[];

  switch (difficulty) {
    case 'powerplay':
      generators = POWERPLAY_GENERATORS;
      break;
    case 'middle':
      generators = MIDDLE_GENERATORS;
      break;
    case 'death':
      generators = DEATH_GENERATORS;
      break;
  }

  return attachInsight(pickRandom(generators)(difficulty));
}

export function getDifficultyPhase(questionNumber: number): DifficultyPhase {
  return getPhase(questionNumber);
}

export function getPhaseLabel(phase: DifficultyPhase): string {
  switch (phase) {
    case 'powerplay':
      return 'THE POWERPLAY';
    case 'middle':
      return 'THE MIDDLE OVERS';
    case 'death':
      return 'THE DEATH OVERS';
  }
}

export function getStartQuestionForPhase(phase: DifficultyPhase): number {
  switch (phase) {
    case 'powerplay':
      return 1;
    case 'middle':
      return 11;
    case 'death':
      return 31;
  }
}

/** Hints available per phase — like cricket scoring: 3, 4, 6. */
export const PHASE_HINTS: Record<DifficultyPhase, number> = {
  powerplay: 3,
  middle: 4,
  death: 6,
};

/** Runs awarded for a correct answer in each phase. */
export const PHASE_RUNS: Record<DifficultyPhase, number> = {
  powerplay: 3,
  middle: 4,
  death: 6,
};

export function getHintsForPhase(phase: DifficultyPhase): number {
  return PHASE_HINTS[phase];
}

export function getRunsForCorrectAnswer(
  phase: DifficultyPhase,
  timeRemaining: number,
): number {
  if (phase === 'death') {
    const halfTime = getDeathOversTimerSeconds() / 2;
    return timeRemaining < halfTime ? PHASE_RUNS.middle : PHASE_RUNS.death;
  }
  return PHASE_RUNS[phase];
}

export { getDatabase as iplDatabase } from './dataStore';

export { getDeathOversTimerSeconds } from '../config/gameConfig';
