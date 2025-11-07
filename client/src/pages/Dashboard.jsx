import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileText, Plus, TrendingUp, Eye, LogOut } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-primary-600 p-2 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Blogspeed</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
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
  );
};

export default Dashboard;
