import React, { useState } from 'react';
import { Patient, IntakeOutputRecord, FluidBalanceSummary } from '../types';
import { Droplets, Plus, AlertCircle, Save, Calendar, Scale, CheckCircle2 } from 'lucide-react';

interface FluidBalanceTabProps {
  patient: Patient;
  records: IntakeOutputRecord[];
  summary?: FluidBalanceSummary;
  onAddRecord: (record: Partial<IntakeOutputRecord>) => Promise<void>;
  nurseName: string;
}

export const FluidBalanceTab: React.FC<FluidBalanceTabProps> = ({
  patient,
  records,
  summary,
  onAddRecord,
  nurseName
}) => {
  const [ioType, setIoType] = useState<'intake' | 'output'>('intake');
  const [category, setCategory] = useState<string>('IV Fluid');
  const [sourceName, setSourceName] = useState('0.9% Normal Saline');
  const [volumeMl, setVolumeMl] = useState('250');
  const [shift, setShift] = useState<'เช้า' | 'บ่าย' | 'ดึก'>('เช้า');
  const [saving, setSaving] = useState(false);

  // Calculate Shift & 24h Totals from actual records list
  const totalIntake = records.filter(r => r.type === 'intake').reduce((sum, r) => sum + r.volumeMl, 0);
  const totalOutput = records.filter(r => r.type === 'output').reduce((sum, r) => sum + r.volumeMl, 0);
  const netBalance = totalIntake - totalOutput;

  // Urine Output Calculation
  const totalUrine = records.filter(r => r.type === 'output' && r.category === 'Urine').reduce((sum, r) => sum + r.volumeMl, 0);
  // Estimate for 24h or current hours (assume 24h for calculation)
  const urineMlKgHr = patient.weightKg > 0 ? (totalUrine / (patient.weightKg * 24)).toFixed(2) : '0';
  const isOliguria = Number(urineMlKgHr) < 0.5;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onAddRecord({
        patientId: patient.id,
        type: ioType,
        category: category as any,
        sourceName,
        volumeMl: Number(volumeMl),
        shift,
        recordedBy: nurseName
      });
      setVolumeMl('');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top 24h Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-emerald-500">
          <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Total Intake (น้ำเข้า)</div>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">
            +{totalIntake} <span className="text-xs font-sans text-slate-400 font-normal">ml</span>
          </div>
          <div className="w-full bg-emerald-100 h-1 rounded-full mt-2">
            <div className="bg-emerald-500 h-1 rounded-full w-[65%]"></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-orange-500">
          <div className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">Total Output (น้ำออก)</div>
          <div className="text-2xl font-bold font-mono text-orange-600 mt-1">
            -{totalOutput} <span className="text-xs font-sans text-slate-400 font-normal">ml</span>
          </div>
          <div className="w-full bg-orange-100 h-1 rounded-full mt-2">
            <div className="bg-orange-500 h-1 rounded-full w-[45%]"></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-blue-500">
          <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Net Balance (ดุลน้ำ)</div>
          <div className="text-2xl font-bold font-mono text-blue-600 mt-1">
            {netBalance >= 0 ? `+${netBalance}` : netBalance} <span className="text-xs font-sans text-slate-400 font-normal">ml</span>
          </div>
          <div className="w-full bg-blue-100 h-1 rounded-full mt-2">
            <div className="bg-blue-500 h-1 rounded-full w-[35%]"></div>
          </div>
        </div>

        <div className={`p-4 rounded-xl border shadow-sm border-l-4 ${
          isOliguria ? 'bg-rose-50 border-rose-300 border-l-rose-600 animate-pulse' : 'bg-white border-slate-200 border-l-slate-700'
        }`}>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Urine Output Rate</span>
            <Scale className="w-4 h-4 text-slate-400" />
          </div>
          <div className={`text-2xl font-bold font-mono mt-1 ${isOliguria ? 'text-rose-800' : 'text-slate-900'}`}>
            {urineMlKgHr} <span className="text-xs font-sans text-slate-500 font-normal">ml/kg/hr</span>
          </div>
          {isOliguria && (
            <div className="text-[10px] font-bold text-rose-700 mt-1 flex items-center space-x-1">
              <AlertCircle className="w-3 h-3" />
              <span>Oliguria Alert (&lt; 0.5 ml/kg/hr)</span>
            </div>
          )}
        </div>

      </div>

      {/* Entry Form & List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Record Form */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Droplets className="w-5 h-5 text-cyan-600" />
            <h4 className="font-bold text-slate-800 text-sm">บันทึกปริมาณน้ำเข้า-ออก (I/O Entry)</h4>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ประเภท (Type)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setIoType('intake'); setCategory('IV Fluid'); }}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    ioType === 'intake' ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Intake (น้ำเข้า)
                </button>
                <button
                  type="button"
                  onClick={() => { setIoType('output'); setCategory('Urine'); }}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    ioType === 'output' ? 'bg-rose-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Output (น้ำออก)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">หมวดหมู่ (Category)</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-xs"
              >
                {ioType === 'intake' ? (
                  <>
                    <option value="IV Fluid">IV Fluid (สารน้ำทางหลอดเลือดดำ)</option>
                    <option value="Blood Product">Blood Product (ส่วนประกอบของเลือด)</option>
                    <option value="Enteral Feeding">Enteral Feeding (อาหารทางสาย)</option>
                    <option value="Oral Intake">Oral Intake (ดื่มน้ำ/อาหาร)</option>
                    <option value="IV Medication">IV Medication (ปริมาตรยา)</option>
                  </>
                ) : (
                  <>
                    <option value="Urine">Urine (ปัสสาวะ)</option>
                    <option value="Surgical Drain">Surgical Drain (สายระบาย)</option>
                    <option value="NG Tube">NG / OG Tube (สิ่งคัดหลั่งจากกระเพาะ)</option>
                    <option value="Emesis">Emesis (อาเจียน)</option>
                    <option value="Blood Loss">Blood Loss (สูญเสียเลือด)</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">รายละเอียด/ชื่อสาย (Source)</label>
              <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                placeholder="เช่น Foley Catheter, Jackson-Pratt Drain, Acetar"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ปริมาตร (ml)</label>
                <input
                  type="number"
                  value={volumeMl}
                  onChange={(e) => setVolumeMl(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-sm font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">เวร (Shift)</label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value as any)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs font-semibold"
                >
                  <option value="เช้า">เวรเช้า (08:00 - 16:00)</option>
                  <option value="บ่าย">เวรบ่าย (16:00 - 24:00)</option>
                  <option value="ดึก">เวรดึก (00:00 - 08:00)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center space-x-1.5 transition-colors mt-2"
            >
              <Save className="w-4 h-4 text-cyan-400" />
              <span>บันทึก I/O (Save Entry)</span>
            </button>
          </form>
        </div>

        {/* History Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
            <h4 className="font-bold text-sm">รายการบันทึก I/O ใน 24 ชั่วโมง</h4>
            <span className="text-xs text-slate-400 font-mono">{records.length} รายการ</span>
          </div>

          <div className="overflow-x-auto p-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b">
                  <th className="p-2.5">เวลา</th>
                  <th className="p-2.5">เวร</th>
                  <th className="p-2.5">ประเภท</th>
                  <th className="p-2.5">หมวดหมู่ / รายละเอียด</th>
                  <th className="p-2.5 text-right">ปริมาตร (ml)</th>
                  <th className="p-2.5">ผู้บันทึก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="p-2.5 text-slate-600">{r.recordedAt}</td>
                    <td className="p-2.5 font-sans font-semibold text-slate-700">{r.shift}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md ${
                        r.type === 'intake' ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {r.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-2.5 font-sans text-slate-800">
                      <span className="font-semibold">{r.category}:</span> {r.sourceName}
                    </td>
                    <td className={`p-2.5 text-right font-extrabold ${r.type === 'intake' ? 'text-teal-700' : 'text-rose-700'}`}>
                      {r.type === 'intake' ? `+${r.volumeMl}` : `-${r.volumeMl}`}
                    </td>
                    <td className="p-2.5 text-slate-500 font-sans text-[11px]">{r.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
