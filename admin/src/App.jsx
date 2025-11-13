import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Companies from './pages/Companies';
import CompanyDetails from './pages/CompanyDetails';
import CrawledData from './pages/CrawledData';
import SerpAnalysis from './pages/SerpAnalysis';
import KeywordClusters from './pages/KeywordClusters';
import TopicGaps from './pages/TopicGaps';
import AIAnalytics from './pages/AIAnalytics';

const AdminProtectedRoute = ({ children }) => {
  const { admin, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/login" />;
  }

  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <AdminProtectedRoute>
              <Dashboard />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/companies"
          element={
            <AdminProtectedRoute>
              <Companies />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/companies/:userId"
          element={
            <AdminProtectedRoute>
              <CompanyDetails />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/crawled-data"
          element={
            <AdminProtectedRoute>
              <CrawledData />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/serp-analysis"
          element={
            <AdminProtectedRoute>
              <SerpAnalysis />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/keyword-clusters"
          element={
            <AdminProtectedRoute>
              <KeywordClusters />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/topic-gaps"
          element={
            <AdminProtectedRoute>
              <TopicGaps />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/ai-analytics"
          element={
            <AdminProtectedRoute>
              <AIAnalytics />
            </AdminProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </AdminAuthProvider>
  );
}

export default App;
