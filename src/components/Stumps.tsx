import { StyleSheet, View } from 'react-native';
import { Colors } from '../theme/colors';

interface StumpsProps {
  wicketsRemaining: number;
  maxWickets: number;
}

function WicketSet({ alive }: { alive: boolean }) {
  return (
    <View style={[styles.set, !alive && styles.setFallen]}>
      <View style={[styles.bail, !alive && styles.bailFallen]} />
      <View style={styles.stumpsRow}>
        <View style={[styles.stump, !alive && styles.stumpFallen]} />
        <View style={[styles.stump, !alive && styles.stumpFallen]} />
        <View style={[styles.stump, !alive && styles.stumpFallen]} />
      </View>
    </View>
  );
}

export function Stumps({ wicketsRemaining, maxWickets }: StumpsProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: maxWickets }, (_, i) => (
        <WicketSet key={i} alive={i < wicketsRemaining} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  set: {
    alignItems: 'center',
  },
  setFallen: {
    opacity: 0.35,
  },
  bail: {
    width: 14,
    height: 2,
    backgroundColor: Colors.gold,
    borderRadius: 1,
    marginBottom: 1,
  },
  bailFallen: {
    transform: [{ rotate: '35deg' }, { translateY: 2 }],
    backgroundColor: Colors.muted,
  },
  stumpsRow: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'flex-end',
  },
  stump: {
    width: 3,
    height: 18,
    backgroundColor: Colors.white,
    borderRadius: 1,
  },
  stumpFallen: {
    backgroundColor: Colors.muted,
    transform: [{ rotate: '8deg' }],
  },
});
