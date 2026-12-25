import { controlStyles } from "../control-styles";

export type ResettableProps<T> = {
  /**
   * While the value differs (`!==`), the part changes colour and offers a reset button.
   * A reset target only: the part stays controlled, unlike with React's `defaultValue`.
   */
  readonly defaultValue?: T | undefined;
  /** Accessible name of the reset button. Defaults to `Reset <label>`. */
  readonly resetLabel?: string | undefined;
};

export const isChanged = <T,>(value: T, defaultValue: T | undefined) =>
  defaultValue !== undefined && value !== defaultValue;

/** Lets the buttons drop to a second line when a narrow row cannot hold them. */
export const resetRow = <T,>(defaultValue: T | undefined) =>
  defaultValue === undefined ? "" : "flex-wrap gap-y-0";

type ResetOptions<T> = ResettableProps<T> & {
  readonly value: T;
  readonly disabled: boolean | undefined;
  readonly onChange: (value: T) => void;
  readonly focus: () => void;
  readonly htmlFor?: string;
};

export const labelReset = <T,>(
  label: string,
  {
    value,
    defaultValue,
    resetLabel = `Reset ${label}`,
    disabled,
    onChange,
    focus,
    htmlFor,
  }: ResetOptions<T>,
) => {
  if (defaultValue === undefined) return null;
  const shown = isChanged(value, defaultValue) && disabled !== true;
  return (
    // Pulled back over the row gap, as `rowFill` is, so a hidden button leaves no dead strip.
    <span className="relative -ml-2 flex shrink-0 items-center self-stretch pl-2">
      {htmlFor === undefined ? null : (
        <label htmlFor={htmlFor} className="absolute inset-0" />
      )}
      <button
        type="button"
        aria-label={resetLabel}
        title={resetLabel}
        onClick={() => {
          onChange(defaultValue);
          // The button hides itself, which would drop focus to the body.
          focus();
        }}
        // Hidden rather than removed, so the row does not shift.
        className={`relative m-0 size-4 rounded border-0 bg-transparent p-0 font-[inherit] text-sm leading-none after:absolute after:inset-0 after:-inset-y-[5px] ${controlStyles.symbol} ${controlStyles.focus} ${shown ? "" : "invisible"}`}
      >
        ↺
      </button>
    </span>
  );
};
