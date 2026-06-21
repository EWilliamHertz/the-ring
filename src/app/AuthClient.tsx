'use client';

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Rocket, Shield, Users, ArrowRight, Globe, Lock } from "lucide-react";
import { login, register } from "./actions";

export default function AuthClient() {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [countryFlag, setCountryFlag] = useState('🇸🇪');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let result;
      if (mode === 'LOGIN') {
        result = await login(nickname, password);
      } else {
        result = await register(nickname, countryFlag, password);
      }

      if (result.success) {
        localStorage.setItem('syndicate_user_id', result.user.id);
        window.location.reload();
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Effects */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] animate-pulse-glow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        
        {/* Left Side: Branding */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold tracking-widest uppercase"
          >
            <Shield size={14} />
            Sector 7-G Authorised
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-7xl font-black text-white tracking-tighter italic leading-none"
          >
            THE RING <br /> <span className="text-cyan-400">SYNDICATE.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-lg max-w-md leading-relaxed"
          >
            Join the collective. Build your ring, contribute to the treasury, and dominate the sector in a democratically aligned organisation.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex gap-6 pt-4"
          >
            <FeatureIcon icon={<Rocket />} label="Fast Growth" />
            <FeatureIcon icon={<Users />} label="Democratic" />
            <FeatureIcon icon={<Globe />} label="Open Source" />
          </motion.div>
        </div>

        {/* Right Side: Auth Form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-10 rounded-[40px] shadow-2xl relative"
        >
          <div className="flex gap-8 mb-10 border-b border-white/5 pb-4">
            <button 
              onClick={() => setMode('LOGIN')}
              className={`text-sm font-black tracking-widest uppercase transition-colors ${mode === 'LOGIN' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Login
            </button>
            <button 
              onClick={() => setMode('REGISTER')}
              className={`text-sm font-black tracking-widest uppercase transition-colors ${mode === 'REGISTER' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Codename</label>
              <input 
                type="text" 
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Enter nickname..."
                className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-cyan-500/50 transition-colors"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Security Key</label>
              <div className="relative">
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-cyan-500/50 transition-colors"
                  required
                />
                <Lock className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-700" size={18} />
              </div>
            </div>

            {mode === 'REGISTER' && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Country Flag</label>
                <input 
                  type="text" 
                  value={countryFlag}
                  onChange={(e) => setCountryFlag(e.target.value)}
                  placeholder="🇸🇪"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                  maxLength={4}
                  required
                />
              </div>
            )}

            <button 
              disabled={isLoading}
              className="w-full bg-white text-slate-950 py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-cyan-400 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? "Authenticating..." : (
                <>
                  {mode === 'LOGIN' ? "Enter Syndicate" : "Join Collective"}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-[10px] text-slate-600 font-bold uppercase tracking-widest">
            By entering, you agree to the Syndicate Manifesto
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function FeatureIcon({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-slate-400">
        {icon}
      </div>
      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
    </div>
  );
}
