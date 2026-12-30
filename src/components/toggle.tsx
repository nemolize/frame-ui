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

// The shadow widens the fill without moving anything. `?` and `↺` lighten to stay readable on it.
const tint =
  "rounded not-has-[input:disabled]:has-[label:active]:bg-neutral-700 not-has-[input:disabled]:has-[label:active]:shadow-[0_0_0_4px_var(--color-neutral-700)] [@media(hover:hover)]:not-has-[input:disabled]:has-[label:hover]:bg-neutral-700 [@media(hover:hover)]:not-has-[input:disabled]:has-[label:hover]:shadow-[0_0_0_4px_var(--color-neutral-700)] not-has-[input:disabled]:has-[label:active]:[&_button]:text-neutral-200 not-has-[input:disabled]:has-[label:active]:[&_button>span]:border-neutral-300 [@media(hover:hover)]:not-has-[input:disabled]:has-[label:hover]:[&_button]:text-neutral-200 [@media(hover:hover)]:not-has-[input:disabled]:has-[label:hover]:[&_button>span]:border-neutral-300";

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
      className={`${controlStyles.labelRow} ${labelStyle(disabled, changed)} ${controlStyles.wrapRow} ${tint}`}
    >
      <label
        className={`${controlStyles.labelRow} ${controlStyles.target} grow`}
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => {
            onChange(event.target.checked);
          }}
          className={`m-0 size-4 shrink-0 ${controlStyles.accent} ${controlStyles.focus}`}
        />
        {label}
      </label>
      {/* Wraps as one, so the label's `grow` never parts `?` from it on a shared line. */}
      <div className={`${controlStyles.labelRow} grow-999 self-stretch`}>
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
    </div>
  );
};
