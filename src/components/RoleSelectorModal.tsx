import React from 'react';
import { X, ShieldCheck, UserCheck, KeyRound } from 'lucide-react';
import { UserRole } from '../types';

interface RoleSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  currentName: string;
  onSelectRole: (role: UserRole, name: string) => void;
}

const roleOptions: { role: UserRole; name: string; title: string; desc: string; badgeColor: string }[] = [
  {
    role: 'nurse',
    name: 'พว.สุดารัตน์ ศรีวิไล',
    title: 'พยาบาลวิชาชีพประจำเวร (ICU Staff Nurse)',
    desc: 'สิทธิบันทึก Vital signs, Flowsheet, Infusion titration, Nursing assessment, I/O และส่งเวร SBAR',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  },
  {
    role: 'head_nurse',
    name: 'พว.นภาวดี มั่งคั่ง',
    title: 'พยาบาลหัวหน้าเวร (ICU Head Nurse)',
    desc: 'สิทธิอนุมัติการส่งเวร ตรวจสอบความครบถ้วน จัดย้ายเตียง ดูแลภาพรวม และอนุมัติรายงาน',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300'
  },
  {
    role: 'doctor',
    name: 'นพ.ประวิทย์ สุขเจริญ',
    title: 'แพทย์เจ้าของไข้ / แพทย์วิกฤตชีวบาล (Attending MD)',
    desc: 'สิทธิติดตามแนวโน้มอาการ รับทราบ Critical Value ดู SBAR note บันทึกความเห็นและรับทราบ alert',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300'
  },
  {
    role: 'pharmacist',
    name: 'ภก.ธีรพงษ์ สุวรรณเวช',
    title: 'เภสัชกรบริบาลคลินิก (Clinical Pharmacist)',
    desc: 'สิทธิรับรองรายการ High Alert Drugs, Continuous Infusion double-check และ Medication Review',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300'
  },
  {
    role: 'rt',
    name: 'นบ.สมศักดิ์ หายใจดี',
    title: 'นักบำบัดระบบหายใจ (Respiratory Therapist)',
    desc: 'สิทธิบันทึกการตั้งค่าเครื่องช่วยหายใจ (Ventilator Setting), ABG และ Respiratory care',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-300'
  },
  {
    role: 'admin',
    name: 'ผู้ดูแลระบบไอที',
    title: 'ผู้ดูแลระบบ (System Admin)',
    desc: 'สิทธิจัดตั้งค่าหอผู้ป่วย เตียง สิทธิการใช้งาน Audit log และระบบเชื่อมต่อ Google Apps Script',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300'
  },
  {
    role: 'auditor',
    name: 'ผู้ตรวจสอบคุณภาพการพยาบาล',
    title: 'ผู้ตรวจสอบคุณภาพ (Nurse Quality Auditor)',
    desc: 'สิทธิเรียกดูรายงานตัวชี้วัดความปลอดภัย คุณภาพการพยาบาล และประวัติการเปลี่ยนแปลงข้อมูล (Read-Only)',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-300'
  }
];

export const RoleSelectorModal: React.FC<RoleSelectorModalProps> = ({
  isOpen,
  onClose,
  currentRole,
  currentName,
  onSelectRole
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <KeyRound className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-lg">สลับบทบาทผู้ใช้งาน (Role Simulator)</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          <p className="text-xs text-slate-500 mb-2">
            จำลองสิทธิการใช้งานและมุมมองตามบทบาทผู้ใช้จริงในหอผู้ป่วยวิกฤต (ตามข้อกำหนด Requirement Section 4-5)
          </p>

          <div className="space-y-2.5">
            {roleOptions.map((opt) => {
              const isSelected = currentRole === opt.role;
              return (
                <button
                  key={opt.role}
                  onClick={() => {
                    onSelectRole(opt.role, opt.name);
                    onClose();
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start space-x-3 ${
                    isSelected
                      ? 'border-cyan-500 bg-cyan-50/60 ring-2 ring-cyan-500/20 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`mt-0.5 p-2 rounded-lg border text-xs font-bold ${opt.badgeColor}`}>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-800">{opt.title}</span>
                      {isSelected && (
                        <span className="flex items-center text-[10px] font-bold text-cyan-700 bg-cyan-100 px-2 py-0.5 rounded-full">
                          <UserCheck className="w-3 h-3 mr-1" /> ใช้งานอยู่
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-600 mt-0.5">{opt.name}</p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium text-xs rounded-lg transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>

      </div>
    </div>
  );
};
