import { useProvider } from '../context/ProviderContext';
import BookingCard from '../components/BookingCard';

export default function ActiveJobs() {
  const { bookings } = useProvider();
  const active = bookings.filter(b => b.status === 'Accepted' || b.status === 'InProgress');
  const accepted = active.filter(b => b.status === 'Accepted');
  const inProgress = active.filter(b => b.status === 'InProgress');

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-lg font-bold text-foreground">Active Jobs</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          {active.length} active job{active.length !== 1 ? 's' : ''}
        </p>
      </div>

      {active.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-12 text-center">
          <div className="text-4xl mb-3">🔧</div>
          <div className="font-semibold text-foreground">No active jobs</div>
          <div className="text-sm text-muted-foreground mt-1">Accept a booking request to see it here</div>
        </div>
      ) : (
        <>
          {inProgress.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse" />
                <h3 className="font-semibold text-sm text-foreground">In Progress ({inProgress.length})</h3>
              </div>
              <div className="space-y-3">
                {inProgress.map(b => <BookingCard key={b.id} booking={b} />)}
              </div>
            </div>
          )}

          {accepted.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                <h3 className="font-semibold text-sm text-foreground">Accepted — Scheduled ({accepted.length})</h3>
              </div>
              <div className="space-y-3">
                {accepted.map(b => <BookingCard key={b.id} booking={b} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
