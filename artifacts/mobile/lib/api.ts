import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "zaytak_api_token";

export function getApiBase(): string {
  if (typeof window !== "undefined" && window.location?.hostname) {
    // Expo web: strip ".expo" prefix segment so it routes through the shared proxy
    const host = window.location.hostname.replace(/^([^.]+)\.expo\./, "$1.");
    return `${window.location.protocol}//${host}/api`;
  }
  return process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:80/api";
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  authRequired = true
): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token && authRequired) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error((err as any).error ?? "Request failed");
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  sendOtp: (mobile: string) =>
    request<{ ok: boolean }>("POST", "/auth/send-otp", { mobile }, false),
  verifyOtp: (mobile: string, otp: string, name?: string) =>
    request<{ token: string; customer: any }>("POST", "/auth/verify-otp", { mobile, otp, name }, false),

  // Profile
  getMe: () => request<any>("GET", "/me"),
  updateMe: (data: { name?: string; address?: string; secondaryPhone?: string; landmark?: string }) =>
    request<any>("PATCH", "/me", data),

  // Vehicles
  getVehicles: () => request<any[]>("GET", "/vehicles"),
  addVehicle: (v: {
    vehicleName: string;
    fuelType: string;
    carType: string;
    brand: string;
    modelYear: number;
    plateNumber: string;
    vehicleMasterId?: string;
  }) => request<any>("POST", "/vehicles", v),
  updateVehicle: (id: string, v: {
    vehicleName?: string;
    fuelType?: string;
    carType?: string;
    brand?: string;
    modelYear?: number;
    plateNumber?: string;
    vehicleMasterId?: string | null;
  }) => request<any>("PATCH", `/vehicles/${id}`, v),
  deleteVehicle: (id: string) => request<{ ok: boolean }>("DELETE", `/vehicles/${id}`),

  // Oils
  getOils: () => request<any[]>("GET", "/oils", undefined, false),

  // Vehicle Masters
  getVehicleMasters: () => request<{ makes: string[]; byMake: Record<string, { models: string[]; byModel: Record<string, any[]> }> }>("GET", "/vehicle-masters", undefined, false),
  getVehicleMasterOils: (vehicleMasterId: string) => request<any[]>("GET", `/vehicle-masters/${vehicleMasterId}/oils`, undefined, false),

  // Providers
  getProviders: () => request<any[]>("GET", "/providers", undefined, false),
  getAddons: () => request<any[]>("GET", "/addons", undefined, false),

  // Bookings
  getBookings: () => request<any[]>("GET", "/bookings"),
  createBooking: (b: {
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
  }) => request<any>("POST", "/bookings", b),
  getBooking: (id: string) => request<any>("GET", `/bookings/${id}`),
  setPayment: (id: string, method: "CASH" | "CARD") =>
    request<any>("PATCH", `/bookings/${id}/payment`, { method }),
  simulateStatus: (id: string, status: string) =>
    request<any>("PATCH", `/bookings/${id}/simulate`, { status }),
  rateBooking: (id: string, stars: number, feedback?: string) =>
    request<{ ok: boolean }>("POST", `/bookings/${id}/rating`, { stars, feedback }),
  approveSubstitute: (id: string, approved: boolean) =>
    request<any>("PATCH", `/bookings/${id}/substitute`, { approved }),

  // Settings
  getCurrency: () => request<{ currency: string }>("GET", "/settings/currency", undefined, false),
};
