import { useState } from 'react';
import { TIME_SLOTS, getTodayLocalDate } from '../utils/dateUtils';

function ReadingForm({ editingReading, onSubmit, onCancelEdit }) {
  const isEditing = Boolean(editingReading);
  const today = getTodayLocalDate();

  const [form, setForm] = useState({
    reading_date: editingReading?.reading_date || today,
    time_slot: editingReading?.time_slot || TIME_SLOTS[0].value,
    glucose_value: editingReading ? String(editingReading.glucose_value) : '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  }

  function validateForm() {
    if (!form.reading_date) {
      return 'Please select a date.';
    }
    if (form.reading_date > today) {
      return 'Date cannot be in the future.';
    }
    if (!form.time_slot) {
      return 'Please select a time slot.';
    }
    const trimmedValue = form.glucose_value.trim();
    if (trimmedValue === '') {
      return 'Please enter a glucose value.';
    }

    if (!/^\d+$/.test(trimmedValue)) {
      return 'Glucose value must be a whole number between 40 and 600 mg/dl.';
    }

    const numericValue = Number(trimmedValue);
    if (!Number.isInteger(numericValue) || numericValue < 40 || numericValue > 600) {
      return 'Glucose value must be a whole number between 40 and 600 mg/dl.';
    }

    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await onSubmit({
        reading_date: form.reading_date,
        time_slot: form.time_slot,
        glucose_value: Number(form.glucose_value),
      });

      if (!isEditing) {
        setForm({
          reading_date: today,
          time_slot: TIME_SLOTS[0].value,
          glucose_value: '',
        });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save reading. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white border border-rose-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          {isEditing ? 'Edit Reading' : 'Add Reading'}
        </h2>
        {isEditing && (
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
            Editing
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="reading_date" className="block text-sm font-medium text-slate-700 mb-1">
            Date
          </label>
          <input
            id="reading_date"
            name="reading_date"
            type="date"
            max={today}
            value={form.reading_date}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
            required
          />
        </div>

        <div>
          <label htmlFor="time_slot" className="block text-sm font-medium text-slate-700 mb-1">
            Time Slot
          </label>
          <select
            id="time_slot"
            name="time_slot"
            value={form.time_slot}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
            required
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="glucose_value" className="block text-sm font-medium text-slate-700 mb-1">
            Glucose Value (mg/dl)
          </label>
          <input
            id="glucose_value"
            name="glucose_value"
            type="number"
            min={40}
            max={600}
            step={1}
            value={form.glucose_value}
            onChange={handleChange}
            placeholder="e.g. 110"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
            required
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? isEditing
                ? 'Updating...'
                : 'Adding...'
              : isEditing
                ? 'Update Reading'
                : 'Add Reading'}
          </button>

          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={submitting}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default ReadingForm;