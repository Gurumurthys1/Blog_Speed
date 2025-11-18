import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Blogs from './pages/Blogs';
import ContentOpportunities from './pages/ContentOpportunities';
import KeywordInsights from './pages/KeywordInsights';
import CompetitorAnalysis from './pages/CompetitorAnalysis';
import TopicGenerator from './pages/TopicGenerator';
import SerpAnalysis from './pages/SerpAnalysis';
import KeywordClusters from './pages/KeywordClusters';
import TopicGaps from './pages/TopicGaps';
import AIAnalytics from './pages/AIAnalytics';

// Workflow Pages
import WorkflowPage from './pages/WorkflowPage';
import SerpAnalysisPage from './pages/SerpAnalysisPage';
import KeywordClusteringPage from './pages/KeywordClusteringPage';
import TopicGapPage from './pages/TopicGapPage';
import GenerateContentPage from './pages/GenerateContentPage';
import MonitorPage from './pages/MonitorPage';
import ApiTestPage from './pages/ApiTestPage';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};

// Onboarding Route Component
const OnboardingRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!user.isOnboarded) {
    return <Navigate to="/onboarding" />;
  }

  return children;
};

// Smart Home Route - redirects based on user state
const HomeRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!user.isOnboarded) {
    return <Navigate to="/onboarding" />;
  }

  return <Navigate to="/dashboard" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <OnboardingRoute>
                  <Dashboard />
                </OnboardingRoute>
              }
            />
            <Route
              path="/blogs"
              element={
                <OnboardingRoute>
                  <Blogs />
                </OnboardingRoute>
              }
            />
            <Route
              path="/content-opportunities"
              element={
                <OnboardingRoute>
                  <ContentOpportunities />
                </OnboardingRoute>
              }
            />
            <Route
              path="/keyword-insights"
              element={
                <OnboardingRoute>
                  <KeywordInsights />
                </OnboardingRoute>
              }
            />
            <Route
              path="/competitor-analysis"
              element={
                <OnboardingRoute>
                  <CompetitorAnalysis />
                </OnboardingRoute>
              }
            />
            <Route
              path="/topic-generator"
              element={
                <OnboardingRoute>
                  <TopicGenerator />
                </OnboardingRoute>
              }
            />
            <Route
              path="/serp-analysis"
              element={
                <OnboardingRoute>
                  <SerpAnalysis />
                </OnboardingRoute>
              }
            />
            <Route
              path="/keyword-clusters"
              element={
                <OnboardingRoute>
                  <KeywordClusters />
                </OnboardingRoute>
              }
            />
            <Route
              path="/topic-gaps"
              element={
                <OnboardingRoute>
                  <TopicGaps />
                </OnboardingRoute>
              }
            />
            <Route
              path="/ai-analytics"
              element={
                <OnboardingRoute>
                  <AIAnalytics />
                </OnboardingRoute>
              }
            />
            <Route
              path="/workflow"
              element={
                <OnboardingRoute>
                  <WorkflowPage />
                </OnboardingRoute>
              }
            />
            <Route
              path="/workflow/serp-analysis"
              element={
                <OnboardingRoute>
                  <SerpAnalysisPage />
                </OnboardingRoute>
              }
            />
            <Route
              path="/workflow/keyword-clustering"
              element={
                <OnboardingRoute>
                  <KeywordClusteringPage />
                </OnboardingRoute>
              }
            />
            <Route
              path="/workflow/topic-gaps"
              element={
                <OnboardingRoute>
                  <TopicGapPage />
                </OnboardingRoute>
              }
            />
            <Route
              path="/workflow/generate-content"
              element={
                <OnboardingRoute>
                  <GenerateContentPage />
                </OnboardingRoute>
              }
            />
            <Route
              path="/workflow/monitor"
              element={
                <OnboardingRoute>
                  <MonitorPage />
                </OnboardingRoute>
              }
            />
            <Route
              path="/api-test"
              element={
                <ProtectedRoute>
                  <ApiTestPage />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<HomeRoute />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
