import { useState } from 'react';
import { useHabits } from './hooks/useHabits';
import { useNotifications } from './hooks/useNotifications';
import TodayView from './components/TodayView';
import TrendsView from './components/TrendsView';
import NotificationBanner from './components/NotificationBanner';
import './App.css';

export default function App() {
  const [tab, setTab] = useState('today');
  const { habits, addHabit, removeHabit, markHabit, getStatusForDate, getTrends } = useHabits();
  const { requestPermission } = useNotifications(habits.length);

  const trends = getTrends(30);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <h1 className="app-title">
            <span className="app-title-icon">✓</span>
            Daily Tracker
          </h1>
          <nav className="tab-nav">
            <button
              className={`tab-btn ${tab === 'today' ? 'active' : ''}`}
              onClick={() => setTab('today')}
            >
              Today
            </button>
            <button
              className={`tab-btn ${tab === 'trends' ? 'active' : ''}`}
              onClick={() => setTab('trends')}
            >
              Trends
            </button>
          </nav>
        </div>
      </header>

      <NotificationBanner requestPermission={requestPermission} />

      <main className="app-main">
        {tab === 'today' ? (
          <TodayView
            habits={habits}
            onAdd={addHabit}
            onRemove={removeHabit}
            getStatus={getStatusForDate}
            onMark={markHabit}
          />
        ) : (
          <TrendsView trends={trends} />
        )}
      </main>
    </div>
  );
}
