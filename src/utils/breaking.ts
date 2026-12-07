import { createContext } from "react";
import type { NewsArticle } from "../types/news";
import { publishedTime } from "./articleVisibility";

/** Settings → Header → Tickers: the breaking label and when the tag ends (0 = when staff untick it). */
export const BreakingOptions = createContext({ label: "ब्रेकिंग", hours: 0 });

export const isBreakingNow = (
  a: Pick<NewsArticle, "isBreaking" | "publishedAt" | "createdAt">,
  hours: number,
  now = Date.now(),
) =>
  !!a.isBreaking &&
  (!hours || now - (Date.parse(publishedTime(a)) || 0) < hours * 3600_000);
