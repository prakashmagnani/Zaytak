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
      { id: "shell-5w30", grade: "SP 5W30", quantity: "4L", price: 180, type: "Synthetic" },
      { id: "shell-10w40", grade: "SN 10W40", quantity: "4L", price: 140, type: "Semi-Synthetic" },
      { id: "shell-0w20", grade: "SP 0W20", quantity: "4L", price: 210, type: "Synthetic" },
    ],
  },
  {
    id: "castrol",
    name: "Castrol",
    grades: [
      { id: "castrol-5w30", grade: "SP 5W30", quantity: "4L", price: 175, type: "Synthetic" },
      { id: "castrol-5w40", grade: "SN 5W40", quantity: "4L", price: 195, type: "Synthetic" },
      { id: "castrol-10w40", grade: "SN 10W40", quantity: "4L", price: 135, type: "Semi-Synthetic" },
    ],
  },
  {
    id: "mobil",
    name: "Mobil 1",
    grades: [
      { id: "mobil-5w30", grade: "SP 5W30", quantity: "5L", price: 220, type: "Synthetic" },
      { id: "mobil-0w40", grade: "SP 0W40", quantity: "5L", price: 245, type: "Synthetic" },
      { id: "mobil-10w40", grade: "SN 10W40", quantity: "4L", price: 155, type: "Semi-Synthetic" },
    ],
  },
  {
    id: "total",
    name: "Total",
    grades: [
      { id: "total-5w30", grade: "SP 5W30", quantity: "4L", price: 165, type: "Synthetic" },
      { id: "total-10w40", grade: "SN 10W40", quantity: "4L", price: 125, type: "Mineral" },
      { id: "total-5w40", grade: "SN 5W40", quantity: "4L", price: 185, type: "Synthetic" },
    ],
  },
  {
    id: "valvoline",
    name: "Valvoline",
    grades: [
      { id: "val-5w30", grade: "SP 5W30", quantity: "5L", price: 190, type: "Synthetic" },
      { id: "val-10w40", grade: "SN 10W40", quantity: "5L", price: 145, type: "Semi-Synthetic" },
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
    address: "Al Olaya District, Riyadh",
    lat: 24.7136,
    lng: 46.6753,
    isOpen: true,
    basePrice: 45,
    totalLitres: "4L",
  },
  {
    id: "p2",
    name: "Quick Lube Center",
    rating: 4.5,
    reviewCount: 198,
    operatingHours: "8:00 AM – 9:00 PM",
    distance: "1.4 km",
    address: "King Fahd Road, Riyadh",
    lat: 24.7041,
    lng: 46.6917,
    isOpen: true,
    basePrice: 35,
    totalLitres: "4L",
  },
  {
    id: "p3",
    name: "ProCare Auto Workshop",
    rating: 4.6,
    reviewCount: 87,
    operatingHours: "7:30 AM – 8:30 PM",
    distance: "2.1 km",
    address: "Tahlia Street, Riyadh",
    lat: 24.6877,
    lng: 46.6824,
    isOpen: true,
    basePrice: 40,
    totalLitres: "4L",
  },
  {
    id: "p4",
    name: "Midas Service Center",
    rating: 4.3,
    reviewCount: 245,
    operatingHours: "8:00 AM – 10:00 PM",
    distance: "3.5 km",
    address: "Prince Mohammed Bin Abdulaziz Rd",
    lat: 24.7215,
    lng: 46.7105,
    isOpen: false,
    basePrice: 50,
    totalLitres: "4L",
  },
];

export const ADDONS = [
  { id: "oil-filter", name: "Oil Filter Replacement", price: 35 },
  { id: "ac-filter", name: "AC Filter Replacement", price: 55 },
  { id: "engine-check", name: "Computerised Engine Check", price: 45 },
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
