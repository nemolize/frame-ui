import { useId } from "react";

import { controlStyles, labelStyle } from "../control-styles";
import { type HintedProps, labelHint, rowFill } from "./hint";
import { isChanged, labelReset, type ResettableProps } from "./reset";

export type SelectOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

export type SelectProps<T extends string> = HintedProps &
  ResettableProps<NoInfer<T>> & {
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
  defaultValue,
  resetLabel,
  disabled,
  value,
  options,
  onChange,
}: SelectProps<T>) => {
  const id = useId();
  const changed = isChanged(value, defaultValue);
  return (
    <div className={labelStyle(disabled, changed)}>
      <div className={`${controlStyles.labelRow} ${controlStyles.wrapRow}`}>
        <label htmlFor={id}>{label}</label>
        {labelHint(label, { hint, hintLabels })}
        {labelReset(label, {
          value,
          defaultValue,
          resetLabel,
          disabled,
          onChange,
          htmlFor: id,
          focus: () => document.getElementById(id)?.focus(),
        })}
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
        className={`${controlStyles.belowLabelRow} ${controlStyles.field} ${controlStyles.target} h-[max(2.75rem,44px)] ${controlStyles.focus} ${controlStyles.disabled}`}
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
