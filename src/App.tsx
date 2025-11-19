import { useState } from 'react';
import { Background } from './components/Background';
import { InputForm } from './components/InputForm';
import { BentoGrid } from './components/BentoGrid';
import { ThemeToggle } from './components/ThemeToggle';
import { fetchArxivPaper } from './lib/arxiv';
import { analyzePaper, expandCard } from './lib/gemini';
import type { PaperAnalysis } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';

function App() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemini-flash-latest');
  const [paperContent, setPaperContent] = useState('');

  const [analysis, setAnalysis] = useState<PaperAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [loadingCardId, setLoadingCardId] = useState<string | null>(null);

  const handleAnalyze = async (key: string, selectedModel: string, url: string) => {
    setApiKey(key);
    setModel(selectedModel);
    setIsLoading(true);
    setError(null);

    try {
      // 1. Fetch Paper
      const paper = await fetchArxivPaper(url);
      setPaperContent(paper.content);

      // 2. Analyze with Gemini
      const result = await analyzePaper(key, selectedModel, paper.content);

      // Add unique IDs if missing (though prompt asks for them)
      const cardsWithIds = result.cards.map((card, i) => ({
        ...card,
        id: card.id || `card-${i}`,
      }));

      setAnalysis({ ...result, cards: cardsWithIds });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExpand = async (id: string) => {
    setExpandedCardId(id);

    if (!analysis) return;

    const cardIndex = analysis.cards.findIndex(c => c.id === id);
    if (cardIndex === -1) return;

    const card = analysis.cards[cardIndex];

    // If already has detail, do nothing
    if (card.detailedContent) return;

    setLoadingCardId(id);
    try {
      const detail = await expandCard(apiKey, model, paperContent, card.promptForDetail);

      // Update state with new detail
      const newCards = [...analysis.cards];
      newCards[cardIndex] = { ...card, detailedContent: detail };
      setAnalysis({ ...analysis, cards: newCards });
    } catch (err) {
      console.error("Failed to expand card:", err);
      // Optionally show error in card
    } finally {
      setLoadingCardId(null);
    }
  };

  const handleClose = () => {
    setExpandedCardId(null);
  };

  const handleReset = () => {
    setAnalysis(null);
    setPaperContent('');
    setError(null);
  };

  return (
    <div className="min-h-screen text-gray-900 dark:text-white font-sans transition-colors duration-500">
      <Background />
      <ThemeToggle />

      <main className="container mx-auto px-4 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {!analysis ? (
            <motion.div
              key="input"
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[80vh]"
            >
              <InputForm onSubmit={handleAnalyze} isLoading={isLoading} />
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-xl border border-red-200 dark:border-red-800 max-w-md text-center"
                >
                  {error}
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md p-6 rounded-3xl border border-gray-200 dark:border-neutral-800 shadow-sm">
                <div>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 mb-2 transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Back to Search
                  </button>
                  <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {analysis.title}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-3xl">
                    {analysis.overview}
                  </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-full text-blue-700 dark:text-blue-300 text-sm font-medium">
                  <BookOpen size={16} />
                  <span>{analysis.cards.length} Key Insights</span>
                </div>
              </header>

              <BentoGrid
                cards={analysis.cards}
                expandedCardId={expandedCardId}
                onExpand={handleExpand}
                onClose={handleClose}
                loadingCardId={loadingCardId}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
