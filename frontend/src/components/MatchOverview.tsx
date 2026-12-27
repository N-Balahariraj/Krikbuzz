import type { PointerEventHandler, WheelEventHandler } from 'react';
import {
  CircleUserRound,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { commentary } from '@/data/cricket';
import type { Mode } from '@/types/cricket';

type MatchOverviewProps = {
  mode: Mode;
  isAuthenticated: boolean;
  commentaryIndex: number;
  onThemePointerDown: PointerEventHandler<HTMLButtonElement>;
  onThemePointerUp: PointerEventHandler<HTMLButtonElement>;
  onThemeWheel: WheelEventHandler<HTMLButtonElement>;
  onCommentaryPrevious: () => void;
  onCommentaryNext: () => void;
  onCommentarySelect: (index: number) => void;
  onAccountClick: () => void;
};

export function MatchOverview({
  mode,
  isAuthenticated,
  commentaryIndex,
  onThemePointerDown,
  onThemePointerUp,
  onThemeWheel,
  onCommentaryPrevious,
  onCommentaryNext,
  onCommentarySelect,
  onAccountClick,
}: MatchOverviewProps) {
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
          <button className="icon-button profile-button" type="button" aria-label={isAuthenticated ? 'Log out' : 'Open account'} onClick={onAccountClick}>
            {isAuthenticated ? <LogOut size={17} /> : <CircleUserRound size={18} />}
          </button>
        </div>
      </div>

      <div className="live-label"><span className="live-dot" /> LIVE MATCH <b>· T20</b></div>
      <div className="scoreboard">
        <div className="team-score">
          <span className="country">IN</span>
          <strong>IND</strong>
          <small>186/4 (18.2)</small>
        </div>
        <div className="versus">VS</div>
        <div className="team-score align-right">
          <span className="country">AU</span>
          <strong>AUS</strong>
          <small>Yet to bat</small>
        </div>
      </div>
      <div className="innings-line">1st innings · India batting</div>

      <div className="stats-grid">
        <Stat label="Overs" value="18.2 / 20" />
        <Stat label="Balls left" value="10" />
        <Stat label="Run rate" value="10.15" />
        <Stat label="Current score" value="186" />
        <Stat label="Target*" value="187" />
        <Stat label="Required rate" value="—" />
      </div>

      <div className="commentary-block">
        <p>{commentary}</p>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>;
}
