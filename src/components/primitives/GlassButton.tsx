import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const variantClasses = {
  primary: `
    bg-gradient-to-b from-primary-600 to-primary-700
    dark:from-primary-500 dark:to-primary-600
    text-white
    hover:shadow-glow-primary dark:hover:shadow-glow-primary-dark
    active:from-primary-700 active:to-primary-800 dark:active:from-primary-600 dark:active:to-primary-700
  `,
  secondary: `
    bg-white/70 dark:bg-slate-800/60
    border border-white/20 dark:border-white/10
    text-slate-900 dark:text-slate-100
    hover:bg-white/80 dark:hover:bg-slate-800/70
    active:bg-white/60 dark:active:bg-slate-800/50
  `,
  danger: `
    bg-gradient-to-b from-red-500 to-red-600
    text-white
    hover:shadow-lg hover:shadow-red-500/30
    active:from-red-600 active:to-red-700
  `,
  ghost: `
    text-slate-900 dark:text-slate-100
    hover:bg-slate-100 dark:hover:bg-slate-800
    active:bg-slate-200 dark:active:bg-slate-700
  `,
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

export default function GlassButton({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  icon,
  iconPosition = 'left',
  disabled,
  className = '',
  ...props
}: GlassButtonProps) {
  const baseClasses = `
    relative inline-flex items-center justify-center
    rounded-lg font-medium
    transition-all duration-300
    cursor-pointer
    active:scale-95
    disabled:opacity-50 disabled:cursor-not-allowed
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500
    dark:focus-visible:outline-primary-400
  `;

  const widthClasses = fullWidth ? 'w-full' : '';

  const content = (
    <>
      {isLoading && (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {icon && iconPosition === 'left' && !isLoading && <span>{icon}</span>}
      <span>{children}</span>
      {icon && iconPosition === 'right' && !isLoading && <span>{icon}</span>}
    </>
  );

  return (
    <button
      disabled={disabled || isLoading}
      className={`
        ${baseClasses}
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${widthClasses}
        ${className}
      `.trim()}
      {...props}
    >
      {content}
    </button>
  );
}
