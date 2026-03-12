import { formatDateDisplay } from '../hooks/useHabits';

const DAYS = 30;

export default function TrendsView({ trends }) {
  const entries = Object.values(trends);

  if (entries.length === 0) {
    return (
      <div className="trends-empty">
        <p>Add habits and start tracking to see your trends here.</p>
      </div>
    );
  }

  // Sort: highest rate first
  const sorted = [...entries].sort((a, b) => {
    if (a.rate === null && b.rate === null) return 0;
    if (a.rate === null) return 1;
    if (b.rate === null) return -1;
    return b.rate - a.rate;
  });

  return (
    <div className="trends-view">
      <p className="trends-subtitle">Last {DAYS} days</p>

      <div className="trends-cards">
        {sorted.map(({ habit, done, missed, total, rate, longestStreak, history }) => (
          <div key={habit.id} className="trend-card">
            <div className="trend-card-header">
              <span className="trend-habit-name">{habit.name}</span>
              <span
                className={`trend-rate ${
                  rate === null ? 'no-data' : rate >= 70 ? 'good' : rate >= 40 ? 'okay' : 'poor'
                }`}
              >
                {rate !== null ? `${rate}%` : 'No data'}
              </span>
            </div>

            <div className="trend-stats">
              <Stat label="Done" value={done} color="green" />
              <Stat label="Missed" value={missed} color="red" />
              <Stat label="Best Streak" value={`${longestStreak}d`} color="blue" />
            </div>

            {rate !== null && (
              <div className="trend-bar-wrap">
                <div
                  className={`trend-bar-fill ${rate >= 70 ? 'good' : rate >= 40 ? 'okay' : 'poor'}`}
                  style={{ width: `${rate}%` }}
                />
              </div>
            )}

            <div className="heatmap">
              {history.map(({ date, status }) => (
                <div
                  key={date}
                  className={`heatmap-cell ${status || 'empty'}`}
                  title={`${formatDateDisplay(date)}: ${
                    status === 'done' ? 'Done' : status === 'missed' ? 'Missed' : status === 'before' ? 'Not tracked yet' : 'No record'
                  }`}
                />
              ))}
            </div>

            <div className="trend-insight">
              <InsightText rate={rate} done={done} longestStreak={longestStreak} total={total} name={habit.name} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div className={`trend-stat trend-stat-${color}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function InsightText({ rate, done, longestStreak, total, name }) {
  if (rate === null) return <span>Start tracking to see insights.</span>;

  if (rate >= 90) return <span>Outstanding! You are crushing <strong>{name}</strong>.</span>;
  if (rate >= 70) return <span>Great work! You are consistently making time for <strong>{name}</strong>.</span>;
  if (rate >= 50) return <span>You are halfway there with <strong>{name}</strong> — keep pushing!</span>;
  if (rate >= 30) return <span><strong>{name}</strong> needs more attention. Try scheduling it at a fixed time.</span>;
  return <span><strong>{name}</strong> is struggling. Consider breaking it into a smaller habit.</span>;
}
