import type { PointerEventHandler, WheelEventHandler } from 'react';
import {
  CircleUserRound,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import type { Mode, Ball } from '@/types/cricket';
import { useLiveMatch } from '@/hooks/useLiveMatch';
import { NotifyButton } from './NotifyButton';

type MatchOverviewProps = {
  mode: Mode;
  isAuthenticated: boolean;
  onThemePointerDown: PointerEventHandler<HTMLButtonElement>;
  onThemePointerUp: PointerEventHandler<HTMLButtonElement>;
  onThemeWheel: WheelEventHandler<HTMLButtonElement>;
  onAccountClick: () => void;
  live: ReturnType<typeof useLiveMatch>;
};

const isLegal = (b: Ball) => b.kind !== 'wide' && b.kind !== 'no-ball';
const isOut = (b: Ball) => b.kind === 'wicket' && !b.free_hit;   // no wicket on a free hit
const label = (b: Ball) => isOut(b) ? 'W' : b.kind === 'wide' ? 'Wd' : b.kind === 'no-ball' ? 'Nb' : String(b.runs);

function totals(balls: Ball[]) {
  const runs = balls.reduce((sum, b) => sum + b.runs, 0);
  const wickets = balls.filter(isOut).length;
  const legal = balls.filter(isLegal).length;
  return { runs, wickets, legal, overs: `${Math.floor(legal / 6)}.${legal % 6}` };
}

export function MatchOverview({
  mode,
  live,
  isAuthenticated,
  onThemePointerDown,
  onThemePointerUp,
  onThemeWheel,
  onAccountClick,
}: MatchOverviewProps) {

  const { balls, totalOvers, commentary, connected } = live;
  const innings = balls[balls.length - 1]?.inning_no ?? 1;
  const first = totals(balls.filter((b) => b.inning_no === 1));
  const second = totals(balls.filter((b) => b.inning_no === 2));
  const now = innings === 1 ? first : second;
  const target = innings === 2 ? first.runs + 1 : null;
  const ballsLeft = totalOvers * 6 - now.legal;
  const runRate = now.legal ? (now.runs * 6 / now.legal).toFixed(2) : '—';
  const required = target && ballsLeft > 0 ? (Math.max(target - now.runs, 0) * 6 / ballsLeft).toFixed(2) : '—';

  return (
    <section className="glass-panel match-card">
      <div className="match-topbar">
        <div className="wordmark">krik<span>buzz.</span></div>
        <div className="match-actions">
          <button
            className="icon-button theme-toggle"
            type="button"
            aria-label="Switch mode or cycle theme"
            onPointerDown={onThemePointerDown}
            onPointerUp={onThemePointerUp}
            onWheel={onThemeWheel}
          >
            {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {isAuthenticated && <NotifyButton />}
          <button className="icon-button profile-button" type="button" aria-label={isAuthenticated ? 'Log out' : 'Open account'} onClick={onAccountClick}>
            {isAuthenticated ? <LogOut size={17} /> : <CircleUserRound size={18} />}
          </button>
        </div>
      </div>

      <div className="live-label"><span className="live-dot" /> {connected ? 'LIVE MATCH' : 'RECONNECTING…'} <b>· {totalOvers} overs</b></div>
        <div className="scoreboard">
          <div className="team-score">
            <span className="country">IN</span><strong>IND</strong>
            <small>{first.runs}/{first.wickets} ({first.overs})</small>
          </div>
          <div className="versus">VS</div>
          <div className="team-score align-right">
            <span className="country">AU</span><strong>AUS</strong>
            <small>{innings === 2 ? `${second.runs}/${second.wickets} (${second.overs})` : 'Yet to bat'}</small>
          </div>
        </div>
      <div className="innings-line">{innings === 1 ? '1st innings · India batting' : '2nd innings · Australia batting'}</div>

      <div className="ball-strip">
        <ol aria-label="Ball by ball" tabIndex={0}>
          {[...balls].reverse().map((b) => (
            <li key={b.seq}><small>{b.over_no}.{b.ball_no}</small><b>{label(b)}</b></li>
          ))}
        </ol>
      </div>

      <div className="stats-grid">
        <Stat label="Overs" value={`${now.overs} / ${totalOvers}`} />
        <Stat label="Balls left" value={String(ballsLeft)} />
        <Stat label="Run rate" value={runRate} />
        <Stat label="Current score" value={String(now.runs)} />
        <Stat label="Target" value={target ? String(target) : '—'} />
        <Stat label="Required rate" value={required} />
      </div>

      <div className="commentary-block" aria-live="polite">
        <p>{commentary?.text ?? 'Waiting for the next ball…'}</p>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>;
}
