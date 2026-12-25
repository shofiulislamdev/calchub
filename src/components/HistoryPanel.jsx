import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, X } from 'lucide-react';
import { formatDisplayValue } from '../utils/calculatorEngine.js';

export default function HistoryPanel({
  history,
  onSelectEntry,
  onDeleteEntry,
  onClearHistory,
  onCloseMobile,
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB] dark:border-[#242C38]">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
            History
          </h2>
          {history.length > 0 && (
            <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] tabular-nums">
              {history.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:text-[#8B95A5] dark:hover:text-[#F87171] dark:hover:bg-[#2D1D22] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
              Clear all
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close history"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] dark:text-[#8B95A5] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1E2530] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* History list */}
      <div className="flex-1 overflow-y-auto history-scroll py-3 -mx-2 px-2 min-h-[260px] max-h-[410px]">
        {history.length === 0 ? (
          <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center px-6">
            <p className="text-sm font-medium text-[#374151] dark:text-[#CBD5E1]">
              No calculations yet
            </p>
            <p className="text-xs text-[#6B7280] dark:text-[#7E899B] mt-1.5 leading-relaxed max-w-[220px]">
              Your completed equations appear here. Select any entry to reuse its result.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#ECEEF2] dark:divide-[#1E2530]">
            <AnimatePresence initial={false}>
              {history.map((item) => (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 20, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative py-1"
                >
                  <div className="flex items-center gap-2 rounded-xl hover:bg-[#F3F4F6]/80 dark:hover:bg-[#1D2430] transition-colors">
                    <button
                      type="button"
                      onClick={() => onSelectEntry(item)}
                      className="flex-1 text-right px-3 py-2.5 cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60"
                    >
                      <div className="font-mono text-xs text-[#6B7280] dark:text-[#8B95A5] truncate tabular-nums">
                        {item.mode === 'scientific' && (
                          <>
                            <span className="font-sans text-[11px] text-[#9CA3AF] dark:text-[#64748B]">
                              Sci
                            </span>
                            <span className="mx-1.5 text-[#D1D5DB] dark:text-[#334155]" aria-hidden="true">
                              ·
                            </span>
                          </>
                        )}
                        {item.mode === 'bmi' && (
                          <>
                            <span className="font-sans text-[11px] text-[#9CA3AF] dark:text-[#64748B]">
                              BMI
                            </span>
                            <span className="mx-1.5 text-[#D1D5DB] dark:text-[#334155]" aria-hidden="true">
                              ·
                            </span>
                          </>
                        )}
                        {item.mode === 'area' && (
                          <>
                            <span className="font-sans text-[11px] text-[#9CA3AF] dark:text-[#64748B]">
                              Area
                            </span>
                            <span className="mx-1.5 text-[#D1D5DB] dark:text-[#334155]" aria-hidden="true">
                              ·
                            </span>
                          </>
                        )}
                        {item.mode === 'data' && (
                          <>
                            <span className="font-sans text-[11px] text-[#9CA3AF] dark:text-[#64748B]">
                              Data
                            </span>
                            <span className="mx-1.5 text-[#D1D5DB] dark:text-[#334155]" aria-hidden="true">
                              ·
                            </span>
                          </>
                        )}
                        {item.mode === 'length' && (
                          <>
                            <span className="font-sans text-[11px] text-[#9CA3AF] dark:text-[#64748B]">
                              Length
                            </span>
                            <span className="mx-1.5 text-[#D1D5DB] dark:text-[#334155]" aria-hidden="true">
                              ·
                            </span>
                          </>
                        )}
                        {item.expression}
                        {item.mode === 'bmi' ||
                        item.mode === 'area' ||
                        item.mode === 'data' ||
                        item.mode === 'length'
                          ? ''
                          : ' ='}
                      </div>
                      <div className="flex items-baseline justify-end gap-2 mt-0.5">
                        {item.mode === 'bmi' && item.categoryLabel && (
                          <span className="text-xs font-medium text-[#6B7280] dark:text-[#8B95A5] truncate">
                            {item.categoryLabel}
                          </span>
                        )}
                        {item.mode === 'data' && item.baseLabel && (
                          <span className="text-xs font-mono text-[#6B7280] dark:text-[#8B95A5] truncate">
                            {item.baseLabel}
                          </span>
                        )}
                        <span className="font-mono text-lg font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums truncate">
                          {item.mode === 'bmi' ||
                          item.mode === 'area' ||
                          item.mode === 'data' ||
                          item.mode === 'length'
                            ? item.result
                            : formatDisplayValue(item.result)}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(item.id)}
                      aria-label={`Remove ${item.expression}`}
                      className="mr-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg text-[#9CA3AF] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:text-[#64748B] dark:hover:text-[#F87171] dark:hover:bg-[#2D1D22] transition-all cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Subtle keyboard shortcuts reference */}
      <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#242C38]">
        <div className="flex flex-wrap items-center justify-between gap-y-1.5 gap-x-3 text-[12px] text-[#6B7280] dark:text-[#7E899B]">
          <span>Keyboard</span>
          <span className="font-mono text-[11px] tabular-nums">
            0–9 · + − × ÷ ^ ( ) · Enter · Esc
          </span>
        </div>
      </div>
    </div>
  );
}
