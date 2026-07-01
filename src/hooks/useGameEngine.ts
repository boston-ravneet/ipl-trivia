import { useCallback, useEffect, useRef, useState } from 'react';
import {
  generateQuestion,
  getDifficultyPhase,
  getHintsForPhase,
  getRunsForCorrectAnswer,
  getStartQuestionForPhase,
} from '../engine/questionGenerators';
import { getDeathOversTimerSeconds, getInsightDisplayMs } from '../config/gameConfig';
import { pickEliminatedIndices } from '../engine/hints';
import type { GameState, GameStatus, Question } from '../engine/types';
import { getHighScore, saveHighScore } from '../storage/highScore';

export const MAX_WICKETS = 3;

const baseState = (): Omit<GameState, 'highScore' | 'currentQuestion'> => ({
  status: 'playing',
  score: 0,
  questionNumber: 0,
  wicketsRemaining: MAX_WICKETS,
  maxWickets: MAX_WICKETS,
  selectedIndex: null,
  adRefreshKey: 0,
  timeRemaining: getDeathOversTimerSeconds(),
  timerActive: false,
  hintsRemaining: getHintsForPhase('powerplay'),
  hintText: null,
  eliminatedIndices: [],
  lastEndedPhase: 'powerplay',
});

function createInitialQuestion(): Question {
  return generateQuestion(1);
}

