import { getDatabase } from '../engine/dataStore';
import type { Franchise } from '../engine/types';
import { Colors } from '../theme/colors';

export interface FranchiseBadgeData {
  abbreviation: string;
  primary: string;
  secondary: string;
}

const ALIASES: Record<string, string> = {
  'kings xi punjab': 'PBKS',
  'delhi daredevils': 'DC',
  'royal challengers bangalore': 'RCB',
};

let franchiseById = new Map<string, Franchise>();
const nameLookup = new Map<string, Franchise>();

function registerName(key: string, franchise: Franchise): void {
  nameLookup.set(key.toLowerCase().trim(), franchise);
}

export function rebuildFranchiseLookups(): void {
  const database = getDatabase();
  franchiseById = new Map(database.franchises.map((f) => [f.id, f]));
  nameLookup.clear();

  for (const franchise of database.franchises) {
    registerName(franchise.name, franchise);
    registerName(franchise.id, franchise);
  }

  for (const season of database.seasons) {
    const franchise = franchiseById.get(season.champion_id);
    if (franchise) {
      registerName(season.champion, franchise);
    }
    if (season.runner_up) {
      const aliasId = ALIASES[season.runner_up.toLowerCase()];
      const runnerFranchise = aliasId ? franchiseById.get(aliasId) : undefined;
      if (runnerFranchise) {
        registerName(season.runner_up, runnerFranchise);
      }
    }
  }

  for (const [alias, id] of Object.entries(ALIASES)) {
    const franchise = franchiseById.get(id);
    if (franchise) {
      registerName(alias, franchise);
    }
  }
}

rebuildFranchiseLookups();

export function getFranchiseForOption(optionText: string): Franchise | null {
  return nameLookup.get(optionText.toLowerCase().trim()) ?? null;
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function getBadgeDataForOption(optionText: string): FranchiseBadgeData {
  const franchise = getFranchiseForOption(optionText);

  if (franchise) {
    const [primary, secondary] = franchise.colors;
    return {
      abbreviation: franchise.id.length <= 4 ? franchise.id : franchise.id.slice(0, 3),
      primary,
      secondary,
    };
  }

  const trimmed = optionText.trim();
  if (/^\d+$/.test(trimmed)) {
    return {
      abbreviation: trimmed,
      primary: Colors.card,
      secondary: Colors.neonCyan,
    };
  }

  return {
    abbreviation: initialsFromName(trimmed),
    primary: Colors.card,
    secondary: Colors.neonBlue,
  };
}

export type OptionFeedbackState = 'idle' | 'correct' | 'incorrect' | 'dimmed';

export function getOptionFeedbackState(
  index: number,
  selectedIndex: number | null,
  correctIndex: number,
): OptionFeedbackState {
  if (selectedIndex === null) return 'idle';
  if (index === correctIndex) return 'correct';
  if (index === selectedIndex) return 'incorrect';
  return 'dimmed';
}
