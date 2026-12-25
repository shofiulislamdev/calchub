import { normalizeNumber, numberToRawString } from './calculatorEngine.js';

/**
 * Pure JavaScript scientific expression evaluator.
 * Uses a safe tokenizer + shunting-yard parser (no eval / new Function).
 */

const FUNCTIONS = new Set([
    'sin',
    'cos',
    'tan',
    'asin',
    'acos',
    'atan',
    'ln',
    'log',
    'sqrt',
    'cbrt',
    'abs',
]);

const OPERATORS = {
    '+': { precedence: 2, associativity: 'left', args: 2 },
    '-': { precedence: 2, associativity: 'left', args: 2 },
    '*': { precedence: 3, associativity: 'left', args: 2 },
    '/': { precedence: 3, associativity: 'left', args: 2 },
    '%': { precedence: 3, associativity: 'left', args: 2 },
    '^': { precedence: 4, associativity: 'right', args: 2 },
    'u-': { precedence: 5, associativity: 'right', args: 1 },
    '!': { precedence: 6, associativity: 'left', args: 1 },
};

const MAX_FACTORIAL = 170;

function factorial(n) {
    if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
        throw new Error('Domain error');
    }
    if (n > MAX_FACTORIAL) {
        throw new Error('Overflow');
    }
    let res = 1;
    for (let i = 2; i <= n; i += 1) {
        res *= i;
    }
    return res;
}

function toRadians(value, angleMode) {
    return angleMode === 'DEG' ? (value * Math.PI) / 180 : value;
}

function fromRadians(value, angleMode) {
    return angleMode === 'DEG' ? (value * 180) / Math.PI : value;
}

function cleanTrigZero(value) {
    return Math.abs(value) < 1e-12 ? 0 : value;
}

function applyFunction(name, x, angleMode) {
    switch (name) {
        case 'sin':
            return cleanTrigZero(Math.sin(toRadians(x, angleMode)));
        case 'cos':
            return cleanTrigZero(Math.cos(toRadians(x, angleMode)));
        case 'tan': {
            const rad = toRadians(x, angleMode);
            if (Math.abs(Math.cos(rad)) < 1e-12) {
                throw new Error('Undefined');
            }
            return cleanTrigZero(Math.tan(rad));
        }
        case 'asin':
            if (x < -1 || x > 1) throw new Error('Domain error');
            return fromRadians(Math.asin(x), angleMode);
        case 'acos':
            if (x < -1 || x > 1) throw new Error('Domain error');
            return fromRadians(Math.acos(x), angleMode);
        case 'atan':
            return fromRadians(Math.atan(x), angleMode);
        case 'ln':
            if (x <= 0) throw new Error('Domain error');
            return Math.log(x);
        case 'log':
            if (x <= 0) throw new Error('Domain error');
            return Math.log10(x);
        case 'sqrt':
            if (x < 0) throw new Error('Domain error');
            return Math.sqrt(x);
        case 'cbrt':
            return Math.cbrt(x);
        case 'abs':
            return Math.abs(x);
        default:
            throw new Error('Invalid expression');
    }
}

/**
 * Normalizes display symbols into parser symbols.
 */
function normalizeExpressionSymbols(expr) {
    return expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/√/g, 'sqrt')
        .replace(/∛/g, 'cbrt')
        .replace(/sin⁻¹/g, 'asin')
        .replace(/cos⁻¹/g, 'acos')
        .replace(/tan⁻¹/g, 'atan')
        .replace(/\s+/g, '');
}

/**
 * Tokenizes a normalized scientific expression.
 */
