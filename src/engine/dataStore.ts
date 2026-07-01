import bundledDatabase from '../data/iplDatabase.json';
import bundledGameConfig from '../data/gameConfig.json';
import bundledStats from '../data/iplStats.json';
import type { GameConfig, IPLDatabase, IPLStats } from '../engine/types';

export interface GameDataBundle {
  database: IPLDatabase;
  stats: IPLStats;
  gameConfig: GameConfig;
}

const bundled: GameDataBundle = {
  database: bundledDatabase as unknown as IPLDatabase,
  stats: bundledStats as unknown as IPLStats,
  gameConfig: bundledGameConfig as unknown as GameConfig,
};

let active: GameDataBundle = { ...bundled };

export function getBundledGameData(): GameDataBundle {
  return bundled;
}

export function getGameData(): GameDataBundle {
  return active;
}

export function getDatabase(): IPLDatabase {
  return active.database;
}

export function getStats(): IPLStats {
  return active.stats;
}

export function getGameConfig(): GameConfig {
  return active.gameConfig;
}

export function getDeathOversTimerSeconds(): number {
  return active.gameConfig.death_overs_timer_seconds;
}

export function getInsightDisplayMs(): number {
  const seconds = active.gameConfig.insight_display_seconds ?? 5;
  return seconds * 1000;
}

export function hydrateGameData(partial: Partial<GameDataBundle>): void {
  active = {
    database: partial.database ?? active.database,
    stats: partial.stats ?? active.stats,
    gameConfig: partial.gameConfig ?? active.gameConfig,
  };
}

export function resetGameDataToBundled(): void {
  active = { ...bundled };
}
