import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Delete, History, Moon, Sun } from 'lucide-react';
import CalcButton from './components/CalcButton.jsx';
import Display from './components/Display.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import {
  canAppendDigit,
  computeBinary,
  formatExpression,
  numberToRawString,
} from './utils/calculatorEngine.js';

const HISTORY_STORAGE_KEY = 'calcura_history_v1';
const THEME_STORAGE_KEY = 'calcura_theme_v1';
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

export default function App() {
  const [displayValue, setDisplayValue] = useState('0');
  const [firstOperand, setFirstOperand] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [expression, setExpression] = useState('');
  const [hasError, setHasError] = useState(false);
  const [errorShakeCount, setErrorShakeCount] = useState(0);
  const [resultKey, setResultKey] = useState(0);
  const [lastOperation, setLastOperation] = useState(null);

  const [history, setHistory] = useState(loadStoredHistory);
  const [theme, setTheme] = useState(loadStoredTheme);
  const [isMobileHistoryOpen, setIsMobileHistoryOpen] = useState(false);
  const [pressedKey, setPressedKey] = useState(null);
  const pressedTimerRef = useRef(null);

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

  const flashKey = useCallback((keyId) => {
    setPressedKey(keyId);
    if (pressedTimerRef.current) {
      window.clearTimeout(pressedTimerRef.current);
    }
    pressedTimerRef.current = window.setTimeout(() => {
      setPressedKey(null);
    }, 140);
  }, []);

  const triggerError = useCallback((message) => {
    setDisplayValue(message);
    setFirstOperand(null);
    setOperator(null);
    setWaitingForOperand(true);
    setHasError(true);
    setLastOperation(null);
    setErrorShakeCount((c) => c + 1);
    setResultKey((k) => k + 1);
  }, []);

  const pushHistory = useCallback((exprText, resultRaw) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: exprText,
      result: resultRaw,
    };
    setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_ITEMS));
  }, []);

  const handleDigit = useCallback(
    (digit) => {
      if (hasError) {
        setHasError(false);
        setDisplayValue(digit);
        setExpression('');
        setWaitingForOperand(false);
        setLastOperation(null);
        setResultKey((k) => k + 1);
        return;
      }

      if (waitingForOperand) {
        setDisplayValue(digit);
        setWaitingForOperand(false);
        if (!operator) {
          setExpression('');
          setLastOperation(null);
        }
        setResultKey((k) => k + 1);
        return;
      }

      if (displayValue === '0') {
        if (digit === '0') return;
        setDisplayValue(digit);
        setResultKey((k) => k + 1);
        return;
      }

      if (displayValue === '-0') {
        setDisplayValue(`-${digit}`);
        setResultKey((k) => k + 1);
        return;
      }

      if (!canAppendDigit(displayValue)) return;

      setDisplayValue((prev) => prev + digit);
    },
    [displayValue, hasError, operator, waitingForOperand]
  );

  const handleDecimal = useCallback(() => {
    if (hasError) {
      setHasError(false);
      setDisplayValue('0.');
      setExpression('');
      setWaitingForOperand(false);
      setLastOperation(null);
      setResultKey((k) => k + 1);
      return;
    }

    if (waitingForOperand) {
      setDisplayValue('0.');
      setWaitingForOperand(false);
      if (!operator) {
        setExpression('');
        setLastOperation(null);
      }
      setResultKey((k) => k + 1);
      return;
    }

    if (!displayValue.includes('.')) {
      setDisplayValue((prev) => `${prev}.`);
    }
  }, [displayValue, hasError, operator, waitingForOperand]);

  const handleClear = useCallback(() => {
    // When actively typing a second number, clear current entry first
    if (!hasError && !waitingForOperand && displayValue !== '0' && operator !== null) {
      setDisplayValue('0');
      setResultKey((k) => k + 1);
      return;
    }

    setDisplayValue('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForOperand(false);
    setExpression('');
    setHasError(false);
    setLastOperation(null);
    setResultKey((k) => k + 1);
  }, [displayValue, hasError, operator, waitingForOperand]);

  const handleBackspace = useCallback(() => {
    if (hasError) {
      handleClear();
      return;
    }

    if (waitingForOperand) {
      if (!operator) {
        setExpression('');
      }
      return;
    }

    if (
      displayValue.length === 1 ||
      (displayValue.length === 2 && displayValue.startsWith('-'))
    ) {
      setDisplayValue('0');
      return;
    }

    setDisplayValue((prev) => prev.slice(0, -1));
  }, [displayValue, handleClear, hasError, operator, waitingForOperand]);

  const handleToggleSign = useCallback(() => {
    if (hasError || displayValue === '0') return;
    if (displayValue.startsWith('-')) {
      setDisplayValue(displayValue.slice(1));
    } else {
      setDisplayValue(`-${displayValue}`);
    }
    setResultKey((k) => k + 1);
  }, [displayValue, hasError]);

  const handlePercent = useCallback(() => {
    if (hasError) return;
    const current = Number(displayValue);
    if (Number.isNaN(current)) return;

    let value;
    if (firstOperand !== null && (operator === '+' || operator === '-')) {
      value = (firstOperand * current) / 100;
    } else {
      value = current / 100;
    }

    const formatted = numberToRawString(value);
    setDisplayValue(formatted);
    setWaitingForOperand(false);
    setResultKey((k) => k + 1);
  }, [displayValue, firstOperand, hasError, operator]);

  const handleOperator = useCallback(
    (nextOperator) => {
      if (hasError) return;
      const inputValue = Number(displayValue);
      if (Number.isNaN(inputValue)) return;

      if (firstOperand === null) {
        setFirstOperand(inputValue);
        setOperator(nextOperator);
        setExpression(formatExpression(displayValue, nextOperator));
        setWaitingForOperand(true);
        setLastOperation(null);
        return;
      }

      if (operator && !waitingForOperand) {
        const computed = computeBinary(firstOperand, operator, inputValue);
        if (!computed.ok) {
          triggerError(computed.error);
          return;
        }
        const rawResult = numberToRawString(computed.value);
        setDisplayValue(rawResult);
        setFirstOperand(computed.value);
        setOperator(nextOperator);
        setExpression(formatExpression(rawResult, nextOperator));
        setWaitingForOperand(true);
        setLastOperation(null);
        setResultKey((k) => k + 1);
        return;
      }

      // Swap operator without computing if user changed their mind
      setOperator(nextOperator);
      setExpression(formatExpression(firstOperand, nextOperator));
      setWaitingForOperand(true);
    },
    [displayValue, firstOperand, hasError, operator, triggerError, waitingForOperand]
  );

  const handleEquals = useCallback(() => {
    if (hasError) return;

    if (firstOperand !== null && operator) {
      const rightOperand = Number(displayValue);
      const exprText = formatExpression(firstOperand, operator, displayValue);
      const computed = computeBinary(firstOperand, operator, rightOperand);

      if (!computed.ok) {
        triggerError(computed.error);
        return;
      }

      const rawResult = numberToRawString(computed.value);
      setDisplayValue(rawResult);
      setExpression(`${exprText} =`);
      setFirstOperand(null);
      setOperator(null);
      setWaitingForOperand(true);
      setLastOperation({ operator, operand: rightOperand });
      setResultKey((k) => k + 1);
      pushHistory(exprText, rawResult);
      return;
    }

    // Repeat last operation on consecutive "=" presses
    if (lastOperation) {
      const current = Number(displayValue);
      const rightStr = numberToRawString(lastOperation.operand);
      const exprText = formatExpression(displayValue, lastOperation.operator, rightStr);
      const computed = computeBinary(
        current,
        lastOperation.operator,
        lastOperation.operand
      );

      if (!computed.ok) {
        triggerError(computed.error);
        return;
      }

      const rawResult = numberToRawString(computed.value);
      setDisplayValue(rawResult);
      setExpression(`${exprText} =`);
      setWaitingForOperand(true);
      setResultKey((k) => k + 1);
      pushHistory(exprText, rawResult);
    }
  }, [displayValue, firstOperand, hasError, lastOperation, operator, pushHistory, triggerError]);

  const handleSelectHistory = useCallback((item) => {
    setHasError(false);
    setDisplayValue(item.result);
    setExpression(`${item.expression} =`);
    setFirstOperand(null);
    setOperator(null);
    setWaitingForOperand(true);
    setLastOperation(null);
    setResultKey((k) => k + 1);
    setIsMobileHistoryOpen(false);
  }, []);

  const handleDeleteHistory = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  // Compute live preview while typing second operand
  const livePreview = useMemo(() => {
    if (hasError || firstOperand === null || !operator || waitingForOperand) {
      return null;
    }
    const right = Number(displayValue);
    if (Number.isNaN(right)) return null;
    const computed = computeBinary(firstOperand, operator, right);
    if (!computed.ok) return null;
    return numberToRawString(computed.value);
  }, [displayValue, firstOperand, hasError, operator, waitingForOperand]);

  // Global keyboard handler with tactile press highlight
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const { key } = event;

      if (/^[0-9]$/.test(key)) {
        event.preventDefault();
        flashKey(key);
        handleDigit(key);
        return;
      }

      if (key === '.' || key === ',') {
        event.preventDefault();
        flashKey('.');
        handleDecimal();
        return;
      }

      if (key === '+' || key === '-' || key === '*' || key === '/') {
        event.preventDefault();
        flashKey(key);
        handleOperator(key);
        return;
      }

      if (key === 'Enter' || key === '=') {
        event.preventDefault();
        flashKey('=');
        handleEquals();
        return;
      }

      if (key === 'Backspace') {
        event.preventDefault();
        flashKey('backspace');
        handleBackspace();
        return;
      }

      if (key === 'Escape' || key === 'Delete' || key.toLowerCase() === 'c') {
        event.preventDefault();
        flashKey('clear');
        handleClear();
        return;
      }

      if (key === '%') {
        event.preventDefault();
        flashKey('%');
        handlePercent();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    flashKey,
    handleBackspace,
    handleClear,
    handleDecimal,
    handleDigit,
    handleEquals,
    handleOperator,
    handlePercent,
  ]);

  const clearLabel =
    !hasError && !waitingForOperand && displayValue !== '0' && operator !== null
      ? 'C'
      : 'AC';

  return (
    <div className="min-h-screen studio-canvas text-[#111827] dark:text-[#F0F3F6] flex flex-col transition-colors duration-300">
      {/* Clean single-row header */}
      <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-4">
        <span className="text-lg font-semibold tracking-tight text-[#111827] dark:text-[#F9FAFB] whitespace-nowrap shrink-0">
          Calchub
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileHistoryOpen(true)}
            aria-label="Open calculation history"
            className="lg:hidden inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-sm font-medium text-[#374151] dark:text-[#CBD5E1] bg-white/80 dark:bg-[#161B22]/90 border border-[#E5E7EB] dark:border-[#28303D] hover:bg-white dark:hover:bg-[#1E2530] transition-colors cursor-pointer"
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
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch justify-items-center">
          {/* Primary Calculator Chassis */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Calculator"
            className="w-full max-w-[400px] lg:max-w-none lg:col-span-7 rounded-[28px] bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3B] shadow-[0_20px_50px_-24px_rgba(15,23,42,0.14)] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] p-5 sm:p-6 flex flex-col justify-between"
          >
            <Display
              expression={expression}
              displayValue={displayValue}
              livePreview={livePreview}
              hasError={hasError}
              resultKey={resultKey}
              errorShakeCount={errorShakeCount}
            />

            {/* Keypad grid */}
            <div className="grid grid-cols-4 gap-3 mt-5">
              {/* Row 1 */}
              <CalcButton
                variant="clear"
                onClick={handleClear}
                isPressed={pressedKey === 'clear'}
                ariaLabel={clearLabel === 'AC' ? 'All clear' : 'Clear entry'}
                className="text-[17px] font-semibold"
              >
                {clearLabel}
              </CalcButton>
              <CalcButton
                variant="function"
                onClick={handleToggleSign}
                ariaLabel="Toggle sign"
              >
                ±
              </CalcButton>
              <CalcButton
                variant="function"
                onClick={handlePercent}
                isPressed={pressedKey === '%'}
                ariaLabel="Percent"
              >
                %
              </CalcButton>
              <CalcButton
                variant="operator"
                onClick={() => handleOperator('/')}
                isActive={operator === '/' && waitingForOperand}
                isPressed={pressedKey === '/'}
                ariaLabel="Divide"
                className="text-2xl"
              >
                ÷
              </CalcButton>

              {/* Row 2 */}
              <CalcButton
                onClick={() => handleDigit('7')}
                isPressed={pressedKey === '7'}
                ariaLabel="7"
              >
                7
              </CalcButton>
              <CalcButton
                onClick={() => handleDigit('8')}
                isPressed={pressedKey === '8'}
                ariaLabel="8"
              >
                8
              </CalcButton>
              <CalcButton
                onClick={() => handleDigit('9')}
                isPressed={pressedKey === '9'}
                ariaLabel="9"
              >
                9
              </CalcButton>
              <CalcButton
                variant="operator"
                onClick={() => handleOperator('*')}
                isActive={operator === '*' && waitingForOperand}
                isPressed={pressedKey === '*'}
                ariaLabel="Multiply"
                className="text-2xl"
              >
                ×
              </CalcButton>

              {/* Row 3 */}
              <CalcButton
                onClick={() => handleDigit('4')}
                isPressed={pressedKey === '4'}
                ariaLabel="4"
              >
                4
              </CalcButton>
              <CalcButton
                onClick={() => handleDigit('5')}
                isPressed={pressedKey === '5'}
                ariaLabel="5"
              >
                5
              </CalcButton>
              <CalcButton
                onClick={() => handleDigit('6')}
                isPressed={pressedKey === '6'}
                ariaLabel="6"
              >
                6
              </CalcButton>
              <CalcButton
                variant="operator"
                onClick={() => handleOperator('-')}
                isActive={operator === '-' && waitingForOperand}
                isPressed={pressedKey === '-'}
                ariaLabel="Subtract"
                className="text-2xl"
              >
                −
              </CalcButton>

              {/* Row 4 */}
              <CalcButton
                onClick={() => handleDigit('1')}
                isPressed={pressedKey === '1'}
                ariaLabel="1"
              >
                1
              </CalcButton>
              <CalcButton
                onClick={() => handleDigit('2')}
                isPressed={pressedKey === '2'}
                ariaLabel="2"
              >
                2
              </CalcButton>
              <CalcButton
                onClick={() => handleDigit('3')}
                isPressed={pressedKey === '3'}
                ariaLabel="3"
              >
                3
              </CalcButton>
              <CalcButton
                variant="operator"
                onClick={() => handleOperator('+')}
                isActive={operator === '+' && waitingForOperand}
                isPressed={pressedKey === '+'}
                ariaLabel="Add"
                className="text-2xl"
              >
                +
              </CalcButton>

              {/* Row 5 */}
              <CalcButton
                onClick={() => handleDigit('0')}
                isPressed={pressedKey === '0'}
                ariaLabel="0"
              >
                0
              </CalcButton>
              <CalcButton
                onClick={handleDecimal}
                isPressed={pressedKey === '.'}
                ariaLabel="Decimal point"
              >
                .
              </CalcButton>
              <CalcButton
                variant="function"
                onClick={handleBackspace}
                isPressed={pressedKey === 'backspace'}
                ariaLabel="Backspace"
              >
                <Delete className="w-5 h-5" strokeWidth={1.8} />
              </CalcButton>
              <CalcButton
                variant="equals"
                onClick={handleEquals}
                isPressed={pressedKey === '='}
                ariaLabel="Equals"
                className="text-2xl font-semibold"
              >
                =
              </CalcButton>
            </div>
          </motion.section>

          {/* Desktop History Rail */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Calculation history"
            className="hidden lg:flex lg:col-span-5 w-full rounded-[28px] bg-white/75 dark:bg-[#161B22]/80 border border-[#E2E6EC] dark:border-[#262E3B] p-6 flex-col"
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
