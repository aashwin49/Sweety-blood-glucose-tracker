import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import ProtectedRoute from './components/ProtectedRoute';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';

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
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path='/register' element={<RegisterPage/>}></Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<PlaceholderPage title="Dashboard (Protected)" />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;