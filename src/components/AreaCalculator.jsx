import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
    AREA_SHAPES,
    AREA_UNITS,
    calculateArea,
    getShapeMeta,
} from '../utils/areaEngine.js';

const DEFAULT_VALUES = {
    length: '12',
    width: '8',
    side: '6',
    base: '10',
    height: '6',
    radius: '5',
    baseA: '6',
    baseB: '10',
};

function ShapeIcon({ shapeId, className = 'w-5 h-5' }) {
    switch (shapeId) {
        case 'rectangle':
            return (
                <svg viewBox="0 0 28 24" fill="none" className={className} aria-hidden="true">
                    <rect x="3" y="5" width="22" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
                </svg>
            );
        case 'square':
            return (
                <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
                    <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
                </svg>
            );
        case 'triangle':
            return (
                <svg viewBox="0 0 26 24" fill="none" className={className} aria-hidden="true">
                    <path d="M13 4L23 20H3L13 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
            );
        case 'circle':
            return (
                <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
                    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
                </svg>
            );
        case 'trapezoid':
            return (
                <svg viewBox="0 0 28 24" fill="none" className={className} aria-hidden="true">
                    <path d="M8 6H20L25 19H3L8 6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
            );
        case 'parallelogram':
            return (
                <svg viewBox="0 0 28 24" fill="none" className={className} aria-hidden="true">
                    <path d="M8 6H25L20 19H3L8 6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
            );
        default:
            return null;
    }
}

function ShapeDiagram({ shapeId }) {
    const stroke = 'currentColor';
    return (
        <svg
            viewBox="0 0 112 76"
            fill="none"
            className="w-[104px] h-[72px] shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
            aria-hidden="true"
        >
            {shapeId === 'rectangle' && (
                <>
                    <rect x="16" y="14" width="80" height="44" rx="4" fill="currentColor" fillOpacity="0.09" stroke={stroke} strokeWidth="2" />
                    <text x="56" y="71" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">l</text>
                    <text x="104" y="40" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">w</text>
                </>
            )}
            {shapeId === 'square' && (
                <>
                    <rect x="31" y="11" width="50" height="50" rx="4" fill="currentColor" fillOpacity="0.09" stroke={stroke} strokeWidth="2" />
                    <text x="56" y="73" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">s</text>
                </>
            )}
            {shapeId === 'triangle' && (
                <>
                    <path d="M56 12L96 60H16L56 12Z" fill="currentColor" fillOpacity="0.09" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
                    <line x1="56" y1="12" x2="56" y2="60" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 3" />
                    <text x="64" y="42" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">h</text>
                    <text x="56" y="73" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">b</text>
                </>
            )}
            {shapeId === 'circle' && (
                <>
                    <circle cx="56" cy="38" r="27" fill="currentColor" fillOpacity="0.09" stroke={stroke} strokeWidth="2" />
                    <line x1="56" y1="38" x2="83" y2="38" stroke={stroke} strokeWidth="1.75" />
                    <circle cx="56" cy="38" r="2.2" fill="currentColor" />
                    <text x="69" y="33" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">r</text>
                </>
            )}
            {shapeId === 'trapezoid' && (
                <>
                    <path d="M32 16H80L98 58H14L32 16Z" fill="currentColor" fillOpacity="0.09" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
                    <line x1="40" y1="16" x2="40" y2="58" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 3" />
                    <text x="56" y="11" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">a</text>
                    <text x="56" y="72" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">b</text>
                    <text x="48" y="41" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">h</text>
                </>
            )}
            {shapeId === 'parallelogram' && (
                <>
                    <path d="M30 16H98L82 58H14L30 16Z" fill="currentColor" fillOpacity="0.09" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
                    <line x1="30" y1="16" x2="30" y2="58" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 3" />
                    <text x="38" y="41" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">h</text>
                    <text x="48" y="72" textAnchor="middle" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace">b</text>
                </>
            )}
        </svg>
    );
}

