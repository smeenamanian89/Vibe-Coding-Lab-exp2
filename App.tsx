
import React, { useState, useCallback, useRef } from 'react';
import { extractInsights } from './services/geminiService';
import MarkdownRenderer from './components/MarkdownRenderer';

const SAMPLE_RESEARCH_TEXT = `
## Enhancing Product Feature Prioritization with AI-driven User Feedback Analysis

**Abstract:** This paper investigates the application of advanced AI models, specifically natural language processing (NLP) and sentiment analysis, to revolutionize the process of product feature prioritization. Traditional methods often rely on manual review of user feedback, stakeholder interviews, and intuition, which can be time-consuming, biased, and miss subtle signals in large datasets. We propose an AI-driven framework that automatically ingests unstructured feedback from diverse sources (e.g., app store reviews, support tickets, social media, surveys), identifies emerging themes, quantifies user sentiment, and correlates these insights with product usage data. This system generates a dynamic, data-backed prioritization score for potential features, enabling product managers to make more informed decisions. Preliminary results from a pilot program on a SaaS platform demonstrate a 25% increase in the velocity of feature delivery and a significant improvement in user satisfaction for features prioritized using the AI insights. Challenges include the need for domain-specific model training, mitigating algorithmic bias in sentiment interpretation, and integrating the AI output seamlessly into existing product management workflows. Future work will explore real-time feedback loops and predictive modeling for future market demands.
`;

const App: React.FC = () => {
  const [researchText, setResearchText] = useState<string>('');
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Use a ref for the textarea to allow focusing
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleExtractInsights = useCallback(async () => {
    if (!researchText.trim()) {
      setError('Please paste some research text to extract insights.');
      return;
    }

    setLoading(true);
    setError(null);
    setInsights(''); // Clear previous insights

    try {
      const extracted = await extractInsights(researchText);
      setInsights(extracted);
    } catch (err: any) {
      console.error('Failed to extract insights:', err);
      setError(err.message || 'An unexpected error occurred while extracting insights.');
    } finally {
      setLoading(false);
    }
  }, [researchText]);

  const handleClear = useCallback(() => {
    setResearchText('');
    setInsights('');
    setError(null);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleLoadSample = useCallback(() => {
    setResearchText(SAMPLE_RESEARCH_TEXT.trim());
    setInsights('');
    setError(null);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-5xl text-center py-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-primary-blue drop-shadow-lg mb-4">
          Latent Insight Extractor
        </h1>
        <p className="text-lg sm:text-xl text-medium-gray max-w-3xl mx-auto">
          Uncover hidden research directions, missing experiments, and speculative frontiers from your research texts.
        </p>
      </header>

      <main className="w-full max-w-5xl flex flex-col lg:flex-row gap-6 lg:gap-8 flex-grow">
        {/* Input Section */}
        <section className="flex flex-col flex-1 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-semibold text-dark-gray mb-4">Input Research Text</h2>
          <textarea
            ref={textareaRef}
            className="flex-grow w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-blue focus:border-transparent outline-none resize-y min-h-[200px] lg:min-h-[400px]"
            placeholder="Paste your research abstract, paper, blog post, or technical note here..."
            value={researchText}
            onChange={(e) => setResearchText(e.target.value)}
            disabled={loading}
            aria-label="Research text input"
          ></textarea>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mt-4" role="alert">
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          <div className="mt-6 flex justify-end space-x-4 sticky bottom-0 bg-white pt-4 pb-2 -mx-6 px-6 rounded-b-xl border-t border-gray-200">
            <button
              onClick={handleLoadSample}
              className="px-6 py-3 bg-indigo-100 text-indigo-700 rounded-lg shadow-md hover:bg-indigo-200 transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-400"
              disabled={loading}
            >
              Load Sample
            </button>
            <button
              onClick={handleClear}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg shadow-md hover:bg-gray-300 transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-gray-400"
              disabled={loading}
            >
              Clear
            </button>
            <button
              onClick={handleExtractInsights}
              className="px-6 py-3 bg-primary-blue text-white rounded-lg shadow-md hover:bg-blue-700 transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-blue"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Extracting...
                </span>
              ) : (
                'Extract Insights'
              )}
            </button>
          </div>
        </section>

        {/* Output Section */}
        <section className="flex flex-col flex-1 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-semibold text-dark-gray mb-4">Extracted Insights</h2>
          <div className="flex-grow w-full p-4 border border-gray-300 rounded-lg bg-light-gray overflow-y-auto max-h-[500px] lg:max-h-[unset]">
            {insights ? (
              <MarkdownRenderer content={insights} className="prose-lg max-w-none" />
            ) : (
              <p className="text-medium-gray italic">
                {loading ? 'Insights are being generated...' : 'Insights will appear here after extraction.'}
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;