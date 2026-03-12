import { useState } from 'react';

export default function HabitRow({ habit, status, onMark, onRemove }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const cycleStatus = () => {
    if (status === null) onMark('done');
    else if (status === 'done') onMark('missed');
    else onMark(null);
  };

  const handleRemove = () => {
    if (confirmDelete) {
      onRemove();
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
    }
  };

  return (
    <div className={`habit-row ${status || 'pending'}`}>
      <button
        className={`status-btn status-${status || 'pending'}`}
        onClick={cycleStatus}
        title={
          status === 'done'
            ? 'Mark as missed'
            : status === 'missed'
            ? 'Clear'
            : 'Mark as done'
        }
        aria-label={`${habit.name}: ${status || 'not marked'}`}
      >
        {status === 'done' && <CheckIcon />}
        {status === 'missed' && <XIcon />}
        {!status && <EmptyCircle />}
      </button>

      <span className="habit-name">{habit.name}</span>

      <button
        className={`remove-btn ${confirmDelete ? 'confirm' : ''}`}
        onClick={handleRemove}
        onBlur={() => setConfirmDelete(false)}
        title={confirmDelete ? 'Click again to confirm delete' : 'Delete habit'}
        aria-label={confirmDelete ? 'Confirm delete' : 'Delete habit'}
      >
        {confirmDelete ? 'Delete?' : '×'}
      </button>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function EmptyCircle() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}
