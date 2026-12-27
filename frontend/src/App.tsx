import type { FormEvent, PointerEvent, WheelEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { AuthModal } from '@/components/AuthModal';
import { ConversationCard } from '@/components/ConversationCard';
import { LeaderboardPredictionCard } from '@/components/LeaderboardPredictionCard';
import { MatchOverview } from '@/components/MatchOverview';
import { MobilePanelModal } from '@/components/MobilePanelModal';
import { initialAsk, initialChat, simulatedAnswer, themeOrder } from '@/data/cricket';
import type { ChatKind, Message, Mode, MobilePanel, ThemeName } from '@/types/cricket';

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
  const [commentaryIndex, setCommentaryIndex] = useState(0);
  const [predictionProgress, setPredictionProgress] = useState(0);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>(initialChat);
  const [askMessages, setAskMessages] = useState<Message[]>(initialAsk);
  const [chatInput, setChatInput] = useState('');
  const [askInput, setAskInput] = useState('');
  const [chatSeconds, setChatSeconds] = useState(30);
  const [askSeconds, setAskSeconds] = useState(30);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    window.localStorage.setItem('krikbuzz-theme', theme);
    window.localStorage.setItem('krikbuzz-mode', mode);
  }, [theme, mode]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPredictionProgress((current) => Math.min(current + 100 / 150, 100));
    }, 100);
    return () => window.clearInterval(interval);
  }, []);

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

  const handleAuthSubmit = (event: FormEvent<HTMLFormElement>) => {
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
    setIsAuthenticated(true);
    setAuthOpen(false);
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
          <LeaderboardPredictionCard prediction={prediction} progress={predictionProgress} onSelect={setPrediction} />
        </aside>

        <main className="center-column">
          <MatchOverview
            mode={mode}
            isAuthenticated={isAuthenticated}
            commentaryIndex={commentaryIndex}
            onThemePointerDown={handleThemePointerDown}
            onThemePointerUp={handleThemePointerUp}
            onThemeWheel={handleThemeWheel}
            onCommentaryPrevious={() => setCommentaryIndex((current) => (current + 2) % 3)}
            onCommentaryNext={() => setCommentaryIndex((current) => (current + 1) % 3)}
            onCommentarySelect={setCommentaryIndex}
            onAccountClick={() => isAuthenticated ? setIsAuthenticated(false) : setAuthOpen(true)}
          />
          <div className="mobile-leaderboard-slot">
            <LeaderboardPredictionCard prediction={prediction} progress={predictionProgress} onSelect={setPrediction} mobile onExpand={() => setMobilePanel('leaderboard')} />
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
          {mobilePanel === 'leaderboard' && <LeaderboardPredictionCard expanded prediction={prediction} progress={predictionProgress} onSelect={setPrediction} />}
          {mobilePanel === 'chat' && <ConversationCard kind="chat" messages={chatMessages} value={chatInput} seconds={chatSeconds} onChange={setChatInput} onSubmit={handleComposerSubmit} expanded />}
          {mobilePanel === 'ask' && <ConversationCard kind="ask" messages={askMessages} value={askInput} seconds={askSeconds} onChange={setAskInput} onSubmit={handleComposerSubmit} expanded />}
        </MobilePanelModal>
      )}
    </div>
  );
}

export default App;
