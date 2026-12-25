import { motion } from 'framer-motion';

const VARIANT_CLASSES = {
  number:
    'bg-[#F9FAFB] text-[#111827] border-[#E5E7EB]/90 hover:bg-white hover:border-[#D1D5DB] dark:bg-[#1E2530] dark:text-[#F3F4F6] dark:border-[#2C3544] dark:hover:bg-[#252E3C] dark:hover:border-[#394558] key-shadow-light',
  function:
    'bg-[#ECEFF3] text-[#374151] border-[#DDE2E8] hover:bg-[#E2E6EC] dark:bg-[#252D3A] dark:text-[#CBD5E1] dark:border-[#313B4B] dark:hover:bg-[#2E3848] key-shadow-light',
  clear:
    'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]/80 hover:bg-[#FEE2E2] dark:bg-[#2D1D22] dark:text-[#F87171] dark:border-[#4A2730] dark:hover:bg-[#3A2229] key-shadow-light',
  operator:
    'bg-[#EFF4FF] text-[#1D4ED8] border-[#D6E4FF] hover:bg-[#E0EAFF] dark:bg-[#18263F] dark:text-[#60A5FA] dark:border-[#253B61] dark:hover:bg-[#1E3050] key-shadow-light',
  operatorActive:
    'bg-[#1D4ED8] text-white border-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:text-white dark:border-[#3B82F6] dark:hover:bg-[#2563EB] equals-shadow',
  equals:
    'bg-[#1D4ED8] text-white border-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:text-white dark:border-[#3B82F6] dark:hover:bg-[#2563EB] equals-shadow',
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
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#161B22]',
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
