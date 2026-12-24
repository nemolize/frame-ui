# @nemolize/frame-ui

## 0.2.0

### Minor Changes

- [#15](https://github.com/nemolize/frame-ui/pull/15) [`708d3d4`](https://github.com/nemolize/frame-ui/commit/708d3d41b1a9a9cda4f51401dfcbdd2262b74e4b) - Add `Hint`, a `?` button that opens an explanation, and a `hint` prop on `Slider`, `Toggle`, `Segmented` and `Select` that puts one after the label.

### Patch Changes

- [#13](https://github.com/nemolize/frame-ui/pull/13) [`b5c637f`](https://github.com/nemolize/frame-ui/commit/b5c637f6a837c533a2047cff8c28ba7696f3bc8c) - `Segmented` now follows the radio group keyboard pattern: Tab enters at the selected option and leaves with one more Tab, and the arrow keys move the selection.

## 0.1.1

### Patch Changes

- Fix `Segmented` and `Select` text being larger than `text-xs`: the font reset now inherits only the font family, not the size.

## 0.1.0

### Minor Changes

- [#1](https://github.com/nemolize/frame-ui/pull/1) [`92550f5`](https://github.com/nemolize/frame-ui/commit/92550f5189454ba7a14b82480463b93cfc5740be) - First release: `Slider`, `Toggle`, `Segmented`, `Select`, `Section` and `Disclosure`.
