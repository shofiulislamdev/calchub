import { normalizeNumber } from './calculatorEngine.js';

/**
 * Pure JavaScript digital storage / data unit conversion helpers.
 * Supports both Binary (base 1024) and Decimal (base 1000) standards.
 */

export const DATA_UNITS = [
    { id: 'b', label: 'bit', name: 'Bits', power: null, isBit: true },
    { id: 'B', label: 'B', name: 'Bytes', power: 0 },
    { id: 'KB', label: 'KB', name: 'Kilobytes', power: 1 },
    { id: 'MB', label: 'MB', name: 'Megabytes', power: 2 },
    { id: 'GB', label: 'GB', name: 'Gigabytes', power: 3 },
    { id: 'TB', label: 'TB', name: 'Terabytes', power: 4 },
    { id: 'PB', label: 'PB', name: 'Petabytes', power: 5 },
];

export const DATA_BASES = [
    { id: 'binary', label: 'Binary (1024)', factor: 1024, hint: '1 KB = 1,024 B' },
    { id: 'decimal', label: 'Decimal (1000)', factor: 1000, hint: '1 KB = 1,000 B' },
];

export function getDataUnitMeta(unitId) {
    return DATA_UNITS.find((u) => u.id === unitId) || DATA_UNITS[3];
}

export function getDataBaseMeta(baseId) {
    return DATA_BASES.find((b) => b.id === baseId) || DATA_BASES[0];
}

function toBytes(value, unitId, factor) {
    const unit = getDataUnitMeta(unitId);
    if (unit.isBit) return value / 8;
    return value * Math.pow(factor, unit.power);
}

function fromBytes(bytes, unitId, factor) {
    const unit = getDataUnitMeta(unitId);
    if (unit.isBit) return bytes * 8;
    return bytes / Math.pow(factor, unit.power);
}

export function formatDataValue(value) {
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
 * Converts a data amount between units and generates a full breakdown across all units.
 */
export function convertData({ value, fromUnit, toUnit, base = 'binary' }) {
    if (value === '' || value === undefined || value === null) {
        return { ok: false, reason: 'empty' };
    }

    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) {
        return { ok: false, reason: 'invalid', message: 'Enter a valid numeric value.' };
    }
    if (numericValue < 0) {
        return { ok: false, reason: 'invalid', message: 'Data size cannot be negative.' };
    }

    const baseMeta = getDataBaseMeta(base);
    const fromMeta = getDataUnitMeta(fromUnit);
    const toMeta = getDataUnitMeta(toUnit);

    const bytes = toBytes(numericValue, fromUnit, baseMeta.factor);
    if (!Number.isFinite(bytes)) {
        return { ok: false, reason: 'invalid', message: 'Value is too large.' };
    }

    const converted = fromBytes(bytes, toUnit, baseMeta.factor);
    if (!Number.isFinite(converted)) {
        return { ok: false, reason: 'invalid', message: 'Converted value is too large.' };
    }

    const formattedInput = formatDataValue(numericValue);
    const formattedResult = formatDataValue(converted);

    const breakdown = DATA_UNITS.map((unit) => {
        const val = fromBytes(bytes, unit.id, baseMeta.factor);
        return {
            ...unit,
            value: val,
            formatted: formatDataValue(val),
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
        resultText: `${formattedResult} ${toMeta.label}`,
        summary: `${formattedInput} ${fromMeta.label} → ${toMeta.label}`,
        baseHint: baseMeta.hint,
        breakdown,
    };
}
