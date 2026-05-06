import { motion } from 'motion/react';
import { LogIn } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 bg-radial-[at_50%_0%] from-[#1a1a1a] to-black">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="text-5xl font-bold tracking-tighter gold-text mb-2"
          >
            BODWÉ
          </motion.h1>
          <p className="text-white/40 font-medium tracking-[0.2em] uppercase text-[10px]">
            Finance Ledger v1.0
          </p>
        </div>

        <button
          onClick={onLogin}
          className="w-full py-4 px-6 gold-gradient text-black font-bold rounded-full flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.3)] active:scale-95 transition-all"
        >
          <LogIn size={20} />
          Sign in with Google
        </button>

        <p className="mt-8 text-center text-[#8E9299] text-sm">
          Securely manage your wealth with minimalist elegance.
        </p>
      </motion.div>
    </div>
  );
}
