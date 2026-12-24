import { useId } from "react";

import { controlStyles, labelStyle } from "../control-styles";
import { type HintedProps, labelHint, rowFill } from "./hint";

export type SliderProps = HintedProps & {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number | "any";
  readonly format: (value: number) => string;
  readonly onChange: (value: number) => void;
  readonly disabled?: boolean;
  /** Defaults to `value`. */
  readonly shown?: number;
};

export const Slider = ({
  label,
  hint,
  hintLabels,
  value,
  min,
  max,
  step,
  format,
  onChange,
  disabled,
  shown = value,
}: SliderProps) => {
  const id = useId();
  return (
    // Two labels rather than a wrapping one, which may not hold the hint's button.
    <div className={labelStyle(disabled)}>
      <div className="flex justify-between">
        <div className={`${controlStyles.labelRow} grow`}>
          <label htmlFor={id}>{label}</label>
          {labelHint(label, { hint, hintLabels })}
          {rowFill(id)}
        </div>
        <label
          htmlFor={id}
          className={`pl-2 ${disabled === true ? controlStyles.valueDisabled : controlStyles.value}`}
        >
          {format(shown)}
        </label>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
        className={`m-0 w-full ${controlStyles.belowLabelRow} ${controlStyles.accent} ${controlStyles.focus}`}
      />
    </div>
  );
};
