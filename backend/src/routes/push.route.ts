import type { Express } from 'express';
import verifyAccessToken from '../middlewares/verifyJWT.js';
import { saveSubscription } from '../simulator/push.js';

export default function pushRoute(app: Express) {
  app.post('/api/push/subscribe', verifyAccessToken, async (req, res) => {
    if (!req.body?.endpoint?.startsWith('https://')) 
        return res.status(400).json({ message: 'Invalid subscription' });
    try {
      await saveSubscription(req.body);
      res.status(201).json({ ok: true });
    } 
    catch {
      res.status(500).json({ message: 'Could not save subscription' });
    }
  });
}