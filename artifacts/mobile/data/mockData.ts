import { Provider } from "../context/BookingFlowContext";

export interface OilBrand {
  id: string;
  name: string;
  grades: OilGrade[];
}

export interface OilGrade {
  id: string;
  grade: string;
  quantity: string;
  price: number;
  type: string;
}

export const OIL_BRANDS: OilBrand[] = [
  {
    id: "shell",
    name: "Shell",
    grades: [
      { id: "shell-5w30", grade: "SP 5W30", quantity: "4L", price: 65000, type: "Synthetic" },
      { id: "shell-10w40", grade: "SN 10W40", quantity: "4L", price: 48000, type: "Semi-Synthetic" },
      { id: "shell-0w20", grade: "SP 0W20", quantity: "4L", price: 78000, type: "Synthetic" },
    ],
  },
  {
    id: "castrol",
    name: "Castrol",
    grades: [
      { id: "castrol-5w30", grade: "SP 5W30", quantity: "4L", price: 62000, type: "Synthetic" },
      { id: "castrol-5w40", grade: "SN 5W40", quantity: "4L", price: 70000, type: "Synthetic" },
      { id: "castrol-10w40", grade: "SN 10W40", quantity: "4L", price: 46000, type: "Semi-Synthetic" },
    ],
  },
  {
    id: "mobil",
    name: "Mobil 1",
    grades: [
      { id: "mobil-5w30", grade: "SP 5W30", quantity: "5L", price: 82000, type: "Synthetic" },
      { id: "mobil-0w40", grade: "SP 0W40", quantity: "5L", price: 92000, type: "Synthetic" },
      { id: "mobil-10w40", grade: "SN 10W40", quantity: "4L", price: 58000, type: "Semi-Synthetic" },
    ],
  },
  {
    id: "total",
    name: "Total",
    grades: [
      { id: "total-5w30", grade: "SP 5W30", quantity: "4L", price: 60000, type: "Synthetic" },
      { id: "total-10w40", grade: "SN 10W40", quantity: "4L", price: 44000, type: "Mineral" },
      { id: "total-5w40", grade: "SN 5W40", quantity: "4L", price: 68000, type: "Synthetic" },
    ],
  },
  {
    id: "valvoline",
    name: "Valvoline",
    grades: [
      { id: "val-5w30", grade: "SP 5W30", quantity: "5L", price: 72000, type: "Synthetic" },
      { id: "val-10w40", grade: "SN 10W40", quantity: "5L", price: 52000, type: "Semi-Synthetic" },
    ],
  },
];

export const PROVIDERS: Provider[] = [
  {
    id: "p1",
    name: "Al Faris Auto Service",
    rating: 4.8,
    reviewCount: 312,
    operatingHours: "7:00 AM – 10:00 PM",
    distance: "0.8 km",
    address: "Karada District, Baghdad",
    lat: 33.3152,
    lng: 44.3661,
    isOpen: true,
    basePrice: 18000,
    totalLitres: "4L",
  },
  {
    id: "p2",
    name: "Quick Lube Center",
    rating: 4.5,
    reviewCount: 198,
    operatingHours: "8:00 AM – 9:00 PM",
    distance: "1.4 km",
    address: "Al-Jadriya, Baghdad",
    lat: 33.2900,
    lng: 44.3700,
    isOpen: true,
    basePrice: 15000,
    totalLitres: "4L",
  },
  {
    id: "p3",
    name: "ProCare Auto Workshop",
    rating: 4.6,
    reviewCount: 87,
    operatingHours: "7:30 AM – 8:30 PM",
    distance: "2.1 km",
    address: "Mansour District, Baghdad",
    lat: 33.3400,
    lng: 44.3500,
    isOpen: true,
    basePrice: 16000,
    totalLitres: "4L",
  },
  {
    id: "p4",
    name: "Midas Service Center",
    rating: 4.3,
    reviewCount: 245,
    operatingHours: "8:00 AM – 10:00 PM",
    distance: "3.5 km",
    address: "Al-Arasat, Baghdad",
    lat: 33.3050,
    lng: 44.3800,
    isOpen: false,
    basePrice: 20000,
    totalLitres: "4L",
  },
];

export const ADDONS = [
  { id: "oil-filter", name: "Oil Filter Replacement", price: 12000 },
  { id: "ac-filter", name: "AC Filter Replacement", price: 18000 },
  { id: "engine-check", name: "Computerised Engine Check", price: 15000 },
];

export const VEHICLE_BRANDS = [
  "Toyota", "Hyundai", "Kia", "Nissan", "Honda", "BMW", "Mercedes-Benz",
  "Ford", "Chevrolet", "Lexus", "Mitsubishi", "Land Rover", "Jeep", "Dodge",
];

export const CAR_TYPES = ["Sedan", "SUV", "Pickup", "Hatchback", "Coupe"] as const;
export const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid"] as const;

export const RECOMMENDED_OIL: Record<string, { brandId: string; gradeId: string }> = {
  Toyota: { brandId: "castrol", gradeId: "castrol-5w30" },
  Hyundai: { brandId: "shell", gradeId: "shell-5w30" },
  Kia: { brandId: "total", gradeId: "total-5w30" },
  Nissan: { brandId: "mobil", gradeId: "mobil-5w30" },
  Honda: { brandId: "castrol", gradeId: "castrol-5w30" },
  BMW: { brandId: "mobil", gradeId: "mobil-0w40" },
  "Mercedes-Benz": { brandId: "mobil", gradeId: "mobil-0w40" },
  Lexus: { brandId: "mobil", gradeId: "mobil-5w30" },
  Ford: { brandId: "valvoline", gradeId: "val-5w30" },
  Chevrolet: { brandId: "valvoline", gradeId: "val-10w40" },
  Mitsubishi: { brandId: "shell", gradeId: "shell-10w40" },
  "Land Rover": { brandId: "castrol", gradeId: "castrol-5w40" },
  Jeep: { brandId: "shell", gradeId: "shell-5w30" },
  Dodge: { brandId: "valvoline", gradeId: "val-5w30" },
};

export function getRecommendedOil(brand: string) {
  const rec = RECOMMENDED_OIL[brand];
  if (!rec) return null;
  const oilBrand = OIL_BRANDS.find((b) => b.id === rec.brandId);
  const grade = oilBrand?.grades.find((g) => g.id === rec.gradeId);
  if (!oilBrand || !grade) return null;
  return { brand: oilBrand, grade };
}

export function generateTimeSlots(date: Date): string[] {
  const slots: string[] = [];
  const startHour = 8;
  const endHour = 20;
  for (let h = startHour; h < endHour; h++) {
    const label = `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "AM" : "PM"}`;
    slots.push(label);
    const label2 = `${h % 12 === 0 ? 12 : h % 12}:30 ${h < 12 ? "AM" : "PM"}`;
    slots.push(label2);
  }
  return slots;
}
