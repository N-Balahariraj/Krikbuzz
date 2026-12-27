import 'dotenv/config';
import {setVapidDetails, sendNotification, type PushSubscription } from 'web-push';
import sql from '../config/dbConfig.js';

setVapidDetails(process.env.VAPID_SUBJECT!, process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);

export const saveSubscription = (sub: PushSubscription) =>
  sql`INSERT INTO PushSubscriptions (endpoint, subscription) VALUES (${sub.endpoint}, ${JSON.stringify(sub)})
      ON CONFLICT (endpoint) DO NOTHING`;

export async function notifyWicket(body: string) {
  try {
    const rows = await sql`SELECT * FROM PushSubscriptions`;
    await Promise.all(rows.map((row) =>
        sendNotification(JSON.parse(row.subscription), body).catch(async (error) => {
        // 404 or 410 means the browser dropped this subscription
        if (error.statusCode === 404 || error.statusCode === 410) 
            await sql`DELETE FROM PushSubscriptions WHERE endpoint = ${row.endpoint}`;
      })));
  } 
  catch (error) {
    console.error(error);  
  }
}