export const OVERS = 1;

const OUTCOMES = [ // weights add up to 100
  { kind: "run", runs: 0, weight: 34 },
  { kind: "run", runs: 1, weight: 35 },
  { kind: "run", runs: 2, weight: 8 },
  { kind: "run", runs: 4, weight: 11 },
  { kind: "run", runs: 6, weight: 5 },
  { kind: "wide", runs: 1, weight: 3 },
  { kind: "no-ball", runs: 1, weight: 1 },
  { kind: "wicket", runs: 0, weight: 3 },
];

export const newGame = () => ({
  innings: 1, runs: 0, wickets: 0, legalBalls: 0,
  target: null as number | null, freeHit: false,
});

function pick() {
  let r = Math.random() * 100;
  return OUTCOMES.find((o) => (r -= o.weight) < 0) ?? OUTCOMES[0]!;
}

export function applyBall(s: ReturnType<typeof newGame>) {
  const { kind, runs } = pick();
  const legal = kind !== "wide" && kind !== "no-ball";
  const wicket = kind === "wicket" && !s.freeHit;
  const position = { inning_no: s.innings, over_no: Math.floor(s.legalBalls / 6) + 1, ball_no: (s.legalBalls % 6) + 1, free_hit: s.freeHit };

  s.runs += runs;
  if (wicket) s.wickets++;
  if (legal) s.legalBalls++;
  if (kind === "no-ball") s.freeHit = true;
  else if (legal) s.freeHit = false;

  const ball = { ...position, kind, runs, wicket, score: { runs: s.runs, wickets: s.wickets, target: s.target } };

  const inningsDone = s.wickets === 10 || s.legalBalls === OVERS * 6 || (s.target !== null && s.runs >= s.target);
  const gameOver = inningsDone && s.innings === 2;
  if (inningsDone && s.innings === 1) {
    Object.assign(s, newGame(), { innings: 2, target: s.runs + 1 });
  }
  return { ball, gameOver };
}