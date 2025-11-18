import { useState, useEffect } from 'react';
import { Activity, TrendingUp, MessageSquare, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { getWorkflowHistory, submitFeedback } from '../services/workflowService';

const MonitorPage = ({ onComplete }) => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await getWorkflowHistory(20);
      setHistory(response.data.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to load workflow history');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedItem || !feedback.trim()) {
      toast.error('Please select an item and provide feedback');
      return;
    }

    setSubmittingFeedback(true);
    try {
      await submitFeedback(selectedItem.id, {
        rating: selectedItem.rating || 5,
        comment: feedback,
        suggestions: selectedItem.suggestions || []
      });
      toast.success('Feedback submitted successfully!');
      setFeedback('');
      setSelectedItem(null);
      fetchHistory();
    } catch (error) {
      console.error('Feedback submission error:', error);
      toast.error('Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'pending':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Activity className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-green-600 to-teal-600 p-2 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Monitor & Feedback</h1>
              <p className="text-gray-600">Track content performance and provide feedback</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Workflow History */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <Loader className="w-12 h-12 mx-auto mb-4 text-gray-300 animate-spin" />
                <p className="text-gray-600">Loading workflow history...</p>
              </div>
            ) : history.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No History Yet</h3>
                <p className="text-gray-500">Complete the workflow to see items here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg shadow-sm border p-6 cursor-pointer transition hover:shadow-md ${
                      selectedItem?.id === item.id ? 'ring-2 ring-green-500 bg-green-50' : 'bg-white'
                    }`}
                    onClick={() => setSelectedItem(selectedItem?.id === item.id ? null : item)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        {getStatusIcon(item.status)}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {item.title}
                          </h3>
                          <p className="text-sm text-gray-600">{item.description}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap ml-4 ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    {/* Item Details */}
                    {selectedItem?.id === item.id && (
                      <div className="mt-4 pt-4 border-t space-y-4">
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Created</p>
                            <p className="text-sm font-medium text-gray-900">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Word Count</p>
                            <p className="text-sm font-medium text-gray-900">
                              {item.wordCount || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Views</p>
                            <p className="text-sm font-medium text-gray-900">
                              {item.views || 0}
                            </p>
                          </div>
                        </div>

                        {item.metrics && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">Performance Metrics</p>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-2 bg-gray-50 rounded">
                                <p className="text-xs text-gray-600">Engagement Rate</p>
                                <p className="text-lg font-semibold text-gray-900">
                                  {item.metrics.engagementRate || 0}%
                                </p>
                              </div>
                              <div className="p-2 bg-gray-50 rounded">
                                <p className="text-xs text-gray-600">Avg Time on Page</p>
                                <p className="text-lg font-semibold text-gray-900">
                                  {item.metrics.avgTimeOnPage || 0}s
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {item.keywords && item.keywords.length > 0 && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">Target Keywords</p>
                            <div className="flex flex-wrap gap-2">
                              {item.keywords.map((kw, kidx) => (
                                <span
                                  key={kidx}
                                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded border border-blue-300"
                                >
                                  {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {item.issues && item.issues.length > 0 && (
                          <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                            <p className="text-sm font-medium text-red-900 mb-2">Issues Found</p>
                            <ul className="text-sm text-red-800 space-y-1">
                              {item.issues.map((issue, iidx) => (
                                <li key={iidx}>• {issue}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Feedback Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-green-600" />
                Feedback
              </h2>

              {!selectedItem ? (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm text-gray-600">Select an item to provide feedback</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitFeedback} className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Selected Item</p>
                    <p className="text-sm text-gray-600 p-2 bg-gray-50 rounded">
                      {selectedItem.title}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setSelectedItem({ ...selectedItem, rating: star })}
                          className={`text-2xl transition ${
                            (selectedItem.rating || 0) >= star ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Feedback Comment
                    </label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Share your thoughts on this content..."
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                  >
                    {submittingFeedback ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <MessageSquare className="w-4 h-4" />
                        Submit Feedback
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Stats */}
              <div className="mt-6 pt-6 border-t space-y-3">
                <h3 className="text-sm font-medium text-gray-700">Workflow Stats</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Items:</span>
                    <span className="font-medium">{history.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Published:</span>
                    <span className="font-medium text-green-600">
                      {history.filter(h => h.status === 'published').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Drafts:</span>
                    <span className="font-medium text-yellow-600">
                      {history.filter(h => h.status === 'draft').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonitorPage;
