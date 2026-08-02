import React, { useState } from 'react';
import { CriticalAlert } from '../types';
import { X, AlertTriangle, CheckCircle2, ShieldAlert, Send } from 'lucide-react';

interface AlertCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  alertsList: CriticalAlert[];
  onAcknowledgeAlert: (alertId: string, actionTaken: string) => Promise<void>;
  nurseName: string;
}

export const AlertCenterModal: React.FC<AlertCenterModalProps> = ({
  isOpen,
  onClose,
  alertsList,
  onAcknowledgeAlert,
  nurseName
}) => {
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [actionTaken, setActionTaken] = useState('รายงานแพทย์เจ้าของไข้ และปรับเพิ่มขนาดยา Levophed ตามคำสั่งการรักษา');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const activeAlerts = alertsList.filter(a => a.status === 'active');
  const acknowledgedAlerts = alertsList.filter(a => a.status === 'acknowledged');

  const handleAckSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlertId) return;
    setSubmitting(true);
    try {
      await onAcknowledgeAlert(selectedAlertId, actionTaken);
      setSelectedAlertId(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-400 animate-bounce" />
            <h3 className="font-bold text-lg">ศูนย์แจ้งเตือนค่าวิตกวิกฤต (Critical Value Alert Center)</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          
          <div className="text-xs text-slate-500">
            ระบบตรวจสอบการเปลี่ยนแปลงสัญญาณชีพและอาการอย่างรวดเร็ว เพื่อป้องกันภาวะแทรกซ้อนรุนแรง
          </div>

          {/* Active Critical Alerts */}
          <div className="space-y-2">
            <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>รายการแจ้งเตือนวิกฤตที่รอการรับทราบ ({activeAlerts.length})</span>
            </h4>

            {activeAlerts.length > 0 ? (
              activeAlerts.map((alert) => (
                <div key={alert.id} className="p-4 bg-rose-50 border border-rose-300 rounded-2xl space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 bg-slate-900 text-white font-bold text-xs rounded font-mono">
                          {alert.bedNumber}
                        </span>
                        <span className="font-bold text-rose-900 text-sm">{alert.patientName}</span>
                      </div>
                      <div className="text-xs text-rose-800 font-semibold mt-1">
                        ประเภท: <span className="underline">{alert.alertType}</span> | ค่าที่วัดได้: <span className="font-mono font-bold text-slate-900">{alert.triggerValue}</span> (เกณฑ์: {alert.threshold})
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        เวลาเกิดเหตุ: {alert.createdAt}
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedAlertId(alert.id)}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                    >
                      รับทราบ & บันทึกแก้ไข
                    </button>
                  </div>

                  {selectedAlertId === alert.id && (
                    <form onSubmit={handleAckSubmit} className="mt-3 pt-3 border-t border-rose-200 space-y-2">
                      <label className="block text-xs font-bold text-rose-950">
                        บันทึกการปฏิบัติการแก้ไข/Escalation Action (เช่น แจ้งแพทย์, ปรับขนาดยา)
                      </label>
                      <textarea
                        rows={2}
                        value={actionTaken}
                        onChange={(e) => setActionTaken(e.target.value)}
                        className="w-full p-2 border border-rose-300 rounded-xl text-xs bg-white"
                        required
                      />
                      <div className="flex justify-end space-x-2">
                        <button type="button" onClick={() => setSelectedAlertId(null)} className="px-3 py-1 bg-slate-200 text-xs font-medium rounded-lg">ยกเลิก</button>
                        <button type="submit" disabled={submitting} className="px-3 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg shadow-sm">ยืนยันรับทราบ</button>
                      </div>
                    </form>
                  )}

                </div>
              ))
            ) : (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>ไม่มีรายการแจ้งเตือนวิกฤตค้างในขณะนี้</span>
              </div>
            )}
          </div>

          {/* Acknowledged History */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h4 className="font-bold text-sm text-slate-700">ประวัติการรับทราบการแจ้งเตือนที่ผ่านมาระหว่างวัน</h4>
            <div className="space-y-2">
              {acknowledgedAlerts.map((a) => (
                <div key={a.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>{a.bedNumber} - {a.patientName} ({a.alertType})</span>
                    <span className="text-emerald-700 text-[11px] font-mono">รับทราบเมื่อ {a.acknowledgedAt}</span>
                  </div>
                  <div className="text-slate-600">ค่าที่แจ้งเตือน: {a.triggerValue}</div>
                  <div className="text-slate-700 font-semibold bg-white p-2 rounded-lg border border-slate-100">
                    การแก้ไข: {a.actionTaken} (โดย {a.acknowledgedBy})
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end shrink-0">
          <button onClick={onClose} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium text-xs rounded-xl">
            ปิดหน้าต่าง
          </button>
        </div>

      </div>
    </div>
  );
};
