import type { ReactNode } from "react";
import clsx from "clsx";

/**
 * One bordered surface, one hairline, no shadow. The site has one card shape;
 * pages vary the frame ratio and the copy, never the box. Shadow is reserved
 * for the two floating surfaces (command menu, lightbox), per DESIGN.md.
 */
export function Card({
  children,
  className,
  interactive = false,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  /** Adds the hover ink shift a link card needs. Set only when the card is a link. */
  interactive?: boolean;
  as?: "div" | "li" | "article";
}) {
  const Tag = as;
  return (
    <Tag
      className={clsx(
        "border border-line bg-paper",
        interactive && "transition-colors hover:border-ink",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/**
 * Media well: sunk ground, hairline, fixed ratio. Used as the top of a card and
 * on its own. `border` is passed by the caller because a card top only needs the
 * bottom edge, while a standalone frame needs all four.
 */
export function CardMedia({
  children,
  className,
  ratio = "aspect-[4/3]",
}: {
  children: ReactNode;
  className?: string;
  ratio?: string;
}) {
  return <div className={clsx("relative overflow-hidden border-line bg-sunk", ratio, className)}>{children}</div>;
}
