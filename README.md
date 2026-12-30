# @nemolize/frame-ui

Control UI parts for real-time graphics apps, built so they never compete with the renderer for the frame budget.

- **Plain elements** for every input that updates while it is dragged or clicked (`Slider`, `Toggle`, `Segmented`, `Select`): a native `<input>` / `<select>` / `<button>`, no pointer-capture layer.
- **No runtime styling.** Tailwind CSS 4 is the authoring and build tool only; the package ships one prebuilt `styles.css`, so consumers do not need Tailwind.
- **Small and tree-shakeable.** ESM, one module per source file, `sideEffects` limited to CSS, no runtime dependencies. `react` is a peer dependency.

Catalogue: <https://nemolize.github.io/frame-ui/>

## Install

```sh
pnpm add @nemolize/frame-ui
```

```ts
import "@nemolize/frame-ui/styles.css";
import { Slider, Toggle } from "@nemolize/frame-ui";
```

### An app that already uses Tailwind 4

Do not import `styles.css`: it would repeat Tailwind's utilities in a second stylesheet and fight your own. Let your Tailwind scan the package instead, so one cascade generates every class:

```css
@import "tailwindcss";
@source "../node_modules/@nemolize/frame-ui/dist";
```

In an app without Tailwind, the rules sit in `@layer utilities`: an unlayered reset of your own (normalize.css and the like) beats them, so put it in a lower layer.

The classes are Tailwind's default `neutral`, `sky` and `amber` palettes, so the look follows your theme.

`controlStyles` exports the shared class strings (label, value, field, focus, selected, for example) for controls of your own that should match. The [design principles](https://github.com/nemolize/frame-ui/blob/main/docs/design-principles.md) say which sizes and spacing to use.

## Parts

| Part        | What it is                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------- |
| `Slider`    | Range input with a label and a formatted value; `shown` displays a value other than the track's                 |
| `Hint`      | `?` button that opens an explanation on tap or click; a native popover, closed by its `×`, Esc or a tap outside |
| `Toggle`    | Labelled checkbox                                                                                               |
| `Segmented` | `radiogroup` of buttons, generic over the option values                                                         |
| `Select`    | Labelled native select, generic over the option values; its accessible name is the label alone                  |
| `Section`   | Titled fold with a bordered top; `Disclosure` is the same fold without the border                               |

`Slider`, `Toggle`, `Segmented` and `Select` take `hint`, which puts a `Hint` after the label. `hintLabels={{ open, close }}` replaces the English accessible names (`About <label>`, `Close`); `Hint` itself takes `label` and `closeLabel`.

```tsx
<Toggle
  label="Bloom"
  hint="Glow around bright areas."
  checked={bloom}
  onChange={setBloom}
/>
```

Where the browser lacks CSS anchor positioning (Safari before 26, for one), the explanation opens in the middle of the screen instead of beside the button. iOS before 18.3 does not close it on a tap outside, so use `×` there; browsers without the Popover API (Safari before 17) show the button but no explanation.

`Slider`, `Toggle`, `Segmented` and `Select` also take `defaultValue`. While the value differs from it, the label (and a `Slider`'s value) changes colour and a `↺` button calls `onChange(defaultValue)`; a disabled part shows neither. The comparison is exact (`!==`), so a `Slider` value that only formats like the default still counts as changed. Unlike React's `defaultValue`, it is not an initial value: the part stays controlled. `resetLabel` replaces the button's English accessible name (`Reset <label>`).

```tsx
<Slider
  label="Exposure"
  value={exposure}
  defaultValue={1}
  min={0}
  max={4}
  step={0.1}
  format={(v) => v.toFixed(1)}
  onChange={setExposure}
/>
```

`Section` and `Disclosure` are controlled (`open`, `onToggle`) and keep their children mounted when closed (`hidden`), so state inside a folded section survives. Opening and closing animate the height, unless the reader asks for reduced motion; a closed body becomes `hidden` once it has shrunk. Where the open state is stored is the app's choice.

A `Section` carries its own space above and below, so stack sections as siblings with no gap between them.

A `Section`'s title sticks to the top of the scrolling container while its section scrolls. Its fill is `neutral-800`; set `--frame-surface` to your panel's colour if it differs. Put no top padding on the scrolling element itself, or the content shows in the gap above the stuck title; pad an element inside it. `overflow: hidden`, `auto` or `scroll` on an element between the two stops the title sticking; `clip` does not. Open a popup from `action` in the top layer (`popover`, as `Hint` does): otherwise the next title can cover it, on touch screens above all.

## Releasing

Add a changeset (`pnpm run changeset`) and merge. The Release workflow then opens a version PR; merging it publishes to npm through trusted publishing.

## Development

```sh
pnpm install
pnpm exec playwright install --only-shell chromium   # once, for the Storybook tests
pnpm run verify   # lint, tests, build, package check, Storybook build
pnpm run storybook
```

### Previews

Each pull request's Storybook is uploaded to the `frame-ui-preview` Cloudflare Worker, and its URL is written into the PR description (`.github/workflows/preview.yml`). Fork and Renovate pull requests are skipped. The workflow reads `CLOUDFLARE_API_TOKEN` from the `preview` environment; that token is scoped to the preview Worker alone.
