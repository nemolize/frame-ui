/** Class strings shared by the parts; exported so an app's own controls can match them. Full literals, so Tailwind finds them. */
export const controlStyles = {
  label: "text-sm text-neutral-200",
  labelDisabled: "text-sm text-neutral-600",
  labelChanged: "text-sm text-amber-400",
  value: "font-mono text-neutral-400",
  valueDisabled: "font-mono text-neutral-600",
  valueChanged: "font-mono text-amber-400",
  labelRow: "flex items-center gap-2",
  /** Lets a row's buttons drop to the next line when a narrow container cannot hold them. */
  wrapRow: "flex-wrap gap-y-0",
  /** The smallest area that takes pointer input: 44px, or more under a larger root font size. */
  target: "min-h-[max(2.75rem,44px)] min-w-[max(2.75rem,44px)]",
  belowLabelRow: "mt-1",
  accent: "accent-sky-400",
  symbol: "text-neutral-400 hover:text-neutral-200 active:text-neutral-200",
  field:
    "box-border w-full rounded border font-[inherit] border-neutral-500 bg-neutral-800 px-2 py-1 text-xs text-neutral-200 enabled:hover:bg-neutral-700 enabled:active:bg-neutral-700",
  focus: "focus-visible:outline-2 focus-visible:outline-sky-400",
  focusSelected:
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-900",
  disabled: "disabled:opacity-50",
  peerDisabled: "peer-disabled:opacity-50",
  selected:
    "bg-sky-500 text-neutral-900 enabled:hover:bg-sky-400 enabled:active:bg-sky-400",
  unselected:
    "bg-neutral-800 text-neutral-300 enabled:hover:bg-neutral-700 enabled:active:bg-neutral-700",
} as const;

export const labelStyle = (disabled: boolean | undefined, changed = false) => {
  if (disabled === true) return controlStyles.labelDisabled;
  return changed ? controlStyles.labelChanged : controlStyles.label;
};

export const valueStyle = (disabled: boolean | undefined, changed: boolean) => {
  if (disabled === true) return controlStyles.valueDisabled;
  return changed ? controlStyles.valueChanged : controlStyles.value;
};
