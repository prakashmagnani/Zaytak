import { useProvider } from '../context/ProviderContext';

export default function Profile() {
  const { providerProfile, bookings, logout, formatPrice } = useProvider();

  const completed = bookings.filter(b => b.status === 'Completed');
  const totalEarnings = completed.reduce((s, b) => s + b.totalPrice, 0);
  const rated = bookings.filter(b => b.rating);
  const avgRating = rated.length
    ? (rated.reduce((s, b) => s + (b.rating?.stars ?? 0), 0) / rated.length).toFixed(1)
    : '–';

  return (
    <div className="max-w-2xl space-y-5">
      {/* Provider Card */}
      <div className="bg-[#1A6B35] rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-400 flex items-center justify-center text-green-900 font-bold text-2xl shrink-0">
            {providerProfile.name[0]}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-lg leading-tight">{providerProfile.name}</div>
            <div className="text-white/70 text-sm mt-0.5">{providerProfile.ownerName}</div>
            <div className="text-white/60 text-xs mt-1">{providerProfile.phone}</div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
          <div className="text-center">
            <div className="text-xl font-bold text-amber-300">{providerProfile.rating}</div>
            <div className="text-xs text-white/60">Platform Rating</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-amber-300">{providerProfile.totalJobs + completed.length}</div>
            <div className="text-xs text-white/60">Total Jobs</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-amber-300">{avgRating}</div>
            <div className="text-xs text-white/60">Avg Review</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-border p-4">
          <div className="text-xs text-muted-foreground">Session Earnings</div>
          <div className="text-2xl font-bold text-[#1A6B35] mt-1">{formatPrice(totalEarnings)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-border p-4">
          <div className="text-xs text-muted-foreground">Jobs This Session</div>
          <div className="text-2xl font-bold text-foreground mt-1">{completed.length}</div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-white rounded-2xl border border-border p-5 space-y-0">
        <h3 className="font-semibold text-sm text-foreground mb-3">Business Info</h3>

        {[
          { label: 'Address', value: providerProfile.address },
          { label: 'Working Hours', value: providerProfile.workingHours },
          { label: 'Working Days', value: providerProfile.workingDays },
          { label: 'Member Since', value: providerProfile.memberSince },
          { label: 'Provider ID', value: providerProfile.id },
        ].map(row => (
          <div key={row.label} className="flex justify-between py-2.5 border-b border-border last:border-0">
            <span className="text-sm text-muted-foreground">{row.label}</span>
            <span className="text-sm font-medium text-foreground text-right">{row.value}</span>
          </div>
        ))}
      </div>

      {/* Specialties */}
      <div className="bg-white rounded-2xl border border-border p-5">
        <h3 className="font-semibold text-sm text-foreground mb-3">Specialties</h3>
        <div className="flex gap-2 flex-wrap">
          {providerProfile.specialties.map(s => (
            <span key={s} className="text-sm bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full font-medium">
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Recent Reviews */}
      {rated.length > 0 && (
        <div className="bg-white rounded-2xl border border-border p-5">
          <h3 className="font-semibold text-sm text-foreground mb-3">Recent Reviews</h3>
          <div className="space-y-3">
            {rated.slice(0, 3).map(b => (
              <div key={b.id} className="border-b border-border pb-3 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{b.customerName}</span>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className={s <= (b.rating?.stars ?? 0) ? 'text-amber-400' : 'text-gray-200'}>★</span>
                    ))}
                  </div>
                </div>
                {b.rating?.comment && (
                  <p className="text-xs text-muted-foreground italic">"{b.rating.comment}"</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sign out */}
      <button
        onClick={logout}
        className="w-full py-3 rounded-xl border-2 border-red-200 text-red-600 font-semibold text-sm hover:bg-red-50 transition-colors"
      >
        Sign Out
      </button>
    </div>
  );
}
