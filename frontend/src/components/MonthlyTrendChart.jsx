import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  SLOT_LABELS,
  SLOT_ORDER,
  formatDisplayDate,
  formatMonthYear,
  formatShortDayMonth,
  getTodayLocalDate,
} from '../utils/dateUtils';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-rose-100 bg-white px-3.5 py-2.5 shadow-md text-xs">
      <p className="font-semibold text-slate-900">{point.fullDate}</p>
      <p className="text-slate-500 mt-0.5">{point.slot}</p>
      <p className="mt-1 font-bold text-rose-600 text-sm">
        {point.glucose} mg/dl
      </p>
    </div>
  );
}

function MonthlyTrendChart({ readings, loading }) {
  const [selectedMonth, setSelectedMonth] = useState(() =>
    getTodayLocalDate().slice(0, 7)
  );

  const chartData = selectedMonth
    ? readings
        .filter((reading) => reading.reading_date.startsWith(selectedMonth))
        .sort((a, b) => {
          if (a.reading_date !== b.reading_date) {
            return a.reading_date.localeCompare(b.reading_date);
          }
          return (SLOT_ORDER[a.time_slot] ?? 99) - (SLOT_ORDER[b.time_slot] ?? 99);
        })
        .map((reading) => ({
          label: formatShortDayMonth(reading.reading_date),
          fullDate: formatDisplayDate(reading.reading_date),
          slot: SLOT_LABELS[reading.time_slot] || reading.time_slot,
          glucose: reading.glucose_value,
        }))
    : [];

  return (
    <section className="bg-white border border-rose-100 rounded-2xl shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Monthly Glucose Trend
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {selectedMonth ? (
              <>
                Readings for{' '}
                <span className="font-medium text-slate-700">
                  {formatMonthYear(selectedMonth)}
                </span>
              </>
            ) : (
              'Select a month to inspect your trend'
            )}
          </p>
        </div>

        <input
          type="month"
          aria-label="Chart month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
        />
      </div>

      {!selectedMonth ? (
        <div className="py-12 text-center rounded-xl border border-dashed border-rose-200 bg-rose-50/30 px-4">
          <p className="text-sm font-medium text-slate-700">
            Please select a month
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Choose a month above to plot your glucose readings.
          </p>
        </div>
      ) : loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading chart...
        </div>
      ) : chartData.length === 0 ? (
        <div className="py-12 text-center rounded-xl border border-dashed border-rose-200 bg-rose-50/30 px-4">
          <p className="text-sm font-medium text-slate-700">
            No readings recorded for {formatMonthYear(selectedMonth)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Select another month or add a reading above to see your trend line.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ffe4e6" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
              />
              <YAxis
                domain={['auto', 'auto']}
                padding={{ top: 16, bottom: 16 }}
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                width={52}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="glucose"
                stroke="#e11d48"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#e11d48', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#be123c' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default MonthlyTrendChart;