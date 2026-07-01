import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Question } from '../engine/types';
import { Colors } from '../theme/colors';

interface InsightSheetProps {
  visible: boolean;
  question: Question;
  wasCorrect: boolean;
  selectedAnswer: string | null;
  onConfirm: () => void;
}

const THINKING_STEPS = [
  'Thinking...',
  'Analyzing IPL stats...',
  'Generating insight...',
];
const THINKING_STEP_MS = 650;
const WORD_INTERVAL_MS = 55;

type RevealPhase = 'thinking' | 'typing' | 'done';

export function InsightSheet({
  visible,
  question,
  wasCorrect,
  selectedAnswer,
  onConfirm,
}: InsightSheetProps) {
  const correctAnswer = question.options[question.correctIndex];
  const words = useMemo(
    () => question.insight.split(/\s+/).filter(Boolean),
    [question.insight],
  );

  const [phase, setPhase] = useState<RevealPhase>('thinking');
  const [thinkingStep, setThinkingStep] = useState(0);
  const [visibleWordCount, setVisibleWordCount] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const intervalsRef = useRef<ReturnType<typeof setInterval>[]>([]);

  useEffect(() => {
    const clearAll = () => {
      timersRef.current.forEach(clearTimeout);
      intervalsRef.current.forEach(clearInterval);
      timersRef.current = [];
      intervalsRef.current = [];
    };

    if (!visible) {
      clearAll();
      setPhase('thinking');
      setThinkingStep(0);
      setVisibleWordCount(0);
      return;
    }

    clearAll();
    setPhase('thinking');
    setThinkingStep(0);
    setVisibleWordCount(0);

    THINKING_STEPS.forEach((_, index) => {
      const timer = setTimeout(() => setThinkingStep(index), index * THINKING_STEP_MS);
      timersRef.current.push(timer);
    });

    const typingStart = setTimeout(() => {
      setPhase('typing');
      setVisibleWordCount(0);

      let count = 0;
      const interval = setInterval(() => {
        count += 1;
        setVisibleWordCount(count);
        if (count >= words.length) {
          clearInterval(interval);
          setPhase('done');
        }
      }, WORD_INTERVAL_MS);
      intervalsRef.current.push(interval);
    }, THINKING_STEPS.length * THINKING_STEP_MS);

    timersRef.current.push(typingStart);

    return clearAll;
  }, [visible, question.insight, words.length]);

  const displayedInsight =
    phase === 'typing' || phase === 'done'
      ? words.slice(0, visibleWordCount).join(' ')
      : '';
  const showCursor = phase === 'typing';
  const canConfirm = phase === 'done';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={() => {}}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View>
              <Text style={styles.badge}>✨ IPL INSIGHT</Text>
              <Text style={styles.aiHint}>Cricket brain at work</Text>
            </View>
            <Text style={[styles.result, wasCorrect ? styles.correct : styles.incorrect]}>
              {wasCorrect ? 'Correct' : 'Incorrect'}
            </Text>
          </View>

          <Text style={styles.question}>{question.text}</Text>

          {!wasCorrect && selectedAnswer ? (
            <Text style={styles.yourAnswer}>Your answer: {selectedAnswer}</Text>
          ) : null}

          {phase !== 'thinking' ? (
            <Text style={styles.correctLine}>
              Correct answer: <Text style={styles.correctValue}>{correctAnswer}</Text>
            </Text>
          ) : null}

          <View style={styles.insightBox}>
            {phase === 'thinking' ? (
              <View style={styles.thinkingRow}>
                <Text style={styles.thinkingDot}>●</Text>
                <Text style={styles.thinkingText}>{THINKING_STEPS[thinkingStep]}</Text>
              </View>
            ) : (
              <Text style={styles.insightText}>
                {displayedInsight}
                {showCursor ? <Text style={styles.cursor}>|</Text> : null}
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={[styles.closeBtn, !canConfirm && styles.closeBtnDisabled]}
            activeOpacity={0.85}
            disabled={!canConfirm}
            onPress={onConfirm}
          >
            <Text style={[styles.closeBtnText, !canConfirm && styles.closeBtnTextDisabled]}>
              {canConfirm ? 'GOT IT' : 'READING...'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#000000BB',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
    borderWidth: 1,
    borderColor: Colors.neonCyan + '44',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.muted + '66',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  badge: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.neonCyan,
    letterSpacing: 1.2,
  },
  aiHint: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.muted,
    marginTop: 2,
    fontStyle: 'italic',
  },
  result: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  correct: {
    color: Colors.correct,
  },
  incorrect: {
    color: Colors.incorrect,
  },
  question: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
    lineHeight: 23,
    marginBottom: 10,
  },
  yourAnswer: {
    fontSize: 13,
    color: Colors.incorrect,
    fontWeight: '600',
    marginBottom: 6,
  },
  correctLine: {
    fontSize: 13,
    color: Colors.muted,
    marginBottom: 14,
  },
  correctValue: {
    color: Colors.correct,
    fontWeight: '800',
  },
  insightBox: {
    backgroundColor: Colors.backgroundAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neonBlue + '55',
    padding: 14,
    marginBottom: 18,
    minHeight: 72,
    justifyContent: 'center',
  },
  thinkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  thinkingDot: {
    fontSize: 10,
    color: Colors.neonCyan,
  },
  thinkingText: {
    fontSize: 14,
    color: Colors.muted,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  insightText: {
    fontSize: 14,
    color: Colors.white,
    lineHeight: 22,
    fontWeight: '500',
  },
  cursor: {
    color: Colors.neonCyan,
    fontWeight: '300',
  },
  closeBtn: {
    backgroundColor: Colors.neonCyan,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeBtnDisabled: {
    backgroundColor: Colors.muted + '44',
  },
  closeBtnText: {
    color: Colors.background,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  closeBtnTextDisabled: {
    color: Colors.muted,
  },
});
