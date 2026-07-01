import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../theme/colors';

interface GameActionBarProps {
  hintsRemaining: number;
  hintActive: boolean;
  disabled: boolean;
  insightVisible: boolean;
  onHint: () => void;
  onInsight: () => void;
  onExit: () => void;
}

export function GameActionBar({
  hintsRemaining,
  hintActive,
  disabled,
  insightVisible,
  onHint,
  onInsight,
  onExit,
}: GameActionBarProps) {
  const hintDisabled = disabled || hintsRemaining <= 0 || hintActive;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.actionBtn, hintDisabled && styles.btnDisabled]}
        activeOpacity={0.75}
        disabled={hintDisabled}
        onPress={onHint}
        accessibilityLabel={`Hint, ${hintsRemaining} remaining`}
      >
        <View style={styles.iconCircle}>
          <Text style={styles.hintEmoji}>💡</Text>
          {hintsRemaining > 0 && !hintActive ? (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{hintsRemaining}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.hintLabel}>HINT</Text>
      </TouchableOpacity>

      {insightVisible ? (
        <TouchableOpacity
          style={styles.actionBtn}
          activeOpacity={0.75}
          onPress={onInsight}
          accessibilityLabel="View IPL insight"
        >
          <View style={[styles.iconCircle, styles.insightCircle]}>
            <Text style={styles.insightEmoji}>✨</Text>
          </View>
          <Text style={styles.insightLabel}>INSIGHT</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.actionBtn} />
      )}

      <TouchableOpacity
        style={styles.actionBtn}
        activeOpacity={0.75}
        onPress={onExit}
        accessibilityLabel="Exit game"
      >
        <View style={[styles.iconCircle, styles.exitCircle]}>
          <Text style={styles.exitIcon}>⏻</Text>
        </View>
        <Text style={styles.exitLabel}>EXIT</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 8,
    height: 88,
  },
  actionBtn: {
    alignItems: 'center',
    gap: 4,
    minWidth: 56,
  },
  btnDisabled: {
    opacity: 0.4,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.neonCyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightCircle: {
    borderColor: Colors.neonBlue,
    shadowColor: Colors.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  exitCircle: {
    borderColor: Colors.incorrect + '99',
  },
  hintEmoji: {
    fontSize: 24,
  },
  insightEmoji: {
    fontSize: 22,
  },
  exitIcon: {
    fontSize: 22,
    color: Colors.incorrect,
    fontWeight: '700',
  },
  countBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.correct,
    borderWidth: 2,
    borderColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  countText: {
    color: Colors.background,
    fontSize: 10,
    fontWeight: '900',
  },
  hintLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: Colors.neonCyan,
  },
  insightLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: Colors.neonBlue,
  },
  exitLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: Colors.incorrect,
  },
});
