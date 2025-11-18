import { useState } from 'react';
import { Play, Check, X, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  testServerConnection,
  testSerpAnalysis,
  testKeywordClustering,
  testTopicGaps,
  testGenerateTopics,
  testGenerateContent,
  testPublishBlog,
  runAllTests,
  logApiConfig,
  getApiConfig
} from '../utils/apiDebug';

const ApiTestPage = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({});
  const [selectedTest, setSelectedTest] = useState(null);

  const tests = [
    {
      id: 'connection',
      name: 'Server Connection',
      description: 'Test if backend server is reachable',
      fn: testServerConnection
    },
    {
      id: 'serp',
      name: 'SERP Analysis',
      description: 'Test SERP analysis endpoint',
      fn: testSerpAnalysis
    },
    {
      id: 'clustering',
      name: 'Keyword Clustering',
      description: 'Test keyword clustering endpoint',
      fn: testKeywordClustering
    },
    {
      id: 'gaps',
      name: 'Topic Gaps',
      description: 'Test topic gap identification endpoint',
      fn: testTopicGaps
    },
    {
      id: 'topics',
      name: 'Generate Topics',
      description: 'Test topic generation endpoint',
      fn: testGenerateTopics
    },
    {
      id: 'content',
      name: 'Generate Content',
      description: 'Test content generation endpoint',
      fn: testGenerateContent
    },
    {
      id: 'publish',
      name: 'Publish Blog',
      description: 'Test blog publishing endpoint',
      fn: testPublishBlog
    }
  ];

  const handleRunTest = async (test) => {
    setLoading(true);
    try {
      const result = await test.fn();
      setResults(prev => ({
        ...prev,
        [test.id]: result
      }));
      setSelectedTest(test.id);
      
      if (result.success) {
        toast.success(`${test.name} passed!`);
      } else {
        toast.error(`${test.name} failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Test error:', error);
      toast.error('Test execution failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRunAllTests = async () => {
    setLoading(true);
    try {
      const allResults = await runAllTests();
      setResults(allResults);
      toast.success('All tests completed!');
    } catch (error) {
      console.error('Tests error:', error);
      toast.error('Tests execution failed');
    } finally {
      setLoading(false);
    }
  };

  const config = getApiConfig();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">API Connection Test</h1>
          <p className="text-gray-600 mt-2">Test server connection and workflow endpoints</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Configuration */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">API Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-600 mb-1">Base URL</p>
              <p className="text-sm font-mono text-gray-900 break-all">{config.baseUrl}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-600 mb-1">API URL</p>
              <p className="text-sm font-mono text-gray-900 break-all">{config.apiUrl}</p>
            </div>
            <div className={`p-4 rounded-lg border ${config.hasToken ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <p className={`text-xs mb-1 ${config.hasToken ? 'text-green-600' : 'text-red-600'}`}>
                Auth Token
              </p>
              <p className={`text-sm font-medium ${config.hasToken ? 'text-green-900' : 'text-red-900'}`}>
                {config.token}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              logApiConfig();
              toast.success('API config logged to console');
            }}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            Log Config to Console
          </button>
        </div>

        {/* Tests */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Test List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Tests</h2>
              
              <button
                onClick={handleRunAllTests}
                disabled={loading}
                className="w-full mb-4 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Run All Tests
                  </>
                )}
              </button>

              <div className="space-y-2">
                {tests.map((test) => (
                  <button
                    key={test.id}
                    onClick={() => handleRunTest(test)}
                    disabled={loading}
                    className={`w-full text-left p-3 rounded-lg border-2 transition ${
                      selectedTest === test.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{test.name}</p>
                        <p className="text-xs text-gray-600">{test.description}</p>
                      </div>
                      {results[test.id] && (
                        results[test.id].success ? (
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                        ) : (
                          <X className="w-5 h-5 text-red-600 flex-shrink-0" />
                        )
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            {selectedTest ? (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  {tests.find(t => t.id === selectedTest)?.name} - Results
                </h2>

                {results[selectedTest] ? (
                  <div className="space-y-4">
                    <div className={`p-4 rounded-lg border-2 ${
                      results[selectedTest].success
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <p className={`font-semibold ${
                        results[selectedTest].success
                          ? 'text-green-900'
                          : 'text-red-900'
                      }`}>
                        {results[selectedTest].success ? '✅ PASSED' : '❌ FAILED'}
                      </p>
                    </div>

                    {results[selectedTest].error && (
                      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-sm font-medium text-red-900 mb-2">Error:</p>
                        <p className="text-sm text-red-800 font-mono break-all">
                          {results[selectedTest].error}
                        </p>
                      </div>
                    )}

                    {results[selectedTest].data && (
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-sm font-medium text-gray-900 mb-2">Response Data:</p>
                        <pre className="text-xs text-gray-700 overflow-auto max-h-96 bg-white p-3 rounded border border-gray-300">
                          {JSON.stringify(results[selectedTest].data, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-600">Click "Run All Tests" or select a test to see results</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <Play className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Test Selected</h3>
                <p className="text-gray-600">Click "Run All Tests" or select a test to see results</p>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        {Object.keys(results).length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-600 mb-1">Total Tests</p>
                <p className="text-2xl font-bold text-blue-900">{Object.keys(results).length}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-600 mb-1">Passed</p>
                <p className="text-2xl font-bold text-green-900">
                  {Object.values(results).filter(r => r.success).length}
                </p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm text-red-600 mb-1">Failed</p>
                <p className="text-2xl font-bold text-red-900">
                  {Object.values(results).filter(r => !r.success).length}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiTestPage;
