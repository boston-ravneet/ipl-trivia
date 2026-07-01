import { StyleSheet, Text, View } from 'react-native';
import type { DifficultyPhase } from '../engine/types';
import { Colors } from '../theme/colors';
import { formatOverBall } from '../utils/cricketDisplay';
import { InningsProgressBar } from './InningsProgressBar';
import { Stumps } from './Stumps';

interface GameHudProps {
  wicketsRemaining: number;
  maxWickets: number;
  score: number;
  phase: DifficultyPhase;
  questionNumber: number;
}

const PHASE_LABEL: Record<DifficultyPhase, string> = {
  powerplay: 'Powerplay',
  middle: 'Middle Overs',
  death: 'Death Overs',
};

const PHASE_ACCENT: Record<DifficultyPhase, string> = {
  powerplay: Colors.neonCyan,
  middle: Colors.neonBlue,
  death: Colors.incorrect,
};

export function GameHud({
  wicketsRemaining,
  maxWickets,
  score,
  phase,
  questionNumber,
}: GameHudProps) {
  const wicketsLost = maxWickets - wicketsRemaining;
  const accent = PHASE_ACCENT[phase];

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>IPL</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          Let's see what do you know?
        </Text>
      </View>

      <View style={[styles.scoreStrip, { borderColor: accent + '55' }]}>
        <View style={styles.scoreBlock}>
          <Text style={styles.scoreMain}>
            {score}/{wicketsLost}
          </Text>
          <Text style={styles.scoreMeta}>
            {formatOverBall(questionNumber)} · {PHASE_LABEL[phase]}
          </Text>
        </View>

        <View style={styles.stumpsBlock}>
          <Stumps wicketsRemaining={wicketsRemaining} maxWickets={maxWickets} />
          <Text style={styles.wicketsLeft}>
            {wicketsRemaining} wicket{wicketsRemaining !== 1 ? 's' : ''} left
          </Text>
        </View>
      </View>

      <InningsProgressBar questionNumber={questionNumber} phase={phase} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: Colors.card,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.neonCyan,
    letterSpacing: 4,
  },
  subtitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
  },
  scoreStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 10,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  scoreBlock: {
    flex: 1,
  },
  scoreMain: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 1,
    fontVariant: ['tabular-nums'],
  },
  scoreMeta: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.muted,
    letterSpacing: 0.3,
  },
  stumpsBlock: {
    alignItems: 'center',
    gap: 6,
  },
  wicketsLeft: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.muted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
