// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

// The values in docs/design-principles.md; change both together.
const allowed = new Set(
  [
    "m-0 m-auto p-0 pt-0 p-3 px-0.5 px-2 py-1 py-3 pb-0 pl-2 ml-2 ml-auto -ml-2 mt-1 -mt-1 -mr-1 mx-0 my-1 mb-0 gap-1 gap-2 gap-y-0 space-y-2",
    "inset-0 inset-auto top-0 basis-0",
    "size-4 size-5 w-full h-fit min-h-[max(2.75rem,44px)] min-w-[max(2.75rem,44px)]",
    "text-xs text-sm text-base text-left leading-none",
    "text-center text-neutral-200 text-neutral-300 text-neutral-400 text-neutral-600 text-neutral-900 text-amber-400",
    "bg-transparent bg-neutral-700 bg-neutral-800 bg-sky-400 bg-sky-500 accent-sky-300 accent-sky-400",
    "border border-0 border-t border-neutral-300 border-neutral-500 border-neutral-800",
    "outline-2 -outline-offset-2 outline-sky-400 outline-neutral-900",
    "rounded rounded-full shadow-lg opacity-50",
  ]
    .join(" ")
    .split(" "),
);

const exceptions: Readonly<Record<string, readonly string[]>> = {
  // The fill's spread past a `Toggle`'s label, which takes no layout space.
  "src/components/toggle.tsx": ["shadow-[0_0_0_4px_var(--color-neutral-700)]"],
  // The stuck title's fill, which an app sets to its panel's colour.
  "src/components/section.tsx": [
    "bg-(--frame-surface,var(--color-neutral-800))",
    // The stuck title row's height, so a focused control clears it.
    "scroll-mt-(--frame-title-height,max(2.75rem,44px))",
    // A CSS property name, not a class.
    "top",
  ],
  // A keyframe value, not a class.
  "src/components/use-fold-animation.ts": ["border-box"],
  "src/components/disclosure.tsx": ["[font:inherit]"],
  // The text's share of a 44px option, beside the button's `px-0.5`.
  "src/components/segmented.tsx": ["min-w-[max(2.5rem,44px-0.25rem)]"],
  "src/components/select.tsx": [
    // WebKit ignores `min-height` on a `<select>`.
    "h-[max(2.75rem,44px)]",
    // The drawn chevron's place, and the room the text leaves for it.
    "end-1",
    "pe-6",
  ],
  // Placing the panel.
  "src/components/hint.tsx": [
    "max-h-[40dvh]",
    "w-(--frame-hint-width)",
    "[--frame-hint-width:min(18rem,90vw)]",
    "[anchor-scope:--frame-hint]",
    "[anchor-name:--frame-hint]",
    "[position-anchor:--frame-hint]",
    "[position-try-fallbacks:flip-block]",
    "[position-visibility:anchors-visible]",
    "top-[anchor(bottom)]",
    "left-[clamp(0.25rem,anchor(center)-var(--frame-hint-width)/2,100%-var(--frame-hint-width)-0.25rem)]",
  ],
};

/** Utilities that must be listed, however the value is spelled. */
const checked =
  /^(?:\[|-?(?:[pm](?:[xytrblse]|bs|be)?(?=-)|(?:min-|max-)?(?:block|inline)(?=-(?!(?:flex|block|grid|table)$))|caret|decoration|from|via|to|drop-shadow|gap|space|inset|top|right|bottom|left|start|end|translate|basis|indent|scroll-[pm][xytrblse]?|size|(?:min-|max-)?[wh]|text|leading|bg|border|divide|outline|ring|accent|fill|stroke|placeholder|shadow|opacity|rounded)(?:-|$))/;

const utility = (token: string) => {
  let depth = 0;
  let start = 0;
  [...token].forEach((char, index) => {
    if (char === "[" || char === "(") depth += 1;
    else if (char === "]" || char === ")") depth -= 1;
    else if (char === ":" && depth === 0) start = index + 1;
  });
  return token.slice(start).replace(/^!|!$/g, "");
};

const offScale = (classes: string, path = "") =>
  classes.split(/\s+/).filter((token) => {
    const name = utility(token);
    return (
      checked.test(name) &&
      !allowed.has(name) &&
      !exceptions[path]?.includes(name)
    );
  });

const stringLiterals = (path: string) => {
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node))
      found.push(node.text);
    ts.forEachChild(node, visit);
  };
  visit(
    ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
    ),
  );
  return found;
};

const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => /(?<!\.test)\.tsx?$/.test(file))
  .map((file) => join("src", file));

describe("design scale", () => {
  it.each(
    [
      "p-4 hover:gap-1.5 -mt-[3px] py-0.5 pl-0.5 size-7 w-7 w-0.5 h-px max-w-sm",
      "text-lg text-lg/6 text-[.9rem] text-[calc(1rem+1px)] text-(length:--x)",
      "bg-red-500 bg-[red] bg-(--x) divide-red-500 text-neutral-700 bg-black",
      "top-5 translate-x-7 border-4 outline-4 rounded-md opacity-30 leading-loose",
      "[padding:7px] -inset-y-[5px] caret-red-500 decoration-red-500 from-red-500 via-red-500",
      "to-red-500 drop-shadow-lg block-8 max-inline-8 pbs-4 mbe-4",
    ]
      .join(" ")
      .split(" "),
  )("rejects %s", (token) => {
    expect(offScale(token)).toEqual([token]);
  });

  it("accepts listed values behind variants, and unchecked utilities", () => {
    expect(
      offScale(
        "after:inset-0 hover:border-neutral-300 [&[hidden]]:hidden! flex inline-flex -rotate-90",
      ),
    ).toEqual([]);
  });

  // A touch shows no `hover:`, so each hover colour needs its `active:` twin.
  it.each(sources)("%s presses as it hovers", (path) => {
    // Per literal, so one string's `active:` cannot stand in for another's.
    const unpaired = stringLiterals(path).flatMap((literal) => {
      const classes = literal.split(/\s+/);
      return classes
        .filter((token) => token.includes("hover"))
        .filter(
          (token) =>
            !classes.includes(
              token
                .replace("[@media(hover:hover)]:", "")
                .replaceAll("hover", "active"),
            ),
        );
    });
    expect(unpaired).toEqual([]);
  });

  it.each(sources)("%s stays on the scales", (path) => {
    expect(
      stringLiterals(path).flatMap((classes) => offScale(classes, path)),
    ).toEqual([]);
  });
});
