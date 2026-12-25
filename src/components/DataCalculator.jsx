import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Check, Copy, RotateCcw } from 'lucide-react';
import {
    DATA_BASES,
    DATA_UNITS,
    convertData,
    getDataBaseMeta,
} from '../utils/dataEngine.js';

export default function DataCalculator({
    onAddHistory,
    recalledEntry,
    onRecallConsumed,
}) {
    const [value, setValue] = useState('1');
    const [fromUnit, setFromUnit] = useState('GB');
    const [toUnit, setToUnit] = useState('MB');
    const [base, setBase] = useState('binary');
    const [copied, setCopied] = useState(false);
    const [savedFlash, setSavedFlash] = useState(false);

    const conversion = useMemo(
        () => convertData({ value, fromUnit, toUnit, base }),
        [value, fromUnit, toUnit, base]
    );

    const baseMeta = useMemo(() => getDataBaseMeta(base), [base]);

    // Restore saved Data conversion when selected from History
    useEffect(() => {
        if (!recalledEntry) return;
        if (recalledEntry.dataMeta) {
            const { value: v, fromUnit: f, toUnit: t, base: b } = recalledEntry.dataMeta;
            if (v !== undefined) setValue(String(v));
            if (f) setFromUnit(f);
            if (t) setToUnit(t);
            if (b === 'binary' || b === 'decimal') setBase(b);
        }
        onRecallConsumed();
    }, [recalledEntry, onRecallConsumed]);

    useEffect(() => {
        setCopied(false);
    }, [value, fromUnit, toUnit, base]);

    const handleSwap = () => {
        setFromUnit(toUnit);
        setToUnit(fromUnit);
    };

    const handleReset = () => {
        setValue('');
        setSavedFlash(false);
    };

    const handleCopy = async () => {
        if (!conversion.ok) return;
        try {
            await navigator.clipboard.writeText(conversion.resultText);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            // Clipboard may be blocked
        }
    };

    const handleSave = () => {
        if (!conversion.ok) return;
        onAddHistory(
            conversion.summary,
            conversion.resultText,
            'data',
            {
                baseLabel: base === 'decimal' ? '1000' : '1024',
                dataMeta: { value, fromUnit, toUnit, base },
            }
        );
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1500);
    };

    return (
        <div className="flex flex-col h-full justify-between">
            <div>
                {/* Base switcher (1024 vs 1000) */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
                    <div
                        className="inline-flex items-center p-0.5 rounded-xl bg-[#EEF0F4] dark:bg-[#0E131A] border border-[#E2E6EC] dark:border-[#232B38]"
                        role="group"
                        aria-label="Conversion standard"
                    >
                        {DATA_BASES.map((opt) => {
                            const active = base === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setBase(opt.id)}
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
                                            layoutId="data-base-indicator"
                                            transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                                            className="absolute inset-0 bg-white dark:bg-[#1E2631] rounded-[9px] shadow-xs"
                                        />
                                    )}
                                    <span className="relative z-10">{opt.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] tabular-nums whitespace-nowrap">
                        {baseMeta.hint}
                    </span>
                </div>

                {/* Recessed Result Display */}
                <div className="rounded-2xl bg-[#F3F4F6] dark:bg-[#0E131A] border border-[#E5E7EB]/90 dark:border-[#232B38] px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                        <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] tabular-nums truncate pt-0.5">
                            {conversion.ok ? `${conversion.formattedInput} ${conversion.fromLabel} =` : 'Data Converter'}
                        </span>

                        <button
                            type="button"
                            onClick={handleCopy}
                            disabled={!conversion.ok}
                            aria-label={copied ? 'Copied result' : 'Copy result'}
                            className="shrink-0 inline-flex items-center justify-center w-7 h-7 -mr-1 -mt-1 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#E5E7EB]/70 dark:text-[#8B95A5] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1E2631] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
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
                                        <Check className="w-4 h-4" strokeWidth={2.2} />
                                    </motion.span>
                                ) : (
                                    <motion.span
                                        key="copy"
                                        initial={{ scale: 0.6, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.6, opacity: 0 }}
                                    >
                                        <Copy className="w-4 h-4" strokeWidth={1.8} />
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>
                    </div>

                    <div className="mt-2 min-h-[56px] flex items-end justify-end">
                        {conversion.ok ? (
                            <motion.output
                                key={`${conversion.formattedResult}-${conversion.toLabel}`}
                                initial={{ opacity: 0.5, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                aria-live="polite"
                                className="font-mono font-semibold leading-tight tracking-tight text-[#111827] dark:text-[#F9FAFB] tabular-nums text-right break-all"
                            >
                                <span className="text-[36px] sm:text-[42px]">
                                    {conversion.formattedResult}
                                </span>
                                <span className="text-lg font-medium text-[#6B7280] dark:text-[#8B95A5] ml-1.5">
                                    {conversion.toLabel}
                                </span>
                            </motion.output>
                        ) : (
                            <div className="w-full text-right">
                                <span className="font-mono text-3xl sm:text-4xl font-semibold text-[#9CA3AF] dark:text-[#475569] tabular-nums">
                                    --
                                </span>
                                <p className="text-xs text-[#6B7280] dark:text-[#8B95A5] mt-1">
                                    {conversion.reason === 'empty'
                                        ? 'Enter a value to convert'
                                        : conversion.message}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Input & Unit Pickers */}
                <div className="mt-4 space-y-3">
                    <label className="block">
                        <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                            Amount
                        </span>
                        <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="any"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder="1"
                            className="w-full h-12 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] px-4 font-mono text-base font-medium text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#556072] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
                        />
                    </label>

                    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2.5">
                        <label className="block min-w-0">
                            <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                From
                            </span>
                            <select
                                value={fromUnit}
                                onChange={(e) => setFromUnit(e.target.value)}
                                aria-label="From unit"
                                className="w-full h-11 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] px-3 text-sm font-medium text-[#111827] dark:text-[#F9FAFB] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors cursor-pointer"
                            >
                                {DATA_UNITS.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name} ({u.label})
                                    </option>
                                ))}
                            </select>
                        </label>

                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.9, rotate: 180 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                            onClick={handleSwap}
                            aria-label="Swap units"
                            className="h-11 w-11 rounded-xl bg-[#EFF4FF] text-[#1D4ED8] border border-[#D6E4FF] hover:bg-[#E0EAFF] dark:bg-[#18263F] dark:text-[#60A5FA] dark:border-[#253B61] dark:hover:bg-[#1E3050] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        >
                            <ArrowLeftRight className="w-4 h-4" strokeWidth={2} />
                        </motion.button>

                        <label className="block min-w-0">
                            <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                                To
                            </span>
                            <select
                                value={toUnit}
                                onChange={(e) => setToUnit(e.target.value)}
                                aria-label="To unit"
                                className="w-full h-11 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] px-3 text-sm font-medium text-[#111827] dark:text-[#F9FAFB] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors cursor-pointer"
                            >
                                {DATA_UNITS.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name} ({u.label})
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                </div>

                {/* All-Units Equivalent Breakdown */}
                {conversion.ok && (
                    <div className="mt-4 pt-2 border-t border-[#ECEEF2] dark:border-[#1E2530]">
                        <ul className="divide-y divide-[#ECEEF2]/80 dark:divide-[#1E2530]">
                            {conversion.breakdown.map((row) => {
                                const isTarget = row.id === toUnit;
                                return (
                                    <li key={row.id}>
                                        <button
                                            type="button"
                                            onClick={() => setToUnit(row.id)}
                                            className={[
                                                'w-full flex items-center justify-between gap-3 py-1.5 px-2 rounded-lg text-xs transition-colors cursor-pointer',
                                                isTarget
                                                    ? 'bg-[#EFF4FF]/80 dark:bg-[#18263F]/70 text-[#1D4ED8] dark:text-[#60A5FA] font-semibold'
                                                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2530]',
                                            ].join(' ')}
                                        >
                                            <span className="truncate">{row.name}</span>
                                            <span className="font-mono tabular-nums whitespace-nowrap">
                                                {row.formatted} {row.label}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}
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
                    disabled={!conversion.ok}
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
