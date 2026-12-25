import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Delete } from 'lucide-react';
import CalcButton from './CalcButton.jsx';
import { formatDisplayValue } from '../utils/calculatorEngine.js';
import {
    backspaceScientific,
    countUnclosedParens,
    evaluateScientific,
} from '../utils/scientificEngine.js';

function getDisplayFontSize(text) {
    const length = text.length;
    if (length <= 10) return 'text-[36px] sm:text-[42px]';
    if (length <= 14) return 'text-[28px] sm:text-[32px]';
    if (length <= 20) return 'text-[22px] sm:text-[26px]';
    return 'text-[18px] sm:text-[20px]';
}

export default function ScientificCalculator({
    isActive,
    onAddHistory,
    recalledEntry,
    onRecallConsumed,
}) {
    const [expr, setExpr] = useState('');
    const [lastExpr, setLastExpr] = useState('');
    const [resultText, setResultText] = useState('0');
    const [hasEvaluated, setHasEvaluated] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [errorShakeCount, setErrorShakeCount] = useState(0);
    const [resultKey, setResultKey] = useState(0);

    const [angleMode, setAngleMode] = useState('DEG');
    const [isSecond, setIsSecond] = useState(false);
    const [ansValue, setAnsValue] = useState('0');
    const [copied, setCopied] = useState(false);

    const [pressedKey, setPressedKey] = useState(null);
    const pressedTimerRef = useRef(null);

    const flashKey = useCallback((keyId) => {
        setPressedKey(keyId);
        if (pressedTimerRef.current) {
            window.clearTimeout(pressedTimerRef.current);
        }
        pressedTimerRef.current = window.setTimeout(() => {
            setPressedKey(null);
        }, 130);
    }, []);

    // Recall an entry from History panel into Scientific calculator
    useEffect(() => {
        if (!recalledEntry) return;
        setHasError(false);
        setExpr(recalledEntry.result);
        setLastExpr(recalledEntry.expression ? `${recalledEntry.expression} =` : '');
        setResultText(recalledEntry.result);
        setAnsValue(recalledEntry.result);
        setHasEvaluated(true);
        setResultKey((k) => k + 1);
        onRecallConsumed();
    }, [recalledEntry, onRecallConsumed]);

    useEffect(() => {
        setCopied(false);
    }, [expr, resultText]);

    const appendToken = useCallback(
        (token, { startsFreshAfterEval = false } = {}) => {
            if (hasError) {
                setHasError(false);
                setLastExpr('');
                setExpr(token);
                setHasEvaluated(false);
                setResultKey((k) => k + 1);
                return;
            }

            if (hasEvaluated) {
                setHasEvaluated(false);
                if (startsFreshAfterEval) {
                    setLastExpr('');
                    setExpr(token);
                } else {
                    // Continue calculating from the previous result
                    setLastExpr('');
                    setExpr(`${resultText}${token}`);
                }
                setResultKey((k) => k + 1);
                return;
            }

            setExpr((prev) => `${prev}${token}`);
        },
        [hasError, hasEvaluated, resultText]
    );

    const handleDigit = useCallback(
        (digit) => {
            appendToken(digit, { startsFreshAfterEval: true });
        },
        [appendToken]
    );

    const handleDecimal = useCallback(() => {
        if (hasError || hasEvaluated) {
            appendToken('0.', { startsFreshAfterEval: true });
            return;
        }
        // Prevent duplicate decimal inside the current number segment
        const match = expr.match(/([0-9.]+)$/);
        if (match && match[1].includes('.')) return;
        if (!match) {
            appendToken('0.');
        } else {
            appendToken('.');
        }
    }, [appendToken, expr, hasError, hasEvaluated]);

    const handleOperator = useCallback(
        (opSymbol) => {
            if (hasError) return;
            if (!expr && !hasEvaluated) {
                if (opSymbol === '−') {
                    setExpr('−');
                } else {
                    setExpr(`0${opSymbol}`);
                }
                return;
            }

            if (hasEvaluated) {
                setHasEvaluated(false);
                setLastExpr('');
                setExpr(`${resultText}${opSymbol}`);
                return;
            }

            // Swap trailing binary operator cleanly
            const trailingOp = expr.slice(-1);
            if (['+', '−', '×', '÷', '^'].includes(trailingOp) && opSymbol !== '−') {
                setExpr((prev) => `${prev.slice(0, -1)}${opSymbol}`);
                return;
            }
            if (trailingOp === opSymbol) return;
            setExpr((prev) => `${prev}${opSymbol}`);
        },
        [expr, hasError, hasEvaluated, resultText]
    );

    const handleFunctionWrap = useCallback(
        (fnToken) => {
            appendToken(fnToken, { startsFreshAfterEval: true });
        },
        [appendToken]
    );

    const handlePowerSuffix = useCallback(
        (suffix) => {
            if (hasError) return;
            if (hasEvaluated) {
                setHasEvaluated(false);
                setLastExpr('');
                setExpr(`${resultText}${suffix}`);
                return;
            }
            if (!expr) {
                setExpr(`0${suffix}`);
                return;
            }
            setExpr((prev) => `${prev}${suffix}`);
        },
        [expr, hasError, hasEvaluated, resultText]
    );

    const handleReciprocal = useCallback(() => {
        if (hasError) return;
        if (hasEvaluated) {
            setHasEvaluated(false);
            setLastExpr('');
            setExpr(`1÷(${resultText})`);
            return;
        }
        if (!expr) {
            setExpr('1÷(');
            return;
        }
        setExpr(`1÷(${expr})`);
    }, [expr, hasError, hasEvaluated, resultText]);

    const handleClear = useCallback(() => {
        setExpr('');
        setLastExpr('');
        setResultText('0');
        setHasEvaluated(false);
        setHasError(false);
        setResultKey((k) => k + 1);
    }, []);

    const handleBackspace = useCallback(() => {
        if (hasError) {
            handleClear();
            return;
        }
        if (hasEvaluated) {
            setHasEvaluated(false);
            setLastExpr('');
            setExpr(resultText === '0' ? '' : resultText);
            return;
        }
        setExpr((prev) => backspaceScientific(prev));
    }, [handleClear, hasError, hasEvaluated, resultText]);

    const handleEvaluate = useCallback(() => {
        if (hasError) return;
        const source = expr || (hasEvaluated ? resultText : '');
        if (!source) return;

        const evaluated = evaluateScientific(source, angleMode, ansValue);
        if (!evaluated.ok) {
            setHasError(true);
            setResultText(evaluated.error);
            setLastExpr(source);
            setErrorShakeCount((c) => c + 1);
            setResultKey((k) => k + 1);
            return;
        }

        const unclosed = countUnclosedParens(source);
        const displayExpr = source + ')'.repeat(unclosed);

        setLastExpr(`${displayExpr} =`);
        setResultText(evaluated.raw);
        setAnsValue(evaluated.raw);
        setHasEvaluated(true);
        setExpr('');
        setResultKey((k) => k + 1);
        onAddHistory(displayExpr, evaluated.raw, 'scientific');
    }, [angleMode, ansValue, expr, hasError, hasEvaluated, onAddHistory, resultText]);

    // Live preview while building an expression
    const livePreview = useMemo(() => {
        if (hasError || hasEvaluated || !expr.trim()) return null;
        const evaluated = evaluateScientific(expr, angleMode, ansValue);
        if (!evaluated.ok) return null;
        // Avoid redundant preview when user has only typed a single plain number
        if (/^-?[0-9.]+$/.test(expr.replace(/−/g, '-'))) return null;
        return evaluated.raw;
    }, [angleMode, ansValue, expr, hasError, hasEvaluated]);

    const unclosedCount = useMemo(() => countUnclosedParens(expr), [expr]);

    const handleCopy = async () => {
        if (hasError) return;
        const copyTarget = hasEvaluated || !expr ? resultText : livePreview || expr;
        try {
            await navigator.clipboard.writeText(copyTarget);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
        } catch {
            // Clipboard may be unavailable
        }
    };

    // Keyboard support scoped to active Scientific tab
    useEffect(() => {
        if (!isActive) return;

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

            if (key === '+') {
                event.preventDefault();
                flashKey('+');
                handleOperator('+');
                return;
            }
            if (key === '-') {
                event.preventDefault();
                flashKey('−');
                handleOperator('−');
                return;
            }
            if (key === '*') {
                event.preventDefault();
                flashKey('×');
                handleOperator('×');
                return;
            }
            if (key === '/') {
                event.preventDefault();
                flashKey('÷');
                handleOperator('÷');
                return;
            }
            if (key === '^') {
                event.preventDefault();
                flashKey('^');
                handleOperator('^');
                return;
            }
            if (key === '(' || key === ')') {
                event.preventDefault();
                flashKey(key);
                appendToken(key, { startsFreshAfterEval: key === '(' });
                return;
            }
            if (key === '!') {
                event.preventDefault();
                flashKey('!');
                handlePowerSuffix('!');
                return;
            }
            if (key === 'Enter' || key === '=') {
                event.preventDefault();
                flashKey('=');
                handleEvaluate();
                return;
            }
            if (key === 'Backspace') {
                event.preventDefault();
                flashKey('backspace');
                handleBackspace();
                return;
            }
            if (key === 'Escape' || key === 'Delete') {
                event.preventDefault();
                flashKey('clear');
                handleClear();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [
        appendToken,
        flashKey,
        handleBackspace,
        handleClear,
        handleDecimal,
        handleDigit,
        handleEvaluate,
        handleOperator,
        handlePowerSuffix,
        isActive,
    ]);

    const primaryDisplayText = hasError
        ? resultText
        : hasEvaluated || !expr
            ? formatDisplayValue(resultText)
            : expr;

    const fontSizeClass = getDisplayFontSize(primaryDisplayText);

    return (
        <div className="flex flex-col h-full">
            {/* Compact scientific mode bar */}
            <div className="flex items-center justify-between gap-3 mb-3">
                <div
                    className="inline-flex items-center p-0.5 rounded-xl bg-[#EEF0F4] dark:bg-[#0E131A] border border-[#E2E6EC] dark:border-[#232B38]"
                    role="group"
                    aria-label="Angle unit"
                >
                    {['DEG', 'RAD'].map((unit) => {
                        const active = angleMode === unit;
                        return (
                            <button
                                key={unit}
                                type="button"
                                onClick={() => setAngleMode(unit)}
                                aria-pressed={active}
                                className={[
                                    'relative px-3 py-1 text-[11px] font-semibold tracking-wide rounded-[9px] transition-colors cursor-pointer whitespace-nowrap',
                                    active
                                        ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                                        : 'text-[#6B7280] hover:text-[#111827] dark:text-[#8B95A5] dark:hover:text-[#F3F4F6]',
                                ].join(' ')}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="sci-angle-indicator"
                                        transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                                        className="absolute inset-0 bg-white dark:bg-[#1E2631] rounded-[9px] shadow-xs"
                                    />
                                )}
                                <span className="relative z-10">{unit}</span>
                            </button>
                        );
                    })}
                </div>

                <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] truncate tabular-nums">
                    Ans {formatDisplayValue(ansValue)}
                </span>
            </div>

            {/* Recessed LCD Display */}
            <div className="relative rounded-2xl bg-[#F3F4F6] dark:bg-[#0E131A] border border-[#E5E7EB]/90 dark:border-[#232B38] px-5 pt-3.5 pb-4 flex flex-col justify-between min-h-[132px] sm:min-h-[140px] overflow-hidden">
                <div className="flex items-start justify-between gap-3 min-h-[24px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={lastExpr || 'empty-sci'}
                            initial={{ opacity: 0, y: -3 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 3 }}
                            transition={{ duration: 0.14 }}
                            className="font-mono text-xs sm:text-[13px] text-[#6B7280] dark:text-[#8B95A5] truncate tabular-nums pt-0.5"
                        >
                            {lastExpr || '\u00A0'}
                        </motion.div>
                    </AnimatePresence>

                    <button
                        type="button"
                        onClick={handleCopy}
                        disabled={hasError}
                        aria-label={copied ? 'Copied result' : 'Copy result'}
                        className="shrink-0 inline-flex items-center justify-center w-8 h-8 -mr-1.5 -mt-1 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#E5E7EB]/70 dark:text-[#8B95A5] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1E2631] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            {copied ? (
                                <motion.span
                                    key="check"
                                    initial={{ scale: 0.6, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.6, opacity: 0 }}
                                    className="text-[#059669] dark:text-[#34D399]"
                                >
                                    <Check className="w-4 h-4" strokeWidth={2.2} />
                                </motion.span>
                            ) : (
                                <motion.span
                                    key="copy"
                                    initial={{ scale: 0.6, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.6, opacity: 0 }}
                                >
                                    <Copy className="w-4 h-4" strokeWidth={1.8} />
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>

                <div className="mt-2 flex flex-col items-end justify-end">
                    <motion.div
                        key={`sci-shake-${errorShakeCount}`}
                        animate={
                            hasError && errorShakeCount > 0
                                ? { x: [0, -7, 7, -5, 5, -2, 2, 0] }
                                : { x: 0 }
                        }
                        transition={{ duration: 0.36 }}
                        className="w-full text-right overflow-x-auto history-scroll"
                    >
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.output
                                key={hasEvaluated || hasError ? `res-${resultKey}` : 'expr-live'}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                aria-live="polite"
                                className={[
                                    'inline-block font-mono font-semibold leading-[1.15] tracking-tight tabular-nums whitespace-nowrap',
                                    fontSizeClass,
                                    hasError
                                        ? 'text-[#DC2626] dark:text-[#F87171]'
                                        : 'text-[#111827] dark:text-[#F9FAFB]',
                                ].join(' ')}
                            >
                                {primaryDisplayText}
                                {!hasEvaluated && !hasError && unclosedCount > 0 && (
                                    <span className="text-[#9CA3AF] dark:text-[#475569]">
                                        {')'.repeat(unclosedCount)}
                                    </span>
                                )}
                            </motion.output>
                        </AnimatePresence>
                    </motion.div>

                    <div className="min-h-[20px] mt-1 w-full text-right">
                        <AnimatePresence mode="wait">
                            {livePreview !== null && (
                                <motion.div
                                    key={livePreview}
                                    initial={{ opacity: 0, y: 3 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -3 }}
                                    transition={{ duration: 0.14 }}
                                    className="font-mono text-xs sm:text-[13px] text-[#6B7280] dark:text-[#7E899B] tabular-nums"
                                >
                                    = {formatDisplayValue(livePreview)}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* 5-column Scientific Keypad */}
            <div className="grid grid-cols-5 gap-2 sm:gap-2.5 mt-4">
                {/* Row 1 */}
                <CalcButton
                    variant="function"
                    isActive={isSecond}
                    onClick={() => setIsSecond((s) => !s)}
                    ariaLabel="Toggle secondary functions"
                    className={[
                        'min-h-[48px] sm:min-h-[52px] text-[13px] sm:text-sm font-semibold rounded-xl',
                        isSecond
                            ? '!bg-[#1D4ED8] !text-white !border-[#1D4ED8] dark:!bg-[#3B82F6] dark:!border-[#3B82F6]'
                            : '',
                    ].join(' ')}
                >
                    2nd
                </CalcButton>
                <CalcButton
                    variant="function"
                    onClick={() => appendToken('π', { startsFreshAfterEval: true })}
                    ariaLabel="Pi constant"
                    className="min-h-[48px] sm:min-h-[52px] text-base sm:text-[17px] rounded-xl"
                >
                    π
                </CalcButton>
                <CalcButton
                    variant="function"
                    onClick={() => appendToken('e', { startsFreshAfterEval: true })}
                    ariaLabel="Euler's number"
                    className="min-h-[48px] sm:min-h-[52px] text-base sm:text-[17px] italic font-serif rounded-xl"
                >
                    e
                </CalcButton>
                <CalcButton
                    variant="clear"
                    isPressed={pressedKey === 'clear'}
                    onClick={handleClear}
                    ariaLabel="All clear"
                    className="min-h-[48px] sm:min-h-[52px] text-sm sm:text-[15px] font-semibold rounded-xl"
                >
                    AC
                </CalcButton>
                <CalcButton
                    variant="function"
                    isPressed={pressedKey === 'backspace'}
                    onClick={handleBackspace}
                    ariaLabel="Backspace"
                    className="min-h-[48px] sm:min-h-[52px] rounded-xl"
                >
                    <Delete className="w-[18px] h-[18px]" strokeWidth={1.8} />
                </CalcButton>

                {/* Row 2 */}
                <CalcButton
                    variant="function"
                    onClick={() => handlePowerSuffix(isSecond ? '^3' : '^2')}
                    ariaLabel={isSecond ? 'Cube' : 'Square'}
                    className="min-h-[48px] sm:min-h-[52px] text-sm sm:text-[15px] rounded-xl"
                >
                    {isSecond ? 'x³' : 'x²'}
                </CalcButton>
                <CalcButton
                    variant="function"
                    onClick={handleReciprocal}
                    ariaLabel="Reciprocal"
                    className="min-h-[48px] sm:min-h-[52px] text-sm sm:text-[15px] rounded-xl"
                >
                    1/x
                </CalcButton>
                <CalcButton
                    variant="function"
                    onClick={() => handleFunctionWrap('abs(')}
                    ariaLabel="Absolute value"
                    className="min-h-[48px] sm:min-h-[52px] text-sm sm:text-[15px] rounded-xl"
                >
                    |x|
                </CalcButton>
                <CalcButton
                    variant="function"
                    isPressed={pressedKey === '('}
                    onClick={() => appendToken('(', { startsFreshAfterEval: true })}
                    ariaLabel="Open parenthesis"
                    className="min-h-[48px] sm:min-h-[52px] text-base sm:text-[17px] rounded-xl"
                >
                    (
                </CalcButton>
                <CalcButton
                    variant="function"
                    isPressed={pressedKey === ')'}
                    onClick={() => appendToken(')')}
                    ariaLabel="Close parenthesis"
                    className="min-h-[48px] sm:min-h-[52px] text-base sm:text-[17px] rounded-xl"
                >
                    )
                </CalcButton>

                {/* Row 3 */}
                <CalcButton
                    variant="function"
                    onClick={() => handleFunctionWrap(isSecond ? '∛(' : '√(')}
                    ariaLabel={isSecond ? 'Cube root' : 'Square root'}
                    className="min-h-[48px] sm:min-h-[52px] text-base sm:text-[17px] rounded-xl"
                >
                    {isSecond ? '∛' : '√'}
                </CalcButton>
                <CalcButton
                    variant="function"
                    isPressed={pressedKey === '^'}
                    onClick={() => handleOperator('^')}
                    ariaLabel="Exponent power"
                    className="min-h-[48px] sm:min-h-[52px] text-sm sm:text-[15px] rounded-xl"
                >
                    xʸ
                </CalcButton>
                <CalcButton
                    variant="function"
                    isPressed={pressedKey === '!'}
                    onClick={() => handlePowerSuffix('!')}
                    ariaLabel="Factorial"
                    className="min-h-[48px] sm:min-h-[52px] text-sm sm:text-[15px] rounded-xl"
                >
                    n!
                </CalcButton>
                <CalcButton
                    variant="function"
                    onClick={() => appendToken('Ans', { startsFreshAfterEval: true })}
                    ariaLabel="Previous answer"
                    className="min-h-[48px] sm:min-h-[52px] text-xs sm:text-[13px] font-semibold rounded-xl"
                >
                    Ans
                </CalcButton>
                <CalcButton
                    variant="operator"
                    isPressed={pressedKey === '÷'}
                    onClick={() => handleOperator('÷')}
                    ariaLabel="Divide"
                    className="min-h-[48px] sm:min-h-[52px] text-xl sm:text-2xl rounded-xl"
                >
                    ÷
                </CalcButton>

                {/* Row 4 */}
                <CalcButton
                    variant="function"
                    onClick={() => handleFunctionWrap(isSecond ? 'sin⁻¹(' : 'sin(')}
                    ariaLabel={isSecond ? 'Inverse sine' : 'Sine'}
                    className="min-h-[48px] sm:min-h-[52px] text-xs sm:text-[14px] font-medium rounded-xl"
                >
                    {isSecond ? 'sin⁻¹' : 'sin'}
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '7'}
                    onClick={() => handleDigit('7')}
                    ariaLabel="7"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    7
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '8'}
                    onClick={() => handleDigit('8')}
                    ariaLabel="8"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    8
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '9'}
                    onClick={() => handleDigit('9')}
                    ariaLabel="9"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    9
                </CalcButton>
                <CalcButton
                    variant="operator"
                    isPressed={pressedKey === '×'}
                    onClick={() => handleOperator('×')}
                    ariaLabel="Multiply"
                    className="min-h-[48px] sm:min-h-[52px] text-xl sm:text-2xl rounded-xl"
                >
                    ×
                </CalcButton>

                {/* Row 5 */}
                <CalcButton
                    variant="function"
                    onClick={() => handleFunctionWrap(isSecond ? 'cos⁻¹(' : 'cos(')}
                    ariaLabel={isSecond ? 'Inverse cosine' : 'Cosine'}
                    className="min-h-[48px] sm:min-h-[52px] text-xs sm:text-[14px] font-medium rounded-xl"
                >
                    {isSecond ? 'cos⁻¹' : 'cos'}
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '4'}
                    onClick={() => handleDigit('4')}
                    ariaLabel="4"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    4
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '5'}
                    onClick={() => handleDigit('5')}
                    ariaLabel="5"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    5
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '6'}
                    onClick={() => handleDigit('6')}
                    ariaLabel="6"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    6
                </CalcButton>
                <CalcButton
                    variant="operator"
                    isPressed={pressedKey === '−'}
                    onClick={() => handleOperator('−')}
                    ariaLabel="Subtract"
                    className="min-h-[48px] sm:min-h-[52px] text-xl sm:text-2xl rounded-xl"
                >
                    −
                </CalcButton>

                {/* Row 6 */}
                <CalcButton
                    variant="function"
                    onClick={() => handleFunctionWrap(isSecond ? 'tan⁻¹(' : 'tan(')}
                    ariaLabel={isSecond ? 'Inverse tangent' : 'Tangent'}
                    className="min-h-[48px] sm:min-h-[52px] text-xs sm:text-[14px] font-medium rounded-xl"
                >
                    {isSecond ? 'tan⁻¹' : 'tan'}
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '1'}
                    onClick={() => handleDigit('1')}
                    ariaLabel="1"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    1
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '2'}
                    onClick={() => handleDigit('2')}
                    ariaLabel="2"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    2
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '3'}
                    onClick={() => handleDigit('3')}
                    ariaLabel="3"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    3
                </CalcButton>
                <CalcButton
                    variant="operator"
                    isPressed={pressedKey === '+'}
                    onClick={() => handleOperator('+')}
                    ariaLabel="Add"
                    className="min-h-[48px] sm:min-h-[52px] text-xl sm:text-2xl rounded-xl"
                >
                    +
                </CalcButton>

                {/* Row 7 */}
                <CalcButton
                    variant="function"
                    onClick={() => handleFunctionWrap(isSecond ? 'e^(' : 'ln(')}
                    ariaLabel={isSecond ? 'e to the x' : 'Natural logarithm'}
                    className="min-h-[48px] sm:min-h-[52px] text-xs sm:text-[14px] font-medium rounded-xl"
                >
                    {isSecond ? 'eˣ' : 'ln'}
                </CalcButton>
                <CalcButton
                    variant="function"
                    onClick={() => handleFunctionWrap(isSecond ? '10^(' : 'log(')}
                    ariaLabel={isSecond ? '10 to the x' : 'Base-10 logarithm'}
                    className="min-h-[48px] sm:min-h-[52px] text-xs sm:text-[14px] font-medium rounded-xl"
                >
                    {isSecond ? '10ˣ' : 'log'}
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '0'}
                    onClick={() => handleDigit('0')}
                    ariaLabel="0"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    0
                </CalcButton>
                <CalcButton
                    isPressed={pressedKey === '.'}
                    onClick={handleDecimal}
                    ariaLabel="Decimal point"
                    className="min-h-[48px] sm:min-h-[52px] text-lg sm:text-[19px] rounded-xl"
                >
                    .
                </CalcButton>
                <CalcButton
                    variant="equals"
                    isPressed={pressedKey === '='}
                    onClick={handleEvaluate}
                    ariaLabel="Equals"
                    className="min-h-[48px] sm:min-h-[52px] text-xl sm:text-2xl font-semibold rounded-xl"
                >
                    =
                </CalcButton>
            </div>
        </div>
    );
}
