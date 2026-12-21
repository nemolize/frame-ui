import { controlStyles, labelStyle } from "../control-styles";

export type ToggleProps = {
  readonly label: string;
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly onChange: (checked: boolean) => void;
};

export const Toggle = ({ label, checked, disabled, onChange }: ToggleProps) => (
  <label className={`flex items-center gap-2 ${labelStyle(disabled)}`}>
    <input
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
);