export function useGameEngine() {
  const [state, setState] = useState<GameState>(() => ({
    ...baseState(),
    questionNumber: 1,
    highScore: 0,
    currentQuestion: createInitialQuestion(),
    adRefreshKey: 1,
    timerActive: getDifficultyPhase(1) === 'death',
    timeRemaining: getDeathOversTimerSeconds(),
    hintsRemaining: getHintsForPhase('powerplay'),
    hintText: null,
    eliminatedIndices: [],
    lastEndedPhase: 'powerplay',
  }));

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const feedbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingFeedbackRef = useRef<(() => void) | null>(null);
  const timeRemainingRef = useRef(state.timeRemaining);

  useEffect(() => {
    getHighScore().then((hs) => {
      setState((prev) => ({ ...prev, highScore: hs }));
    });
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearFeedback = useCallback(() => {
    if (feedbackRef.current) {
      clearTimeout(feedbackRef.current);
      feedbackRef.current = null;
    }
  }, []);

  const scheduleFeedbackAdvance = useCallback(
    (action: () => void) => {
      clearFeedback();
      pendingFeedbackRef.current = action;
      feedbackRef.current = setTimeout(() => {
        const pending = pendingFeedbackRef.current;
        pendingFeedbackRef.current = null;
        pending?.();
      }, getInsightDisplayMs());
    },
    [clearFeedback],
  );

  const pauseFeedbackAdvance = useCallback(() => {
    clearFeedback();
  }, [clearFeedback]);

  const confirmFeedbackAdvance = useCallback(() => {
    clearFeedback();
    const pending = pendingFeedbackRef.current;
    pendingFeedbackRef.current = null;
    pending?.();
  }, [clearFeedback]);

  const endGame = useCallback(
    (finalScore: number, questionNumber: number) => {
      clearTimer();
      clearFeedback();
      pendingFeedbackRef.current = null;
      const endedPhase = getDifficultyPhase(questionNumber);
      saveHighScore(finalScore).then((hs) => {
        setState((prev) => ({
          ...prev,
          status: 'gameover',
          highScore: hs,
          timerActive: false,
          lastEndedPhase: endedPhase,
        }));
      });
    },
    [clearTimer, clearFeedback],
  );

  const advanceQuestion = useCallback(() => {
    setState((prev) => {
      const nextNumber = prev.questionNumber + 1;
      const prevPhase = getDifficultyPhase(prev.questionNumber);
      const phase = getDifficultyPhase(nextNumber);
      const isDeath = phase === 'death';
      const hintsRemaining =
        phase !== prevPhase ? getHintsForPhase(phase) : prev.hintsRemaining;

      return {
        ...prev,
        status: 'playing',
        questionNumber: nextNumber,
        currentQuestion: generateQuestion(nextNumber),
        selectedIndex: null,
        adRefreshKey: prev.adRefreshKey + 1,
        timeRemaining: getDeathOversTimerSeconds(),
        timerActive: isDeath,
        hintsRemaining,
        hintText: null,
        eliminatedIndices: [],
      };
    });
  }, []);

  const handleWicketLost = useCallback(
    (selectedIndex: number) => {
      clearTimer();
      setState((prev) => {
        const wicketsRemaining = prev.wicketsRemaining - 1;
        const isGameOver = wicketsRemaining <= 0;

        scheduleFeedbackAdvance(() => {
          if (isGameOver) {
            endGame(prev.score, prev.questionNumber);
          } else {
            advanceQuestion();
          }
        });

        return {
          ...prev,
          status: 'feedback' as GameStatus,
          selectedIndex,
          wicketsRemaining,
          timerActive: false,
        };
      });
    },
    [clearTimer, endGame, advanceQuestion, scheduleFeedbackAdvance],
  );

  const handleTimeout = useCallback(() => {
    handleWicketLost(-1);
  }, [handleWicketLost]);

  useEffect(() => {
    timeRemainingRef.current = state.timeRemaining;
  }, [state.timeRemaining]);

  useEffect(() => {
    clearTimer();

    if (!state.timerActive || state.status !== 'playing') {
      return;
    }

    timerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.status !== 'playing' || !prev.timerActive) {
          return prev;
        }
        const next = prev.timeRemaining - 1;
        if (next <= 0) {
          return { ...prev, timeRemaining: 0, timerActive: false };
        }
        return { ...prev, timeRemaining: next };
      });
    }, 1000);

    return clearTimer;
  }, [state.timerActive, state.status, state.questionNumber, clearTimer]);

  useEffect(() => {
    if (state.timeRemaining === 0 && state.timerActive === false && state.status === 'playing') {
      const phase = getDifficultyPhase(state.questionNumber);
      if (phase === 'death') {
        handleTimeout();
      }
    }
  }, [state.timeRemaining, state.timerActive, state.status, state.questionNumber, handleTimeout]);

  const selectAnswer = useCallback(
    (index: number) => {
      if (state.status !== 'playing' || !state.currentQuestion) return;

      clearTimer();
      const isCorrect = index === state.currentQuestion.correctIndex;
      const phase = getDifficultyPhase(state.questionNumber);

      if (!isCorrect) {
        handleWicketLost(index);
        return;
      }

      const runs = getRunsForCorrectAnswer(phase, state.timeRemaining);

      setState((prev) => ({
        ...prev,
        status: 'feedback',
        selectedIndex: index,
        score: prev.score + runs,
        timerActive: false,
      }));

      scheduleFeedbackAdvance(() => {
        advanceQuestion();
      });
    },
    [state.status, state.currentQuestion, state.questionNumber, state.timeRemaining, clearTimer, handleWicketLost, advanceQuestion, scheduleFeedbackAdvance],
  );

  const useHint = useCallback(() => {
    if (state.status !== 'playing' || !state.currentQuestion || state.hintsRemaining <= 0) {
      return;
    }
    if (state.eliminatedIndices.length > 0) return;

    const question = state.currentQuestion;
    const isDeath = getDifficultyPhase(state.questionNumber) === 'death';
    // 50-50 only for now. Textual hints reserved for death overs — TBD.

    if (isDeath) {
      clearTimer();
    }

    setState((prev) => ({
      ...prev,
      hintsRemaining: prev.hintsRemaining - 1,
      hintText: null,
      eliminatedIndices: pickEliminatedIndices(question),
      timerActive: isDeath ? false : prev.timerActive,
    }));
  }, [
    state.status,
    state.currentQuestion,
    state.hintsRemaining,
    state.eliminatedIndices,
    state.questionNumber,
    clearTimer,
  ]);

  const resetGame = useCallback(() => {
    clearTimer();
    clearFeedback();
    pendingFeedbackRef.current = null;
    setState((prev) => ({
      ...baseState(),
      questionNumber: 1,
      highScore: prev.highScore,
      lastEndedPhase: 'powerplay',
      currentQuestion: generateQuestion(1),
      adRefreshKey: prev.adRefreshKey + 1,
      timerActive: false,
      timeRemaining: getDeathOversTimerSeconds(),
      hintsRemaining: getHintsForPhase('powerplay'),
      hintText: null,
      eliminatedIndices: [],
    }));
  }, [clearTimer, clearFeedback]);

  const startAtQuestion = useCallback(
    (questionNumber: number) => {
      clearTimer();
      clearFeedback();
      pendingFeedbackRef.current = null;
      const phase = getDifficultyPhase(questionNumber);
      setState((prev) => ({
        ...baseState(),
        questionNumber,
        highScore: prev.highScore,
        lastEndedPhase: phase,
        currentQuestion: generateQuestion(questionNumber),
        adRefreshKey: prev.adRefreshKey + 1,
        timerActive: phase === 'death',
        timeRemaining: getDeathOversTimerSeconds(),
        hintsRemaining: getHintsForPhase(phase),
        hintText: null,
        eliminatedIndices: [],
      }));
    },
    [clearTimer, clearFeedback],
  );

  const playAgain = useCallback(() => {
    clearTimer();
    clearFeedback();
    pendingFeedbackRef.current = null;
    setState((prev) => {
      const startQuestion = getStartQuestionForPhase(prev.lastEndedPhase);
      const phase = getDifficultyPhase(startQuestion);
      const isDeath = phase === 'death';
      return {
        ...baseState(),
        questionNumber: startQuestion,
        highScore: prev.highScore,
        lastEndedPhase: prev.lastEndedPhase,
        currentQuestion: generateQuestion(startQuestion),
        adRefreshKey: prev.adRefreshKey + 1,
        timerActive: isDeath,
        timeRemaining: getDeathOversTimerSeconds(),
        hintsRemaining: getHintsForPhase(phase),
        hintText: null,
        eliminatedIndices: [],
      };
    });
  }, [clearTimer, clearFeedback]);

  useEffect(() => {
    return () => {
      clearTimer();
      clearFeedback();
      pendingFeedbackRef.current = null;
    };
  }, [clearTimer, clearFeedback]);

  return {
    ...state,
    selectAnswer,
    resetGame,
    playAgain,
    startAtQuestion,
    useHint,
    pauseFeedbackAdvance,
    confirmFeedbackAdvance,
    phase: getDifficultyPhase(state.questionNumber),
  };
}

export type GameEngine = ReturnType<typeof useGameEngine>;
