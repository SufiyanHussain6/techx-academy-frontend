import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Courses from './pages/Courses';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import './index.css';

// Page loader
function PageLoader() {
  return (
    <div className="page-loader">
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 52, height: 52,
          background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
          borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18,
          color: 'var(--bg)', margin: '0 auto 16px'
        }}>TX</div>
        <div className="logo-text" style={{ fontSize: 20, marginBottom: 24 }}>
          TECH <span style={{ color: 'var(--primary)' }}>X</span> ACADEMY
        </div>
        <div className="loader-bar">
          <div className="loader-bar-fill" />
        </div>
      </div>
    </div>
  );
}

// Protected route wrapper
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

// Layout wrapper — hides navbar/footer on dashboard pages
function Layout({ children }) {
  const path = window.location.pathname;
  const isDashboard = path.startsWith('/dashboard') || path.startsWith('/admin');
  return (
    <>
      {!isDashboard && <Navbar />}
      <main>{children}</main>
      {!isDashboard && <Footer />}
    </>
  );
}

function AppRoutes() {
  const [appLoading, setAppLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setAppLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  if (appLoading) return <PageLoader />;

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <Admin />
              </ProtectedRoute>
            }
          />
          {/* 404 fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16,
      background: 'var(--bg)', textAlign: 'center', padding: '0 24px'
    }}>
      <div style={{ fontSize: 80 }}>🚀</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--white)' }}>
        404 — Page Not Found
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 17, maxWidth: 400 }}>
        Looks like this page launched into orbit. Let's get you back on track.
      </p>
      <a href="/" className="btn-primary" style={{ marginTop: 8 }}>Go Home →</a>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
