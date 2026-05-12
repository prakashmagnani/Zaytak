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
    customerName: 'Khalid Al-Mansouri',
    customerPhone: '+966501234567',
    vehicleBrand: 'Toyota',
    vehicleModel: 'Land Cruiser',
    vehicleYear: 2022,
    vehiclePlate: 'ABC-1234',
    fuelType: 'Gasoline',
    oilBrand: 'Mobil 1',
    oilGrade: '5W-30',
    oilType: 'Full Synthetic',
    addOns: ['Air Filter', 'Tire Rotation'],
    scheduledDate: fmt(addDays(today, 1)),
    scheduledTime: '09:00 AM',
    address: 'Al Olaya District, Riyadh',
    landmark: 'Near Kingdom Tower',
    totalPrice: 285,
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    notes: 'Please arrive on time',
  },
  {
    id: 'BK-0002',
    customerName: 'Sara Al-Zahrani',
    customerPhone: '+966509876543',
    vehicleBrand: 'Honda',
    vehicleModel: 'Civic',
    vehicleYear: 2021,
    vehiclePlate: 'XYZ-5678',
    fuelType: 'Gasoline',
    oilBrand: 'Castrol',
    oilGrade: '0W-20',
    oilType: 'Full Synthetic',
    addOns: ['Oil Filter'],
    scheduledDate: fmt(addDays(today, 1)),
    scheduledTime: '11:30 AM',
    address: 'Al Malaz, Riyadh',
    totalPrice: 185,
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'BK-0003',
    customerName: 'Omar Bin Saleh',
    customerPhone: '+966551234000',
    vehicleBrand: 'BMW',
    vehicleModel: '5 Series',
    vehicleYear: 2023,
    vehiclePlate: 'BMW-9911',
    fuelType: 'Gasoline',
    oilBrand: 'Shell',
    oilGrade: '5W-40',
    oilType: 'Full Synthetic',
    addOns: ['Air Filter', 'Cabin Filter', 'Wiper Blades'],
    scheduledDate: fmt(addDays(today, 2)),
    scheduledTime: '02:00 PM',
    address: 'Al Nakheel, Riyadh',
    totalPrice: 420,
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    notes: 'Only use BMW approved oil',
  },
  {
    id: 'BK-0004',
    customerName: 'Fatimah Al-Qahtani',
    customerPhone: '+966561112222',
    vehicleBrand: 'Hyundai',
    vehicleModel: 'Tucson',
    vehicleYear: 2020,
    vehiclePlate: 'HTU-4432',
    fuelType: 'Gasoline',
    oilBrand: 'Total',
    oilGrade: '5W-30',
    oilType: 'Semi-Synthetic',
    addOns: [],
    scheduledDate: fmt(today),
    scheduledTime: '04:30 PM',
    address: 'Al Rawdah, Riyadh',
    totalPrice: 145,
    status: 'Accepted',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 'BK-0005',
    customerName: 'Ahmed Al-Dosari',
    customerPhone: '+966573334444',
    vehicleBrand: 'Lexus',
    vehicleModel: 'ES 350',
    vehicleYear: 2022,
    vehiclePlate: 'LXS-7700',
    fuelType: 'Gasoline',
    oilBrand: 'Mobil 1',
    oilGrade: '0W-20',
    oilType: 'Full Synthetic',
    addOns: ['Oil Filter', 'Air Filter'],
    scheduledDate: fmt(today),
    scheduledTime: '02:00 PM',
    address: 'Al Sulaimaniyah, Riyadh',
    totalPrice: 265,
    status: 'InProgress',
    paymentMethod: 'Card',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'BK-0006',
    customerName: 'Rania Al-Harbi',
    customerPhone: '+966585556666',
    vehicleBrand: 'Kia',
    vehicleModel: 'Sorento',
    vehicleYear: 2021,
    vehiclePlate: 'KIA-3301',
    fuelType: 'Diesel',
    oilBrand: 'Shell',
    oilGrade: '5W-40',
    oilType: 'Full Synthetic',
    addOns: ['Tire Rotation'],
    scheduledDate: fmt(addDays(today, -1)),
    scheduledTime: '10:00 AM',
    address: 'Al Muruj, Riyadh',
    totalPrice: 195,
    status: 'Completed',
    paymentMethod: 'Cash',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    rating: { stars: 5, comment: 'Excellent service, very professional!' },
  },
  {
    id: 'BK-0007',
    customerName: 'Mohammed Al-Otaibi',
    customerPhone: '+966597778888',
    vehicleBrand: 'Nissan',
    vehicleModel: 'Patrol',
    vehicleYear: 2019,
    vehiclePlate: 'NSN-8823',
    fuelType: 'Gasoline',
    oilBrand: 'Castrol',
    oilGrade: '5W-40',
    oilType: 'Full Synthetic',
    addOns: ['Air Filter'],
    scheduledDate: fmt(addDays(today, -2)),
    scheduledTime: '01:00 PM',
    address: 'Al Yasmin, Riyadh',
    totalPrice: 225,
    status: 'Completed',
    paymentMethod: 'Cash',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    rating: { stars: 4, comment: 'Good service, a bit late.' },
  },
  {
    id: 'BK-0008',
    customerName: 'Nora Al-Jaber',
    customerPhone: '+966512221111',
    vehicleBrand: 'Ford',
    vehicleModel: 'Explorer',
    vehicleYear: 2023,
    vehiclePlate: 'FRD-5519',
    fuelType: 'Gasoline',
    oilBrand: 'Total',
    oilGrade: '0W-20',
    oilType: 'Full Synthetic',
    addOns: ['Wiper Blades'],
    scheduledDate: fmt(addDays(today, -3)),
    scheduledTime: '11:00 AM',
    address: 'Al Maather, Riyadh',
    totalPrice: 215,
    status: 'Rejected',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    notes: 'Customer cancelled',
  },
];

export const PROVIDER_PROFILE = {
  id: 'PRV-001',
  name: 'Al-Noor Auto Services',
  ownerName: 'Youssef Al-Noor',
  phone: '+966500001111',
  address: 'Al Olaya, Riyadh',
  rating: 4.8,
  totalJobs: 247,
  memberSince: '2023-03-15',
  specialties: ['Oil Change', 'Filter Replacement', 'Tire Services'],
  workingHours: '7:00 AM – 9:00 PM',
  workingDays: 'Sat – Thu',
};
