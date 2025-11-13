import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/apiClient';

const Companies = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [crawlLoading, setCrawlLoading] = useState({});

  useEffect(() => {
    fetchCompanies({ page: currentPage });
  }, [currentPage]);

  const fetchCompanies = async ({ page = currentPage, searchTerm = search } = {}) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await apiClient.get('/admin/companies', {
        params: {
          page,
          limit: 10,
          search: searchTerm,
        },
      });

      console.log('Companies API response:', response.data); // Debug log
      console.log('First company onboarding data:', response.data.data[0]?.onboarding); // Debug onboarding
      setCompanies(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Fetch companies error:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchCompanies({ page: 1, searchTerm: search });
  };

  const handleCrawlWebsite = async (companyId, websiteUrl) => {
    if (!websiteUrl) {
      alert('No website URL found for this company');
      return;
    }

    try {
      setCrawlLoading(prev => ({ ...prev, [companyId]: true }));
      
      const response = await apiClient.post('/crawler/crawl', {
        url: websiteUrl
      });

      if (response.data.success) {
        alert(`Crawling started for ${websiteUrl}. Processing in background.`);
        // Refresh companies to update crawl stats
        fetchCompanies();
      }
    } catch (error) {
      console.error('Crawl error:', error);
      alert(`Failed to start crawling: ${error.response?.data?.message || error.message}`);
    } finally {
      setCrawlLoading(prev => ({ ...prev, [companyId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Companies</h1>
              <p className="mt-1 text-sm text-gray-600">Manage all registered companies</p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Search
            </button>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCurrentPage(1);
                  fetchCompanies({ page: 1, searchTerm: '' });
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {/* Companies List */}
        <div className="space-y-6">
          {companies.map((company) => (
            <div key={company.user.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl">
                      {company.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{company.user.name}</h3>
                      <p className="text-sm text-gray-600">{company.user.email}</p>
                    </div>
                    {company.user.role === 'admin' && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full">
                        ADMIN
                      </span>
                    )}
                  </div>

                  {company.onboarding ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Company Name</label>
                        <p className="text-gray-900">{company.onboarding.companyName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Industry</label>
                        <p className="text-gray-900">{company.onboarding.industry}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Website</label>
                        <a
                          href={company.onboarding.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {company.onboarding.websiteUrl}
                        </a>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Target Audience</label>
                        <p className="text-gray-900">{company.onboarding.targetAudience}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-yellow-800 text-sm">⚠️ Onboarding not completed</p>
                    </div>
                  )}

                  {/* Crawl Statistics */}
                  <div className="mt-6 grid grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900">{company.crawlStats.total}</div>
                      <div className="text-xs text-gray-600 mt-1">Total Crawls</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{company.crawlStats.completed}</div>
                      <div className="text-xs text-gray-600 mt-1">Completed</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{company.crawlStats.processing}</div>
                      <div className="text-xs text-gray-600 mt-1">Processing</div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">{company.crawlStats.failed}</div>
                      <div className="text-xs text-gray-600 mt-1">Failed</div>
                    </div>
                  </div>

                  {/* Crawl Actions */}
                  {company.onboarding && (
                    <div className="mt-6 flex gap-3">
                      <button
                        onClick={() => handleCrawlWebsite(company.user.id, company.onboarding.websiteUrl)}
                        disabled={crawlLoading[company.user.id] || !company.onboarding.websiteUrl}
                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                          !company.onboarding.websiteUrl 
                            ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
                            : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed'
                        }`}
                      >
                        {crawlLoading[company.user.id] ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Crawling...
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            {company.onboarding.websiteUrl ? 'Crawl Website' : 'No Website URL'}
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => navigate(`/companies/${company.user.id}`)}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View Details
                      </button>
                    </div>
                  )}

                  <div className="mt-4 text-xs text-gray-500">
                    Joined: {new Date(company.user.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 bg-white border border-gray-300 rounded-lg">
              Page {currentPage} of {pagination.pages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={currentPage === pagination.pages}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}

        {companies.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">No companies found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Companies;
