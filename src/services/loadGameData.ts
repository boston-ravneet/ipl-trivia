import { REMOTE_URLS } from '../config/remoteData';
import {
  getBundledGameData,
  hydrateGameData,
  type GameDataBundle,
} from '../engine/dataStore';
import type { GameConfig, IPLDatabase, IPLStats } from '../engine/types';
import { rebuildFranchiseLookups } from '../utils/franchiseColors';
import { loadGameDataCache, saveGameDataCache } from '../storage/dataCache';

export type DataLoadSource = 'remote' | 'cache' | 'bundled';

export interface DataLoadResult {
  source: DataLoadSource;
  error?: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return response.json() as Promise<T>;
}

async function fetchRemoteBundle(): Promise<GameDataBundle> {
  const [database, stats, gameConfig] = await Promise.all([
    fetchJson<IPLDatabase>(REMOTE_URLS.database),
    fetchJson<IPLStats>(REMOTE_URLS.stats),
    fetchJson<GameConfig>(REMOTE_URLS.gameConfig),
  ]);

  return { database, stats, gameConfig };
}

function applyBundle(bundle: GameDataBundle): void {
  hydrateGameData(bundle);
  rebuildFranchiseLookups();
}

export async function loadGameData(): Promise<DataLoadResult> {
  try {
    const remote = await fetchRemoteBundle();
    applyBundle(remote);
    await saveGameDataCache(remote).catch(() => {
      /* cache write failure is non-fatal */
    });
    return { source: 'remote' };
  } catch (remoteError) {
    try {
      const cached = await loadGameDataCache();
      if (cached) {
        applyBundle(cached);
        return {
          source: 'cache',
          error: remoteError instanceof Error ? remoteError.message : 'Remote fetch failed',
        };
      }
    } catch {
      /* fall through to bundled */
    }

    applyBundle(getBundledGameData());
    return {
      source: 'bundled',
      error: remoteError instanceof Error ? remoteError.message : 'Remote fetch failed',
    };
  }
}
