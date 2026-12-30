import { useEffect, useLayoutEffect, useRef } from "react";

import { Disclosure, type DisclosureProps } from "./disclosure";

export type SectionProps = Omit<
  DisclosureProps,
  "titleRowClassName" | "bodyClassName"
>;

const stickyTitle =
  "sticky top-0 z-1 focus-within:z-2 hover:z-2 active:z-2 [&_:focus-visible]:-outline-offset-2 bg-(--frame-surface,var(--color-neutral-800))";

// Every descendant, since an app may put any focusable element in a section.
const bodyClearOfStuckTitle =
  "space-y-2 [&_*]:scroll-mt-(--frame-title-height,max(2.75rem,44px))";

export const Section = (props: SectionProps) => {
  const ref = useRef<HTMLElement>(null);
  const closing = useRef(false);

  // The title row wraps in a narrow panel, so its height is measured.
  useEffect(() => {
    const section = ref.current;
    const row = section?.firstElementChild;
    if (!(row instanceof HTMLElement) || typeof ResizeObserver === "undefined")
      return;
    const observer = new ResizeObserver(() => {
      section?.style.setProperty(
        "--frame-title-height",
        `${row.offsetHeight}px`,
      );
    });
    observer.observe(row);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Folding from a stuck title would otherwise leave the section above the view.
  useLayoutEffect(() => {
    if (props.open || !closing.current) return;
    closing.current = false;
    const row = ref.current?.firstElementChild;
    if (!(row instanceof HTMLElement)) return;
    // Unstuck for the call, so the browser scrolls to where the title really is.
    row.style.setProperty("top", "auto");
    // jsdom, for one, has no `scrollIntoView`.
    row.scrollIntoView?.({ block: "nearest" });
    row.style.removeProperty("top");
  }, [props.open]);

  return (
    <section
      ref={ref}
      aria-label={props.title}
      className="space-y-2 border-t border-neutral-800 py-3 first:border-0 first:pt-0 last:pb-0"
    >
      <Disclosure
        {...props}
        onToggle={() => {
          closing.current = props.open;
          props.onToggle();
          // A parent may refuse, and a later close is not this click's.
          requestAnimationFrame(() => {
            closing.current = false;
          });
        }}
        titleRowClassName={stickyTitle}
        bodyClassName={bodyClearOfStuckTitle}
      />
    </section>
  );
};
