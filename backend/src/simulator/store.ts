export type match = {
    id: 'demo';
    status: 'live' | 'dead';
    total_overs: number;
    inning_1_runs: number;
    inning_1_wickets: number;
    inning_2_runs: number;
    inning_2_wickets: number;
    target: number;
    last_seq: number;
}

export type ball = {
    seq: number;
    match_id: string;
    inning_no: number;
    over_no: number;
    ball_no: number;
    runs: number;
    kind: 'run'|'wide'|'wicket'|'no-ball';
    free_hit: boolean;
}

export const newMatch = ( total_overs: number ): match => ({
    id: 'demo',
    status: 'live',
    total_overs,
    inning_1_runs: 0,
    inning_1_wickets: 0,
    inning_2_runs: 0,
    inning_2_wickets: 0,
    target: 0,
    last_seq: 0
});

export const newBall = (): ball => ({
    seq: 0,
    match_id: 'demo',
    inning_no: 0,
    over_no: 0,
    ball_no: 0,
    runs: 0,
    kind: 'run',
    free_hit: false
});

// Helpers

const OUTCOMES: {
    kind: 'run'|'wide'|'no-ball'|'wicket',
    runs: number,
    weight: number
}[] = [
  { kind: "run", runs: 0, weight: 34 },
  { kind: "run", runs: 1, weight: 35 },
  { kind: "run", runs: 2, weight: 8 },
  { kind: "run", runs: 4, weight: 11 },
  { kind: "run", runs: 6, weight: 5 },
  { kind: "wide", runs: 1, weight: 3 },
  { kind: "no-ball", runs: 1, weight: 1 },
  { kind: "wicket", runs: 0, weight: 3 },
];

export function pick() {
  let r = Math.random() * 100;
  return OUTCOMES.find((o) => (r -= o.weight) < 0) ?? OUTCOMES[0]!;
}