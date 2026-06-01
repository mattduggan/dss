import type { JSX, PropsWithChildren, ReactNode } from "react";

import { cx } from "./utils";

export type SurfaceCardProps = PropsWithChildren<{
  readonly eyebrow?: string;
  readonly title: string;
  readonly description?: string;
  readonly aside?: ReactNode;
  readonly className?: string;
}>;

export function SurfaceCard({
  aside,
  children,
  className,
  description,
  eyebrow,
  title
}: SurfaceCardProps): JSX.Element {
  return (
    <section className={cx("mui-surface rounded-[var(--radius-lg)] p-6", className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          {eyebrow ? <p className="mui-kicker">{eyebrow}</p> : null}
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink-950">{title}</h2>
            {description ? (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-700">{description}</p>
            ) : null}
          </div>
        </div>
        {aside ? <div>{aside}</div> : null}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
