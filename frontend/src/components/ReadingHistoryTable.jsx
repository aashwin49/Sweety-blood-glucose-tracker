import { TIME_SLOTS } from '../utils/dateUtils';

const SLOT_LABELS = Object.fromEntries(
  TIME_SLOTS.map((slot) => [slot.value, slot.label])
);

function ReadingHistoryTable({
  readings,
  loading,
  error,
  editingId,
  deletingId,
  onEdit,
  onDelete,
  onRetry,
}) {
  return (
    <div className="bg-white border border-rose-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Reading History</h2>
        {!loading && !error && (
          <span className="text-xs font-medium text-slate-500">
            {readings.length} {readings.length === 1 ? 'reading' : 'readings'}
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="text-xs font-semibold underline hover:text-red-800 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">
          Loading your readings...
        </div>
      ) : readings.length === 0 ? (
        <div className="py-10 text-center rounded-xl border border-dashed border-rose-200 bg-rose-50/30 px-4">
          <p className="text-sm font-medium text-slate-700">No readings yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add your first blood glucose reading using the form on the left.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-rose-100 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-3 pr-4 font-semibold">Date</th>
                <th className="py-3 pr-4 font-semibold">Time Slot</th>
                <th className="py-3 pr-4 font-semibold">Glucose (mg/dl)</th>
                <th className="py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {readings.map((reading) => {
                const isBeingEdited = editingId === reading.id;
                const isDeleting = deletingId === reading.id;

                return (
                  <tr
                    key={reading.id}
                    className={isBeingEdited ? 'bg-rose-50/60' : 'hover:bg-slate-50/70'}
                  >
                    <td className="py-3 pr-4 font-medium text-slate-800 whitespace-nowrap">
                      {reading.reading_date}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">
                      {SLOT_LABELS[reading.time_slot] || reading.time_slot}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700">
                        {reading.glucose_value} mg/dl
                      </span>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => onEdit(reading.id)}
                        disabled={isDeleting}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(reading.id)}
                        disabled={isDeleting}
                        className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                      >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ReadingHistoryTable;