import React, { useState } from 'react';
import { Patient, NursingAssessment } from '../types';
import { ClipboardList, Plus, Save, AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface AssessmentTabProps {
  patient: Patient;
  assessmentsList: NursingAssessment[];
  onAddAssessment: (assessment: Partial<NursingAssessment>) => Promise<void>;
  nurseName: string;
}

export const AssessmentTab: React.FC<AssessmentTabProps> = ({
  patient,
  assessmentsList,
  onAddAssessment,
  nurseName
}) => {
  const [shift, setShift] = useState<'เช้า' | 'บ่าย' | 'ดึก'>('เช้า');
  const [airway, setAirway] = useState('On ETT No. 7.5 mark 21 cm at teeth, patent, suctioning required q 2h');
  const [breathing, setBreathing] = useState('Ventilator A/C PC, FiO2 50%, PEEP 8, SpO2 96%');
  const [circulation, setCirculation] = useState('On Norepinephrine 0.12 mcg/kg/min, MAP 68 mmHg');
  const [disability, setDisability] = useState('Sedated with Fentanyl, GCS E1VTM4 (RASS -3)');
  const [exposure, setExposure] = useState('Body temp 37.5 C, Cooling blanket applied, Skin intact');
  const [bradenScore, setBradenScore] = useState('11');
  const [fallRiskScore, setFallRiskScore] = useState('75');
  const [sepsisScreening, setSepsisScreening] = useState<any>('Septic Shock Alert');
  const [nursingDiagnosis, setNursingDiagnosis] = useState('Impaired Gas Exchange r/t alveolar capillary membrane changes');
  const [intervention, setIntervention] = useState('Maintain MAP >= 65 mmHg with Levophed titration, Monitor ABG & ventilator settings');
  const [evaluation, setEvaluation] = useState('MAP 68 mmHg stable, SpO2 96-98%, No new skin breakdown');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      await onAddAssessment({
        patientId: patient.id,
        shift,
        assessedBy: nurseName,
        airway,
        breathing,
        circulation,
        disability,
        exposure,
        bradenScore: Number(bradenScore),
        fallRiskScore: Number(fallRiskScore),
        sepsisScreening,
        nursingDiagnosis: [nursingDiagnosis],
        intervention,
        evaluation
      });
      setSuccessMsg('บันทึกการประเมินทางการพยาบาลเรียบร้อยแล้ว');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Assessment Entry Form */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <ClipboardList className="w-5 h-5 text-[#38BDF8]" />
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">แบบประเมินทางการพยาบาลรายเวร (Systemic Nursing Assessment & Risk Screening)</h3>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-600">เวร:</span>
            <select value={shift} onChange={(e) => setShift(e.target.value as any)} className="p-1.5 border border-slate-200 rounded text-xs font-bold">
              <option value="เช้า">เวรเช้า (08:00 - 16:00)</option>
              <option value="บ่าย">เวรบ่าย (16:00 - 24:00)</option>
              <option value="ดึก">เวรดึก (00:00 - 08:00)</option>
            </select>
          </div>
        </div>

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* ABCDE Systemic Assessment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">A - Airway (ทางเดินหายใจ)</label>
              <textarea rows={2} value={airway} onChange={(e) => setAirway(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-[#38BDF8] focus:outline-none" required />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">B - Breathing (การหายใจ)</label>
              <textarea rows={2} value={breathing} onChange={(e) => setBreathing(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-[#38BDF8] focus:outline-none" required />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">C - Circulation (ระบบไหลเวียนโลหิต)</label>
              <textarea rows={2} value={circulation} onChange={(e) => setCirculation(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-[#38BDF8] focus:outline-none" required />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">D - Disability (ระบบประสาทและความรู้สึกตัว)</label>
              <textarea rows={2} value={disability} onChange={(e) => setDisability(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-[#38BDF8] focus:outline-none" required />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">E - Exposure (ผื่น/แผล/อุณหภูมิร่างกาย)</label>
            <input type="text" value={exposure} onChange={(e) => setExposure(e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-[#38BDF8] focus:outline-none" required />
          </div>

          {/* Risk Scales */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Braden Scale (เสี่ยงเกิดแผลกดทับ)</label>
              <input type="number" min="6" max="23" value={bradenScore} onChange={(e) => setBradenScore(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono font-bold" required />
              <span className="text-[10px] text-slate-500">คะแนน ≤ 12 = ความเสี่ยงสูงมาก</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fall Risk Score (เสี่ยงพลัดตกหกล้ม)</label>
              <input type="number" value={fallRiskScore} onChange={(e) => setFallRiskScore(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono font-bold" required />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Sepsis Screening</label>
              <select value={sepsisScreening} onChange={(e) => setSepsisScreening(e.target.value as any)} className="w-full p-2 border rounded-lg text-xs font-bold">
                <option value="Negative">Negative</option>
                <option value="Possible Sepsis">Possible Sepsis</option>
                <option value="Septic Shock Alert">Septic Shock Alert</option>
              </select>
            </div>
          </div>

          {/* Nursing Diagnosis & Evaluation */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ข้อวินิจฉัยทางการพยาบาล (Nursing Diagnosis)</label>
              <input type="text" value={nursingDiagnosis} onChange={(e) => setNursingDiagnosis(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">การปฏิบัติการพยาบาล (Nursing Intervention)</label>
                <textarea rows={2} value={intervention} onChange={(e) => setIntervention(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs" required />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">การประเมินผล (Evaluation)</label>
                <textarea rows={2} value={evaluation} onChange={(e) => setEvaluation(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs" required />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm flex items-center space-x-2 transition-colors"
            >
              <Save className="w-4 h-4 text-cyan-400" />
              <span>บันทึกแบบประเมินทางการพยาบาล</span>
            </button>
          </div>
        </form>
      </div>

      {/* Historical Assessment Log List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <h4 className="font-bold text-sm">ประวัติการประเมินการพยาบาลที่ผ่านมา</h4>
          <span className="text-xs text-slate-400 font-mono">{assessmentsList.length} รายการ</span>
        </div>

        <div className="divide-y divide-slate-200">
          {assessmentsList.map((a) => (
            <div key={a.id} className="p-4 hover:bg-slate-50 transition-colors space-y-2 text-xs">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span className="text-cyan-800 font-mono">
                  {a.assessedAt} (เวร{a.shift})
                </span>
                <span className="text-slate-500 font-normal">พยาบาล: {a.assessedBy}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div><strong className="text-slate-900">Airway:</strong> {a.airway}</div>
                <div><strong className="text-slate-900">Breathing:</strong> {a.breathing}</div>
                <div><strong className="text-slate-900">Circulation:</strong> {a.circulation}</div>
                <div><strong className="text-slate-900">Disability:</strong> {a.disability}</div>
              </div>

              <div className="flex items-center space-x-3 text-slate-600 font-semibold">
                <span>Braden Score: <strong className="text-slate-900">{a.bradenScore}</strong></span>
                <span>Fall Risk: <strong className="text-slate-900">{a.fallRiskScore}</strong></span>
                <span>Sepsis: <strong className="text-rose-700">{a.sepsisScreening}</strong></span>
              </div>

              <div className="text-slate-700">
                <span className="font-bold text-slate-900">Nursing Dx:</span> {a.nursingDiagnosis.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
