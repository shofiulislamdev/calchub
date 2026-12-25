import { AnimatePresence, motion } from 'framer-motion';
import {
    Activity,
    Calculator,
    HardDrive,
    Moon,
    Ruler,
    Scale,
    Sigma,
    Square,
    Sun,
    Thermometer,
    X,
} from 'lucide-react';

export const SIDEBAR_CATEGORIES = [
    {
        id: 'calculator',
        label: 'Calculator',
        wrapperClass:
            'bg-[#EFF5FF]/85 border-[#D6E5FF] dark:bg-[#13203A]/75 dark:border-[#1E335C]',
        headingClass: 'text-[#1D4ED8] dark:text-[#60A5FA]',
        activeTextClass: 'text-[#1E40AF] dark:text-[#93C5FD]',
        activeIconClass: 'text-[#2563EB] dark:text-[#60A5FA]',
        items: [
            { id: 'standard', label: 'Standard', Icon: Calculator },
            { id: 'scientific', label: 'Scientific', Icon: Sigma },
        ],
    },
    {
        id: 'health',
        label: 'Health',
        wrapperClass:
            'bg-[#ECFDF5]/85 border-[#CBEFE0] dark:bg-[#0F2622]/75 dark:border-[#1B3F38]',
        headingClass: 'text-[#047857] dark:text-[#34D399]',
        activeTextClass: 'text-[#065F46] dark:text-[#6EE7B7]',
        activeIconClass: 'text-[#059669] dark:text-[#34D399]',
        items: [
            { id: 'bmi', label: 'BMI', Icon: Activity },
        ],
    },
    {
        id: 'converter',
        label: 'Converter',
        wrapperClass:
            'bg-[#FEF7EC]/90 border-[#F6E0BD] dark:bg-[#241D14]/75 dark:border-[#42321E]',
        headingClass: 'text-[#B45309] dark:text-[#FBBF24]',
        activeTextClass: 'text-[#92400E] dark:text-[#FCD34D]',
        activeIconClass: 'text-[#D97706] dark:text-[#FBBF24]',
        items: [
            { id: 'area', label: 'Area', Icon: Square },
            { id: 'data', label: 'Data', Icon: HardDrive },
            { id: 'length', label: 'Length', Icon: Ruler },
            { id: 'mass', label: 'Mass', Icon: Scale },
            { id: 'temperature', label: 'Temperature', Icon: Thermometer },
        ],
    },
];

export default function Sidebar({
    activeMode,
    onSelectMode,
    theme,
    onToggleTheme,
    layoutScope = 'desktop',
    onCloseMobile,
}) {
    return (
        <div className="flex flex-col h-full justify-between">
            <div>
                {/* Brand header */}
                <div className="flex items-center justify-between px-2 pb-5 mb-4 border-b border-[#E2E8F0]/90 dark:border-[#222E44]">
                    <span className="text-[22px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0">
                        Calc
                        <span className="bg-gradient-to-r from-[#2563EB] via-[#059669] to-[#D97706] bg-clip-text text-transparent">
                            hub
                        </span>
                    </span>

                    {onCloseMobile && (
                        <button
                            type="button"
                            onClick={onCloseMobile}
                            aria-label="Close navigation"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#EEF2F7] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                        >
                            <X className="w-4 h-4" strokeWidth={2} />
                        </button>
                    )}
                </div>

                {/* Categorized tool groups */}
                <nav aria-label="Calculator categories" className="space-y-3.5">
                    {SIDEBAR_CATEGORIES.map((category) => (
                        <div
                            key={category.id}
                            className={[
                                'rounded-2xl border p-2.5',
                                category.wrapperClass,
                            ].join(' ')}
                        >
                            <div
                                className={[
                                    'px-2 pt-0.5 pb-1.5 text-[11px] font-semibold tracking-wide',
                                    category.headingClass,
                                ].join(' ')}
                            >
                                {category.label}
                            </div>

                            <ul className="space-y-0.5">
                                {category.items.map(({ id, label, Icon }) => {
                                    const isActive = activeMode === id;
                                    return (
                                        <li key={id}>
                                            <button
                                                type="button"
                                                onClick={() => onSelectMode(id)}
                                                aria-current={isActive ? 'page' : undefined}
                                                className={[
                                                    'relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                                                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50',
                                                    isActive
                                                        ? category.activeTextClass
                                                        : 'text-[#334155] hover:text-[#0F172A] hover:bg-white/55 dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC] dark:hover:bg-white/5',
                                                ].join(' ')}
                                            >
                                                {isActive && (
                                                    <motion.span
                                                        layoutId={`sidebar-active-pill-${layoutScope}`}
                                                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                                                        className="absolute inset-0 bg-white dark:bg-[#1E293B] rounded-xl shadow-[0_1px_4px_rgba(15,23,42,0.08)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.35)] border border-white/80 dark:border-[#334155]/80"
                                                    />
                                                )}
                                                <Icon
                                                    className={[
                                                        'relative z-10 w-4 h-4 shrink-0',
                                                        isActive
                                                            ? category.activeIconClass
                                                            : 'text-[#64748B] dark:text-[#94A3B8]',
                                                    ].join(' ')}
                                                    strokeWidth={isActive ? 2.1 : 1.8}
                                                />
                                                <span className="relative z-10">{label}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>

            {/* Bottom theme toggle */}
            <div className="pt-4 mt-4 border-t border-[#E2E8F0]/90 dark:border-[#222E44]">
                <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[#334155] dark:text-[#CBD5E1] bg-white/75 dark:bg-[#1A2336]/80 border border-[#E2E8F0] dark:border-[#28354E] hover:bg-white dark:hover:bg-[#222E47] transition-colors cursor-pointer whitespace-nowrap"
                >
                    <span>{theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
                    <AnimatePresence mode="wait" initial={false}>
                        {theme === 'dark' ? (
                            <motion.span
                                key="moon"
                                initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                                exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                                transition={{ duration: 0.16 }}
                            >
                                <Moon className="w-4 h-4 text-[#93C5FD]" strokeWidth={1.9} />
                            </motion.span>
                        ) : (
                            <motion.span
                                key="sun"
                                initial={{ rotate: 45, opacity: 0, scale: 0.7 }}
                                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                                exit={{ rotate: -45, opacity: 0, scale: 0.7 }}
                                transition={{ duration: 0.16 }}
                            >
                                <Sun className="w-4 h-4 text-[#D97706]" strokeWidth={1.9} />
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>
        </div>
    );
}
