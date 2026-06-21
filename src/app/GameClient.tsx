'use client';

import { useState, useEffect, useMemo } from "react";
import { Menu, Sparkles, Home as HomeIcon, Map, Coins, Wallet, ArrowUpCircle, Gift, Users, Shield, ArrowRight, ShoppingCart, Hammer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Generator, GameData, Syndicate } from "../types";
import { claimDailyReward, upgradeGenerator, performWork, buyGenerator, contributeToTreasury } from "./actions";

export default function GameClient({ initialUserData, initialGameData }: { initialUserData: User, initialGameData: GameData }) {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'GLOBAL' | 'PERSONAL' | 'SYNDICATE' | 'MARKET'>('PERSONAL');
  const [userData, setUserData] = useState(initialUserData);
  const [gameData, setGameData] = useState(initialGameData);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // Clear message after 3 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleClaimReward = async () => {
    try {
      const result = await claimDailyReward(userData.id);
      if (result.success) {
        setMessage({ text: result.message || "Reward claimed!", type: 'success' });
        setUserData(prev => ({ 
          ...prev, 
          euros: prev.euros + 50,
          lastRewardClaimedAt: new Date()
        }));
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      setMessage({ text: errorMessage, type: 'error' });
    }
  };

  const handleWork = async () => {
    try {
      const result = await performWork(userData.id);
      if (result.success) {
        setMessage({ text: result.message || "Worked!", type: 'success' });
        setUserData(prev => ({ 
          ...prev, 
          euros: prev.euros + 10
        }));
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      setMessage({ text: errorMessage, type: 'error' });
    }
  };

  const handleUpgrade = async (generatorId: string) => {
    try {
      const result = await upgradeGenerator(generatorId, userData.id);
      if (result.success) {
        setMessage({ text: "Upgrade successful!", type: 'success' });
        const gen = userData.generators.find(d => d.id === generatorId);
        if (gen) {
           setUserData(prev => ({
             ...prev,
             goldPieces: prev.goldPieces - gen.upgradeCost,
             generators: prev.generators.map(d => d.id === generatorId ? { ...d, level: d.level + 1, upgradeCost: Math.floor(d.upgradeCost * 1.5), baseRate: d.baseRate + 5 } : d)
           }));
        }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      setMessage({ text: errorMessage, type: 'error' });
    }
  };

  const handleBuy = async (name: string, type: string, cost: number) => {
    try {
      const result = await buyGenerator(userData.id, name, type, cost);
      if (result.success) {
        setMessage({ text: `Bought ${name}!`, type: 'success' });
        window.location.reload(); 
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      setMessage({ text: errorMessage, type: 'error' });
    }
  };

  const handleContribute = async (amount: number) => {
    if (!userData.ringId) return;
    try {
      const result = await contributeToTreasury(userData.id, userData.ringId, amount, 'GOLD_PIECES');
      if (result.success) {
        setMessage({ text: `Contributed ${amount} Gold Pieces!`, type: 'success' });
        setUserData(prev => ({ ...prev, goldPieces: prev.goldPieces - amount }));
        // Update game data locally for quota display
        setGameData((prev: GameData) => {
          if (!prev.syndicate) return prev;
          return {
            ...prev,
            syndicate: {
              ...prev.syndicate,
              collectedGold: prev.syndicate.collectedGold + amount,
              treasury: prev.syndicate.treasury ? {
                ...prev.syndicate.treasury,
                balance: prev.syndicate.treasury.balance + amount
              } : null
            }
          };
        });
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      setMessage({ text: errorMessage, type: 'error' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('syndicate_user_id');
    window.location.reload();
  };

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden font-sans selection:bg-cyan-500/30">
      
      {/* Notifications */}
      <AnimatePresence>
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 20, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-0 left-1/2 z-[100] px-6 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl ${
              message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${message.type === 'success' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              <span className="text-xs font-black uppercase tracking-widest">{message.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resource Header (HUD) */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 flex gap-4 z-40">
        <div className="glass px-8 py-3 rounded-3xl flex gap-12 shadow-2xl items-center border-white/10">
          <ResourceBadge icon={<Wallet className="text-cyan-400" size={16} />} value={userData.euros} label="Euros" color="text-cyan-400" />
          <div className="w-px h-8 bg-white/5" />
          <ResourceBadge icon={<Coins className="text-amber-400" size={16} />} value={userData.goldPieces} label="Gold Pieces" color="text-amber-400" />
        </div>
      </div>

      {/* User Status (Top Right) */}
      <div className="fixed top-8 right-8 z-40 flex items-center gap-6">
        <div className="text-right hidden md:block">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Syndicate Member</div>
          <div className="text-sm font-bold text-white flex items-center gap-2 justify-end">
            {userData.nickname} <span className="opacity-50">{userData.countryFlag}</span>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="w-12 h-12 rounded-2xl glass glass-hover flex items-center justify-center text-slate-500 hover:text-rose-400"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Side Navigation */}
      <motion.nav 
        animate={{ width: isNavOpen ? 280 : 100 }}
        className="h-full glass border-r-0 flex flex-col items-center py-8 relative z-50 shadow-2xl"
      >
        <div className="mb-16">
          <div className="w-12 h-12 bg-cyan-500 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.5)]">
            <Shield className="text-slate-950" size={24} />
          </div>
        </div>

        <div className="flex flex-col gap-4 w-full px-4">
          <NavItem icon={<HomeIcon />} label="My Ring" isOpen={isNavOpen} active={currentView === 'PERSONAL'} onClick={() => setCurrentView('PERSONAL')} />
          <NavItem icon={<Map />} label="Global Map" isOpen={isNavOpen} active={currentView === 'GLOBAL'} onClick={() => setCurrentView('GLOBAL')} />
          <NavItem icon={<Users />} label="Syndicate" isOpen={isNavOpen} active={currentView === 'SYNDICATE'} onClick={() => setCurrentView('SYNDICATE')} />
          <NavItem icon={<ShoppingCart />} label="Market" isOpen={isNavOpen} active={currentView === 'MARKET'} onClick={() => setCurrentView('MARKET')} />
        </div>

        <div className="mt-auto">
          <button 
            onClick={() => setIsNavOpen(!isNavOpen)}
            className="w-12 h-12 rounded-2xl glass glass-hover flex items-center justify-center text-slate-500"
          >
            <ArrowRight size={20} className={`transition-transform duration-500 ${isNavOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </motion.nav>

      {/* Main Content Area */}
      <main className="flex-1 relative bg-slate-950 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            {currentView === 'PERSONAL' && (
              <PersonalRingView userData={userData} onClaim={handleClaimReward} onUpgrade={handleUpgrade} onWork={handleWork} />
            )}
            {currentView === 'GLOBAL' && <GlobalMapView users={gameData.users} />}
            {currentView === 'SYNDICATE' && <SyndicateView syndicate={gameData.syndicate} onContribute={handleContribute} />}
            {currentView === 'MARKET' && <MarketView euros={userData.euros} onBuy={handleBuy} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function ResourceBadge({ icon, value, label, color }: { icon: React.ReactNode, value: number, label: string, color: string }) {
  return (
    <div className="flex items-center gap-4 group">
      <div className={`w-10 h-10 rounded-xl glass flex items-center justify-center group-hover:scale-110 transition-transform ${color.replace('text', 'bg').replace('400', '500/10')}`}>
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">{label}</span>
        <span className={`font-mono font-black text-xl leading-none ${color}`}>{value.toLocaleString()}</span>
      </div>
    </div>
  );
}

function PersonalRingView({ userData, onClaim, onUpgrade, onWork }: { userData: User, onClaim: () => void, onUpgrade: (id: string) => void, onWork: () => void }) {
  return (
    <div className="absolute inset-0 w-full h-full flex items-center justify-between p-12">
      
      {/* Left HUD: Generators */}
      <div className="w-64 glass h-full rounded-[40px] p-6 space-y-4">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Active Generators</h3>
        {userData.generators.filter(g => g.type === 'MINER').map(g => (
            <div key={g.id} className="bg-slate-900/50 p-4 rounded-2xl flex justify-between items-center">
              <div>
                <div className="text-white text-xs font-bold">{g.name}</div>
                <div className="text-[10px] text-amber-400">+{g.baseRate} GP/Hr</div>
              </div>
              <button onClick={() => onUpgrade(g.id)} className="bg-white/5 p-2 rounded-lg hover:bg-white/10"><ArrowUpCircle size={16}/></button>
            </div>
        ))}
      </div>

      {/* Center: Clicker */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onWork}
          className="w-48 h-48 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.3)] border-4 border-slate-950"
        >
          <Hammer size={64} className="text-slate-950"/>
        </motion.button>
        <p className="mt-8 text-slate-500 font-black uppercase tracking-[0.2em] text-xs">Click to Generate Euros</p>
      </div>

      {/* Right HUD: Shops */}
      <div className="w-64 glass h-full rounded-[40px] p-6 space-y-4">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Active Shops</h3>
        {userData.generators.filter(g => g.type === 'SHOP').map(g => (
            <div key={g.id} className="bg-slate-900/50 p-4 rounded-2xl flex justify-between items-center">
              <div>
                <div className="text-white text-xs font-bold">{g.name}</div>
                <div className="text-[10px] text-cyan-400">Level {g.level}</div>
              </div>
            </div>
        ))}
      </div>
    </div>
  );
}

function GlobalMapView({ users }: { users: GameData['users'] }) {
  // Assuming a single syndicate for now, matching the API/seed
  const syndicate = { name: "Sector 7-G Democratic Pod", volume: 124500, activeRings: 1, quota: 84 }; 

  return (
    <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-slate-950">
      {/* ... existing SVG/Ring map ... */}
      <div className="absolute bottom-10 left-10 bg-slate-900/50 backdrop-blur-md border border-white/5 p-6 rounded-3xl">
        <h3 className="text-xs font-black tracking-widest text-slate-400 mb-4 uppercase italic">Organisation Status</h3>
        <div className="space-y-3">
          <StatusRow label="Total Volume" value={`€ ${syndicate.volume.toLocaleString()}`} color="bg-cyan-500" />
          <StatusRow label="Active Rings" value={syndicate.activeRings.toString()} color="bg-emerald-500" />
          <StatusRow label="Syndicate Quota" value={`${syndicate.quota}%`} color="bg-amber-500" />
        </div>
      </div>
    </div>
  );
}

function StatusRow({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className={`w-1.5 h-1.5 rounded-full ${color}`}></div>
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
      <span className="text-xs font-mono text-white ml-auto">{value}</span>
    </div>
  );
}

function SyndicateView({ syndicate, onContribute }: { syndicate: Syndicate | null, onContribute: (amount: number) => void }) {
  if (!syndicate) return <div className="p-32 text-slate-500 uppercase font-black tracking-widest">No Syndicate Data Available</div>;

  const quotaPercent = Math.min((syndicate.collectedGold / syndicate.weeklyQuota) * 100, 100);

  return (
    <div className="p-24 h-full flex flex-col items-center justify-start overflow-y-auto pt-32">
      
      {/* Header Section */}
      <div className="w-full max-w-4xl flex justify-between items-end mb-16">
        <div>
          <h2 className="text-5xl font-black text-white tracking-tighter mb-4 italic uppercase">{syndicate.name}</h2>
          <p className="text-slate-500 font-bold tracking-[0.3em] uppercase italic">Sector 7-G Democratic Pod</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Treasury Balance</div>
          <div className="text-4xl font-mono font-black text-emerald-400">€ {syndicate.treasury?.balance.toLocaleString() || '0.00'}</div>
        </div>
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 p-8 rounded-[40px] shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black text-white tracking-widest uppercase italic">Weekly Quota</h3>
            <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">DUE IN 2D 4H</span>
          </div>
          <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden mb-4">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${quotaPercent}%` }}
              className="absolute h-full bg-linear-to-r from-cyan-500 to-emerald-500"
            />
          </div>
          <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">
            <span>Collected: {syndicate.collectedGold} GP</span>
            <span>Goal: {syndicate.weeklyQuota} GP</span>
          </div>
          <button 
            onClick={() => onContribute(100)}
            className="w-full mt-8 bg-white text-slate-950 py-4 rounded-3xl font-black text-[10px] hover:bg-emerald-400 transition-colors tracking-widest uppercase italic"
          >
            CONTRIBUTE 100 GP TO QUOTA
          </button>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 p-8 rounded-[40px] shadow-2xl">
          <h3 className="text-sm font-black text-white tracking-widest uppercase italic mb-6">Active Proposals</h3>
          <div className="space-y-4">
            {syndicate.proposals.length > 0 ? syndicate.proposals.map((p) => (
              <ProposalItem key={p.id} title={p.title} cost={`${p.amount} GP`} votes={5} totalMembers={syndicate.members.length} />
            )) : (
              <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">No active proposals in the sector.</p>
            )}
            <div className="pt-4">
              <button className="w-full border border-white/10 text-white py-4 rounded-3xl font-black text-[10px] hover:bg-white/5 transition-colors tracking-widest uppercase italic">
                New Proposal +
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-4xl mt-12 bg-slate-900/30 p-8 rounded-[40px] border border-dashed border-white/5">
        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] mb-4">Syndicate Manifesto</h4>
        <p className="text-sm text-slate-500 leading-relaxed italic">
          &quot;The organisation thrives on the collective effort of its members. Every ring contributes to the larger whole, ensuring total dominance over the sector&apos;s resources. Democracy is not a right, it is a tool for strategic alignment.&quot;
        </p>
      </div>
    </div>
  );
}

function MarketView({ euros, onBuy }: { euros: number, onBuy: (name: string, type: string, cost: number) => void }) {
  const shopItems = [
    { name: 'Neon Gold Extractor', type: 'MINER', cost: 150, description: 'Produces +5 Gold Pieces / Hr' },
    { name: 'Cyber Watchtower', type: 'COSMETIC', cost: 50, description: 'A sleek defensive structure' },
    { name: 'Quantum Core', type: 'GENERATOR', cost: 500, description: 'Produces +15 Gold Pieces / Hr' },
    { name: 'Syndicate Monolith', type: 'COSMETIC', cost: 200, description: 'Shows your absolute dominance' },
  ];

  return (
    <div className="p-24 h-full flex flex-col items-center justify-start overflow-y-auto pt-32">
      <div className="w-full max-w-4xl mb-12">
        <h2 className="text-5xl font-black text-white tracking-tighter mb-4 italic uppercase">THE MARKET</h2>
        <p className="text-slate-500 font-bold tracking-[0.3em] uppercase italic">Sector 7-G Resource Exchange</p>
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
        {shopItems.map((item) => (
          <div key={item.name} className="glass p-8 rounded-[40px] shadow-2xl group hover:border-cyan-500/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center text-cyan-400">
                {item.type !== 'COSMETIC' ? <Coins size={24} /> : <Sparkles size={24} />}
              </div>
              <div className="text-right">
                <div className="text-2xl font-mono font-black text-white">€ {item.cost}</div>
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Initial Cost</div>
              </div>
            </div>
            <h3 className="text-xl font-black text-white mb-2 italic uppercase">{item.name}</h3>
            <p className="text-slate-500 text-sm italic mb-8">{item.description}</p>
            <button 
              disabled={euros < item.cost}
              onClick={() => onBuy(item.name, item.type, item.cost)}
              className={`w-full py-4 rounded-3xl font-black text-[10px] tracking-widest uppercase italic transition-all ${
                euros >= item.cost 
                ? 'bg-white text-slate-950 hover:bg-cyan-400' 
                : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-white/5'
              }`}
            >
              {euros >= item.cost ? "PURCHASE ASSET" : "INSUFFICIENT FUNDS"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProposalItem({ title, cost, votes, totalMembers }: { title: string, cost: string, votes: number, totalMembers: number }) {
  const percent = (votes / totalMembers) * 100;
  return (
    <div className="bg-white/2 border border-white/5 p-4 rounded-2xl hover:border-white/20 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold text-white uppercase italic">{title}</span>
        <span className="text-[10px] font-mono text-emerald-400 italic">{cost}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-cyan-500" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-[10px] font-black text-slate-500 uppercase italic">{votes}/{totalMembers}</span>
      </div>
    </div>
  );
}

function NavItem({ icon, label, isOpen, active = false, onClick }: { icon: React.ReactNode, label: string, isOpen: boolean, active?: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-4 cursor-pointer transition-all px-2 py-2 rounded-xl ${
        active 
        ? 'text-white bg-white/5 shadow-inner' 
        : 'text-slate-500 hover:text-slate-300 hover:bg-white/2'
      }`}
    >
      <div className={`${active ? 'text-cyan-400' : ''}`}>{icon}</div>
      {isOpen && <span className="font-bold tracking-tight whitespace-nowrap text-[10px] uppercase tracking-widest italic">{label}</span>}
    </div>
  );
}
