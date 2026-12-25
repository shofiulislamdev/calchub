/**
 * Pure JavaScript calculation & formatting helpers.
 * Handles floating-point precision cleanly (e.g. 0.1 + 0.2 -> "0.3").
 */

export const OPERATORS = {
  '+': { symbol: '+', label: 'Add' },
  '-': { symbol: '−', label: 'Subtract' },
  '*': { symbol: '×', label: 'Multiply' },
  '/': { symbol: '÷', label: 'Divide' },
};

const MAX_DISPLAY_DIGITS = 12;

/**
 * Strips IEEE-754 floating-point noise while preserving precision.
 */
export function normalizeNumber(value) {
  if (!Number.isFinite(value)) return value;
  if (Object.is(value, -0)) return 0;
  const rounded = Number.parseFloat(value.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Executes a basic binary arithmetic operation.
 */
export function computeBinary(left, operator, right) {
  const a = Number(left);
  const b = Number(right);

  if (Number.isNaN(a) || Number.isNaN(b)) {
    return { ok: false, error: 'Error' };
  }

  let result;
  switch (operator) {
    case '+':
      result = a + b;
      break;
    case '-':
      result = a - b;
      break;
    case '*':
      result = a * b;
      break;
    case '/':
      if (b === 0) {
        return { ok: false, error: "Can't divide by 0" };
      }
      result = a / b;
      break;
    default:
      return { ok: true, value: b };
  }

  if (!Number.isFinite(result)) {
    return { ok: false, error: 'Overflow' };
  }

  return { ok: true, value: normalizeNumber(result) };
}

/**
 * Converts a numeric result into a clean unformatted string suitable for state.
 */
export function numberToRawString(value) {
  const clean = normalizeNumber(value);
  if (!Number.isFinite(clean)) return '0';

  const abs = Math.abs(clean);
  if ((abs !== 0 && abs < 1e-9) || abs >= 1e12) {
    return clean.toExponential(6).replace(/\.?0+e/, 'e');
  }

  return String(clean);
}

/**
 * Formats a raw numeric string with thousands separators without losing
 * trailing decimals during active typing (e.g. "1234." -> "1,234.").
 */
export function formatDisplayValue(rawValue) {
  if (!rawValue && rawValue !== '0') return '0';

  if (
    rawValue === "Can't divide by 0" ||
    rawValue === 'Error' ||
    rawValue === 'Overflow'
  ) {
    return rawValue;
  }

  if (rawValue.includes('e') || rawValue.includes('E')) {
    return rawValue;
  }

  const isNegative = rawValue.startsWith('-');
  const unsigned = isNegative ? rawValue.slice(1) : rawValue;
  const hasDecimal = unsigned.includes('.');
  const [integerPart, fractionalPart] = unsigned.split('.');

  const formattedInt = (integerPart || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (hasDecimal) {
    return `${isNegative ? '-' : ''}${formattedInt}.${fractionalPart ?? ''}`;
  }

  return `${isNegative ? '-' : ''}${formattedInt}`;
}

/**
 * Counts typed digits excluding minus sign and decimal point.
 */
export function countDigits(rawValue) {
  return rawValue.replace(/[^0-9]/g, '').length;
}

/**
 * Returns whether appending another digit is within readable limits.
 */
export function canAppendDigit(rawValue) {
  return countDigits(rawValue) < MAX_DISPLAY_DIGITS;
}

/**
 * Formats an expression snippet such as "1200 + 350" -> "1,200 + 350".
 */
export function formatExpression(firstOperand, operator, secondOperand = '') {
  if (firstOperand === null || !operator) return '';
  const symbol = OPERATORS[operator]?.symbol ?? operator;
  const left = formatDisplayValue(String(firstOperand));
  if (!secondOperand && secondOperand !== '0') {
    return `${left} ${symbol}`;
  }
  const right = formatDisplayValue(String(secondOperand));
  return `${left} ${symbol} ${right}`;
}
