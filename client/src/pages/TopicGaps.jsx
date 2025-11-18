import { useState, useEffect } from 'react';
import { Target, Play, Filter, Lightbulb } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import ClientNavigation from '../components/ClientNavigation';

const TopicGaps = () => {
  const [loading, setLoading] = useState(false);
  const [gaps, setGaps] = useState([]);
  const [showAnalyzeForm, setShowAnalyzeForm] = useState(false);
  const [filters, setFilters] = useState({ gapType: '', priority: '', status: '' });
  const [analyzeForm, setAnalyzeForm] = useState({
    industry: '',
    competitorDomains: '',
    options: { minOpportunityScore: 30, maxGaps: 50 }
  });

  useEffect(() => {
    fetchGaps();
  }, [filters]);

  const fetchGaps = async () => {
    try {
      const params = new URLSearchParams({ page: '1', limit: '10' });
      if (filters.gapType) params.append('gapType', filters.gapType);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.status) params.append('status', filters.status);
      const response = await apiClient.get(`/topics/gaps?${params}`);
      setGaps(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch gaps:', error);
    }
  };

  const handleAnalyzeGaps = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const competitorDomains = analyzeForm.competitorDomains.split('\n').map(d => d.trim()).filter(d => d);
      await apiClient.post('/topics/analyze-gaps', {
        industry: analyzeForm.industry,
        competitorDomains,
        options: analyzeForm.options
      });
      setShowAnalyzeForm(false);
      setAnalyzeForm({ industry: '', competitorDomains: '', options: { minOpportunityScore: 30, maxGaps: 50 } });
      fetchGaps();
    } catch (error) {
      console.error('Failed to analyze gaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateGapStatus = async (gapId, newStatus) => {
    try {
      await apiClient.put(`/topics/gaps/${gapId}/status`, { status: newStatus });
      fetchGaps();
    } catch (error) {
      console.error('Failed to update gap status:', error);
    }
  };

  const getGapTypeColor = (type) => {
    const colors = { keyword: 'bg-blue-100 text-blue-800', content: 'bg-green-100 text-green-800', competitor: 'bg-purple-100 text-purple-800', seasonal: 'bg-orange-100 text-orange-800' };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = { critical: 'bg-red-100 text-red-800 border-red-200', high: 'bg-orange-100 text-orange-800 border-orange-200', medium: 'bg-yellow-100 text-yellow-800 border-yellow-200', low: 'bg-green-100 text-green-800 border-green-200' };
    return colors[priority] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getOpportunityScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <ClientNavigation />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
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
              <button onClick={() => setShowAnalyzeForm(true)} className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 flex items-center gap-2">
                <Play className="w-4 h-4" />
                Analyze Gaps
              </button>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Filters:</span>
                </div>
                <select value={filters.gapType} onChange={(e) => setFilters({ ...filters, gapType: e.target.value })} className="px-3 py-2 border border-gray-300 rounded-lg">
                  <option value="">All Gap Types</option>
                  <option value="keyword">Keyword Gaps</option>
                  <option value="content">Content Gaps</option>
                  <option value="competitor">Competitor Gaps</option>
                  <option value="seasonal">Seasonal Gaps</option>
                </select>
                <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })} className="px-3 py-2 border border-gray-300 rounded-lg">
                  <option value="">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <button onClick={() => setFilters({ gapType: '', priority: '', status: '' })} className="px-3 py-2 text-gray-600 hover:text-gray-800">Clear Filters</button>
              </div>
            </div>
            <div className="space-y-6">
              {gaps.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                  <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No topic gaps found. Run an analysis to identify opportunities.</p>
                </div>
              ) : (
                gaps.map((gap) => (
                  <div key={gap._id} className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(gap.priority)} hover:shadow-md transition p-6`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{gap.topic}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getGapTypeColor(gap.gapType)}`}>{gap.gapType}</span>
                        </div>
                        <p className="text-gray-600 mb-3">{gap.description}</p>
                        {gap.keywords && gap.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {gap.keywords.slice(0, 5).map((keyword, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">{keyword}</span>
                            ))}
                            {gap.keywords.length > 5 && <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded">+{gap.keywords.length - 5} more</span>}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${getOpportunityScoreColor(gap.opportunityScore)}`}>{gap.opportunityScore}</div>
                          <div className="text-xs text-gray-500">Opportunity Score</div>
                        </div>
                        <select value={gap.status} onChange={(e) => updateGapStatus(gap._id, e.target.value)} className="px-2 py-1 text-xs border border-gray-300 rounded">
                          <option value="identified">Identified</option>
                          <option value="analyzed">Analyzed</option>
                          <option value="planned">Planned</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      {showAnalyzeForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">Analyze Topic Gaps</h3>
              <button onClick={() => setShowAnalyzeForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleAnalyzeGaps} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                <input type="text" value={analyzeForm.industry} onChange={(e) => setAnalyzeForm({ ...analyzeForm, industry: e.target.value })} placeholder="e.g., SaaS, E-commerce, Technology" className="w-full px-3 py-2 border border-gray-300 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Competitor Domains</label>
                <textarea value={analyzeForm.competitorDomains} onChange={(e) => setAnalyzeForm({ ...analyzeForm, competitorDomains: e.target.value })} placeholder="Enter competitor domains (one per line)" rows={6} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowAnalyzeForm(false)} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center gap-2">
                  {loading ? <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Analyzing...
                  </> : <>
                    <Lightbulb className="w-4 h-4" />
                    Analyze Gaps
                  </>}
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
