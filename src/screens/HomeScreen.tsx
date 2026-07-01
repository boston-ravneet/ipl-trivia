import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AdBanner } from '../components/AdBanner';
import { DEV_JUMP, DEV_MODE } from '../config/dev';
import { Colors } from '../theme/colors';

interface HomeScreenProps {
  highScore: number;
  adRefreshKey: number;
  onStart: () => void;
  onDevJump?: (questionNumber: number) => void;
}

export function HomeScreen({ highScore, adRefreshKey, onStart, onDevJump }: HomeScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>IPL</Text>
        <Text style={styles.subtitle}>Let's see what do you know?</Text>

        <View style={styles.trophyBadge}>
          <Text style={styles.trophyLabel}>🏆 HIGHEST INNINGS</Text>
          <Text style={styles.trophyScore}>{highScore} RUNS</Text>
        </View>

        <TouchableOpacity style={styles.startButton} activeOpacity={0.85} onPress={onStart}>
          <Text style={styles.startText}>START BATTING</Text>
        </TouchableOpacity>

        {DEV_MODE && onDevJump ? (
          <View style={styles.devBlock}>
            <Text style={styles.devLabel}>DEV MODE</Text>
            <TouchableOpacity
              style={styles.devButton}
              activeOpacity={0.85}
              onPress={() => onDevJump(DEV_JUMP.middle)}
            >
              <Text style={styles.devButtonText}>Jump to Middle (Q11)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.devButton, styles.devButtonDeath]}
              activeOpacity={0.85}
              onPress={() => onDevJump(DEV_JUMP.death)}
            >
              <Text style={styles.devButtonText}>Jump to Death (Q31)</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      <View style={styles.adSpacer} />
      <AdBanner refreshKey={adRefreshKey} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 56,
    fontWeight: '900',
    color: Colors.neonCyan,
    letterSpacing: 6,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.white,
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'center',
  },
  trophyBadge: {
    marginTop: 40,
    marginBottom: 48,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.gold,
    paddingVertical: 20,
    paddingHorizontal: 32,
    alignItems: 'center',
    minWidth: '85%',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  trophyLabel: {
    color: Colors.gold,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
  },
  trophyScore: {
    color: Colors.white,
    fontSize: 32,
    fontWeight: '900',
    marginTop: 6,
    letterSpacing: 1,
  },
  startButton: {
    backgroundColor: Colors.neonCyan,
    paddingVertical: 22,
    paddingHorizontal: 56,
    borderRadius: 14,
    minWidth: '85%',
    alignItems: 'center',
    shadowColor: Colors.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 12,
  },
  startText: {
    color: Colors.background,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 3,
  },
  adSpacer: {
    minHeight: 60,
  },
  devBlock: {
    marginTop: 28,
    width: '85%',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.muted + '44',
    gap: 8,
  },
  devLabel: {
    color: Colors.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 4,
  },
  devButton: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.neonBlue + '88',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  devButtonDeath: {
    borderColor: Colors.incorrect + '88',
  },
  devButtonText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
