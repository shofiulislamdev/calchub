import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { History, Menu, Moon, Sun } from 'lucide-react';
import AreaCalculator from './components/AreaCalculator.jsx';
import BmiCalculator from './components/BmiCalculator.jsx';
import DataCalculator from './components/DataCalculator.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import LengthCalculator from './components/LengthCalculator.jsx';
import MassCalculator from './components/MassCalculator.jsx';
import ScientificCalculator from './components/ScientificCalculator.jsx';
import Sidebar from './components/Sidebar.jsx';
import StandardCalculator from './components/StandardCalculator.jsx';
import TemperatureCalculator from './components/TemperatureCalculator.jsx';

const HISTORY_STORAGE_KEY = 'calcura_history_v1';
const THEME_STORAGE_KEY = 'calcura_theme_v1';
const MODE_STORAGE_KEY = 'calchub_mode_v1';
const MAX_HISTORY_ITEMS = 40;

function loadStoredHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

function loadStoredMode() {
  try {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (
      saved === 'scientific' ||
      saved === 'bmi' ||
      saved === 'area' ||
      saved === 'data' ||
      saved === 'length' ||
      saved === 'mass' ||
      saved === 'temperature'
    ) {
      return saved;
    }
    return 'standard';
  } catch {
    return 'standard';
  }
}

