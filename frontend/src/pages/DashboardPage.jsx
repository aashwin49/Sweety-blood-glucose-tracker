import Navbar from '../components/Navbar';

function DashboardPage() {
  return (
    <div className="min-h-screen bg-rose-50/30 text-slate-800">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <section
          id="readings-section"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-4 bg-white border border-rose-100 rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900">Add Reading</h2>
            <p className="mt-1 text-sm text-slate-500">
              Reading form will go here in Task 2.
            </p>
          </div>

          <div className="lg:col-span-8 bg-white border border-rose-100 rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900">Reading History</h2>
            <p className="mt-1 text-sm text-slate-500">
              Reading history table will go here in Task 3.
            </p>
          </div>
        </section>

        <section
          id="reports-section"
          className="bg-white border border-rose-100 rounded-2xl shadow-sm p-6"
        >
          <h2 className="text-lg font-semibold text-slate-900">Glucose Reports</h2>
          <p className="mt-1 text-sm text-slate-500">
            Daily, month-to-date, and previous-month reports will be added in Stage 3.
          </p>
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;