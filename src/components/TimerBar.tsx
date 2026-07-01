import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getDeathOversTimerSeconds } from '../config/gameConfig';
import { Colors } from '../theme/colors';

interface TimerBarProps {
  timeRemaining: number;
  active: boolean;
  paused?: boolean;
}

export function TimerBar({ timeRemaining, active, paused = false }: TimerBarProps) {
  const [totalSeconds, setTotalSeconds] = useState(getDeathOversTimerSeconds());

  useEffect(() => {
    setTotalSeconds(getDeathOversTimerSeconds());
  }, [active]);

  if (!active) return null;

  const progress = timeRemaining / totalSeconds;
  const isUrgent = !paused && timeRemaining <= 5;

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${progress * 100}%`,
              backgroundColor: paused
                ? Colors.muted
                : isUrgent
                  ? Colors.incorrect
                  : Colors.neonCyan,
            },
          ]}
        />
      </View>
      <Text style={[styles.label, paused && styles.paused, isUrgent && styles.urgent]}>
        {paused ? `⏸ ${timeRemaining}s · paused (hint used)` : `⏱ ${timeRemaining}s`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 8,
    flexShrink: 0,
  },
  track: {
    height: 6,
    backgroundColor: Colors.card,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  label: {
    color: Colors.neonCyan,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  urgent: {
    color: Colors.incorrect,
  },
  paused: {
    color: Colors.muted,
  },
});
