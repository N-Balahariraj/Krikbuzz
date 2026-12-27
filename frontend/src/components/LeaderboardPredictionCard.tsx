import { Maximize2, Sparkles, Trophy } from 'lucide-react';
import { usePredictions } from '@/hooks/usePredictions';
import { LoginGate } from './LoginGate';

type LeaderboardPredictionCardProps = {
  game: ReturnType<typeof usePredictions>
  mobile?: boolean;
  expanded?: boolean;
  onExpand?: () => void;
  onLogin?: () => void;
};

export function LeaderboardPredictionCard({ game, mobile = false, expanded = false, onExpand, onLogin }: LeaderboardPredictionCardProps) {
 
  const showRankings = !mobile || expanded;
  const { players, me, picked, message, progress, locked, predict } = game;

  return (
    <section className={`glass-panel leaderboard-combo ${mobile ? 'mobile-combo' : ''} ${expanded ? 'expanded' : ''}`}>
      <div className="leaderboard-header">
        <span className="leaderboard-title">Leaderboard</span>
        <p className="prediction-status" role="status">{message}</p>
        <div className="leaderboard-summary">
          <span className="summary-chip" title="Current rank"><Trophy size={12} /><b>#{me?.rank ?? '—'}</b></span>
          <span className="summary-chip" title="Points"><Sparkles size={12} /><b>{me?.points ?? 0}</b></span>
          {mobile && <button className="expand-button" type="button" aria-label="Expand leaderboard" onClick={onExpand}><Maximize2 size={15} /></button>}
        </div>
      </div>
      {showRankings && (
        <>
          <div className="leaderboard-list">
            {players.map((player) => (
              <div className="player-row" key={player.s_no}>
                <span className="rank-square">#{player.rank}</span>
                <span className="player-name">{player.name}</span>
                <span className="score-square">{player.points}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="prediction-zone">
        <div className="prediction-fill" style={{ width: `${progress}%` }} />
        <div className="prediction-options">
          {['0-5', '6-10', '11+'].map((option) => (
            <button key={option} className={picked === option ? 'selected' : ''} type="button" disabled={locked} onClick={() => predict(option)}>{option}</button>
          ))}
        </div>
      </div>
      {onLogin && <LoginGate text="Log in to Predict" onClick={onLogin} />}
    </section>
  );
}
