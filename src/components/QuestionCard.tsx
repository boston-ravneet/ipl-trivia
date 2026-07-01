import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';

interface QuestionCardProps {
  category: string;
  question: string;
  phaseLabel?: string;
  hintText?: string | null;
}

export function QuestionCard({ category, question, phaseLabel, hintText }: QuestionCardProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        {phaseLabel ? <Text style={styles.phase}>{phaseLabel}</Text> : null}
        <Text style={styles.category}>CATEGORY: {category}</Text>
        <Text style={styles.question}>{question}</Text>
        {hintText ? (
          <View style={styles.hintBox}>
            <Text style={styles.hintTitle}>💡 HINT</Text>
            <Text style={styles.hintLabel}>{hintText}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingHorizontal: 20,
    marginBottom: 10,
    minHeight: 158,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.neonCyan,
    paddingVertical: 20,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  phase: {
    color: Colors.neonBlue,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 4,
    textAlign: 'center',
  },
  category: {
    color: Colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
    textAlign: 'center',
  },
  question: {
    color: Colors.white,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 26,
  },
  hintBox: {
    marginTop: 12,
    backgroundColor: Colors.backgroundAlt,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.neonCyan,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  hintTitle: {
    color: Colors.neonCyan,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 6,
  },
  hintLabel: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
  },
});
