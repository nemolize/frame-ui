# @nemolize/frame-ui

Control UI parts for real-time graphics apps, built so they never compete with the renderer for the frame budget.

- **Plain elements** for every input that updates while it is dragged or clicked (`Slider`, `Toggle`, `Segmented`, `Select`): a native `<input>` / `<select>` / `<button>`, no pointer-capture layer.
- **No runtime styling.** Tailwind CSS 4 is the authoring and build tool only; the package ships one prebuilt `styles.css`, so consumers do not need Tailwind.
- **Small and tree-shakeable.** ESM, one module per source file, `sideEffects` limited to CSS, runtime dependencies `clsx` and `tailwind-merge` only. `react` is a peer dependency.

## Install

```sh
pnpm add @nemolize/frame-ui
```

```ts
import "@nemolize/frame-ui/styles.css";
import { Slider, Toggle } from "@nemolize/frame-ui";
```

## Parts

| Part        | What it is                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `Slider`    | Range input with a label and a formatted value; `shown` displays a value other than the track's |
| `Toggle`    | Labelled checkbox                                                                               |
| `Segmented` | `radiogroup` of buttons, generic over the option values                                         |
| `Select`    | Labelled native select, generic over the option values; its accessible name is the label alone  |
| `Section`   | Titled fold with a bordered top; `Disclosure` is the same fold without the border               |

`Section` and `Disclosure` are controlled (`open`, `onToggle`) and keep their children mounted when closed (`hidden`), so state inside a folded section survives. Where the open state is stored is the app's choice.

## Development

```sh
pnpm install
pnpm run verify   # lint, tests, build, package check, Storybook build
pnpm run storybook
```
