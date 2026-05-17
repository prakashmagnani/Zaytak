import { useLanguage } from "../context/LanguageContext";

export function useRTL() {
  const { isRTL } = useLanguage();
  return {
    isRTL,
    row: (isRTL ? "row-reverse" : "row") as "row" | "row-reverse",
    textAlign: (isRTL ? "right" : "left") as "right" | "left",
    chevron: (isRTL ? "chevron-left" : "chevron-right") as "chevron-left" | "chevron-right",
    /** Arrow pointing in the reading-forward direction (→ LTR, ← RTL). Use for "next/continue" CTAs. */
    forwardArrow: (isRTL ? "arrow-left" : "arrow-right") as "arrow-left" | "arrow-right",
    /** Arrow pointing toward the reading-back direction (← LTR, → RTL). Use for "back/return" buttons. */
    backArrow: (isRTL ? "arrow-right" : "arrow-left") as "arrow-right" | "arrow-left",
    marginStart: isRTL ? "marginRight" : "marginLeft",
    marginEnd: isRTL ? "marginLeft" : "marginRight",
  };
}
