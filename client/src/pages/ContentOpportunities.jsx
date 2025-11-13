import { useState, useEffect } from 'react';
import { Target, TrendingUp, Lightbulb, Clock, ArrowRight, Filter, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ContentOpportunities = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [filters, setFilters] = useState({
    priority: '',
    gapType: '',
    status: ''
  });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOpportunities();
  }, [filters]);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockOpportunities = [
        {
          id: '1',
          topic: 'Digital Marketing Trends 2024',
          description: 'Create comprehensive content about emerging digital marketing trends',
          gapType: 'seasonal',
          priority: 'high',
          opportunityScore: 85,
          keywords: ['digital marketing trends', 'marketing 2024', 'future of marketing'],
          estimatedTraffic: 12000,
          difficulty: 'medium',
          contentSuggestions: [
            {
              title: 'Top 10 Digital Marketing Trends to Watch in 2024',
              type: 'blog',
              estimatedLength: 2500,
              targetKeywords: ['digital marketing trends 2024', 'marketing predictions']
            }
          ],
          competitorGap: 'Low competition opportunity',
          status: 'identified'
        },
        {
          id: '2',
          topic: 'Email Marketing Best Practices',
          description: 'Competitors are ranking well for email marketing content you don\'t have',
          gapType: 'competitor',
          priority: 'medium',
          opportunityScore: 72,
          keywords: ['email marketing', 'email campaigns', 'email automation'],
          estimatedTraffic: 8500,
          difficulty: 'easy',
          contentSuggestions: [
            {
              title: 'Email Marketing Best Practices: A Complete Guide',
              type: 'guide',
              estimatedLength: 3000,
              targetKeywords: ['email marketing best practices', 'email campaign tips']
            }
          ],
          competitorGap: 'Multiple competitors ranking',
          status: 'identified'
        },
        {
          id: '3',
          topic: 'How-to Content Gap',
          description: 'Missing tutorial and how-to content in your niche',
          gapType: 'content',
          priority: 'medium',
          opportunityScore: 68,
          keywords: ['how to', 'tutorial', 'step by step'],
          estimatedTraffic: 6200,
          difficulty: 'easy',
          contentSuggestions: [
            {
              title: 'How to Create Effective Marketing Campaigns',
              type: 'tutorial',
              estimatedLength: 2000,
              targetKeywords: ['how to create marketing campaigns', 'marketing tutorial']
            }
          ],
          competitorGap: 'Content format gap',
          status: 'identified'
        }
      ];

      // Apply filters
      let filtered = mockOpportunities;
      if (filters.priority) {
        filtered = filtered.filter(opp => opp.priority === filters.priority);
      }
      if (filters.gapType) {
        filtered = filtered.filter(opp => opp.gapType === filters.gapType);
      }
      if (filters.status) {
        filtered = filtered.filter(opp => opp.status === filters.status);
      }

      setOpportunities(filtered);
    } catch (error) {
      console.error('Failed to fetch opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshOpportunities = async () => {
    setRefreshing(true);
    await fetchOpportunities();
    setRefreshing(false);
  };

  const updateOpportunityStatus = async (id, newStatus) => {
    setOpportunities(prev => 
      prev.map(opp => 
        opp.id === id ? { ...opp, status: newStatus } : opp
      )
    );
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getGapTypeColor = (type) => {
    switch (type) {
      case 'seasonal': return 'bg-orange-100 text-orange-800';
      case 'competitor': return 'bg-purple-100 text-purple-800';
      case 'content': return 'bg-blue-100 text-blue-800';
      case 'keyword': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOpportunityScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading content opportunities...</p>
        </div>
      </div>
    );
  }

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
                <h1 className="text-2xl font-bold text-gray-900">Content Opportunities</h1>
                <p className="text-gray-600">AI-powered content suggestions based on market analysis</p>
              </div>
            </div>
            
            <button
              onClick={refreshOpportunities}
              disabled={refreshing}
              className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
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
              <span className="text-sm font-medium text-gray-700">Filter by:</span>
            </div>
            
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <select
              value={filters.gapType}
              onChange={(e) => setFilters({ ...filters, gapType: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Gap Types</option>
              <option value="seasonal">Seasonal Opportunities</option>
              <option value="competitor">Competitor Gaps</option>
              <option value="content">Content Format Gaps</option>
              <option value="keyword">Keyword Gaps</option>
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Statuses</option>
              <option value="identified">Identified</option>
              <option value="planned">Planned</option>
              <option value="in_progress">In Progress</option>
            </select>

            <button
              onClick={() => setFilters({ priority: '', gapType: '', status: '' })}
              className="px-3 py-2 text-gray-600 hover:text-gray-800"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Opportunities Grid */}
        <div className="space-y-6">
          {opportunities.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
              <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No opportunities found</h3>
              <p className="text-gray-500">Try adjusting your filters or refresh to get new opportunities.</p>
            </div>
          ) : (
            opportunities.map((opportunity) => (
              <div key={opportunity.id} className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(opportunity.priority)} hover:shadow-md transition`}>
                <div className="p-6">
                  {/* Opportunity Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{opportunity.topic}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getGapTypeColor(opportunity.gapType)}`}>
                          {opportunity.gapType}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(opportunity.priority)}`}>
                          {opportunity.priority} priority
                        </span>
                      </div>
                      <p className="text-gray-600 mb-3">{opportunity.description}</p>
                      
                      {/* Keywords */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {opportunity.keywords.slice(0, 5).map((keyword, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getOpportunityScoreColor(opportunity.opportunityScore)}`}>
                          {opportunity.opportunityScore}
                        </div>
                        <div className="text-xs text-gray-500">Opportunity Score</div>
                      </div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="p-3 bg-blue-50 rounded-lg text-center">
                      <div className="text-lg font-bold text-blue-600">
                        {opportunity.estimatedTraffic?.toLocaleString() || 0}
                      </div>
                      <div className="text-xs text-gray-600">Est. Monthly Traffic</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg text-center">
                      <div className="text-lg font-bold text-green-600 capitalize">
                        {opportunity.difficulty}
                      </div>
                      <div className="text-xs text-gray-600">Difficulty Level</div>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg text-center">
                      <div className="text-lg font-bold text-purple-600">
                        {opportunity.contentSuggestions?.length || 0}
                      </div>
                      <div className="text-xs text-gray-600">Content Ideas</div>
                    </div>
                  </div>

                  {/* Content Suggestions */}
                  {opportunity.contentSuggestions && opportunity.contentSuggestions.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                        <Lightbulb className="w-4 h-4" />
                        Suggested Content
                      </h4>
                      <div className="space-y-2">
                        {opportunity.contentSuggestions.map((suggestion, index) => (
                          <div key={index} className="p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <h5 className="font-medium text-blue-900">{suggestion.title}</h5>
                              <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded capitalize">
                                {suggestion.type}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-blue-700">
                              <span>~{suggestion.estimatedLength} words</span>
                              {suggestion.targetKeywords && (
                                <span>Keywords: {suggestion.targetKeywords.slice(0, 2).join(', ')}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Competitor Gap Info */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-700">
                      <strong>Market Gap:</strong> {opportunity.competitorGap}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">Status: {opportunity.status}</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <select
                        value={opportunity.status}
                        onChange={(e) => updateOpportunityStatus(opportunity.id, e.target.value)}
                        className="text-sm px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      >
                        <option value="identified">Identified</option>
                        <option value="planned">Planned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                      
                      <button className="px-4 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 flex items-center gap-2">
                        Start Creating
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentOpportunities;
