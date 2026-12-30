# Design principles

How the parts are sized, spaced and coloured, so that a new part looks like the ones already here and can be used by more people.

`tests/design-scale.test.ts` lists the allowed classes for spacing, size, position, text size and line height, colour, border, outline, corners, shadow and opacity, and fails on any other of those in `src/`.
Other properties are left to review.

## Sources

[Apple's Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) (HIG) lead, and usability and accessibility come before density.
Where the others differ from HIG, HIG wins.
Their principles are adopted, not their token sets, so that there is one scale.

| Source                                                                             | Adopted here                                                                                    |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility) | 44×44 targets, 4.5:1 text contrast, text that can be enlarged to 200%, few equal-width segments |
| [Material Design 3](https://m3.material.io/foundations/designing/structure)        | A target may be larger than the glyph drawn in it; 8 px keeps neighbouring parts apart          |
| [Fluent 2](https://fluent2.microsoft.design/layout)                                | A 4 px base unit; reflow without sideways scrolling at a 320 px viewport                        |
| [Carbon](https://carbondesignsystem.com/elements/spacing/overview/)                | One spacing scale, whose values do not change with the screen size                              |
| [Atlassian](https://atlassian.design/foundations/spacing)                          | Spacing tokens, not a column grid, place small elements                                         |
| [Ant Design](https://ant.design/docs/spec/font)                                    | A 14 px base size and only a few text sizes                                                     |

Two places depart from HIG:

- Text is smaller than the iOS default of 17 pt, to keep a panel from covering the picture. It stays above HIG's minimum of 11 pt and follows the reader's text size.
- Parts are 8 px apart, less than the padding HIG suggests around a bezelled control.

## Where a value goes

- Used by more than one part with the same meaning, or the disabled or selected counterpart of such a value: add it to `controlStyles` in `src/control-styles.ts`.
- Used once: write the Tailwind class in the part.
- Do not add custom `@theme` tokens. An app that scans `dist/` with its own Tailwind would not have them, and the classes would silently produce nothing.

## Spacing

Steps are Tailwind's `0.5`, `1`, `2` and `3` (2, 4, 8 and 12 px at the default root size), plus `0`, and `6` (24 px) to keep text clear of a `Select`'s chevron.

| Where                                                  | Value         |
| ------------------------------------------------------ | ------------- |
| Between a label row and its control                    | `mt-1`        |
| Items in a label row                                   | `gap-2`       |
| Inside a fold's title row                              | `gap-1`       |
| Between parts                                          | `space-y-2`   |
| Above and below a section, and inside a floating panel | `py-3`, `p-3` |
| Inside a field or an option                            | `px-2 py-1`   |
| `Select` chevron from the right of its field           | `right-1`     |
| Right of a `Select`'s text, to clear the chevron       | `pr-6`        |

`0.5` is only for saving width, as in the `Segmented` options.

## Size

A **target** is the area that takes pointer input.
An **interactive element** is a `button`, `select`, range input, or checkbox together with its label.
The label of a `Slider` or `Select` only moves focus, so it is not one.

Every interactive element has a target of at least 44×44 CSS px, on every device and whatever the root font size, and no two targets overlap.
A larger root font size makes targets larger.
Take `controlStyles.target` for it, and make the element itself that large rather than a pseudo-element around it.

| Where                                   | Value                                                                                                                                                            |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Interactive element                     | `min-h-[max(2.75rem,44px)] min-w-[max(2.75rem,44px)]`                                                                                                            |
| `Segmented` option                      | the same minimum height, and `min-w-[max(2.5rem,44px-0.25rem)]` on its text: with the option's `px-0.5` that makes 44 px, and a long name still sets its minimum |
| Checkbox, `?` ring and `Select` chevron | `size-4`                                                                                                                                                         |
| Fold chevron                            | `size-5`                                                                                                                                                         |

A fixed width or height is written as `size-*`.
`Select` also takes `h-[max(2.75rem,44px)]`: WebKit ignores `min-height` on a `<select>`.

## Type

- `text-sm`: labels, explanations and `↺`.
- `text-xs`: text inside a control, section titles and `?`.
- `text-base`: the `×` of a close button.

Sizes are in rem and are the same for mouse and touch.

## Layout

There is no column grid and there are no breakpoints: a part takes the width of its container and wraps inside it.
A label row keeps `flex-wrap`, so that `?` and `↺` drop to the next line, and `Segmented` options wrap onto further rows.
A `Section`'s title row sticks to the top while its section scrolls, over an opaque fill (`--frame-surface`, else `neutral-800`). A control that takes focus is scrolled clear of it (a `textarea` is not: the browser scrolls to its caret), and closing a section from its stuck title keeps that title in view.
A `Disclosure` does not stick, or it would cover the title of the section around it.

Nothing scrolls sideways or is cut off in a 128 px container, at a 320 px viewport, or at 200% text size.

Labels and controls share their left edge, a `Slider`'s value sits at the right edge, and the items of a row are centred on each other.
The one exception is a `Slider`'s value, which shares the label's baseline so that it stays on the label's line when the row wraps.

## Contrast

On the dark surfaces below, text is at least 4.5:1.
A boundary or indicator **needed to identify a control or its state** (the frame of a control or panel, the `?` ring, the selected fill, the focus outline) is at least 3:1 against what it sits on.
Disabled states and decorative dividers are exempt.

A story that fails the axe checks fails `pnpm run test`.
axe checks text contrast, not the 3:1 of boundaries or the size of a target; check those when changing a colour or a size.
`stories/Targets.stories.tsx` asserts target size and overlap; add a new part to it.

## Colour

`neutral` for surfaces and text, `sky` for focus and selection, `amber` for a value away from its default, all from Tailwind's default palette so they follow the app's theme.

| Role                                    | Value                              |
| --------------------------------------- | ---------------------------------- |
| Labels, explanations, text in a control | `neutral-200`                      |
| An unselected option                    | `neutral-300`                      |
| Values                                  | `neutral-400`                      |
| Label and value away from the default   | `amber-400`                        |
| Symbol buttons and section titles       | `neutral-400`, hover `neutral-200` |
| Disabled text                           | `neutral-600`                      |
| Control and panel surface               | `bg-neutral-800`                   |
| Frame of a control or panel             | `border-neutral-500`               |
| Line between sections                   | `border-neutral-800`, decorative   |
| `?` button ring                         | `neutral-500`, hover `300`         |
| Focus and native accent                 | `sky-400`                          |
| Selected fill                           | `sky-500` with `neutral-900` text  |
| Hovered or pressed selected fill        | `sky-400`                          |
| Hovered or pressed option, field, label | `bg-neutral-700`                   |
| Hovered or pressed range                | `accent-sky-300`                   |

## Corners

`rounded`, or `rounded-full` for a round button.

## States

- Hover and press: every enabled interactive element changes colour, and `active:` matches `hover:`. Tailwind applies `hover:` only where the pointer can hover, so `active:` is what a touch shows. A disabled one does not change.
- Focus: `controlStyles.focus` on every focusable element. Draw it inside (`-outline-offset-2`) only where a parent would clip it. On a selected fill (`controlStyles.selected`), where sky would not show, use `controlStyles.focusSelected`, which always draws inside: outside the fill it would be lost on the page.
  A checkbox keeps the browser's own 2px offset: with none, the sky outline is lost against the sky check.
- Disabled: the label and a value shown beside it turn `neutral-600`. A drawn control keeps its own text colour and adds `controlStyles.disabled`, which fades it whole; a native checkbox or range keeps the browser's disabled look.

## Default values

A part given `defaultValue` turns its label (and a `Slider`'s value) `amber-400` while the value differs, and shows `↺` after the label and `?`.
The button is `invisible` otherwise, so the row does not shift.
A disabled part keeps its disabled colour and hides the button.

## Exceptions

A new value goes into the test's list together with its row here.
A one-off that the scales cannot meet goes into the test's per-file exceptions, with the reason.
