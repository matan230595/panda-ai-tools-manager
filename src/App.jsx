import './App.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import CalendarPage from '@/pages/CalendarPage';
import SharedTools from '@/pages/SharedTools';
import ToolMastery from '@/pages/ToolMastery';
import WeeklyReport from '@/components/tools/WeeklyReport';
import RequireAuthentication from '@/components/RequireAuthentication';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;
const PRIVATE_PAGE_NAMES = new Set(['Dashboard']);

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              {PRIVATE_PAGE_NAMES.has(path) ? <RequireAuthentication><Page /></RequireAuthentication> : <Page />}
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/calendar" element={<LayoutWrapper currentPageName="calendar"><RequireAuthentication><CalendarPage /></RequireAuthentication></LayoutWrapper>} />
      <Route path="/shared/:token" element={<LayoutWrapper currentPageName="shared"><SharedTools /></LayoutWrapper>} />
      <Route path="/tool-mastery/:toolId" element={<LayoutWrapper currentPageName="tool-mastery"><RequireAuthentication><ToolMastery /></RequireAuthentication></LayoutWrapper>} />
      <Route path="/weekly-report" element={<LayoutWrapper currentPageName="weekly-report"><RequireAuthentication><WeeklyReport /></RequireAuthentication></LayoutWrapper>} />
      {/* Catalog aliases: /SharedTools and /shared (without token) point to the main tools catalog on Home */}
      <Route path="/SharedTools" element={<Navigate to="/" replace />} />
      <Route path="/shared" element={<Navigate to="/" replace />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <VisualEditAgent />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App