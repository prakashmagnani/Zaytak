import { useProvider } from '../context/ProviderContext';
import BookingCard from '../components/BookingCard';

export default function Requests() {
  const { bookings } = useProvider();
  const pending = bookings.filter(b => b.status === 'Pending');

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-lg font-bold text-foreground">Incoming Requests</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          {pending.length} booking{pending.length !== 1 ? 's' : ''} awaiting your response
        </p>
      </div>

      {pending.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <div className="font-semibold text-foreground">No new requests</div>
          <div className="text-sm text-muted-foreground mt-1">New booking requests will appear here</div>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map(b => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </div>
      )}
    </div>
  );
}
