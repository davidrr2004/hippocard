'use client';

import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export default function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-6 hover:shadow-lg transition-all duration-300 ${className}`}
    >
      {children}
    </motion.div>
  );
}
