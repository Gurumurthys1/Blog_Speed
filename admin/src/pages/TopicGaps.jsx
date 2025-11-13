import { useState, useEffect } from 'react';
import { Target, TrendingUp, AlertCircle, CheckCircle, Clock, Lightbulb, Filter, Play } from 'lucide-react';
import { apiClient } from '../services/apiClient';

const TopicGaps = () => {
  const [loading, setLoading] = useState(false);
  const [gaps, setGaps] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [showAnalyzeForm, setShowAnalyzeForm] = useState(false);
  const [filters, setFilters] = useState({
    gapType: '',
    priority: '',
    status: ''
  });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  
  const [analyzeForm, setAnalyzeForm] = useState({
    userId: '',
    industry: '',
    competitorDomains: '',
    options: {
      minOpportunityScore: 30,
      maxGaps: 50
    }
  });

  useEffect(() => {
    fetchUsers();
    fetchGaps();
  }, [selectedUser, filters]);

  const fetchUsers = async () => {
    try {
      const response = await apiClient.get('/admin/companies?limit=100');
      setUsers(response.data.data.map(company => ({
        id: company.user.id,
        name: company.user.name,
        email: company.user.email,
        company: company.onboarding?.companyName || 'No Company',
        industry: company.onboarding?.industry || 'General'
      })));
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchGaps = async (page = 1) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });
      
      if (selectedUser) params.append('userId', selectedUser);
      if (filters.gapType) params.append('gapType', filters.gapType);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.status) params.append('status', filters.status);

      const response = await apiClient.get(`/admin/topics/gaps?${params}`);
      setGaps(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to fetch gaps:', error);
    }
  };

  const handleAnalyzeGaps = async (e) => {
    e.preventDefault();
    if (!analyzeForm.userId) return;

    setLoading(true);
    try {
      const competitorDomains = analyzeForm.competitorDomains
        .split('\n')
        .map(domain => domain.trim())
        .filter(domain => domain);

      await apiClient.post('/admin/topics/analyze-gaps', {
        userId: analyzeForm.userId,
        industry: analyzeForm.industry,
        competitorDomains,
        options: analyzeForm.options
      });

      setShowAnalyzeForm(false);
      setAnalyzeForm({
        userId: '',
        industry: '',
        competitorDomains: '',
        options: {
          minOpportunityScore: 30,
          maxGaps: 50
        }
      });
      fetchGaps();
    } catch (error) {
      console.error('Failed to analyze gaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateGapStatus = async (gapId, newStatus) => {
    try {
      await apiClient.put(`/admin/topics/gaps/${gapId}/status`, {
        status: newStatus,
        userId: selectedUser || gaps.find(g => g._id === gapId)?.userId
      });
      fetchGaps();
    } catch (error) {
      console.error('Failed to update gap status:', error);
    }
  };

  const getGapTypeColor = (type) => {
    switch (type) {
      case 'keyword': return 'bg-blue-100 text-blue-800';
      case 'content': return 'bg-green-100 text-green-800';
      case 'competitor': return 'bg-purple-100 text-purple-800';
      case 'seasonal': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'identified': return 'bg-blue-100 text-blue-800';
      case 'analyzed': return 'bg-purple-100 text-purple-800';
      case 'planned': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-orange-100 text-orange-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOpportunityScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-orange-600 p-2 rounded-lg">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Topic Gap Analysis</h1>
                <p className="text-gray-600">Identify content opportunities and market gaps</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowAnalyzeForm(true)}
              className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Analyze Gaps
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
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Users</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.company})
                </option>
              ))}
            </select>

            <select
              value={filters.gapType}
              onChange={(e) => setFilters({ ...filters, gapType: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Gap Types</option>
              <option value="keyword">Keyword Gaps</option>
              <option value="content">Content Gaps</option>
              <option value="competitor">Competitor Gaps</option>
              <option value="seasonal">Seasonal Gaps</option>
            </select>

            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Statuses</option>
              <option value="identified">Identified</option>
              <option value="analyzed">Analyzed</option>
              <option value="planned">Planned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <button
              onClick={() => setFilters({ gapType: '', priority: '', status: '' })}
              className="px-3 py-2 text-gray-600 hover:text-gray-800"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Gaps List */}
        <div className="space-y-6">
          {gaps.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
              <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No topic gaps found. Run an analysis to identify opportunities.</p>
            </div>
          ) : (
            gaps.map((gap) => (
              <div key={gap._id} className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(gap.priority)} hover:shadow-md transition`}>
                <div className="p-6">
                  {/* Gap Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{gap.topic}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getGapTypeColor(gap.gapType)}`}>
                          {gap.gapType}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(gap.priority)}`}>
                          {gap.priority}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-3">{gap.description}</p>
                      
                      {/* Keywords */}
                      {gap.keywords && gap.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {gap.keywords.slice(0, 5).map((keyword, index) => (
                            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                              {keyword}
                            </span>
                          ))}
                          {gap.keywords.length > 5 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded">
                              +{gap.keywords.length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getOpportunityScoreColor(gap.opportunityScore)}`}>
                          {gap.opportunityScore}
                        </div>
                        <div className="text-xs text-gray-500">Opportunity Score</div>
                      </div>
                      
                      <select
                        value={gap.status}
                        onChange={(e) => updateGapStatus(gap._id, e.target.value)}
                        className={`px-2 py-1 text-xs rounded-full border-0 ${getStatusColor(gap.status)}`}
                      >
                        <option value="identified">Identified</option>
                        <option value="analyzed">Analyzed</option>
                        <option value="planned">Planned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  </div>

                  {/* Content Suggestions */}
                  {gap.contentSuggestions && gap.contentSuggestions.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                        <Lightbulb className="w-4 h-4" />
                        Content Suggestions
                      </h4>
                      <div className="space-y-2">
                        {gap.contentSuggestions.slice(0, 2).map((suggestion, index) => (
                          <div key={index} className="p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <h5 className="font-medium text-blue-900">{suggestion.title}</h5>
                              <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                                {suggestion.contentType}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-blue-700">
                              <span>~{suggestion.estimatedLength} words</span>
                              <span className="capitalize">{suggestion.difficulty} difficulty</span>
                              {suggestion.targetKeywords && (
                                <span>{suggestion.targetKeywords.slice(0, 2).join(', ')}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Competitor Analysis */}
                  {gap.competitorAnalysis && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Competitor Analysis</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-3 bg-gray-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-gray-900">
                            {gap.competitorAnalysis.competitorsRanking?.length || 0}
                          </div>
                          <div className="text-xs text-gray-600">Competitors</div>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-gray-900">
                            {gap.competitorAnalysis.averageCompetitorScore || 0}
                          </div>
                          <div className="text-xs text-gray-600">Avg Score</div>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-gray-900">
                            {gap.competitorAnalysis.marketSaturation || 0}%
                          </div>
                          <div className="text-xs text-gray-600">Market Saturation</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* User Relevance */}
                  {gap.userRelevance && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-700">Industry Match</div>
                        <div className="text-lg font-bold text-blue-600">
                          {gap.userRelevance.industryMatch}%
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-700">Business Alignment</div>
                        <div className="text-lg font-bold text-green-600">
                          {gap.userRelevance.businessGoalAlignment}%
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-700">Resource Requirement</div>
                        <div className={`text-sm font-medium capitalize ${
                          gap.userRelevance.resourceRequirement === 'low' ? 'text-green-600' :
                          gap.userRelevance.resourceRequirement === 'medium' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {gap.userRelevance.resourceRequirement}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-6 py-3 bg-gray-50 border-t flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Created {new Date(gap.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <button className="text-xs text-orange-600 hover:text-orange-800">
                      View Full Analysis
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
                onClick={() => fetchGaps(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-3 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-3 py-2 text-gray-600">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => fetchGaps(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="px-3 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Analyze Gaps Modal */}
      {showAnalyzeForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">Analyze Topic Gaps</h3>
              <button
                onClick={() => setShowAnalyzeForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleAnalyzeGaps} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User/Company
                </label>
                <select
                  value={analyzeForm.userId}
                  onChange={(e) => {
                    const selectedUser = users.find(u => u.id === e.target.value);
                    setAnalyzeForm({ 
                      ...analyzeForm, 
                      userId: e.target.value,
                      industry: selectedUser?.industry || ''
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                >
                  <option value="">Select User</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.company}) - {user.industry}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry
                </label>
                <input
                  type="text"
                  value={analyzeForm.industry}
                  onChange={(e) => setAnalyzeForm({ ...analyzeForm, industry: e.target.value })}
                  placeholder="e.g., marketing, technology, healthcare"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Competitor Domains (Optional)
                </label>
                <textarea
                  value={analyzeForm.competitorDomains}
                  onChange={(e) => setAnalyzeForm({ ...analyzeForm, competitorDomains: e.target.value })}
                  placeholder="Enter competitor domains (one per line)&#10;Example:&#10;hubspot.com&#10;moz.com&#10;semrush.com"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Opportunity Score
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={analyzeForm.options.minOpportunityScore}
                    onChange={(e) => setAnalyzeForm({
                      ...analyzeForm,
                      options: { ...analyzeForm.options, minOpportunityScore: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Gaps to Find
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={analyzeForm.options.maxGaps}
                    onChange={(e) => setAnalyzeForm({
                      ...analyzeForm,
                      options: { ...analyzeForm.options, maxGaps: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAnalyzeForm(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Target className="w-4 h-4" />
                      Analyze Gaps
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

export default TopicGaps;
