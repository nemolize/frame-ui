# Design principles

How the parts are sized, spaced and coloured, so that a new part looks like the ones already here.

`tests/design-scale.test.ts` lists the allowed classes for spacing, size, position, text size and line height, colour, border, outline, corners, shadow and opacity, and fails on any other of those in `src/`.
Other properties are left to review.

## Where a value goes

- Used by more than one part with the same meaning, or the disabled or selected counterpart of such a value: add it to `controlStyles` in `src/control-styles.ts`.
- Used once: write the Tailwind class in the part.
- Do not add custom `@theme` tokens. An app that scans `dist/` with its own Tailwind would not have them, and the classes would silently produce nothing.

## Spacing

Steps are Tailwind's `0.5`, `1`, `2` and `3` (2, 4, 8 and 12 px at the default root size), plus `0`.

| Where                                        | Value         |
| -------------------------------------------- | ------------- |
| Between a label row and its control          | `mt-1`        |
| Items in a label row                         | `gap-2`       |
| Inside a fold's title row                    | `gap-1`       |
| Between parts                                | `space-y-2`   |
| Above a section, and inside a floating panel | `pt-3`, `p-3` |
| Inside a field or an option                  | `px-2 py-1`   |

`0.5` is only for saving width, as in the `Segmented` options.

## Size

| Where                   | Value    |
| ----------------------- | -------- |
| Checkbox, `?` and `↺`   | `size-4` |
| Fold chevron            | `size-5` |
| Close button of a panel | `size-6` |

A fixed width or height is written as `size-*`.
Widen a small tap target with a pseudo-element rather than growing the row.

## Type

- `text-sm`: labels and explanations.
- `text-xs`: text inside a control, and section titles.
- `text-base`: the `×` of a close button.

## Colour

`neutral` for surfaces and text, `sky` for focus and selection, `amber` for a value away from its default, all from Tailwind's default palette so they follow the app's theme.

| Role                                    | Value                                 |
| --------------------------------------- | ------------------------------------- |
| Labels, explanations, text in a control | `neutral-200`                         |
| An unselected option                    | `neutral-300`, hover `bg-neutral-700` |
| Values                                  | `neutral-400`                         |
| Label and value away from the default   | `amber-400`                           |
| Symbol buttons                          | `neutral-400`, hover `neutral-200`    |
| Section titles                          | `neutral-500`                         |
| Disabled text                           | `neutral-600`                         |
| Control and panel surface               | `bg-neutral-800`                      |
| Frame of a control or panel             | `border-neutral-700`                  |
| Line between sections                   | `border-neutral-800`                  |
| `?` button ring                         | `neutral-500`, hover `300`            |
| Focus and native accent                 | `sky-400`                             |
| Selected fill                           | `sky-500` with white text             |

## Corners

`rounded`, or `rounded-full` for a round button.

## States

- Focus: `controlStyles.focus` on every focusable element. Draw it inside (`-outline-offset-2`) only where a parent would clip it. On a selected fill (`controlStyles.selected`), where sky would not show, use `controlStyles.focusSelected`.
  A checkbox keeps the browser's own 2px offset: with none, the sky outline is lost against the sky check.
- Disabled: the label and a value shown beside it turn `neutral-600`. A drawn control keeps its own text colour and adds `controlStyles.disabled`, which fades it whole; a native checkbox or range keeps the browser's disabled look.

## Default values

A part given `defaultValue` turns its label (and a `Slider`'s value) `amber-400` while the value differs, and shows `↺` after the label and `?`.
The button is `invisible` otherwise, so the row does not shift.
A disabled part keeps its disabled colour and hides the button.

## Exceptions

A new value goes into the test's list together with its row here.
A one-off that the scales cannot meet goes into the test's per-file exceptions, with the reason.
