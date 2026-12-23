import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProjectProvider } from './contexts/ProjectContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import LoadingSpinner from './components/ui/LoadingSpinner';
import PageTransition from './components/ui/PageTransition';
import AppShell, { ProtectedRoute } from './components/AppShell';

/* ---------- Lazy-loaded STEM pages ---------- */
const Home = lazy(() => import('./pages/Home'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));
const ComponentsPage = lazy(() => import('./pages/ComponentsPage'));
const CircuitDiagram = lazy(() => import('./pages/CircuitDiagram'));
const SimulatorPage = lazy(() => import('./pages/SimulatorPage'));

/* Simulation and Build Steps redirect to the Circuit Builder / Simulator workspace */
function RedirectToBuilder() {
  const { slug } = useParams();
  return <Navigate to={`/project/${slug}/circuit-builder`} replace />;
}
const Quiz = lazy(() => import('./pages/Quiz'));
const Certificate = lazy(() => import('./pages/Certificate'));
const Feedback = lazy(() => import('./pages/Feedback'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ComponentsLibrary = lazy(() => import('./pages/ComponentsLibrary'));

/* ---------- Single Common Auth page (Student + Admin Login & Student Register) ---------- */
const Login = lazy(() => import('./pages/Login'));

/* ---------- Lazy-loaded Admin portal pages ---------- */
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminStudentsPage = lazy(() => import('./pages/admin/StudentsAdminPage'));
const AdminProjectsPage = lazy(() => import('./pages/admin/ProjectsPage'));
const AdminProjectEditorPage = lazy(() => import('./pages/admin/ProjectEditorPage'));
const AdminComponentsPage = lazy(() => import('./pages/admin/ComponentsPage'));
const AdminComponentEditorPage = lazy(() => import('./pages/admin/ComponentEditorPage'));
const AdminResultsPage = lazy(() => import('./pages/admin/StudentResultsPage'));
const AdminProjectResultsPage = lazy(() => import('./pages/admin/ResultsPage'));
const AdminQuizPage = lazy(() => import('./pages/admin/QuizAdminPage'));
const AdminCertificatesPage = lazy(() => import('./pages/admin/CertificatesAdminPage'));
const AdminFeedbackPage = lazy(() => import('./pages/admin/FeedbackAdminPage'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <LoadingSpinner size="lg" label="Loading module..." />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
          {/* Single common Login / Register interface for both Student and Admin */}
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />

          {/* Legacy separate login/register URLs redirect to the single common page */}
          <Route path="/register" element={<Navigate to="/login?mode=register" replace />} />
          <Route path="/admin/login" element={<Navigate to="/login?role=admin" replace />} />

          {/* Protected Student Portal (all learning modules accessible after one student login) */}
          <Route element={<ProtectedRoute role="student" />}>
            <Route path="/" element={<PageTransition><Home /></PageTransition>} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/projects" element={<PageTransition><Projects /></PageTransition>} />
            <Route path="/components" element={<PageTransition><ComponentsLibrary /></PageTransition>} />

            {/* Project learning journey */}
            <Route path="/project/:slug" element={<PageTransition><ProjectDetails /></PageTransition>} />
            <Route path="/project/:slug/components" element={<PageTransition><ComponentsPage /></PageTransition>} />
            <Route path="/project/:slug/circuit-diagram" element={<PageTransition><CircuitDiagram /></PageTransition>} />
            <Route path="/project/:slug/circuit-builder" element={<PageTransition><SimulatorPage /></PageTransition>} />
            <Route path="/projects/:projectId/simulator" element={<PageTransition><SimulatorPage /></PageTransition>} />
            <Route path="/project/:slug/simulation" element={<RedirectToBuilder />} />
            <Route path="/project/:slug/build-steps" element={<RedirectToBuilder />} />
            <Route path="/project/:slug/quiz" element={<PageTransition><Quiz /></PageTransition>} />
            <Route path="/project/:slug/certificate" element={<PageTransition><Certificate /></PageTransition>} />
            <Route path="/project/:slug/feedback" element={<PageTransition><Feedback /></PageTransition>} />

            {/* Student profile & progress tracking */}
            <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
          </Route>

          {/* Protected Admin Portal with AppShell Navigation */}
          <Route element={<ProtectedRoute role="admin" />}>
            <Route element={<AppShell />}>
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/students" element={<AdminStudentsPage />} />
              <Route path="/admin/projects" element={<AdminProjectsPage />} />
              <Route path="/admin/projects/:id" element={<AdminProjectEditorPage />} />
              <Route path="/admin/projects/:id/results" element={<AdminProjectResultsPage />} />
              <Route path="/admin/projects/:id/quiz" element={<AdminQuizPage />} />
              <Route path="/admin/components" element={<AdminComponentsPage />} />
              <Route path="/admin/components/new" element={<AdminComponentEditorPage />} />
              <Route path="/admin/components/:id" element={<AdminComponentEditorPage />} />
              <Route path="/admin/results" element={<AdminResultsPage />} />
              <Route path="/admin/certificates" element={<AdminCertificatesPage />} />
              <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

function AppLayout() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const isAdminPath = location.pathname.startsWith('/admin');
  const isAuthPath = location.pathname === '/login' || location.pathname === '/register';
  const showStudentChrome = isAuthenticated && !isAdminPath && !isAuthPath;
  const isSimulator =
    location.pathname.includes('/circuit-builder') || location.pathname.includes('/simulator');

  return (
    <div
      className={`flex flex-col min-h-screen overflow-x-hidden ${
        isAdminPath && !isAuthPath
          ? 'bg-slate-50 text-slate-900'
          : 'bg-electric-dark text-white'
      }`}
    >
      {showStudentChrome && <Navbar />}
      <main className="flex-1 flex flex-col">
        <AnimatedRoutes />
      </main>
      {showStudentChrome && !isSimulator && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <AppLayout />
      </ProjectProvider>
    </AuthProvider>
  );
}

