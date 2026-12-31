import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { TimetableDashboard } from './pages/TimetableDashboard';
import { AIRescueDashboard } from './pages/AIRescueDashboard';
import { FacultyPortal } from './pages/FacultyPortal';
import { SidebarLayout } from './components/SidebarLayout';
import { ToastContainer, ToastMessage } from './components/Toast';
import { apiFetch } from './api';
import { LeaveNotice } from './types';

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: ('student' | 'faculty' | 'coordinator')[];
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#6246EA] border-t-transparent" />
          <p className="text-sm font-semibold text-[#111827]">Loading ClassRescue...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'faculty' ? '/faculty' : '/timetable'} replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useAuth();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pendingNoticesCount, setPendingNoticesCount] = useState(0);

  const addToast = useCallback((type: 'success' | 'error', text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshPendingCount = useCallback(async () => {
    if (user?.role !== 'coordinator') return;
    try {
      const res = await apiFetch<{ notices: LeaveNotice[] }>('/leave-notices');
      setPendingNoticesCount(res.notices.filter((n) => n.status === 'pending').length);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    refreshPendingCount();
  }, [refreshPendingCount]);

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={user.role === 'faculty' ? '/faculty' : '/timetable'} replace />
            ) : (
              <LoginPage />
            )
          }
        />

        <Route
          path="/timetable"
          element={
            <ProtectedRoute>
              <SidebarLayout pendingNoticesCount={pendingNoticesCount}>
                <TimetableDashboard addToast={addToast} />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/rescue"
          element={
            <ProtectedRoute allowedRoles={['coordinator']}>
              <SidebarLayout pendingNoticesCount={pendingNoticesCount}>
                <AIRescueDashboard
                  addToast={addToast}
                  onNoticesUpdated={refreshPendingCount}
                />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowedRoles={['faculty', 'coordinator']}>
              <SidebarLayout pendingNoticesCount={pendingNoticesCount}>
                <FacultyPortal addToast={addToast} />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={
            <Navigate
              to={user ? (user.role === 'faculty' ? '/faculty' : '/timetable') : '/login'}
              replace
            />
          }
        />
      </Routes>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
