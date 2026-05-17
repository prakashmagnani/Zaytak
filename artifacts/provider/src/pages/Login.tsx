import { useState, useRef } from 'react';
import { useProvider } from '../context/ProviderContext';

type Step = 'phone' | 'otp';

export default function Login() {
  const { login } = useProvider();
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 9) { setError('Enter a valid phone number'); return; }
    setError('');
    setStep('otp');
  };

  const handleOtpChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (digit && idx < 5) inputRefs.current[idx + 1]?.focus();
    if (next.every(d => d) && next.join('').length === 6) {
      setTimeout(() => handleVerify(next.join('')), 100);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = (code?: string) => {
    const finalCode = code ?? otp.join('');
    if (finalCode.length !== 6) { setError('Enter the 6-digit code'); return; }
    setLoading(true);
    setTimeout(async () => {
      const ok = await login('964' + phone, finalCode);
      if (!ok) { setError('Invalid code. Use 123456'); setLoading(false); }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#1A6B35] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-3xl font-bold text-green-900">Z</span>
          </div>
          <h1 className="text-white text-2xl font-bold">Zaytak Provider</h1>
          <p className="text-white/60 text-sm mt-1">Service Provider Portal</p>
        </div>

        <div className="bg-white rounded-3xl p-7 shadow-xl">
          {step === 'phone' ? (
            <form onSubmit={handlePhoneSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-foreground">Sign In</h2>
                <p className="text-sm text-muted-foreground mt-1">Enter your registered phone number</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Phone Number</label>
                <div className="flex rounded-xl border border-border overflow-hidden focus-within:ring-2 focus-within:ring-[#1A6B35] focus-within:border-[#1A6B35] transition-all">
                  <div className="bg-muted px-4 flex items-center text-sm text-muted-foreground border-r border-border shrink-0">
                    🇮🇶 +964
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                    placeholder="5XX XXX XXXX"
                    className="flex-1 px-3 py-3 text-sm outline-none bg-transparent"
                    autoFocus
                  />
                </div>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <button
                type="submit"
                className="w-full bg-[#1A6B35] text-white font-semibold py-3 rounded-xl hover:bg-[#145a2c] transition-colors"
              >
                Continue
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-foreground">Enter OTP</h2>
                <p className="text-sm text-muted-foreground mt-1">Sent to +964{phone}</p>
              </div>

              <div className="flex gap-2 justify-center">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleKeyDown(i, e)}
                    className="w-11 h-12 text-center text-lg font-bold border-2 border-border rounded-xl focus:border-[#1A6B35] focus:ring-2 focus:ring-[#1A6B35]/20 outline-none transition-all"
                    autoFocus={i === 0}
                  />
                ))}
              </div>

              <div className="text-center text-xs text-muted-foreground bg-amber-50 border border-amber-200 rounded-xl py-2 px-3">
                Demo OTP: <span className="font-bold text-amber-700">1 2 3 4 5 6</span>
              </div>

              {error && <p className="text-red-500 text-sm text-center">{error}</p>}

              <button
                onClick={() => handleVerify()}
                disabled={loading || otp.join('').length < 6}
                className="w-full bg-[#1A6B35] text-white font-semibold py-3 rounded-xl hover:bg-[#145a2c] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Verifying…' : 'Verify & Sign In'}
              </button>

              <button onClick={() => { setStep('phone'); setOtp(['','','','','','']); setError(''); }}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
                ← Change number
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-white/40 text-xs mt-6">Zaytak Provider Platform v1.0</p>
      </div>
    </div>
  );
}
