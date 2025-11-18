import { useState } from 'react';
import { ChevronRight, CheckCircle, Circle } from 'lucide-react';
import toast from 'react-hot-toast';

// Import workflow pages
import SerpAnalysisPage from './SerpAnalysisPage';
import KeywordClusteringPage from './KeywordClusteringPage';
import TopicGapPage from './TopicGapPage';
import GenerateContentPage from './GenerateContentPage';
import MonitorPage from './MonitorPage';

const WorkflowPage = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [workflowData, setWorkflowData] = useState({
    serpAnalysis: null,
    keywordClusters: null,
    topicGaps: null,
    generatedContent: null
  });

  const steps = [
    {
      id: 'serp',
      title: 'SERP Analysis',
      description: 'Analyze search results and competitor landscape',
      icon: '🔍',
      component: SerpAnalysisPage
    },
    {
      id: 'clustering',
      title: 'Keyword Clustering',
      description: 'Group related keywords semantically',
      icon: '📊',
      component: KeywordClusteringPage
    },
    {
      id: 'gaps',
      title: 'Topic Gaps',
      description: 'Identify content opportunities',
      icon: '🎯',
      component: TopicGapPage
    },
    {
      id: 'generate',
      title: 'Generate Content',
      description: 'Create AI-powered blog content',
      icon: '✨',
      component: GenerateContentPage
    },
    {
      id: 'monitor',
      title: 'Monitor & Feedback',
      description: 'Track performance and collect feedback',
      icon: '📈',
      component: MonitorPage
    }
  ];

  const handleStepComplete = (stepData) => {
    const stepKey = `${steps[currentStep].id}Data`;
    setWorkflowData({
      ...workflowData,
      [stepKey]: stepData
    });

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      toast.success(`${steps[currentStep].title} completed!`);
    } else {
      toast.success('Workflow completed!');
    }
  };

  const CurrentComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Workflow Progress */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Blog Speed Workflow</h1>
              <p className="text-gray-600">Step {currentStep + 1} of {steps.length}</p>
            </div>
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
              ← Back
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => idx < currentStep && setCurrentStep(idx)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                    idx === currentStep
                      ? 'bg-blue-100 text-blue-900 border-2 border-blue-500'
                      : idx < currentStep
                      ? 'bg-green-100 text-green-900 border-2 border-green-500 cursor-pointer hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 border-2 border-gray-300'
                  }`}
                >
                  <span className="text-lg">{step.icon}</span>
                  <span className="text-sm font-medium hidden sm:inline">{step.title}</span>
                  {idx < currentStep && <CheckCircle className="w-4 h-4" />}
                </button>

                {idx < steps.length - 1 && (
                  <ChevronRight className={`w-5 h-5 flex-shrink-0 ${
                    idx < currentStep ? 'text-green-500' : 'text-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="py-8">
        <CurrentComponent
          onComplete={handleStepComplete}
          serpData={workflowData.serpData}
          clusterData={workflowData.clusteringData}
          gapData={workflowData.gapsData}
        />
      </div>

      {/* Workflow Summary Sidebar */}
      <div className="fixed right-0 top-0 h-screen w-80 bg-white shadow-lg border-l overflow-y-auto hidden xl:block pt-24">
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Workflow Summary</h3>
            <div className="space-y-3">
              {steps.map((step, idx) => (
                <div
                  key={step.id}
                  className={`p-3 rounded-lg border-2 transition ${
                    idx === currentStep
                      ? 'border-blue-500 bg-blue-50'
                      : idx < currentStep
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-lg mt-1">{step.icon}</div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{step.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{step.description}</p>
                      {idx < currentStep && (
                        <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Completed
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Data Summary */}
          <div className="pt-6 border-t">
            <h4 className="font-semibold text-gray-900 mb-3">Data Collected</h4>
            <div className="space-y-2 text-sm">
              {workflowData.serpData && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>SERP Analysis</span>
                </div>
              )}
              {workflowData.clusteringData && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Keyword Clusters</span>
                </div>
              )}
              {workflowData.gapsData && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Topic Gaps</span>
                </div>
              )}
              {workflowData.generatedContent && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Generated Content</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="pt-6 border-t space-y-2">
            <button
              onClick={() => setCurrentStep(0)}
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Start Over
            </button>
            <button
              onClick={() => window.history.back()}
              className="w-full px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Exit Workflow
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Step Indicator */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t xl:hidden">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => currentStep > 0 && setCurrentStep(currentStep - 1)}
            disabled={currentStep === 0}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            ← Previous
          </button>
          <span className="text-sm font-medium text-gray-600">
            {currentStep + 1} / {steps.length}
          </span>
          <button
            onClick={() => currentStep < steps.length - 1 && setCurrentStep(currentStep + 1)}
            disabled={currentStep === steps.length - 1}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkflowPage;
