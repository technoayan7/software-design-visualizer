import { LESSONS } from "../patterns/catalog";
import type { Track } from "../patterns/types";
import { CATEGORY_META } from "./theme";

export const lessonsIn = (track: Track) => LESSONS.filter((l) => CATEGORY_META[l.category].track === track);
