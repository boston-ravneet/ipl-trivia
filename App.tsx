import { useCallback, useEffect, useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useGameEngine } from './src/hooks/useGameEngine';
import { GameOverScreen } from './src/screens/GameOverScreen';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoadingScreen } from './src/screens/LoadingScreen';
import type { DataLoadResult } from './src/services/loadGameData';
import { Colors } from './src/theme/colors';

type Screen = 'home' | 'game' | 'gameover';

function AppContent() {
  const [screen, setScreen] = useState<Screen>('home');
  const game = useGameEngine();

  useEffect(() => {
    if (Constants.appOwnership === 'expo') return;

    import('react-native-google-mobile-ads')
      .then(({ default: mobileAds }) => mobileAds().initialize())
      .catch(() => {
        /* AdMob unavailable — banner falls back to placeholder */
      });
  }, []);

  const startGame = useCallback(() => {
    game.resetGame();
    setScreen('game');
  }, [game]);

  const devJump = useCallback(
    (questionNumber: number) => {
      game.startAtQuestion(questionNumber);
      setScreen('game');
    },
    [game],
  );

  const handleGameOver = useCallback(() => {
    setScreen('gameover');
  }, []);

  useEffect(() => {
    if (game.status === 'gameover' && screen === 'game') {
      handleGameOver();
    }
  }, [game.status, screen, handleGameOver]);

  const goHome = useCallback(() => {
    setScreen('home');
  }, []);

  const playAgain = useCallback(() => {
    game.playAgain();
    setScreen('game');
  }, [game]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.root}>
        {screen === 'home' && (
          <HomeScreen
            highScore={game.highScore}
            adRefreshKey={game.adRefreshKey}
            onStart={startGame}
            onDevJump={devJump}
          />
        )}
        {screen === 'game' && <GameScreen game={game} onExit={goHome} />}
        {screen === 'gameover' && (
          <GameOverScreen
            score={game.score}
            highScore={game.highScore}
            questionNumber={game.questionNumber}
            restartPhase={game.lastEndedPhase}
            onPlayAgain={playAgain}
            onHome={goHome}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const [dataReady, setDataReady] = useState(false);
  const [loadResult, setLoadResult] = useState<DataLoadResult | null>(null);

  const handleDataReady = useCallback((result: DataLoadResult) => {
    setLoadResult(result);
    setDataReady(true);
  }, []);

  return (
    <SafeAreaProvider>
      {!dataReady ? (
        <LoadingScreen onReady={handleDataReady} />
      ) : (
        <AppContent key={loadResult?.source ?? 'ready'} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
