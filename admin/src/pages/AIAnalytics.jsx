import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Target, Search, Layers, Brain, Activity, Eye, ArrowUp, ArrowDown } from 'lucide-react';
import { apiClient } from '../services/apiClient';

const AIAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [selectedUser, setSelectedUser] = useState('');
  const [userInsights, setUserInsights] = useState(null);
  const [users, setUsers] = useState([]);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    fetchUsers();
    fetchOverview();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchUserInsights(selectedUser);
    }
  }, [selectedUser]);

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

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/admin/analytics/overview');
      setOverview(response.data.data);
    } catch (error) {
      console.error('Failed to fetch overview:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserInsights = async (userId) => {
    try {
      const response = await apiClient.get(`/admin/analytics/insights/${userId}`);
      setUserInsights(response.data.data);
    } catch (error) {
      console.error('Failed to fetch user insights:', error);
      setUserInsights(null);
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
  };

  const getStatusBreakdown = (stats) => {
    const total = stats.reduce((sum, stat) => sum + stat.count, 0);
    return stats.map(stat => ({
      ...stat,
      percentage: total > 0 ? ((stat.count / total) * 100).toFixed(1) : 0
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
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
              <div className="bg-indigo-600 p-2 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">AI Analytics Dashboard</h1>
                <p className="text-gray-600">Comprehensive insights across all AI services</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">SERP Analyses</p>
                <p className="text-2xl font-bold text-gray-900">{overview?.overview?.totalSerpAnalyses || 0}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Search className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm">
                <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-green-600">12%</span>
                <span className="text-gray-500 ml-1">vs last period</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Keyword Clusters</p>
                <p className="text-2xl font-bold text-gray-900">{overview?.overview?.totalKeywordClusters || 0}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Layers className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm">
                <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-green-600">8%</span>
                <span className="text-gray-500 ml-1">vs last period</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Topic Gaps</p>
                <p className="text-2xl font-bold text-gray-900">{overview?.overview?.totalTopicGaps || 0}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <Target className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm">
                <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-green-600">15%</span>
                <span className="text-gray-500 ml-1">vs last period</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Status Breakdown */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Status Breakdown</h3>
            
            <div className="space-y-6">
              {/* SERP Analysis Status */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">SERP Analysis</span>
                  <span className="text-sm text-gray-500">{overview?.overview?.totalSerpAnalyses || 0} total</span>
                </div>
                <div className="space-y-2">
                  {getStatusBreakdown(overview?.statusBreakdown?.serp || []).map((status, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          status._id === 'completed' ? 'bg-green-500' :
                          status._id === 'processing' ? 'bg-yellow-500' :
                          status._id === 'failed' ? 'bg-red-500' : 'bg-gray-500'
                        }`}></div>
                        <span className="text-sm capitalize">{status._id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{status.count}</span>
                        <span className="text-xs text-gray-500">({status.percentage}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Keyword Clusters Status */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Keyword Clusters</span>
                  <span className="text-sm text-gray-500">{overview?.overview?.totalKeywordClusters || 0} total</span>
                </div>
                <div className="space-y-2">
                  {getStatusBreakdown(overview?.statusBreakdown?.clusters || []).map((status, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          status._id === 'completed' ? 'bg-green-500' :
                          status._id === 'processing' ? 'bg-yellow-500' : 'bg-gray-500'
                        }`}></div>
                        <span className="text-sm capitalize">{status._id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{status.count}</span>
                        <span className="text-xs text-gray-500">({status.percentage}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Topic Gaps Status */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Topic Gaps</span>
                  <span className="text-sm text-gray-500">{overview?.overview?.totalTopicGaps || 0} total</span>
                </div>
                <div className="space-y-2">
                  {getStatusBreakdown(overview?.statusBreakdown?.gaps || []).map((status, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          status._id === 'completed' ? 'bg-green-500' :
                          status._id === 'in_progress' ? 'bg-blue-500' :
                          status._id === 'planned' ? 'bg-yellow-500' :
                          status._id === 'analyzed' ? 'bg-purple-500' : 'bg-gray-500'
                        }`}></div>
                        <span className="text-sm capitalize">{status._id.replace('_', ' ')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{status.count}</span>
                        <span className="text-xs text-gray-500">({status.percentage}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h3>
            
            <div className="space-y-4">
              {/* SERP Analyses */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Recent SERP Analyses
                </h4>
                <div className="space-y-2">
                  {overview?.recentActivities?.serpAnalyses?.slice(0, 3).map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                      <div>
                        <span className="text-sm font-medium">{activity.keyword}</span>
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          activity.status === 'completed' ? 'bg-green-100 text-green-800' :
                          activity.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {activity.status}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )) || <p className="text-sm text-gray-500">No recent activities</p>}
                </div>
              </div>

              {/* Keyword Clusters */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Recent Clusters
                </h4>
                <div className="space-y-2">
                  {overview?.recentActivities?.keywordClusters?.slice(0, 3).map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-purple-50 rounded">
                      <div>
                        <span className="text-sm font-medium">{activity.clusterName}</span>
                        <span className="text-xs text-gray-500 ml-2">({activity.primaryKeyword})</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )) || <p className="text-sm text-gray-500">No recent activities</p>}
                </div>
              </div>

              {/* Topic Gaps */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Recent Topic Gaps
                </h4>
                <div className="space-y-2">
                  {overview?.recentActivities?.topicGaps?.slice(0, 3).map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-orange-50 rounded">
                      <div>
                        <span className="text-sm font-medium">{activity.topic}</span>
                        <span className="text-xs text-orange-600 ml-2">Score: {activity.opportunityScore}</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )) || <p className="text-sm text-gray-500">No recent activities</p>}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* User Insights Section */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">User Insights</h3>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select User for Detailed Insights</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.company})
                </option>
              ))}
            </select>
          </div>

          {selectedUser && userInsights ? (
            <div className="space-y-6">
              {/* User Info */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="bg-indigo-100 p-3 rounded-lg">
                  <Users className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{userInsights.user.name}</h4>
                  <p className="text-sm text-gray-600">{userInsights.user.email}</p>
                  {userInsights.onboarding && (
                    <p className="text-sm text-gray-600">
                      {userInsights.onboarding.companyName} - {userInsights.onboarding.industry}
                    </p>
                  )}
                </div>
              </div>

              {/* Content Coverage */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Content Coverage</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {userInsights.insights.contentCoverage.totalPages}
                    </div>
                    <div className="text-sm text-gray-600">Total Pages Crawled</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {userInsights.insights.contentCoverage.uniqueDomains}
                    </div>
                    <div className="text-sm text-gray-600">Unique Domains</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {formatNumber(Math.round(userInsights.insights.contentCoverage.avgContentLength))}
                    </div>
                    <div className="text-sm text-gray-600">Avg Content Length</div>
                  </div>
                </div>
              </div>

              {/* Keyword Opportunities */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Keyword Opportunities</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-3 bg-purple-50 rounded-lg text-center">
                        <div className="text-lg font-bold text-purple-600">
                          {userInsights.insights.keywordOpportunities.totalClusters}
                        </div>
                        <div className="text-xs text-gray-600">Total Clusters</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg text-center">
                        <div className="text-lg font-bold text-green-600">
                          {userInsights.insights.keywordOpportunities.highOpportunityClusters}
                        </div>
                        <div className="text-xs text-gray-600">High Opportunity</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Top Keywords</h5>
                    <div className="space-y-2">
                      {userInsights.insights.keywordOpportunities.topKeywords.slice(0, 3).map((keyword, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm font-medium">{keyword.keyword}</span>
                          <div className="flex gap-2 text-xs">
                            <span className="text-green-600">Opp: {keyword.opportunity}</span>
                            <span className="text-red-600">Diff: {keyword.difficulty}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Gaps */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Content Gaps</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-3 bg-orange-50 rounded-lg text-center">
                        <div className="text-lg font-bold text-orange-600">
                          {userInsights.insights.contentGaps.totalGaps}
                        </div>
                        <div className="text-xs text-gray-600">Total Gaps</div>
                      </div>
                      <div className="p-3 bg-red-50 rounded-lg text-center">
                        <div className="text-lg font-bold text-red-600">
                          {userInsights.insights.contentGaps.highPriorityGaps}
                        </div>
                        <div className="text-xs text-gray-600">High Priority</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Top Opportunities</h5>
                    <div className="space-y-2">
                      {userInsights.insights.contentGaps.topOpportunities.slice(0, 3).map((gap, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div>
                            <span className="text-sm font-medium">{gap.topic}</span>
                            <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                              gap.priority === 'high' ? 'bg-red-100 text-red-800' :
                              gap.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {gap.priority}
                            </span>
                          </div>
                          <span className="text-sm font-bold text-orange-600">{gap.score}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Competitor Insights */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Competitor Insights</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="p-4 bg-blue-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {userInsights.insights.competitorInsights.analyzedKeywords}
                    </div>
                    <div className="text-sm text-gray-600">Keywords Analyzed</div>
                  </div>
                  <div className="p-4 bg-indigo-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-indigo-600">
                      {userInsights.insights.competitorInsights.marketPosition.score}
                    </div>
                    <div className="text-sm text-gray-600">Market Position Score</div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {userInsights.insights.competitorInsights.marketPosition.position}
                    </div>
                    <div className="text-sm text-gray-600">Market Position</div>
                  </div>
                </div>
                
                {userInsights.insights.competitorInsights.topCompetitors.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Top Competitors</h5>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {userInsights.insights.competitorInsights.topCompetitors.slice(0, 6).map((competitor, index) => (
                        <div key={index} className="p-2 bg-gray-50 rounded text-center">
                          <div className="text-sm font-medium">{competitor.domain}</div>
                          <div className="text-xs text-gray-500">{competitor.appearances} appearances</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : selectedUser ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading user insights...</p>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Select a user to view detailed insights</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAnalytics;
