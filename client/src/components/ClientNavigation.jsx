import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Zap, 
  BarChart3, 
  Users, 
  LogOut, 
  Menu, 
  X,
  ChevronDown,
  Brain,
  Search,
  Layers,
  Target
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ClientNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAIMenuOpen, setIsAIMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navigationItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Blogs',
      href: '/blogs',
      icon: FileText,
    },
    {
      name: 'Content Opportunities',
      href: '/content-opportunities',
      icon: Zap,
    },
    {
      name: 'Keyword Insights',
      href: '/keyword-insights',
      icon: BarChart3,
    },
    {
      name: 'Competitor Analysis',
      href: '/competitor-analysis',
      icon: Users,
    },
  ];

  const aiServicesItems = [
    {
      name: 'SERP Analysis',
      href: '/serp-analysis',
      icon: Search,
      description: 'Analyze search results and competitors'
    },
    {
      name: 'Keyword Clusters',
      href: '/keyword-clusters',
      icon: Layers,
      description: 'Semantic keyword grouping'
    },
    {
      name: 'Topic Gaps',
      href: '/topic-gaps',
      icon: Target,
      description: 'Identify content opportunities'
    },
    {
      name: 'Topic Generator',
      href: '/topic-generator',
      icon: Brain,
      description: 'Generate topic ideas'
    },
  ];

  const isActive = (href) => location.pathname === href;
  const isAIServiceActive = () => aiServicesItems.some(item => isActive(item.href));

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="bg-white p-2 rounded-lg shadow-md border"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-4 border-b">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">BlogSpeed</h1>
              <p className="text-xs text-gray-500">Client Portal</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {/* Main Navigation */}
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`
                    flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isActive(item.href)
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}

            {/* AI Services Section */}
            <div className="pt-4">
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                AI Services
              </div>
              
              {/* AI Services Dropdown */}
              <div className="space-y-1">
                <button
                  onClick={() => setIsAIMenuOpen(!isAIMenuOpen)}
                  className={`
                    w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isAIServiceActive()
                      ? 'bg-purple-50 text-purple-700'
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Brain className="w-5 h-5" />
                    AI Services
                  </div>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isAIMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* AI Services Submenu */}
                <div className={`
                  space-y-1 ml-4 overflow-hidden transition-all duration-200
                  ${isAIMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}
                `}>
                  {aiServicesItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`
                          flex items-start gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                          ${isActive(item.href)
                            ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-500'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }
                        `}
                      >
                        <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-xs text-gray-500">{item.description}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </nav>

          {/* User Info & Logout */}
          <div className="border-t px-4 py-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {user?.name?.charAt(0) || 'C'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.name || 'Client'}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email || 'client@blogspeed.dev'}
                </p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
};

export default ClientNavigation;
