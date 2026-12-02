import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

function PlaceholderPage({ title }) {
  return (
    <div className="min-h-screen bg-rose-50/40 flex items-center justify-center p-6">
      <div className="bg-white border border-rose-100 rounded-xl shadow-sm p-8 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-rose-600">Sweety</h1>
        <p className="mt-2 text-slate-600">{title}</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<PlaceholderPage title="Login Page (Coming Next)" />} />
        <Route path="/register" element={<PlaceholderPage title="Register Page (Coming Next)" />} />
        <Route path="/dashboard" element={<PlaceholderPage title="Dashboard (Protected Soon)" />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;