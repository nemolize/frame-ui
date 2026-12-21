import { cn } from "../lib/cn";

export type SegmentedOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

export type SegmentedProps<T extends string> = {
  readonly label: string;
  readonly value: T;
  readonly options: readonly SegmentedOption<T>[];
  readonly onChange: (value: T) => void;
  readonly className?: string;
};

export const Segmented = <T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedProps<T>) => (
  <div className={cn("text-sm text-neutral-200", className)}>
    <span className="block">{label}</span>
    <div
      role="radiogroup"
      aria-label={label}
      className="mt-1 flex flex-wrap overflow-hidden rounded border border-neutral-700"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => {
            onChange(option.value);
          }}
          className={`grow basis-0 px-0.5 py-1 text-xs ${
            option.value === value
              ? "bg-sky-500 text-white"
              : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);
