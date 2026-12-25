import { normalizeNumber } from './calculatorEngine.js';

/**
 * Pure JavaScript length unit conversion helpers (metric & imperial).
 */

export const LENGTH_UNITS = [
    { id: 'mm', label: 'mm', name: 'Millimeters', toMeters: 0.001 },
    { id: 'cm', label: 'cm', name: 'Centimeters', toMeters: 0.01 },
    { id: 'm', label: 'm', name: 'Meters', toMeters: 1 },
    { id: 'km', label: 'km', name: 'Kilometers', toMeters: 1000 },
    { id: 'in', label: 'in', name: 'Inches', toMeters: 0.0254 },
    { id: 'ft', label: 'ft', name: 'Feet', toMeters: 0.3048 },
    { id: 'yd', label: 'yd', name: 'Yards', toMeters: 0.9144 },
    { id: 'mi', label: 'mi', name: 'Miles', toMeters: 1609.344 },
];

export function getLengthUnitMeta(unitId) {
    return LENGTH_UNITS.find((u) => u.id === unitId) || LENGTH_UNITS[2];
}

export function formatLengthValue(value) {
    if (!Number.isFinite(value)) return '0';
    if (value === 0) return '0';

    const clean = normalizeNumber(value);
    const abs = Math.abs(clean);

    if (abs >= 1e12 || abs < 1e-6) {
        return clean.toExponential(4).replace(/\.?0+e/, 'e');
    }

    return clean.toLocaleString('en-US', {
        maximumFractionDigits: abs >= 100 ? 2 : abs >= 1 ? 4 : 6,
    });
}

/**
 * Converts a length value between metric and imperial units,
 * including a unit ratio hint and full breakdown across all units.
 */
export function convertLength({ value, fromUnit, toUnit }) {
    if (value === '' || value === undefined || value === null) {
        return { ok: false, reason: 'empty' };
    }

    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) {
        return { ok: false, reason: 'invalid', message: 'Enter a valid numeric value.' };
    }
    if (numericValue < 0) {
        return { ok: false, reason: 'invalid', message: 'Length cannot be negative.' };
    }

    const fromMeta = getLengthUnitMeta(fromUnit);
    const toMeta = getLengthUnitMeta(toUnit);

    const meters = numericValue * fromMeta.toMeters;
    if (!Number.isFinite(meters)) {
        return { ok: false, reason: 'invalid', message: 'Value is too large.' };
    }

    const converted = meters / toMeta.toMeters;
    if (!Number.isFinite(converted)) {
        return { ok: false, reason: 'invalid', message: 'Converted value is too large.' };
    }

    const ratio = fromMeta.toMeters / toMeta.toMeters;
    const formattedInput = formatLengthValue(numericValue);
    const formattedResult = formatLengthValue(converted);

    const breakdown = LENGTH_UNITS.map((unit) => {
        const val = meters / unit.toMeters;
        return {
            ...unit,
            value: val,
            formatted: formatLengthValue(val),
        };
    });

    return {
        ok: true,
        numericValue,
        converted,
        formattedInput,
        formattedResult,
        fromLabel: fromMeta.label,
        toLabel: toMeta.label,
        ratioHint: `1 ${fromMeta.label} = ${formatLengthValue(ratio)} ${toMeta.label}`,
        resultText: `${formattedResult} ${toMeta.label}`,
        summary: `${formattedInput} ${fromMeta.label} → ${toMeta.label}`,
        breakdown,
    };
}
