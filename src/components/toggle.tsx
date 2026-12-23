import { useId } from "react";

import { controlStyles, labelStyle } from "../control-styles";
import { type HintedProps, labelHint, rowFill } from "./hint";

export type ToggleProps = HintedProps & {
  readonly label: string;
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly onChange: (checked: boolean) => void;
};

export const Toggle = ({
  label,
  hint,
  hintLabels,
  checked,
  disabled,
  onChange,
}: ToggleProps) => {
  const id = useId();
  return (
    <div className={`flex items-center gap-2 ${labelStyle(disabled)}`}>
      <label className="flex items-center gap-2">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => {
            onChange(event.target.checked);
          }}
          className={`m-0 size-4 ${controlStyles.accent}`}
        />
        {label}
      </label>
      {labelHint(label, { hint, hintLabels })}
      {rowFill(id)}
    </div>
  );
};
