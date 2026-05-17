import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setToken, clearToken, getToken } from "../lib/api";

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: string;
  plateNumber: string;
  fuelType: "Petrol" | "Diesel" | "Hybrid" | "PETROL" | "DIESEL" | "HYBRID";
  carType: "Sedan" | "SUV" | "Pickup" | "Hatchback" | "Coupe" | "SEDAN" | "SUV" | "HATCHBACK" | "PICKUP" | "COUPE";
  vehicleMasterId?: string;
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
  status: "Pending" | "Accepted" | "Rejected" | "InProgress" | "Completed" | "PENDING" | "ACCEPTED" | "REJECTED" | "IN_PROGRESS" | "COMPLETED";
  qrCode: string;
  paymentMethod?: "Cash" | "Card" | "CASH" | "CARD";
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
  loaded: boolean;
  isAuthenticated: boolean;
  profile: UserProfile | null;
  vehicles: Vehicle[];
  bookings: Booking[];
  currency: Currency;
  setCurrency: (c: Currency) => Promise<void>;
  login: (phone: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  addVehicle: (vehicle: Omit<Vehicle, "id"> & { vehicleMasterId?: string }) => Promise<Vehicle>;
  updateVehicle: (id: string, updates: Partial<Omit<Vehicle, "id">> & { vehicleMasterId?: string | null }) => Promise<Vehicle>;
  removeVehicle: (id: string) => Promise<void>;
  addBooking: (booking: {
    vehicleId: string;
    providerId: string;
    oilMasterId: string;
    oilBrand: string;
    oilGrade: string;
    oilQuantity: string;
    oilPrice: number;
    addons: Array<{ id: string; name: string; price: number }>;
    slot: string;
    totalAmount: number;
  }) => Promise<Booking>;
  updateBookingStatus: (id: string, status: Booking["status"]) => Promise<void>;
  setPaymentMethod: (id: string, method: "Cash" | "Card") => Promise<void>;
  rateBooking: (id: string) => Promise<void>;
  approveSubstitute: (id: string) => Promise<void>;
  refreshBookings: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const CURRENCY_KEY = "zaytak_currency";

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
        const [token, savedCurrency] = await Promise.all([
          getToken(),
          AsyncStorage.getItem(CURRENCY_KEY),
        ]);
        if (savedCurrency) setCurrencyState(savedCurrency as Currency);
        if (!token) return;

        const [customer, vehs, books, curr] = await Promise.all([
          api.getMe().catch(() => null),
          api.getVehicles().catch(() => []),
          api.getBookings().catch(() => []),
          api.getCurrency().catch(() => null),
        ]);
        if (customer) {
          setIsAuthenticated(true);
          setProfile({
            phone: customer.mobileNumber,
            name: customer.name,
            address: customer.address,
            secondaryPhone: customer.secondaryPhone,
            landmark: customer.landmark,
          });
          setVehicles(vehs.map(mapVehicle));
          setBookings(books.map(mapBooking));
          if (curr?.currency) setCurrencyState(curr.currency as Currency);
        }
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const setCurrency = useCallback(async (c: Currency) => {
    setCurrencyState(c);
    await AsyncStorage.setItem(CURRENCY_KEY, c);
  }, []);

  const login = useCallback(async (phone: string, name?: string) => {
    const { token, customer } = await api.verifyOtp(phone, "123456", name);
    await setToken(token);
    setProfile({
      phone: customer.mobileNumber,
      name: customer.name ?? name ?? "",
      address: customer.address,
      secondaryPhone: customer.secondaryPhone,
      landmark: customer.landmark,
    });
    setIsAuthenticated(true);
    const [vehs, books] = await Promise.all([
      api.getVehicles().catch(() => []),
      api.getBookings().catch(() => []),
    ]);
    setVehicles(vehs.map(mapVehicle));
    setBookings(books.map(mapBooking));
  }, []);

  const logout = useCallback(async () => {
    await clearToken();
    setIsAuthenticated(false);
    setProfile(null);
    setVehicles([]);
    setBookings([]);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    const updated = await api.updateMe({
      name: updates.name,
      address: updates.address,
      secondaryPhone: updates.secondaryPhone,
      landmark: updates.landmark,
    });
    setProfile((prev) => prev ? { ...prev, ...updates } : prev);
  }, []);

  const updateVehicle = useCallback(async (id: string, updates: Partial<Omit<Vehicle, "id">> & { vehicleMasterId?: string | null }): Promise<Vehicle> => {
    const raw = await api.updateVehicle(id, {
      ...(updates.name !== undefined ? { vehicleName: updates.name } : {}),
      ...(updates.fuelType !== undefined ? { fuelType: updates.fuelType.toUpperCase() } : {}),
      ...(updates.carType !== undefined ? { carType: updates.carType.toUpperCase() } : {}),
      ...(updates.brand !== undefined ? { brand: updates.brand } : {}),
      ...(updates.year !== undefined ? { modelYear: Number(updates.year) } : {}),
      ...(updates.plateNumber !== undefined ? { plateNumber: updates.plateNumber } : {}),
      ...(updates.vehicleMasterId !== undefined ? { vehicleMasterId: updates.vehicleMasterId } : {}),
    });
    const v = mapVehicle(raw);
    setVehicles((prev) => prev.map((veh) => (veh.id === id ? v : veh)));
    return v;
  }, []);

  const addVehicle = useCallback(async (vehicle: Omit<Vehicle, "id"> & { vehicleMasterId?: string }): Promise<Vehicle> => {
    const raw = await api.addVehicle({
      vehicleName: vehicle.name,
      fuelType: vehicle.fuelType.toUpperCase(),
      carType: vehicle.carType.toUpperCase(),
      brand: vehicle.brand,
      modelYear: Number(vehicle.year),
      plateNumber: vehicle.plateNumber,
      vehicleMasterId: vehicle.vehicleMasterId,
    });
    const v = mapVehicle(raw);
    setVehicles((prev) => [...prev, v]);
    return v;
  }, []);

  const removeVehicle = useCallback(async (id: string) => {
    await api.deleteVehicle(id);
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const addBooking = useCallback(async (data: Parameters<AppContextType["addBooking"]>[0]): Promise<Booking> => {
    const raw = await api.createBooking(data);
    const b = mapBooking(raw);
    setBookings((prev) => [b, ...prev]);
    return b;
  }, []);

  const refreshBookings = useCallback(async () => {
    const books = await api.getBookings().catch(() => []);
    setBookings(books.map(mapBooking));
  }, []);

  const updateBookingStatus = useCallback(async (id: string, status: Booking["status"]) => {
    const apiStatus = toApiStatus(status);
    const raw = await api.simulateStatus(id, apiStatus);
    setBookings((prev) => prev.map((b) => (b.id === id ? mapBooking(raw) : b)));
  }, []);

  const setPaymentMethod = useCallback(async (id: string, method: "Cash" | "Card") => {
    const raw = await api.setPayment(id, method === "Cash" ? "CASH" : "CARD");
    setBookings((prev) => prev.map((b) => (b.id === id ? mapBooking(raw) : b)));
  }, []);

  const rateBooking = useCallback(async (id: string) => {
    await api.rateBooking(id, 5);
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, isRated: true } : b)));
  }, []);

  const approveSubstitute = useCallback(async (id: string) => {
    const raw = await api.approveSubstitute(id, true);
    setBookings((prev) => prev.map((b) => (b.id === id ? mapBooking(raw) : b)));
  }, []);

  return (
    <AppContext.Provider
      value={{
        loaded,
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
        updateVehicle,
        removeVehicle,
        addBooking,
        updateBookingStatus,
        setPaymentMethod,
        rateBooking,
        approveSubstitute,
        refreshBookings,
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

// ── Helpers ───────────────────────────────────────────────────────────────────

function mapVehicle(raw: any): Vehicle {
  return {
    id: raw.id,
    name: raw.vehicleName,
    brand: raw.brand,
    model: raw.vehicleName,
    year: String(raw.modelYear),
    plateNumber: raw.plateNumber,
    fuelType: raw.fuelType,
    carType: raw.carType,
    vehicleMasterId: raw.vehicleMasterId ?? undefined,
  };
}

function mapBooking(raw: any): Booking {
  return {
    id: raw.id,
    vehicle: raw.vehicle ?? { id: "", name: "", brand: "", model: "", year: "", plateNumber: "", fuelType: "PETROL", carType: "SEDAN" },
    oilBrand: raw.oilBrand,
    oilGrade: raw.oilGrade,
    oilQuantity: raw.oilQuantity ?? "4L",
    oilPrice: raw.oilPrice,
    addons: raw.addons ?? [],
    provider: raw.provider ?? { id: "", name: "", address: "", rating: 0, operatingHours: "", distance: "", lat: 0, lng: 0 },
    slot: raw.slot,
    status: fromApiStatus(raw.status),
    qrCode: raw.qrCode ?? raw.id,
    paymentMethod: raw.paymentMethod ? (raw.paymentMethod === "CASH" ? "Cash" : "Card") : undefined,
    totalAmount: raw.totalAmount,
    createdAt: raw.createdAt,
    isRated: raw.isRated,
    substituteOil: raw.substituteOil,
  };
}

function fromApiStatus(s: string): Booking["status"] {
  const map: Record<string, Booking["status"]> = {
    PENDING: "Pending",
    ACCEPTED: "Accepted",
    REJECTED: "Rejected",
    IN_PROGRESS: "InProgress",
    COMPLETED: "Completed",
    Pending: "Pending",
    Accepted: "Accepted",
    Rejected: "Rejected",
    InProgress: "InProgress",
    Completed: "Completed",
  };
  return map[s] ?? "Pending";
}

function toApiStatus(s: string): string {
  const map: Record<string, string> = {
    Pending: "PENDING",
    Accepted: "ACCEPTED",
    Rejected: "REJECTED",
    InProgress: "IN_PROGRESS",
    Completed: "COMPLETED",
  };
  return map[s] ?? s;
}
