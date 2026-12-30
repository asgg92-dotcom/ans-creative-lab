'use client';

export function ControlDock({ children }: { children: React.ReactNode }) {
  return (
    <aside className="absolute right-4 top-20 z-40 flex max-h-[calc(100vh-6.5rem)] w-64 flex-col gap-3 overflow-auto rounded-2xl border border-white/15 bg-black/75 p-4 text-white backdrop-blur-md">
      {children}
    </aside>
  );
}

export function SelectControl({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-[11px] tracking-wide text-white/60">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-white/15 bg-black px-2 py-2 text-sm text-white"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SliderControl({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-[11px] tracking-wide text-white/60">
      <span className="flex justify-between">
        {label}
        <span className="text-white/80">{Number(value.toFixed(2))}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
