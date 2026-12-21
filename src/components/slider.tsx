import { cn } from "../lib/cn";

export type SliderProps = {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number | "any";
  readonly format: (value: number) => string;
  readonly onChange: (value: number) => void;
  readonly disabled?: boolean;
  /** The number shown beside the label; defaults to `value`. Lets a control show a derived value while the track keeps the raw one. */
  readonly shown?: number;
  readonly className?: string;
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
  className,
}: SliderProps) => (
  <label
    className={cn(
      "block text-sm",
      disabled === true ? "text-neutral-600" : "text-neutral-200",
      className,
    )}
  >
    <span className="flex justify-between">
      <span>{label}</span>
      <span className="font-mono text-neutral-400">{format(shown)}</span>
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
      className="mt-1 w-full accent-sky-400"
    />
  </label>
);