export default function AreaCalculator({
    onAddHistory,
    recalledEntry,
    onRecallConsumed,
}) {
    const [shapeId, setShapeId] = useState('rectangle');
    const [unitId, setUnitId] = useState('m');
    const [values, setValues] = useState(DEFAULT_VALUES);
    const [copied, setCopied] = useState(false);
    const [savedFlash, setSavedFlash] = useState(false);

    const activeShape = useMemo(() => getShapeMeta(shapeId), [shapeId]);

    const calculation = useMemo(
        () => calculateArea(shapeId, unitId, values),
        [shapeId, unitId, values]
    );

    // Recall an Area entry selected from History
    useEffect(() => {
        if (!recalledEntry) return;
        if (recalledEntry.areaData) {
            const { shapeId: sId, unitId: uId, values: savedVals } = recalledEntry.areaData;
            if (sId) setShapeId(sId);
            if (uId) setUnitId(uId);
            if (savedVals && typeof savedVals === 'object') {
                setValues((prev) => ({ ...prev, ...savedVals }));
            }
        }
        onRecallConsumed();
    }, [recalledEntry, onRecallConsumed]);

    useEffect(() => {
        setCopied(false);
    }, [shapeId, unitId, values]);

    const handleFieldChange = (key, nextVal) => {
        setValues((prev) => ({ ...prev, [key]: nextVal }));
    };

    const handleReset = () => {
        const cleared = {};
        for (const field of activeShape.fields) {
            cleared[field.key] = '';
        }
        setValues((prev) => ({ ...prev, ...cleared }));
        setSavedFlash(false);
    };

    const handleSave = () => {
        if (!calculation.ok) return;
        onAddHistory(
            calculation.summary,
            calculation.resultText,
            'area',
            {
                areaData: {
                    shapeId,
                    unitId,
                    values: activeShape.fields.reduce((acc, f) => {
                        acc[f.key] = values[f.key];
                        return acc;
                    }, {}),
                },
            }
        );
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1500);
    };

    const handleCopy = async () => {
        if (!calculation.ok) return;
        try {
            await navigator.clipboard.writeText(calculation.resultText);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            // Clipboard may be blocked
        }
    };

    return (
        <div className="flex flex-col h-full justify-between">
            <div>
                {/* Unit switcher row */}
                <div className="flex items-center justify-between gap-3 mb-4">
                    <div
                        className="inline-flex items-center p-0.5 rounded-xl bg-[#EEF0F4] dark:bg-[#0E131A] border border-[#E2E6EC] dark:border-[#232B38]"
                        role="group"
                        aria-label="Length unit"
                    >
                        {AREA_UNITS.map((unit) => {
                            const active = unitId === unit.id;
                            return (
                                <button
                                    key={unit.id}
                                    type="button"
                                    onClick={() => setUnitId(unit.id)}
                                    aria-pressed={active}
                                    className={[
                                        'relative px-3 py-1.5 text-xs font-semibold rounded-[9px] transition-colors cursor-pointer whitespace-nowrap',
                                        active
                                            ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                                            : 'text-[#6B7280] hover:text-[#111827] dark:text-[#8B95A5] dark:hover:text-[#F3F4F6]',
                                    ].join(' ')}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="area-unit-indicator"
                                            transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                                            className="absolute inset-0 bg-white dark:bg-[#1E2631] rounded-[9px] shadow-xs"
                                        />
                                    )}
                                    <span className="relative z-10">{unit.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] truncate">
                        {activeShape.formula}
                    </span>
                </div>

                {/* Recessed Result Display with Diagram */}
                <div className="rounded-2xl bg-[#F3F4F6] dark:bg-[#0E131A] border border-[#E5E7EB]/90 dark:border-[#232B38] px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs text-[#6B7280] dark:text-[#8B95A5]">
                                    {activeShape.label} area
                                </span>
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    disabled={!calculation.ok}
                                    aria-label={copied ? 'Copied area' : 'Copy area'}
                                    className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[#6B7280] hover:text-[#111827] hover:bg-[#E5E7EB]/70 dark:text-[#8B95A5] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1E2631] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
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
                                                <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                                            </motion.span>
                                        ) : (
                                            <motion.span
                                                key="copy"
                                                initial={{ scale: 0.6, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                exit={{ scale: 0.6, opacity: 0 }}
                                            >
                                                <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </button>
                            </div>

                            {calculation.ok ? (
                                <motion.output
                                    key={`${shapeId}-${unitId}-${calculation.formattedArea}`}
                                    initial={{ opacity: 0.5, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                    aria-live="polite"
                                    className="block font-mono font-semibold leading-tight tracking-tight text-[#111827] dark:text-[#F9FAFB] tabular-nums break-all"
                                >
                                    <span className="text-[36px] sm:text-[42px]">
                                        {calculation.formattedArea}
                                    </span>
                                    <span className="text-lg font-medium text-[#6B7280] dark:text-[#8B95A5] ml-1.5">
                                        {calculation.areaLabel}
                                    </span>
                                </motion.output>
                            ) : (
                                <div className="py-1">
                                    <span className="font-mono text-3xl sm:text-4xl font-semibold text-[#9CA3AF] dark:text-[#475569] tabular-nums">
                                        --
                                    </span>
                                    <p className="text-xs text-[#6B7280] dark:text-[#8B95A5] mt-1">
                                        {calculation.reason === 'empty'
                                            ? 'Enter dimensions below'
                                            : calculation.message}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="hidden sm:flex items-center justify-center pt-1">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={shapeId}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.16 }}
                                >
                                    <ShapeDiagram shapeId={shapeId} />
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {calculation.ok && (
                        <div className="mt-3 pt-3 border-t border-[#E5E7EB]/80 dark:border-[#1E2530] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B7280] dark:text-[#8B95A5] font-mono tabular-nums">
                            <span>≈ {calculation.altConversion}</span>
                            {calculation.secondary && (
                                <>
                                    <span aria-hidden="true" className="text-[#D1D5DB] dark:text-[#334155]">
                                        ·
                                    </span>
                                    <span>
                                        {calculation.secondary.label} {calculation.secondary.value}
                                    </span>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Shape Selector */}
                <div className="grid grid-cols-3 gap-2 mt-4" role="group" aria-label="Select shape">
                    {AREA_SHAPES.map((shape) => {
                        const active = shape.id === shapeId;
                        return (
                            <motion.button
                                key={shape.id}
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => setShapeId(shape.id)}
                                aria-pressed={active}
                                className={[
                                    'flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                                    active
                                        ? 'bg-[#EFF4FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-[#18263F] dark:text-[#60A5FA] dark:border-[#2C4775]'
                                        : 'bg-[#F9FAFB] text-[#4B5563] border-[#E5E7EB] hover:bg-white hover:text-[#111827] dark:bg-[#1E2530] dark:text-[#9CA3AF] dark:border-[#2C3544] dark:hover:bg-[#252E3C] dark:hover:text-[#F3F4F6]',
                                ].join(' ')}
                            >
                                <ShapeIcon shapeId={shape.id} className="w-5 h-4" />
                                <span>{shape.label}</span>
                            </motion.button>
                        );
                    })}
                </div>

                {/* Dynamic dimension inputs */}
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={shapeId}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className={[
                            'grid gap-3 mt-4',
                            activeShape.fields.length === 1
                                ? 'grid-cols-1'
                                : activeShape.fields.length === 3
                                    ? 'grid-cols-1 sm:grid-cols-3'
                                    : 'grid-cols-1 sm:grid-cols-2',
                        ].join(' ')}
                    >
                        {activeShape.fields.map((field) => (
                            <label key={field.key} className="block">
                                <span className="flex items-center justify-between text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                    <span>{field.label}</span>
                                    <span className="font-mono text-[#9CA3AF] dark:text-[#64748B]">
                                        {field.symbol}
                                    </span>
                                </span>
                                <div className="relative">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        min="0"
                                        step="any"
                                        value={values[field.key] ?? ''}
                                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                        placeholder={field.placeholder}
                                        className="w-full h-12 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] pl-4 pr-11 font-mono text-base font-medium text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#556072] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
                                    />
                                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B7280] dark:text-[#8B95A5] pointer-events-none">
                                        {unitId}
                                    </span>
                                </div>
                            </label>
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-3 gap-3 mt-5">
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={handleReset}
                    className="col-span-1 h-12 rounded-2xl bg-[#ECEFF3] text-[#374151] border border-[#DDE2E8] hover:bg-[#E2E6EC] dark:bg-[#252D3A] dark:text-[#CBD5E1] dark:border-[#313B4B] dark:hover:bg-[#2E3848] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer key-shadow-light whitespace-nowrap"
                >
                    <RotateCcw className="w-4 h-4" strokeWidth={1.8} />
                    Reset
                </motion.button>

                <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={!calculation.ok}
                    onClick={handleSave}
                    className="col-span-2 h-12 rounded-2xl bg-[#1D4ED8] text-white border border-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:border-[#3B82F6] dark:hover:bg-[#2563EB] disabled:opacity-45 disabled:pointer-events-none text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer equals-shadow whitespace-nowrap"
                >
                    <AnimatePresence mode="wait" initial={false}>
                        {savedFlash ? (
                            <motion.span
                                key="saved"
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                className="inline-flex items-center gap-1.5"
                            >
                                <Check className="w-4 h-4" strokeWidth={2.2} />
                                Saved to history
                            </motion.span>
                        ) : (
                            <motion.span
                                key="save"
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                            >
                                Save to history
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.button>
            </div>
        </div>
    );
}
