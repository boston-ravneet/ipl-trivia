import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { DifficultyPhase } from '../engine/types';
import { Colors } from '../theme/colors';

interface GameOverScreenProps {
  score: number;
  highScore: number;
  questionNumber: number;
  restartPhase: DifficultyPhase;
  onPlayAgain: () => void;
  onHome: () => void;
}

const RESTART_LABEL: Record<DifficultyPhase, string> = {
  powerplay: 'Powerplay',
  middle: 'Middle Overs',
  death: 'Death Overs',
};

export function GameOverScreen({
  score,
  highScore,
  questionNumber,
  restartPhase,
  onPlayAgain,
  onHome,
}: GameOverScreenProps) {
  const isNewRecord = score >= highScore && score > 0;

  return (
    <View style={styles.container}>
      <Text style={styles.outLabel}>ALL OUT!</Text>
      <Text style={styles.outTitle}>GAME OVER</Text>
      <Text style={styles.detail}>
        You survived {questionNumber} question{questionNumber !== 1 ? 's' : ''}
      </Text>

      <View style={styles.scoreBox}>
        <Text style={styles.scoreLabel}>FINAL SCORE</Text>
        <Text style={styles.scoreValue}>{score} Runs</Text>
        {isNewRecord ? <Text style={styles.record}>🏆 NEW HIGH SCORE!</Text> : null}
        <Text style={styles.best}>Best: {highScore} Runs</Text>
      </View>

      <TouchableOpacity style={styles.primaryButton} activeOpacity={0.8} onPress={onPlayAgain}>
        <Text style={styles.primaryText}>PLAY AGAIN</Text>
        <Text style={styles.restartHint}>from {RESTART_LABEL[restartPhase]}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} activeOpacity={0.8} onPress={onHome}>
        <Text style={styles.secondaryText}>MAIN MENU</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  outLabel: {
    color: Colors.incorrect,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 3,
  },
  outTitle: {
    color: Colors.white,
    fontSize: 40,
    fontWeight: '900',
    marginTop: 8,
  },
  detail: {
    color: Colors.muted,
    fontSize: 15,
    marginTop: 8,
    marginBottom: 32,
  },
  scoreBox: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.neonCyan,
    padding: 28,
    width: '100%',
    alignItems: 'center',
    marginBottom: 32,
  },
  scoreLabel: {
    color: Colors.muted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2,
  },
  scoreValue: {
    color: Colors.gold,
    fontSize: 48,
    fontWeight: '900',
    marginTop: 8,
  },
  record: {
    color: Colors.neonCyan,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  best: {
    color: Colors.muted,
    fontSize: 14,
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: Colors.neonCyan,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  restartHint: {
    color: Colors.background + 'CC',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  secondaryButton: {
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.muted,
  },
  secondaryText: {
    color: Colors.muted,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
