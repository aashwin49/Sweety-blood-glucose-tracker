import { useEffect, useState } from 'react';
import {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
} from '../api/reportApi';
import {
  SLOT_LABELS,
  formatDateRange,
  getTodayLocalDate,
} from '../utils/dateUtils';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month-to-date' },
  { id: 'monthly', label: 'Previous month' },
];

const REPORT_FETCHERS = {
  daily: getDailyReport,
  'month-to-date': getMonthToDateReport,
  monthly: getMonthlyReport,
};

function StatCard({ label, value, unit }) {
  return (
    <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-slate-900">
        {value}
        {unit && (
          <span className="ml-1 text-xs font-medium text-slate-500">{unit}</span>
        )}
      </p>
    </div>
  );
}

function ReportsSection({ refreshKey }) {
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState(getTodayLocalDate);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedDate) return;

    let cancelled = false;
    const fetchReport = REPORT_FETCHERS[activeTab];

    async function loadReport() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchReport(selectedDate);
        if (!cancelled) {
          setReport(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || 'Failed to load report.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadReport();

    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedDate, refreshKey]);

  const activeReport = selectedDate ? report : null;
  const summary = activeReport?.summary;
  const hasReadings = Boolean(summary && summary.totalReadings > 0);
  const rangeLabel = activeReport?.range
    ? formatDateRange(activeReport.range.startDate, activeReport.range.endDate)
    : '';

  return (
    <section
      id="reports-section"
      className="bg-white border border-rose-100 rounded-2xl shadow-sm p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Glucose Reports</h2>
          {rangeLabel && !loading && !error && (
            <p className="text-sm text-slate-500 mt-0.5">
              Period: <span className="font-medium text-slate-700">{rangeLabel}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-rose-100 bg-rose-50/50 p-1">
            {REPORT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-rose-600'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <input
            type="date"
            aria-label="Report date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!selectedDate ? (
        <div className="py-10 text-center rounded-xl border border-dashed border-rose-200 bg-rose-50/30 px-4">
          <p className="text-sm font-medium text-slate-700">Please select a date</p>
          <p className="mt-1 text-xs text-slate-500">
            Choose a date above to view daily, month-to-date, or previous-month stats.
          </p>
        </div>
      ) : loading ? (
        <div className="py-10 text-center text-sm text-slate-500">
          Loading report...
        </div>
      ) : !error && !hasReadings ? (
        <div className="py-10 text-center rounded-xl border border-dashed border-rose-200 bg-rose-50/30 px-4">
          <p className="text-sm font-medium text-slate-700">
            No readings recorded for {rangeLabel || 'this period'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try choosing another date or adding a new reading above.
          </p>
        </div>
      ) : !error && summary ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Highest" value={summary.highest} unit="mg/dl" />
            <StatCard label="Lowest" value={summary.lowest} unit="mg/dl" />
            <StatCard
              label="Average"
              value={summary.average !== null ? summary.average.toFixed(1) : '—'}
              unit="mg/dl"
            />
            <StatCard label="Readings" value={summary.totalReadings} />
          </div>

          {activeTab === 'daily' && activeReport?.readings?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">
                Readings for {rangeLabel}
              </h3>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {activeReport.readings.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-4 py-3 text-sm"
                  >
                    <span className="text-slate-700 font-medium">
                      {SLOT_LABELS[item.time_slot] || item.time_slot}
                    </span>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700">
                      {item.glucose_value} mg/dl
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

export default ReportsSection;