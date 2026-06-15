'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface GlassDropdownOption {
  value: string | number;
  label: string;
  icon?: React.ReactNode;
}

interface GlassDropdownProps {
  options: GlassDropdownOption[];
  value?: string | number;
  onChange?: (value: string | number) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  fullWidth?: boolean;
  className?: string;
}

export default function GlassDropdown({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  label,
  error,
  fullWidth = true,
  className = '',
}: GlassDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const widthClasses = fullWidth ? 'w-full' : '';

  return (
    <div ref={dropdownRef} className={`flex flex-col gap-1.5 ${widthClasses}`}>
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}

      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            w-full px-4 py-2.5 rounded-lg
            bg-white/60 dark:bg-slate-800/40
            border border-white/30 dark:border-white/10
            text-slate-900 dark:text-slate-100
            text-left font-medium
            transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-primary-600 dark:focus:ring-primary-500
            flex items-center justify-between gap-2
            ${error ? 'border-red-500 focus:ring-red-500' : ''}
            ${isOpen ? 'bg-white dark:bg-slate-800 shadow-glow-primary' : ''}
          `.trim()}
        >
          <span className={selectedOption ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500'}>
            {selectedOption?.label || placeholder}
          </span>
          <ChevronDown
            size={18}
            className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-lg backdrop-blur-glass bg-white/70 dark:bg-slate-800/60 border border-white/20 dark:border-white/10 shadow-glass-lg overflow-hidden animate-glass-scale-in">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onChange?.(option.value);
                  setIsOpen(false);
                }}
                className={`
                  w-full px-4 py-2.5 text-left
                  flex items-center gap-2
                  transition-all duration-200
                  hover:bg-primary-500/10 dark:hover:bg-primary-500/20
                  ${value === option.value ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 font-semibold' : 'text-slate-900 dark:text-slate-100'}
                  border-b border-white/10 dark:border-white/5 last:border-0
                `.trim()}
              >
                {option.icon && <span className="flex-center">{option.icon}</span>}
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
