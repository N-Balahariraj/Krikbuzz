import sql from "../config/dbConfig.js";
import { OVERS } from "../simulator/engine.js";

export type ball = {
  kind: string;
  runs: number;
  wicket: boolean;
  score: {
    runs: number;
    wickets: number;
    target: number | null;
  };
  inning_no: number;
  over_no: number;
  ball_no: number;
  free_hit: boolean;
  type: string;
  seq: number;
};

const prepareData = (
  matchId: string,
  startSeq: number,
  lastSeq: number,
  balls: ball[],
) => {

  const matchesData = {
    id: matchId + startSeq,
    status: "dead",
    total_overs: OVERS,
    inning_1_runs: 0,
    inning_1_wickets: 0,
    inning_2_runs: 0,
    inning_2_wickets: 0,
    target: balls[balls.length - 1]?.score.target,
    last_seq: lastSeq,
  };

  const ballsData = balls.map((ball) => {
    if (ball.inning_no == 1) {
      matchesData.inning_1_runs += ball.runs;
      matchesData.inning_1_wickets += Number(ball.wicket);
    } 
    else if (ball.inning_no == 2) {
      matchesData.inning_2_runs += ball.runs;
      matchesData.inning_2_wickets += Number(ball.wicket);
    }
    return {
      seq: ball.seq,
      match_id: matchesData.id,
      inning_no: ball.inning_no,
      over_no: ball.over_no,
      ball_no: ball.ball_no,
      runs: ball.runs,
      kind: ball.kind,
      free_hit: ball.free_hit,
    };
  });

  return { matchesData, ballsData };
};

export default async function saveMatch(
  matchId: string,
  startSeq: number,
  lastSeq: number,
  balls: ball[],
) 
{
  const { matchesData, ballsData } = prepareData(
    matchId,
    startSeq,
    lastSeq,
    balls,
  );
  try {
    await sql.begin(async (tx) => {
      await tx`INSERT INTO Matches ${sql(matchesData)}`;
      await tx`INSERT INTO Balls ${sql(ballsData)}`;
    });
  } 
  catch (error) {
    console.log("Unable to save the match");
    console.error(error);
  }
}
