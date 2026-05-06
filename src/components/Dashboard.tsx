import { useState, useEffect } from 'react';
import { UserProfile, Transaction } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { formatCurrency, cn } from '../lib/utils';
import { TrendingUp, TrendingDown, Wallet, Plus, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import TransactionForm from './TransactionForm';

interface DashboardProps {
  profile: UserProfile | null;
}

export default function Dashboard({ profile }: DashboardProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [stats, setStats] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('date', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(txs);

      // Simple stats calculation for current view
      let balance = 0;
      let income = 0;
      let expenses = 0;
      txs.forEach(tx => {
        if (tx.type === 'income') {
          income += tx.amount;
          balance += tx.amount;
        } else {
          expenses += tx.amount;
          balance -= tx.amount;
        }
      });
      setStats({ totalBalance: balance, totalIncome: income, totalExpenses: expenses });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return () => unsubscribe();
  }, []);

  const chartData = transactions.slice().reverse().reduce((acc: any[], tx) => {
    const dateLabel = new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const amount = tx.type === 'income' ? tx.amount : -tx.amount;
    
    const existing = acc.find(item => item.date === dateLabel);
    if (existing) {
      existing.amount += amount;
    } else {
      acc.push({ date: dateLabel, amount });
    }
    return acc;
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const amount = payload[0].value;
      const isPositive = amount >= 0;
      return (
        <div className="glass-card p-4 rounded-xl border border-white/10 shadow-2xl">
          <div className="flex items-center gap-2 mb-1">
            <div className={cn("w-2 h-2 rounded-full shadow-[0_0_8px_currentColor]", isPositive ? "text-green-500 bg-green-500" : "text-[#D4AF37] bg-[#D4AF37]")} />
            <p className="text-[10px] uppercase tracking-widest text-white/50 font-bold">{label}</p>
          </div>
          <p className={cn("text-xl font-bold tracking-tighter", isPositive ? "text-green-500" : "text-white")}>
            {isPositive ? '+' : ''}{formatCurrency(amount, profile?.currency)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-12">
      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Total Wealth" 
          value={stats.totalBalance} 
          icon={Wallet} 
          trend="primary"
          currency={profile?.currency}
        />
        <StatCard 
          label="Income" 
          value={stats.totalIncome} 
          icon={TrendingUp} 
          trend="up"
          currency={profile?.currency}
        />
        <StatCard 
          label="Expenses" 
          value={stats.totalExpenses} 
          icon={TrendingDown} 
          trend="down"
          currency={profile?.currency}
        />
      </section>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Chart Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-light tracking-tight text-white uppercase tracking-widest text-xs opacity-50">Spending Flow</h2>
          </div>
          <div className="h-[300px] w-full glass-card rounded-[24px] p-6 overflow-hidden">
             <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.2)" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#D4AF37" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorAmount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest opacity-80">Recent Activity</h2>
            <button className="text-[#8E9299] text-[10px] uppercase tracking-widest hover:text-white transition-colors flex items-center gap-1 group">
              View all <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="glass-card rounded-[24px] p-2 space-y-1">
            <AnimatePresence>
              {transactions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-white/30 text-xs uppercase tracking-widest">The ledger is empty</p>
                </div>
              ) : (
                transactions.map((tx, idx) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group cursor-pointer border-b border-white/5 last:border-none"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-lg",
                      )}>
                        {tx.type === 'income' ? '💰' : '💸'}
                      </div>
                      <div>
                        <p className="text-sm font-medium tracking-tight text-white group-hover:gold-text transition-all">{tx.categoryName}</p>
                        <p className="text-[10px] opacity-40 uppercase tracking-wider">{new Date(tx.date).toLocaleDateString()} • {tx.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-sm font-bold",
                        tx.type === 'income' ? "text-green-500" : "text-white"
                      )}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, profile?.currency)}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showAddForm && (
          <TransactionForm 
            onClose={() => setShowAddForm(false)} 
            currency={profile?.currency || 'GHS'}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, trend, currency }: any) {
  const isPrimary = trend === 'primary';
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className={cn(
        "glass-card p-6 relative overflow-hidden group",
        isPrimary && "bg-opacity-100 gold-gradient text-black border-none"
      )}
    >
      <div className={cn(
        "absolute -top-10 -right-10 w-32 h-32 gold-gradient opacity-10 rounded-full blur-3xl transition-transform group-hover:scale-125"
      )} />

      <p className={cn("text-[10px] uppercase tracking-widest mb-1 group-hover:gold-text transition-all", isPrimary ? "text-black/50" : "opacity-50")}>
        {label}
      </p>
      <h3 className={cn("text-3xl font-bold tracking-tighter", isPrimary ? "text-black" : "text-white")}>
        {formatCurrency(value, currency)}
      </h3>
      {isPrimary && (
        <div className="w-full bg-black/10 h-1 mt-4 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '65%' }}
            className="bg-black h-full rounded-full" 
          />
        </div>
      )}
    </motion.div>
  );
}
