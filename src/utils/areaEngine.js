import { normalizeNumber } from './calculatorEngine.js';

/**
 * Pure JavaScript area calculation, formula metadata, and unit conversion helpers.
 */

export const AREA_UNITS = [
    { id: 'm', label: 'm', areaLabel: 'm²', toMeters: 1 },
    { id: 'cm', label: 'cm', areaLabel: 'cm²', toMeters: 0.01 },
    { id: 'ft', label: 'ft', areaLabel: 'ft²', toMeters: 0.3048 },
    { id: 'in', label: 'in', areaLabel: 'in²', toMeters: 0.0254 },
];

export const AREA_SHAPES = [
    {
        id: 'rectangle',
        label: 'Rectangle',
        formula: 'l × w',
        fields: [
            { key: 'length', label: 'Length', symbol: 'l', placeholder: '12' },
            { key: 'width', label: 'Width', symbol: 'w', placeholder: '8' },
        ],
    },
    {
        id: 'square',
        label: 'Square',
        formula: 's²',
        fields: [
            { key: 'side', label: 'Side', symbol: 's', placeholder: '6' },
        ],
    },
    {
        id: 'triangle',
        label: 'Triangle',
        formula: '½ × b × h',
        fields: [
            { key: 'base', label: 'Base', symbol: 'b', placeholder: '10' },
            { key: 'height', label: 'Height', symbol: 'h', placeholder: '6' },
        ],
    },
    {
        id: 'circle',
        label: 'Circle',
        formula: 'π × r²',
        fields: [
            { key: 'radius', label: 'Radius', symbol: 'r', placeholder: '5' },
        ],
    },
    {
        id: 'trapezoid',
        label: 'Trapezoid',
        formula: '½ × (a + b) × h',
        fields: [
            { key: 'baseA', label: 'Top base', symbol: 'a', placeholder: '6' },
            { key: 'baseB', label: 'Bottom base', symbol: 'b', placeholder: '10' },
            { key: 'height', label: 'Height', symbol: 'h', placeholder: '5' },
        ],
    },
    {
        id: 'parallelogram',
        label: 'Parallelogram',
        formula: 'b × h',
        fields: [
            { key: 'base', label: 'Base', symbol: 'b', placeholder: '9' },
            { key: 'height', label: 'Height', symbol: 'h', placeholder: '5' },
        ],
    },
];

export function formatAreaNumber(value) {
    const clean = normalizeNumber(value);
    if (!Number.isFinite(clean)) return '0';
    if (Math.abs(clean) >= 1e9 || (clean !== 0 && Math.abs(clean) < 1e-4)) {
        return clean.toExponential(4).replace(/\.?0+e/, 'e');
    }
    return clean.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

export function getUnitMeta(unitId) {
    return AREA_UNITS.find((u) => u.id === unitId) || AREA_UNITS[0];
}

export function getShapeMeta(shapeId) {
    return AREA_SHAPES.find((s) => s.id === shapeId) || AREA_SHAPES[0];
}

/**
 * Computes shape area, optional perimeter/circumference, unit conversion,
 * and clean expression summary string for history.
 */
export function calculateArea(shapeId, unitId, values) {
    const shape = getShapeMeta(shapeId);
    const unit = getUnitMeta(unitId);

    const parsed = {};
    for (const field of shape.fields) {
        const raw = values[field.key];
        if (raw === '' || raw === undefined || raw === null) {
            return { ok: false, reason: 'empty' };
        }
        const num = Number(raw);
        if (Number.isNaN(num) || num <= 0) {
            return {
                ok: false,
                reason: 'invalid',
                message: 'Enter positive numbers for all dimensions.',
            };
        }
        parsed[field.key] = num;
    }

    let area = 0;
    let secondaryLabel = null;
    let secondaryValue = null;
    let summary = '';

    switch (shapeId) {
        case 'rectangle':
            area = parsed.length * parsed.width;
            secondaryLabel = 'Perimeter';
            secondaryValue = 2 * (parsed.length + parsed.width);
            summary = `${shape.label} · ${parsed.length} × ${parsed.width} ${unit.label}`;
            break;
        case 'square':
            area = parsed.side * parsed.side;
            secondaryLabel = 'Perimeter';
            secondaryValue = 4 * parsed.side;
            summary = `${shape.label} · ${parsed.side} ${unit.label}`;
            break;
        case 'triangle':
            area = 0.5 * parsed.base * parsed.height;
            summary = `${shape.label} · b=${parsed.base}, h=${parsed.height} ${unit.label}`;
            break;
        case 'circle':
            area = Math.PI * parsed.radius * parsed.radius;
            secondaryLabel = 'Circumference';
            secondaryValue = 2 * Math.PI * parsed.radius;
            summary = `${shape.label} · r=${parsed.radius} ${unit.label}`;
            break;
        case 'trapezoid':
            area = 0.5 * (parsed.baseA + parsed.baseB) * parsed.height;
            summary = `${shape.label} · a=${parsed.baseA}, b=${parsed.baseB}, h=${parsed.height} ${unit.label}`;
            break;
        case 'parallelogram':
            area = parsed.base * parsed.height;
            summary = `${shape.label} · b=${parsed.base}, h=${parsed.height} ${unit.label}`;
            break;
        default:
            return { ok: false, reason: 'invalid', message: 'Unknown shape.' };
    }

    if (!Number.isFinite(area)) {
        return { ok: false, reason: 'invalid', message: 'Result is too large.' };
    }

    // Helpful cross-system equivalent (m² <-> ft²)
    const areaSqMeters = area * unit.toMeters * unit.toMeters;
    const altConversion =
        unit.id === 'm' || unit.id === 'cm'
            ? `${formatAreaNumber(areaSqMeters / (0.3048 * 0.3048))} ft²`
            : `${formatAreaNumber(areaSqMeters)} m²`;

    const formattedArea = formatAreaNumber(area);

    return {
        ok: true,
        area,
        formattedArea,
        areaLabel: unit.areaLabel,
        resultText: `${formattedArea} ${unit.areaLabel}`,
        formula: shape.formula,
        secondary:
            secondaryLabel && secondaryValue !== null
                ? { label: secondaryLabel, value: `${formatAreaNumber(secondaryValue)} ${unit.label}` }
                : null,
        altConversion,
        summary,
    };
}
