import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: string;
  plateNumber: string;
  fuelType: "Petrol" | "Diesel" | "Hybrid";
  carType: "Sedan" | "SUV" | "Pickup" | "Hatchback" | "Coupe";
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
}

export interface Booking {
  id: string;
  vehicle: Vehicle;
  oilBrand: string;
  oilGrade: string;
  oilQuantity: string;
  oilPrice: number;
  addons: Array<{ id: string; name: string; price: number }>;
  provider: {
    id: string;
    name: string;
    address: string;
    rating: number;
    operatingHours: string;
    distance: string;
    lat: number;
    lng: number;
  };
  slot: string;
  status: "Pending" | "Accepted" | "Rejected" | "InProgress" | "Completed";
  qrCode: string;
  paymentMethod?: "Cash" | "Card";
  totalAmount: number;
  createdAt: string;
  isRated: boolean;
  substituteOil?: { brand: string; grade: string; price: number; approved?: boolean };
}

export interface UserProfile {
  phone: string;
  name: string;
  address?: string;
  secondaryPhone?: string;
  landmark?: string;
}

export type Currency = "IQD" | "USD" | "SAR" | "KWD" | "EUR";

interface AppContextType {
  isAuthenticated: boolean;
  profile: UserProfile | null;
  vehicles: Vehicle[];
  bookings: Booking[];
  currency: Currency;
  setCurrency: (c: Currency) => Promise<void>;
  login: (phone: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  addVehicle: (vehicle: Omit<Vehicle, "id">) => Promise<Vehicle>;
  removeVehicle: (id: string) => Promise<void>;
  addBooking: (booking: Omit<Booking, "id" | "createdAt" | "isRated">) => Promise<Booking>;
  updateBookingStatus: (id: string, status: Booking["status"]) => Promise<void>;
  setPaymentMethod: (id: string, method: "Cash" | "Card") => Promise<void>;
  rateBooking: (id: string) => Promise<void>;
  approveSubstitute: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  AUTH: "zaytak_auth",
  PROFILE: "zaytak_profile",
  VEHICLES: "zaytak_vehicles",
  BOOKINGS: "zaytak_bookings",
  CURRENCY: "zaytak_currency",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [currency, setCurrencyState] = useState<Currency>("IQD");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [auth, prof, vehs, books, curr] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.AUTH),
          AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
          AsyncStorage.getItem(STORAGE_KEYS.VEHICLES),
          AsyncStorage.getItem(STORAGE_KEYS.BOOKINGS),
          AsyncStorage.getItem(STORAGE_KEYS.CURRENCY),
        ]);
        if (auth === "true" && prof) {
          setIsAuthenticated(true);
          setProfile(JSON.parse(prof));
        }
        if (vehs) setVehicles(JSON.parse(vehs));
        if (books) setBookings(JSON.parse(books));
        if (curr) setCurrencyState(curr as Currency);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const setCurrency = useCallback(async (c: Currency) => {
    setCurrencyState(c);
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENCY, c);
  }, []);

  const login = useCallback(async (phone: string, name?: string) => {
    const prof: UserProfile = { phone, name: name || "" };
    setProfile(prof);
    setIsAuthenticated(true);
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, "true");
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(prof));
  }, []);

  const logout = useCallback(async () => {
    setIsAuthenticated(false);
    setProfile(null);
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, "false");
  }, []);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addVehicle = useCallback(async (vehicle: Omit<Vehicle, "id">): Promise<Vehicle> => {
    const newVehicle: Vehicle = {
      ...vehicle,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
    };
    setVehicles((prev) => {
      const updated = [...prev, newVehicle];
      AsyncStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(updated));
      return updated;
    });
    return newVehicle;
  }, []);

  const removeVehicle = useCallback(async (id: string) => {
    setVehicles((prev) => {
      const updated = prev.filter((v) => v.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addBooking = useCallback(
    async (booking: Omit<Booking, "id" | "createdAt" | "isRated">): Promise<Booking> => {
      const newBooking: Booking = {
        ...booking,
        id: "ZYT-" + Date.now().toString().slice(-6),
        createdAt: new Date().toISOString(),
        isRated: false,
      };
      setBookings((prev) => {
        const updated = [newBooking, ...prev];
        AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
        return updated;
      });
      return newBooking;
    },
    []
  );

  const updateBookingStatus = useCallback(async (id: string, status: Booking["status"]) => {
    setBookings((prev) => {
      const updated = prev.map((b) => (b.id === id ? { ...b, status } : b));
      AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const setPaymentMethod = useCallback(async (id: string, method: "Cash" | "Card") => {
    setBookings((prev) => {
      const updated = prev.map((b) =>
        b.id === id ? { ...b, paymentMethod: method, status: "InProgress" as const } : b
      );
      AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const rateBooking = useCallback(async (id: string) => {
    setBookings((prev) => {
      const updated = prev.map((b) => (b.id === id ? { ...b, isRated: true } : b));
      AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const approveSubstitute = useCallback(async (id: string) => {
    setBookings((prev) => {
      const updated = prev.map((b) => {
        if (b.id === id && b.substituteOil) {
          return {
            ...b,
            oilBrand: b.substituteOil.brand,
            oilGrade: b.substituteOil.grade,
            oilPrice: b.substituteOil.price,
            totalAmount: b.totalAmount - b.oilPrice + b.substituteOil.price,
            substituteOil: { ...b.substituteOil, approved: true },
          };
        }
        return b;
      });
      AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  if (!loaded) return null;

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        profile,
        vehicles,
        bookings,
        currency,
        setCurrency,
        login,
        logout,
        updateProfile,
        addVehicle,
        removeVehicle,
        addBooking,
        updateBookingStatus,
        setPaymentMethod,
        rateBooking,
        approveSubstitute,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
