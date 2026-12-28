import { useId } from "react";

import { controlStyles, labelStyle } from "../control-styles";
import { type HintedProps, labelHint, rowFill } from "./hint";
import { isChanged, labelReset, type ResettableProps } from "./reset";

export type ToggleProps = HintedProps &
  ResettableProps<boolean> & {
    readonly label: string;
    readonly checked: boolean;
    readonly disabled?: boolean;
    readonly onChange: (checked: boolean) => void;
  };

export const Toggle = ({
  label,
  hint,
  hintLabels,
  defaultValue,
  resetLabel,
  checked,
  disabled,
  onChange,
}: ToggleProps) => {
  const id = useId();
  const changed = isChanged(checked, defaultValue);
  return (
    <div
      className={`${controlStyles.labelRow} ${labelStyle(disabled, changed)} ${controlStyles.wrapRow}`}
    >
      <label className={`${controlStyles.labelRow} ${controlStyles.target}`}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => {
            onChange(event.target.checked);
          }}
          className={`m-0 size-4 ${controlStyles.accent} ${controlStyles.focus}`}
        />
        {label}
      </label>
      {labelHint(label, { hint, hintLabels })}
      {labelReset(label, {
        value: checked,
        defaultValue,
        resetLabel,
        disabled,
        onChange,
        htmlFor: id,
        focus: () => document.getElementById(id)?.focus(),
      })}
      {rowFill(id)}
    </div>
  );
};
