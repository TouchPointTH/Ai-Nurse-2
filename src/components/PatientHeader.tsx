import React from 'react';
import { Patient } from '../types';
import {
  Activity,
  BarChart3,
  Syringe,
  Droplets,
  Link,
  ClipboardList,
  FileText,
  History,
  AlertTriangle,
  ArrowLeft,
  User,
  ShieldAlert
} from 'lucide-react';

interface PatientHeaderProps {
  patient: Patient;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onBackToBedBoard: () => void;
}

export const PatientHeader: React.FC<PatientHeaderProps> = ({
  patient,
  activeTab,
  onTabChange,
  onBackToBedBoard
}) => {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        
        {/* Patient Info Banner */}
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={onBackToBedBoard}
              className="p-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              title="กลับไปหน้า Bed Board"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-6">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Bed / Ward</span>
                <span className="text-md font-bold font-mono text-[#0F172A]">{patient.bedNumber}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Patient Name</span>
                <span className="text-md font-bold text-slate-900">{patient.name} <span className="text-xs text-slate-500 font-normal font-mono">(HN: {patient.hn})</span></span>
              </div>
              <div className="flex flex-col hidden sm:flex">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Age / Gender</span>
                <span className="text-md text-slate-800">{patient.age} ปี / {patient.gender === 'M' ? 'ชาย' : 'หญิง'} ({patient.weightKg} kg)</span>
              </div>
              <div className="flex flex-col border-l border-slate-200 pl-6 hidden md:flex">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Diagnosis</span>
                <span className="text-md text-rose-600 font-bold">{patient.admittingDiagnosis}</span>
              </div>
            </div>
          </div>

          {/* Alert Badges */}
          <div className="flex items-center gap-2">
            {patient.allergies.length > 0 && patient.allergies[0] !== 'ไม่มีประวัติแพ้ยา' ? (
              <span className="px-2 py-1 bg-amber-50 text-amber-800 text-[11px] font-bold rounded border border-amber-200 uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                ALLERGY: {patient.allergies.join(', ')}
              </span>
            ) : (
              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[11px] font-semibold rounded border border-slate-200">
                NO KNOWN ALLERGIES
              </span>
            )}

            <span className={`px-2 py-1 text-[11px] font-bold rounded border uppercase tracking-wider ${
              patient.codeStatus === 'Full Code' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}>
              {patient.codeStatus}
            </span>

            {patient.isolation !== 'None' && (
              <span className="px-2 py-1 bg-purple-50 text-purple-800 text-[11px] font-bold rounded border border-purple-200 uppercase tracking-wider">
                {patient.isolation}
              </span>
            )}
          </div>
        </section>

        {/* Clinical Tabs Bar */}
        <div className="flex items-center space-x-1.5 mt-3 pt-2 border-t border-slate-100 overflow-x-auto no-scrollbar">
          {[
            { id: 'flowsheet', label: 'Flowsheet (รายเวลา)', icon: Activity },
            { id: 'trends', label: 'กราฟแนวโน้ม (Trends)', icon: BarChart3 },
            { id: 'infusions', label: 'Continuous Infusions', icon: Syringe },
            { id: 'fluid-balance', label: 'Fluid Balance (I/O)', icon: Droplets },
            { id: 'lines-drains', label: 'Lines & Tubes (LTD)', icon: Link },
            { id: 'nursing-assessment', label: 'ประเมินการพยาบาล', icon: ClipboardList },
            { id: 'sbar-handoff', label: 'ส่งเวร SBAR & AI Summary', icon: FileText },
            { id: 'audit-trail', label: 'Audit Trail Logs', icon: History }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#0F172A] text-[#38BDF8] shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#38BDF8]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
};
