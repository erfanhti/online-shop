'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface GlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  closeOnBackdropClick?: boolean;
  showCloseButton?: boolean;
}

const maxWidthMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
};

export default function GlassModal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = 'md',
  closeOnBackdropClick = true,
  showCloseButton = true,
}: GlassModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className={`
        fixed inset-0 z-50
        bg-black/40 dark:bg-black/60
        backdrop-blur-glass-md
        flex items-center justify-center p-4
        transition-opacity duration-300 animate-glass-fade-in
        md:pb-0
      `}
      onClick={() => closeOnBackdropClick && onClose()}
    >
      {/* Center Modal - Desktop */}
      <div
        className={`
          hidden md:flex
          bg-white/70 dark:bg-slate-800/60
          backdrop-blur-glass
          border border-white/20 dark:border-white/10
          rounded-2xl shadow-glass-xl
          ${maxWidthMap[maxWidth]}
          w-full max-h-[90vh] overflow-y-auto
          flex-col
          animate-glass-scale-in
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between p-6 border-b border-white/20 dark:border-white/10">
            {title && (
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="ml-auto p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="p-6 border-t border-white/20 dark:border-white/10">
            {footer}
          </div>
        )}
      </div>

      {/* Bottom Sheet Modal - Mobile */}
      <div
        className={`
          md:hidden
          fixed bottom-0 left-0 right-0
          bg-white/80 dark:bg-slate-800/70
          backdrop-blur-glass-lg
          border-t border-white/20 dark:border-white/10
          rounded-t-3xl shadow-glass-xl
          max-h-[90vh] overflow-y-auto
          flex flex-col
          animate-glass-slide-up
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-3">
          <div className="w-12 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/20 dark:border-white/10">
            {title && (
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="ml-auto p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 px-6 py-4 overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 border-t border-white/20 dark:border-white/10 mb-safe-bottom">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
