import { useId } from "react";

import { controlStyles, labelStyle } from "../control-styles";
import { type HintedProps, labelHint, rowFill } from "./hint";

export type SelectOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

export type SelectProps<T extends string> = HintedProps & {
  readonly label: string;
  readonly disabled?: boolean;
  readonly value: T;
  readonly options: readonly SelectOption<T>[];
  readonly onChange: (value: T) => void;
};

export const Select = <T extends string>({
  label,
  hint,
  hintLabels,
  disabled,
  value,
  options,
  onChange,
}: SelectProps<T>) => {
  const id = useId();
  return (
    <div className={labelStyle(disabled)}>
      <div className="flex items-center gap-2">
        <label htmlFor={id}>{label}</label>
        {labelHint(label, { hint, hintLabels })}
        {rowFill(id)}
      </div>
      <select
        id={id}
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
    </div>
  );
};
