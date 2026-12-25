import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Delete } from 'lucide-react';
import CalcButton from './CalcButton.jsx';
import Display from './Display.jsx';
import {
    canAppendDigit,
    computeBinary,
    formatExpression,
    numberToRawString,
} from '../utils/calculatorEngine.js';

export default function StandardCalculator({
    isActive,
    onAddHistory,
    recalledEntry,
    onRecallConsumed,
}) {
    const [displayValue, setDisplayValue] = useState('0');
    const [firstOperand, setFirstOperand] = useState(null);
    const [operator, setOperator] = useState(null);
    const [waitingForOperand, setWaitingForOperand] = useState(false);
    const [expression, setExpression] = useState('');
    const [hasError, setHasError] = useState(false);
    const [errorShakeCount, setErrorShakeCount] = useState(0);
    const [resultKey, setResultKey] = useState(0);
    const [lastOperation, setLastOperation] = useState(null);

    const [pressedKey, setPressedKey] = useState(null);
    const pressedTimerRef = useRef(null);

    const flashKey = useCallback((keyId) => {
        setPressedKey(keyId);
        if (pressedTimerRef.current) {
            window.clearTimeout(pressedTimerRef.current);
        }
        pressedTimerRef.current = window.setTimeout(() => {
            setPressedKey(null);
        }, 140);
    }, []);

    // Recall an entry selected from History
    useEffect(() => {
        if (!recalledEntry) return;
        setHasError(false);
        setDisplayValue(recalledEntry.result);
        setExpression(recalledEntry.expression ? `${recalledEntry.expression} =` : '');
        setFirstOperand(null);
        setOperator(null);
        setWaitingForOperand(true);
        setLastOperation(null);
        setResultKey((k) => k + 1);
        onRecallConsumed();
    }, [recalledEntry, onRecallConsumed]);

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
            onAddHistory(exprText, rawResult, 'standard');
            return;
        }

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
            onAddHistory(exprText, rawResult, 'standard');
        }
    }, [displayValue, firstOperand, hasError, lastOperation, onAddHistory, operator, triggerError]);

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
        isActive,
    ]);

    const clearLabel =
        !hasError && !waitingForOperand && displayValue !== '0' && operator !== null
            ? 'C'
            : 'AC';

    return (
        <div className="flex flex-col justify-between h-full">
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

                <CalcButton onClick={() => handleDigit('7')} isPressed={pressedKey === '7'} ariaLabel="7">
                    7
                </CalcButton>
                <CalcButton onClick={() => handleDigit('8')} isPressed={pressedKey === '8'} ariaLabel="8">
                    8
                </CalcButton>
                <CalcButton onClick={() => handleDigit('9')} isPressed={pressedKey === '9'} ariaLabel="9">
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

                <CalcButton onClick={() => handleDigit('4')} isPressed={pressedKey === '4'} ariaLabel="4">
                    4
                </CalcButton>
                <CalcButton onClick={() => handleDigit('5')} isPressed={pressedKey === '5'} ariaLabel="5">
                    5
                </CalcButton>
                <CalcButton onClick={() => handleDigit('6')} isPressed={pressedKey === '6'} ariaLabel="6">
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

                <CalcButton onClick={() => handleDigit('1')} isPressed={pressedKey === '1'} ariaLabel="1">
                    1
                </CalcButton>
                <CalcButton onClick={() => handleDigit('2')} isPressed={pressedKey === '2'} ariaLabel="2">
                    2
                </CalcButton>
                <CalcButton onClick={() => handleDigit('3')} isPressed={pressedKey === '3'} ariaLabel="3">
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

                <CalcButton onClick={() => handleDigit('0')} isPressed={pressedKey === '0'} ariaLabel="0">
                    0
                </CalcButton>
                <CalcButton onClick={handleDecimal} isPressed={pressedKey === '.'} ariaLabel="Decimal point">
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
        </div>
    );
}
