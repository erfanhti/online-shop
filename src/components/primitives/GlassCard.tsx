import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'elevated' | 'flat' | 'interactive';
  padding?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'md' | 'lg' | 'xl' | '2xl';
  interactive?: boolean;
  onClick?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

const paddingMap = {
  xs: 'p-2',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
};

const roundedMap = {
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
};

const variantClasses = {
  elevated: 'bg-white/70 dark:bg-slate-800/60 border border-white/20 dark:border-white/10 shadow-glass-lg',
  flat: 'bg-white/50 dark:bg-slate-800/40 border border-white/15 dark:border-white/5 shadow-glass-sm',
  interactive: 'bg-white/70 dark:bg-slate-800/60 border border-white/20 dark:border-white/10 shadow-glass-md hover:shadow-glass-lg hover:bg-white/80 dark:hover:bg-slate-800/70 cursor-pointer transition-all duration-300 active:scale-95',
};

export default function GlassCard({
  children,
  className = '',
  variant = 'elevated',
  padding = 'md',
  rounded = 'lg',
  interactive = false,
  onClick,
  header,
  footer,
}: GlassCardProps) {
  const baseClasses = `
    backdrop-blur-glass
    transition-all duration-300
    ${variantClasses[variant]}
    ${paddingMap[padding]}
    ${roundedMap[rounded]}
    ${interactive ? 'cursor-pointer active:scale-95 hover:scale-[1.01]' : ''}
  `;

  return (
    <div
      onClick={onClick}
      className={`${baseClasses} ${className}`.trim()}
    >
      {header && (
        <div className="border-b border-white/20 dark:border-white/10 pb-4 mb-4">
          {header}
        </div>
      )}

      {children}

      {footer && (
        <div className="border-t border-white/20 dark:border-white/10 pt-4 mt-4">
          {footer}
        </div>
      )}
    </div>
  );
}
