import { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useProvider } from '../context/ProviderContext';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'status-pending',
  Accepted: 'status-accepted',
  InProgress: 'status-inprogress',
  Completed: 'status-completed',
  Rejected: 'status-rejected',
};

export default function BookingDetail() {
  const [, params] = useRoute('/booking/:id');
  const [, navigate] = useLocation();
  const { bookings, acceptBooking, rejectBooking, startJob, completeJob, proposeSubstitute, formatPrice } = useProvider();

  const booking = bookings.find(b => b.id === params?.id);

  const [showReject, setShowReject] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showSubstitute, setShowSubstitute] = useState(false);
  const [subBrand, setSubBrand] = useState('');
  const [subGrade, setSubGrade] = useState('');
  const [subReason, setSubReason] = useState('');

  if (!booking) {
    return (
      <div className="max-w-2xl text-center py-20">
        <div className="text-4xl mb-3">🔍</div>
        <div className="font-semibold">Booking not found</div>
        <button onClick={() => navigate('/')} className="mt-4 text-[#1A6B35] text-sm hover:underline">← Back to Dashboard</button>
      </div>
    );
  }

  const InfoRow = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex justify-between items-start py-2.5 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground text-right max-w-[60%]">{value}</span>
    </div>
  );

  return (
    <div className="max-w-2xl space-y-5">
      {/* Back */}
      <button onClick={() => navigate(-1 as any)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-border p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-xl text-foreground">{booking.customerName}</h2>
            <div className="text-sm text-muted-foreground mt-0.5">{booking.id}</div>
            <a href={`tel:${booking.customerPhone}`} className="text-sm text-[#1A6B35] font-medium mt-1 block hover:underline">
              {booking.customerPhone}
            </a>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${STATUS_STYLES[booking.status]}`}>
            {booking.status === 'InProgress' ? 'In Progress' : booking.status}
          </span>
        </div>
      </div>

      {/* Service Info */}
      <div className="bg-white rounded-2xl border border-border p-5">
        <h3 className="font-semibold text-sm text-foreground mb-3">Service Details</h3>
        <InfoRow label="Vehicle" value={`${booking.vehicleBrand} ${booking.vehicleModel} ${booking.vehicleYear}`} />
        <InfoRow label="Plate" value={booking.vehiclePlate} />
        <InfoRow label="Fuel Type" value={booking.fuelType} />
        <InfoRow label="Oil" value={`${booking.oilBrand} ${booking.oilGrade} (${booking.oilType})`} />
        {booking.addOns.length > 0 && <InfoRow label="Add-ons" value={booking.addOns.join(', ')} />}
        <InfoRow label="Date" value={booking.scheduledDate} />
        <InfoRow label="Time" value={booking.scheduledTime} />
        <InfoRow label="Location" value={booking.address} />
        {booking.landmark && <InfoRow label="Landmark" value={booking.landmark} />}
        {booking.notes && <InfoRow label="Notes" value={booking.notes} />}
      </div>

      {/* Pricing */}
      <div className="bg-white rounded-2xl border border-border p-5">
        <h3 className="font-semibold text-sm text-foreground mb-3">Payment</h3>
        <InfoRow label="Total" value={formatPrice(booking.totalPrice)} />
        {booking.paymentMethod && <InfoRow label="Method" value={booking.paymentMethod} />}
      </div>

      {/* Proposed Substitute */}
      {booking.proposedSubstitute && (
        <div className={`rounded-2xl border p-5 ${
          booking.proposedSubstitute.status === 'Approved' ? 'bg-green-50 border-green-200' :
          booking.proposedSubstitute.status === 'Declined' ? 'bg-red-50 border-red-200' :
          'bg-amber-50 border-amber-200'
        }`}>
          <h3 className="font-semibold text-sm mb-3">Oil Substitution Proposal</h3>
          <InfoRow label="Proposed Oil" value={`${booking.proposedSubstitute.oilBrand} ${booking.proposedSubstitute.oilGrade}`} />
          <InfoRow label="Reason" value={booking.proposedSubstitute.reason} />
          <InfoRow label="Customer Response" value={booking.proposedSubstitute.status} />
        </div>
      )}

      {/* Rating */}
      {booking.rating && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <h3 className="font-semibold text-sm mb-2">Customer Rating</h3>
          <div className="flex items-center gap-1 mb-2">
            {[1,2,3,4,5].map(s => (
              <span key={s} className={s <= booking.rating!.stars ? 'text-amber-400 text-xl' : 'text-gray-300 text-xl'}>★</span>
            ))}
          </div>
          {booking.rating.comment && <p className="text-sm text-muted-foreground italic">"{booking.rating.comment}"</p>}
        </div>
      )}

      {/* Actions */}
      {booking.status === 'Pending' && (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setShowReject(true)}
            className="py-3 rounded-xl border-2 border-red-300 text-red-600 font-semibold text-sm hover:bg-red-50 transition-colors"
          >
            Reject
          </button>
          <button
            onClick={() => { acceptBooking(booking.id); }}
            className="py-3 rounded-xl bg-[#1A6B35] text-white font-semibold text-sm hover:bg-[#145a2c] transition-colors"
          >
            Accept Booking
          </button>
        </div>
      )}

      {booking.status === 'Accepted' && (
        <div className="space-y-3">
          {!booking.proposedSubstitute && (
            <button
              onClick={() => setShowSubstitute(true)}
              className="w-full py-3 rounded-xl border-2 border-[#1A6B35] text-[#1A6B35] font-semibold text-sm hover:bg-green-50 transition-colors"
            >
              Propose Oil Substitution
            </button>
          )}
          <button
            onClick={() => setShowPayment(true)}
            className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
          >
            Start Job
          </button>
        </div>
      )}

      {booking.status === 'InProgress' && (
        <div className="space-y-3">
          {!booking.proposedSubstitute && (
            <button
              onClick={() => setShowSubstitute(true)}
              className="w-full py-3 rounded-xl border-2 border-[#1A6B35] text-[#1A6B35] font-semibold text-sm hover:bg-green-50 transition-colors"
            >
              Propose Oil Substitution
            </button>
          )}
          <button
            onClick={() => completeJob(booking.id)}
            className="w-full py-3 rounded-xl bg-[#1A6B35] text-white font-semibold text-sm hover:bg-[#145a2c] transition-colors"
          >
            Mark as Completed
          </button>
        </div>
      )}

      {/* Reject modal */}
      {showReject && (
        <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="font-bold text-lg mb-2">Reject Booking?</h3>
            <p className="text-sm text-muted-foreground mb-5">The customer will be notified that their booking was rejected.</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setShowReject(false)} className="py-2.5 rounded-xl border border-border text-sm font-medium">Cancel</button>
              <button onClick={() => { rejectBooking(booking.id); setShowReject(false); navigate('/requests'); }}
                className="py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold">Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="font-bold text-lg mb-2">Start Job</h3>
            <p className="text-sm text-muted-foreground mb-5">Select the customer's payment method to begin.</p>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button onClick={() => { startJob(booking.id, 'Cash'); setShowPayment(false); }}
                className="py-3 rounded-xl border-2 border-[#1A6B35] text-[#1A6B35] font-semibold text-sm hover:bg-green-50 transition-colors">
                💵 Cash
              </button>
              <button onClick={() => { startJob(booking.id, 'Card'); setShowPayment(false); }}
                className="py-3 rounded-xl border-2 border-[#1A6B35] text-[#1A6B35] font-semibold text-sm hover:bg-green-50 transition-colors">
                💳 Card
              </button>
            </div>
            <button onClick={() => setShowPayment(false)} className="w-full py-2 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
        </div>
      )}

      {/* Oil Substitute modal */}
      {showSubstitute && (
        <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="font-bold text-lg mb-1">Propose Oil Substitution</h3>
            <p className="text-sm text-muted-foreground mb-5">Suggest an alternative oil to the customer.</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Oil Brand</label>
                <input value={subBrand} onChange={e => setSubBrand(e.target.value)}
                  className="w-full border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#1A6B35] focus:border-[#1A6B35]"
                  placeholder="e.g. Castrol" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Grade</label>
                <input value={subGrade} onChange={e => setSubGrade(e.target.value)}
                  className="w-full border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#1A6B35] focus:border-[#1A6B35]"
                  placeholder="e.g. 5W-40" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Reason</label>
                <textarea value={subReason} onChange={e => setSubReason(e.target.value)}
                  className="w-full border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#1A6B35] resize-none"
                  rows={3} placeholder="Explain why you're suggesting this..." />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-5">
              <button onClick={() => setShowSubstitute(false)} className="py-2.5 rounded-xl border border-border text-sm font-medium">Cancel</button>
              <button
                disabled={!subBrand || !subGrade || !subReason}
                onClick={() => {
                  proposeSubstitute(booking.id, subBrand, subGrade, subReason);
                  setShowSubstitute(false);
                }}
                className="py-2.5 rounded-xl bg-[#1A6B35] text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send Proposal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
