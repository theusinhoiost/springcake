import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

interface SectionCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionCard({
  title,
  description,
  action,
  children,
}: SectionCardProps) {
  return (
    <section className="rounded-lg border border-[#27272A] bg-[#18181B]/80 p-4">
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-xs text-zinc-400">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="space-y-3.5">{children}</div>
    </section>
  );
}

interface FieldLabelProps {
  label: string;
  hint?: string;
  htmlFor?: string;
}

export function FieldLabel({ label, hint, htmlFor }: FieldLabelProps) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-zinc-300"
      >
        {label}
      </label>
      {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
    </div>
  );
}

interface SegmentedControlProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  columns,
}: SegmentedControlProps<T>) {
  const gridCols =
    columns === 2
      ? 'grid-cols-2'
      : columns === 3
        ? 'grid-cols-3'
        : columns === 4
          ? 'grid-cols-2 sm:grid-cols-4'
          : 'flex flex-wrap';

  return (
    <div
      className={`${columns ? `grid ${gridCols} gap-1.5` : `${gridCols} gap-1.5`}`}
    >
      {options.map((option) => {
        const active = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all text-center ${
              active
                ? 'border-indigo-500/80 bg-indigo-500/15 text-indigo-200 shadow-[0_0_0_1px_rgba(99,102,241,0.25)]'
                : 'border-[#27272A] bg-[#09090B]/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

interface ToggleSwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function ToggleSwitch({
  label,
  description,
  checked,
  onChange,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-md border border-[#27272A] bg-[#09090B]/60 px-3 py-2.5 text-left transition-colors hover:border-zinc-700"
    >
      <div className="min-w-0">
        <div className="text-xs font-medium text-zinc-200">{label}</div>
        {description && (
          <div className="mt-0.5 text-[11px] text-zinc-500">{description}</div>
        )}
      </div>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#6366F1]' : 'bg-zinc-700'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}

interface CheckboxCardProps {
  label: string;
  subtitle?: string;
  checked: boolean;
  onToggle: () => void;
}

export function CheckboxCard({
  label,
  subtitle,
  checked,
  onToggle,
}: CheckboxCardProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-start gap-2.5 rounded-md border px-3 py-2.5 text-left transition-all ${
        checked
          ? 'border-indigo-500/70 bg-indigo-500/10 text-zinc-100'
          : 'border-[#27272A] bg-[#09090B]/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
      }`}
    >
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
          checked
            ? 'border-[#6366F1] bg-[#6366F1] text-white'
            : 'border-zinc-600 bg-transparent'
        }`}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
      </span>
      <div className="min-w-0">
        <div className="text-xs font-medium leading-tight">{label}</div>
        {subtitle && (
          <div className="mt-0.5 text-[11px] text-zinc-500">{subtitle}</div>
        )}
      </div>
    </button>
  );
}

export const inputClassName =
  'w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 transition-colors focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1]/40';
