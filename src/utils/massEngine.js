import { normalizeNumber } from './calculatorEngine.js';

/**
 * Pure JavaScript mass / weight unit conversion helpers (metric & imperial).
 */

export const MASS_UNITS = [
    { id: 'mg', label: 'mg', name: 'Milligrams', toKg: 0.000001 },
    { id: 'g', label: 'g', name: 'Grams', toKg: 0.001 },
    { id: 'kg', label: 'kg', name: 'Kilograms', toKg: 1 },
    { id: 't', label: 't', name: 'Metric tons', toKg: 1000 },
    { id: 'oz', label: 'oz', name: 'Ounces', toKg: 0.028349523125 },
    { id: 'lb', label: 'lb', name: 'Pounds', toKg: 0.45359237 },
    { id: 'st', label: 'st', name: 'Stones', toKg: 6.35029318 },
];

export function getMassUnitMeta(unitId) {
    return MASS_UNITS.find((u) => u.id === unitId) || MASS_UNITS[2];
}

export function formatMassValue(value) {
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
 * Converts a mass value between metric and imperial units,
 * including a unit ratio hint and full breakdown across all units.
 */
export function convertMass({ value, fromUnit, toUnit }) {
    if (value === '' || value === undefined || value === null) {
        return { ok: false, reason: 'empty' };
    }

    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) {
        return { ok: false, reason: 'invalid', message: 'Enter a valid numeric value.' };
    }
    if (numericValue < 0) {
        return { ok: false, reason: 'invalid', message: 'Mass cannot be negative.' };
    }

    const fromMeta = getMassUnitMeta(fromUnit);
    const toMeta = getMassUnitMeta(toUnit);

    const kilograms = numericValue * fromMeta.toKg;
    if (!Number.isFinite(kilograms)) {
        return { ok: false, reason: 'invalid', message: 'Value is too large.' };
    }

    const converted = kilograms / toMeta.toKg;
    if (!Number.isFinite(converted)) {
        return { ok: false, reason: 'invalid', message: 'Converted value is too large.' };
    }

    const ratio = fromMeta.toKg / toMeta.toKg;
    const formattedInput = formatMassValue(numericValue);
    const formattedResult = formatMassValue(converted);

    const breakdown = MASS_UNITS.map((unit) => {
        const val = kilograms / unit.toKg;
        return {
            ...unit,
            value: val,
            formatted: formatMassValue(val),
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
        ratioHint: `1 ${fromMeta.label} = ${formatMassValue(ratio)} ${toMeta.label}`,
        resultText: `${formattedResult} ${toMeta.label}`,
        summary: `${formattedInput} ${fromMeta.label} → ${toMeta.label}`,
        breakdown,
    };
}
