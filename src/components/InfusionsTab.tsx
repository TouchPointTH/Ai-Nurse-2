import React, { useState } from 'react';
import { Patient, InfusionRecord } from '../types';
import { Syringe, Plus, ShieldAlert, ArrowUpDown, Clock, CheckCircle2, AlertTriangle, UserCheck } from 'lucide-react';

interface InfusionsTabProps {
  patient: Patient;
  infusionsList: InfusionRecord[];
  onAddInfusion: (infusion: Partial<InfusionRecord>) => Promise<void>;
  onTitrateInfusion: (titrationData: any) => Promise<void>;
  nurseName: string;
}

export const InfusionsTab: React.FC<InfusionsTabProps> = ({
  patient,
  infusionsList,
  onAddInfusion,
  onTitrateInfusion,
  nurseName
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedTitrateInf, setSelectedTitrateInf] = useState<InfusionRecord | null>(null);

  // New Infusion Form
  const [medName, setMedName] = useState('Norepinephrine (Levophed)');
  const [dose, setDose] = useState('0.10');
  const [unit, setUnit] = useState('mcg/kg/min');
  const [rateMlHr, setRateMlHr] = useState('4.8');
  const [concentration, setConcentration] = useState('8 mg in 250 ml D5W (32 mcg/ml)');
  const [route, setRoute] = useState('Central Line (Lumen 1)');
  const [isHighAlert, setIsHighAlert] = useState(true);
  const [doubleCheckedBy, setDoubleCheckedBy] = useState('พว.สุพรรษา มีสุข');

  // Titration Form
  const [newRate, setNewRate] = useState('');
  const [titrateReason, setTitrateReason] = useState('ปรับขนาดยาเพื่อให้ MAP ได้ตามเป้าหมาย >= 65 mmHg');
  const [mapBefore, setMapBefore] = useState('62');
  const [mapAfter, setMapAfter] = useState('68');

  const [submitting, setSubmitting] = useState(false);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onAddInfusion({
        patientId: patient.id,
        medicationName: medName,
        dose: Number(dose),
        unit,
        rateMlHr: Number(rateMlHr),
        concentration,
        route,
        isHighAlert,
        doubleCheckedBy: isHighAlert ? doubleCheckedBy : undefined,
        nurseName
      });
      setIsAddModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTitrateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTitrateInf) return;
    setSubmitting(true);
    try {
      await onTitrateInfusion({
        infusionId: selectedTitrateInf.id,
        newRate: Number(newRate),
        unit: selectedTitrateInf.unit,
        mapBefore: Number(mapBefore),
        mapAfter: Number(mapAfter),
        reason: titrateReason,
        nurseName
      });
      setSelectedTitrateInf(null);
      setNewRate('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Syringe className="w-5 h-5 text-amber-600" />
          <div>
            <h3 className="font-bold text-slate-800 text-base">ระบบจัดการยาหยดทางหลอดเลือดดำต่อเนื่อง (Continuous Infusion & Titration)</h3>
            <p className="text-xs text-slate-500">บันทึกการบริหารยาความเสี่ยงสูง (High Alert Drugs), Titration log และ Double Check</p>
          </div>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
        >
          <Plus className="w-4 h-4 text-cyan-400" />
          <span>เริ่มยาใหม่ (Add Infusion)</span>
        </button>
      </div>

      {/* Active Infusions Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {infusionsList.map((inf) => (
          <div key={inf.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
            
            <div className="p-4 bg-white border-b border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-900 text-base">{inf.medicationName}</span>
                  {inf.isHighAlert && (
                    <span className="px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-extrabold rounded flex items-center space-x-1">
                      <ShieldAlert className="w-3 h-3" />
                      <span>HIGH ALERT</span>
                    </span>
                  )}
                </div>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                  inf.status === 'Running' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                }`}>
                  {inf.status}
                </span>
              </div>

              {/* Progress visual bar */}
              <div className="my-2 space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Infusion Progress / Speed</span>
                  <span className="font-mono font-bold text-blue-600">{inf.rateMlHr} ml/hr</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full">
                  <div className="bg-blue-500 h-1.5 rounded-full w-[35%]"></div>
                </div>
              </div>

              <div className="text-xs text-slate-600 font-mono space-y-0.5 mt-2">
                <div><span className="font-bold text-slate-700">ความเข้มข้น:</span> {inf.concentration}</div>
                <div><span className="font-bold text-slate-700">ตำแหน่งสาย:</span> {inf.route}</div>
                <div><span className="font-bold text-slate-700">เริ่มเมื่อ:</span> {inf.startTime}</div>
                {inf.doubleCheckedBy && (
                  <div className="text-emerald-700 font-sans font-semibold flex items-center space-x-1 mt-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Double checked by: {inf.doubleCheckedBy}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Current Dose & Rate Display */}
            <div className="p-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current Rate & Dose</div>
                <div className="text-2xl font-bold text-[#38BDF8] font-mono mt-0.5">
                  {inf.rateMlHr} <span className="text-xs text-slate-300 font-normal">ml/hr</span>
                </div>
                <div className="text-xs text-amber-300 font-bold font-mono">
                  ({inf.dose} {inf.unit})
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedTitrateInf(inf);
                  setNewRate(String(inf.rateMlHr));
                }}
                className="px-3 py-2 bg-[#38BDF8] hover:bg-sky-400 text-[#0F172A] text-xs font-bold rounded shadow-sm flex items-center space-x-1 transition-colors"
              >
                <ArrowUpDown className="w-4 h-4" />
                <span>Titrate / ปรับยา</span>
              </button>
            </div>

            {/* Titration History */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-xs space-y-2">
              <div className="font-bold text-slate-700 flex items-center justify-between text-[11px]">
                <span className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>ประวัติการปรับขนาดยา (Titration Logs)</span>
                </span>
                <span className="text-slate-400 font-mono">{inf.titrationLogs.length} ครั้ง</span>
              </div>

              {inf.titrationLogs.length > 0 ? (
                <div className="space-y-1.5 max-h-32 overflow-y-auto font-mono text-[11px]">
                  {inf.titrationLogs.map((log) => (
                    <div key={log.id} className="p-2 bg-white rounded-lg border border-slate-200">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>{log.timestamp}</span>
                        <span className="text-cyan-700">{log.oldRate} → {log.newRate} {log.unit}</span>
                      </div>
                      <div className="text-slate-600 font-sans text-[11px] mt-0.5">{log.reason}</div>
                      <div className="text-slate-400 text-[10px] font-sans mt-0.5">โดย: {log.nurseName}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-slate-400 italic text-[11px]">ยังไม่มีประวัติการปรับยา</div>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* Modal: Add New Infusion */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center space-x-2">
                <Syringe className="w-5 h-5 text-amber-400" />
                <span>เพิ่มรายการยาหยดทางหลอดเลือดดำ (New Infusion)</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อยา (Medication Name)</label>
                <input type="text" value={medName} onChange={(e) => setMedName(e.target.value)} className="w-full p-2 border rounded-lg text-xs" required />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ขนาดยา (Dose)</label>
                  <input type="number" step="0.01" value={dose} onChange={(e) => setDose(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">หน่วย (Unit)</label>
                  <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">อัตราหยด (ml/hr)</label>
                  <input type="number" step="0.1" value={rateMlHr} onChange={(e) => setRateMlHr(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ตำแหน่งสาย (Route)</label>
                  <input type="text" value={route} onChange={(e) => setRoute(e.target.value)} className="w-full p-2 border rounded-lg text-xs" required />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ความเข้มข้น (Concentration)</label>
                <input type="text" value={concentration} onChange={(e) => setConcentration(e.target.value)} className="w-full p-2 border rounded-lg text-xs" required />
              </div>

              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
                <label className="flex items-center space-x-2 text-xs font-bold text-rose-900 cursor-pointer">
                  <input type="checkbox" checked={isHighAlert} onChange={(e) => setIsHighAlert(e.target.checked)} className="rounded text-rose-600" />
                  <span>เป็นยาความเสี่ยงสูง (High Alert Drug) ต้องทำ Double Check</span>
                </label>

                {isHighAlert && (
                  <div>
                    <label className="block text-[11px] font-semibold text-rose-800 mb-1">ชื่อพยาบาลผู้ร่วมทำ Double Check (Double Check Nurse Name)</label>
                    <input type="text" value={doubleCheckedBy} onChange={(e) => setDoubleCheckedBy(e.target.value)} className="w-full p-2 border border-rose-300 rounded-lg text-xs" required />
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-medium rounded-lg">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg shadow-sm">เริ่มยา</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Titrate Infusion */}
      {selectedTitrateInf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center space-x-2">
                <ArrowUpDown className="w-5 h-5 text-amber-400" />
                <span>ปรับขนาดยา (Titrate Infusion)</span>
              </h3>
              <button onClick={() => setSelectedTitrateInf(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleTitrateSubmit} className="p-6 space-y-3">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="font-bold text-amber-900 text-sm">{selectedTitrateInf.medicationName}</div>
                <div className="text-xs text-amber-800 font-mono mt-0.5">อัตราเดิม: {selectedTitrateInf.rateMlHr} ml/hr</div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">อัตราใหม่ (New Rate ml/hr)</label>
                <input type="number" step="0.1" value={newRate} onChange={(e) => setNewRate(e.target.value)} className="w-full p-2 border rounded-lg text-sm font-mono font-bold" required />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">MAP ก่อนปรับ (mmHg)</label>
                  <input type="number" value={mapBefore} onChange={(e) => setMapBefore(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">MAP เป้าหมาย (mmHg)</label>
                  <input type="number" value={mapAfter} onChange={(e) => setMapAfter(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">เหตุผลในการปรับยา (Titration Reason / Clinical Target)</label>
                <textarea rows={2} value={titrateReason} onChange={(e) => setTitrateReason(e.target.value)} className="w-full p-2 border rounded-lg text-xs" required />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setSelectedTitrateInf(null)} className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-medium rounded-lg">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 bg-amber-500 text-slate-900 text-xs font-bold rounded-lg shadow-sm">บันทึกการปรับยา</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
