'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import { api } from '@/lib/api';
import { FaHistory, FaPrescription, FaSearch } from 'react-icons/fa';

interface MedicalHistory {
  id: string;
  date: string;
  diagnosis: string;
  symptoms: string[];
  notes: string;
  doctor: string;
  severity: 'low' | 'medium' | 'high';
}

interface Prescription {
  id: string;
  date: string;
  medicines: {
    name: string;
    dosage: string;
    duration: string;
  }[];
  isActive: boolean;
}

export default function HospitalDashboard() {
  const [activeTab, setActiveTab] = useState<'history' | 'prescriptions'>('history');
  const [patientUid, setPatientUid] = useState('');
  const [searchUid, setSearchUid] = useState('');
  const [medicalHistories, setMedicalHistories] = useState<MedicalHistory[]>([]);
  const [, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'severity'>('date');
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  const filteredAndSortedHistory = medicalHistories
    .filter(history => {
      const matchesSearch = history.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          history.notes.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSeverity = filterSeverity === 'all' || history.severity === filterSeverity;
      return matchesSearch && matchesSeverity;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      const severityOrder = { high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);

  useEffect(() => {
    if (!patientUid) return;
    Promise.all([
      api.patients.getHistory(patientUid).catch(() => []),
      api.patients.getPrescriptions(patientUid).catch(() => []),
    ]).then(([history, rxData]) => {
      setMedicalHistories(history as MedicalHistory[]);
      setPrescriptions(rxData as Prescription[]);
      setLoading(false);
    });
  }, [patientUid]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchUid.trim()) {
      setPatientUid(searchUid.trim());
    }
  };

  // Add prescription sorting and filtering states
  const [prescriptionSort, setPrescriptionSort] = useState<'date' | 'status'>('date');
  const [prescriptionFilter, setPrescriptionFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [prescriptionSearch, setPrescriptionSearch] = useState('');

  const filteredAndSortedPrescriptions = prescriptions
    .filter(prescription => {
      const matchesSearch = prescription.medicines.some(med => 
        med.name.toLowerCase().includes(prescriptionSearch.toLowerCase())
      );
      const matchesStatus = prescriptionFilter === 'all' || 
        (prescriptionFilter === 'active' ? prescription.isActive : !prescription.isActive);
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (prescriptionSort === 'date') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      return Number(b.isActive) - Number(a.isActive);
    });

  const pulsingBackground: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    background: `radial-gradient(circle at 50% 50%, 
      rgba(45, 212, 191, 0.1) 0%, 
      rgba(45, 212, 191, 0.05) 25%, 
      rgba(45, 212, 191, 0.025) 50%, 
      rgba(45, 212, 191, 0.01) 75%, 
      transparent 100%)`,
    animation: 'pulse 4s ease-in-out infinite'
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-gray-50 flex relative overflow-hidden">
        {/* DNA Helix Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M15 0h30v60H15z' fill='%230D9488' fill-opacity='0.4'/%3E%3Cpath d='M0 15h60v30H0z' fill='%230D9488' fill-opacity='0.4'/%3E%3C/svg%3E")`,
            backgroundSize: '30px 30px',
            animation: 'slide 20s linear infinite'
          }} />
        </div>

        {/* Pulsing Radial Gradient */}
        <div style={pulsingBackground} />

        {/* Sidebar */}
        <motion.aside 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-64 bg-white border-r border-gray-200 fixed h-full z-20"
        >
          <div className="p-6">
            <Link href="/" className="text-xl font-light text-teal-600">
              hippo<span className="font-bold">card</span>
            </Link>
          </div>
          <nav className="mt-6">
            <button
              onClick={() => setActiveTab('history')}
              className={`w-full flex items-center px-6 py-3 text-sm ${
                activeTab === 'history' 
                  ? 'bg-teal-50 text-teal-600 border-r-4 border-teal-600' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FaHistory className="w-5 h-5 mr-3" />
              Medical History
            </button>
            <button
              onClick={() => setActiveTab('prescriptions')}
              className={`w-full flex items-center px-6 py-3 text-sm ${
                activeTab === 'prescriptions' 
                  ? 'bg-teal-50 text-teal-600 border-r-4 border-teal-600' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FaPrescription className="w-5 h-5 mr-3" />
              Prescriptions
            </button>
          </nav>
        </motion.aside>

        {/* Main Content */}
        <main className="ml-64 flex-1 p-8 relative z-10">
          {/* Search Bar */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-6 mb-8 flex justify-between items-center gap-4"
          >
            <form onSubmit={handleSearch} className="flex-1 flex gap-4">
              <div className="flex-1 relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Enter Patient UID to fetch records..."
                  value={searchUid}
                  onChange={(e) => setSearchUid(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-600 focus:border-transparent text-gray-900"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-medium shadow-md shadow-teal-500/20"
              >
                Fetch Records
              </button>
            </form>
          </motion.div>

          {patientUid && (
            <>
          {/* Patient Info Card */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-xl shadow-sm p-6 mb-8 hover:shadow-lg transition-shadow duration-300"
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold text-black">John Doe</h2>
                <div className="mt-2 grid grid-cols-2 gap-4 text-sm text-black">
                  <div>UID: P12345</div>
                  <div>Age: 35</div>
                  <div>Gender: Male</div>
                  <div>Blood Group: O+</div>
                </div>
              </div>
              <div className="text-sm text-black">
                Last Visit: 2024-02-15
              </div>
            </div>
          </motion.div>

          {activeTab === 'history' ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ staggerChildren: 0.1 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-black">Medical History</h2>
              </div>

              {/* Filters and Search */}
              <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
                <div className="flex gap-4 flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <input
                      type="text"
                      placeholder="Search diagnoses or notes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-600 text-black placeholder-gray-500"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'date' | 'severity')}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="date">Sort by Date</option>
                    <option value="severity">Sort by Severity</option>
                  </select>
                  <select
                    value={filterSeverity}
                    onChange={(e) => setFilterSeverity(e.target.value as 'all' | 'low' | 'medium' | 'high')}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="all">All Severities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              {/* Medical History List */}
              <div className="grid gap-4">
                {filteredAndSortedHistory.map((history, index) => (
                  <motion.div
                    key={history.id}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                    className={`bg-white p-6 rounded-lg shadow-sm border-l-4 hover:shadow-lg transition-all duration-300 ${
                      history.severity === 'high' ? 'border-red-500' :
                      history.severity === 'medium' ? 'border-yellow-500' :
                      'border-green-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-black">{history.diagnosis}</h3>
                        <p className="text-sm text-black">{history.date}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        history.severity === 'high' ? 'bg-red-100 text-black' :
                        history.severity === 'medium' ? 'bg-yellow-100 text-black' :
                        'bg-green-100 text-black'
                      }`}>
                        {history.severity.charAt(0).toUpperCase() + history.severity.slice(1)}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex gap-2 flex-wrap">
                        {history.symptoms.map((symptom, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 rounded-full text-sm text-black">
                            {symptom}
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-black">{history.notes}</p>
                      <p className="text-sm text-black">Attending: {history.doctor}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ staggerChildren: 0.1 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-black">Prescriptions</h2>
              </div>

              {/* Filters and Search */}
              <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
                <div className="flex gap-4 flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <input
                      type="text"
                      placeholder="Search medicines..."
                      value={prescriptionSearch}
                      onChange={(e) => setPrescriptionSearch(e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-600 text-black placeholder-gray-500"
                    />
                  </div>
                  <select
                    value={prescriptionSort}
                    onChange={(e) => setPrescriptionSort(e.target.value as 'date' | 'status')}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-600 text-black"
                  >
                    <option value="date">Sort by Date</option>
                    <option value="status">Sort by Status</option>
                  </select>
                  <select
                    value={prescriptionFilter}
                    onChange={(e) => setPrescriptionFilter(e.target.value as 'all' | 'active' | 'inactive')}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-600 text-black"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Prescriptions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAndSortedPrescriptions.map((prescription, index) => (
                  <motion.div
                    key={prescription.id}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                    className={`bg-white p-6 rounded-lg shadow-sm border-l-4 hover:shadow-lg transition-all duration-300 ${
                      prescription.isActive ? 'border-green-500' : 'border-red-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <p className="text-sm text-black">{prescription.date}</p>
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        prescription.isActive 
                          ? 'bg-green-100 text-black' 
                          : 'bg-red-100 text-black'
                      }`}>
                        {prescription.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {prescription.medicines.map((medicine, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <h4 className="font-medium text-black">{medicine.name}</h4>
                          <div className="text-sm text-black mt-1">
                            <p>Dosage: {medicine.dosage}</p>
                            <p>Duration: {medicine.duration}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
            </>
          )}
        </main>
      </div>

      {/* Add animations to global CSS */}
      <style jsx global>{`
        @keyframes slide {
          0% { background-position: 0 0; }
          100% { background-position: 100% 100%; }
        }

        @keyframes pulse {
          0% { opacity: 0.5; }
          50% { opacity: 0.8; }
          100% { opacity: 0.5; }
        }

        .font-geist {
          font-family: var(--font-geist-sans);
        }

        /* Add smooth transitions */
        * {
          transition: background-color 0.3s, border-color 0.3s, color 0.3s;
        }

        /* Hover effects */
        .hover-scale {
          transition: transform 0.2s;
        }
        .hover-scale:hover {
          transform: scale(1.01);
        }
      `}</style>
    </PageTransition>
  );
}
