/**
 * HydroElite Coaching - Main Application Router
 * Scalable routing separating public and admin routes
 * Tech Stack: React 19, React Router v7, Tailwind CSS v4
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';

// Layouts
import PublicLayout from './components/PublicLayout';

// Components
import ErrorBoundary from './components/ErrorBoundary';
import { PageSkeleton, CardGridSkeleton } from './components/Skeleton';

// Lazy load pages for code splitting and performance
const Home = lazy(() => import('./pages/Home'));
const PublicSessions = lazy(() => import('./pages/PublicSessions'));
const PublicShop = lazy(() => import('./pages/PublicShop'));
const PublicGalas = lazy(() => import('./pages/PublicGalas'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

/**
 * Admin Route Guard Component
 * The AdminDashboard handles its own login state internally
 */
const AdminRoute = ({ children }) => {
  // AdminDashboard has built-in authentication handling
  // It will show login form when not authenticated
  return children;
};

/**
 * Fallback loading component for suspense
 */
const RouteFallback = ({ type = 'page' }) => (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
    {type === 'grid' ? <CardGridSkeleton /> : <PageSkeleton />}
  </div>
);

/**
 * Main Application Component
 * Implements environment-driven, stateless architecture for 100% deployment stability
 */
function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* ============================================
              PUBLIC ROUTES - Wrapped in PublicLayout
              ============================================ */}
          <Route element={<PublicLayout />}>
            <Route 
              path="/" 
              element={
                <Suspense fallback={<RouteFallback type="page" />}>
                  <Home />
                </Suspense>
              } 
            />
            <Route 
              path="/sessions" 
              element={
                <Suspense fallback={<RouteFallback type="grid" />}>
                  <PublicSessions />
                </Suspense>
              } 
            />
            <Route 
              path="/shop" 
              element={
                <Suspense fallback={<RouteFallback type="grid" />}>
                  <PublicShop />
                </Suspense>
              } 
            />
            <Route 
              path="/galas" 
              element={
                <Suspense fallback={<RouteFallback type="grid" />}>
                  <PublicGalas />
                </Suspense>
              } 
            />
          </Route>

          {/* ============================================
              ADMIN ROUTES - Protected, No Public Layout
              ============================================ */}
          <Route 
            path="/admin/*" 
            element={
              <Suspense fallback={<RouteFallback type="page" />}>
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              </Suspense>
            } 
          />

          {/* ============================================
              FALLBACK ROUTE - 404 Redirect to Home
              ============================================ */}
          <Route 
            path="*" 
            element={<Navigate to="/" replace />} 
          />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
