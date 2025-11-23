import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import TenantDashboard from '../pages/dashboards/TenantDashboard';
import TeacherDashboard from '../pages/dashboards/TeacherDashboard';
import ParentDashboard from '../pages/dashboards/ParentDashboard';
import ChildDashboard from '../pages/dashboards/ChildDashboard';
import DrawingCanvas from '../pages/drawing/DrawingCanvas';
import TemplatesBrowser from '../pages/templates/TemplatesBrowser';
import GalleryPage from '../pages/gallery/GalleryPage';
import ChallengesPage from '../pages/challenges/ChallengesPage';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const AppRouter: React.FC = () => {
  const { user } = useAuth();

  const getDashboard = () => {
    if (!user) return <Navigate to="/login" />;

    switch (user.role) {
      case 'tenant_admin':
      case 'platform_admin':
        return <TenantDashboard />;
      case 'teacher':
        return <TeacherDashboard />;
      case 'parent':
        return <ParentDashboard />;
      case 'child':
        return <ChildDashboard />;
      default:
        return <Navigate to="/login" />;
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={<PrivateRoute>{getDashboard()}</PrivateRoute>}
        />

        <Route
          path="/draw"
          element={<PrivateRoute><DrawingCanvas /></PrivateRoute>}
        />

        <Route
          path="/templates"
          element={<PrivateRoute><TemplatesBrowser /></PrivateRoute>}
        />

        <Route
          path="/gallery"
          element={<PrivateRoute><GalleryPage /></PrivateRoute>}
        />

        <Route
          path="/challenges"
          element={<PrivateRoute><ChallengesPage /></PrivateRoute>}
        />

        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
