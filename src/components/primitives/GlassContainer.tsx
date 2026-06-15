import React from 'react';

interface GlassContainerProps {
  children: React.ReactNode;
  className?: string;
  blur?: 'sm' | 'md' | 'lg';
  variant?: 'elevated' | 'flat' | 'interactive';
  padding?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  interactive?: boolean;
  onClick?: () => void;
}

const blurMap = {
  sm: 'backdrop-blur-glass',
  md: 'backdrop-blur-glass-md',
  lg: 'backdrop-blur-glass-lg',
};

const paddingMap = {
  xs: 'p-2',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
};

const roundedMap = {
  xs: 'rounded-xs',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
};

export default function GlassContainer({
  children,
  className = '',
  blur = 'sm',
  variant = 'elevated',
  padding = 'md',
  rounded = 'lg',
  interactive = false,
  onClick,
}: GlassContainerProps) {
  const baseClasses = `
    bg-white/70 dark:bg-slate-800/60
    border border-white/20 dark:border-white/10
    transition-all duration-300
  `;

  const variantClasses = {
    elevated: 'shadow-glass-lg',
    flat: 'bg-white/50 dark:bg-slate-800/40 shadow-glass-sm',
    interactive: 'shadow-glass-md hover:shadow-glass-lg hover:bg-white/80 dark:hover:bg-slate-800/70',
  };

  const interactiveClasses = interactive ? 'cursor-pointer active:scale-95 hover:scale-[1.02]' : '';

  return (
    <div
      onClick={onClick}
      className={`
        ${baseClasses}
        ${blurMap[blur]}
        ${variantClasses[variant]}
        ${paddingMap[padding]}
        ${roundedMap[rounded]}
        ${interactiveClasses}
        ${className}
      `.trim()}
    >
      {children}
    </div>
  );
}
