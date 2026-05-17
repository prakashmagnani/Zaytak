import { ProviderBooking } from '../context/ProviderContext';
import { Link } from 'wouter';
import { useProvider } from '../context/ProviderContext';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function normalizeStatus(s: string): string {
  const map: Record<string, string> = {
    PENDING: 'Pending', ACCEPTED: 'Accepted', IN_PROGRESS: 'InProgress',
    COMPLETED: 'Completed', REJECTED: 'Rejected',
    Pending: 'Pending', Accepted: 'Accepted', InProgress: 'InProgress',
    Completed: 'Completed', Rejected: 'Rejected',
  };
  return map[s] ?? s;
}

const STATUS_STYLES: Record<string, string> = {
  Pending: 'status-pending',
  Accepted: 'status-accepted',
  InProgress: 'status-inprogress',
  Completed: 'status-completed',
  Rejected: 'status-rejected',
};

const STATUS_LABELS: Record<string, string> = {
  Pending: 'New Request',
  Accepted: 'Accepted',
  InProgress: 'In Progress',
  Completed: 'Completed',
  Rejected: 'Rejected',
};

interface Props {
  booking: ProviderBooking;
  compact?: boolean;
}

export default function BookingCard({ booking, compact }: Props) {
  const { formatPrice } = useProvider();
  const status = normalizeStatus(booking.status);

  return (
    <Link
      href={`/booking/${booking.id}`}
      className="block bg-white rounded-2xl border border-border p-4 hover:border-[#1A6B35] hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-foreground">{booking.customerName}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[status] ?? ''}`}>
              {STATUS_LABELS[status] ?? status}
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">{booking.id} · {timeAgo(booking.createdAt)}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-sm font-bold text-[#1A6B35]">{formatPrice(booking.totalPrice)}</div>
          {!compact && <div className="text-xs text-muted-foreground mt-0.5">{booking.scheduledDate}</div>}
        </div>
      </div>

      {!compact && (
        <div className="mt-3 pt-3 border-t border-border grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <span>🚗 {booking.vehicleBrand} {booking.vehicleModel} ({booking.vehicleYear})</span>
          <span>🛢️ {booking.oilBrand} {booking.oilGrade}</span>
          <span>📅 {booking.scheduledTime}</span>
          <span>📍 {booking.address?.split(',')[0] ?? ''}</span>
        </div>
      )}

      {booking.addOns.length > 0 && !compact && (
        <div className="mt-2 flex gap-1 flex-wrap">
          {booking.addOns.map(a => (
            <span key={a} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{a}</span>
          ))}
        </div>
      )}
    </Link>
  );
}
