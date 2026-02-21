import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ClientDashboard from './pages/ClientDashboard';
import GlobalAuditLog from './components/GlobalAuditLog';

function App() {
  const [session, setSession] = useState(null);

  // Restore session from localStorage if exists
  useEffect(() => {
    const saved = localStorage.getItem('cubicaje_session');
    if (saved) {
      setSession(JSON.parse(saved));
    }
  }, []);

  const handleLogin = (userSession) => {
    setSession(userSession);
    localStorage.setItem('cubicaje_session', JSON.stringify(userSession));
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem('cubicaje_session');
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        {/* Header visible when logged in to allow easy switch/logout */}
        {session && (
          <header className="glass" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
            <div>
              <h2 style={{ margin: 0 }}>Cubicaje Portfolio</h2>
              <span className="text-muted">Logged in as <strong>{session.username}</strong> ({session.role})</span>
            </div>
            <button className="btn btn-outline" onClick={handleLogout}>Change Role / Logout</button>
          </header>
        )}

        <main style={{ padding: '2rem 1rem' }}>
          <Routes>
            <Route path="/" element={
              !session ? <Navigate to="/login" /> :
                session.role === 'Admin' ? <Navigate to="/admin" /> : <Navigate to="/client" />
            } />
            <Route path="/login" element={
              session ? <Navigate to="/" /> : <Login onLogin={handleLogin} />
            } />
            <Route path="/admin" element={
              session?.role === 'Admin' ? <AdminDashboard session={session} /> : <Navigate to="/" />
            } />
            <Route path="/client" element={
              session?.role === 'Client' ? <ClientDashboard session={session} /> : <Navigate to="/" />
            } />
          </Routes>
        </main>

        {/* Global Audit Log Drawer */}
        <GlobalAuditLog session={session} />
      </div>
    </BrowserRouter>
  );
}

export default App;
