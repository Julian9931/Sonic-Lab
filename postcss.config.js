import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import AuthCallback from './components/AuthCallback';
import Dashboard from './components/Dashboard';
import { fetchCurrentUser, logout as clearToken } from './lib/auth';

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = loading, null = signed out

  useEffect(() => {
    fetchCurrentUser().then(setUser);
  }, []);

  const handleLogout = () => {
    clearToken();
    setUser(null);
  };

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sand">
        <p className="font-display text-ink/60">Loading Sonic Lab…</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/"
          element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />}
        />
      </Routes>
    </BrowserRouter>
  );
}
