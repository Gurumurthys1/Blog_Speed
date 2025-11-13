import { useState, useEffect } from 'react';
import { Search, TrendingUp, Eye, ExternalLink, BarChart3, Target, Users, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CompetitorAnalysis = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const fetchAnalyses = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockAnalyses = [
        {
          id: '1',
          keyword: 'digital marketing',
          location: 'United States',
          language: 'en',
          totalResults: '1,234,567',
          analyzedAt: '2024-11-13T10:30:00Z',
          results: [
            {
              position: 1,
              title: 'What is Digital Marketing? A Complete Guide for 2024',
              link: 'https://hubspot.com/digital-marketing-guide',
              snippet: 'Digital marketing encompasses all marketing efforts that use electronic devices or the internet. Learn the fundamentals and advanced strategies.',
              domain: 'hubspot.com',
              displayedLink: 'hubspot.com › digital-marketing-guide'
            },
            {
              position: 2,
              title: 'Digital Marketing Strategy: The Ultimate Guide',
              link: 'https://moz.com/digital-marketing-strategy',
              snippet: 'Build a comprehensive digital marketing strategy that drives results. Includes templates, examples, and best practices from industry experts.',
              domain: 'moz.com',
              displayedLink: 'moz.com › digital-marketing-strategy'
            },
            {
              position: 3,
              title: '10 Digital Marketing Trends You Need to Know',
              link: 'https://semrush.com/digital-marketing-trends',
              snippet: 'Stay ahead of the competition with these emerging digital marketing trends. Data-driven insights and predictions for 2024.',
              domain: 'semrush.com',
              displayedLink: 'semrush.com › digital-marketing-trends'
            }
          ],
          competitorAnalysis: {
            topDomains: [
              { domain: 'hubspot.com', count: 3, positions: [1, 5, 8] },
              { domain: 'moz.com', count: 2, positions: [2, 7] },
              { domain: 'semrush.com', count: 2, positions: [3, 9] },
              { domain: 'searchengineland.com', count: 1, positions: [4] },
              { domain: 'contentmarketinginstitute.com', count: 1, positions: [6] }
            ],
            averageContentLength: 2500,
            commonKeywords: ['digital marketing', 'strategy', 'trends', 'guide', 'best practices']
          },
          relatedQuestions: [
            {
              question: 'What is digital marketing and how does it work?',
              snippet: 'Digital marketing refers to advertising delivered through digital channels...',
              title: 'Digital Marketing Basics',
              link: 'https://example.com/digital-marketing-basics'
            },
            {
              question: 'How much does digital marketing cost?',
              snippet: 'Digital marketing costs vary widely depending on your strategy...',
              title: 'Digital Marketing Pricing Guide',
              link: 'https://example.com/digital-marketing-pricing'
            }
          ],
          insights: {
            contentGaps: [
              'Lack of beginner-friendly content',
              'Missing case studies and examples',
              'No video content in top results'
            ],
            opportunities: [
              'Create comprehensive beginner guide',
              'Develop interactive content',
              'Focus on local digital marketing'
            ],
            competitiveStrength: 'medium',
            recommendedActions: [
              'Target long-tail keywords',
              'Create more in-depth content',
              'Improve page loading speed'
            ]
          }
        },
        {
          id: '2',
          keyword: 'content marketing strategy',
          location: 'United States',
          language: 'en',
          totalResults: '892,345',
          analyzedAt: '2024-11-13T09:15:00Z',
          results: [
            {
              position: 1,
              title: 'Content Marketing Strategy: A Complete Guide',
              link: 'https://contentmarketinginstitute.com/strategy-guide',
              snippet: 'Learn how to create a content marketing strategy that drives business results. Includes templates and real-world examples.',
              domain: 'contentmarketinginstitute.com',
              displayedLink: 'contentmarketinginstitute.com › strategy-guide'
            },
            {
              position: 2,
              title: 'How to Build a Content Marketing Strategy That Works',
              link: 'https://hubspot.com/content-marketing-strategy',
              snippet: 'Step-by-step guide to building an effective content marketing strategy. Includes planning templates and measurement frameworks.',
              domain: 'hubspot.com',
              displayedLink: 'hubspot.com › content-marketing-strategy'
            }
          ],
          competitorAnalysis: {
            topDomains: [
              { domain: 'contentmarketinginstitute.com', count: 4, positions: [1, 3, 6, 10] },
              { domain: 'hubspot.com', count: 3, positions: [2, 5, 9] },
              { domain: 'copyblogger.com', count: 2, positions: [4, 8] }
            ],
            averageContentLength: 3200,
            commonKeywords: ['content marketing', 'strategy', 'planning', 'framework', 'examples']
          },
          insights: {
            contentGaps: [
              'Limited industry-specific strategies',
              'Missing measurement and ROI content',
              'No content for small businesses'
            ],
            opportunities: [
              'Create industry-specific guides',
              'Develop ROI measurement tools',
              'Target small business segment'
            ],
            competitiveStrength: 'high',
            recommendedActions: [
              'Focus on niche industries',
              'Create interactive tools',
              'Develop case study content'
            ]
          }
        }
      ];

      // Filter by search term if provided
      let filtered = mockAnalyses;
      if (searchTerm) {
        filtered = mockAnalyses.filter(analysis => 
          analysis.keyword.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setAnalyses(filtered);
      if (filtered.length > 0 && !selectedAnalysis) {
        setSelectedAnalysis(filtered[0]);
      }
    } catch (error) {
      console.error('Failed to fetch analyses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAnalyses();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const getCompetitiveStrengthColor = (strength) => {
    switch (strength) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading competitor analysis...</p>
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
              <div className="bg-blue-600 p-2 rounded-lg">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Competitor Analysis</h1>
                <p className="text-gray-600">Analyze search results and competitor strategies</p>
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
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Analysis List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b">
                <h3 className="font-semibold text-gray-900">Recent Analyses</h3>
              </div>
              <div className="divide-y max-h-96 overflow-y-auto">
                {analyses.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No analyses found</p>
                  </div>
                ) : (
                  analyses.map((analysis) => (
                    <div
                      key={analysis.id}
                      onClick={() => setSelectedAnalysis(analysis)}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition ${
                        selectedAnalysis?.id === analysis.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                      }`}
                    >
                      <div className="font-medium text-gray-900 mb-1">{analysis.keyword}</div>
                      <div className="text-xs text-gray-500 mb-2">
                        {formatDate(analysis.analyzedAt)}
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{analysis.location}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Detailed Analysis */}
          <div className="lg:col-span-3">
            {selectedAnalysis ? (
              <div className="space-y-6">
                {/* Analysis Header */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{selectedAnalysis.keyword}</h2>
                      <p className="text-gray-600">SERP Analysis Results</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">Total Results</div>
                      <div className="text-lg font-bold text-gray-900">{selectedAnalysis.totalResults}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {selectedAnalysis.competitorAnalysis.topDomains.length}
                      </div>
                      <div className="text-sm text-gray-600">Competing Domains</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {selectedAnalysis.competitorAnalysis.averageContentLength}
                      </div>
                      <div className="text-sm text-gray-600">Avg Content Length</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {selectedAnalysis.competitorAnalysis.commonKeywords.length}
                      </div>
                      <div className="text-sm text-gray-600">Common Keywords</div>
                    </div>
                  </div>
                </div>

                {/* Top Competitors */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Competing Domains</h3>
                  <div className="space-y-3">
                    {selectedAnalysis.competitorAnalysis.topDomains.map((domain, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold text-blue-600">#{index + 1}</span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{domain.domain}</div>
                            <div className="text-sm text-gray-500">
                              Positions: {domain.positions.join(', ')}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-gray-900">{domain.count}</div>
                          <div className="text-xs text-gray-500">results</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Search Results */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Search Results</h3>
                  <div className="space-y-4">
                    {selectedAnalysis.results.map((result, index) => (
                      <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                                #{result.position}
                              </span>
                              <h4 className="font-medium text-blue-600 hover:underline">
                                <a href={result.link} target="_blank" rel="noopener noreferrer">
                                  {result.title}
                                </a>
                              </h4>
                            </div>
                            <p className="text-sm text-green-600 mb-1">{result.displayedLink}</p>
                            <p className="text-sm text-gray-600">{result.snippet}</p>
                          </div>
                          <a
                            href={result.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-4 p-2 text-gray-400 hover:text-gray-600"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Related Questions */}
                {selectedAnalysis.relatedQuestions && selectedAnalysis.relatedQuestions.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">People Also Ask</h3>
                    <div className="space-y-3">
                      {selectedAnalysis.relatedQuestions.map((question, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-2">{question.question}</h4>
                          <p className="text-sm text-gray-600 mb-2">{question.snippet}</p>
                          <a
                            href={question.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                          >
                            {question.title}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Insights and Opportunities */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Content Gaps */}
                  <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Content Gaps
                    </h3>
                    <div className="space-y-2">
                      {selectedAnalysis.insights.contentGaps.map((gap, index) => (
                        <div key={index} className="p-3 bg-yellow-50 rounded-lg">
                          <span className="text-sm text-gray-900">{gap}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Opportunities */}
                  <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Opportunities
                    </h3>
                    <div className="space-y-2">
                      {selectedAnalysis.insights.opportunities.map((opportunity, index) => (
                        <div key={index} className="p-3 bg-green-50 rounded-lg">
                          <span className="text-sm text-gray-900">{opportunity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Competitive Strength & Recommendations */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Competitive Analysis</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCompetitiveStrengthColor(selectedAnalysis.insights.competitiveStrength)}`}>
                      {selectedAnalysis.insights.competitiveStrength.charAt(0).toUpperCase() + selectedAnalysis.insights.competitiveStrength.slice(1)} Competition
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Recommended Actions</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {selectedAnalysis.insights.recommendedActions.map((action, index) => (
                        <div key={index} className="p-3 bg-blue-50 rounded-lg">
                          <span className="text-sm text-blue-900">{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Analysis</h3>
                <p className="text-gray-500">Choose a keyword analysis from the list to view detailed competitor insights.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompetitorAnalysis;
