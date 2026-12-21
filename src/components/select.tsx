import { cn } from "../lib/cn";

export type SelectOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

export type SelectProps<T extends string> = {
  readonly label: string;
  readonly disabled?: boolean;
  readonly value: T;
  readonly options: readonly SelectOption<T>[];
  readonly onChange: (value: T) => void;
  readonly className?: string;
};

export const Select = <T extends string>({
  label,
  disabled = false,
  value,
  options,
  onChange,
  className,
}: SelectProps<T>) => (
  <label className={cn("block text-sm text-neutral-200", className)}>
    <span>{label}</span>
    <select
      // Without it the accessible name is the label plus every option's text,
      // because the label wraps the select's own subtree.
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => {
        const selected = options.find(
          (option) => option.value === event.target.value,
        );
        if (selected !== undefined) onChange(selected.value);
      }}
      className="mt-1 box-border w-full rounded border border-neutral-700 bg-neutral-800 px-2 py-1 text-xs text-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);
