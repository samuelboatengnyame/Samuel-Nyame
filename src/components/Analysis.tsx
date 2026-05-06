import { useState, useEffect } from 'react';
import { Transaction, UserProfile } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { formatCurrency, cn } from '../lib/utils';

interface AnalysisProps {
  profile: UserProfile | null;
}

export default function Analysis({ profile }: AnalysisProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('date', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });
    return () => unsubscribe();
  }, []);

  // Filter transactions based on view mode and selected date
  const filteredTxs = transactions.filter(tx => {
    const txDate = new Date(tx.date);
    if (viewMode === 'monthly') {
      return txDate.getMonth() === selectedDate.getMonth() && 
             txDate.getFullYear() === selectedDate.getFullYear();
    } else {
      return txDate.getFullYear() === selectedDate.getFullYear();
    }
  });

  // Category Breakdown for the period
  const categoryData = filteredTxs
    .filter(tx => tx.type === 'expense')
    .reduce((acc: any, tx) => {
      const existing = acc.find((item: any) => item.name === tx.categoryName);
      if (existing) {
        existing.value += tx.amount;
      } else {
        acc.push({ name: tx.categoryName, value: tx.amount });
      }
      return acc;
    }, []);

  const totalPeriodIncome = filteredTxs
    .filter(tx => tx.type === 'income')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const totalPeriodExpense = filteredTxs
    .filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const COLORS = ['#D4AF37', '#8E9299', '#C5A022', '#F1C40F', '#FFFFFF', '#48484A', '#B8860B'];

  const changePeriod = (increment: number) => {
    const newDate = new Date(selectedDate);
    if (viewMode === 'monthly') {
      newDate.setMonth(newDate.getMonth() + increment);
    } else {
      newDate.setFullYear(newDate.getFullYear() + increment);
    }
    setSelectedDate(newDate);
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-3xl font-light text-white leading-tight">Financial <span className="gold-text font-bold italic">Intelligence</span></h2>
            <p className="text-[#8E9299] text-xs uppercase tracking-[0.3em] font-bold">Deep dive into your ledger</p>
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            {/* View Toggle */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-1 flex">
              {(['monthly', 'yearly'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => {
                    setViewMode(mode);
                    setSelectedDate(new Date()); // Reset to present when switching
                  }}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all",
                    viewMode === mode ? "gold-gradient text-black" : "text-white/40 hover:text-white"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Period Selector */}
            <div className="glass-card px-4 py-2 rounded-2xl flex items-center gap-6">
              <button 
                onClick={() => changePeriod(-1)}
                className="text-[#D4AF37] hover:scale-110 transition-transform"
              >
                ←
              </button>
              <span className="text-xs font-bold uppercase tracking-widest min-w-[100px] text-center">
                {viewMode === 'monthly' 
                  ? selectedDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
                  : selectedDate.getFullYear()
                }
              </span>
              <button 
                onClick={() => changePeriod(1)}
                className="text-[#D4AF37] hover:scale-110 transition-transform"
              >
                →
              </button>
            </div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Pie Chart */}
        <div className="glass-card p-8 rounded-[40px]">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-80">Distribution</h3>
            <span className="text-[10px] text-[#D4AF37] uppercase tracking-widest font-bold">
              {filteredTxs.length} Transactions
            </span>
          </div>
          
          <div className="h-[300px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(25,25,25,0.9)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                    itemStyle={{ color: '#D4AF37' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center border border-dashed border-white/5 rounded-3xl">
                <p className="text-white/20 text-[10px] uppercase tracking-widest">No data for this period</p>
              </div>
            )}
          </div>
          <div className="mt-8 grid grid-cols-2 gap-y-4 gap-x-8">
            {categoryData.map((item: any, idx: number) => (
              <div key={item.name} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="text-[10px] text-white/60 uppercase tracking-wider truncate">{item.name}</span>
                <span className="text-[10px] font-bold ml-auto">{formatCurrency(item.value, profile?.currency)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Insight Summary */}
        <div className="glass-card p-8 rounded-[40px] flex flex-col">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-8 opacity-80">Period Insight</h3>
          <div className="flex-1 flex flex-col items-center justify-center">
             <div className="relative h-44 w-44 mx-auto mb-10 flex flex-col items-center justify-center">
               <div className="absolute inset-0 rounded-full border-2 border-white/5 shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]"></div>
               <div className="absolute inset-0 bg-radial-[at_50%_50%] from-[#D4AF37]/5 to-transparent opacity-50"></div>
               
               <p className="text-[10px] opacity-40 uppercase font-bold tracking-widest mb-1">Cashflow</p>
               <p className={cn(
                 "text-2xl font-bold tracking-tighter truncate px-4",
                 (totalPeriodIncome - totalPeriodExpense) >= 0 ? "text-green-500" : "text-red-500"
               )}>
                 {formatCurrency(totalPeriodIncome - totalPeriodExpense, profile?.currency)}
               </p>
             </div>
             
             <div className="grid grid-cols-2 gap-12 w-full text-center">
                <div>
                  <p className="text-white/30 text-[10px] uppercase tracking-widest mb-1 font-bold">Total In</p>
                  <p className="text-lg font-light tracking-tight text-green-500">
                    {formatCurrency(totalPeriodIncome, profile?.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-white/30 text-[10px] uppercase tracking-widest mb-1 font-bold">Total Out</p>
                  <p className="text-lg font-light tracking-tight text-[#D4AF37]">
                    {formatCurrency(totalPeriodExpense, profile?.currency)}
                  </p>
                </div>
             </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-[10px] opacity-40 mb-3 uppercase tracking-widest font-bold">Bodwé Intelligence Report</p>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-xs italic text-white/70">
                {totalPeriodExpense > totalPeriodIncome 
                  ? "Expenditure exceeds inflow for this duration. Review non-essential categories."
                  : "Positive cashflow maintained. Your capital is expanding."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
