import { StyleSheet, Text, View } from 'react-native';
import type { DifficultyPhase } from '../engine/types';
import { Colors } from '../theme/colors';

interface InningsProgressBarProps {
  questionNumber: number;
  phase: DifficultyPhase;
}

const SEGMENTS: { phase: DifficultyPhase; label: string; flex: number }[] = [
  { phase: 'powerplay', label: 'PP', flex: 25 },
  { phase: 'middle', label: 'MID', flex: 35 },
  { phase: 'death', label: 'DEATH', flex: 40 },
];

const PHASE_ACCENT: Record<DifficultyPhase, string> = {
  powerplay: Colors.neonCyan,
  middle: Colors.neonBlue,
  death: Colors.incorrect,
};

function getMarkerPosition(questionNumber: number): number {
  if (questionNumber <= 10) {
    return ((questionNumber - 0.5) / 10) * 0.25;
  }
  if (questionNumber <= 30) {
    return 0.25 + ((questionNumber - 10.5) / 20) * 0.35;
  }
  return Math.min(0.6 + ((questionNumber - 30.5) / 30) * 0.35, 0.95);
}

export function InningsProgressBar({ questionNumber, phase }: InningsProgressBarProps) {
  const accent = PHASE_ACCENT[phase];

  return (
    <View style={styles.wrapper}>
      <View style={styles.track}>
        {SEGMENTS.map((seg) => (
          <View
            key={seg.phase}
            style={[
              styles.segment,
              { flex: seg.flex },
              seg.phase === phase && { backgroundColor: accent + '22' },
              seg.phase === 'powerplay' && styles.segmentFirst,
              seg.phase === 'death' && styles.segmentLast,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                seg.phase === phase && { color: accent, fontWeight: '900' },
              ]}
            >
              {seg.label}
            </Text>
          </View>
        ))}

        <View
          style={[
            styles.marker,
            {
              left: `${getMarkerPosition(questionNumber) * 100}%`,
              backgroundColor: accent,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 10,
  },
  track: {
    flexDirection: 'row',
    height: 22,
    borderRadius: 4,
    overflow: 'visible',
    backgroundColor: Colors.backgroundAlt,
    borderWidth: 1,
    borderColor: Colors.muted + '33',
  },
  segment: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: Colors.muted + '22',
  },
  segmentFirst: {
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  segmentLast: {
    borderRightWidth: 0,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  segmentLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: Colors.muted,
    letterSpacing: 1,
  },
  marker: {
    position: 'absolute',
    top: -4,
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: -5,
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: Colors.white,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
});
