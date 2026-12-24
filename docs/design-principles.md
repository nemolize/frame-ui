# Design principles

How the parts are sized, spaced and coloured, so that a new part looks like the ones already here.

`tests/design-scale.test.ts` holds the allowed values and fails on any other in `src/`.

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

`0.5` is only for saving width, as in the `Segmented` options.

## Size

| Where                   | Value    |
| ----------------------- | -------- |
| Checkbox and `?` button | `size-4` |
| Fold chevron            | `size-5` |
| Close button of a panel | `size-6` |

Widen a small tap target with a pseudo-element rather than growing the row.

## Type

- `text-sm`: labels and explanations.
- `text-xs`: text inside a control, and section titles.
- `text-base`: a symbol used as a button (`×`).

## Colour

`neutral` for surfaces and text, `sky` for focus and selection, both from Tailwind's default palette so they follow the app's theme.

## Corners

`rounded`, or `rounded-full` for a round button.

## States

- Focus: `controlStyles.focus` on every focusable element. Draw it inside (`-outline-offset-2`) only where a parent would clip it. On a selected fill (`controlStyles.selected`), where sky would not show, the outline is white.
- Disabled: the label and a value shown beside it turn `neutral-600`. A drawn control keeps its own text colour and adds `controlStyles.disabled`, which fades it whole; a native checkbox or range keeps the browser's disabled look.

## Exceptions

A value off these scales needs a reason that the scale cannot meet, and an entry in the test's exception list.
