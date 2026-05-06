import { useState, useEffect } from 'react';
import { Transaction, UserProfile } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { formatCurrency, cn } from '../lib/utils';
import { Trash2, Search, Filter, Calendar, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TransactionListProps {
  profile: UserProfile | null;
}

export default function TransactionList({ profile }: TransactionListProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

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

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `transactions/${id}`);
    }
  };

  const filtered = transactions.filter(tx => {
    const matchesSearch = tx.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         tx.note?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || tx.type === filterType;
    return matchesSearch && matchesFilter;
  });

  // Group by date
  const grouped = filtered.reduce((acc: any, tx) => {
    const date = new Date(tx.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (!acc[date]) acc[date] = [];
    acc[date].push(tx);
    return acc;
  }, {});

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
        <div>
          <h2 className="text-3xl font-light text-white leading-tight">Activity <span className="gold-text font-bold italic">Ledger</span></h2>
          <p className="text-[#8E9299] text-xs uppercase tracking-[0.3em] font-bold">Total of {filtered.length} entries</p>
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
             <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299]" />
             <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:border-[#D4AF37] transition-all text-sm placeholder:text-[#8E9299]"
            />
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-1 flex">
            {(['all', 'income', 'expense'] as const).map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all",
                  filterType === type ? "gold-gradient text-black" : "text-[#8E9299] hover:text-white"
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-12">
        {Object.entries(grouped).map(([date, txs]: any) => (
          <div key={date} className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-bold whitespace-nowrap">{date}</span>
              <div className="h-px w-full bg-white/5" />
            </div>
            
            <div className="grid gap-2">
              {txs.map((tx: Transaction) => (
                <div 
                  key={tx.id}
                  className="group flex items-center justify-between p-6 glass-card rounded-[24px] hover:border-[#D4AF37]/40 transition-all hover:bg-white/[0.08]"
                >
                  <div className="flex items-center gap-6">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center text-xl bg-white/5",
                    )}>
                      {tx.type === 'income' ? '💰' : '💸'}
                    </div>
                    <div>
                      <h4 className="font-medium tracking-tight text-lg text-white group-hover:gold-text transition-all">{tx.categoryName}</h4>
                      {tx.note && <p className="text-sm text-[#8E9299] font-light italic">"{tx.note}"</p>}
                    </div>
                  </div>
                  
                  <div className="text-right flex items-center gap-6">
                    <span className={cn(
                      "text-xl font-bold tracking-tighter",
                      tx.type === 'income' ? "text-green-500" : "text-white"
                    )}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, profile?.currency)}
                    </span>
                    <button 
                      onClick={() => handleDelete(tx.id!)}
                      className="p-2 text-white/20 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-24 text-center border-2 border-dashed border-[#D4AF37]/10 rounded-[40px]">
            <p className="text-[#8E9299] text-sm tracking-widest uppercase mb-4">The vault is empty</p>
            <p className="text-xs text-[#8E9299]/50">Start tracking your wealth by adding an entry.</p>
          </div>
        )}
      </div>
    </div>
  );
}
