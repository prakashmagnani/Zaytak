import { useState } from 'react';
import { useProvider } from '../context/ProviderContext';
import BookingCard from '../components/BookingCard';

export default function History() {
  const { bookings, formatPrice } = useProvider();
  const [filter, setFilter] = useState<'all' | 'completed' | 'rejected'>('all');

  const history = bookings.filter(b =>
    b.status === 'Completed' || b.status === 'Rejected'
  );

  const filtered = filter === 'all' ? history
    : filter === 'completed' ? history.filter(b => b.status === 'Completed')
    : history.filter(b => b.status === 'Rejected');

  const totalEarnings = history.filter(b => b.status === 'Completed')
    .reduce((s, b) => s + b.totalPrice, 0);

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-lg font-bold text-foreground">History</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          {history.filter(b => b.status === 'Completed').length} completed · {formatPrice(totalEarnings)} earned
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['all', 'completed', 'rejected'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all border ${
              filter === f
                ? 'bg-[#1A6B35] text-white border-[#1A6B35]'
                : 'bg-white text-muted-foreground border-border hover:border-[#1A6B35]'
            }`}
          >
            {f === 'all' ? `All (${history.length})` : f === 'completed' ? `Completed (${history.filter(b => b.status === 'Completed').length})` : `Rejected (${history.filter(b => b.status === 'Rejected').length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-12 text-center">
          <div className="text-4xl mb-3">📋</div>
          <div className="font-semibold text-foreground">No records</div>
          <div className="text-sm text-muted-foreground mt-1">Completed and rejected bookings appear here</div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(b => <BookingCard key={b.id} booking={b} />)}
        </div>
      )}
    </div>
  );
}
