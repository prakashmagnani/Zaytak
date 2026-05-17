import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BookingRequest, BookingStatus, CurrencyOption, MOCK_BOOKINGS, PROVIDER_PROFILE } from '../data/mockData';

interface ProviderContextType {
  isLoggedIn: boolean;
  providerProfile: typeof PROVIDER_PROFILE;
  bookings: BookingRequest[];
  currency: CurrencyOption;
  setCurrency: (c: CurrencyOption) => void;
  formatPrice: (amount: number) => string;
  login: (phone: string, otp: string) => boolean;
  logout: () => void;
  acceptBooking: (id: string) => void;
  rejectBooking: (id: string) => void;
  startJob: (id: string, paymentMethod: 'Cash' | 'Card') => void;
  completeJob: (id: string) => void;
  proposeSubstitute: (id: string, oilBrand: string, oilGrade: string, reason: string) => void;
}

const ProviderContext = createContext<ProviderContextType | null>(null);

const STORAGE_KEY = 'zaytak_provider_bookings';
const AUTH_KEY = 'zaytak_provider_auth';
const CURRENCY_KEY = 'zaytak_currency';

const CURRENCY_SYMBOLS: Record<CurrencyOption, string> = {
  IQD: 'IQD',
  USD: '$',
  SAR: 'SAR',
  KWD: 'KWD',
  EUR: '€',
};

export function ProviderProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyOption>('IQD');

  useEffect(() => {
    const auth = localStorage.getItem(AUTH_KEY);
    if (auth === 'true') setIsLoggedIn(true);

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setBookings(JSON.parse(saved)); } catch { setBookings(MOCK_BOOKINGS); }
    } else {
      setBookings(MOCK_BOOKINGS);
    }

    const savedCurrency = localStorage.getItem(CURRENCY_KEY) as CurrencyOption | null;
    if (savedCurrency && CURRENCY_SYMBOLS[savedCurrency]) {
      setCurrencyState(savedCurrency);
    }
  }, []);

  const saveBookings = (b: BookingRequest[]) => {
    setBookings(b);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(b));
  };

  const setCurrency = (c: CurrencyOption) => {
    setCurrencyState(c);
    localStorage.setItem(CURRENCY_KEY, c);
  };

  const formatPrice = (amount: number): string => {
    const symbol = CURRENCY_SYMBOLS[currency] ?? 'IQD';
    const formatted = amount.toLocaleString('en-US');
    return `${symbol} ${formatted}`;
  };

  const login = (phone: string, otp: string): boolean => {
    if (otp === '123456' && phone.length >= 9) {
      setIsLoggedIn(true);
      localStorage.setItem(AUTH_KEY, 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem(AUTH_KEY);
  };

  const updateStatus = (id: string, status: BookingStatus, extra?: Partial<BookingRequest>) =>
    saveBookings(bookings.map(b => b.id === id ? { ...b, status, ...extra } : b));

  const acceptBooking = (id: string) => updateStatus(id, 'Accepted');
  const rejectBooking = (id: string) => updateStatus(id, 'Rejected');

  const startJob = (id: string, paymentMethod: 'Cash' | 'Card') =>
    updateStatus(id, 'InProgress', { paymentMethod });

  const completeJob = (id: string) => updateStatus(id, 'Completed');

  const proposeSubstitute = (id: string, oilBrand: string, oilGrade: string, reason: string) =>
    saveBookings(bookings.map(b => b.id === id
      ? { ...b, proposedSubstitute: { oilBrand, oilGrade, reason, status: 'Pending' } }
      : b));

  return (
    <ProviderContext.Provider value={{
      isLoggedIn, providerProfile: PROVIDER_PROFILE, bookings,
      currency, setCurrency, formatPrice,
      login, logout, acceptBooking, rejectBooking, startJob, completeJob, proposeSubstitute,
    }}>
      {children}
    </ProviderContext.Provider>
  );
}

export function useProvider() {
  const ctx = useContext(ProviderContext);
  if (!ctx) throw new Error('useProvider must be used within ProviderProvider');
  return ctx;
}
