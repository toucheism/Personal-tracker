import { useState, useEffect } from 'react';

const STORAGE_KEY = 'daily-tracker-habits';
const LOG_KEY = 'daily-tracker-log';

export function useHabits() {
  const [habits, setHabits] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [log, setLog] = useState(() => {
    try {
      const stored = localStorage.getItem(LOG_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem(LOG_KEY, JSON.stringify(log));
  }, [log]);

  const addHabit = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setHabits((prev) => [
      ...prev,
      { id: Date.now().toString(), name: trimmed, createdAt: new Date().toISOString() },
    ]);
  };

  const removeHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    // Clean up log entries for this habit
    setLog((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((date) => {
        const { [id]: _, ...rest } = next[date];
        next[date] = rest;
      });
      return next;
    });
  };

  const markHabit = (habitId, date, status) => {
    // status: 'done' | 'missed' | null (clear)
    setLog((prev) => ({
      ...prev,
      [date]: {
        ...prev[date],
        [habitId]: status,
      },
    }));
  };

  const getStatusForDate = (habitId, date) => {
    return log[date]?.[habitId] ?? null;
  };

  // Returns last N days of stats for each habit
  const getTrends = (days = 30) => {
    const result = {};
    habits.forEach((habit) => {
      let done = 0;
      let missed = 0;
      let streak = 0;
      let currentStreak = 0;
      const history = [];

      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = formatDate(d);

        // Only count days since habit was created
        if (new Date(habit.createdAt) > d) {
          history.push({ date: dateStr, status: 'before' });
          continue;
        }

        const status = log[dateStr]?.[habit.id] ?? null;
        history.push({ date: dateStr, status });

        if (status === 'done') {
          done++;
          currentStreak++;
          if (currentStreak > streak) streak = currentStreak;
        } else if (status === 'missed') {
          missed++;
          currentStreak = 0;
        }
      }

      const total = done + missed;
      result[habit.id] = {
        habit,
        done,
        missed,
        total,
        rate: total > 0 ? Math.round((done / total) * 100) : null,
        longestStreak: streak,
        history,
      };
    });
    return result;
  };

  return { habits, log, addHabit, removeHabit, markHabit, getStatusForDate, getTrends };
}

export function formatDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateDisplay(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
