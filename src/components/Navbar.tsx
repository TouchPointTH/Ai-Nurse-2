import React from 'react';
import { Activity, Bell, FileCode, Shield, User, PlusCircle, LayoutGrid, HeartPulse } from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  currentRole: UserRole;
  currentNurseName: string;
  onOpenRoleSelector: () => void;
  onOpenAlerts: () => void;
  onOpenAppsScript: () => void;
  onOpenAdmitModal: () => void;
  activeAlertsCount: number;
  activeWard: string;
  onChangeWard: (ward: string) => void;
  viewMode: 'bedboard' | 'patient';
  onSwitchViewMode: (mode: 'bedboard' | 'patient') => void;
  selectedPatientName?: string;
}

const roleLabels: Record<UserRole, { label: string; color: string }> = {
  head_nurse: { label: 'หัวหน้าเวร (Head Nurse)', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  nurse: { label: 'พยาบาลวิชาชีพ (Staff Nurse)', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  doctor: { label: 'แพทย์ (Physician)', color: 'bg-blue-100 text-blue-800 border-blue-300' },
  pharmacist: { label: 'เภสัชกร (Pharmacist)', color: 'bg-amber-100 text-amber-800 border-amber-300' },
  rt: { label: 'นักบำบัดระบบหายใจ (RT)', color: 'bg-teal-100 text-teal-800 border-teal-300' },
  admin: { label: 'ผู้ดูแลระบบ (Admin)', color: 'bg-rose-100 text-rose-800 border-rose-300' },
  auditor: { label: 'ผู้ตรวจสอบ (Auditor)', color: 'bg-slate-100 text-slate-800 border-slate-300' }
};

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  currentNurseName,
  onOpenRoleSelector,
  onOpenAlerts,
  onOpenAppsScript,
  onOpenAdmitModal,
  activeAlertsCount,
  activeWard,
  onChangeWard,
  viewMode,
  onSwitchViewMode,
  selectedPatientName
}) => {
  return (
    <header className="bg-[#0F172A] text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Ward Selector */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#38BDF8] rounded flex items-center justify-center font-bold text-xl text-[#0F172A] shrink-0 shadow-sm">
              ICU
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold leading-none text-white">ระบบบันทึกติดตามอาการผู้ป่วยวิกฤต</h1>
                <span className="text-[10px] bg-slate-800 text-[#38BDF8] px-2 py-0.5 rounded border border-slate-700 font-mono">v2.4</span>
              </div>
              <p className="text-xs text-[#94A3B8] uppercase tracking-wider hidden sm:block">Critical Care Assessment System</p>
            </div>

            {/* Ward Selector */}
            <div className="ml-4 pl-4 border-l border-slate-800 hidden md:flex items-center space-x-2">
              <span className="text-xs text-slate-400 font-medium">หอผู้ป่วย:</span>
              <select
                value={activeWard}
                onChange={(e) => onChangeWard(e.target.value)}
                className="bg-slate-800 text-slate-200 text-xs rounded border border-slate-700 px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#38BDF8]"
              >
                <option value="ICU 1">ICU 1 (หอผู้ป่วยวิกฤต รวม)</option>
                <option value="ER Resus">ER Resuscitation Room</option>
                <option value="Stroke Unit">Stroke Unit / Neuro ICU</option>
                <option value="CCU">CCU (Cardiovascular ICU)</option>
              </select>
            </div>
          </div>

          {/* Navigation View Modes */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onSwitchViewMode('bedboard')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                viewMode === 'bedboard'
                  ? 'bg-[#38BDF8] text-[#0F172A] shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>เตียงทั้งหมด (Bed Board)</span>
            </button>

            {selectedPatientName && (
              <button
                onClick={() => onSwitchViewMode('patient')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  viewMode === 'patient'
                    ? 'bg-[#38BDF8] text-[#0F172A] shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span className="max-w-[120px] truncate">{selectedPatientName}</span>
              </button>
            )}
          </div>

          {/* Action Tools & User Profile */}
          <div className="flex items-center space-x-3">
            {/* Admit New Patient Button */}
            <button
              onClick={onOpenAdmitModal}
              className="flex items-center space-x-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded font-bold shadow-sm transition-colors"
              title="รับผู้ป่วยใหม่เข้าเตียง"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">รับใหม่</span>
            </button>

            {/* Google Apps Script Integration Exporter */}
            <button
              onClick={onOpenAppsScript}
              className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs px-2.5 py-1.5 rounded font-bold transition-colors"
              title="ส่งออกโค้ด Google Apps Script & Google Sheets"
            >
              <FileCode className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Google Sheets API</span>
            </button>

            {/* Critical Alert Bell */}
            <button
              onClick={onOpenAlerts}
              className="relative p-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="แจ้งเตือนค่าวิตกวิกฤต"
            >
              <Bell className="w-5 h-5" />
              {activeAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce border-2 border-[#0F172A]">
                  {activeAlertsCount}
                </span>
              )}
            </button>

            {/* Role Switcher Badge */}
            <button
              onClick={onOpenRoleSelector}
              className="flex items-center space-x-2 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all text-left"
            >
              <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-[#38BDF8]">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden lg:block text-right">
                <p className="text-sm font-semibold leading-tight text-white">{currentNurseName}</p>
                <p className="text-[10px] text-[#38BDF8] uppercase font-mono">{roleLabels[currentRole]?.label || currentRole}</p>
              </div>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
