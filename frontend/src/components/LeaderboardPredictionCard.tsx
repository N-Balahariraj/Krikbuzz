import { Maximize2, Sparkles, Trophy } from 'lucide-react';
import { players } from '@/data/cricket';

type LeaderboardPredictionCardProps = {
  prediction: string | null;
  progress: number;
  onSelect: (value: string) => void;
  mobile?: boolean;
  expanded?: boolean;
  onExpand?: () => void;
};

export function LeaderboardPredictionCard({ prediction, progress, onSelect, mobile = false, expanded = false, onExpand }: LeaderboardPredictionCardProps) {
  const locked = progress >= 100;
  const showRankings = !mobile || expanded;

  return (
    <section className={`glass-panel leaderboard-combo ${mobile ? 'mobile-combo' : ''} ${expanded ? 'expanded' : ''}`}>
      <div className="leaderboard-header">
        <span className="leaderboard-title">Leaderboard</span>
        <div className="leaderboard-summary">
          <span className="summary-chip" title="Current rank"><Trophy size={12} /><b>#3</b></span>
          <span className="summary-chip" title="Points"><Sparkles size={12} /><b>64</b></span>
          {mobile && <button className="expand-button" type="button" aria-label="Expand leaderboard" onClick={onExpand}><Maximize2 size={15} /></button>}
        </div>
      </div>
      {showRankings && (
        <>
          <div className="leaderboard-list">
            {players.map((player) => (
              <div className="player-row" key={player.rank}>
                <span className="rank-square">#{player.rank}</span>
                <span className="player-name">{player.name}</span>
                <span className="score-square">{player.score}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="prediction-zone">
        <div className="prediction-fill" style={{ width: `${progress}%` }} />
        <div className="prediction-options">
          {['0-5', '6-10', '11+'].map((option) => (
            <button key={option} className={prediction === option ? 'selected' : ''} type="button" disabled={locked} onClick={() => onSelect(option)}>{option}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
