import React, { useEffect, useState } from 'react';
import { authApi, getStoredToken, materialsApi, setStoredToken } from './services/api';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      // Load API health in parallel (non-blocking)
      materialsApi
        .getHealth()
        .then((h) => {
          if (active) setHealth(h);
        })
        .catch(() => {});

      const existingToken = getStoredToken();
      if (!existingToken) {
        if (active) setCheckingSession(false);
        return;
      }

      try {
        const res = await authApi.verify();
        if (active && res.authenticated) {
          setAdmin(res.admin);
        }
      } catch {
        setStoredToken('');
        if (active) setAdmin(null);
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await authApi.logout();
    setAdmin(null);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-apx-white flex flex-col items-center justify-center gap-4 border-t-4 border-apx-bronze">
        <img
          src="/images/logo.png"
          alt="Apex Marble Inc"
          className="apx-brand-logo h-14 w-auto animate-pulse"
        />
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-apx-muted">
          Verifying Apex Marble Admin Session...
        </p>
      </div>
    );
  }

  if (!admin) {
    return <LoginPage onLoginSuccess={setAdmin} health={health} />;
  }

  return <Dashboard admin={admin} onLogout={handleLogout} />;
}
