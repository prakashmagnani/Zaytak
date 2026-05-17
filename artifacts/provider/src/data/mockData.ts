export type BookingStatus = 'Pending' | 'Accepted' | 'InProgress' | 'Completed' | 'Rejected';

export interface BookingRequest {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: number;
  vehiclePlate: string;
  fuelType: 'Gasoline' | 'Diesel' | 'Hybrid' | 'Electric';
  oilBrand: string;
  oilGrade: string;
  oilType: string;
  addOns: string[];
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  landmark?: string;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  notes?: string;
  paymentMethod?: 'Cash' | 'Card';
  proposedSubstitute?: {
    oilBrand: string;
    oilGrade: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Declined';
  };
  rating?: { stars: number; comment: string };
}

const today = new Date();
const fmt = (d: Date) => d.toISOString().split('T')[0];
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

export const MOCK_BOOKINGS: BookingRequest[] = [
  {
    id: 'BK-0001',
    customerName: 'Ahmed Al-Rashidi',
    customerPhone: '+9647801234567',
    vehicleBrand: 'Toyota',
    vehicleModel: 'Land Cruiser',
    vehicleYear: 2022,
    vehiclePlate: 'بغداد-1234',
    fuelType: 'Gasoline',
    oilBrand: 'Mobil 1',
    oilGrade: '5W-30',
    oilType: 'Full Synthetic',
    addOns: ['Air Filter', 'Tire Rotation'],
    scheduledDate: fmt(addDays(today, 1)),
    scheduledTime: '09:00 AM',
    address: 'Karada District, Baghdad',
    landmark: 'Near Al-Rasheed Hotel',
    totalPrice: 100000,
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    notes: 'Please arrive on time',
  },
  {
    id: 'BK-0002',
    customerName: 'Fatima Al-Jabouri',
    customerPhone: '+9647709876543',
    vehicleBrand: 'Honda',
    vehicleModel: 'Civic',
    vehicleYear: 2021,
    vehiclePlate: 'بصرة-5678',
    fuelType: 'Gasoline',
    oilBrand: 'Castrol',
    oilGrade: '5W-30',
    oilType: 'Full Synthetic',
    addOns: ['Oil Filter'],
    scheduledDate: fmt(addDays(today, 1)),
    scheduledTime: '11:30 AM',
    address: 'Mansour District, Baghdad',
    totalPrice: 74000,
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'BK-0003',
    customerName: 'Omar Al-Samarrai',
    customerPhone: '+9647851234000',
    vehicleBrand: 'BMW',
    vehicleModel: '5 Series',
    vehicleYear: 2023,
    vehiclePlate: 'بغداد-9911',
    fuelType: 'Gasoline',
    oilBrand: 'Shell',
    oilGrade: '5W-40',
    oilType: 'Full Synthetic',
    addOns: ['Air Filter', 'Cabin Filter', 'Wiper Blades'],
    scheduledDate: fmt(addDays(today, 2)),
    scheduledTime: '02:00 PM',
    address: 'Al-Arasat Al-Hindiya, Baghdad',
    totalPrice: 155000,
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    notes: 'Only use BMW approved oil',
  },
  {
    id: 'BK-0004',
    customerName: 'Zahra Al-Mousawi',
    customerPhone: '+9647761112222',
    vehicleBrand: 'Hyundai',
    vehicleModel: 'Tucson',
    vehicleYear: 2020,
    vehiclePlate: 'نجف-4432',
    fuelType: 'Gasoline',
    oilBrand: 'Total',
    oilGrade: '5W-30',
    oilType: 'Semi-Synthetic',
    addOns: [],
    scheduledDate: fmt(today),
    scheduledTime: '04:30 PM',
    address: 'Al-Jadriya, Baghdad',
    totalPrice: 60000,
    status: 'Accepted',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 'BK-0005',
    customerName: 'Hassan Al-Dulaimi',
    customerPhone: '+9647773334444',
    vehicleBrand: 'Lexus',
    vehicleModel: 'ES 350',
    vehicleYear: 2022,
    vehiclePlate: 'بغداد-7700',
    fuelType: 'Gasoline',
    oilBrand: 'Mobil 1',
    oilGrade: '5W-30',
    oilType: 'Full Synthetic',
    addOns: ['Oil Filter', 'Air Filter'],
    scheduledDate: fmt(today),
    scheduledTime: '02:00 PM',
    address: 'Zayouna, Baghdad',
    totalPrice: 109000,
    status: 'InProgress',
    paymentMethod: 'Card',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'BK-0006',
    customerName: 'Nour Al-Tikriti',
    customerPhone: '+9647785556666',
    vehicleBrand: 'Kia',
    vehicleModel: 'Sorento',
    vehicleYear: 2021,
    vehiclePlate: 'كركوك-3301',
    fuelType: 'Diesel',
    oilBrand: 'Shell',
    oilGrade: '5W-40',
    oilType: 'Full Synthetic',
    addOns: ['Tire Rotation'],
    scheduledDate: fmt(addDays(today, -1)),
    scheduledTime: '10:00 AM',
    address: 'Al-Dora, Baghdad',
    totalPrice: 83000,
    status: 'Completed',
    paymentMethod: 'Cash',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    rating: { stars: 5, comment: 'Excellent service, very professional!' },
  },
  {
    id: 'BK-0007',
    customerName: 'Ali Al-Khalidi',
    customerPhone: '+9647797778888',
    vehicleBrand: 'Nissan',
    vehicleModel: 'Patrol',
    vehicleYear: 2019,
    vehiclePlate: 'أربيل-8823',
    fuelType: 'Gasoline',
    oilBrand: 'Castrol',
    oilGrade: '5W-40',
    oilType: 'Full Synthetic',
    addOns: ['Air Filter'],
    scheduledDate: fmt(addDays(today, -2)),
    scheduledTime: '01:00 PM',
    address: 'Hay Al-Jihad, Baghdad',
    totalPrice: 96000,
    status: 'Completed',
    paymentMethod: 'Cash',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    rating: { stars: 4, comment: 'Good service, a bit late.' },
  },
  {
    id: 'BK-0008',
    customerName: 'Reem Al-Bayati',
    customerPhone: '+9647712221111',
    vehicleBrand: 'Ford',
    vehicleModel: 'Explorer',
    vehicleYear: 2023,
    vehiclePlate: 'بغداد-5519',
    fuelType: 'Gasoline',
    oilBrand: 'Total',
    oilGrade: '5W-30',
    oilType: 'Full Synthetic',
    addOns: ['Wiper Blades'],
    scheduledDate: fmt(addDays(today, -3)),
    scheduledTime: '11:00 AM',
    address: 'Al-Ghazaliya, Baghdad',
    totalPrice: 78000,
    status: 'Rejected',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    notes: 'Customer cancelled',
  },
];

export const PROVIDER_PROFILE = {
  id: 'PRV-001',
  name: 'Al-Rashidi Auto Services',
  ownerName: 'Mohammed Al-Rashidi',
  phone: '+9647801110001',
  address: 'Karada District, Baghdad',
  rating: 4.8,
  totalJobs: 247,
  memberSince: '2023-03-15',
  specialties: ['Oil Change', 'Filter Replacement', 'Tire Services'],
  workingHours: '7:00 AM – 9:00 PM',
  workingDays: 'Sat – Thu',
};

export type CurrencyOption = 'IQD' | 'USD' | 'SAR' | 'KWD' | 'EUR';

export const CURRENCY_OPTIONS: { value: CurrencyOption; label: string; symbol: string }[] = [
  { value: 'IQD', label: 'Iraqi Dinar (IQD)', symbol: 'IQD' },
  { value: 'USD', label: 'US Dollar (USD)', symbol: '$' },
  { value: 'SAR', label: 'Saudi Riyal (SAR)', symbol: 'SAR' },
  { value: 'KWD', label: 'Kuwaiti Dinar (KWD)', symbol: 'KWD' },
  { value: 'EUR', label: 'Euro (EUR)', symbol: '€' },
];