export default function App() {
  const [mode, setMode] = useState(loadStoredMode);
  const [history, setHistory] = useState(loadStoredHistory);
  const [theme, setTheme] = useState(loadStoredTheme);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileHistoryOpen, setIsMobileHistoryOpen] = useState(false);

  const [recalledStandard, setRecalledStandard] = useState(null);
  const [recalledScientific, setRecalledScientific] = useState(null);
  const [recalledBmi, setRecalledBmi] = useState(null);
  const [recalledArea, setRecalledArea] = useState(null);
  const [recalledData, setRecalledData] = useState(null);
  const [recalledLength, setRecalledLength] = useState(null);
  const [recalledMass, setRecalledMass] = useState(null);
  const [recalledTemp, setRecalledTemp] = useState(null);

  // Sync dark mode class with <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Persist history in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  // Persist selected calculator mode
  useEffect(() => {
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }, [mode]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleSelectMode = useCallback((nextMode) => {
    setMode(nextMode);
    setIsMobileMenuOpen(false);
  }, []);

  const handleAddHistory = useCallback((expression, result, entryMode, extra = {}) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression,
      result,
      mode: entryMode,
      ...extra,
    };
    setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_ITEMS));
  }, []);

  const handleSelectHistory = useCallback((item) => {
    const targetMode =
      item.mode === 'scientific'
        ? 'scientific'
        : item.mode === 'bmi'
          ? 'bmi'
          : item.mode === 'area'
            ? 'area'
            : item.mode === 'data'
              ? 'data'
              : item.mode === 'length'
                ? 'length'
                : item.mode === 'mass'
                  ? 'mass'
                  : item.mode === 'temperature'
                    ? 'temperature'
                    : 'standard';
    setMode(targetMode);
    if (targetMode === 'scientific') {
      setRecalledScientific(item);
    } else if (targetMode === 'bmi') {
      setRecalledBmi(item);
    } else if (targetMode === 'area') {
      setRecalledArea(item);
    } else if (targetMode === 'data') {
      setRecalledData(item);
    } else if (targetMode === 'length') {
      setRecalledLength(item);
    } else if (targetMode === 'mass') {
      setRecalledMass(item);
    } else if (targetMode === 'temperature') {
      setRecalledTemp(item);
    } else {
      setRecalledStandard(item);
    }
    setIsMobileHistoryOpen(false);
  }, []);

  const handleDeleteHistory = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const clearRecalledStandard = useCallback(() => setRecalledStandard(null), []);
  const clearRecalledScientific = useCallback(() => setRecalledScientific(null), []);
  const clearRecalledBmi = useCallback(() => setRecalledBmi(null), []);
  const clearRecalledArea = useCallback(() => setRecalledArea(null), []);
  const clearRecalledData = useCallback(() => setRecalledData(null), []);
  const clearRecalledLength = useCallback(() => setRecalledLength(null), []);
  const clearRecalledMass = useCallback(() => setRecalledMass(null), []);
  const clearRecalledTemp = useCallback(() => setRecalledTemp(null), []);

  return (
    <div className="min-h-screen studio-canvas text-[#0F172A] dark:text-[#F1F5F9] flex flex-col lg:flex-row transition-colors duration-300">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[248px] shrink-0 bg-white/75 dark:bg-[#0F1624]/85 backdrop-blur-md border-r border-[#DCE3EE] dark:border-[#1E293E] p-5 sticky top-0 h-screen overflow-y-auto history-scroll">
        <Sidebar
          activeMode={mode}
          onSelectMode={handleSelectMode}
          theme={theme}
          onToggleTheme={toggleTheme}
          layoutScope="desktop"
        />
      </aside>

      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 bg-white/80 dark:bg-[#0F1624]/85 backdrop-blur-md border-b border-[#DCE3EE] dark:border-[#1E293E]">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open calculator menu"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#334155] dark:text-[#CBD5E1] bg-white/90 dark:bg-[#1A2336] border border-[#DCE3EE] dark:border-[#28354E] cursor-pointer"
          >
            <Menu className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>

          <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0">
            Calc
            <span className="bg-gradient-to-r from-[#2563EB] via-[#059669] to-[#D97706] bg-clip-text text-transparent">
              hub
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileHistoryOpen(true)}
            aria-label="Open calculation history"
            className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-sm font-medium text-[#334155] dark:text-[#CBD5E1] bg-white/90 dark:bg-[#1A2336] border border-[#DCE3EE] dark:border-[#28354E] cursor-pointer whitespace-nowrap shrink-0"
          >
            <History className="w-4 h-4" strokeWidth={1.8} />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#334155] dark:text-[#CBD5E1] bg-white/90 dark:bg-[#1A2336] border border-[#DCE3EE] dark:border-[#28354E] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] text-[#93C5FD]" strokeWidth={1.8} />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 xl:px-10 py-6 lg:py-8">
        <div className="w-full max-w-5xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* Active Calculator Chassis */}
          <section
            aria-label={
              mode === 'scientific'
                ? 'Scientific calculator'
                : mode === 'bmi'
                  ? 'BMI calculator'
                  : mode === 'area'
                    ? 'Area calculator'
                    : mode === 'data'
                      ? 'Data calculator'
                      : mode === 'length'
                        ? 'Length calculator'
                        : mode === 'mass'
                          ? 'Mass calculator'
                          : mode === 'temperature'
                            ? 'Temperature calculator'
                            : 'Standard calculator'
            }
            className="w-full max-w-[480px] mx-auto xl:mx-0 xl:max-w-none xl:col-span-7 rounded-[28px] bg-white/95 dark:bg-[#131A29]/95 backdrop-blur-sm border border-[#DDE5F0] dark:border-[#243045] shadow-[0_24px_60px_-24px_rgba(30,58,138,0.16)] dark:shadow-[0_28px_68px_-24px_rgba(0,0,0,0.72)] p-5 sm:p-6 flex flex-col justify-between"
          >
            {/* Keep all calculators mounted so switching preserves entered values */}
            <div className="flex-1 flex flex-col">
              <motion.div
                initial={false}
                animate={
                  mode === 'standard'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'standard' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <StandardCalculator
                  isActive={mode === 'standard'}
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledStandard}
                  onRecallConsumed={clearRecalledStandard}
                />
              </motion.div>
              <motion.div
                initial={false}
                animate={
                  mode === 'scientific'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'scientific' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <ScientificCalculator
                  isActive={mode === 'scientific'}
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledScientific}
                  onRecallConsumed={clearRecalledScientific}
                />
              </motion.div>
              <motion.div
                initial={false}
                animate={
                  mode === 'bmi'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'bmi' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <BmiCalculator
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledBmi}
                  onRecallConsumed={clearRecalledBmi}
                />
              </motion.div>
              <motion.div
                initial={false}
                animate={
                  mode === 'area'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'area' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <AreaCalculator
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledArea}
                  onRecallConsumed={clearRecalledArea}
                />
              </motion.div>
              <motion.div
                initial={false}
                animate={
                  mode === 'data'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'data' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <DataCalculator
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledData}
                  onRecallConsumed={clearRecalledData}
                />
              </motion.div>
              <motion.div
                initial={false}
                animate={
                  mode === 'length'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'length' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <LengthCalculator
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledLength}
                  onRecallConsumed={clearRecalledLength}
                />
              </motion.div>
              <motion.div
                initial={false}
                animate={
                  mode === 'mass'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'mass' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <MassCalculator
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledMass}
                  onRecallConsumed={clearRecalledMass}
                />
              </motion.div>
              <motion.div
                initial={false}
                animate={
                  mode === 'temperature'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'temperature' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <TemperatureCalculator
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledTemp}
                  onRecallConsumed={clearRecalledTemp}
                />
              </motion.div>
            </div>
          </section>

          {/* Desktop Shared History Rail */}
          <aside
            aria-label="Calculation history"
            className="hidden xl:flex xl:col-span-5 w-full rounded-[28px] bg-white/80 dark:bg-[#131A29]/82 backdrop-blur-sm border border-[#DDE5F0] dark:border-[#243045] shadow-[0_18px_46px_-26px_rgba(30,58,138,0.14)] dark:shadow-[0_24px_56px_-26px_rgba(0,0,0,0.6)] p-6 flex-col sticky top-8"
          >
            <HistoryPanel
              history={history}
              onSelectEntry={handleSelectHistory}
              onDeleteEntry={handleDeleteHistory}
              onClearHistory={handleClearHistory}
            />
          </aside>

          {/* Tablet-only inline History button / panel */}
          <div className="hidden lg:flex xl:hidden w-full max-w-[480px] mx-auto justify-center">
            <button
              type="button"
              onClick={() => setIsMobileHistoryOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#334155] dark:text-[#CBD5E1] bg-white/80 dark:bg-[#131A29]/85 border border-[#DCE3EE] dark:border-[#243045] hover:bg-white dark:hover:bg-[#1A2336] transition-colors cursor-pointer"
            >
              <History className="w-4 h-4" strokeWidth={1.8} />
              <span>View history{history.length > 0 ? ` (${history.length})` : ''}</span>
            </button>
          </div>
        </div>
      </main>

      {/* Mobile Slide-In Left Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.button
              type="button"
              aria-label="Close menu backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/40 dark:bg-black/60 backdrop-blur-[2px] cursor-pointer"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="relative z-10 w-[272px] max-w-[82vw] h-full bg-white dark:bg-[#0F1624] border-r border-[#DCE3EE] dark:border-[#1E293E] p-5 shadow-2xl overflow-y-auto history-scroll"
            >
              <Sidebar
                activeMode={mode}
                onSelectMode={handleSelectMode}
                theme={theme}
                onToggleTheme={toggleTheme}
                layoutScope="mobile"
                onCloseMobile={() => setIsMobileMenuOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile / Tablet Slide-Up History Drawer */}
      <AnimatePresence>
        {isMobileHistoryOpen && (
          <div className="fixed inset-0 z-50 xl:hidden flex flex-col justify-end">
            <motion.button
              type="button"
              aria-label="Close history backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileHistoryOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/40 dark:bg-black/60 backdrop-blur-[2px] cursor-pointer"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="relative z-10 max-h-[75vh] bg-white dark:bg-[#131A29] border-t border-[#DCE3EE] dark:border-[#243045] rounded-t-3xl px-6 pt-3 pb-6 flex flex-col shadow-2xl"
            >
              <div className="w-10 h-1 rounded-full bg-[#CBD5E1] dark:bg-[#334155] mx-auto mb-4 shrink-0" />
              <HistoryPanel
                history={history}
                onSelectEntry={handleSelectHistory}
                onDeleteEntry={handleDeleteHistory}
                onClearHistory={handleClearHistory}
                onCloseMobile={() => setIsMobileHistoryOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
