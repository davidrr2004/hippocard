'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaHome, FaUser, FaHistory, FaPrescription, FaSignOutAlt } from 'react-icons/fa';

interface SidebarProps {
  role: 'patient' | 'doctor' | 'hospital' | 'pharmacy';
}

const navItems: Record<string, { label: string; href: string; icon: React.ReactNode }[]> = {
  patient: [
    { label: 'Dashboard', href: '/patient', icon: <FaHome /> },
    { label: 'Medical History', href: '/patient#history', icon: <FaHistory /> },
    { label: 'Prescriptions', href: '/patient#prescriptions', icon: <FaPrescription /> },
  ],
  doctor: [
    { label: 'Dashboard', href: '/doctor', icon: <FaHome /> },
    { label: 'Patients', href: '/doctor#patients', icon: <FaUser /> },
    { label: 'Prescriptions', href: '/doctor#prescriptions', icon: <FaPrescription /> },
  ],
  hospital: [
    { label: 'Dashboard', href: '/hospital', icon: <FaHome /> },
    { label: 'Records', href: '/hospital#history', icon: <FaHistory /> },
    { label: 'Prescriptions', href: '/hospital#prescriptions', icon: <FaPrescription /> },
  ],
  pharmacy: [
    { label: 'Dashboard', href: '/pharmacy', icon: <FaHome /> },
    { label: 'Active Rx', href: '/pharmacy#active', icon: <FaPrescription /> },
  ],
};

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const items = navItems[role] || navItems.patient;

  return (
    <aside className="w-64 min-h-screen bg-white/80 backdrop-blur-sm border-r border-gray-200 p-6 flex flex-col">
      <Link href="/" className="text-2xl font-bold text-teal-600 mb-8 block">
        HippoCard
      </Link>
      <nav className="flex-1 space-y-2">
        {items.map((item) => {
          const isActive = pathname === item.href.split('#')[0];
          return (
            <motion.div key={item.href} whileHover={{ x: 4 }}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </nav>
      <Link
        href="/login"
        className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors mt-auto"
      >
        <FaSignOutAlt />
        <span>Sign Out</span>
      </Link>
    </aside>
  );
} 