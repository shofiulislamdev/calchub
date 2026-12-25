import { motion } from 'framer-motion';

const VARIANT_CLASSES = {
  number:
    'bg-white/95 text-[#0F172A] border-[#E2E8F0] hover:bg-white hover:border-[#CBD5E1] dark:bg-[#1A2233] dark:text-[#F1F5F9] dark:border-[#29354B] dark:hover:bg-[#222C42] dark:hover:border-[#374663] key-shadow-light',
  function:
    'bg-[#EDF2F9] text-[#334155] border-[#D8E1EE] hover:bg-[#E2E9F5] dark:bg-[#20293D] dark:text-[#CBD5E1] dark:border-[#2F3B54] dark:hover:bg-[#28344D] key-shadow-light',
  clear:
    'bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3] hover:bg-[#FFE4E6] dark:bg-[#2D1721] dark:text-[#FB7185] dark:border-[#512437] dark:hover:bg-[#3A1D2A] key-shadow-light',
  operator:
    'bg-[#EAF2FF] text-[#1D4ED8] border-[#C6DCFF] hover:bg-[#DCE9FF] dark:bg-[#152442] dark:text-[#7DD3FC] dark:border-[#243E6E] dark:hover:bg-[#1C3057] key-shadow-light',
  operatorActive:
    'bg-gradient-to-br from-[#2563EB] to-[#4338CA] text-white border-[#2563EB] hover:from-[#1D4ED8] hover:to-[#3730A3] dark:from-[#3B82F6] dark:to-[#6366F1] dark:border-[#3B82F6] equals-shadow',
  equals:
    'bg-gradient-to-br from-[#2563EB] to-[#4338CA] text-white border-[#2563EB]/80 hover:from-[#1D4ED8] hover:to-[#3730A3] dark:from-[#3B82F6] dark:to-[#6366F1] dark:border-[#60A5FA]/40 equals-shadow',
};

export default function CalcButton({
  children,
  onClick,
  variant = 'number',
  isActive = false,
  isPressed = false,
  className = '',
  ariaLabel,
  colSpan = 1,
}) {
  const resolvedVariant =
    variant === 'operator' && isActive ? 'operatorActive' : variant;

  const spanClass = colSpan === 2 ? 'col-span-2' : '';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={variant === 'operator' ? isActive : undefined}
      animate={isPressed ? { scale: 0.94, y: 1 } : { scale: 1, y: 0 }}
      whileTap={{ scale: 0.94, y: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 32, mass: 0.7 }}
      className={[
        'relative select-none flex items-center justify-center border rounded-2xl',
        'min-h-[60px] sm:min-h-[64px] font-medium text-xl sm:text-[22px] tracking-tight',
        'transition-colors duration-150 cursor-pointer',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#131A29]',
        VARIANT_CLASSES[resolvedVariant],
        isPressed ? 'key-pressed brightness-95 dark:brightness-110' : '',
        spanClass,
        className,
      ].join(' ')}
    >
      {children}
    </motion.button>
  );
}
