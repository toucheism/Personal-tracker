import { useState } from 'react';

export default function HabitForm({ onAdd }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    onAdd(value);
    setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="habit-form">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Add a new habit (e.g. Exercise, Read...)"
        maxLength={60}
        className="habit-input"
      />
      <button type="submit" className="btn btn-add" disabled={!value.trim()}>
        + Add
      </button>
    </form>
  );
}
