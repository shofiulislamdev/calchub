import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Check, Copy, RotateCcw } from 'lucide-react';
import {
    TEMP_UNITS,
    convertTemperature,
} from '../utils/temperatureEngine.js';

export default function TemperatureCalculator({
    onAddHistory,
    recalledEntry,
    onRecallConsumed,
}) {
    const [value, setValue] = useState('25');
    const [fromUnit, setFromUnit] = useState('C');
    const [toUnit, setToUnit] = useState('F');
    const [copied, setCopied] = useState(false);
    const [savedFlash, setSavedFlash] = useState(false);

    const conversion = useMemo(
        () => convertTemperature({ value, fromUnit, toUnit }),
        [value, fromUnit, toUnit]
    );

    // Recall a saved Temperature entry from History
    useEffect(() => {
        if (!recalledEntry) return;
        if (recalledEntry.tempMeta) {
            const { value: v, fromUnit: f, toUnit: t } = recalledEntry.tempMeta;
            if (v !== undefined) setValue(String(v));
            if (f) setFromUnit(f);
            if (t) setToUnit(t);
        }
        onRecallConsumed();
    }, [recalledEntry, onRecallConsumed]);

    useEffect(() => {
        setCopied(false);
    }, [value, fromUnit, toUnit]);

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
            'temperature',
            {
                tempMeta: { value, fromUnit, toUnit },
            }
        );
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1500);
    };

    return (
        <div className="flex flex-col h-full justify-between">
            <div>
                {/* Formula hint bar */}
                <div className="flex items-center justify-between gap-3 mb-3.5">
                    <span className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1]">
                        Temperature converter
                    </span>
                    {conversion.ok && conversion.formula && (
                        <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] tabular-nums truncate">
                            {conversion.formula}
                        </span>
                    )}
                </div>

                {/* Recessed Result Display */}
                <div className="rounded-2xl bg-[#F3F4F6] dark:bg-[#0E131A] border border-[#E5E7EB]/90 dark:border-[#232B38] px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                        <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] tabular-nums truncate pt-0.5">
                            {conversion.ok
                                ? `${conversion.formattedInput} ${conversion.fromLabel} =`
                                : 'Temperature'}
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

                    <div className="mt-2 min-h-[56px] flex flex-col items-end justify-end">
                        {conversion.ok ? (
                            <>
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

                                {/* Animated thermal range indicator */}
                                <div className="w-full mt-4">
                                    <div
                                        className="relative h-2 w-full rounded-full overflow-hidden"
                                        style={{
                                            background:
                                                'linear-gradient(90deg, #38BDF8 0%, #60A5FA 22%, #10B981 48%, #F59E0B 76%, #EF4444 100%)',
                                        }}
                                    />
                                    <div className="relative h-0">
                                        <motion.div
                                            initial={false}
                                            animate={{ left: `${conversion.thermalPercent}%` }}
                                            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                                            className="absolute -top-[13px] -translate-x-1/2 w-4.5 h-4.5 rounded-full bg-white dark:bg-[#161B22] border-[3px] border-[#111827] dark:border-[#F9FAFB] shadow-md"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <div className="flex justify-between mt-2.5 text-[11px] font-mono text-[#6B7280] dark:text-[#7E899B] tabular-nums">
                                        <span>−20 °C</span>
                                        <span>{conversion.notable || '0 °C – 100 °C'}</span>
                                        <span>120 °C</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="w-full text-right">
                                <span className="font-mono text-3xl sm:text-4xl font-semibold text-[#9CA3AF] dark:text-[#475569] tabular-nums">
                                    --
                                </span>
                                <p className="text-xs text-[#6B7280] dark:text-[#8B95A5] mt-1">
                                    {conversion.reason === 'empty'
                                        ? 'Enter a temperature to convert'
                                        : conversion.message}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Input & Scale Pickers */}
                <div className="mt-4 space-y-3">
                    <label className="block">
                        <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                            Value
                        </span>
                        <input
                            type="number"
                            inputMode="decimal"
                            step="any"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder="25"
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
                                aria-label="From scale"
                                className="w-full h-11 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] px-3 text-sm font-medium text-[#111827] dark:text-[#F9FAFB] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors cursor-pointer"
                            >
                                {TEMP_UNITS.map((u) => (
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
                            aria-label="Swap scales"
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
                                aria-label="To scale"
                                className="w-full h-11 rounded-xl bg-[#F9FAFB] dark:bg-[#1E2530] border border-[#DDE2E8] dark:border-[#2C3544] px-3 text-sm font-medium text-[#111827] dark:text-[#F9FAFB] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors cursor-pointer"
                            >
                                {TEMP_UNITS.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name} ({u.label})
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                </div>

                {/* All Scales Breakdown */}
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
                                                'w-full flex items-center justify-between gap-3 py-2 px-2 rounded-lg text-xs transition-colors cursor-pointer',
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