function tokenize(rawExpr, ansValue) {
    const expr = normalizeExpressionSymbols(rawExpr);
    const tokens = [];
    let i = 0;

    while (i < expr.length) {
        const ch = expr[i];

        // Numbers (including scientific notation like 1.5e-4)
        if (/[0-9.]/.test(ch)) {
            let numStr = '';
            while (i < expr.length && /[0-9.]/.test(expr[i])) {
                numStr += expr[i];
                i += 1;
            }
            if (
                i < expr.length &&
                (expr[i] === 'e' || expr[i] === 'E') &&
                /[0-9+\-]/.test(expr[i + 1] ?? '')
            ) {
                numStr += expr[i];
                i += 1;
                if (expr[i] === '+' || expr[i] === '-') {
                    numStr += expr[i];
                    i += 1;
                }
                while (i < expr.length && /[0-9]/.test(expr[i])) {
                    numStr += expr[i];
                    i += 1;
                }
            }

            if ((numStr.match(/\./g) || []).length > 1 || numStr === '.') {
                throw new Error('Invalid number');
            }
            const parsed = Number(numStr);
            if (Number.isNaN(parsed)) {
                throw new Error('Invalid number');
            }
            tokens.push({ type: 'number', value: parsed });
            continue;
        }

        // Constants
        if (ch === 'π') {
            tokens.push({ type: 'number', value: Math.PI });
            i += 1;
            continue;
        }

        // Identifiers: functions, 'pi', 'e', 'Ans'
        if (/[a-zA-Z]/.test(ch)) {
            let word = '';
            while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
                word += expr[i];
                i += 1;
            }
            const lower = word.toLowerCase();
            if (lower === 'pi') {
                tokens.push({ type: 'number', value: Math.PI });
            } else if (lower === 'e') {
                tokens.push({ type: 'number', value: Math.E });
            } else if (lower === 'ans') {
                tokens.push({ type: 'number', value: Number(ansValue) || 0 });
            } else if (FUNCTIONS.has(lower)) {
                tokens.push({ type: 'function', value: lower });
            } else {
                throw new Error('Invalid expression');
            }
            continue;
        }

        if (ch === '(') {
            tokens.push({ type: 'lparen', value: '(' });
            i += 1;
            continue;
        }

        if (ch === ')') {
            tokens.push({ type: 'rparen', value: ')' });
            i += 1;
            continue;
        }

        if (OPERATORS[ch]) {
            tokens.push({ type: 'operator', value: ch });
            i += 1;
            continue;
        }

        throw new Error('Invalid character');
    }

    return insertImplicitMultiplication(tokens);
}

/**
 * Inserts multiplication operators for natural math notation:
 * e.g. 2π -> 2*π, 3(4) -> 3*(4), 2sin(30) -> 2*sin(30), (2)(3) -> (2)*(3), 5!2 -> 5!*2
 */
function insertImplicitMultiplication(tokens) {
    const result = [];
    for (let i = 0; i < tokens.length; i += 1) {
        const curr = tokens[i];
        if (result.length > 0) {
            const prev = result[result.length - 1];
            const prevEndsValue =
                prev.type === 'number' ||
                prev.type === 'rparen' ||
                (prev.type === 'operator' && prev.value === '!');
            const currStartsValue =
                curr.type === 'number' ||
                curr.type === 'lparen' ||
                curr.type === 'function';

            if (prevEndsValue && currStartsValue) {
                result.push({ type: 'operator', value: '*' });
            }
        }

        // Detect unary minus
        if (curr.type === 'operator' && curr.value === '-') {
            const prev = result[result.length - 1];
            const isUnary =
                !prev ||
                prev.type === 'lparen' ||
                (prev.type === 'operator' && prev.value !== '!');
            if (isUnary) {
                result.push({ type: 'operator', value: 'u-' });
                continue;
            }
        }

        // Skip harmless unary plus
        if (curr.type === 'operator' && curr.value === '+') {
            const prev = result[result.length - 1];
            const isUnary =
                !prev ||
                prev.type === 'lparen' ||
                (prev.type === 'operator' && prev.value !== '!');
            if (isUnary) continue;
        }

        result.push(curr);
    }
    return result;
}

/**
 * Auto-closes unclosed parentheses for cleaner live preview & quick evaluation.
 */
export function autoCloseParens(expr) {
    let depth = 0;
    for (const ch of expr) {
        if (ch === '(') depth += 1;
        if (ch === ')') depth = Math.max(0, depth - 1);
    }
    return expr + ')'.repeat(depth);
}

/**
 * Evaluates a scientific expression string safely.
 * Returns { ok: true, value, raw } or { ok: false, error }.
 */
