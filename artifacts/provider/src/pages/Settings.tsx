import { useProvider } from '../context/ProviderContext';
import { CURRENCY_OPTIONS, CurrencyOption } from '../data/mockData';

export default function Settings() {
  const { currency, setCurrency, formatPrice } = useProvider();

  const previewAmount = 75000;

  return (
    <div className="max-w-2xl space-y-5">
      {/* Header card */}
      <div className="bg-[#1A6B35] rounded-2xl p-6 text-white">
        <div className="text-sm text-white/70 font-medium">Admin Settings</div>
        <div className="text-2xl font-bold mt-1">Platform Configuration</div>
        <div className="text-white/60 text-sm mt-1">Manage currency and display settings</div>
      </div>

      {/* Currency selector */}
      <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
        <div>
          <h3 className="font-semibold text-foreground">Currency</h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Select the currency displayed to customers and providers across the platform.
          </p>
        </div>

        <div className="space-y-2">
          {CURRENCY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setCurrency(opt.value as CurrencyOption)}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border-2 transition-all text-left ${
                currency === opt.value
                  ? 'border-[#1A6B35] bg-green-50'
                  : 'border-border hover:border-[#1A6B35]/40 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                  currency === opt.value ? 'bg-[#1A6B35] text-white' : 'bg-muted text-muted-foreground'
                }`}>
                  {opt.symbol}
                </div>
                <div>
                  <div className={`font-medium text-sm ${currency === opt.value ? 'text-[#1A6B35]' : 'text-foreground'}`}>
                    {opt.label}
                  </div>
                  <div className="text-xs text-muted-foreground">Symbol: {opt.symbol}</div>
                </div>
              </div>
              {currency === opt.value && (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#1A6B35" strokeWidth={2.5} className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="bg-white rounded-2xl border border-border p-5">
        <h3 className="font-semibold text-foreground mb-3">Preview</h3>
        <div className="bg-muted rounded-xl p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Oil change service</span>
            <span className="font-semibold text-[#1A6B35]">{formatPrice(previewAmount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Filter replacement</span>
            <span className="font-semibold text-[#1A6B35]">{formatPrice(12000)}</span>
          </div>
          <div className="border-t border-border pt-2 flex justify-between">
            <span className="text-sm font-semibold text-foreground">Total</span>
            <span className="font-bold text-[#1A6B35]">{formatPrice(previewAmount + 12000)}</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Currency changes apply immediately across the provider dashboard and customer mobile app.
        </p>
      </div>

      {/* App info */}
      <div className="bg-white rounded-2xl border border-border p-5">
        <h3 className="font-semibold text-foreground mb-3">Platform Info</h3>
        <div className="space-y-0">
          {[
            { label: 'Platform', value: 'Zaytak (زيتك)' },
            { label: 'Market', value: 'Iraq 🇮🇶' },
            { label: 'Version', value: '2.0.0' },
            { label: 'Active Currency', value: CURRENCY_OPTIONS.find(o => o.value === currency)?.label ?? currency },
          ].map(row => (
            <div key={row.label} className="flex justify-between py-2.5 border-b border-border last:border-0">
              <span className="text-sm text-muted-foreground">{row.label}</span>
              <span className="text-sm font-medium text-foreground">{row.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
