import { useState, useEffect } from 'react';
import { Layers, Search, TrendingUp, Target, Brain, Eye, ArrowUp, ArrowDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const KeywordInsights = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [clusters, setClusters] = useState([]);
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchKeywordClusters();
  }, []);

  const fetchKeywordClusters = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockClusters = [
        {
          id: '1',
          clusterName: 'Digital Marketing',
          primaryKeyword: 'digital marketing',
          searchIntent: 'informational',
          topicCategory: 'Marketing',
          keywords: [
            { keyword: 'digital marketing', searchVolume: 12000, difficulty: 65, similarity: 1.0 },
            { keyword: 'online marketing', searchVolume: 8000, difficulty: 60, similarity: 0.85 },
            { keyword: 'internet marketing', searchVolume: 5000, difficulty: 55, similarity: 0.80 },
            { keyword: 'digital advertising', searchVolume: 7500, difficulty: 70, similarity: 0.75 }
          ],
          competitorAnalysis: {
            marketOpportunity: 75,
            averageDifficulty: 62,
            topCompetitors: ['hubspot.com', 'moz.com', 'semrush.com']
          },
          contentGaps: [
            { gap: 'No beginner-friendly content', priority: 'high', opportunity: 'Create introductory guides' },
            { gap: 'Missing video content', priority: 'medium', opportunity: 'Develop video tutorials' }
          ],
          performance: {
            currentRanking: 15,
            potentialTraffic: 25000,
            competitionLevel: 'medium'
          }
        },
        {
          id: '2',
          clusterName: 'Content Marketing',
          primaryKeyword: 'content marketing',
          searchIntent: 'commercial',
          topicCategory: 'Marketing',
          keywords: [
            { keyword: 'content marketing', searchVolume: 15000, difficulty: 70, similarity: 1.0 },
            { keyword: 'content strategy', searchVolume: 9000, difficulty: 65, similarity: 0.90 },
            { keyword: 'content creation', searchVolume: 11000, difficulty: 60, similarity: 0.85 },
            { keyword: 'content planning', searchVolume: 4500, difficulty: 55, similarity: 0.80 }
          ],
          competitorAnalysis: {
            marketOpportunity: 82,
            averageDifficulty: 62,
            topCompetitors: ['contentmarketinginstitute.com', 'copyblogger.com', 'hubspot.com']
          },
          contentGaps: [
            { gap: 'Lack of case studies', priority: 'high', opportunity: 'Create detailed case studies' },
            { gap: 'No tool comparisons', priority: 'medium', opportunity: 'Compare content tools' }
          ],
          performance: {
            currentRanking: 8,
            potentialTraffic: 35000,
            competitionLevel: 'high'
          }
        },
        {
          id: '3',
          clusterName: 'SEO Optimization',
          primaryKeyword: 'seo optimization',
          searchIntent: 'informational',
          topicCategory: 'SEO',
          keywords: [
            { keyword: 'seo optimization', searchVolume: 18000, difficulty: 80, similarity: 1.0 },
            { keyword: 'search engine optimization', searchVolume: 22000, difficulty: 85, similarity: 0.95 },
            { keyword: 'seo best practices', searchVolume: 6500, difficulty: 70, similarity: 0.85 },
            { keyword: 'seo techniques', searchVolume: 5200, difficulty: 65, similarity: 0.80 }
          ],
          competitorAnalysis: {
            marketOpportunity: 65,
            averageDifficulty: 75,
            topCompetitors: ['moz.com', 'ahrefs.com', 'searchengineland.com']
          },
          contentGaps: [
            { gap: 'Technical SEO content missing', priority: 'high', opportunity: 'Create technical guides' },
            { gap: 'Local SEO not covered', priority: 'medium', opportunity: 'Add local SEO content' }
          ],
          performance: {
            currentRanking: 25,
            potentialTraffic: 45000,
            competitionLevel: 'high'
          }
        }
      ];

      // Filter by search term if provided
      let filtered = mockClusters;
      if (searchTerm) {
        filtered = mockClusters.filter(cluster => 
          cluster.clusterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          cluster.keywords.some(k => k.keyword.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      }

      setClusters(filtered);
    } catch (error) {
      console.error('Failed to fetch keyword clusters:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchKeywordClusters();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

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

  const getOpportunityColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getDifficultyColor = (difficulty) => {
    if (difficulty >= 70) return 'text-red-600';
    if (difficulty >= 50) return 'text-yellow-600';
    return 'text-green-600';
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading keyword insights...</p>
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
              <div className="bg-purple-600 p-2 rounded-lg">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Keyword Insights</h1>
                <p className="text-gray-600">Discover keyword opportunities and semantic clusters</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Clusters List */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {clusters.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                  <Layers className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No keyword clusters found</h3>
                  <p className="text-gray-500">Try adjusting your search or check back later for new insights.</p>
                </div>
              ) : (
                clusters.map((cluster) => (
                  <div 
                    key={cluster.id} 
                    className={`bg-white rounded-lg shadow-sm border hover:shadow-md transition cursor-pointer ${
                      selectedCluster?.id === cluster.id ? 'ring-2 ring-purple-500' : ''
                    }`}
                    onClick={() => setSelectedCluster(cluster)}
                  >
                    <div className="p-6">
                      {/* Cluster Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{cluster.clusterName}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getIntentColor(cluster.searchIntent)}`}>
                              {cluster.searchIntent}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">Primary: {cluster.primaryKeyword}</p>
                          <p className="text-sm text-gray-500">Category: {cluster.topicCategory}</p>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${getOpportunityColor(cluster.competitorAnalysis.marketOpportunity)}`}>
                            {cluster.competitorAnalysis.marketOpportunity}
                          </div>
                          <div className="text-xs text-gray-500">Opportunity Score</div>
                        </div>
                      </div>

                      {/* Cluster Stats */}
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center p-3 bg-gray-50 rounded-lg">
                          <div className="text-lg font-bold text-gray-900">{cluster.keywords.length}</div>
                          <div className="text-xs text-gray-600">Keywords</div>
                        </div>
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <div className="text-lg font-bold text-blue-600">
                            {formatNumber(cluster.performance.potentialTraffic)}
                          </div>
                          <div className="text-xs text-gray-600">Potential Traffic</div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <div className={`text-lg font-bold ${getDifficultyColor(cluster.competitorAnalysis.averageDifficulty)}`}>
                            {cluster.competitorAnalysis.averageDifficulty}
                          </div>
                          <div className="text-xs text-gray-600">Avg Difficulty</div>
                        </div>
                      </div>

                      {/* Top Keywords Preview */}
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Top Keywords</h4>
                        <div className="space-y-1">
                          {cluster.keywords.slice(0, 3).map((keyword, index) => (
                            <div key={index} className="flex justify-between items-center text-sm">
                              <span className="text-gray-900">{keyword.keyword}</span>
                              <div className="flex gap-2 text-xs text-gray-500">
                                <span>{formatNumber(keyword.searchVolume)}</span>
                                <span className={getDifficultyColor(keyword.difficulty)}>
                                  D:{keyword.difficulty}
                                </span>
                              </div>
                            </div>
                          ))}
                          {cluster.keywords.length > 3 && (
                            <div className="text-xs text-gray-500 text-center">
                              +{cluster.keywords.length - 3} more keywords
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Performance Indicator */}
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Target className="w-4 h-4" />
                            Current Rank: #{cluster.performance.currentRanking}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <span className="text-gray-600">Competition:</span>
                          <span className={`font-medium capitalize ${
                            cluster.performance.competitionLevel === 'high' ? 'text-red-600' :
                            cluster.performance.competitionLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                          }`}>
                            {cluster.performance.competitionLevel}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Detailed View */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              {selectedCluster ? (
                <div className="bg-white rounded-lg shadow-sm border">
                  <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold text-gray-900">{selectedCluster.clusterName}</h3>
                    <p className="text-sm text-gray-600">Detailed Analysis</p>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    {/* All Keywords */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">All Keywords ({selectedCluster.keywords.length})</h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {selectedCluster.keywords.map((keyword, index) => (
                          <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <div>
                              <div className="font-medium text-sm">{keyword.keyword}</div>
                              <div className="text-xs text-gray-500">
                                Similarity: {(keyword.similarity * 100).toFixed(0)}%
                              </div>
                            </div>
                            <div className="text-right text-xs">
                              <div className="font-medium">{formatNumber(keyword.searchVolume)}</div>
                              <div className={getDifficultyColor(keyword.difficulty)}>
                                D:{keyword.difficulty}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Content Gaps */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Content Gaps</h4>
                      <div className="space-y-2">
                        {selectedCluster.contentGaps.map((gap, index) => (
                          <div key={index} className="p-3 bg-yellow-50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-900">{gap.gap}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(gap.priority)}`}>
                                {gap.priority}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600">{gap.opportunity}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Competitor Analysis */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Top Competitors</h4>
                      <div className="space-y-2">
                        {selectedCluster.competitorAnalysis.topCompetitors.map((competitor, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm font-medium">{competitor}</span>
                            <span className="text-xs text-gray-500">#{index + 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Performance Metrics */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Performance Potential</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Current Ranking</span>
                          <span className="font-medium">#{selectedCluster.performance.currentRanking}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Potential Traffic</span>
                          <span className="font-medium text-green-600">
                            {formatNumber(selectedCluster.performance.potentialTraffic)}/mo
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Competition Level</span>
                          <span className={`font-medium capitalize ${
                            selectedCluster.performance.competitionLevel === 'high' ? 'text-red-600' :
                            selectedCluster.performance.competitionLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                          }`}>
                            {selectedCluster.performance.competitionLevel}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <button className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition flex items-center justify-center gap-2">
                      <Brain className="w-4 h-4" />
                      Create Content Strategy
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                  <Layers className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Cluster</h3>
                  <p className="text-gray-500">Click on a keyword cluster to view detailed analysis and insights.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeywordInsights;
