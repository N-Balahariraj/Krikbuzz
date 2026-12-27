import { useEffect, useState } from 'react';
import { api, getUser } from '@/api';
import type { Ball, Player } from '@/types/cricket';

export function usePredictions(balls: Ball[], totalOvers: number, isAuthenticated: boolean) {
  const [pick, setPick] = useState<{ key: string; bucket: string } | null>(null);
  const [message, setMessage] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);

  const last = balls[balls.length - 1];
  const inInnings = balls.filter((b) => b.inning_no === last?.inning_no);
  const legal = inInnings.filter((b) => b.kind !== 'wide' && b.kind !== 'no-ball');
  const allOut = inInnings.filter((b) => b.kind === 'wicket' && !b.free_hit).length === 10;

  // Same rule as nextOver() in simulator.ts
  let next: { innings: number; over: number } | null = { innings: 1, over: 1 };
  if (last) {
    if (last.over_no < totalOvers && !allOut) next = { innings: last.inning_no, over: last.over_no + 1 };
    else next = last.inning_no === 1 ? { innings: 2, over: 1 } : null;
  }

  // balls[0] identifies the game, so an old pick can't carry into a new one
  const key = next ? `${balls[0]?.seq}-${next.innings}-${next.over}` : '';
  const progress = (legal.filter((b) => b.over_no === last?.over_no).length % 6) / 6 * 100;
  const scored = `${last?.inning_no}-${Math.floor(legal.length / 6)}`;   // changes when an over ends

  // Wait 1s so the server has saved the points
  useEffect(() => {
    if (!isAuthenticated) return setPlayers([]);
    const timer = window.setTimeout(() => {
      api<{ leaderboard: Player[] }>('/api/matches/demo/leaderboard')
        .then((data) => setPlayers(data.leaderboard))
        .catch((error) => setMessage(error.message));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isAuthenticated, scored]);

  useEffect(() => setMessage(''), [key]);

  const predict = async (bucket: string) => {
    if (!isAuthenticated) return setMessage('Log in to predict');
    if (!next) return;
    try {
      await api('/api/matches/demo/predictions', { ...next, bucket });
      setPick({ key, bucket });
      setMessage(`Locked in for over ${next.over}`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  const picked = pick?.key === key ? pick.bucket : null;
  const me = players.find((p) => p.user_id === getUser()?.id);
  return { players, me, picked, message, progress, locked: !next || picked !== null, predict };
}