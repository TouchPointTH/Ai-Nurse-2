import React, { useState } from 'react';
import { Patient, LineTubeDrain } from '../types';
import { Link, Plus, Calendar, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface LinesDrainsTabProps {
  patient: Patient;
  linesList: LineTubeDrain[];
  onAddLine: (line: Partial<LineTubeDrain>) => Promise<void>;
  nurseName: string;
}

export const LinesDrainsTab: React.FC<LinesDrainsTabProps> = ({
  patient,
  linesList,
  onAddLine,
  nurseName
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [type, setType] = useState<any>('Central Line');
  const [site, setSite] = useState('Right Internal Jugular (RIJ)');
  const [size, setSize] = useState('7 Fr Triple Lumen');
  const [notes, setNotes] = useState('Tegaderm dressing dry & intact, no redness at site');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onAddLine({
        patientId: patient.id,
        type,
        site,
        size,
        notes,
        nurseName
      });
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Link className="w-5 h-5 text-[#38BDF8]" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">ระบบติดตามอุปกรณ์และสายต่าง ๆ (Lines, Tubes & Drains Management)</h3>
            <p className="text-xs text-slate-500">ติดตาม ETT, CVC, A-line, Foley catheter, Chest tube และนับวันใส่อุปกรณ์ (Device Days)</p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-2 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold rounded shadow-sm flex items-center space-x-1.5 transition-colors"
        >
          <Plus className="w-4 h-4 text-[#38BDF8]" />
          <span>เพิ่มสาย/อุปกรณ์ใหม่</span>
        </button>
      </div>

      {/* Grid of Active Devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {linesList.map((line) => {
          // Calculate days inserted
          const insertedDate = new Date(line.insertionDate);
          const now = new Date();
          const diffDays = Math.max(1, Math.floor((now.getTime() - insertedDate.getTime()) / (1000 * 3600 * 24)));

          return (
            <div key={line.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-slate-900 text-sm">{line.type}</span>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                  {line.status}
                </span>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <div><span className="font-semibold text-slate-800">ตำแหน่ง (Site):</span> {line.site}</div>
                <div><span className="font-semibold text-slate-800">ขนาด (Size):</span> {line.size}</div>
                <div><span className="font-semibold text-slate-800">วันใส่ (Inserted):</span> {line.insertionDate}</div>
                <div><span className="font-semibold text-slate-800">วันทำ Dressing ล่าสุด:</span> {line.dressingDate}</div>
              </div>

              <div className="p-2.5 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Device Days:</span>
                <span className="font-bold font-mono text-slate-900 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                  {diffDays} วัน
                </span>
              </div>

              {line.notes && (
                <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded">
                  "{line.notes}"
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal Add Line */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center space-x-2">
                <Link className="w-5 h-5 text-cyan-400" />
                <span>บันทึกใส่อุปกรณ์/สายใหม่</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ประเภทอุปกรณ์/สาย (Type)</label>
                <select value={type} onChange={(e) => setType(e.target.value)} className="w-full p-2 border rounded-lg text-xs">
                  <option value="ETT">ETT (Endotracheal Tube)</option>
                  <option value="Tracheostomy">Tracheostomy Tube</option>
                  <option value="Central Line">Central Venous Catheter (CVC)</option>
                  <option value="Arterial Line">Arterial Line (A-line)</option>
                  <option value="Foley Catheter">Foley Catheter (สายสวนปัสสาวะ)</option>
                  <option value="NG Tube">NG / OG Tube (สายให้อาหาร)</option>
                  <option value="Chest Tube">Chest Drain Tube</option>
                  <option value="Surgical Drain">Surgical Drain</option>
                  <option value="Peripheral IV">Peripheral IV (PICC / IV Plug)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ตำแหน่งที่ใส่ (Site)</label>
                <input type="text" value={site} onChange={(e) => setSite(e.target.value)} className="w-full p-2 border rounded-lg text-xs" required />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ขนาด (Size)</label>
                <input type="text" value={size} onChange={(e) => setSize(e.target.value)} className="w-full p-2 border rounded-lg text-xs" required />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">หมายเหตุ / สภาพแผล (Assessment Notes)</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2 border rounded-lg text-xs" />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-medium rounded-lg">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg shadow-sm">บันทึก</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
