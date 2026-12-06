import React, { useEffect, useState } from 'react';

interface NumericInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: string;
  integer?: boolean;
  helperText?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  rightBadge?: React.ReactNode;
}

export const NumericInput: React.FC<NumericInputProps> = ({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step = 'any',
  integer = false,
  helperText,
  error,
  placeholder = '0',
  disabled = false,
  rightBadge,
}) => {
  const [text, setText] = useState<string>(Number.isFinite(value) ? String(value) : '0');
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setText(Number.isFinite(value) ? String(value) : '0');
    }
  }, [value, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setText(raw);

    if (raw.trim() === '' || raw === '-' || raw === '.') {
      onChange(0);
      return;
    }

    const parsed = integer ? parseInt(raw, 10) : parseFloat(raw);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      let next = parsed;
      if (min !== undefined && next < min) {
        next = parsed; // Keep negative value briefly if user typed it so validation banner catches or clamps cleanly on blur
      }
      onChange(next);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    let parsed = integer ? parseInt(text, 10) : parseFloat(text);
    if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
      parsed = 0;
    }
    if (min !== undefined && parsed < min) parsed = min;
    if (max !== undefined && parsed > max) parsed = max;
    onChange(parsed);
    setText(String(parsed));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
        {rightBadge}
      </div>
      <div
        className={`flex min-h-[44px] items-center rounded-xl border bg-white transition-colors focus-within:ring-2 dark:bg-slate-900 ${
          error
            ? 'border-red-500 focus-within:ring-red-500/20 dark:border-red-500'
            : 'border-slate-200 focus-within:border-teal-600 focus-within:ring-teal-600/20 dark:border-slate-700 dark:focus-within:border-teal-500'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        {prefix && (
          <span className="pl-3 pr-1.5 text-sm font-medium text-slate-500 select-none dark:text-slate-400">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode={integer ? 'numeric' : 'decimal'}
          step={step}
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => {
            setFocused(true);
            if (text === '0') setText('');
          }}
          onBlur={handleBlur}
          onChange={handleChange}
          className={`w-full min-w-0 bg-transparent py-2.5 text-sm font-medium text-slate-900 outline-none font-mono-tabular placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500 ${
            prefix ? 'pl-1' : 'pl-3'
          } ${suffix ? 'pr-1' : 'pr-3'}`}
        />
        {suffix && (
          <span className="pr-3 pl-1.5 text-xs font-semibold text-slate-500 select-none dark:text-slate-400">
            {suffix}
          </span>
        )}
      </div>
      {error ? (
        <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
};
