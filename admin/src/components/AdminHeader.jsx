import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { LogOut, Home, Building, Database } from 'lucide-react';

const AdminHeader = () => {
  const navigate = useNavigate();
  const { logout, admin } = useAdminAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">BlogSpeed Admin</h1>
            </div>
            
            <div className="hidden md:flex space-x-6">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md"
              >
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </button>
              
              <button
                onClick={() => navigate('/companies')}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md"
              >
                <Building className="w-4 h-4 mr-2" />
                Companies
              </button>
              
              <button
                onClick={() => navigate('/crawled-data')}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md"
              >
                <Database className="w-4 h-4 mr-2" />
                Crawled Data
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              Welcome, {admin?.name || 'Admin'}
            </span>
            
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </div>
        
        {/* Mobile menu */}
        <div className="md:hidden border-t border-gray-200 py-3">
          <div className="flex flex-col space-y-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md"
            >
              <Home className="w-4 h-4 mr-2" />
              Dashboard
            </button>
            
            <button
              onClick={() => navigate('/companies')}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md"
            >
              <Building className="w-4 h-4 mr-2" />
              Companies
            </button>
            
            <button
              onClick={() => navigate('/crawled-data')}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md"
            >
              <Database className="w-4 h-4 mr-2" />
              Crawled Data
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminHeader;