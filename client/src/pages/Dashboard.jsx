import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { FileText, Plus, TrendingUp, Eye, Target, Layers, Search, Brain } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 md:ml-0">
        {/* Top Navigation */}
        <nav className="bg-white shadow-sm border-b sticky top-0 z-20">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="md:hidden text-gray-600 hover:text-gray-900"
                >
                  ☰
                </button>
                <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to your Dashboard!</h1>
          <p className="text-primary-100">Start creating AI-powered content for your blog</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Blogs</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Published</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <Eye className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Get Started</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/blogs')}
              className="flex items-center justify-between p-6 border-2 border-gray-200 hover:border-primary-500 hover:bg-primary-50 rounded-xl transition group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-primary-100 p-3 rounded-lg group-hover:bg-primary-200">
                  <Plus className="w-6 h-6 text-primary-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Create New Blog</h3>
                  <p className="text-sm text-gray-600">Generate AI-powered content</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('/blogs')}
              className="flex items-center justify-between p-6 border-2 border-gray-200 hover:border-primary-500 hover:bg-primary-50 rounded-xl transition group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-primary-100 p-3 rounded-lg group-hover:bg-primary-200">
                  <FileText className="w-6 h-6 text-primary-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">View All Blogs</h3>
                  <p className="text-sm text-gray-600">Manage your content</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* AI-Powered Features */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-600" />
            AI-Powered Content Intelligence
          </h2>
          
          {/* Featured: Complete Workflow */}
          <div className="mb-6 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-3 rounded-lg">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Complete Blog Speed Workflow</h3>
                  <p className="text-gray-600">End-to-end AI-powered content creation pipeline</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>🔍 SERP Analysis</span>
                    <span>📊 Keyword Clustering</span>
                    <span>🎯 Gap Detection</span>
                    <span>✨ Content Generation</span>
                    <span>📈 Monitor & Feedback</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => navigate('/workflow')}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 font-medium flex items-center gap-2"
              >
                Start Workflow
                <Brain className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Featured: Topic Generator */}
          <div className="mb-6 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-3 rounded-lg">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Quick Topic Generator</h3>
                  <p className="text-gray-600">Generate data-driven topics using AI analysis</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>✨ SERP Analysis</span>
                    <span>🎯 Gap Detection</span>
                    <span>📊 Opportunity Scoring</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => navigate('/topic-generator')}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-blue-700 font-medium flex items-center gap-2"
              >
                Generate Topics
                <Brain className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/content-opportunities')}
              className="flex items-center justify-between p-6 border-2 border-gray-200 hover:border-orange-500 hover:bg-orange-50 rounded-xl transition group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-orange-100 p-3 rounded-lg group-hover:bg-orange-200">
                  <Target className="w-6 h-6 text-orange-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Content Opportunities</h3>
                  <p className="text-sm text-gray-600">AI-discovered content gaps</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('/keyword-insights')}
              className="flex items-center justify-between p-6 border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 rounded-xl transition group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 p-3 rounded-lg group-hover:bg-purple-200">
                  <Layers className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Keyword Insights</h3>
                  <p className="text-sm text-gray-600">Semantic keyword clusters</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('/competitor-analysis')}
              className="flex items-center justify-between p-6 border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 rounded-xl transition group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-3 rounded-lg group-hover:bg-blue-200">
                  <Search className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Competitor Analysis</h3>
                  <p className="text-sm text-gray-600">SERP & competitor insights</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Coming Soon Features */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Coming Soon</h3>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-center gap-2">
              <span className="text-primary-600">✓</span> SEO keyword research and suggestions
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary-600">✓</span> Automated blog scheduling
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary-600">✓</span> Performance analytics and insights
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary-600">✓</span> Custom blog page builder
            </li>
          </ul>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
