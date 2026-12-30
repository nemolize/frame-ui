import { useLayoutEffect, useRef, useState } from "react";

// The theme variables the chevron's `transition-transform` follows, with Tailwind's defaults.
const timing = (style: CSSStyleDeclaration): KeyframeAnimationOptions => {
  const duration = style
    .getPropertyValue("--default-transition-duration")
    .trim();
  const value = Number.parseFloat(duration);
  return {
    // `0s` turns transitions off, so only a missing value takes the default.
    duration: Number.isNaN(value)
      ? 150
      : value * (/\ds$/.test(duration) ? 1000 : 1),
    easing:
      style.getPropertyValue("--default-transition-timing-function").trim() ||
      "cubic-bezier(0.4, 0, 0.2, 1)",
  };
};

const canAnimate = () =>
  typeof Element !== "undefined" &&
  "animate" in Element.prototype &&
  !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const foldId = "frame-fold";

const px = (value: string) => Number.parseFloat(value) || 0;

// Not `getBoundingClientRect`, which an ancestor's `transform` scales.
const layoutHeight = (style: CSSStyleDeclaration) =>
  px(style.height) +
  (style.boxSizing === "border-box"
    ? 0
    : px(style.paddingTop) +
      px(style.paddingBottom) +
      px(style.borderTopWidth) +
      px(style.borderBottomWidth));

const boxKeyframe = (body: HTMLElement) => {
  const style = getComputedStyle(body);
  return {
    boxSizing: "border-box",
    height: `${layoutHeight(style)}px`,
    minHeight: "0px",
    marginTop: style.marginTop,
    marginBottom: style.marginBottom,
    paddingTop: style.paddingTop,
    paddingBottom: style.paddingBottom,
    borderTopWidth: style.borderTopWidth,
    borderBottomWidth: style.borderBottomWidth,
  };
};

const spaceLeftBehind = (body: HTMLElement) => {
  const row = body.previousElementSibling;
  const parent = body.parentElement;
  if (!row || !parent) return 0;
  const { display, flexDirection, rowGap } = getComputedStyle(parent);
  const stacked =
    display.endsWith("grid") ||
    (display.endsWith("flex") && flexDirection.startsWith("column"));
  // `disclosure.tsx` drops the title row's margin when a `hidden` body is last.
  const rowMargin =
    body === parent.lastElementChild
      ? px(getComputedStyle(row).marginBottom)
      : 0;
  return rowMargin + (stacked ? px(rowGap) : 0);
};

/** Puts folds running inside `body` at their end, so it is measured as it will be. */
const settleInnerFolds = (body: HTMLElement) => {
  const held = (body.getAnimations?.({ subtree: true }) ?? [])
    .filter((animation) => animation.id === foldId)
    .map((animation) => {
      const time = animation.currentTime;
      // Short of the end, where `finish` would fire.
      animation.currentTime = Math.max(
        0,
        Number(animation.effect?.getTiming().duration) - 0.01,
      );
      return () => {
        animation.currentTime = time;
      };
    });
  return () => {
    held.forEach((resume) => {
      resume();
    });
  };
};

/**
 * Clipping a child's margins stops them collapsing through the body, so they are taken back out.
 */
const fullKeyframe = (body: HTMLElement) => {
  const atRest = boxKeyframe(body);
  const first = body.firstElementChild;
  // Both rects are scaled by the same ancestors, so their ratio to layout px is too.
  const contentTop = (height: number) => {
    const box = body.getBoundingClientRect();
    return first
      ? (first.getBoundingClientRect().top - box.top) *
          (height / box.height || 1)
      : 0;
  };
  const topAtRest = contentTop(px(atRest.height));
  if (getComputedStyle(body).display === "block")
    body.style.display = "flow-root";
  const contained = boxKeyframe(body);
  const added = Math.max(0, px(contained.height) - px(atRest.height));
  const top = Math.min(
    added,
    Math.max(0, contentTop(px(contained.height)) - topAtRest),
  );
  const bottom = added - top;
  const row = body.previousElementSibling;
  const above = row ? px(getComputedStyle(row).marginBottom) : 0;
  const below = px(atRest.marginBottom);
  // At rest the title row's, the body's and the content's top margins collapse into one.
  const gap = Math.max(above, px(atRest.marginTop), top) - top;
  const marginTop = gap >= above ? gap : gap - above;
  return {
    ...contained,
    marginTop: top ? `${marginTop}px` : atRest.marginTop,
    marginBottom: `${Math.max(below, bottom) - bottom}px`,
  };
};

/**
 * `closing` stays true until the body has shrunk, and the body must not be `hidden` meanwhile.
 */
export const useFoldAnimation = (open: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [previousOpen, setPreviousOpen] = useState(open);
  const [closing, setClosing] = useState(false);
  const handledOpen = useRef(open);
  const resumeFrom = useRef<Keyframe>(undefined);

  // Set while rendering, so the body is never committed as `hidden` first.
  if (previousOpen !== open) {
    setPreviousOpen(open);
    setClosing(!open && canAnimate());
  }

  // Not a CSS transition: reaching `hidden` that way takes `@starting-style`,
  // which also animates an already open fold when it mounts.
  useLayoutEffect(() => {
    const body = ref.current;
    const from = resumeFrom.current;
    resumeFrom.current = undefined;
    if (handledOpen.current === open) {
      // Run again after `Activity` or Suspense cancelled a close: nothing is left to wait for.
      setClosing(false);
      return;
    }
    handledOpen.current = open;
    if (!body || !canAnimate()) return;

    const { display, overflow } = body.style;
    const restore = () => {
      body.style.display = display;
      body.style.overflow = overflow;
    };
    const gap = spaceLeftBehind(body);
    // An opening ends where the inner folds will be; a closing starts where they are.
    const resumeInnerFolds = open ? settleInnerFolds(body) : undefined;
    const full = fullKeyframe(body);
    resumeInnerFolds?.();
    // A scrolling body clips already, and `clip` would lose its scroll offset.
    if (getComputedStyle(body).overflowY === "visible")
      body.style.overflow = "clip";
    const shut = {
      ...full,
      height: "0px",
      marginTop: `${-gap}px`,
      marginBottom: "0px",
      paddingTop: "0px",
      paddingBottom: "0px",
      borderTopWidth: "0px",
      borderBottomWidth: "0px",
    };

    const animation = body.animate(
      [from ?? (open ? shut : full), open ? full : shut],
      // Held shut until React has set `hidden`.
      {
        ...timing(getComputedStyle(body)),
        id: foldId,
        fill: open ? "none" : "forwards",
      },
    );
    // happy-dom, for one, leaves the rejection that `cancel` causes unhandled.
    animation.finished?.catch(() => {});
    animation.onfinish = () => {
      if (open) restore();
      else setClosing(false);
    };

    return () => {
      if (animation.playState !== "finished")
        resumeFrom.current = boxKeyframe(body);
      animation.onfinish = null;
      animation.cancel();
      restore();
    };
  }, [open]);

  return { ref, closing: closing && !open };
};
