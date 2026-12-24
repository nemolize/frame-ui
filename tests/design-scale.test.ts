// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

// The scales in docs/design-principles.md; change both together.
const spacing = ["0", "1", "2", "3"];
// `0.5` saves width, so only horizontal padding and margin take it.
const inlineSpacing = [...spacing, "0.5"];
const exceptions: Readonly<Record<string, readonly string[]>> = {
  "src/components/hint.tsx": ["-inset-y-[5px]", "max-h-[40dvh]"],
};

const colored =
  "(?:bg|text|border(?:-[xytrblse])?|outline|ring|accent|fill|stroke|shadow|decoration|caret|from|via|to)";

const rules: readonly (readonly [RegExp, readonly string[]])[] = [
  [/^-?[pm]x-(.+)$/, [...inlineSpacing, "auto"]],
  [/^-?(?:p[ytrblse]?|gap(?:-[xy])?|space-[xy])-(.+)$/, spacing],
  [/^-?m[ytrblse]?-(.+)$/, [...spacing, "auto"]],
  [/^-?inset(?:-[xy])?-(.+)$/, [...spacing, "auto"]],
  [/^size-(.+)$/, ["4", "5", "6"]],
  // A fixed width or height is written as `size-*`.
  [/^(?:(?:min|max)-)?[wh]-([1-9[].*)$/, []],
  [
    /^text-((?:\d*xs|sm|base|lg|\d*xl)(?:\/.+)?|\[(?:[\d.]|length:).*)$/,
    ["xs", "sm", "base"],
  ],
  [/^rounded(?:-(.+))?$/, ["", "full"]],
  [new RegExp(`^${colored}-([a-z]+)-\\d{2,3}(?:\\/.+)?$`), ["neutral", "sky"]],
  [new RegExp(`^${colored}-(black(?:\\/.+)?|\\[(?:#|rgb|hsl|okl).*)$`), []],
];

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
    if (exceptions[path]?.includes(name)) return false;
    return rules.some(([pattern, allowed]) => {
      const match = pattern.exec(name);
      return match !== null && !allowed.includes(match[1] ?? "");
    });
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
      "p-4 hover:gap-1.5 -mt-[3px] py-0.5 gap-y-0.5 size-7 w-7 h-[30px]",
      "text-lg text-lg/6 text-[.9rem] text-[length:17px] rounded-md",
      "bg-red-500 hover:bg-red-500/[.5] bg-black text-[#f00] -inset-y-[5px]",
    ]
      .join(" ")
      .split(" "),
  )("rejects %s", (token) => {
    expect(offScale(token)).toEqual([token]);
  });

  it("accepts values on the scales", () => {
    expect(
      offScale(
        "m-0 px-0.5 after:-inset-x-2 size-6 w-full text-xs rounded text-white border-neutral-700 outline-offset-2 [&[hidden]]:hidden! m-auto -rotate-90",
      ),
    ).toEqual([]);
  });

  it.each(sources)("%s stays on the scales", (path) => {
    expect(
      stringLiterals(path).flatMap((classes) => offScale(classes, path)),
    ).toEqual([]);
  });
});
