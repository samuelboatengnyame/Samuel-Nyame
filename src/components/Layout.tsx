import React from 'react';
import { User } from 'firebase/auth';
import { UserProfile } from '../types';
import { LayoutDashboard, ReceiptText, PieChart, LogOut, Settings, Plus } from 'lucide-react';
import { logout } from '../lib/firebase';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  profile: UserProfile | null;
  activeTab: 'dashboard' | 'transactions' | 'reports';
  setActiveTab: (tab: 'dashboard' | 'transactions' | 'reports') => void;
}

export default function Layout({ children, user, profile, activeTab, setActiveTab }: LayoutProps) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Activity', icon: ReceiptText },
    { id: 'reports', label: 'Analysis', icon: PieChart },
  ] as const;

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#D4AF37] selection:text-black">
      {/* Sidebar for Desktop */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 border-r border-white/5 hidden lg:flex flex-col p-8 z-50">
        <div className="mb-10">
          <h1 className="text-xl font-bold gold-text tracking-tighter">BODWÉ GRAFYX</h1>
          <p className="text-[10px] uppercase tracking-widest opacity-40">Finance Ledger v1.0</p>
        </div>

        <nav className="flex-1 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "sidebar-item w-full flex items-center gap-3 p-3 text-sm font-medium transition-all",
                activeTab === tab.id ? "bg-white/5 text-white" : "text-white/60 hover:text-[#D4AF37]"
              )}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-4 pt-8 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full gold-gradient shadow-[0_0_10px_rgba(212,175,55,0.3)]" />
            <div className="text-[10px]">
              <p className="font-bold text-white leading-none mb-1">{profile?.displayName || user.displayName}</p>
              <p className="opacity-50 uppercase tracking-tighter">Premium Plan</p>
            </div>
          </div>
          <button onClick={logout} className="flex items-center gap-2 text-[10px] text-white/40 hover:text-red-400 transition-colors uppercase tracking-widest mt-4">
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* header for Mobile/Desktop */}
      <header className="lg:ml-64 h-24 flex items-end justify-between px-6 lg:px-12 pb-4 bg-transparent lg:static sticky top-0 z-40">
        <div>
          <h2 className="text-3xl font-light text-white leading-tight">Financial <span className="gold-text font-bold italic">Summary</span></h2>
          <p className="text-sm opacity-50">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>

        <button className="hidden md:flex gold-gradient text-black px-6 py-3 rounded-full font-bold text-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:scale-105 transition-transform active:scale-95 items-center gap-2">
          <Plus size={18} />
          Add Expense
        </button>
      </header>

      {/* Main Content */}
      <main className="lg:ml-64 p-6 lg:p-12 pb-32 lg:pb-12">
        {children}
      </main>

      {/* Mobile Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-black/90 backdrop-blur-2xl border-t border-[#D4AF37]/10 flex items-center justify-around lg:hidden z-50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              activeTab === tab.id ? "text-[#D4AF37]" : "text-[#8E9299]"
            )}
          >
            <tab.icon size={24} />
            <span className="text-[8px] uppercase tracking-widest font-bold">{tab.label}</span>
          </button>
        ))}
        <button className="w-12 h-12 bg-[#D4AF37] rounded-full flex items-center justify-center text-black shadow-lg shadow-[#D4AF37]/20 -translate-y-4">
          <Plus size={24} />
        </button>
      </nav>
    </div>
  );
}
