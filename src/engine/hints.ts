import type { Question } from './types';

export function generateHintText(question: Question): string {
  const correct = question.options[question.correctIndex];

  switch (question.category) {
    case 'FRANCHISE HOPPER':
      if (question.text.includes('NOT played for')) {
        return `Hint: ${correct} is the team this player never represented.`;
      }
      return `Hint: Look for the franchise badge matching "${correct.split(' ').pop()}".`;

    case 'CHAMPION':
      return `Hint: The ${correct} badge would light up for this season.`;

    case 'CAP WINNERS':
      return `Hint: The answer starts with "${correct.charAt(0)}".`;

    case 'TITLE COUNT': {
      const n = parseInt(correct, 10);
      if (n === 0) return 'Hint: This franchise is still chasing their first IPL title.';
      if (n >= 5) return 'Hint: One of the most decorated franchises in IPL history.';
      return 'Hint: This franchise has between 1 and 4 title wins.';
    }

    case 'FRANCHISE ID':
      return `Hint: The abbreviation in the question maps to "${correct}".`;

    case 'HIGHEST SCORE':
    case 'MOST RUNS':
    case 'MOST WICKETS':
      return `Hint: The answer starts with "${correct.charAt(0)}".`;

    default:
      return `Hint: The correct choice is "${correct}".`;
  }
}

export function pickEliminatedIndices(question: Question, count = 2): number[] {
  const wrongIndices = question.options
    .map((_, i) => i)
    .filter((i) => i !== question.correctIndex);

  const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export const MAX_HINTS_PER_INNINGS = 6;
