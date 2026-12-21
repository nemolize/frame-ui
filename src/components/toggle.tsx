import { cn } from "../lib/cn";

export type ToggleProps = {
  readonly label: string;
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly className?: string;
};

export const Toggle = ({
  label,
  checked,
  disabled,
  onChange,
  className,
}: ToggleProps) => (
  <label
    className={cn(
      "flex items-center gap-2 text-sm",
      disabled === true ? "text-neutral-600" : "text-neutral-200",
      className,
    )}
  >
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(event) => {
        onChange(event.target.checked);
      }}
      className="size-4 accent-sky-400"
    />
    {label}
  </label>
);
