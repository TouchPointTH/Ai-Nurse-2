import React, { useState } from 'react';
import {
  Patient,
  VitalSigns,
  NeuroAssessment,
  RespiratoryAssessment,
  CardiovascularAssessment
} from '../types';
import {
  Activity,
  Plus,
  Brain,
  Wind,
  Heart,
  Save,
  Clock,
  AlertCircle,
  CheckCircle2,
  Filter
} from 'lucide-react';

interface FlowsheetTabProps {
  patient: Patient;
  vitalSignsList: VitalSigns[];
  neuroList: NeuroAssessment[];
  respiratoryList: RespiratoryAssessment[];
  cardiovascularList: CardiovascularAssessment[];
  onAddVitals: (vitals: Partial<VitalSigns>) => Promise<void>;
  onAddNeuro: (neuro: Partial<NeuroAssessment>) => Promise<void>;
  onAddRespiratory: (resp: Partial<RespiratoryAssessment>) => Promise<void>;
  nurseName: string;
}

export const FlowsheetTab: React.FC<FlowsheetTabProps> = ({
  patient,
  vitalSignsList,
  neuroList,
  respiratoryList,
  cardiovascularList,
  onAddVitals,
  onAddNeuro,
  onAddRespiratory,
  nurseName
}) => {
  const [activeFormSection, setActiveFormSection] = useState<'vitals' | 'neuro' | 'respiratory'>('vitals');

  // Form States
  const [hr, setHr] = useState('98');
  const [sbp, setSbp] = useState('110');
  const [dbp, setDbp] = useState('70');
  const [rr, setRr] = useState('18');
  const [spo2, setSpo2] = useState('98');
  const [temp, setTemp] = useState('37.2');
  const [pain, setPain] = useState('0');
  const [glucose, setGlucose] = useState('140');

  // Neuro Form States
  const [gcsE, setGcsE] = useState('1');
  const [gcsV, setGcsV] = useState('1');
  const [gcsM, setGcsM] = useState('4');
  const [pupilL, setPupilL] = useState('3');
  const [pupilR, setPupilR] = useState('3');
  const [pupilReactL, setPupilReactL] = useState<'Prompt' | 'Sluggish' | 'Fixed'>('Prompt');
  const [pupilReactR, setPupilReactR] = useState<'Prompt' | 'Sluggish' | 'Fixed'>('Prompt');
  const [rass, setRass] = useState('-2');
  const [camIcu, setCamIcu] = useState<'Positive' | 'Negative' | 'Unassessable'>('Unassessable');

  // Respiratory Form States
  const [oxyDevice, setOxyDevice] = useState<any>('Ventilator (ETT)');
  const [fio2, setFio2] = useState('50');
  const [ventMode, setVentMode] = useState<any>('A/C PC');
  const [peep, setPeep] = useState('8');
  const [tidalVolume, setTidalVolume] = useState('420');
  const [peakPressure, setPeakPressure] = useState('24');
  const [cuffPressure, setCuffPressure] = useState('26');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Calculate MAP on the fly
  const calculatedMap = sbp && dbp ? Math.round((Number(sbp) + 2 * Number(dbp)) / 3) : 0;
  const isMapCritical = calculatedMap > 0 && calculatedMap < 65;

  const handleSaveVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      await onAddVitals({
        patientId: patient.id,
        recordedBy: nurseName,
        hr: Number(hr),
        sbp: Number(sbp),
        dbp: Number(dbp),
        rr: Number(rr),
        spo2: Number(spo2),
        temperature: Number(temp),
        painScore: Number(pain),
        bloodGlucose: glucose ? Number(glucose) : undefined
      });
      setSuccessMsg('บันทึกสัญญาณชีพเรียบร้อยแล้ว');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNeuro = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      await onAddNeuro({
        patientId: patient.id,
        recordedBy: nurseName,
        gcsEye: Number(gcsE),
        gcsVerbal: Number(gcsV),
        gcsMotor: Number(gcsM),
        pupilSizeLeft: Number(pupilL),
        pupilReactionLeft: pupilReactL,
        pupilSizeRight: Number(pupilR),
        pupilReactionRight: pupilReactR,
        rassScore: Number(rass),
        deliriumCam: camIcu
      });
      setSuccessMsg('บันทึกการประเมินระบบประสาทเรียบร้อยแล้ว');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRespiratory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      await onAddRespiratory({
        patientId: patient.id,
        recordedBy: nurseName,
        oxygenDevice: oxyDevice,
        fio2: Number(fio2),
        ventMode,
        peep: Number(peep),
        tidalVolume: Number(tidalVolume),
        peakPressure: Number(peakPressure),
        cuffPressure: Number(cuffPressure)
      });
      setSuccessMsg('บันทึกการตั้งค่าระบบการหายใจเรียบร้อยแล้ว');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Action & Section Toggle */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-[#38BDF8]" />
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">บันทึกข้อมูลทางคลินิกประจำเวลา (Flowsheet Entry)</h3>
          </div>

          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveFormSection('vitals')}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
                activeFormSection === 'vitals'
                  ? 'bg-[#0F172A] text-[#38BDF8] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Vital Signs</span>
            </button>

            <button
              onClick={() => setActiveFormSection('neuro')}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
                activeFormSection === 'neuro'
                  ? 'bg-[#0F172A] text-[#38BDF8] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Neurological</span>
            </button>

            <button
              onClick={() => setActiveFormSection('respiratory')}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
                activeFormSection === 'respiratory'
                  ? 'bg-[#0F172A] text-[#38BDF8] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Ventilator & Resp</span>
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Vital Signs Form Section */}
        {activeFormSection === 'vitals' && (
          <form onSubmit={handleSaveVitals} className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">HR (bpm)</label>
                <input
                  type="number"
                  value={hr}
                  onChange={(e) => setHr(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm font-mono focus:ring-1 focus:ring-[#38BDF8] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">SBP (mmHg)</label>
                <input
                  type="number"
                  value={sbp}
                  onChange={(e) => setSbp(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm font-mono focus:ring-1 focus:ring-[#38BDF8] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">DBP (mmHg)</label>
                <input
                  type="number"
                  value={dbp}
                  onChange={(e) => setDbp(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm font-mono focus:ring-1 focus:ring-[#38BDF8] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  MAP (mmHg)
                </label>
                <div className={`px-2.5 py-1.5 rounded text-sm font-bold font-mono border ${
                  isMapCritical ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse' : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}>
                  {calculatedMap}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">RR (/min)</label>
                <input
                  type="number"
                  value={rr}
                  onChange={(e) => setRr(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm font-mono focus:ring-1 focus:ring-[#38BDF8] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">SpO2 (%)</label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm font-mono focus:ring-1 focus:ring-[#38BDF8] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Temp (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm font-mono focus:ring-1 focus:ring-[#38BDF8] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">DTX (mg/dL)</label>
                <input
                  type="number"
                  value={glucose}
                  onChange={(e) => setGlucose(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm font-mono focus:ring-1 focus:ring-[#38BDF8] focus:outline-none"
                  placeholder="ถ้ามี"
                />
              </div>
            </div>

            {isMapCritical && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs flex items-center space-x-2 font-medium">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>เตือน: ค่าน้ำหนักความดันโลหิตเฉลี่ย (MAP {calculatedMap} mmHg) ต่ำกว่า 65 mmHg ระบบจะสร้าง Critical Alert โดยอัตโนมัติ</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold rounded shadow-sm flex items-center space-x-1.5 transition-colors"
              >
                <Save className="w-4 h-4 text-[#38BDF8]" />
                <span>บันทึกสัญญาณชีพ (Save Vitals)</span>
              </button>
            </div>
          </form>
        )}

        {/* Neuro Form Section */}
        {activeFormSection === 'neuro' && (
          <form onSubmit={handleSaveNeuro} className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">GCS Eye (1-4)</label>
                <select value={gcsE} onChange={(e) => setGcsE(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs">
                  <option value="1">E1 - No Eye Opening</option>
                  <option value="2">E2 - To Pain</option>
                  <option value="3">E3 - To Voice</option>
                  <option value="4">E4 - Spontaneous</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">GCS Verbal (1-5)</label>
                <select value={gcsV} onChange={(e) => setGcsV(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs">
                  <option value="1">V1 - Intubated / None</option>
                  <option value="2">V2 - Incomprehensible</option>
                  <option value="3">V3 - Inappropriate words</option>
                  <option value="4">V4 - Confused</option>
                  <option value="5">V5 - Oriented</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">GCS Motor (1-6)</label>
                <select value={gcsM} onChange={(e) => setGcsM(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs">
                  <option value="1">M1 - No response</option>
                  <option value="2">M2 - Extension (Decerebrate)</option>
                  <option value="3">M3 - Abnormal flexion (Decorticate)</option>
                  <option value="4">M4 - Withdrawal to pain</option>
                  <option value="5">M5 - Localizes pain</option>
                  <option value="6">M6 - Obeys commands</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Pupil Left (mm / React)</label>
                <div className="flex space-x-1">
                  <input type="number" value={pupilL} onChange={(e) => setPupilL(e.target.value)} className="w-16 p-1.5 border rounded-lg text-xs" />
                  <select value={pupilReactL} onChange={(e) => setPupilReactL(e.target.value as any)} className="border rounded-lg text-xs p-1">
                    <option value="Prompt">Prompt</option>
                    <option value="Sluggish">Sluggish</option>
                    <option value="Fixed">Fixed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Pupil Right (mm / React)</label>
                <div className="flex space-x-1">
                  <input type="number" value={pupilR} onChange={(e) => setPupilR(e.target.value)} className="w-16 p-1.5 border rounded-lg text-xs" />
                  <select value={pupilReactR} onChange={(e) => setPupilReactR(e.target.value as any)} className="border rounded-lg text-xs p-1">
                    <option value="Prompt">Prompt</option>
                    <option value="Sluggish">Sluggish</option>
                    <option value="Fixed">Fixed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">RASS Score (-5 to +4)</label>
                <select value={rass} onChange={(e) => setRass(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs font-semibold">
                  <option value="-5">-5 Unarousable</option>
                  <option value="-4">-4 Deep Sedation</option>
                  <option value="-3">-3 Moderate Sedation</option>
                  <option value="-2">-2 Light Sedation</option>
                  <option value="-1">-1 Drowsy</option>
                  <option value="0">0 Alert and Calm</option>
                  <option value="1">+1 Restless</option>
                  <option value="2">+2 Agitated</option>
                  <option value="3">+3 Very Agitated</option>
                  <option value="4">+4 Combative</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors"
              >
                <Save className="w-4 h-4 text-cyan-400" />
                <span>บันทึกระบบประสาท (Save Neuro)</span>
              </button>
            </div>
          </form>
        )}

        {/* Respiratory Form Section */}
        {activeFormSection === 'respiratory' && (
          <form onSubmit={handleSaveRespiratory} className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Oxygen Device</label>
                <select value={oxyDevice} onChange={(e) => setOxyDevice(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs">
                  <option value="Room Air">Room Air</option>
                  <option value="Nasal Cannula">Nasal Cannula</option>
                  <option value="Mask with Reservoir">Mask with Reservoir</option>
                  <option value="High Flow Nasal Cannula">High Flow Nasal Cannula</option>
                  <option value="Ventilator (ETT)">Ventilator (ETT)</option>
                  <option value="Tracheostomy">Tracheostomy</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">FiO2 (%)</label>
                <input type="number" value={fio2} onChange={(e) => setFio2(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" required />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Vent Mode</label>
                <select value={ventMode} onChange={(e) => setVentMode(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs">
                  <option value="A/C VC">A/C VC</option>
                  <option value="A/C PC">A/C PC</option>
                  <option value="SIMV">SIMV</option>
                  <option value="PSV">PSV</option>
                  <option value="CPAP">CPAP</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">PEEP (cmH2O)</label>
                <input type="number" value={peep} onChange={(e) => setPeep(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tidal Volume (ml)</label>
                <input type="number" value={tidalVolume} onChange={(e) => setTidalVolume(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Peak Pressure (cmH2O)</label>
                <input type="number" value={peakPressure} onChange={(e) => setPeakPressure(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-mono" />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors"
              >
                <Save className="w-4 h-4 text-cyan-400" />
                <span>บันทึกระบบการหายใจ (Save Resp)</span>
              </button>
            </div>
          </form>
        )}

      </div>

      {/* Clinical Flowsheet Historical Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h4 className="font-bold text-base">ตารางบันทึกสัญญาณชีพรายเวลา (ICU Vital Signs Flowsheet)</h4>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            แสดง {vitalSignsList.length} รายการล่าสุด
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <th className="p-3 border-r border-slate-200 min-w-[130px]">เวลาบันทึก</th>
                <th className="p-3 border-r border-slate-200 text-center">HR (bpm)</th>
                <th className="p-3 border-r border-slate-200 text-center">BP (mmHg)</th>
                <th className="p-3 border-r border-slate-200 text-center bg-cyan-50 text-cyan-900">MAP (mmHg)</th>
                <th className="p-3 border-r border-slate-200 text-center">RR (/min)</th>
                <th className="p-3 border-r border-slate-200 text-center">SpO2 (%)</th>
                <th className="p-3 border-r border-slate-200 text-center">Temp (°C)</th>
                <th className="p-3 border-r border-slate-200 text-center">Pain</th>
                <th className="p-3 border-r border-slate-200 text-center">DTX</th>
                <th className="p-3">ผู้บันทึก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono">
              {vitalSignsList.length > 0 ? (
                vitalSignsList.map((vs) => {
                  const isMapLow = vs.map < 65;
                  const isHrAbnormal = vs.hr > 100 || vs.hr < 60;
                  const isSpo2Low = vs.spo2 < 95;
                  const isFever = vs.temperature >= 38.0;

                  return (
                    <tr key={vs.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 border-r border-slate-200 font-semibold text-slate-800">
                        {vs.recordedAt}
                      </td>
                      <td className={`p-3 border-r border-slate-200 text-center font-bold ${isHrAbnormal ? 'text-rose-600 bg-rose-50' : 'text-slate-800'}`}>
                        {vs.hr}
                      </td>
                      <td className="p-3 border-r border-slate-200 text-center font-semibold text-slate-800">
                        {vs.sbp}/{vs.dbp}
                      </td>
                      <td className={`p-3 border-r border-slate-200 text-center font-extrabold ${isMapLow ? 'text-rose-700 bg-rose-100 animate-pulse' : 'text-cyan-800 bg-cyan-50/50'}`}>
                        {vs.map}
                      </td>
                      <td className="p-3 border-r border-slate-200 text-center font-semibold text-slate-800">
                        {vs.rr}
                      </td>
                      <td className={`p-3 border-r border-slate-200 text-center font-bold ${isSpo2Low ? 'text-amber-600 bg-amber-50' : 'text-slate-800'}`}>
                        {vs.spo2}%
                      </td>
                      <td className={`p-3 border-r border-slate-200 text-center font-bold ${isFever ? 'text-rose-600 bg-rose-50' : 'text-slate-800'}`}>
                        {vs.temperature}
                      </td>
                      <td className="p-3 border-r border-slate-200 text-center text-slate-700">
                        {vs.painScore}
                      </td>
                      <td className="p-3 border-r border-slate-200 text-center text-slate-700">
                        {vs.bloodGlucose || '-'}
                      </td>
                      <td className="p-3 text-slate-600 text-[11px] font-sans font-medium">
                        {vs.recordedBy}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400 italic font-sans">
                    ยังไม่มีข้อมูลบันทึกสัญญาณชีพในระบบ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
