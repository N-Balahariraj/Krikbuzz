import { useEffect, useState } from 'react';
import { api, BASE_URL } from '@/api';
import type { Ball, Chat, Commentary, LiveMessage, Match } from '@/types/cricket';

export function useLiveMatch() {
  const [balls, setBalls] = useState<Ball[]>([]);
  const [commentary, setCommentary] = useState<Commentary|null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [totalOvers, setTotalOvers] = useState(10);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let socket: WebSocket | undefined;
    let retry: number | undefined;
    let stopped = false;
    let lastSeq: number | undefined;
    let lastInnings = 1;

    // Returns where the current game starts: after the last saved ball
    const loadMatches = async () => {
      const { matches } = await api<{ matches: Match[] }>('/api/matches');
      const live = matches.find((m) => m.id === 'demo');
      if (live) setTotalOvers(live.total_overs);
      return Math.max(0, ...matches.filter((m) => m.id !== 'demo').map((m) => Number(m.last_seq)));
    };

    const connect = async () => {
      try {
        lastSeq ??= await loadMatches();   // only the first time
      } catch {
        if (!stopped) retry = window.setTimeout(connect, 2000);
        return;
      }
      if (stopped) return;

      socket = new WebSocket(`${BASE_URL.replace(/^http/, 'ws')}/ws?matchId=demo&since=${lastSeq}`);
      socket.onopen = () => setConnected(true);

      socket.onmessage = (event) => {
        const msg: LiveMessage = JSON.parse(event.data);
        if (msg.type === 'chat') return setChats((prev) => [...prev, msg]);
        if (msg.type === 'commentary') {
            // replace only if this line is for a newer ball
            return setCommentary((prev) => (!prev || msg.seq > prev.seq ? msg : prev));
        }
        if (msg.seq <= lastSeq!) {
            lastSeq = undefined;   // makes connect() ask for the new starting point
            lastInnings = 1;
            setBalls([]);
            setCommentary(null);
            socket?.close();       // onclose reconnects in 2s
            return;
        }
        const newGame = lastInnings === 2 && msg.inning_no === 1;
        lastSeq = msg.seq;
        lastInnings = msg.inning_no;
        setBalls((prev) => (newGame ? [msg] : [...prev, msg]));
        if (newGame) loadMatches().catch(console.error);   // overs may have changed
      };

      // Reconnect with the last seq, so the server replays what we missed
      socket.onclose = () => {
        if (stopped) return;
        setConnected(false);
        retry = window.setTimeout(connect, 2000);
      };
    };

    connect();
    return () => {
      stopped = true;
      window.clearTimeout(retry);
      socket?.close();
    };
  }, []);

  return { balls, commentary, chats, totalOvers, connected };
}