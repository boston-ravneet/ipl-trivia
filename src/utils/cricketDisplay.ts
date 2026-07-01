const BALLS_PER_OVER = 6;

export function getOverBall(questionNumber: number): { over: number; ball: number } {
  const over = Math.floor((questionNumber - 1) / BALLS_PER_OVER) + 1;
  const ball = ((questionNumber - 1) % BALLS_PER_OVER) + 1;
  return { over, ball };
}

export function formatOverBall(questionNumber: number): string {
  const { over, ball } = getOverBall(questionNumber);
  return `Over ${over} · Ball ${ball}`;
}
