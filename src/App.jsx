import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { History, Moon, Sun } from 'lucide-react';
import AreaCalculator from './components/AreaCalculator.jsx';
import BmiCalculator from './components/BmiCalculator.jsx';
import DataCalculator from './components/DataCalculator.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import LengthCalculator from './components/LengthCalculator.jsx';
import MassCalculator from './components/MassCalculator.jsx';
import ScientificCalculator from './components/ScientificCalculator.jsx';
import StandardCalculator from './components/StandardCalculator.jsx';
import TemperatureCalculator from './components/TemperatureCalculator.jsx';

const HISTORY_STORAGE_KEY = 'calcura_history_v1';
const THEME_STORAGE_KEY = 'calcura_theme_v1';
const MODE_STORAGE_KEY = 'calchub_mode_v1';
const MAX_HISTORY_ITEMS = 40;

const MODES = [
  { id: 'standard', label: 'Standard', activeClass: 'text-[#1D4ED8] dark:text-[#60A5FA]' },
  { id: 'scientific', label: 'Scientific', activeClass: 'text-[#4F46E5] dark:text-[#818CF8]' },
  { id: 'bmi', label: 'BMI', activeClass: 'text-[#059669] dark:text-[#34D399]' },
  { id: 'area', label: 'Area', activeClass: 'text-[#0284C7] dark:text-[#38BDF8]' },
  { id: 'data', label: 'Data', activeClass: 'text-[#4338CA] dark:text-[#A5B4FC]' },
  { id: 'length', label: 'Length', activeClass: 'text-[#0D9488] dark:text-[#2DD4BF]' },
  { id: 'mass', label: 'Mass', activeClass: 'text-[#D97706] dark:text-[#FBBF24]' },
  { id: 'temperature', label: 'Temp', activeClass: 'text-[#E11D48] dark:text-[#FB7185]' },
];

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
    <div className="min-h-screen studio-canvas text-[#111827] dark:text-[#F0F3F6] flex flex-col transition-colors duration-300">
      {/* Clean single-row header */}
      <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-4">
        <span className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0">
          Calc
          <span className="bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#0D9488] bg-clip-text text-transparent">
            hub
          </span>
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileHistoryOpen(true)}
            aria-label="Open calculation history"
            className="lg:hidden inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-sm font-medium text-[#374151] dark:text-[#CBD5E1] bg-white/80 dark:bg-[#161B22]/90 border border-[#E5E7EB] dark:border-[#28303D] hover:bg-white dark:hover:bg-[#1E2530] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <History className="w-4 h-4" strokeWidth={1.8} />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#374151] dark:text-[#CBD5E1] bg-white/80 dark:bg-[#161B22]/90 border border-[#E5E7EB] dark:border-[#28303D] hover:bg-white dark:hover:bg-[#1E2530] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60"
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === 'dark' ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                >
                  <Sun className="w-[18px] h-[18px]" strokeWidth={1.8} />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                >
                  <Moon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* Main workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 pt-4 pb-10 flex flex-col items-center justify-center">
        {/* Interactive Mode Switcher */}
        <div
          className="inline-flex items-center p-1 rounded-2xl bg-white/70 dark:bg-[#131A29]/85 backdrop-blur-md border border-[#DCE3EE] dark:border-[#243045] shadow-[0_6px_20px_-10px_rgba(30,58,138,0.12)] mb-6 max-w-full overflow-x-auto history-scroll"
          role="tablist"
          aria-label="Calculator mode"
        >
          {MODES.map((tab) => {
            const isSelected = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setMode(tab.id)}
                className={[
                  'relative px-3 sm:px-4.5 py-2 rounded-xl text-[13px] sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60',
                  isSelected
                    ? `font-semibold ${tab.activeClass}`
                    : 'font-medium text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]',
                ].join(' ')}
              >
                {isSelected && (
                  <motion.span
                    layoutId="calculator-mode-thumb"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 bg-white dark:bg-[#1F293D] rounded-xl shadow-[0_2px_8px_-2px_rgba(30,58,138,0.14)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.4)] border border-[#E2E8F0]/90 dark:border-[#2E3C56]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch justify-items-center">
          {/* Primary Calculator Chassis */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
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
            className={[
              'w-full lg:max-w-none lg:col-span-7 rounded-[28px] bg-white/95 dark:bg-[#131A29]/95 backdrop-blur-sm border border-[#DDE5F0] dark:border-[#243045] shadow-[0_24px_60px_-24px_rgba(30,58,138,0.16)] dark:shadow-[0_28px_68px_-24px_rgba(0,0,0,0.72)] p-5 sm:p-6 flex flex-col justify-between transition-[max-width] duration-200',
              mode === 'scientific' ? 'max-w-[460px]' : 'max-w-[440px]',
            ].join(' ')}
          >
            {/* Keep all calculators mounted so switching modes preserves work */}
            <div className="flex-1 flex flex-col">
              <motion.div
                initial={false}
                animate={
                  mode === 'standard'
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.99 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className={mode === 'temperature' ? 'flex-1 flex flex-col' : 'hidden'}
              >
                <TemperatureCalculator
                  onAddHistory={handleAddHistory}
                  recalledEntry={recalledTemp}
                  onRecallConsumed={clearRecalledTemp}
                />
              </motion.div>
            </div>
          </motion.section>

          {/* Desktop History Rail */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Calculation history"
            className="hidden lg:flex lg:col-span-5 w-full rounded-[28px] bg-white/80 dark:bg-[#131A29]/82 backdrop-blur-sm border border-[#DDE5F0] dark:border-[#243045] shadow-[0_18px_46px_-26px_rgba(30,58,138,0.14)] dark:shadow-[0_24px_56px_-26px_rgba(0,0,0,0.6)] p-6 flex-col"
          >
            <HistoryPanel
              history={history}
              onSelectEntry={handleSelectHistory}
              onDeleteEntry={handleDeleteHistory}
              onClearHistory={handleClearHistory}
            />
          </motion.aside>
        </div>
      </main>

      {/* Mobile slide-up history sheet */}
      <AnimatePresence>
        {isMobileHistoryOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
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
              className="relative z-10 max-h-[75vh] bg-white dark:bg-[#161B22] border-t border-[#E2E6EC] dark:border-[#28303D] rounded-t-3xl px-6 pt-3 pb-6 flex flex-col shadow-2xl"
            >
              <div className="w-10 h-1 rounded-full bg-[#D1D5DB] dark:bg-[#334155] mx-auto mb-4 shrink-0" />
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
