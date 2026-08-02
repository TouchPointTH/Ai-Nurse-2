import React, { useState } from 'react';
import { Patient, SBARHandoff } from '../types';
import { FileText, Sparkles, CheckCircle2, UserCheck, Plus, Clock, Send, ShieldAlert } from 'lucide-react';

interface SBARHandoffTabProps {
  patient: Patient;
  handoffsList: SBARHandoff[];
  onCreateHandoff: (handoff: Partial<SBARHandoff>) => Promise<void>;
  onSignHandoff: (sbarId: string, receiverNurse: string) => Promise<void>;
  nurseName: string;
}

export const SBARHandoffTab: React.FC<SBARHandoffTabProps> = ({
  patient,
  handoffsList,
  onCreateHandoff,
  onSignHandoff,
  nurseName
}) => {
  const [shift, setShift] = useState<'เช้า' | 'บ่าย' | 'ดึก'>('เช้า');
  const [situation, setSituation] = useState('');
  const [background, setBackground] = useState('');
  const [assessment, setAssessment] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [watchList, setWatchList] = useState('');

  const [generatingAi, setGeneratingAi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [receiverName, setReceiverName] = useState('พว.สุพรรษา มีสุข');

  // Trigger Gemini AI SBAR Summary Generator
  const handleGenerateAiSbar = async () => {
    setGeneratingAi(true);
    try {
      const res = await fetch('/api/ai/sbar-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: patient.id })
      });
      const data = await res.json();
      if (data.status === 'success' && data.data) {
        setSituation(data.data.situation || '');
        setBackground(data.data.background || '');
        setAssessment(data.data.assessment || '');
        setRecommendation(data.data.recommendation || '');
        setWatchList(data.data.watchList || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSaveHandoff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    try {
      await onCreateHandoff({
        patientId: patient.id,
        shift,
        senderNurse: nurseName,
        situation,
        background,
        assessment,
        recommendation,
        watchList,
        pendingTasks: [
          { id: 't-1', text: 'ติดตามผล ABG และ Electrolytes', completed: false },
          { id: 't-2', text: 'ทำ Oral care ด้วย Chlorhexidine 0.12%', completed: true }
        ]
      });
      setSuccessMsg('บันทึกการส่งเวร SBAR เรียบร้อยแล้ว');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSign = async (sbarId: string) => {
    try {
      await onSignHandoff(sbarId, receiverName);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* AI Generator Banner */}
      <div className="bg-[#0F172A] text-white p-5 rounded-xl shadow-md border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded bg-[#38BDF8]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
            <Sparkles className="w-6 h-6 animate-pulse text-[#38BDF8]" />
          </div>
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wide text-white">ระบบสรุปการส่งเวรพยาบาลด้วยปัญญาประดิษฐ์ (Gemini AI SBAR Assistant)</h3>
            <p className="text-xs text-slate-400">ประมวลผลสัญญาณชีพ 24 ชม., ยาหยด continuous infusions, เครื่องช่วยหายใจ และสารน้ำอัตโนมัติ</p>
          </div>
        </div>

        <button
          onClick={handleGenerateAiSbar}
          disabled={generatingAi}
          className="px-4 py-2.5 bg-[#38BDF8] hover:bg-sky-400 text-[#0F172A] text-xs font-bold rounded shadow-lg flex items-center space-x-2 transition-all disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-[#0F172A]" />
          <span>{generatingAi ? 'กำลังสร้าง SBAR สรุปอาการ...' : 'สร้าง SBAR ด้วย Gemini AI'}</span>
        </button>
      </div>

      {/* SBAR Form */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-cyan-600" />
            <h4 className="font-bold text-slate-800 text-base">ฟอร์มบันทึกส่งเวร SBAR (Nursing Shift Handoff)</h4>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-600">เวรส่ง:</span>
            <select value={shift} onChange={(e) => setShift(e.target.value as any)} className="p-1.5 border border-slate-300 rounded-lg text-xs font-bold">
              <option value="เช้า">เวรเช้า (08:00 - 16:00)</option>
              <option value="บ่าย">เวรบ่าย (16:00 - 24:00)</option>
              <option value="ดึก">เวรดึก (00:00 - 08:00)</option>
            </select>
          </div>
        </div>

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveHandoff} className="space-y-4">
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">S - Situation (สถานการณ์ปัจจุบัน/ปัญหาหลัก)</label>
              <textarea rows={2} value={situation} onChange={(e) => setSituation(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-xs" required />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">B - Background (ข้อมูลประวัติสำคัญ/การรักษาที่ได้รับ)</label>
              <textarea rows={2} value={background} onChange={(e) => setBackground(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-xs" required />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">A - Assessment (การประเมินสภาวะและแนวโน้มล่าสุด)</label>
              <textarea rows={3} value={assessment} onChange={(e) => setAssessment(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-xs" required />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">R - Recommendation (ข้อเสนอแนะและแผนการพยาบาลต่อไป)</label>
              <textarea rows={3} value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-xs" required />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-900 mb-1">Watch List (ข้อควรระวัง/สิ่งที่ต้องเฝ้าระวังพิเศษ)</label>
              <input type="text" value={watchList} onChange={(e) => setWatchList(e.target.value)} className="w-full p-2.5 border border-amber-300 bg-amber-50/50 rounded-xl text-xs" />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm flex items-center space-x-2 transition-colors"
            >
              <Send className="w-4 h-4 text-cyan-400" />
              <span>บันทึกการส่งเวร (Save SBAR Handoff)</span>
            </button>
          </div>

        </form>
      </div>

      {/* Historical SBAR Handoffs List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <h4 className="font-bold text-sm">ประวัติเอกสารส่งเวร SBAR ที่ลงนามแล้ว</h4>
          <span className="text-xs text-slate-400 font-mono">{handoffsList.length} รายการ</span>
        </div>

        <div className="divide-y divide-slate-200">
          {handoffsList.map((sbar) => (
            <div key={sbar.id} className="p-5 space-y-3 text-xs">
              
              <div className="flex items-center justify-between font-bold border-b border-slate-100 pb-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-1 bg-cyan-100 text-cyan-800 rounded-md font-mono">
                    {sbar.shiftDate} (เวร{sbar.shift})
                  </span>
                  <span className="text-slate-600">ผู้ส่งเวร: {sbar.senderNurse}</span>
                </div>

                {sbar.signedAt ? (
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold rounded-lg flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>รับเวรแล้วโดย: {sbar.receiverNurse} ({sbar.signedAt})</span>
                  </span>
                ) : (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      className="p-1 border rounded text-xs"
                      placeholder="ชื่อพยาบาลผู้รับเวร"
                    />
                    <button
                      onClick={() => handleSign(sbar.id)}
                      className="px-3 py-1 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500"
                    >
                      ลงนามรับเวร
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <div><strong className="text-slate-900">S:</strong> {sbar.situation}</div>
                <div><strong className="text-slate-900">B:</strong> {sbar.background}</div>
                <div><strong className="text-slate-900">A:</strong> {sbar.assessment}</div>
                <div><strong className="text-slate-900">R:</strong> {sbar.recommendation}</div>
                {sbar.watchList && (
                  <div className="text-amber-900 bg-amber-50 p-2 rounded-lg border border-amber-200 font-semibold">
                    <strong>Watch List:</strong> {sbar.watchList}
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
