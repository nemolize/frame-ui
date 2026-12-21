import { controlStyles, labelStyle } from "../control-styles";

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
};

export const Select = <T extends string>({
  label,
  disabled,
  value,
  options,
  onChange,
}: SelectProps<T>) => (
  <label className={`block ${labelStyle(disabled)}`}>
    <span>{label}</span>
    <select
      // The label wraps the select, so without this the accessible name also carries the option text.
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => {
        const selected = options.find(
          (option) => option.value === event.target.value,
        );
        if (selected !== undefined) onChange(selected.value);
      }}
      className={`mt-1 ${controlStyles.field} ${controlStyles.focus} ${controlStyles.disabled} focus-visible:outline-offset-2`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);
