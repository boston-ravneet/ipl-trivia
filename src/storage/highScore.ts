import AsyncStorage from '@react-native-async-storage/async-storage';

const HIGH_SCORE_KEY = '@ipl_trivia_high_score';

export async function getHighScore(): Promise<number> {
  try {
    const value = await AsyncStorage.getItem(HIGH_SCORE_KEY);
    return value ? parseInt(value, 10) : 0;
  } catch {
    return 0;
  }
}

export async function saveHighScore(score: number): Promise<number> {
  try {
    const current = await getHighScore();
    if (score > current) {
      await AsyncStorage.setItem(HIGH_SCORE_KEY, String(score));
      return score;
    }
    return current;
  } catch {
    return score;
  }
}
