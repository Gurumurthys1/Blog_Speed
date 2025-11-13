import { useState, useEffect } from 'react';
import { Search, TrendingUp, Globe, Clock, ExternalLink, BarChart3, Users, Target } from 'lucide-react';
import { apiClient } from '../services/apiClient';

const SerpAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [formData, setFormData] = useState({
    keyword: '',
    userId: '',
    location: 'United States',
    language: 'en'
  });
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchUsers();
    fetchResults();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await apiClient.get('/admin/companies?limit=100');
      setUsers(response.data.data.map(company => ({
        id: company.user.id,
        name: company.user.name,
        email: company.user.email,
        company: company.onboarding?.companyName || 'No Company'
      })));
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchResults = async (page = 1) => {
    try {
      const response = await apiClient.get(`/admin/serp/results?page=${page}&limit=10`);
      setResults(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to fetch SERP results:', error);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!formData.keyword || !formData.userId) return;

    setLoading(true);
    try {
      const response = await apiClient.post('/admin/serp/analyze', formData);
      
      // Refresh results after starting analysis
      setTimeout(() => {
        fetchResults();
      }, 2000);
      
      setFormData({ ...formData, keyword: '' });
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = async (resultId, userId) => {
    try {
      const response = await apiClient.get(`/admin/serp/results/${resultId}?userId=${userId}`);
      setSelectedResult(response.data.data);
    } catch (error) {
      console.error('Failed to fetch details:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">SERP Analysis</h1>
              <p className="text-gray-600">Analyze search engine results and competitor landscape</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Analysis Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Start New Analysis</h2>
              
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Keyword
                  </label>
                  <input
                    type="text"
                    value={formData.keyword}
                    onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
                    placeholder="Enter keyword to analyze"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    User/Company
                  </label>
                  <select
                    value={formData.userId}
                    onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select User</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.company})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="India">India</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      Start Analysis
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Results List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Analysis Results</h2>
              </div>
              
              <div className="divide-y">
                {results.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No SERP analyses yet. Start your first analysis above.</p>
                  </div>
                ) : (
                  results.map((result) => (
                    <div key={result._id} className="p-6 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-medium text-gray-900">{result.keyword}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(result.status)}`}>
                              {result.status}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Globe className="w-4 h-4" />
                              {result.location}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {new Date(result.createdAt).toLocaleDateString()}
                            </div>
                            {result.results && (
                              <div className="flex items-center gap-1">
                                <BarChart3 className="w-4 h-4" />
                                {result.results.length} results
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <button
                          onClick={() => viewDetails(result._id, result.userId)}
                          className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition flex items-center gap-2"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View Details
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="p-6 border-t flex justify-between items-center">
                  <p className="text-sm text-gray-600">
                    Showing page {pagination.page} of {pagination.pages} ({pagination.total} total)
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => fetchResults(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => fetchResults(pagination.page + 1)}
                      disabled={pagination.page === pagination.pages}
                      className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Results Modal */}
        {selectedResult && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">SERP Results: {selectedResult.keyword}</h3>
                <button
                  onClick={() => setSelectedResult(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="p-6">
                {/* Competitor Analysis */}
                {selectedResult.competitorAnalysis && (
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-900 mb-3">Competitor Analysis</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {selectedResult.competitorAnalysis.topDomains?.length || 0}
                        </div>
                        <div className="text-sm text-gray-600">Competing Domains</div>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">
                          {selectedResult.competitorAnalysis.averageContentLength || 0}
                        </div>
                        <div className="text-sm text-gray-600">Avg Content Length</div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">
                          {selectedResult.competitorAnalysis.commonKeywords?.length || 0}
                        </div>
                        <div className="text-sm text-gray-600">Common Keywords</div>
                      </div>
                    </div>
                    
                    {/* Top Domains */}
                    {selectedResult.competitorAnalysis.topDomains && (
                      <div className="mb-4">
                        <h5 className="font-medium mb-2">Top Competing Domains</h5>
                        <div className="space-y-2">
                          {selectedResult.competitorAnalysis.topDomains.slice(0, 5).map((domain, index) => (
                            <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                              <span className="font-medium">{domain.domain}</span>
                              <span className="text-sm text-gray-600">{domain.count} results</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Search Results */}
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-3">Search Results</h4>
                  <div className="space-y-3">
                    {selectedResult.results?.slice(0, 10).map((result, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h5 className="font-medium text-blue-600 hover:underline">
                              <a href={result.link} target="_blank" rel="noopener noreferrer">
                                {result.title}
                              </a>
                            </h5>
                            <p className="text-sm text-green-600">{result.displayedLink}</p>
                          </div>
                          <span className="text-sm font-medium text-gray-500">#{result.position}</span>
                        </div>
                        <p className="text-sm text-gray-600">{result.snippet}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Related Questions */}
                {selectedResult.relatedQuestions && selectedResult.relatedQuestions.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Related Questions</h4>
                    <div className="space-y-2">
                      {selectedResult.relatedQuestions.map((question, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <p className="font-medium text-gray-900">{question.question}</p>
                          {question.snippet && (
                            <p className="text-sm text-gray-600 mt-1">{question.snippet}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SerpAnalysis;
