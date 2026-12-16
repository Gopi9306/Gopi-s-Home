import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppModeProvider } from './context/AppModeContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { NetworkStatusBanner } from './components/ui/NetworkStatusBanner';
import { MainLayout } from './components/layout/MainLayout';
import { ProfessorLoginPage } from './pages/ProfessorLoginPage';
import { OwnerLoginPage } from './pages/OwnerLoginPage';
import { ProfessorDashboard } from './pages/ProfessorDashboard';
import { OwnerDashboard } from './pages/OwnerDashboard';
import { HomeDashboard } from './pages/HomeDashboard';
import { LearningPathPage } from './pages/LearningPathPage';
import { DayExplorePage } from './pages/DayExplorePage';
import { PracticalLabsPage } from './pages/PracticalLabsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { MySkillsPage } from './pages/MySkillsPage';
import { MyNotesPage } from './pages/MyNotesPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppModeProvider>
        <NetworkStatusBanner />
        <BrowserRouter>
        <Routes>
          {/* 1. Professor Login (Root Route /) */}
          <Route path="/" element={<ProfessorLoginPage />} />

          {/* 2. Hidden Owner Login (/owner) */}
          <Route path="/owner" element={<OwnerLoginPage />} />

          {/* Backward compatibility for /login */}
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/professor/login" element={<Navigate to="/" replace />} />

          {/* 3. Protected Workspace & Portals within Main Layout */}
          <Route element={<MainLayout />}>
            {/* Professor Dashboard (Permitted to Professor & Owner) */}
            <Route
              path="/professor/dashboard"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <ProfessorDashboard />
                </ProtectedRoute>
              }
            />

            {/* Owner Dashboard (STRICTLY OWNER ONLY) */}
            <Route
              path="/owner/dashboard"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <OwnerDashboard />
                </ProtectedRoute>
              }
            />

            {/* Permitted Learning Records (Accessible to Professor [Read-Only] and Owner [Full]) */}
            <Route
              path="/home"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <HomeDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learning-path"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <LearningPathPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learning-path/day/:dayNumber/explore"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <DayExplorePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/practical-labs"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <PracticalLabsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <ProjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-skills"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <MySkillsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-notes"
              element={
                <ProtectedRoute allowedRoles={['professor', 'owner']}>
                  <MyNotesPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Catch-all redirect to root */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </BrowserRouter>
      </AppModeProvider>
    </AuthProvider>
  );
};

export default App;
