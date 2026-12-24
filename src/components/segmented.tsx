import { type KeyboardEvent, useState } from "react";

import { controlStyles, labelStyle } from "../control-styles";
import { type HintedProps, labelHint } from "./hint";

export type SegmentedOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

export type SegmentedProps<T extends string> = HintedProps & {
  readonly label: string;
  readonly value: T;
  readonly options: readonly SegmentedOption<T>[];
  readonly disabled?: boolean;
  readonly onChange: (value: T) => void;
};

const arrowSteps: Readonly<Record<string, number | undefined>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

export const Segmented = <T extends string>({
  label,
  hint,
  hintLabels,
  value,
  options,
  disabled,
  onChange,
}: SegmentedProps<T>) => {
  // Follows focus, so one Tab still leaves when the parent rejects a change.
  const [focused, setFocused] = useState<T | null>(null);
  const focusedIndex = options.findIndex((option) => option.value === focused);
  // A removed button fires no blur.
  if (focused !== null && focusedIndex < 0) setFocused(null);
  const tabStop =
    focusedIndex >= 0
      ? focusedIndex
      : Math.max(
          0,
          options.findIndex((option) => option.value === value),
        );

  const moveByArrow = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const step = arrowSteps[event.key];
    if (
      step === undefined ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    const option = options[next];
    const button = event.currentTarget.parentElement?.children[next];
    if (next === index || !option || !(button instanceof HTMLButtonElement))
      return;
    button.focus();
    onChange(option.value);
  };

  return (
    <div className={labelStyle(disabled)}>
      <div className={controlStyles.labelRow}>
        <span>{label}</span>
        {labelHint(label, { hint, hintLabels })}
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        className={`${controlStyles.stacked} flex flex-wrap overflow-hidden rounded border border-neutral-700`}
      >
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={index === tabStop ? 0 : -1}
              disabled={disabled}
              onClick={() => {
                onChange(option.value);
              }}
              onFocus={() => {
                setFocused(option.value);
              }}
              onBlur={() => {
                setFocused(null);
              }}
              onKeyDown={(event) => {
                moveByArrow(event, index);
              }}
              // Inset, because the group clips whatever is drawn outside a button.
              className={`m-0 grow basis-0 border-0 px-0.5 py-1 font-[inherit] text-xs focus-visible:-outline-offset-2 ${controlStyles.disabled} ${
                selected
                  ? `${controlStyles.selected} focus-visible:outline-2 focus-visible:outline-white`
                  : `${controlStyles.unselected} ${controlStyles.focus}`
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
