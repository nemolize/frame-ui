# @nemolize/frame-ui

## 0.5.0

### Minor Changes

- [#31](https://github.com/nemolize/frame-ui/pull/31) [`2a475ae`](https://github.com/nemolize/frame-ui/commit/2a475ae5dadbb23b82b3cab9db89520d8a132cdf) - Animate the height of a `Section` or `Disclosure` body as it opens and closes. A closing body stays visible, and `inert`, until it has shrunk; with reduced motion it folds at once.

- [#26](https://github.com/nemolize/frame-ui/pull/26) [`7a3f1fd`](https://github.com/nemolize/frame-ui/commit/7a3f1fd0d00fd9ffcf93ee114d4342924b9c46b0) - Change colour when a control is hovered or pressed, including by touch, and keep a `Section` title stuck to the top while its section scrolls. The stuck title is filled with `neutral-800`; set `--frame-surface` to your panel's colour if it differs. `DisclosureProps` gains `titleRowClassName`.

### Patch Changes

- [#28](https://github.com/nemolize/frame-ui/pull/28) [`1b2aacb`](https://github.com/nemolize/frame-ui/commit/1b2aacb7f855d4b53350008e7327ed55dce8bd5f) - `Select` draws its own chevron, inset from the right edge like the text on the left, instead of the browser's arrow.

## 0.4.0

### Minor Changes

- [#25](https://github.com/nemolize/frame-ui/pull/25) [`8691a39`](https://github.com/nemolize/frame-ui/commit/8691a396b614706a1273944b2d866d713420ffa9) - Center a closed `Section` title between the lines around it. A `Section` now has the same 12 px below it as above, except the last one. Remove any gap you put between sections, or the space below each title grows by that gap.

- [#23](https://github.com/nemolize/frame-ui/pull/23) [`2f8314e`](https://github.com/nemolize/frame-ui/commit/2f8314e06d33c3ad103e3047de479969fa8376cd) - Make every part easier to hit and to see. Each target is now at least 44×44 px, so panels are taller. Section titles are lighter, the selected `Segmented` option has dark text, and control frames are more visible. `controlStyles` gains `target` and `wrapRow`.

## 0.3.0

### Minor Changes

- [#19](https://github.com/nemolize/frame-ui/pull/19) [`86b2efa`](https://github.com/nemolize/frame-ui/commit/86b2efaac3eb447c4cbd1f33735b3d1a7abc6e37) - Show the same sky focus outline on `Slider`, `Toggle` and `Select`, and dim a disabled `Slider`'s value together with its label. `controlStyles` gains `valueDisabled`, `labelRow`, `belowLabelRow` and `focusSelected`.

- [#20](https://github.com/nemolize/frame-ui/pull/20) [`0c62f24`](https://github.com/nemolize/frame-ui/commit/0c62f24216a2208fb2b2cd508775e77686389445) - `Slider`, `Toggle`, `Segmented` and `Select` take `defaultValue`. While the value differs, the label (and a `Slider`'s value) turns amber and a `↺` button restores the default; `resetLabel` renames it. `controlStyles` gains `labelChanged`, `valueChanged` and `symbol`.

### Patch Changes

- [#18](https://github.com/nemolize/frame-ui/pull/18) [`c7cf155`](https://github.com/nemolize/frame-ui/commit/c7cf155fd9d15a71e3ce3359941c416397075503) - Remove the extra space below the title of a closed `Section`, and of a closed `Disclosure` that comes last in a `space-y-*` stack. Space between sections is still your container's gap; it matches the 12px above a title when that gap is 12px.

- [#16](https://github.com/nemolize/frame-ui/pull/16) [`6fcb1ee`](https://github.com/nemolize/frame-ui/commit/6fcb1ee31aa372456f85c4bee879d83737674a07) - Keep the `Hint` panel on screen beside a side edge, and in a sideways-scrolled container, in older Chromium (131 and 136, for example).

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
