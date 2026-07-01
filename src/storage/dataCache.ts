import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameDataBundle } from '../engine/dataStore';

const CACHE_KEY = '@ipl/game_data_cache_v1';

export async function saveGameDataCache(bundle: GameDataBundle): Promise<void> {
  await AsyncStorage.setItem(
    CACHE_KEY,
    JSON.stringify({
      savedAt: Date.now(),
      ...bundle,
    }),
  );
}

export async function loadGameDataCache(): Promise<GameDataBundle | null> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  if (!raw) return null;

  const parsed = JSON.parse(raw) as GameDataBundle & { savedAt?: number };
  if (!parsed.database || !parsed.stats || !parsed.gameConfig) {
    return null;
  }

  return {
    database: parsed.database,
    stats: parsed.stats,
    gameConfig: parsed.gameConfig,
  };
}
