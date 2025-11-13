import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '../services/apiClient';

const CrawledData = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [crawledData, setCrawledData] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    status: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [companyFilter, setCompanyFilter] = useState(null);
  const [companyName, setCompanyName] = useState('');
  const [loadingCompanyName, setLoadingCompanyName] = useState(false);

  useEffect(() => {
    // Check if there's a userId parameter to filter by company
    const userId = searchParams.get('userId');
    if (userId) {
      setCompanyFilter(userId);
      fetchCompanyName(userId);
    } else {
      setCompanyFilter(null);
      setCompanyName('');
    }
    fetchCrawledData({ page: currentPage, status: filters.status, search: filters.search, userId });
  }, [currentPage, filters.status, searchParams]);

  const fetchCompanyName = async (userId) => {
    try {
      setLoadingCompanyName(true);
      const response = await apiClient.get(`/admin/companies/${userId}`);
      if (response.data.success && response.data.data.onboarding) {
        setCompanyName(response.data.data.onboarding.companyName || response.data.data.user.name);
      } else {
        setCompanyName(response.data.data.user.name);
      }
    } catch (error) {
      console.error('Failed to fetch company name:', error);
      setCompanyName('Unknown Company');
    } finally {
      setLoadingCompanyName(false);
    }
  };

  const fetchCrawledData = async ({
    page = currentPage,
    status = filters.status,
    search = filters.search,
    userId = null,
  } = {}) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await apiClient.get('/admin/crawled-data', {
        params: {
          page,
          limit: 20,
          ...(status && { status }),
          ...(search && { search }),
          ...(userId && { userId }),
        },
      });

      setCrawledData(response.data.data);
      setPagination(response.data.pagination);
      console.log('Crawled data response:', response.data); // Debug log
    } catch (error) {
      console.error('Fetch crawled data error:', error);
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
    fetchCrawledData({ page: 1, status: filters.status, search: filters.search });
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this crawled data?')) {
      return;
    }

    try {
      await apiClient.delete(`/admin/crawled-data/${id}`);

      alert('Crawled data deleted successfully');
      fetchCrawledData();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete crawled data');
    }
  };

  const handleViewDetails = async (item) => {
    try {
      const response = await apiClient.get(`/admin/crawled-data/${item._id}`);
      setSelectedItem(response.data.data);
      setShowDetails(true);
    } catch (error) {
      console.error('Fetch details error:', error);
      alert('Failed to fetch crawled data details');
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
              <h1 className="text-3xl font-bold text-gray-900">
                Crawled Data
                {companyFilter && (
                  <span className="text-lg font-normal text-blue-600 ml-2">
                    - {loadingCompanyName ? 'Loading...' : (companyName || 'Unknown Company')}
                  </span>
                )}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {companyFilter 
                  ? `View crawled data for ${loadingCompanyName ? 'selected company' : (companyName || 'selected company')}` 
                  : 'View and manage all crawled website data'
                }
              </p>
            </div>
            <div className="flex gap-3">
              {companyFilter && (
                <button
                  onClick={() => navigate('/crawled-data')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Clear Filter
                </button>
              )}
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900">{pagination.total || 0}</div>
            <div className="text-sm text-gray-600">Total Pages Crawled</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-green-600">
              {crawledData.filter(item => item.status === 'completed').length}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-yellow-600">
              {crawledData.filter(item => item.status === 'processing').length}
            </div>
            <div className="text-sm text-gray-600">Processing</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-red-600">
              {crawledData.filter(item => item.status === 'failed').length}
            </div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Search by title or URL..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={filters.status}
                onChange={(e) => {
                  setFilters({ ...filters, status: e.target.value });
                  setCurrentPage(1);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="completed">Completed</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Search
                </button>
                {(filters.search || filters.status) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({ search: '', status: '' });
                      setCurrentPage(1);
                      fetchCrawledData({ page: 1, status: '', search: '' });
                    }}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Crawled Data Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Page Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vector DB
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {crawledData.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {item.title}
                    </div>
                    <div className="text-sm text-gray-500 truncate max-w-xs">{item.url}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{item.crawledBy?.name}</div>
                    <div className="text-sm text-gray-500">{item.crawledBy?.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {item.vectorId ? (
                      <span className="text-green-600 text-sm">✓ Stored</span>
                    ) : (
                      <span className="text-gray-400 text-sm">✗ Not stored</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => handleViewDetails(item)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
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

        {crawledData.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">No crawled data found</p>
          </div>
        )}
      </div>

      {/* Detailed View Modal */}
      {showDetails && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-900">Crawled Data Details</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Title</label>
                    <p className="text-gray-900 font-medium">{selectedItem.title}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <div className="mt-1">
                      <StatusBadge status={selectedItem.status} />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-600">URL</label>
                    <a
                      href={selectedItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline block"
                    >
                      {selectedItem.url}
                    </a>
                  </div>
                  {selectedItem.description && (
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-gray-600">Description</label>
                      <p className="text-gray-900">{selectedItem.description}</p>
                    </div>
                  )}
                </div>

                {/* Entities */}
                {selectedItem.entities && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Extracted Entities</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(selectedItem.entities).map(([key, values]) => (
                        values && values.length > 0 && (
                          <div key={key}>
                            <label className="text-sm font-medium text-gray-600 capitalize">{key}</label>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {values.slice(0, 5).map((value, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                                >
                                  {value}
                                </span>
                              ))}
                              {values.length > 5 && (
                                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                  +{values.length - 5} more
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                )}

                {/* Services */}
                {selectedItem.services && selectedItem.services.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Detected Services</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.services.map((service, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Content Preview */}
                {selectedItem.content && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Content Preview</h3>
                    <div className="bg-gray-50 p-4 rounded-lg max-h-60 overflow-y-auto">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {selectedItem.content.substring(0, 1000)}
                        {selectedItem.content.length > 1000 && '...'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Metadata */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Metadata</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="font-medium text-gray-600">Crawled By</label>
                      <p className="text-gray-900">{selectedItem.crawledBy?.name} ({selectedItem.crawledBy?.email})</p>
                    </div>
                    <div>
                      <label className="font-medium text-gray-600">Vector ID</label>
                      <p className="text-gray-900">{selectedItem.vectorId || 'Not stored'}</p>
                    </div>
                    <div>
                      <label className="font-medium text-gray-600">Created At</label>
                      <p className="text-gray-900">{new Date(selectedItem.createdAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <label className="font-medium text-gray-600">Updated At</label>
                      <p className="text-gray-900">{new Date(selectedItem.updatedAt).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const statusStyles = {
    completed: 'bg-green-100 text-green-800',
    processing: 'bg-yellow-100 text-yellow-800',
    failed: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusStyles[status]}`}>
      {status}
    </span>
  );
};

export default CrawledData;
