import { useApp, Currency } from "../context/AppContext";

interface CurrencyConfig {
  symbol: string;
  position: "before" | "after";
  separator: boolean;
}

const CURRENCY_CONFIG: Record<Currency, CurrencyConfig> = {
  IQD: { symbol: "IQD", position: "before", separator: true },
  USD: { symbol: "$", position: "before", separator: true },
  SAR: { symbol: "SAR", position: "before", separator: true },
  KWD: { symbol: "KWD", position: "before", separator: true },
  EUR: { symbol: "€", position: "before", separator: true },
};

export function useCurrency() {
  const { currency } = useApp();

  const formatPrice = (amount: number): string => {
    const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.IQD;
    const formatted = cfg.separator ? amount.toLocaleString("en-US") : amount.toString();
    return cfg.position === "before"
      ? `${cfg.symbol} ${formatted}`
      : `${formatted} ${cfg.symbol}`;
  };

  return { currency, formatPrice };
}
