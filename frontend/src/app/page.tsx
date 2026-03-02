'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push('/dashboard');
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden text-zinc-200">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none"></div>

      <div className="w-full max-w-[420px] relative z-10 px-4">
        {/* Glassmorphic Card */}
        <div className="bg-zinc-900/40 backdrop-blur-2xl border border-zinc-800/60 rounded-3xl shadow-2xl overflow-hidden">
          <div className="p-10">
            <div className="flex flex-col items-center mb-10">
              <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center mb-6 shadow-inner ring-1 ring-white/10">
                <ShieldCheck className="w-10 h-10 text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent text-center tracking-tight">System Gateway</h1>
              <p className="text-zinc-500 mt-2 text-sm font-medium tracking-wide uppercase">Priority Engine Access</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Tenant ID</label>
                <input
                  type="text"
                  defaultValue="tenant_prod_1"
                  readOnly
                  className="w-full px-4 py-3.5 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 opacity-80 cursor-not-allowed shadow-inner transition-all hover:bg-zinc-950/80"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1">Operator Key</label>
                <input
                  type="password"
                  defaultValue="operator_secret_123!"
                  readOnly
                  className="w-full px-4 py-3.5 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 opacity-80 cursor-not-allowed shadow-inner transition-all hover:bg-zinc-950/80"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold py-4 px-4 rounded-xl transition-all duration-300 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] disabled:opacity-70 transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  {loading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Authenticating
                    </div>
                  ) : 'Enter Dashboard'}
                </button>
              </div>
            </form>
          </div>

          <div className="px-10 py-5 pl-10 bg-zinc-950/50 border-t border-zinc-800/50 backdrop-blur-md">
            <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
              Secure sandbox environment. Credentials are pre-configured for evaluation purposes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
