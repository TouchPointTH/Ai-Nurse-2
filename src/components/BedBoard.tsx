import React, { useState } from 'react';
import {
  Patient,
  VitalSigns,
  InfusionRecord,
  RespiratoryAssessment,
  CriticalAlert
} from '../types';
import {
  Activity,
  AlertTriangle,
  Heart,
  Wind,
  Syringe,
  ChevronRight,
  Filter,
  UserCheck,
  ShieldAlert,
  Thermometer,
  Droplets,
  PlusCircle
} from 'lucide-react';

interface BedBoardProps {
  patients: Patient[];
  vitalSignsMap?: Record<string, VitalSigns | undefined>;
  infusionsMap?: Record<string, InfusionRecord[]>;
  respiratoryMap?: Record<string, RespiratoryAssessment | undefined>;
  alertsMap?: Record<string, CriticalAlert[]>;
  onSelectPatient: (patient: Patient) => void;
  onOpenAdmitModal?: () => void;
}

export const BedBoard: React.FC<BedBoardProps> = ({
  patients = [],
  vitalSignsMap = {},
  infusionsMap = {},
  respiratoryMap = {},
  alertsMap = {},
  onSelectPatient,
  onOpenAdmitModal
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'critical' | 'vent' | 'vasoactive' | 'alerts'>('all');

  const safePatients = patients || [];
  const safeVitalsMap = vitalSignsMap || {};
  const safeInfusionsMap = infusionsMap || {};
  const safeRespMap = respiratoryMap || {};
  const safeAlertsMap = alertsMap || {};

  // Filter patients based on selected filter mode
  const filteredPatients = safePatients.filter((p) => {
    if (filterMode === 'critical') return p.severity === 'Critically Ill';
    if (filterMode === 'vent') {
      const resp = safeRespMap[p.id];
      return resp && resp.oxygenDevice && resp.oxygenDevice.includes('Ventilator');
    }
    if (filterMode === 'vasoactive') {
      const infs = safeInfusionsMap[p.id] || [];
      return infs.some((i) => i.medicationName && (i.medicationName.toLowerCase().includes('norepinephrine') || i.medicationName.toLowerCase().includes('dopamine') || i.medicationName.toLowerCase().includes('dobutamine')));
    }
    if (filterMode === 'alerts') {
      const alerts = safeAlertsMap[p.id] || [];
      return alerts.some((a) => a.status === 'active');
    }
    return true;
  });

  // Calculate Bed Counts
  const totalBeds = 10;
  const occupiedBeds = safePatients.length;
  const criticalCount = safePatients.filter((p) => p.severity === 'Critically Ill').length;
  const ventCount = Object.values(safeRespMap).filter((r: any) => r?.oxygenDevice?.includes('Ventilator')).length;
  const alertsCount = Object.values(safeAlertsMap).flat().filter((a: any) => a?.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Top ICU Summary Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">เตียงทั้งหมด</div>
            <div className="text-2xl font-bold font-mono text-slate-800 mt-1">{occupiedBeds} / {totalBeds} <span className="text-xs font-sans text-slate-400 font-normal">เตียง</span></div>
          </div>
          <div className="w-9 h-9 rounded bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-xs">
            ICU
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-rose-500 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">ผู้ป่วยวิกฤตมาก</div>
            <div className="text-2xl font-bold font-mono text-rose-700 mt-1">{criticalCount} <span className="text-xs font-sans text-rose-500 font-normal">ราย</span></div>
          </div>
          <div className="w-9 h-9 rounded bg-rose-50 flex items-center justify-center text-rose-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-teal-500 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">ใส่เครื่องช่วยหายใจ</div>
            <div className="text-2xl font-bold font-mono text-teal-700 mt-1">{ventCount} <span className="text-xs font-sans text-teal-500 font-normal">เครื่อง</span></div>
          </div>
          <div className="w-9 h-9 rounded bg-teal-50 flex items-center justify-center text-teal-600">
            <Wind className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-amber-500 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">มี Alert วิกฤต</div>
            <div className="text-2xl font-bold font-mono text-amber-700 mt-1">{alertsCount} <span className="text-xs font-sans text-amber-500 font-normal">รายการ</span></div>
          </div>
          <div className="w-9 h-9 rounded bg-amber-50 flex items-center justify-center text-amber-600">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 bg-[#0F172A] text-white p-4 rounded-xl shadow-sm border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-[#38BDF8] uppercase tracking-wider">เตียงว่าง</div>
            <div className="text-2xl font-bold font-mono text-white mt-1">{totalBeds - occupiedBeds} <span className="text-xs font-sans text-slate-400 font-normal">เตียง</span></div>
          </div>
          <button
            onClick={onOpenAdmitModal}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded shadow-sm flex items-center space-x-1 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>รับผู้ป่วย</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-1">
          <Filter className="w-4 h-4 text-slate-400 ml-2 mr-1" />
          <span className="text-xs text-slate-500 font-medium mr-2">กรองเตียง:</span>

          {[
            { key: 'all', label: 'ทั้งหมด' },
            { key: 'critical', label: 'วิกฤตมาก' },
            { key: 'vent', label: 'Ventilator' },
            { key: 'vasoactive', label: 'Vasopressor' },
            { key: 'alerts', label: 'มี Alert' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterMode(tab.key as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterMode === tab.key
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 px-2 font-mono">
          แสดง {filteredPatients.length} เตียง
        </span>
      </div>

      {/* Bed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPatients.map((patient) => {
          const vs = safeVitalsMap[patient.id];
          const infs = safeInfusionsMap[patient.id] || [];
          const runningInfs = infs.filter((i) => i.status === 'Running');
          const resp = safeRespMap[patient.id];
          const alerts = (safeAlertsMap[patient.id] || []).filter((a) => a.status === 'active');

          const isCritical = patient.severity === 'Critically Ill';
          const isMapLow = vs && vs.map < 65;

          return (
            <div
              key={patient.id}
              onClick={() => onSelectPatient(patient)}
              className={`group bg-white rounded-2xl border transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer overflow-hidden flex flex-col justify-between ${
                alerts.length > 0
                  ? 'border-rose-400 ring-2 ring-rose-500/20 shadow-rose-100'
                  : isCritical
                  ? 'border-amber-300 shadow-sm'
                  : 'border-slate-200 shadow-sm'
              }`}
            >
              {/* Card Header */}
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 group-hover:bg-cyan-50/30 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg font-mono tracking-wide">
                      {patient.bedNumber}
                    </span>
                    {patient.severity === 'Critically Ill' && (
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-bold rounded-md">
                        Critically Ill
                      </span>
                    )}
                    {patient.severity === 'Unstable' && (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold rounded-md">
                        Unstable
                      </span>
                    )}
                    {patient.severity === 'Stable' && (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold rounded-md">
                        Stable
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {patient.isolation !== 'None' && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-semibold rounded-md">
                        {patient.isolation}
                      </span>
                    )}
                    {patient.codeStatus !== 'Full Code' && (
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-800 text-[10px] font-bold rounded-md">
                        {patient.codeStatus}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-base group-hover:text-cyan-700 transition-colors">
                      {patient.name}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      HN: {patient.hn} | AN: {patient.an} | {patient.age} ปี ({patient.gender})
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-cyan-600 group-hover:translate-x-1 transition-all" />
                </div>

                <div className="mt-2 text-xs text-slate-600 bg-slate-100/80 p-2 rounded-lg line-clamp-1">
                  <span className="font-semibold text-slate-700">Dx:</span> {patient.admittingDiagnosis}
                </div>
              </div>

              {/* Vital Signs Live Bar */}
              <div className="p-4 bg-slate-900 text-white space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-1.5">
                  <span className="flex items-center space-x-1 font-mono text-[11px]">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    <span>สัญญาณชีพล่าสุด ({vs ? vs.recordedAt.substring(11) : '-'})</span>
                  </span>
                  <span className="text-[10px] text-slate-500">พยาบาล: {vs?.recordedBy.split(' ')[0] || '-'}</span>
                </div>

                {vs ? (
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="bg-slate-800/80 p-2 rounded-lg border border-slate-700/60">
                      <div className="text-[10px] text-slate-400">HR</div>
                      <div className={`text-base font-extrabold font-mono ${vs.hr > 100 || vs.hr < 60 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {vs.hr}
                      </div>
                      <div className="text-[9px] text-slate-500">bpm</div>
                    </div>

                    <div className={`p-2 rounded-lg border ${isMapLow ? 'bg-rose-950/80 border-rose-600 animate-pulse' : 'bg-slate-800/80 border-slate-700/60'}`}>
                      <div className="text-[10px] text-slate-400">BP (MAP)</div>
                      <div className={`text-sm font-extrabold font-mono ${isMapLow ? 'text-rose-300' : 'text-white'}`}>
                        {vs.sbp}/{vs.dbp}
                      </div>
                      <div className={`text-[10px] font-bold ${isMapLow ? 'text-rose-400' : 'text-cyan-400'}`}>
                        ({vs.map})
                      </div>
                    </div>

                    <div className="bg-slate-800/80 p-2 rounded-lg border border-slate-700/60">
                      <div className="text-[10px] text-slate-400">SpO2</div>
                      <div className={`text-base font-extrabold font-mono ${vs.spo2 < 95 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {vs.spo2}%
                      </div>
                      <div className="text-[9px] text-slate-500">O2</div>
                    </div>

                    <div className="bg-slate-800/80 p-2 rounded-lg border border-slate-700/60">
                      <div className="text-[10px] text-slate-400">Temp</div>
                      <div className={`text-base font-extrabold font-mono ${vs.temperature >= 38.0 ? 'text-rose-400' : 'text-slate-200'}`}>
                        {vs.temperature}
                      </div>
                      <div className="text-[9px] text-slate-500">°C</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-2 text-xs text-slate-500 italic">
                    ยังไม่มีการบันทึก Vital signs ในเวรนี้
                  </div>
                )}
              </div>

              {/* Infusions & Ventilator Badges */}
              <div className="p-4 bg-white space-y-2.5 text-xs text-slate-700">
                {/* Active Infusions */}
                {runningInfs.length > 0 && (
                  <div className="flex items-start space-x-2 bg-amber-50/80 border border-amber-200/80 p-2 rounded-lg">
                    <Syringe className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <div className="font-bold text-amber-900 text-[11px] mb-0.5">Continuous Infusions:</div>
                      <div className="space-y-0.5">
                        {runningInfs.map((inf) => (
                          <div key={inf.id} className="flex items-center justify-between font-mono text-[11px]">
                            <span className="font-semibold text-slate-800">{inf.medicationName}</span>
                            <span className="text-amber-800 font-bold">{inf.rateMlHr} ml/hr ({inf.dose} {inf.unit})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Respiratory & Ventilator */}
                {resp && (
                  <div className="flex items-center justify-between bg-teal-50/80 border border-teal-200/80 p-2 rounded-lg">
                    <div className="flex items-center space-x-1.5">
                      <Wind className="w-4 h-4 text-teal-600" />
                      <span className="font-bold text-teal-900 text-[11px]">{resp.oxygenDevice}</span>
                    </div>
                    <div className="font-mono text-[11px] text-teal-800 font-semibold">
                      {resp.ventMode ? `${resp.ventMode} | FiO2 ${resp.fio2}% | PEEP ${resp.peep || 0}` : `FiO2 ${resp.fio2}%`}
                    </div>
                  </div>
                )}

                {/* Active Alerts warning banner */}
                {alerts.length > 0 && (
                  <div className="bg-rose-50 border border-rose-300 p-2 rounded-lg flex items-center space-x-2 text-rose-800 font-medium">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 animate-bounce" />
                    <span className="text-[11px] line-clamp-1">
                      Alert: {alerts.map((a) => a.alertType).join(', ')} ({alerts[0].triggerValue})
                    </span>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="text-[11px]">แพทย์: {patient.attendingPhysician.split(' ')[0]}</span>
                <span className="text-cyan-700 font-bold group-hover:underline flex items-center">
                  ดู Flowsheet & บันทึก <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </span>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