export function evaluateScientific(expression, angleMode = 'DEG', ansValue = 0) {
    if (!expression || !expression.trim()) {
        return { ok: true, value: 0, raw: '0' };
    }

    try {
        const balancedExpr = autoCloseParens(expression);
        const tokens = tokenize(balancedExpr, ansValue);

        if (tokens.length === 0) {
            return { ok: true, value: 0, raw: '0' };
        }

        // Shunting-yard to RPN
        const output = [];
        const opStack = [];

        for (const token of tokens) {
            if (token.type === 'number') {
                output.push(token);
            } else if (token.type === 'function') {
                opStack.push(token);
            } else if (token.type === 'operator') {
                const currentOp = OPERATORS[token.value];
                while (opStack.length > 0) {
                    const top = opStack[opStack.length - 1];
                    if (top.type !== 'operator') break;
                    const topOp = OPERATORS[top.value];
                    if (
                        (currentOp.associativity === 'left' &&
                            currentOp.precedence <= topOp.precedence) ||
                        (currentOp.associativity === 'right' &&
                            currentOp.precedence < topOp.precedence)
                    ) {
                        output.push(opStack.pop());
                    } else {
                        break;
                    }
                }
                opStack.push(token);
            } else if (token.type === 'lparen') {
                opStack.push(token);
            } else if (token.type === 'rparen') {
                let foundLeft = false;
                while (opStack.length > 0) {
                    const popped = opStack.pop();
                    if (popped.type === 'lparen') {
                        foundLeft = true;
                        break;
                    }
                    output.push(popped);
                }
                if (!foundLeft) {
                    throw new Error('Invalid parentheses');
                }
                if (opStack.length > 0 && opStack[opStack.length - 1].type === 'function') {
                    output.push(opStack.pop());
                }
            }
        }

        while (opStack.length > 0) {
            const popped = opStack.pop();
            if (popped.type === 'lparen' || popped.type === 'rparen') {
                throw new Error('Invalid parentheses');
            }
            output.push(popped);
        }

        // Evaluate RPN stack
        const stack = [];
        for (const token of output) {
            if (token.type === 'number') {
                stack.push(token.value);
            } else if (token.type === 'function') {
                if (stack.length < 1) throw new Error('Invalid expression');
                const arg = stack.pop();
                stack.push(applyFunction(token.value, arg, angleMode));
            } else if (token.type === 'operator') {
                const meta = OPERATORS[token.value];
                if (meta.args === 1) {
                    if (stack.length < 1) throw new Error('Invalid expression');
                    const a = stack.pop();
                    if (token.value === 'u-') stack.push(-a);
                    else if (token.value === '!') stack.push(factorial(a));
                } else {
                    if (stack.length < 2) throw new Error('Invalid expression');
                    const b = stack.pop();
                    const a = stack.pop();
                    if (token.value === '+') stack.push(a + b);
                    else if (token.value === '-') stack.push(a - b);
                    else if (token.value === '*') stack.push(a * b);
                    else if (token.value === '/') {
                        if (b === 0) throw new Error("Can't divide by 0");
                        stack.push(a / b);
                    } else if (token.value === '%') {
                        if (b === 0) throw new Error("Can't divide by 0");
                        stack.push(a % b);
                    } else if (token.value === '^') {
                        stack.push(Math.pow(a, b));
                    }
                }
            }
        }

        if (stack.length !== 1) {
            throw new Error('Invalid expression');
        }

        const result = stack[0];
        if (Number.isNaN(result)) {
            throw new Error('Domain error');
        }
        if (!Number.isFinite(result)) {
            throw new Error('Overflow');
        }

        const clean = normalizeNumber(result);
        return { ok: true, value: clean, raw: numberToRawString(clean) };
    } catch (err) {
        return {
            ok: false,
            error: err instanceof Error ? err.message : 'Invalid expression',
        };
    }
}

/**
 * Counts unclosed opening parentheses so the UI can subtly display a ghost ')'.
 */
export function countUnclosedParens(expr) {
    let depth = 0;
    for (const ch of expr) {
        if (ch === '(') depth += 1;
        if (ch === ')') depth = Math.max(0, depth - 1);
    }
    return depth;
}

/**
 * Smart backspace removes whole function tokens like 'sin(' instead of one char at a time.
 */
const FUNCTION_TOKENS = [
    'sin⁻¹(',
    'cos⁻¹(',
    'tan⁻¹(',
    'sqrt(',
    'cbrt(',
    'abs(',
    '√(',
    '∛(',
    'sin(',
    'cos(',
    'tan(',
    'log(',
    'ln(',
    'Ans',
    '10^(',
    'e^(',
];

export function backspaceScientific(expr) {
    for (const token of FUNCTION_TOKENS) {
        if (expr.endsWith(token)) {
            return expr.slice(0, -token.length);
        }
    }
    return expr.slice(0, -1);
}
