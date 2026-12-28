import type { MouseEvent } from "react";
import { lessonUrl } from "./site";
import type { PatternId } from "../patterns/types";

/** Not a click that asks for a new tab or window. */
export const isPlainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey);

/** A real link to a lesson, for places where the lesson can open without loading a new page. New tabs and "copy link" keep working. */
export const lessonLinkProps = (id: PatternId, open?: (id: PatternId) => void) => ({
  href: lessonUrl(id),
  onClick: (e: MouseEvent) => {
    if (!open || !isPlainClick(e)) return; // the browser follows the link
    e.preventDefault();
    open(id);
  },
});
