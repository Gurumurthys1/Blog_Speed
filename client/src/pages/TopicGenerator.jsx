import { useState, useEffect } from 'react';
import { Brain, Lightbulb, Target, TrendingUp, Search, Filter, RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const TopicGenerator = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [topics, setTopics] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [formData, setFormData] = useState({
    targetKeywords: '',
    industry: '',
    contentType: 'blog',
    difficulty: 'medium',
    maxTopics: 10
  });
  const [activeTab, setActiveTab] = useState('generator');

  useEffect(() => {
    fetchSuggestions();
    fetchTrendingTopics();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const response = await axios.get('/api/topics/suggestions');
      setSuggestions(response.data.data.suggestions || []);
      
      // Pre-fill form with user context
      if (response.data.data.userContext) {
        setFormData(prev => ({
          ...prev,
          industry: response.data.data.userContext.industry || ''
        }));
      }
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    }
  };

  const fetchTrendingTopics = async () => {
    try {
      const response = await axios.get('/api/topics/trending');
      setTrendingTopics(response.data.data.topics || []);
    } catch (error) {
      console.error('Failed to fetch trending topics:', error);
    }
  };

  const handleGenerateTopics = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const keywords = formData.targetKeywords
        .split(',')
        .map(k => k.trim())
        .filter(k => k);

      const response = await axios.post('/api/topics/generate', {
        targetKeywords: keywords,
        industry: formData.industry,
        contentType: formData.contentType,
        difficulty: formData.difficulty,
        maxTopics: parseInt(formData.maxTopics)
      });

      setTopics(response.data.data.topics || []);
      setActiveTab('results');
    } catch (error) {
      console.error('Failed to generate topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'guide': return '📚';
      case 'tutorial': return '🎯';
      case 'comparison': return '⚖️';
      case 'best-practices': return '⭐';
      case 'trends': return '📈';
      default: return '📝';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-2 rounded-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AI Topic Generator</h1>
              <p className="text-gray-600">Generate data-driven content topics using AI analysis</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8">
          <button
            onClick={() => setActiveTab('generator')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
              activeTab === 'generator'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Brain className="w-4 h-4 inline mr-2" />
            AI Generator
          </button>
          <button
            onClick={() => setActiveTab('suggestions')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
              activeTab === 'suggestions'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Lightbulb className="w-4 h-4 inline mr-2" />
            Quick Suggestions
          </button>
          <button
            onClick={() => setActiveTab('trending')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
              activeTab === 'trending'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-4 h-4 inline mr-2" />
            Trending Topics
          </button>
          {topics.length > 0 && (
            <button
              onClick={() => setActiveTab('results')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                activeTab === 'results'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Target className="w-4 h-4 inline mr-2" />
              Generated Topics ({topics.length})
            </button>
          )}
        </div>

        {/* AI Generator Tab */}
        {activeTab === 'generator' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Generation Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  Generate Topics
                </h2>
                
                <form onSubmit={handleGenerateTopics} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Keywords (comma-separated)
                    </label>
                    <textarea
                      value={formData.targetKeywords}
                      onChange={(e) => setFormData({ ...formData, targetKeywords: e.target.value })}
                      placeholder="digital marketing, content strategy, seo"
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Industry
                    </label>
                    <input
                      type="text"
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      placeholder="e.g., marketing, technology, healthcare"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Content Type
                    </label>
                    <select
                      value={formData.contentType}
                      onChange={(e) => setFormData({ ...formData, contentType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="blog">Blog Post</option>
                      <option value="guide">Complete Guide</option>
                      <option value="tutorial">Tutorial</option>
                      <option value="comparison">Comparison</option>
                      <option value="case-study">Case Study</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Difficulty Level
                    </label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="easy">Easy (Quick to create)</option>
                      <option value="medium">Medium (Balanced effort)</option>
                      <option value="hard">Hard (In-depth research)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Topics
                    </label>
                    <select
                      value={formData.maxTopics}
                      onChange={(e) => setFormData({ ...formData, maxTopics: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="5">5 Topics</option>
                      <option value="10">10 Topics</option>
                      <option value="15">15 Topics</option>
                      <option value="20">20 Topics</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Brain className="w-4 h-4" />
                        Generate AI Topics
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Process Explanation */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">How AI Topic Generation Works</h3>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <Search className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">1. SERP Analysis</h4>
                      <p className="text-sm text-gray-600">Analyzes search results for your keywords to understand competitor landscape and opportunities.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-purple-100 p-2 rounded-lg">
                      <Target className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">2. Keyword Clustering</h4>
                      <p className="text-sm text-gray-600">Groups related keywords semantically to identify content themes and opportunities.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <Lightbulb className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">3. Gap Analysis</h4>
                      <p className="text-sm text-gray-600">Identifies content gaps in your niche by comparing your content with competitors.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-orange-100 p-2 rounded-lg">
                      <Brain className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">4. AI Generation</h4>
                      <p className="text-sm text-gray-600">Uses AI to generate optimized topics with complete briefs, outlines, and SEO recommendations.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">✨ What You Get</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Complete topic briefs with SEO optimization</li>
                    <li>• Detailed content outlines and structure</li>
                    <li>• Keyword recommendations and difficulty analysis</li>
                    <li>• Competitive analysis and opportunity scoring</li>
                    <li>• Estimated time and effort requirements</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Suggestions Tab */}
        {activeTab === 'suggestions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suggestions.length === 0 ? (
              <div className="col-span-full bg-white rounded-lg shadow-sm border p-8 text-center">
                <Lightbulb className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Suggestions Available</h3>
                <p className="text-gray-500">Complete your onboarding to get personalized topic suggestions.</p>
              </div>
            ) : (
              suggestions.map((suggestion, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition">
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-2xl">{getContentTypeIcon(suggestion.type)}</div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(suggestion.difficulty)}`}>
                      {suggestion.difficulty}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 mb-2">{suggestion.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{suggestion.reason}</p>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {suggestion.keywords.slice(0, 3).map((keyword, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {keyword}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>~{suggestion.estimatedLength} words</span>
                    <button className="text-purple-600 hover:text-purple-800 font-medium">
                      Use This Topic
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Trending Topics Tab */}
        {activeTab === 'trending' && (
          <div className="space-y-4">
            {trendingTopics.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Trending Topics</h3>
                <p className="text-gray-500">Check back later for trending topics in your industry.</p>
              </div>
            ) : (
              trendingTopics.map((topic, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-gradient-to-r from-orange-100 to-red-100 p-2 rounded-lg">
                        <TrendingUp className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{topic.title}</h3>
                        <p className="text-sm text-gray-500">Trend Score: {topic.trendScore}/100</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(topic.difficulty)}`}>
                      {topic.difficulty}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div className="text-sm">
                      <span className="text-gray-500">Est. Volume:</span>
                      <span className="ml-1 font-medium">{topic.estimatedSearchVolume?.toLocaleString()}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Content Types:</span>
                      <span className="ml-1 font-medium">{topic.contentTypes?.join(', ')}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {topic.keywords?.map((keyword, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {keyword}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex justify-end">
                    <button className="text-orange-600 hover:text-orange-800 font-medium text-sm">
                      Create Content
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Generated Topics Results */}
        {activeTab === 'results' && (
          <div className="space-y-6">
            {topics.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Topics Generated Yet</h3>
                <p className="text-gray-500">Use the AI Generator to create optimized topics for your content.</p>
              </div>
            ) : (
              topics.map((topic, index) => (
                <div key={topic.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition">
                  <div className="p-6">
                    {/* Topic Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl">{getContentTypeIcon(topic.type)}</span>
                          <h3 className="text-xl font-semibold text-gray-900">{topic.title}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(topic.content.difficulty)}`}>
                            {topic.content.difficulty}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>~{topic.content.estimatedLength} words</span>
                          <span>Type: {topic.type}</span>
                          <span>Timeline: {topic.timeline.total}</span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getScoreColor(topic.score)}`}>
                          {topic.score}
                        </div>
                        <div className="text-xs text-gray-500">Opportunity Score</div>
                      </div>
                    </div>

                    {/* Keywords */}
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Target Keywords</h4>
                      <div className="flex flex-wrap gap-1">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded font-medium">
                          {topic.keywords.primary}
                        </span>
                        {topic.keywords.secondary.map((keyword, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* SEO Info */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">SEO Optimization</h4>
                      <div className="space-y-1 text-sm">
                        <div><strong>Meta Title:</strong> {topic.seo.metaTitle}</div>
                        <div><strong>Meta Description:</strong> {topic.seo.metaDescription}</div>
                        <div><strong>URL Slug:</strong> /{topic.seo.slug}</div>
                      </div>
                    </div>

                    {/* Content Outline */}
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Content Outline</h4>
                      <div className="space-y-2">
                        {topic.outline.slice(0, 4).map((section, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm">
                            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-medium">
                              {section.order}
                            </span>
                            <span className="text-gray-900">{section.heading}</span>
                            <span className="text-gray-500">({section.estimatedWords} words)</span>
                          </div>
                        ))}
                        {topic.outline.length > 4 && (
                          <div className="text-sm text-gray-500">
                            +{topic.outline.length - 4} more sections
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between items-center pt-4 border-t">
                      <div className="text-sm text-gray-500">
                        Generated from: {topic.source}
                      </div>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                          View Full Brief
                        </button>
                        <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm">
                          Start Writing
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicGenerator;
