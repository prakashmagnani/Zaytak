import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { CurrencyOption } from '../data/mockData';

export interface ProviderBooking {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: number;
  vehiclePlate: string;
  fuelType: string;
  oilBrand: string;
  oilGrade: string;
  oilType: string;
  addOns: string[];
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  landmark?: string;
  notes?: string;
  totalPrice: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED' | 'Pending' | 'Accepted' | 'Rejected' | 'InProgress' | 'Completed';
  createdAt: string;
  paymentMethod?: 'Cash' | 'Card' | 'CASH' | 'CARD';
  proposedSubstitute?: {
    oilBrand: string;
    oilGrade: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Declined';
  };
  rating?: { stars: number; comment: string };
}

interface ProviderProfile {
  id: string;
  name: string;
  address: string;
  contactMobile: string;
  rating: number;
  reviewCount: number;
  isShopOpen: boolean;
}

interface ProviderContextType {
  isLoggedIn: boolean;
  providerProfile: ProviderProfile | null;
  bookings: ProviderBooking[];
  currency: CurrencyOption;
  token: string | null;
  setCurrency: (c: CurrencyOption) => void;
  formatPrice: (amount: number) => string;
  login: (phone: string, otp: string) => Promise<boolean>;
  logout: () => void;
  acceptBooking: (id: string) => Promise<void>;
  rejectBooking: (id: string) => Promise<void>;
  startJob: (id: string, paymentMethod: 'Cash' | 'Card') => Promise<void>;
  completeJob: (id: string) => Promise<void>;
  proposeSubstitute: (id: string, oilBrand: string, oilGrade: string, reason: string) => Promise<void>;
  refreshBookings: () => Promise<void>;
}

const ProviderContext = createContext<ProviderContextType | null>(null);

const TOKEN_KEY = 'zaytak_provider_token';
const CURRENCY_KEY = 'zaytak_currency';

const CURRENCY_SYMBOLS: Record<CurrencyOption, string> = {
  IQD: 'IQD',
  USD: '$',
  SAR: 'SAR',
  KWD: 'KWD',
  EUR: '€',
};

function getApiBase(): string {
  return '/api';
}

async function apiReq<T>(
  method: string,
  path: string,
  body?: unknown,
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error((err as any).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export function ProviderProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setTokenState] = useState<string | null>(null);
  const [providerProfile, setProviderProfile] = useState<ProviderProfile | null>(null);
  const [bookings, setBookings] = useState<ProviderBooking[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyOption>('IQD');

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedCurrency = localStorage.getItem(CURRENCY_KEY) as CurrencyOption | null;
    if (savedCurrency && CURRENCY_SYMBOLS[savedCurrency]) setCurrencyState(savedCurrency);

    if (savedToken) {
      setTokenState(savedToken);
      apiReq<ProviderProfile>('GET', '/provider/me', undefined, savedToken)
        .then((profile) => {
          setProviderProfile(profile);
          setIsLoggedIn(true);
          return apiReq<ProviderBooking[]>('GET', '/provider/bookings', undefined, savedToken);
        })
        .then(setBookings)
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
        });
    }
  }, []);

  const setCurrency = useCallback((c: CurrencyOption) => {
    setCurrencyState(c);
    localStorage.setItem(CURRENCY_KEY, c);
    fetch('/api/settings/currency', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currency: c }),
    }).catch(() => {});
  }, []);

  const formatPrice = useCallback(
    (amount: number): string => {
      const symbol = CURRENCY_SYMBOLS[currency] ?? 'IQD';
      return `${symbol} ${amount.toLocaleString('en-US')}`;
    },
    [currency]
  );

  const login = useCallback(async (phone: string, otp: string): Promise<boolean> => {
    try {
      const { token: newToken, provider } = await apiReq<{ token: string; provider: ProviderProfile }>(
        'POST',
        '/provider/auth/verify-otp',
        { mobile: phone, otp }
      );
      localStorage.setItem(TOKEN_KEY, newToken);
      setTokenState(newToken);
      setProviderProfile(provider);
      setIsLoggedIn(true);
      const books = await apiReq<ProviderBooking[]>('GET', '/provider/bookings', undefined, newToken);
      setBookings(books);
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setTokenState(null);
    setIsLoggedIn(false);
    setProviderProfile(null);
    setBookings([]);
  }, []);

  const refreshBookings = useCallback(async () => {
    if (!token) return;
    const books = await apiReq<ProviderBooking[]>('GET', '/provider/bookings', undefined, token);
    setBookings(books);
  }, [token]);

  const patchStatus = useCallback(
    async (id: string, status: string, extra?: Record<string, unknown>) => {
      const updated = await apiReq<ProviderBooking>(
        'PATCH',
        `/provider/bookings/${id}/status`,
        { status, ...extra },
        token
      );
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    },
    [token]
  );

  const acceptBooking = useCallback((id: string) => patchStatus(id, 'ACCEPTED'), [patchStatus]);
  const rejectBooking = useCallback((id: string) => patchStatus(id, 'REJECTED'), [patchStatus]);

  const startJob = useCallback(
    (id: string, paymentMethod: 'Cash' | 'Card') =>
      patchStatus(id, 'IN_PROGRESS', { paymentMethod: paymentMethod.toUpperCase() }),
    [patchStatus]
  );

  const completeJob = useCallback((id: string) => patchStatus(id, 'COMPLETED'), [patchStatus]);

  const proposeSubstitute = useCallback(
    async (id: string, oilBrand: string, oilGrade: string, reason: string) => {
      await apiReq(
        'POST',
        `/provider/bookings/${id}/substitute`,
        { altBrand: oilBrand, altGrade: oilGrade, newPrice: 0, reason },
        token
      );
      await refreshBookings();
    },
    [token, refreshBookings]
  );

  return (
    <ProviderContext.Provider
      value={{
        isLoggedIn,
        providerProfile,
        bookings,
        currency,
        token,
        setCurrency,
        formatPrice,
        login,
        logout,
        acceptBooking,
        rejectBooking,
        startJob,
        completeJob,
        proposeSubstitute,
        refreshBookings,
      }}
    >
      {children}
    </ProviderContext.Provider>
  );
}

export function useProvider() {
  const ctx = useContext(ProviderContext);
  if (!ctx) throw new Error('useProvider must be used within ProviderProvider');
  return ctx;
}
