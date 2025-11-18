import { useState } from 'react';
import { Target, AlertCircle, TrendingUp, Loader, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { identifyTopicGaps } from '../services/workflowService';

const TopicGapPage = ({ onComplete, clusterData = null, serpData = null }) => {
  const [loading, setLoading] = useState(false);
  const [gaps, setGaps] = useState(null);
  const [selectedGap, setSelectedGap] = useState(null);

  const handleIdentifyGaps = async () => {
    if (!clusterData) {
      toast.error('Please complete keyword clustering first');
      return;
    }

    setLoading(true);
    try {
      const response = await identifyTopicGaps(clusterData, serpData);
      setGaps(response.data.data);
      toast.success('Topic gaps identified!');
    } catch (error) {
      console.error('Gap identification error:', error);
      toast.error(error.response?.data?.message || 'Failed to identify gaps');
    } finally {
      setLoading(false);
    }
  };

  const getOpportunitySeverity = (score) => {
    if (score >= 80) return { label: 'High', color: 'bg-red-100 text-red-800 border-red-300' };
    if (score >= 50) return { label: 'Medium', color: 'bg-yellow-100 text-yellow-800 border-yellow-300' };
    return { label: 'Low', color: 'bg-green-100 text-green-800 border-green-300' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-orange-600 to-red-600 p-2 rounded-lg">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Topic Gap Identification</h1>
              <p className="text-gray-600">Find content opportunities in your niche</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Control Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Analysis</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    <strong>Ready to analyze:</strong> {clusterData?.clusters?.length || 0} keyword clusters
                  </p>
                </div>

                <button
                  onClick={handleIdentifyGaps}
                  disabled={loading || !clusterData}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-3 px-4 rounded-lg hover:from-orange-700 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Target className="w-4 h-4" />
                      Identify Gaps
                    </>
                  )}
                </button>
              </div>

              {gaps && (
                <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h3 className="font-semibold text-gray-900 mb-3">Gap Analysis Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Gaps Found:</span>
                      <span className="font-medium text-red-600">{gaps.gaps?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">High Priority:</span>
                      <span className="font-medium text-red-600">
                        {gaps.gaps?.filter(g => g.opportunityScore >= 80).length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Opportunity:</span>
                      <span className="font-medium">
                        {gaps.gaps ? (gaps.gaps.reduce((sum, g) => sum + g.opportunityScore, 0) / gaps.gaps.length).toFixed(0) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Gaps Display */}
          <div className="lg:col-span-2">
            {!gaps ? (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Yet</h3>
                <p className="text-gray-500">Click "Identify Gaps" to analyze content opportunities</p>
              </div>
            ) : (
              <div className="space-y-4">
                {gaps.gaps?.length === 0 ? (
                  <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Gaps Found</h3>
                    <p className="text-gray-500">Your content coverage is comprehensive for the analyzed keywords</p>
                  </div>
                ) : (
                  gaps.gaps.map((gap, idx) => {
                    const severity = getOpportunitySeverity(gap.opportunityScore);
                    return (
                      <div
                        key={idx}
                        className={`rounded-lg shadow-sm border p-6 cursor-pointer transition hover:shadow-md ${
                          selectedGap === idx ? 'ring-2 ring-orange-500 bg-orange-50' : 'bg-white'
                        }`}
                        onClick={() => setSelectedGap(selectedGap === idx ? null : idx)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              {gap.topic}
                            </h3>
                            <p className="text-sm text-gray-600">{gap.description}</p>
                          </div>
                          <div className="text-right ml-4">
                            <div className={`px-3 py-1 rounded-full text-xs font-medium border ${severity.color}`}>
                              {severity.label}
                            </div>
                            <div className="text-2xl font-bold text-orange-600 mt-2">
                              {gap.opportunityScore}%
                            </div>
                          </div>
                        </div>

                        {/* Gap Details */}
                        {selectedGap === idx && (
                          <div className="mt-4 pt-4 border-t space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs text-gray-600 mb-1">Related Keywords</p>
                                <p className="text-lg font-semibold text-gray-900">
                                  {gap.relatedKeywords?.length || 0}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-600 mb-1">Competitor Count</p>
                                <p className="text-lg font-semibold text-gray-900">
                                  {gap.competitorCount || 0}
                                </p>
                              </div>
                            </div>

                            {gap.relatedKeywords && gap.relatedKeywords.length > 0 && (
                              <div>
                                <p className="text-sm font-medium text-gray-700 mb-2">Related Keywords</p>
                                <div className="flex flex-wrap gap-2">
                                  {gap.relatedKeywords.map((kw, kidx) => (
                                    <span
                                      key={kidx}
                                      className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded border border-orange-300"
                                    >
                                      {kw}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">Why This Matters</p>
                              <p className="text-sm text-gray-600">{gap.rationale}</p>
                            </div>

                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">Recommended Content Type</p>
                              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded border border-blue-300">
                                {gap.recommendedContentType}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {gaps && (
          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={() => setGaps(null)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
            >
              Clear Results
            </button>
            <button
              onClick={() => onComplete?.(gaps)}
              className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium"
            >
              Continue to Topic Generation
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicGapPage;
