import { useProvider } from '../context/ProviderContext';
import { Link } from 'wouter';
import BookingCard from '../components/BookingCard';

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-border p-5 flex flex-col gap-2`}>
      <div className={`text-xs font-medium ${color}`}>{label}</div>
      <div className="text-3xl font-bold text-foreground">{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { bookings, providerProfile, formatPrice } = useProvider();

  const today = new Date().toISOString().split('T')[0];
  const pending = bookings.filter(b => b.status === 'Pending');
  const active = bookings.filter(b => b.status === 'Accepted' || b.status === 'InProgress');
  const completedToday = bookings.filter(b => b.status === 'Completed' && b.scheduledDate === today);
  const totalEarnings = bookings.filter(b => b.status === 'Completed').reduce((s, b) => s + b.totalPrice, 0);
  const recentCompleted = bookings.filter(b => b.status === 'Completed').slice(0, 3);
  const avgRating = (() => {
    const rated = bookings.filter(b => b.rating);
    if (!rated.length) return 0;
    return (rated.reduce((s, b) => s + (b.rating?.stars ?? 0), 0) / rated.length).toFixed(1);
  })();

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Welcome */}
      <div className="bg-[#1A6B35] rounded-2xl p-6 text-white">
        <div className="text-sm text-white/70 font-medium">Good morning,</div>
        <div className="text-2xl font-bold mt-1">{providerProfile.ownerName}</div>
        <div className="text-white/60 text-sm mt-1">{providerProfile.name}</div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/20">
          <div className="text-center">
            <div className="text-lg font-bold text-amber-300">{providerProfile.totalJobs}</div>
            <div className="text-xs text-white/60">Total Jobs</div>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div className="text-center">
            <div className="text-lg font-bold text-amber-300">⭐ {providerProfile.rating}</div>
            <div className="text-xs text-white/60">Rating</div>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div className="text-center">
            <div className="text-lg font-bold text-amber-300">{avgRating || '–'}</div>
            <div className="text-xs text-white/60">Avg Review</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="New Requests" value={pending.length} sub="Awaiting response" color="text-amber-600" />
        <StatCard label="Active Jobs" value={active.length} sub="In progress now" color="text-blue-600" />
        <StatCard label="Done Today" value={completedToday.length} sub="Completed jobs" color="text-green-600" />
        <StatCard label="Total Earnings" value={formatPrice(totalEarnings)} sub="All completed" color="text-purple-600" />
      </div>

      {/* Quick Actions */}
      {pending.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-foreground">New Requests</h2>
            <Link href="/requests" className="text-sm text-[#1A6B35] font-medium hover:underline">
              See all ({pending.length})
            </Link>
          </div>
          <div className="space-y-3">
            {pending.slice(0, 2).map(b => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        </div>
      )}

      {active.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-foreground">Active Jobs</h2>
            <Link href="/active" className="text-sm text-[#1A6B35] font-medium hover:underline">
              See all ({active.length})
            </Link>
          </div>
          <div className="space-y-3">
            {active.slice(0, 2).map(b => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        </div>
      )}

      {recentCompleted.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-foreground">Recent Completions</h2>
            <Link href="/history" className="text-sm text-[#1A6B35] font-medium hover:underline">
              History
            </Link>
          </div>
          <div className="space-y-3">
            {recentCompleted.map(b => (
              <BookingCard key={b.id} booking={b} compact />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
