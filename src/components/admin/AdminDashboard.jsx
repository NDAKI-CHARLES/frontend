import React, { useState } from 'react';
import { useNavigate } from 'react-router'; 
import { authService } from '../../api/authService';

// Import our administrative sub-panels
import AdminStudents from './AdminStudents';
import AdminLedger from './AdminLedger';

// Lucide Icons
import { 
  GraduationCap, 
  Users, 
  FileSpreadsheet, 
  LogOut, 
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

// 1. Accept onLogout as a prop from App.jsx
export default function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'ledger'
  const user = JSON.parse(localStorage.getItem('feemaster_user') || '{}');
  const navigate = useNavigate();

  const handleLogout = () => {
    // 2. Call the global logout handler passed down from App.jsx
    if (onLogout) {
      onLogout();
    } else {
      // Fallback safeguard in case prop isn't passed
      authService.logout();
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col">
      
      {/* Global Dashboard Header */}
      <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <GraduationCap className="text-blue-900 size-8" />
          <p className="font-bold text-lg text-gray-800 tracking-wide">
            fee<span className="text-2xl text-blue-900 font-extrabold">Master</span>
          </p>
          <span className="bg-red-50 text-red-700 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-red-100 flex items-center gap-1">
            <ShieldAlert className="size-3.5" /> Admin Panel
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-bold text-gray-700">{user.name || 'System Admin'}</p>
            <p className="text-xs text-gray-400">{user.email || 'admin@feemaster.com'}</p>
          </div>
          <div className="bg-red-700 text-white p-2 rounded-full size-9 flex items-center justify-center font-bold text-sm uppercase">
            {user.name ? user.name.charAt(0) : 'A'}
          </div>
        </div>
      </header>

      {/* Main 12-Column Grid Layout Area */}
      <div className="grid grid-cols-12 flex-1 w-full max-w-[1600px] mx-auto p-6 gap-6">
        
        {/* Left Side Navigation Menu - Takes exactly 3 grid columns */}
        <nav className="col-span-12 lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col justify-between h-auto lg:h-[calc(100vh-120px)] sticky top-24">
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3 mb-2">
              Management Core
            </p>

            {/* Student Directory Tab Trigger */}
            <button
              onClick={() => setActiveTab('students')}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-semibold transition duration-150 cursor-pointer ${
                activeTab === 'students'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="size-5" />
                <span>Student Records</span>
              </div>
              <ChevronRight className={`size-4 opacity-70 ${activeTab === 'students' ? 'block' : 'hidden'}`} />
            </button>

            {/* Central Ledger & Approvals Tab Trigger */}
            <button
              onClick={() => setActiveTab('ledger')}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-semibold transition duration-150 cursor-pointer ${
                activeTab === 'ledger'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="size-5" />
                <span>Financial Ledger</span>
              </div>
              <ChevronRight className={`size-4 opacity-70 ${activeTab === 'ledger' ? 'block' : 'hidden'}`} />
            </button>
          </div>

          {/* Bottom Logout Action */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition duration-150 border border-transparent hover:border-red-100 cursor-pointer mt-auto"
          >
            <LogOut className="size-5" />
            <span>Sign Out</span>
          </button>
        </nav>

        {/* Right Side Main Content Viewport - Takes exactly 9 grid columns */}
        <main className="col-span-12 lg:col-span-9 flex flex-col gap-4">
          
          {/* Dynamic Panel Switching View Rendering */}
          {activeTab === 'students' && (
            <div className="animate-fade-in w-full">
              <AdminStudents />
            </div>
          )}

          {activeTab === 'ledger' && (
            <div className="animate-fade-in w-full">
              <AdminLedger />
            </div>
          )}

        </main>
      </div>
    </div>
  );
}