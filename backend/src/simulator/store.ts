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

// Facts for one innings, worked out from its balls
function inningsFacts(balls: ball[], runs: number, wickets: number) {
    // Wides and no-balls don't count towards the over
    const legal = balls.filter(b => b.kind !== "wide" && b.kind !== "no-ball").length;

    // Add up the runs in each over: { 1: 8, 2: 12, ... }
    const runsPerOver: Record<number, number> = {};
    for (const b of balls) {
        runsPerOver[b.over_no] = (runsPerOver[b.over_no] ?? 0) + b.runs;
    }

    return {
        runs,
        wickets,
        overs: `${Math.floor(legal / 6)}.${legal % 6}`,
        legalBalls: legal,
        runRate: legal ? Number((runs * 6 / legal).toFixed(2)) : 0,
        fours: balls.filter(b => b.kind === "run" && b.runs === 4).length,
        sixes: balls.filter(b => b.kind === "run" && b.runs === 6).length,
        wides: balls.filter(b => b.kind === "wide").length,
        noBalls: balls.filter(b => b.kind === "no-ball").length,
        runsPerOver,
        // A "wicket" on a free hit doesn't count
        wicketsFellAt: balls
            .filter(b => b.kind === "wicket" && !b.free_hit)
            .map(b => `over ${b.over_no}, ball ${b.ball_no}`),
    };
}

export function buildFacts(match: match, balls: ball[]) {
    const first = inningsFacts(
        balls.filter(b => b.inning_no === 1),
        match.inning_1_runs,
        match.inning_1_wickets,
    );

    // The target is set only when innings 1 ends
    if (match.target === 0) {
        return { totalOvers: match.total_overs, innings1: first, innings2: "not started" };
    }

    const second = inningsFacts(
        balls.filter(b => b.inning_no === 2),
        match.inning_2_runs,
        match.inning_2_wickets,
    );

    return {
        totalOvers: match.total_overs,
        result: match.status !== "dead" ? "in progress"
            : match.inning_2_runs >= match.target ? "team batting second won"
            : match.inning_2_runs === match.target - 1 ? "tie"
            : "team batting first won",
        innings1: first,
        innings2: {
            ...second,
            target: match.target,
            runsNeeded: Math.max(match.target - match.inning_2_runs, 0),
            ballsLeft: match.total_overs * 6 - second.legalBalls,
        }
    };
}