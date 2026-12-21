import { useId } from "react";

import { cn } from "../lib/cn";

export type DisclosureProps = {
  readonly title: string;
  readonly open: boolean;
  readonly onToggle: () => void;
  /** Sits beside the title, outside the toggle button. */
  readonly action?: React.ReactNode;
  readonly bodyClassName?: string;
  readonly children: React.ReactNode;
};

/** The body is hidden, never unmounted, so state held inside it survives a fold. */
export const Disclosure = ({
  title,
  open,
  onToggle,
  action,
  bodyClassName,
  children,
}: DisclosureProps) => {
  const bodyId = useId();
  return (
    <>
      <div className="flex items-center gap-1">
        <h2 className="min-w-0 grow text-xs font-semibold tracking-widest text-neutral-500 uppercase">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={onToggle}
            className="flex w-full items-center gap-1 rounded py-1 text-left uppercase focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn("size-5 shrink-0", open ? "" : "-rotate-90")}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
            {title}
          </button>
        </h2>
        {action}
      </div>
      <div id={bodyId} hidden={!open} className={bodyClassName}>
        {children}
      </div>
    </>
  );
};
