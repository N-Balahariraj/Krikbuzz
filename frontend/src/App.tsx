import type { FormEvent, PointerEvent, WheelEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { AuthModal } from '@/components/AuthModal';
import { ConversationCard } from '@/components/ConversationCard';
import { LeaderboardPredictionCard } from '@/components/LeaderboardPredictionCard';
import { MatchOverview } from '@/components/MatchOverview';
import { MobilePanelModal } from '@/components/MobilePanelModal';
import { themeOrder } from '@/data/cricket';
import type { Mode, MobilePanel, ThemeName, User } from '@/types/cricket';
import { api, clearSession, getToken, saveSession } from '@/api';
import { useLiveMatch } from '@/hooks/useLiveMatch';
import { usePredictions } from './hooks/usePredictions';
import { useConversations } from './hooks/useConversations';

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
  const [isAuthenticated, setIsAuthenticated] = useState(() => getToken() !== null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authError, setAuthError] = useState('');
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>(null);
  const touchStart = useRef<number | null>(null);
  const live = useLiveMatch();
  const game = usePredictions(live.balls, live.totalOvers, isAuthenticated);
  const talk = useConversations(live.chats, isAuthenticated);

  useEffect(() => {
    window.localStorage.setItem('krikbuzz-theme', theme);
    window.localStorage.setItem('krikbuzz-mode', mode);
  }, [theme, mode]);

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
    setAuthError('');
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

  const closePanels = () => setMobilePanel(null);

  const onLogin = isAuthenticated ? undefined : () => setAuthOpen(true);

  return (
    <div className="app-root" data-theme={theme} data-mode={mode}>
      <div className="dashboard-shell">
        <aside className="left-column">
          <LeaderboardPredictionCard game={game} onLogin={onLogin}/>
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
            <LeaderboardPredictionCard game={game} onLogin={onLogin} mobile onExpand={() => setMobilePanel('leaderboard')} />
          </div>
        </main>

        <aside className="right-column">
          <ConversationCard kind="chat" onLogin={onLogin} quota={talk.chatQuota} messages={talk.chatMessages} value={talk.chatInput} onChange={talk.setChatInput} onSubmit={talk.onSubmit} onExpand={() => setMobilePanel('chat')} />
          <ConversationCard kind="ask" onLogin={onLogin} messages={talk.askMessages} value={talk.askInput} onChange={talk.setAskInput} onSubmit={talk.onSubmit} onExpand={() => setMobilePanel('ask')} />
        </aside>
      </div>

      {authOpen && <AuthModal mode={authMode} error={authError} onClose={() => setAuthOpen(false)} onSubmit={handleAuthSubmit} onSwitch={() => { setAuthMode((current) => current === 'login' ? 'signup' : 'login'); setAuthError(''); }} />}

      {mobilePanel && (
        <MobilePanelModal onClose={closePanels}>
          {mobilePanel === 'leaderboard' && <LeaderboardPredictionCard game={game} expanded/>}
          {mobilePanel === 'chat' && <ConversationCard kind="chat" quota={talk.chatQuota} messages={talk.chatMessages} value={talk.chatInput} onChange={talk.setChatInput} onSubmit={talk.onSubmit} expanded />}
          {mobilePanel === 'ask' && <ConversationCard kind="ask" messages={talk.askMessages} value={talk.askInput} onChange={talk.setAskInput} onSubmit={talk.onSubmit} expanded />}
        </MobilePanelModal>
      )}
    </div>
  );
}

export default App;
