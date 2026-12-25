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
    });
  } 
  catch (error) {
    console.log("Unable to save the match");
    console.error(error);
  }
}
