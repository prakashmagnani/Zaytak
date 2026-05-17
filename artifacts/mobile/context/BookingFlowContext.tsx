import React, { createContext, useContext, useState } from "react";
import { Vehicle } from "./AppContext";

export interface OilOption {
  id: string;
  brand: string;
  grade: string;
  quantity: string;
  price: number;
  type: string;
}

export interface Provider {
  id: string;
  name: string;
  rating: number;
  reviewCount: number;
  operatingHours: string;
  distance: string;
  address: string;
  lat: number;
  lng: number;
  isOpen: boolean;
  basePrice: number;
  totalLitres: string;
}

export interface BookingFlowState {
  vehicle: Vehicle | null;
  oil: OilOption | null;
  provider: Provider | null;
  addons: Array<{ id: string; name: string; price: number }>;
  slot: string | null;
}

interface BookingFlowContextType {
  flow: BookingFlowState;
  setVehicle: (v: Vehicle) => void;
  setOil: (o: OilOption) => void;
  setProvider: (p: Provider) => void;
  toggleAddon: (addon: { id: string; name: string; price: number }) => void;
  setSlot: (s: string) => void;
  resetFlow: () => void;
  totalAmount: number;
}

const initial: BookingFlowState = {
  vehicle: null,
  oil: null,
  provider: null,
  addons: [],
  slot: null,
};

const BookingFlowContext = createContext<BookingFlowContextType | null>(null);

export function BookingFlowProvider({ children }: { children: React.ReactNode }) {
  const [flow, setFlow] = useState<BookingFlowState>(initial);

  const setVehicle = (v: Vehicle) => setFlow((f) => ({ ...f, vehicle: v }));
  const setOil = (o: OilOption) => setFlow((f) => ({ ...f, oil: o }));
  const setProvider = (p: Provider) => setFlow((f) => ({ ...f, provider: p, addons: [] }));
  const setSlot = (s: string) => setFlow((f) => ({ ...f, slot: s }));
  const resetFlow = () => setFlow(initial);

  const toggleAddon = (addon: { id: string; name: string; price: number }) => {
    setFlow((f) => {
      const exists = f.addons.some((a) => a.id === addon.id);
      return {
        ...f,
        addons: exists ? f.addons.filter((a) => a.id !== addon.id) : [...f.addons, addon],
      };
    });
  };

  const totalAmount =
    (flow.oil?.price ?? 0) +
    (flow.provider?.basePrice ?? 0) +
    flow.addons.reduce((s, a) => s + a.price, 0);

  return (
    <BookingFlowContext.Provider
      value={{ flow, setVehicle, setOil, setProvider, toggleAddon, setSlot, resetFlow, totalAmount }}
    >
      {children}
    </BookingFlowContext.Provider>
  );
}

export function useBookingFlow() {
  const ctx = useContext(BookingFlowContext);
  if (!ctx) throw new Error("useBookingFlow must be used within BookingFlowProvider");
  return ctx;
}
