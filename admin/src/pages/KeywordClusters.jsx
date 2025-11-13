import { useState, useEffect } from 'react';
import { Layers, Plus, Search, TrendingUp, Target, Brain, Filter, Download } from 'lucide-react';
import { apiClient } from '../services/apiClient';

const KeywordClusters = () => {
  const [loading, setLoading] = useState(false);
  const [clusters, setClusters] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filters, setFilters] = useState({
    searchIntent: '',
    topicCategory: ''
  });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  
  const [createForm, setCreateForm] = useState({
    userId: '',
    keywords: '',
    options: {
      similarityThreshold: 0.7,
      minKeywordsPerCluster: 2,
      maxClustersPerGroup: 5
    }
  });

  useEffect(() => {
    fetchUsers();
    fetchClusters();
  }, [selectedUser, filters]);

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

  const fetchClusters = async (page = 1) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });
      
      if (selectedUser) params.append('userId', selectedUser);
      if (filters.searchIntent) params.append('searchIntent', filters.searchIntent);
      if (filters.topicCategory) params.append('topicCategory', filters.topicCategory);

      const response = await apiClient.get(`/admin/keywords/clusters?${params}`);
      setClusters(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to fetch clusters:', error);
    }
  };

  const handleCreateCluster = async (e) => {
    e.preventDefault();
    if (!createForm.userId || !createForm.keywords) return;

    setLoading(true);
    try {
      // Parse keywords from textarea
      const keywordList = createForm.keywords
        .split('\n')
        .map(line => line.trim())
        .filter(line => line)
        .map(keyword => {
          // Support format: "keyword, volume, difficulty" or just "keyword"
          const parts = keyword.split(',').map(p => p.trim());
          return {
            keyword: parts[0],
            searchVolume: parts[1] ? parseInt(parts[1]) : 0,
            difficulty: parts[2] ? parseInt(parts[2]) : 0
          };
        });

      await apiClient.post('/admin/keywords/cluster', {
        keywords: keywordList,
        userId: createForm.userId,
        options: createForm.options
      });

      setShowCreateForm(false);
      setCreateForm({
        userId: '',
        keywords: '',
        options: {
          similarityThreshold: 0.7,
          minKeywordsPerCluster: 2,
          maxClustersPerGroup: 5
        }
      });
      fetchClusters();
    } catch (error) {
      console.error('Failed to create clusters:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIntentColor = (intent) => {
    switch (intent) {
      case 'informational': return 'bg-blue-100 text-blue-800';
      case 'transactional': return 'bg-green-100 text-green-800';
      case 'commercial': return 'bg-purple-100 text-purple-800';
      case 'navigational': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 p-2 rounded-lg">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Keyword Clusters</h1>
                <p className="text-gray-600">Semantic keyword grouping and analysis</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Clusters
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filters:</span>
            </div>
            
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Users</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.company})
                </option>
              ))}
            </select>

            <select
              value={filters.searchIntent}
              onChange={(e) => setFilters({ ...filters, searchIntent: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Intents</option>
              <option value="informational">Informational</option>
              <option value="transactional">Transactional</option>
              <option value="commercial">Commercial</option>
              <option value="navigational">Navigational</option>
            </select>

            <input
              type="text"
              placeholder="Topic Category"
              value={filters.topicCategory}
              onChange={(e) => setFilters({ ...filters, topicCategory: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />

            <button
              onClick={() => setFilters({ searchIntent: '', topicCategory: '' })}
              className="px-3 py-2 text-gray-600 hover:text-gray-800"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Clusters Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {clusters.length === 0 ? (
            <div className="col-span-full bg-white rounded-lg shadow-sm border p-8 text-center">
              <Layers className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No keyword clusters found. Create your first cluster to get started.</p>
            </div>
          ) : (
            clusters.map((cluster) => (
              <div key={cluster._id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition">
                <div className="p-6">
                  {/* Cluster Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{cluster.clusterName}</h3>
                      <p className="text-sm text-gray-600">Primary: {cluster.primaryKeyword}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getIntentColor(cluster.searchIntent)}`}>
                        {cluster.searchIntent}
                      </span>
                    </div>
                  </div>

                  {/* Cluster Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-gray-900">{cluster.keywords?.length || 0}</div>
                      <div className="text-xs text-gray-600">Keywords</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-purple-600">
                        {cluster.competitorAnalysis?.marketOpportunity || 0}
                      </div>
                      <div className="text-xs text-gray-600">Opportunity</div>
                    </div>
                  </div>

                  {/* Keywords List */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Keywords</h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {cluster.keywords?.slice(0, 5).map((keyword, index) => (
                        <div key={index} className="flex justify-between items-center text-sm">
                          <span className="text-gray-900">{keyword.keyword}</span>
                          <div className="flex gap-2 text-xs text-gray-500">
                            {keyword.searchVolume > 0 && (
                              <span>{keyword.searchVolume.toLocaleString()}</span>
                            )}
                            {keyword.difficulty > 0 && (
                              <span>D:{keyword.difficulty}</span>
                            )}
                          </div>
                        </div>
                      ))}
                      {cluster.keywords?.length > 5 && (
                        <div className="text-xs text-gray-500 text-center">
                          +{cluster.keywords.length - 5} more keywords
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content Gaps */}
                  {cluster.contentGaps && cluster.contentGaps.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Content Gaps</h4>
                      <div className="space-y-1">
                        {cluster.contentGaps.slice(0, 2).map((gap, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="text-gray-900">{gap.gap}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(gap.priority)}`}>
                              {gap.priority}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Topic Category */}
                  {cluster.topicCategory && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium text-gray-900">{cluster.topicCategory}</span>
                    </div>
                  )}

                  {/* Competitor Analysis */}
                  {cluster.competitorAnalysis && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Avg Difficulty:</span>
                          <span className="ml-2 font-medium">{cluster.competitorAnalysis.averageDifficulty || 0}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Competitors:</span>
                          <span className="ml-2 font-medium">{cluster.competitorAnalysis.topCompetitors?.length || 0}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-6 py-3 bg-gray-50 border-t flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    {new Date(cluster.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <button className="text-xs text-purple-600 hover:text-purple-800">
                      View Details
                    </button>
                    <button className="text-xs text-gray-600 hover:text-gray-800">
                      Export
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="mt-8 flex justify-center">
            <div className="flex gap-2">
              <button
                onClick={() => fetchClusters(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-3 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-3 py-2 text-gray-600">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => fetchClusters(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="px-3 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Cluster Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">Create Keyword Clusters</h3>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateCluster} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User/Company
                </label>
                <select
                  value={createForm.userId}
                  onChange={(e) => setCreateForm({ ...createForm, userId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
                  Keywords
                </label>
                <textarea
                  value={createForm.keywords}
                  onChange={(e) => setCreateForm({ ...createForm, keywords: e.target.value })}
                  placeholder="Enter keywords (one per line)&#10;Format: keyword, search_volume, difficulty&#10;Example:&#10;digital marketing, 12000, 65&#10;online marketing, 8000, 60&#10;content marketing"
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  One keyword per line. Optional: keyword, search_volume, difficulty
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Similarity Threshold
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={createForm.options.similarityThreshold}
                    onChange={(e) => setCreateForm({
                      ...createForm,
                      options: { ...createForm.options, similarityThreshold: parseFloat(e.target.value) }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Keywords/Cluster
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={createForm.options.minKeywordsPerCluster}
                    onChange={(e) => setCreateForm({
                      ...createForm,
                      options: { ...createForm.options, minKeywordsPerCluster: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Clusters
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={createForm.options.maxClustersPerGroup}
                    onChange={(e) => setCreateForm({
                      ...createForm,
                      options: { ...createForm.options, maxClustersPerGroup: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Brain className="w-4 h-4" />
                      Create Clusters
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default KeywordClusters;
