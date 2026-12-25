import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { formatDisplayValue } from '../utils/calculatorEngine.js';

function getResultFontSize(text) {
  const length = text.length;
  if (length <= 8) return 'text-[46px] sm:text-[52px]';
  if (length <= 10) return 'text-[38px] sm:text-[44px]';
  if (length <= 13) return 'text-[30px] sm:text-[34px]';
  if (length <= 17) return 'text-[24px] sm:text-[28px]';
  return 'text-[20px] sm:text-[22px]';
}

export default function Display({
  expression,
  displayValue,
  livePreview,
  hasError,
  resultKey,
  errorShakeCount,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [displayValue]);

  const formattedValue = formatDisplayValue(displayValue);
  const formattedPreview =
    livePreview !== null && !hasError ? formatDisplayValue(livePreview) : null;
  const fontSizeClass = getResultFontSize(formattedValue);

  const handleCopy = async () => {
    if (hasError) return;
    try {
      await navigator.clipboard.writeText(displayValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  return (
    <div className="relative rounded-2xl bg-[#F3F4F6] dark:bg-[#0E131A] border border-[#E5E7EB]/90 dark:border-[#232B38] px-5 pt-4 pb-5 flex flex-col justify-between min-h-[154px] sm:min-h-[164px] overflow-hidden">
      {/* Top row: expression trail + quiet copy button */}
      <div className="flex items-start justify-between gap-3 min-h-[26px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={expression || 'empty'}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono text-sm text-[#6B7280] dark:text-[#8B95A5] truncate tabular-nums pt-0.5"
            aria-label="Expression"
          >
            {expression || '\u00A0'}
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={handleCopy}
          disabled={hasError}
          aria-label={copied ? 'Copied result' : 'Copy result'}
          className="shrink-0 inline-flex items-center justify-center w-8 h-8 -mr-1.5 -mt-1 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#E5E7EB]/70 dark:text-[#8B95A5] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1E2631] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60"
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="check"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.15 }}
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
                transition={{ duration: 0.15 }}
              >
                <Copy className="w-4 h-4" strokeWidth={1.8} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Main animated number readout */}
      <div className="mt-3 flex flex-col items-end justify-end">
        <motion.div
          key={`shake-${errorShakeCount}`}
          animate={
            hasError && errorShakeCount > 0
              ? { x: [0, -7, 7, -5, 5, -2, 2, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.36, ease: 'easeInOut' }}
          className="w-full text-right overflow-hidden"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.output
              key={resultKey}
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              aria-live="polite"
              className={[
                'block font-mono font-semibold leading-[1.1] tracking-tight tabular-nums whitespace-nowrap',
                fontSizeClass,
                hasError
                  ? 'text-[#DC2626] dark:text-[#F87171]'
                  : 'text-[#111827] dark:text-[#F9FAFB]',
              ].join(' ')}
            >
              {formattedValue}
            </motion.output>
          </AnimatePresence>
        </motion.div>

        {/* Live preview while building an expression */}
        <div className="min-h-[22px] mt-1.5 w-full text-right">
          <AnimatePresence mode="wait">
            {formattedPreview !== null && (
              <motion.div
                key={formattedPreview}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.14 }}
                className="font-mono text-xs sm:text-[13px] text-[#6B7280] dark:text-[#7E899B] tabular-nums"
              >
                = {formattedPreview}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
