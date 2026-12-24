/** Class strings shared by the parts; exported so an app's own controls can match them. Full literals, so Tailwind finds them. */
export const controlStyles = {
  label: "text-sm text-neutral-200",
  labelDisabled: "text-sm text-neutral-600",
  value: "font-mono text-neutral-400",
  valueDisabled: "font-mono text-neutral-600",
  labelRow: "flex items-center gap-2",
  belowLabelRow: "mt-1",
  accent: "accent-sky-400",
  field:
    "box-border w-full rounded border font-[inherit] border-neutral-700 bg-neutral-800 px-2 py-1 text-xs text-neutral-200",
  focus: "focus-visible:outline-2 focus-visible:outline-sky-400",
  focusSelected: "focus-visible:outline-2 focus-visible:outline-white",
  disabled: "disabled:opacity-50",
  selected: "bg-sky-500 text-white",
  unselected: "bg-neutral-800 text-neutral-300 enabled:hover:bg-neutral-700",
} as const;

export const labelStyle = (disabled: boolean | undefined) =>
  disabled === true ? controlStyles.labelDisabled : controlStyles.label;
