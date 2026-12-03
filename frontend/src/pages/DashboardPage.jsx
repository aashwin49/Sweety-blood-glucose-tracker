import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import ReadingForm from '../components/ReadingForm';
import ReadingHistoryTable from '../components/ReadingHistoryTable';
import ReportsSection from '../components/ReportsSelection';
import MonthlyTrendChart from '../components/MonthlyTrendChart';
import {
  createReading,
  deleteReading,
  getReadingById,
  getReadings,
  updateReading,
} from '../api/readingApi';

function DashboardPage() {
  const [readings, setReadings] = useState([]);
  const [loadingReadings, setLoadingReadings] = useState(true);
  const [listError, setListError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [editingReading, setEditingReading] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [reportRefreshKey, setReportRefreshKey] = useState(0);

  async function refreshReadings() {
    setListError('');
    try {
      const data = await getReadings();
      setReadings(data.readings || []);
    } catch (err) {
      setListError(err.response?.data?.error || 'Failed to load readings.');
    } finally {
      setLoadingReadings(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialReadings() {
      try {
        const data = await getReadings();
        if (!cancelled) {
          setReadings(data.readings || []);
        }
      } catch (err) {
        if (!cancelled) {
          setListError(err.response?.data?.error || 'Failed to load readings.');
        }
      } finally {
        if (!cancelled) {
          setLoadingReadings(false);
        }
      }
    }

    loadInitialReadings();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleFormSubmit(payload) {
    setActionNotice('');

    if (editingReading) {
      await updateReading(editingReading.id, payload);
      setEditingReading(null);
      setActionNotice('Reading updated successfully.');
    } else {
      await createReading(payload);
      setActionNotice('Reading added successfully.');
    }

    await refreshReadings();
    setReportRefreshKey((prev)=>prev+1);
  }

  async function handleStartEdit(id) {
    setListError('');
    setActionNotice('');
    try {
      const data = await getReadingById(id);
      setEditingReading(data.reading);
      document
        .getElementById('readings-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      setListError(err.response?.data?.error || 'Could not load reading for editing.');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this reading?')) {
      return;
    }

    setDeletingId(id);
    setListError('');
    setActionNotice('');

    try {
      await deleteReading(id);
      if (editingReading?.id === id) {
        setEditingReading(null);
      }
      setActionNotice('Reading deleted successfully.');
      await refreshReadings();
      setReportRefreshKey((prev)=>prev+1);
    } catch (err) {
      setListError(err.response?.data?.error || 'Failed to delete reading.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-rose-50/30 text-slate-800">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {actionNotice && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 flex items-center justify-between gap-3">
            <span>{actionNotice}</span>
            <button
              type="button"
              onClick={() => setActionNotice('')}
              aria-label="Dismiss notice"
              className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <section
          id="readings-section"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-4">
            <ReadingForm
              key={editingReading?.id ?? 'new'}
              editingReading={editingReading}
              onSubmit={handleFormSubmit}
              onCancelEdit={() => setEditingReading(null)}
            />
          </div>

          <div className="lg:col-span-8">
            <ReadingHistoryTable
              readings={readings}
              loading={loadingReadings}
              error={listError}
              editingId={editingReading?.id ?? null}
              deletingId={deletingId}
              onEdit={handleStartEdit}
              onDelete={handleDelete}
              onRetry={() => {
                setLoadingReadings(true);
                refreshReadings();
              }}
            />
          </div>
        </section>

          <ReportsSection refreshKey={reportRefreshKey} />
          <MonthlyTrendChart readings={readings} loading={loadingReadings}/>
         
      </main>
    </div>
  );
}

export default DashboardPage;