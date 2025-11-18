import { useState } from 'react';
import { Search, TrendingUp, BarChart3, AlertCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { performSerpAnalysis } from '../services/workflowService';

const SerpAnalysisPage = ({ onComplete, initialKeywords = [] }) => {
  const [keywords, setKeywords] = useState(initialKeywords.join(', '));
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!keywords.trim()) {
      toast.error('Please enter at least one keyword');
      return;
    }

    setLoading(true);
    try {
      const keywordList = keywords
        .split(',')
        .map(k => k.trim())
        .filter(k => k);

      const response = await performSerpAnalysis(keywordList);
      setResults(response.data.data);
      toast.success('SERP analysis completed!');
    } catch (error) {
      console.error('SERP analysis error:', error);
      toast.error(error.response?.data?.message || 'Failed to analyze SERP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-2 rounded-lg">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">SERP Analysis</h1>
              <p className="text-gray-600">Analyze search results and competitor landscape</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Analyze Keywords</h2>
              
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Keywords (comma-separated)
                  </label>
                  <textarea
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="digital marketing, SEO, content strategy"
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-4 rounded-lg hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      Analyze SERP
                    </>
                  )}
                </button>
              </form>

              {results && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-gray-900 mb-3">Analysis Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Keywords Analyzed:</span>
                      <span className="font-medium">{results.keywordsAnalyzed?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Competition:</span>
                      <span className="font-medium">{results.avgCompetition?.toFixed(2) || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Opportunities Found:</span>
                      <span className="font-medium text-green-600">{results.opportunities?.length || 0}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            {!results ? (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Yet</h3>
                <p className="text-gray-500">Enter keywords and click "Analyze SERP" to get started</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Tabs */}
                <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                      activeTab === 'overview'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 inline mr-2" />
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('competitors')}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                      activeTab === 'competitors'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4 inline mr-2" />
                    Competitors
                  </button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-4">
                    {results.keywordsAnalyzed?.map((keyword, idx) => (
                      <div key={idx} className="bg-white rounded-lg shadow-sm border p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{keyword.keyword}</h3>
                            <p className="text-sm text-gray-500">Search Volume: {keyword.searchVolume?.toLocaleString()}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            keyword.competition < 0.3 ? 'bg-green-100 text-green-800' :
                            keyword.competition < 0.7 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {(keyword.competition * 100).toFixed(0)}% Competition
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-gray-600">CPC:</span>
                            <span className="ml-1 font-medium">${keyword.cpc?.toFixed(2) || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Difficulty:</span>
                            <span className="ml-1 font-medium">{keyword.difficulty || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Competitors Tab */}
                {activeTab === 'competitors' && (
                  <div className="space-y-4">
                    {results.competitors?.map((competitor, idx) => (
                      <div key={idx} className="bg-white rounded-lg shadow-sm border p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{competitor.domain}</h3>
                            <p className="text-sm text-gray-500">{competitor.title}</p>
                          </div>
                          <span className="text-sm font-medium text-blue-600">Position {competitor.position}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{competitor.description}</p>
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            Authority: {competitor.authority}
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            Backlinks: {competitor.backlinks}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Opportunities */}
                {results.opportunities && results.opportunities.length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5" />
                      Opportunities Found
                    </h3>
                    <ul className="space-y-2">
                      {results.opportunities.map((opp, idx) => (
                        <li key={idx} className="text-sm text-green-800">
                          • {opp}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {results && (
          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={() => setResults(null)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
            >
              Clear Results
            </button>
            <button
              onClick={() => onComplete?.(results)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Continue to Next Step
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SerpAnalysisPage;
