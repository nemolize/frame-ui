import { controlStyles, labelStyle } from "../control-styles";

export type SegmentedOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

export type SegmentedProps<T extends string> = {
  readonly label: string;
  readonly value: T;
  readonly options: readonly SegmentedOption<T>[];
  readonly disabled?: boolean;
  readonly onChange: (value: T) => void;
};

export const Segmented = <T extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: SegmentedProps<T>) => (
  <div className={labelStyle(disabled)}>
    <span className="block">{label}</span>
    <div
      role="radiogroup"
      aria-label={label}
      className="mt-1 flex flex-wrap overflow-hidden rounded border border-neutral-700"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => {
              onChange(option.value);
            }}
            className={`m-0 grow basis-0 border-0 px-0.5 py-1 font-[inherit] text-xs ${controlStyles.disabled} ${
              selected ? controlStyles.selected : controlStyles.unselected
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  </div>
);
