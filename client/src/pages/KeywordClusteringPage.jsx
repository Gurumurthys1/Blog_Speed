import { useState } from 'react';
import { Layers, Tag, TrendingUp, Loader, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { clusterKeywords } from '../services/workflowService';

const KeywordClusteringPage = ({ onComplete, serpData = null }) => {
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [clusters, setClusters] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);

  const handleCluster = async (e) => {
    e.preventDefault();
    if (!keywords.trim()) {
      toast.error('Please enter keywords');
      return;
    }

    setLoading(true);
    try {
      const keywordList = keywords
        .split(',')
        .map(k => k.trim())
        .filter(k => k);

      const response = await clusterKeywords(keywordList, serpData);
      setClusters(response.data.data);
      toast.success('Keywords clustered successfully!');
    } catch (error) {
      console.error('Clustering error:', error);
      toast.error(error.response?.data?.message || 'Failed to cluster keywords');
    } finally {
      setLoading(false);
    }
  };

  const getClusterColor = (index) => {
    const colors = [
      'bg-blue-100 text-blue-800 border-blue-300',
      'bg-purple-100 text-purple-800 border-purple-300',
      'bg-pink-100 text-pink-800 border-pink-300',
      'bg-green-100 text-green-800 border-green-300',
      'bg-yellow-100 text-yellow-800 border-yellow-300',
      'bg-indigo-100 text-indigo-800 border-indigo-300',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-lg">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Keyword Clustering</h1>
              <p className="text-gray-600">Group related keywords semantically</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Cluster Keywords</h2>
              
              <form onSubmit={handleCluster} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Keywords (comma-separated)
                  </label>
                  <textarea
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="Enter keywords to cluster..."
                    rows={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Clustering...
                    </>
                  ) : (
                    <>
                      <Layers className="w-4 h-4" />
                      Cluster Keywords
                    </>
                  )}
                </button>
              </form>

              {clusters && (
                <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h3 className="font-semibold text-gray-900 mb-3">Clustering Stats</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Clusters:</span>
                      <span className="font-medium">{clusters.clusters?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Keywords Grouped:</span>
                      <span className="font-medium">{clusters.totalKeywords || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Cluster Size:</span>
                      <span className="font-medium">
                        {clusters.clusters ? (clusters.totalKeywords / clusters.clusters.length).toFixed(1) : 0}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Clusters Display */}
          <div className="lg:col-span-2">
            {!clusters ? (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <Layers className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Clusters Yet</h3>
                <p className="text-gray-500">Enter keywords and click "Cluster Keywords" to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {clusters.clusters?.map((cluster, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg shadow-sm border p-6 cursor-pointer transition hover:shadow-md ${
                      selectedCluster === idx ? 'ring-2 ring-purple-500' : ''
                    }`}
                    onClick={() => setSelectedCluster(selectedCluster === idx ? null : idx)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {cluster.theme || `Cluster ${idx + 1}`}
                        </h3>
                        <p className="text-sm text-gray-600">{cluster.description}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ml-4 ${getClusterColor(idx)}`}>
                        {cluster.keywords?.length || 0} keywords
                      </span>
                    </div>

                    {/* Keywords in Cluster */}
                    <div className="flex flex-wrap gap-2">
                      {cluster.keywords?.map((keyword, kidx) => (
                        <span
                          key={kidx}
                          className={`px-3 py-1 rounded-full text-sm border ${getClusterColor(idx)}`}
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>

                    {/* Cluster Details */}
                    {selectedCluster === idx && (
                      <div className="mt-4 pt-4 border-t space-y-3">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Avg Search Volume</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {cluster.avgSearchVolume?.toLocaleString() || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Avg Competition</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {cluster.avgCompetition ? (cluster.avgCompetition * 100).toFixed(0) + '%' : 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 mb-2">Semantic Similarity</p>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full"
                              style={{ width: `${(cluster.similarity || 0) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {clusters && (
          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={() => setClusters(null)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
            >
              Clear Results
            </button>
            <button
              onClick={() => onComplete?.(clusters)}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
            >
              Continue to Next Step
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default KeywordClusteringPage;
