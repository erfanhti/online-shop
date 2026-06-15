import React from 'react';

interface GlassBadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'danger' | 'warning' | 'info';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

const variantClasses = {
  primary: 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border-primary-200 dark:border-primary-800',
  success: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
  danger: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
  warning: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  info: 'bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300 border-secondary-200 dark:border-secondary-800',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-3 py-1 text-xs gap-1.5',
  lg: 'px-4 py-1.5 text-sm gap-2',
};

export default function GlassBadge({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  onClose,
  className = '',
}: GlassBadgeProps) {
  return (
    <div
      className={`
        inline-flex items-center gap-1.5
        rounded-full
        font-medium
        border
        backdrop-blur-glass
        bg-white/50 dark:bg-slate-800/40
        transition-all duration-200
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `.trim()}
    >
      {icon && <span className="flex-center">{icon}</span>}
      <span>{children}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="ml-1 hover:opacity-70 transition-opacity"
          aria-label="Close badge"
        >
          ×
        </button>
      )}
    </div>
  );
}
