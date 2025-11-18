import { useState } from 'react';
import { Sparkles, Loader, Copy, Download, Share2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { generateTopics, generateContent, getResourcesAndPrompt } from '../services/workflowService';

const GenerateContentPage = ({ onComplete, gapData = null }) => {
  const [loading, setLoading] = useState(false);
  const [generatingContent, setGeneratingContent] = useState(false);
  const [topics, setTopics] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [activeTab, setActiveTab] = useState('topics');

  const handleGenerateTopics = async () => {
    if (!gapData) {
      toast.error('Please complete gap analysis first');
      return;
    }

    setLoading(true);
    try {
      const response = await generateTopics({
        selectedTopic: null,
        gaps: gapData.gaps,
        clusters: gapData.clusters,
        preferences: {}
      });
      setTopics(response.data.data);
      toast.success('Topics generated successfully!');
    } catch (error) {
      console.error('Topic generation error:', error);
      toast.error(error.response?.data?.message || 'Failed to generate topics');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateContent = async (topicId) => {
    setGeneratingContent(true);
    try {
      // Get resources and prompt
      const resourcesResponse = await getResourcesAndPrompt(topicId);
      const { resources, prompt } = resourcesResponse.data.data;

      // Generate content
      const contentResponse = await generateContent({
        topicId,
        prompt,
        resources,
        preferences: {}
      });

      setGeneratedContent(contentResponse.data.data);
      setActiveTab('content');
      toast.success('Content generated successfully!');
    } catch (error) {
      console.error('Content generation error:', error);
      toast.error(error.response?.data?.message || 'Failed to generate content');
    } finally {
      setGeneratingContent(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-2 rounded-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Generate Content</h1>
              <p className="text-gray-600">Create AI-powered blog content from identified gaps</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8">
          <button
            onClick={() => setActiveTab('topics')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
              activeTab === 'topics'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Topics
          </button>
          {generatedContent && (
            <button
              onClick={() => setActiveTab('content')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                activeTab === 'content'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Generated Content
            </button>
          )}
        </div>

        {/* Topics Tab */}
        {activeTab === 'topics' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Control Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Generate Topics</h2>
                
                <button
                  onClick={handleGenerateTopics}
                  disabled={loading || !gapData}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Topics
                    </>
                  )}
                </button>

                {topics && (
                  <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <h3 className="font-semibold text-gray-900 mb-3">Generated Topics</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Topics:</span>
                        <span className="font-medium">{topics.topics?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ready to Write:</span>
                        <span className="font-medium text-purple-600">
                          {topics.topics?.filter(t => t.status === 'ready').length || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Topics List */}
            <div className="lg:col-span-2">
              {!topics ? (
                <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Topics Generated</h3>
                  <p className="text-gray-500">Click "Generate Topics" to create content topics</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {topics.topics?.map((topic, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg shadow-sm border p-6 cursor-pointer transition hover:shadow-md ${
                        selectedTopic === idx ? 'ring-2 ring-purple-500 bg-purple-50' : 'bg-white'
                      }`}
                      onClick={() => setSelectedTopic(selectedTopic === idx ? null : idx)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {topic.title}
                          </h3>
                          <p className="text-sm text-gray-600">{topic.description}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ml-4 ${
                          topic.status === 'ready' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {topic.status}
                        </span>
                      </div>

                      {/* Topic Details */}
                      {selectedTopic === idx && (
                        <div className="mt-4 pt-4 border-t space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-gray-600 mb-1">Estimated Length</p>
                              <p className="text-lg font-semibold text-gray-900">
                                {topic.estimatedLength} words
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 mb-1">Difficulty</p>
                              <p className="text-lg font-semibold text-gray-900">
                                {topic.difficulty}
                              </p>
                            </div>
                          </div>

                          {topic.keywords && topic.keywords.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">Target Keywords</p>
                              <div className="flex flex-wrap gap-2">
                                {topic.keywords.map((kw, kidx) => (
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

                          <button
                            onClick={() => handleGenerateContent(topic.id)}
                            disabled={generatingContent}
                            className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium text-sm"
                          >
                            {generatingContent ? (
                              <>
                                <Loader className="w-4 h-4 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4" />
                                Generate Content
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Content Tab */}
        {activeTab === 'content' && generatedContent && (
          <div className="space-y-6">
            {/* Content Header */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {generatedContent.title}
                  </h2>
                  <p className="text-gray-600">{generatedContent.description}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(generatedContent.content)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                    title="Copy content"
                  >
                    <Copy className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                    title="Download content"
                  >
                    <Download className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                    title="Share content"
                  >
                    <Share2 className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-600 mb-1">Word Count</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {generatedContent.wordCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Reading Time</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {Math.ceil(generatedContent.wordCount / 200)} min
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">SEO Score</p>
                  <p className="text-lg font-semibold text-green-600">
                    {generatedContent.seoScore}/100
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Readability</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {generatedContent.readability}
                  </p>
                </div>
              </div>
            </div>

            {/* Content Preview */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Content Preview
              </h3>
              <div className="prose prose-sm max-w-none">
                <div
                  className="text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: generatedContent.content.substring(0, 1000) + '...'
                  }}
                />
              </div>
            </div>

            {/* Sources */}
            {generatedContent.sources && generatedContent.sources.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Sources</h3>
                <div className="space-y-3">
                  {generatedContent.sources.map((source, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="text-xs font-medium text-gray-500 mt-1">[{idx + 1}]</span>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{source.title}</p>
                        <p className="text-xs text-gray-600">{source.url}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {topics && activeTab === 'topics' && (
          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={() => setTopics(null)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
            >
              Clear Results
            </button>
          </div>
        )}

        {generatedContent && activeTab === 'content' && (
          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={() => setGeneratedContent(null)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
            >
              Back to Topics
            </button>
            <button
              onClick={() => onComplete?.(generatedContent)}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
            >
              Publish Content
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenerateContentPage;
