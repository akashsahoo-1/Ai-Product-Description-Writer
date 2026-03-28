import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, googleProvider } from './firebase';
import LoginScreen from './components/LoginScreen';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import ResultsPanel from './components/ResultsPanel';
import HistorySidebar from './components/HistorySidebar';
import { ParticleField, ProgressBar } from './components/UIEffects';
import { generateProductCopy } from './claudeApi';

const HISTORY_KEY = 'ai_product_writer_history';
const MAX_HISTORY = 10;

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); }
  catch { return []; }
}
function saveHistory(h) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, MAX_HISTORY)));
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [showHistory, setShowHistory] = useState(false);
  const [options, setOptions] = useState({ tone: 'Professional', language: 'English' });

  useEffect(() => {
    if (!auth) { setAuthLoading(false); return; }
    const unsub = auth.onAuthStateChanged((u) => { setUser(u); setAuthLoading(false); });
    return unsub;
  }, []);

  const handleLogin = async () => {
    try { await auth.signInWithPopup(googleProvider); }
    catch (e) { console.error('Login error:', e); alert('Login failed: ' + e.message); }
  };

  const handleLogout = async () => {
    await auth.signOut();
    setResult(null);
  };

  const handleGenerate = async (inputData) => {
    setGenerating(true);
    setError(null);
    setResult(null);
    try {
      const data = await generateProductCopy({ ...inputData, ...options });
      setResult(data);
      const entry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        input: inputData,
        options,
        result: data,
      };
      const newHistory = [entry, ...history].slice(0, MAX_HISTORY);
      setHistory(newHistory);
      saveHistory(newHistory);
    } catch (e) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleLoadHistory = (entry) => {
    setResult(entry.result);
    setOptions(entry.options);
    setShowHistory(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  // ── Auth loading spinner ──────────────────────────────────
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#06080f]">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center"
            animate={{ boxShadow: ['0 0 20px rgba(245,158,11,0.3)', '0 0 40px rgba(245,158,11,0.7)', '0 0 20px rgba(245,158,11,0.3)'] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-xl">✦</span>
          </motion.div>
          <motion.p
            className="text-gray-600 font-mono text-xs"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            Initializing...
          </motion.p>
        </div>
      </div>
    );
  }

  if (!user) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen flex flex-col bg-[#06080f] bg-grid relative">
      {/* Particle background */}
      <ParticleField />

      {/* Top progress bar during generation */}
      <ProgressBar active={generating} />

      <Header
        user={user}
        onLogout={handleLogout}
        historyCount={history.length}
        onToggleHistory={() => setShowHistory(!showHistory)}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 gap-8 flex flex-col lg:flex-row relative z-10">
        {/* Left column — input */}
        <motion.div
          className="w-full lg:w-[440px] flex-shrink-0"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="card sticky top-24">
            <InputPanel
              options={options}
              setOptions={setOptions}
              onGenerate={handleGenerate}
              generating={generating}
            />
          </div>
        </motion.div>

        {/* Right column — results */}
        <motion.div
          className="flex-1 min-w-0"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        >
          <AnimatePresence mode="wait">
            {!result && !generating && !error && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <EmptyState />
              </motion.div>
            )}

            {error && !generating && (
              <motion.div
                key="error"
                className="card border-red-900/40 bg-red-950/10"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-red-400 text-xl">⚠</span>
                  <div>
                    <p className="text-red-300 font-semibold text-sm mb-1">Generation failed</p>
                    <p className="text-red-400/80 font-mono text-xs">{error}</p>
                  </div>
                </div>
              </motion.div>
            )}

            {generating && (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <SkeletonLoader />
              </motion.div>
            )}

            {result && !generating && (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ResultsPanel result={result} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      <AnimatePresence>
        {showHistory && (
          <HistorySidebar
            history={history}
            onLoad={handleLoadHistory}
            onClear={handleClearHistory}
            onClose={() => setShowHistory(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Empty state ────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center gap-5">
      <motion.div
        className="relative"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="w-24 h-24 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-5xl"
          style={{ boxShadow: '0 0 40px rgba(245,158,11,0.08)' }}
        >
          ✨
        </div>
        {/* Orbiting dots */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-amber-400/40"
            style={{
              top: '50%', left: '50%',
              marginTop: -4, marginLeft: -4,
            }}
            animate={{ rotate: 360 }}
            transition={{
              duration: 4 + i * 1.5,
              delay: i * 0.8,
              repeat: Infinity,
              ease: 'linear',
            }}
            transformTemplate={({ rotate }) =>
              `rotate(${rotate}) translateX(${52 + i * 14}px)`
            }
          />
        ))}
      </motion.div>
      <div>
        <motion.p
          className="font-syne font-bold text-gray-200 text-2xl"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Ready to generate
        </motion.p>
        <motion.p
          className="text-gray-600 text-sm mt-2 font-mono max-w-xs"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          Fill in product details on the left and click Generate Copy
        </motion.p>
      </div>
      <motion.div
        className="flex items-center gap-6 mt-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {['SEO Copy', 'Social Ads', 'Meta Tags', 'AI Insights'].map((feat, i) => (
          <div key={feat} className="flex flex-col items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500/40" />
            <span className="text-gray-700 text-[10px] font-mono">{feat}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// ── Skeleton loader ────────────────────────────────────────
function SkeletonLoader() {
  const cards = [
    { lines: [{ w: 'w-20', h: 'h-3' }, { w: 'w-3/4', h: 'h-5' }, { w: 'w-1/2', h: 'h-3' }] },
    { lines: [{ w: 'w-24', h: 'h-3' }, { w: 'w-full', h: 'h-4' }, { w: 'w-5/6', h: 'h-4' }] },
    { lines: [{ w: 'w-32', h: 'h-3' }, { w: 'w-full', h: 'h-3' }, { w: 'w-full', h: 'h-3' }, { w: 'w-4/5', h: 'h-3' }] },
    { lines: [{ w: 'w-28', h: 'h-3' }, { w: 'w-full', h: 'h-10' }] },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Generating status banner */}
      <motion.div
        className="card border-amber-500/20 bg-amber-500/5 flex items-center gap-3"
        animate={{ borderColor: ['rgba(245,158,11,0.1)', 'rgba(245,158,11,0.35)', 'rgba(245,158,11,0.1)'] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <motion.div
          className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full flex-shrink-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
        />
        <div>
          <p className="text-amber-300 text-sm font-semibold">AI is writing your copy...</p>
          <p className="text-amber-500/60 text-xs font-mono mt-0.5">Llama 3.3 · Generating 6 sections</p>
        </div>
      </motion.div>

      {cards.map((card, ci) => (
        <motion.div
          key={ci}
          className="card flex flex-col gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: ci * 0.12 }}
        >
          {card.lines.map((line, li) => (
            <div key={li} className={`${line.h} ${line.w} shimmer`} />
          ))}
        </motion.div>
      ))}

      <div className="grid grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <motion.div
            key={i}
            className="card flex flex-col gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          >
            <div className="h-3 w-16 shimmer" />
            <div className="h-12 w-full shimmer" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
