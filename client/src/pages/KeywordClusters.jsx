import { useState, useEffect } from 'react';
import { Layers, Plus, Brain, Filter } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import ClientNavigation from '../components/ClientNavigation';

const KeywordClusters = () => {
  const [loading, setLoading] = useState(false);
  const [clusters, setClusters] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    keywords: '',
    options: { similarityThreshold: 0.7, minKeywordsPerCluster: 2, maxClustersPerGroup: 5 }
  });

  useEffect(() => {
    fetchClusters();
  }, []);

  const fetchClusters = async () => {
    try {
      const response = await apiClient.get('/keywords/clusters?page=1&limit=10');
      setClusters(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch clusters:', error);
    }
  };

  const handleCreateCluster = async (e) => {
    e.preventDefault();
    if (!createForm.keywords) return;
    setLoading(true);
    try {
      const keywordList = createForm.keywords.split('\n').map(line => {
        const parts = line.trim().split(',').map(p => p.trim());
        return { keyword: parts[0], searchVolume: parts[1] ? parseInt(parts[1]) : 0, difficulty: parts[2] ? parseInt(parts[2]) : 0 };
      }).filter(k => k.keyword);
      await apiClient.post('/keywords/cluster', { keywords: keywordList, options: createForm.options });
      setShowCreateForm(false);
      setCreateForm({ keywords: '', options: { similarityThreshold: 0.7, minKeywordsPerCluster: 2, maxClustersPerGroup: 5 } });
      fetchClusters();
    } catch (error) {
      console.error('Failed to create clusters:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <ClientNavigation />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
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
              <button onClick={() => setShowCreateForm(true)} className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Create Clusters
              </button>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {clusters.length === 0 ? (
                <div className="col-span-full bg-white rounded-lg shadow-sm border p-8 text-center">
                  <Layers className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No keyword clusters found. Create your first cluster to get started.</p>
                </div>
              ) : (
                clusters.map((cluster) => (
                  <div key={cluster._id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition p-6">
                    <h3 className="font-semibold text-gray-900 mb-2">{cluster.clusterName}</h3>
                    <p className="text-sm text-gray-600 mb-4">Primary: {cluster.primaryKeyword}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-bold text-gray-900">{cluster.keywords?.length || 0}</div>
                        <div className="text-xs text-gray-600">Keywords</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-bold text-purple-600">{cluster.competitorAnalysis?.marketOpportunity || 0}</div>
                        <div className="text-xs text-gray-600">Opportunity</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">Create Keyword Clusters</h3>
              <button onClick={() => setShowCreateForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleCreateCluster} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Keywords</label>
                <textarea value={createForm.keywords} onChange={(e) => setCreateForm({ ...createForm, keywords: e.target.value })} placeholder="Enter keywords (one per line)" rows={8} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500" required />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowCreateForm(false)} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2">
                  {loading ? <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Creating...
                  </> : <>
                    <Brain className="w-4 h-4" />
                    Create Clusters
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

export default KeywordClusters;
