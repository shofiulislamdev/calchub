import { normalizeNumber } from './calculatorEngine.js';

/**
 * Pure JavaScript temperature conversion helpers.
 * Supports Celsius (°C), Fahrenheit (°F), Kelvin (K), and Rankine (°R).
 */

export const TEMP_UNITS = [
    { id: 'C', label: '°C', name: 'Celsius' },
    { id: 'F', label: '°F', name: 'Fahrenheit' },
    { id: 'K', label: 'K', name: 'Kelvin' },
    { id: 'R', label: '°R', name: 'Rankine' },
];

const ABSOLUTE_ZERO_C = -273.15;

export function getTempUnitMeta(unitId) {
    return TEMP_UNITS.find((u) => u.id === unitId) || TEMP_UNITS[0];
}

function toCelsius(value, unitId) {
    switch (unitId) {
        case 'C':
            return value;
        case 'F':
            return ((value - 32) * 5) / 9;
        case 'K':
            return value - 273.15;
        case 'R':
            return ((value - 491.67) * 5) / 9;
        default:
            return value;
    }
}

function fromCelsius(celsius, unitId) {
    switch (unitId) {
        case 'C':
            return celsius;
        case 'F':
            return (celsius * 9) / 5 + 32;
        case 'K':
            return celsius + 273.15;
        case 'R':
            return ((celsius + 273.15) * 9) / 5;
        default:
            return celsius;
    }
}

export function getTempFormula(fromUnit, toUnit) {
    if (fromUnit === toUnit) return `${getTempUnitMeta(fromUnit).label} = ${getTempUnitMeta(toUnit).label}`;
    const key = `${fromUnit}->${toUnit}`;
    const map = {
        'C->F': '(°C × 9/5) + 32',
        'C->K': '°C + 273.15',
        'C->R': '(°C + 273.15) × 9/5',
        'F->C': '(°F − 32) × 5/9',
        'F->K': '(°F − 32) × 5/9 + 273.15',
        'F->R': '°F + 459.67',
        'K->C': 'K − 273.15',
        'K->F': '(K − 273.15) × 9/5 + 32',
        'K->R': 'K × 9/5',
        'R->C': '(°R − 491.67) × 5/9',
        'R->F': '°R − 459.67',
        'R->K': '°R × 5/9',
    };
    return map[key] || '';
}

function getNotableReference(celsius) {
    if (Math.abs(celsius - -273.15) < 0.05) return 'Absolute zero';
    if (Math.abs(celsius - 0) < 0.05) return 'Freezing point of water';
    if (Math.abs(celsius - 37) < 0.25) return 'Normal body temperature';
    if (Math.abs(celsius - 100) < 0.05) return 'Boiling point of water';
    return null;
}

export function formatTempValue(value) {
    if (!Number.isFinite(value)) return '0';
    if (Object.is(value, -0) || Math.abs(value) < 1e-10) return '0';

    const clean = normalizeNumber(value);
    return clean.toLocaleString('en-US', {
        maximumFractionDigits: Math.abs(clean) >= 1000 ? 2 : 4,
    });
}

/**
 * Converts temperature between °C, °F, K, and °R with absolute-zero validation
 * and full scale breakdown.
 */
export function convertTemperature({ value, fromUnit, toUnit }) {
    if (value === '' || value === undefined || value === null || value === '-') {
        return { ok: false, reason: 'empty' };
    }

    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) {
        return { ok: false, reason: 'invalid', message: 'Enter a valid numeric value.' };
    }

    const celsius = toCelsius(numericValue, fromUnit);
    if (!Number.isFinite(celsius)) {
        return { ok: false, reason: 'invalid', message: 'Value is out of range.' };
    }

    // Slight epsilon to avoid rejecting exact absolute zero due to float noise
    if (celsius < ABSOLUTE_ZERO_C - 1e-6) {
        const minVal = formatTempValue(fromCelsius(ABSOLUTE_ZERO_C, fromUnit));
        return {
            ok: false,
            reason: 'range',
            message: `Below absolute zero (min ${minVal} ${getTempUnitMeta(fromUnit).label}).`,
        };
    }

    const fromMeta = getTempUnitMeta(fromUnit);
    const toMeta = getTempUnitMeta(toUnit);
    const converted = fromCelsius(celsius, toUnit);

    const formattedInput = formatTempValue(numericValue);
    const formattedResult = formatTempValue(converted);

    const breakdown = TEMP_UNITS.map((unit) => {
        const val = fromCelsius(celsius, unit.id);
        return {
            ...unit,
            value: val,
            formatted: formatTempValue(val),
        };
    });

    // Map -20°C..120°C to 0..100% for calm visual thermal bar
    const clampedPercent = Math.min(100, Math.max(0, ((celsius + 20) / 140) * 100));

    return {
        ok: true,
        numericValue,
        celsius,
        converted,
        formattedInput,
        formattedResult,
        fromLabel: fromMeta.label,
        toLabel: toMeta.label,
        formula: getTempFormula(fromUnit, toUnit),
        notable: getNotableReference(celsius),
        thermalPercent: clampedPercent,
        resultText: `${formattedResult} ${toMeta.label}`,
        summary: `${formattedInput} ${fromMeta.label} → ${toMeta.label}`,
        breakdown,
    };
}
