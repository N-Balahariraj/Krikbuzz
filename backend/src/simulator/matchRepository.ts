import sql from "../config/dbConfig.js";
import type { match, ball } from "./store.js";

export default async function saveMatch(
  matchesData:match,
  ballsData:ball[]
) 
{
  try {
    await sql.begin(async (tx) => {
      await tx`INSERT INTO Matches ${sql(matchesData)}`;
      await tx`INSERT INTO Balls ${sql(ballsData)}`;
      await tx`UPDATE Predictions 
               SET match_id = ${matchesData.id}
               WHERE match_id = 'demo'
      `;
      await tx`UPDATE Leaderboards 
               SET match_id = ${matchesData.id}
               WHERE match_id = 'demo'
      `;
      await tx`UPDATE Chats 
               SET match_id = ${matchesData.id}
               WHERE match_id = 'demo'
      `;
      await tx`DELETE FROM Balls 
               WHERE seq <= ${matchesData.last_seq - 5000}
       `;
    });
  } 
  catch (error) {
    await clearLiveMatch()
    console.log("Unable to save the match");
    console.error("SAVE:",error);
  }
}

export async function clearLiveMatch(){
  try {
    await sql.begin(async (tx)=>{
      await tx`DELETE FROM Predictions WHERE match_id = 'demo'`;
      await tx`DELETE FROM Leaderboards WHERE match_id = 'demo'`;
      await tx`DELETE FROM Chats WHERE match_id = 'demo'`;
    });
  } 
  catch (error) {
    console.log("Unable to clear the match");
    console.error("CLEAR:",error);
  }
}

export async function getLastSeq(): Promise<number>{
  let last_seq = 0;
  try {
    const rows = await sql`SELECT MAX(last_seq) as last_seq FROM Matches`;
    last_seq = Number(rows[0]?.last_seq ?? 0);
  } 
  catch (error) {
    console.error("Unable to retrieve last sequence");
  }
  finally{
    return last_seq;
  }
}

export async function scoreOver(inningNo: number, overNo: number, actualBucket: string){
  const order = ['0-5', '6-10', '11+'];
  const i = order.indexOf(actualBucket);
  const near = order.filter((_, j) => Math.abs(i - j) === 1);
  try{

      await sql`
        INSERT INTO Leaderboards (user_id, match_id, points)
        SELECT user_id, match_id,
          CASE WHEN bucket = ${actualBucket} THEN 10
               WHEN bucket IN ${sql(near)} THEN 3
               ELSE 0
          END
        FROM Predictions
        WHERE match_id = 'demo' AND inning_no = ${inningNo} AND over_no = ${overNo}
        ON CONFLICT(user_id, match_id)
        DO UPDATE SET points = Leaderboards.points + EXCLUDED.points
      `;

  }
  catch(e){
    console.error(e);
  }
}
