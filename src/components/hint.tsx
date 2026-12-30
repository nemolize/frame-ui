import { useId } from "react";

import { controlStyles } from "../control-styles";

export type HintProps = {
  /** Accessible name of the `?` button. */
  readonly label: string;
  /** Accessible name of the close button. Defaults to `Close`. */
  readonly closeLabel?: string | undefined;
  readonly children: React.ReactNode;
};

export type HintedProps = {
  /** Explanation behind a `?` after the label. */
  readonly hint?: React.ReactNode;
  /** Accessible names of the hint's buttons. Default to `About <label>` and `Close`. */
  readonly hintLabels?:
    { readonly open?: string; readonly close?: string } | undefined;
};

// The panel inherits from wherever the button sits, hence the text resets.
const panel = [
  // Without the Popover API nothing would ever hide the panel.
  "not-supports-[selector(:popover-open)]:hidden",
  "fixed inset-0 m-auto box-border h-fit max-h-[40dvh] w-(--frame-hint-width) [--frame-hint-width:min(18rem,90vw)] overflow-auto",
  "rounded border border-neutral-500 bg-neutral-800 p-3 shadow-lg",
  "text-left font-normal tracking-normal whitespace-normal normal-case wrap-anywhere text-neutral-200 text-sm",
  "supports-[anchor-scope:--frame-hint]:inset-auto supports-[anchor-scope:--frame-hint]:mx-0 supports-[anchor-scope:--frame-hint]:my-1",
  "supports-[anchor-scope:--frame-hint]:[position-anchor:--frame-hint]",
  "supports-[anchor-scope:--frame-hint]:top-[anchor(bottom)]",
  // Older Chromium, 136 for one, lets `anchor-center` run off the screen, so the centring is clamped here.
  "supports-[anchor-scope:--frame-hint]:left-[clamp(0.25rem,anchor(center)-var(--frame-hint-width)/2,100%-var(--frame-hint-width)-0.25rem)]",
  "supports-[anchor-scope:--frame-hint]:[position-try-fallbacks:flip-block]",
  "supports-[anchor-scope:--frame-hint]:[position-visibility:anchors-visible]",
].join(" ");

// Chromium 136, for one, subtracts a sideways scroll after the clamp, which CSS cannot undo.
const realign = (panel: HTMLElement) => {
  const button = panel.previousElementSibling?.getBoundingClientRect();
  const { left, width } = panel.getBoundingClientRect();
  // Without anchor positioning the panel stays in the middle of the screen.
  if (!button || width === 0 || !CSS.supports("anchor-scope", "--frame-hint"))
    return;
  const last = document.documentElement.clientWidth - width - 4;
  const centred = button.left + (button.width - width) / 2;
  const shift = Math.max(4, Math.min(centred, last)) - left;
  if (Math.abs(shift) >= 1) panel.style.translate = `${shift}px`;
};

const onToggle = ({ currentTarget }: React.ToggleEvent<HTMLDivElement>) => {
  currentTarget.style.translate = "";
  // Chromium 131 can send `toggle` before it has applied the scroll offset.
  requestAnimationFrame(() => {
    realign(currentTarget);
  });
};

/** A `?` button that opens an explanation. iOS before 18.3 ignores a tap outside it. */
export const Hint = ({ label, closeLabel = "Close", children }: HintProps) => {
  const id = useId();
  return (
    // The scope ties each panel to its own button although every button shares the anchor name.
    <div className="inline-flex shrink-0 [anchor-scope:--frame-hint]">
      <button
        type="button"
        aria-label={label}
        popoverTarget={id}
        className={`group m-0 flex items-center justify-center rounded border-0 bg-transparent p-0 font-[inherit] [anchor-name:--frame-hint] ${controlStyles.target} ${controlStyles.symbol} ${controlStyles.focus}`}
      >
        <span className="box-border flex size-4 items-center justify-center rounded-full border border-neutral-500 text-xs leading-none group-hover:border-neutral-300 group-active:border-neutral-300">
          ?
        </span>
      </button>
      <div id={id} popover="auto" className={panel} onToggle={onToggle}>
        <button
          type="button"
          aria-label={closeLabel}
          popoverTarget={id}
          popoverTargetAction="hide"
          className={`float-right -mt-1 -mr-1 ml-2 rounded border-0 bg-transparent p-0 text-base leading-none ${controlStyles.target} ${controlStyles.symbol} ${controlStyles.focus}`}
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
};

/** `false` and `""` add no button, so a caller can write `cond && text`. */
export const labelHint = (label: string, { hint, hintLabels }: HintedProps) =>
  typeof hint === "boolean" ||
  hint === undefined ||
  hint === null ||
  hint === "" ? null : (
    <Hint
      label={hintLabels?.open ?? `About ${label}`}
      closeLabel={hintLabels?.close}
    >
      {hint}
    </Hint>
  );

/** Keeps the rest of a label row clickable beside the hint button. */
export const rowFill = (htmlFor: string) => (
  // Pulled back over the row gap, which would otherwise be dead.
  <label htmlFor={htmlFor} className="-ml-2 grow self-stretch pl-2" />
);
