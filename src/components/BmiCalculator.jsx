import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';
import {
    BMI_CATEGORIES,
    BMI_SCALE_MAX,
    BMI_SCALE_MIN,
    calculateBmi,
} from '../utils/bmiEngine.js';

const UNIT_OPTIONS = [
    { id: 'metric', label: 'Metric' },
    { id: 'imperial', label: 'Imperial' },
];

const SCALE_SPAN = BMI_SCALE_MAX - BMI_SCALE_MIN;

// Proportions for the 14 → 40 WHO spectrum bar
const SCALE_SEGMENTS = [
    { width: ((18.5 - BMI_SCALE_MIN) / SCALE_SPAN) * 100, color: '#38BDF8', label: 'Underweight' },
    { width: ((25 - 18.5) / SCALE_SPAN) * 100, color: '#10B981', label: 'Normal' },
    { width: ((30 - 25) / SCALE_SPAN) * 100, color: '#F59E0B', label: 'Overweight' },
    { width: ((BMI_SCALE_MAX - 30) / SCALE_SPAN) * 100, color: '#EF4444', label: 'Obese' },
];

export default function BmiCalculator({
    onAddHistory,
    recalledEntry,
    onRecallConsumed,
}) {
    const [unit, setUnit] = useState('metric');
    const [heightCm, setHeightCm] = useState('172');
    const [weightKg, setWeightKg] = useState('68');
    const [heightFt, setHeightFt] = useState('5');
    const [heightIn, setHeightIn] = useState('8');
    const [weightLbs, setWeightLbs] = useState('150');
    const [savedFlash, setSavedFlash] = useState(false);

    // Restore saved BMI values when recalled from History
    useEffect(() => {
        if (!recalledEntry) return;
        if (recalledEntry.bmiData) {
            const data = recalledEntry.bmiData;
            setUnit(data.unit === 'imperial' ? 'imperial' : 'metric');
            if (data.unit === 'imperial') {
                setHeightFt(String(data.heightFt ?? ''));
                setHeightIn(String(data.heightIn ?? ''));
                setWeightLbs(String(data.weightLbs ?? ''));
            } else {
                setHeightCm(String(data.heightCm ?? ''));
                setWeightKg(String(data.weightKg ?? ''));
            }
        }
        onRecallConsumed();
    }, [recalledEntry, onRecallConsumed]);

    const calculation = useMemo(
        () =>
            calculateBmi({
                unit,
                heightCm,
                heightFt,
                heightIn,
                weightKg,
                weightLbs,
            }),
        [unit, heightCm, heightFt, heightIn, weightKg, weightLbs]
    );

    const handleSave = () => {
        if (!calculation.ok) return;
        onAddHistory(
            calculation.expressionSummary,
            calculation.formatted,
            'bmi',
            {
                categoryLabel: calculation.category.label,
                bmiData: {
                    unit,
                    heightCm,
                    heightFt,
                    heightIn,
                    weightKg,
                    weightLbs,
                },
            }
        );
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1500);
    };

    const handleReset = () => {
        if (unit === 'metric') {
            setHeightCm('');
            setWeightKg('');
        } else {
            setHeightFt('');
            setHeightIn('');
            setWeightLbs('');
        }
        setSavedFlash(false);
    };

    return (
        <div className="flex flex-col h-full justify-between">
            <div>
                {/* Unit switcher */}
                <div className="flex items-center justify-between gap-3 mb-4">
                    <div
                        className="inline-flex items-center p-0.5 rounded-xl bg-[#EEF0F4] dark:bg-[#0E131A] border border-[#E2E6EC] dark:border-[#232B38]"
                        role="group"
                        aria-label="Measurement unit"
                    >
                        {UNIT_OPTIONS.map((opt) => {
                            const active = unit === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setUnit(opt.id)}
                                    aria-pressed={active}
                                    className={[
                                        'relative px-3.5 py-1.5 text-xs font-semibold rounded-[9px] transition-colors cursor-pointer whitespace-nowrap',
                                        active
                                            ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                                            : 'text-[#6B7280] hover:text-[#111827] dark:text-[#8B95A5] dark:hover:text-[#F3F4F6]',
                                    ].join(' ')}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="bmi-unit-indicator"
                                            transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                                            className="absolute inset-0 bg-white dark:bg-[#1E2631] rounded-[9px] shadow-xs"
                                        />
                                    )}
                                    <span className="relative z-10">{opt.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <span className="text-xs text-[#6B7280] dark:text-[#8B95A5]">
                        {unit === 'metric' ? 'cm · kg' : 'ft · in · lbs'}
                    </span>
                </div>

                {/* Recessed BMI Result Display */}
                <div className="rounded-2xl bg-[#F3F4F6] dark:bg-[#0E131A] border border-[#E5E7EB]/90 dark:border-[#232B38] px-5 py-5">
                    {calculation.ok ? (
                        <>
                            <div className="flex items-end justify-between gap-4">
                                <div>
                                    <span className="block text-xs text-[#6B7280] dark:text-[#8B95A5] mb-1">
                                        Body Mass Index
                                    </span>
                                    <motion.output
                                        key={calculation.formatted}
                                        initial={{ opacity: 0.5, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                        aria-live="polite"
                                        className="block font-mono text-[46px] sm:text-[52px] font-semibold leading-none tracking-tight text-[#111827] dark:text-[#F9FAFB] tabular-nums"
                                    >
                                        {calculation.formatted}
                                    </motion.output>
                                </div>

                                <div className="text-right pb-1">
                                    <motion.div
                                        key={calculation.category.id}
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.16 }}
                                        className={`text-base font-semibold tracking-tight ${calculation.category.textClass}`}
                                    >
                                        {calculation.category.label}
                                    </motion.div>
                                    <div className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] mt-1 tabular-nums">
                                        Healthy · {calculation.healthyRange}
                                    </div>
                                </div>
                            </div>

                            {/* Animated WHO Spectrum Scale */}
                            <div className="mt-6">
                                <div className="relative h-2.5 w-full rounded-full overflow-hidden flex bg-[#E5E7EB] dark:bg-[#1E2530]">
                                    {SCALE_SEGMENTS.map((seg) => (
                                        <div
                                            key={seg.label}
                                            style={{ width: `${seg.width}%`, backgroundColor: seg.color }}
                                            className="h-full first:rounded-l-full last:rounded-r-full opacity-90"
                                        />
                                    ))}
                                </div>

                                {/* Spring-animated indicator marker */}
                                <div className="relative h-0">
                                    <motion.div
                                        initial={false}
                                        animate={{ left: `${calculation.markerPercent}%` }}
                                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                                        className="absolute -top-[15px] -translate-x-1/2 w-5 h-5 rounded-full bg-white dark:bg-[#161B22] border-[3px] border-[#111827] dark:border-[#F9FAFB] shadow-md"
                                        aria-hidden="true"
                                    />
                                </div>

                                <div className="flex justify-between mt-3 text-[11px] font-mono text-[#6B7280] dark:text-[#7E899B] tabular-nums">
                                    <span>14</span>
                                    <span>18.5</span>
                                    <span>25</span>
                                    <span>30</span>
                                    <span>40</span>
                                </div>
                            </div>

                            <p className="text-xs text-[#6B7280] dark:text-[#8B95A5] mt-3 leading-relaxed">
                                {calculation.category.summary}
                            </p>
                        </>
                    ) : (
                        <div className="min-h-[144px] flex flex-col items-center justify-center text-center px-3">
                            <span className="font-mono text-4xl font-semibold text-[#9CA3AF] dark:text-[#475569] tabular-nums">
                                --.-
                            </span>
                            <p className="text-xs text-[#6B7280] dark:text-[#8B95A5] mt-2 max-w-[260px]">
                                {calculation.reason === 'empty'
                                    ? 'Enter your height and weight below to calculate your BMI.'
                                    : calculation.message}
                            </p>
                        </div>
                    )}
                </div>

                {/* Inputs */}
                <div className="mt-5 space-y-4">
                    <AnimatePresence mode="wait" initial={false}>
                        {unit === 'metric' ? (
                            <motion.div
                                key="metric-inputs"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.16 }}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                            >
                                <label className="block">
                                    <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                        Height
                                    </span>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            inputMode="decimal"
                                            min="50"
                                            max="272"
                                            step="any"
                                            value={heightCm}
                                            onChange={(e) => setHeightCm(e.target.value)}
                                            placeholder="172"
                                            className="w-full h-12 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] pl-4 pr-11 font-mono text-base font-medium text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#556072] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
                                        />
                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B7280] dark:text-[#8B95A5] pointer-events-none">
                                            cm
                                        </span>
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                        Weight
                                    </span>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            inputMode="decimal"
                                            min="10"
                                            max="500"
                                            step="any"
                                            value={weightKg}
                                            onChange={(e) => setWeightKg(e.target.value)}
                                            placeholder="68"
                                            className="w-full h-12 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] pl-4 pr-11 font-mono text-base font-medium text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#556072] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
                                        />
                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B7280] dark:text-[#8B95A5] pointer-events-none">
                                            kg
                                        </span>
                                    </div>
                                </label>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="imperial-inputs"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.16 }}
                                className="grid grid-cols-3 gap-3"
                            >
                                <label className="block">
                                    <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                        Feet
                                    </span>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            inputMode="numeric"
                                            min="1"
                                            max="8"
                                            value={heightFt}
                                            onChange={(e) => setHeightFt(e.target.value)}
                                            placeholder="5"
                                            className="w-full h-12 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] pl-3.5 pr-8 font-mono text-base font-medium text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#556072] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B7280] dark:text-[#8B95A5] pointer-events-none">
                                            ft
                                        </span>
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                        Inches
                                    </span>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            max="11.9"
                                            step="any"
                                            value={heightIn}
                                            onChange={(e) => setHeightIn(e.target.value)}
                                            placeholder="8"
                                            className="w-full h-12 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] pl-3.5 pr-8 font-mono text-base font-medium text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#556072] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B7280] dark:text-[#8B95A5] pointer-events-none">
                                            in
                                        </span>
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                        Weight
                                    </span>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            inputMode="decimal"
                                            min="22"
                                            max="1100"
                                            step="any"
                                            value={weightLbs}
                                            onChange={(e) => setWeightLbs(e.target.value)}
                                            placeholder="150"
                                            className="w-full h-12 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] pl-3.5 pr-10 font-mono text-base font-medium text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#556072] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B7280] dark:text-[#8B95A5] pointer-events-none">
                                            lbs
                                        </span>
                                    </div>
                                </label>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Compact Reference Table */}
                    <div className="pt-2">
                        <ul className="divide-y divide-[#ECEEF2] dark:divide-[#1E2530] text-xs">
                            {BMI_CATEGORIES.map((cat) => {
                                const isCurrent = calculation.ok && calculation.category.id === cat.id;
                                return (
                                    <li
                                        key={cat.id}
                                        className={[
                                            'flex items-center justify-between py-2 px-2 rounded-lg transition-colors',
                                            isCurrent
                                                ? 'bg-[#F3F4F6]/90 dark:bg-[#1E2530]/80 font-semibold text-[#111827] dark:text-[#F9FAFB]'
                                                : 'text-[#6B7280] dark:text-[#8B95A5]',
                                        ].join(' ')}
                                    >
                                        <span>{cat.label}</span>
                                        <span className="font-mono tabular-nums">{cat.range}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Actions */}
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
