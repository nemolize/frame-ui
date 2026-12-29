import { Disclosure, type DisclosureProps } from "./disclosure";

export type SectionProps = Omit<DisclosureProps, "bodyClassName">;

export const Section = (props: SectionProps) => (
  <section
    aria-label={props.title}
    className="space-y-2 border-t border-neutral-800 py-3 first:border-0 first:pt-0 last:pb-0"
  >
    <Disclosure {...props} bodyClassName="space-y-2" />
  </section>
);
