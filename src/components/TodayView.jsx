import HabitForm from './HabitForm';
import HabitRow from './HabitRow';
import { formatDate } from '../hooks/useHabits';

export default function TodayView({ habits, onAdd, onRemove, getStatus, onMark }) {
  const today = formatDate();
  const done = habits.filter((h) => getStatus(h.id, today) === 'done').length;
  const total = habits.length;
  const allDone = total > 0 && done === total;

  return (
    <div className="today-view">
      <div className="today-header">
        <div>
          <h2 className="today-date">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </h2>
          {total > 0 && (
            <p className="today-progress">
              {done} of {total} completed
            </p>
          )}
        </div>
        {allDone && (
          <div className="all-done-badge">All done!</div>
        )}
      </div>

      {total > 0 && (
        <div className="progress-bar-wrap">
          <div
            className="progress-bar-fill"
            style={{ width: `${total > 0 ? (done / total) * 100 : 0}%` }}
          />
        </div>
      )}

      <div className="habit-list">
        {habits.length === 0 ? (
          <div className="empty-state">
            <p>No habits yet. Add your first habit below to get started.</p>
          </div>
        ) : (
          habits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              status={getStatus(habit.id, today)}
              onMark={(status) => onMark(habit.id, today, status)}
              onRemove={() => onRemove(habit.id)}
            />
          ))
        )}
      </div>

      <HabitForm onAdd={onAdd} />
    </div>
  );
}
