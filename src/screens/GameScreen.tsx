import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AdBanner } from '../components/AdBanner';
import { GameActionBar } from '../components/GameActionBar';
import { GameHud } from '../components/GameHud';
import { InsightSheet } from '../components/InsightSheet';
import { OptionsGrid } from '../components/OptionsGrid';
import { QuestionCard } from '../components/QuestionCard';
import { TimerBar } from '../components/TimerBar';
import type { GameEngine } from '../hooks/useGameEngine';
import { Colors } from '../theme/colors';

interface GameScreenProps {
  game: GameEngine;
  onExit: () => void;
}

export function GameScreen({ game, onExit }: GameScreenProps) {
  const [insightOpen, setInsightOpen] = useState(false);

  const {
    currentQuestion,
    score,
    wicketsRemaining,
    maxWickets,
    selectedIndex,
    status,
    adRefreshKey,
    timeRemaining,
    phase,
    questionNumber,
    hintsRemaining,
    hintText,
    eliminatedIndices,
    selectAnswer,
    useHint,
    pauseFeedbackAdvance,
    confirmFeedbackAdvance,
  } = game;

  useEffect(() => {
    if (status !== 'feedback') {
      setInsightOpen(false);
    }
  }, [status]);

  if (!currentQuestion) return null;

  const isDeath = phase === 'death';
  const showInsight = status === 'feedback';
  const wasCorrect =
    selectedIndex !== null &&
    selectedIndex >= 0 &&
    selectedIndex === currentQuestion.correctIndex;
  const selectedAnswer =
    selectedIndex !== null && selectedIndex >= 0
      ? currentQuestion.options[selectedIndex]
      : null;

  const handleOpenInsight = () => {
    pauseFeedbackAdvance();
    setInsightOpen(true);
  };

  const handleInsightConfirm = () => {
    setInsightOpen(false);
    confirmFeedbackAdvance();
  };

  const handleExit = () => {
    Alert.alert(
      'Leave Innings?',
      'Your current score will be lost if you exit now.',
      [
        { text: 'Keep Playing', style: 'cancel' },
        { text: 'Exit', style: 'destructive', onPress: onExit },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <GameHud
        wicketsRemaining={wicketsRemaining}
        maxWickets={maxWickets}
        score={score}
        phase={phase}
        questionNumber={questionNumber}
      />

      <TimerBar
        timeRemaining={timeRemaining}
        active={isDeath && status === 'playing'}
        paused={eliminatedIndices.length > 0}
      />

      <QuestionCard
        category={currentQuestion.category}
        question={currentQuestion.text}
        phaseLabel={`QUESTION ${questionNumber}/∞`}
        hintText={hintText}
      />

      <OptionsGrid
        options={currentQuestion.options}
        selectedIndex={selectedIndex}
        correctIndex={currentQuestion.correctIndex}
        disabled={status !== 'playing'}
        eliminatedIndices={eliminatedIndices}
        onSelect={selectAnswer}
      />

      <GameActionBar
        hintsRemaining={hintsRemaining}
        hintActive={eliminatedIndices.length > 0}
        disabled={status !== 'playing'}
        insightVisible={showInsight}
        onHint={useHint}
        onInsight={handleOpenInsight}
        onExit={handleExit}
      />

      <AdBanner refreshKey={adRefreshKey} embedded />

      <InsightSheet
        visible={insightOpen}
        question={currentQuestion}
        wasCorrect={wasCorrect}
        selectedAnswer={selectedAnswer}
        onConfirm={handleInsightConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
