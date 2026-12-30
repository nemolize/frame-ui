import { useId } from "react";

import { controlStyles } from "../control-styles";
import { useFoldAnimation } from "./use-fold-animation";

export type DisclosureProps = {
  readonly title: string;
  readonly open: boolean;
  readonly onToggle: () => void;
  /** Sits beside the title, outside the toggle button. */
  readonly action?: React.ReactNode;
  readonly titleRowClassName?: string;
  readonly bodyClassName?: string;
  readonly children: React.ReactNode;
};

/** The body is hidden, never unmounted, so state held inside it survives a fold. */
export const Disclosure = ({
  title,
  open,
  onToggle,
  action,
  titleRowClassName,
  bodyClassName,
  children,
}: DisclosureProps) => {
  const bodyId = useId();
  const { ref: bodyRef, closing } = useFoldAnimation(open);
  return (
    <>
      <div
        className={`flex flex-wrap items-center gap-1 gap-y-0 [&:has(+[hidden]:last-child)]:mb-0 ${titleRowClassName ?? ""}`}
      >
        <h2 className="m-0 grow text-xs font-semibold tracking-widest text-neutral-400 uppercase">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={onToggle}
            className={`m-0 flex w-full items-center gap-1 rounded border-0 bg-transparent p-0 py-1 text-left tracking-[inherit] wrap-anywhere uppercase [font:inherit] ${controlStyles.target} ${controlStyles.symbol} ${controlStyles.focus}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`size-5 shrink-0 transition-transform ${open ? "" : "-rotate-90"}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
            {title}
          </button>
        </h2>
        {action}
      </div>
      <div
        ref={bodyRef}
        id={bodyId}
        hidden={!open && !closing}
        inert={closing}
        className={`[&[hidden]]:hidden! ${bodyClassName ?? ""}`}
      >
        {children}
      </div>
    </>
  );
};
