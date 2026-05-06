import React, { useState } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { X, Calendar, DollarSign, Tag, FileText } from 'lucide-react';
import { cn } from '../lib/utils';
import { TransactionType } from '../types';

interface TransactionFormProps {
  onClose: () => void;
  currency: string;
}

const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food & Dining', type: 'expense' },
  { id: 'transport', name: 'Transport', type: 'expense' },
  { id: 'rent', name: 'Rent & Bills', type: 'expense' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense' },
  { id: 'shopping', name: 'Shopping', type: 'expense' },
  { id: 'salary', name: 'Salary', type: 'income' },
  { id: 'business', name: 'Business', type: 'income' },
  { id: 'investment', name: 'Investment', type: 'income' },
];

export default function TransactionForm({ onClose, currency }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      const category = DEFAULT_CATEGORIES.find(c => c.id === categoryId);
      await addDoc(collection(db, 'transactions'), {
        amount: parseFloat(amount),
        categoryId,
        categoryName: category?.name || 'Other',
        date,
        note,
        type,
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'transactions');
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = DEFAULT_CATEGORIES.filter(c => c.type === type);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-6"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-lg glass-card rounded-[40px] shadow-2xl overflow-hidden shadow-black/50"
      >
        <div className="p-8 pb-4 flex items-center justify-between">
          <h2 className="text-2xl font-light tracking-tight text-white italic">New <span className="gold-text font-bold">Entry</span></h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 pt-0 space-y-6">
          {/* Type Toggle */}
          <div className="flex bg-black/40 p-1 rounded-2xl border border-white/5">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={cn(
                "flex-1 py-3 rounded-xl transition-all text-[10px] uppercase tracking-widest font-bold",
                type === 'expense' ? "bg-red-500/20 text-red-500 shadow-inner" : "text-white/20"
              )}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={cn(
                "flex-1 py-3 rounded-xl transition-all text-[10px] uppercase tracking-widest font-bold",
                type === 'income' ? "bg-green-500/20 text-green-500 shadow-inner" : "text-white/20"
              )}
            >
              Income
            </button>
          </div>

          <div className="space-y-4">
            <div className="relative group">
              <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-[#D4AF37]">
                <DollarSign size={18} />
              </div>
              <input
                required
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-black/40 border border-white/5 rounded-2xl py-6 pl-14 pr-6 text-3xl font-bold focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/10 text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-white/40">
                  <Tag size={18} />
                </div>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-14 pr-10 appearance-none focus:outline-none focus:border-[#D4AF37] transition-all text-sm text-white/80"
                >
                  <option value="" className="bg-black">Category</option>
                  {filteredCategories.map(cat => (
                    <option key={cat.id} value={cat.id} className="bg-black">{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-white/40">
                  <Calendar size={18} />
                </div>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:border-[#D4AF37] transition-all text-sm text-white/80"
                />
              </div>
            </div>

            <div className="relative">
              <div className="absolute top-5 left-6 pointer-events-none text-white/40">
                <FileText size={18} />
              </div>
              <textarea
                placeholder="Narrative (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-black/40 border border-white/5 rounded-2xl p-5 pl-14 h-28 focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/10 text-sm text-white/80"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full py-5 gold-gradient text-black font-bold rounded-2xl hover:scale-[1.02] transition-all active:scale-[0.98] disabled:opacity-50 shadow-xl shadow-[#D4AF37]/20 uppercase tracking-widest text-sm"
          >
            {loading ? "Recording..." : "Finalize Entry"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}
