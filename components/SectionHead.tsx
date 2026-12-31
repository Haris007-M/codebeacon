import type { ReactNode } from "react";

/** Section heading: large title on the left, short supporting text (or a link) on the right. */
export default function SectionHead({ title, children, id }: { title: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
      <h2 id={id} className="display max-w-2xl">{title}</h2>
      {children && <div className="max-w-xs text-[0.95rem] leading-relaxed text-ink/70 md:pb-1.5">{children}</div>}
    </div>
  );
}
