import { controlStyles, labelStyle } from "../control-styles";

export type SliderProps = {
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
  value,
  min,
  max,
  step,
  format,
  onChange,
  disabled,
  shown = value,
}: SliderProps) => (
  <label className={`block ${labelStyle(disabled)}`}>
    <span className="flex justify-between">
      <span>{label}</span>
      <span className={controlStyles.value}>{format(shown)}</span>
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={(event) => {
        onChange(Number(event.target.value));
      }}
      className={`m-0 mt-1 w-full ${controlStyles.accent}`}
    />
  </label>
);
