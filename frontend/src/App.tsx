import type { FormEvent, PointerEvent, WheelEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { AuthModal } from '@/components/AuthModal';
import { ConversationCard } from '@/components/ConversationCard';
import { LeaderboardPredictionCard } from '@/components/LeaderboardPredictionCard';
import { MatchOverview } from '@/components/MatchOverview';
import { MobilePanelModal } from '@/components/MobilePanelModal';
import { initialAsk, initialChat, simulatedAnswer, themeOrder } from '@/data/cricket';
import type { ChatKind, Message, Mode, MobilePanel, ThemeName, User, Commentary } from '@/types/cricket';
import { api, clearSession, getToken, saveSession } from '@/api';
import { useLiveMatch } from '@/hooks/useLiveMatch';
import { usePredictions } from './hooks/usePredictions';

function getStoredTheme(): ThemeName {
  if (typeof window === 'undefined') return 'mint';
  const value = window.localStorage.getItem('krikbuzz-theme');
  return themeOrder.includes(value as ThemeName) ? (value as ThemeName) : 'mint';
}

function getStoredMode(): Mode {
  if (typeof window === 'undefined') return 'dark';
  return window.localStorage.getItem('krikbuzz-mode') === 'light' ? 'light' : 'dark';
}

function App() {
  const [theme, setTheme] = useState<ThemeName>(getStoredTheme);
  const [mode, setMode] = useState<Mode>(getStoredMode);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authError, setAuthError] = useState('');
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>(initialChat);
  const [askMessages, setAskMessages] = useState<Message[]>(initialAsk);
  const [chatInput, setChatInput] = useState('');
  const [askInput, setAskInput] = useState('');
  const [chatSeconds, setChatSeconds] = useState(30);
  const [askSeconds, setAskSeconds] = useState(30);
  const touchStart = useRef<number | null>(null);
  const live = useLiveMatch();
  const game = usePredictions(live.balls, live.totalOvers, isAuthenticated);

  useEffect(() => {
    window.localStorage.setItem('krikbuzz-theme', theme);
    window.localStorage.setItem('krikbuzz-mode', mode);
  }, [theme, mode]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setChatSeconds((current) => (current === 0 ? 30 : current - 1));
      setAskSeconds((current) => (current === 0 ? 30 : current - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setAuthOpen(false);
      setMobilePanel(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const cycleTheme = (direction: number) => {
    const currentIndex = themeOrder.indexOf(theme);
    const nextIndex = (currentIndex + direction + themeOrder.length) % themeOrder.length;
    setTheme(themeOrder[nextIndex]);
  };

  const handleThemePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    touchStart.current = event.clientX;
  };

  const handleThemePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (touchStart.current !== null && Math.abs(event.clientX - touchStart.current) > 24) {
      cycleTheme(event.clientX > touchStart.current ? -1 : 1);
      touchStart.current = null;
      return;
    }
    setMode((current) => current === 'dark' ? 'light' : 'dark');
    touchStart.current = null;
  };

  const handleThemeWheel = (event: WheelEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (Math.abs(event.deltaY) > 2) cycleTheme(event.deltaY > 0 ? 1 : -1);
  };

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '').trim();
    const name = String(form.get('name') ?? '').trim();
    if (!email || !password || (authMode === 'signup' && !name)) {
      setAuthError('Please complete every field to continue.');
      return;
    }
    try {
      const path = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const body = authMode === 'signup' ? { name, email, password } : { email, password };
      const { token, user } = await api<{ token: string; user: User }>(path, body);
      saveSession(token, user);          // only reached if the server said OK
      setIsAuthenticated(true);
      setAuthOpen(false);
    } 
    catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Something went wrong');
    }
  };

  const sendMessage = (kind: ChatKind) => {
    const input = kind === 'chat' ? chatInput.trim() : askInput.trim();
    if (!input) return;
    const nextMessage: Message = { role: 'you', text: `You: ${input}` };
    if (kind === 'chat') {
      setChatMessages((messages) => [...messages, nextMessage, { role: 'krikbuzz', text: simulatedAnswer.chat }]);
      setChatInput('');
      setChatSeconds(30);
      return;
    }
    setAskMessages((messages) => [...messages, nextMessage, { role: 'krikbuzz', text: simulatedAnswer.ask }]);
    setAskInput('');
    setAskSeconds(30);
  };

  const handleComposerSubmit = (event: FormEvent<HTMLFormElement>, kind: ChatKind) => {
    event.preventDefault();
    sendMessage(kind);
  };

  const closePanels = () => setMobilePanel(null);

  return (
    <div className="app-root" data-theme={theme} data-mode={mode}>
      <div className="dashboard-shell">
        <aside className="left-column">
          <LeaderboardPredictionCard game={game} />
        </aside>

        <main className="center-column">
          <MatchOverview
            mode={mode}
            live={live}
            isAuthenticated={isAuthenticated}
            onThemePointerDown={handleThemePointerDown}
            onThemePointerUp={handleThemePointerUp}
            onThemeWheel={handleThemeWheel}
            onAccountClick={() => {
              if (!isAuthenticated) return setAuthOpen(true);
              clearSession();
              setIsAuthenticated(false);
            }}
          />
          <div className="mobile-leaderboard-slot">
            <LeaderboardPredictionCard game={game} mobile onExpand={() => setMobilePanel('leaderboard')} />
          </div>
        </main>

        <aside className="right-column">
          <ConversationCard kind="chat" messages={chatMessages} value={chatInput} seconds={chatSeconds} onChange={setChatInput} onSubmit={handleComposerSubmit} onExpand={() => setMobilePanel('chat')} />
          <ConversationCard kind="ask" messages={askMessages} value={askInput} seconds={askSeconds} onChange={setAskInput} onSubmit={handleComposerSubmit} onExpand={() => setMobilePanel('ask')} />
        </aside>
      </div>

      {authOpen && <AuthModal mode={authMode} error={authError} onClose={() => setAuthOpen(false)} onSubmit={handleAuthSubmit} onSwitch={() => { setAuthMode((current) => current === 'login' ? 'signup' : 'login'); setAuthError(''); }} />}

      {mobilePanel && (
        <MobilePanelModal onClose={closePanels}>
          {mobilePanel === 'leaderboard' && <LeaderboardPredictionCard game={game} expanded/>}
          {mobilePanel === 'chat' && <ConversationCard kind="chat" messages={chatMessages} value={chatInput} seconds={chatSeconds} onChange={setChatInput} onSubmit={handleComposerSubmit} expanded />}
          {mobilePanel === 'ask' && <ConversationCard kind="ask" messages={askMessages} value={askInput} seconds={askSeconds} onChange={setAskInput} onSubmit={handleComposerSubmit} expanded />}
        </MobilePanelModal>
      )}
    </div>
  );
}

export default App;
