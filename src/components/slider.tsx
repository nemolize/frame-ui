import { useId } from "react";

import { controlStyles, labelStyle, valueStyle } from "../control-styles";
import { type HintedProps, labelHint, rowFill } from "./hint";
import { isChanged, labelReset, type ResettableProps } from "./reset";

export type SliderProps = HintedProps &
  ResettableProps<number> & {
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
  defaultValue,
  resetLabel,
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
  const changed = isChanged(value, defaultValue);
  return (
    // Two labels rather than a wrapping one, which may not hold the hint's button.
    <div className={labelStyle(disabled, changed)}>
      {/* The value drops below only when the label row cannot narrow any further. */}
      <div className="flex flex-wrap items-baseline justify-between">
        <div
          className={`${controlStyles.labelRow} grow basis-0 ${controlStyles.wrapRow}`}
        >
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
        <label
          htmlFor={id}
          className={`ml-auto pl-2 ${valueStyle(disabled, changed)}`}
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
        className={`m-0 w-full ${controlStyles.target} ${controlStyles.belowLabelRow} ${controlStyles.accent} enabled:hover:accent-sky-300 enabled:active:accent-sky-300 ${controlStyles.focus}`}
      />
    </div>
  );
};
