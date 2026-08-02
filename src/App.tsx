import React, { useState, useEffect } from 'react';
import {
  Patient,
  VitalSigns,
  NeuroAssessment,
  RespiratoryAssessment,
  CardiovascularAssessment,
  InfusionRecord,
  IntakeOutputRecord,
  LineTubeDrain,
  NursingAssessment,
  SBARHandoff,
  CriticalAlert,
  AuditLog
} from './types';
import {
  initialPatients,
  initialVitalSigns,
  initialInfusions,
  initialIntakeOutput,
  initialLinesDrains,
  initialNursingAssessments,
  initialSbarHandoffs,
  initialCriticalAlerts
} from './data/mockData';

import { Navbar } from './components/Navbar';
import { RoleSelectorModal } from './components/RoleSelectorModal';
import { BedBoard } from './components/BedBoard';
import { PatientHeader } from './components/PatientHeader';
import { FlowsheetTab } from './components/FlowsheetTab';
import { TrendCharts } from './components/TrendCharts';
import { InfusionsTab } from './components/InfusionsTab';
import { FluidBalanceTab } from './components/FluidBalanceTab';
import { LinesDrainsTab } from './components/LinesDrainsTab';
import { AssessmentTab } from './components/AssessmentTab';
import { SBARHandoffTab } from './components/SBARHandoffTab';
import { AlertCenterModal } from './components/AlertCenterModal';
import { AppsScriptModal } from './components/AppsScriptModal';

export default function App() {
  // Ward & Navigation State
  const [currentWard, setCurrentWard] = useState('ICU 1 (Medical)');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('flowsheet');

  // Role Simulation State
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState<'Nurse' | 'ChargeNurse' | 'Physician' | 'Admin'>('Nurse');
  const [nurseName, setNurseName] = useState('พว.สุดารัตน์ หงษ์ทอง');

  // Modals
  const [isAlertCenterOpen, setIsAlertCenterOpen] = useState(false);
  const [isAppsScriptOpen, setIsAppsScriptOpen] = useState(false);

  // Clinical Data States
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [vitalsMap, setVitalsMap] = useState<Record<string, VitalSigns[]>>({
    'p-001': initialVitalSigns
  });
  const [neuroMap, setNeuroMap] = useState<Record<string, NeuroAssessment[]>>({});
  const [respMap, setRespMap] = useState<Record<string, RespiratoryAssessment[]>>({});
  const [infusionsMap, setInfusionsMap] = useState<Record<string, InfusionRecord[]>>({
    'p-001': initialInfusions
  });
  const [ioMap, setIoMap] = useState<Record<string, IntakeOutputRecord[]>>({
    'p-001': initialIntakeOutput
  });
  const [linesMap, setLinesMap] = useState<Record<string, LineTubeDrain[]>>({
    'p-001': initialLinesDrains
  });
  const [assessmentsMap, setAssessmentsMap] = useState<Record<string, NursingAssessment[]>>({
    'p-001': initialNursingAssessments
  });
  const [sbarMap, setSbarMap] = useState<Record<string, SBARHandoff[]>>({
    'p-001': initialSbarHandoffs
  });
  const [alerts, setAlerts] = useState<CriticalAlert[]>(initialCriticalAlerts);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Fetch initial data from backend Express API
  useEffect(() => {
    fetch('/api/patients')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && data.data) {
          setPatients(data.data);
        }
      })
      .catch(err => console.log('Using local mock data for patients'));
  }, []);

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  // Active alerts count for navbar badge
  const activeAlertsCount = alerts.filter(a => a.status === 'active').length;

  // Add Vitals Handler
  const handleAddVitals = async (vitalsData: Partial<VitalSigns>) => {
    if (!selectedPatientId || !selectedPatient) return;

    try {
      const res = await fetch('/api/vitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vitalsData)
      });
      const data = await res.json();
      
      const newRecord: VitalSigns = data.data || {
        id: `vs-${Date.now()}`,
        patientId: selectedPatientId,
        recordedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        recordedBy: nurseName,
        hr: vitalsData.hr || 80,
        sbp: vitalsData.sbp || 120,
        dbp: vitalsData.dbp || 80,
        map: vitalsData.sbp && vitalsData.dbp ? Math.round((vitalsData.sbp + 2 * vitalsData.dbp) / 3) : 93,
        rr: vitalsData.rr || 18,
        spo2: vitalsData.spo2 || 98,
        temperature: vitalsData.temperature || 37.0,
        painScore: vitalsData.painScore || 0,
        bloodGlucose: vitalsData.bloodGlucose
      };

      setVitalsMap(prev => ({
        ...prev,
        [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
      }));

      // Update patient's latest vitals on bedboard
      setPatients(prev => prev.map(p => p.id === selectedPatientId ? { ...p, latestVitals: newRecord } : p));

      // Trigger Alert if MAP < 65
      if (newRecord.map < 65) {
        const newAlert: CriticalAlert = {
          id: `alt-${Date.now()}`,
          patientId: selectedPatientId,
          patientName: selectedPatient.name,
          bedNumber: selectedPatient.bedNumber,
          alertType: 'Hypotension',
          severity: 'critical',
          triggerValue: `${newRecord.map} mmHg`,
          threshold: 'MAP < 65 mmHg',
          createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
          status: 'active'
        };
        setAlerts(prev => [newAlert, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add Neuro Handler
  const handleAddNeuro = async (neuroData: Partial<NeuroAssessment>) => {
    if (!selectedPatientId) return;
    const newRecord: NeuroAssessment = {
      id: `neuro-${Date.now()}`,
      patientId: selectedPatientId,
      recordedAt: new Date().toISOString().substring(0, 16),
      recordedBy: nurseName,
      gcsEye: neuroData.gcsEye || 1,
      gcsVerbal: neuroData.gcsVerbal || 1,
      gcsMotor: neuroData.gcsMotor || 4,
      gcsTotal: (neuroData.gcsEye || 1) + (neuroData.gcsVerbal || 1) + (neuroData.gcsMotor || 4),
      pupilSizeLeft: neuroData.pupilSizeLeft || 3,
      pupilReactionLeft: neuroData.pupilReactionLeft || 'Prompt',
      pupilSizeRight: neuroData.pupilSizeRight || 3,
      pupilReactionRight: neuroData.pupilReactionRight || 'Prompt',
      motorPower: 'Grade 5/5',
      rassScore: neuroData.rassScore || -2,
      deliriumCam: neuroData.deliriumCam || 'Unassessable'
    };
    setNeuroMap(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));
  };

  // Add Respiratory Handler
  const handleAddRespiratory = async (respData: Partial<RespiratoryAssessment>) => {
    if (!selectedPatientId) return;
    const newRecord: RespiratoryAssessment = {
      id: `resp-${Date.now()}`,
      patientId: selectedPatientId,
      recordedAt: new Date().toISOString().substring(0, 16),
      recordedBy: nurseName,
      oxygenDevice: respData.oxygenDevice || 'Ventilator (ETT)',
      fio2: respData.fio2 || 50,
      ventMode: respData.ventMode,
      peep: respData.peep,
      tidalVolume: respData.tidalVolume,
      peakPressure: respData.peakPressure,
      cuffPressure: respData.cuffPressure
    };
    setRespMap(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));
  };

  // Add Infusion Handler
  const handleAddInfusion = async (infusionData: Partial<InfusionRecord>) => {
    if (!selectedPatientId) return;
    const newRecord: InfusionRecord = {
      id: `inf-${Date.now()}`,
      patientId: selectedPatientId,
      medicationName: infusionData.medicationName || 'Levophed',
      dose: infusionData.dose || 0.1,
      unit: infusionData.unit || 'mcg/kg/min',
      rateMlHr: infusionData.rateMlHr || 5.0,
      concentration: infusionData.concentration || '8 mg in 250 ml D5W',
      route: infusionData.route || 'Central Line',
      isHighAlert: infusionData.isHighAlert ?? true,
      doubleCheckedBy: infusionData.doubleCheckedBy,
      status: 'Running',
      startTime: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      titrationLogs: []
    };
    setInfusionsMap(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));
  };

  // Titrate Infusion Handler
  const handleTitrateInfusion = async (titrationData: any) => {
    if (!selectedPatientId) return;
    setInfusionsMap(prev => {
      const currentList = prev[selectedPatientId] || [];
      return {
        ...prev,
        [selectedPatientId]: currentList.map(inf => {
          if (inf.id === titrationData.infusionId) {
            const newLog = {
              id: `tit-${Date.now()}`,
              timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
              oldRate: inf.rateMlHr,
              newRate: titrationData.newRate,
              unit: titrationData.unit,
              mapBefore: titrationData.mapBefore,
              mapAfter: titrationData.mapAfter,
              reason: titrationData.reason,
              nurseName: titrationData.nurseName
            };
            return {
              ...inf,
              rateMlHr: titrationData.newRate,
              titrationLogs: [newLog, ...inf.titrationLogs]
            };
          }
          return inf;
        })
      };
    });
  };

  // Add I/O Handler
  const handleAddIO = async (ioData: Partial<IntakeOutputRecord>) => {
    if (!selectedPatientId) return;
    const newRecord: IntakeOutputRecord = {
      id: `io-${Date.now()}`,
      patientId: selectedPatientId,
      recordedAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      type: ioData.type || 'intake',
      category: ioData.category || 'IV Fluid',
      sourceName: ioData.sourceName || 'Acetar',
      volumeMl: ioData.volumeMl || 100,
      shift: ioData.shift || 'เช้า',
      recordedBy: nurseName
    };
    setIoMap(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));
  };

  // Add Line Handler
  const handleAddLine = async (lineData: Partial<LineTubeDrain>) => {
    if (!selectedPatientId) return;
    const newRecord: LineTubeDrain = {
      id: `ltd-${Date.now()}`,
      patientId: selectedPatientId,
      type: lineData.type || 'Central Line',
      site: lineData.site || 'RIJ',
      size: lineData.size || '7 Fr',
      insertionDate: new Date().toISOString().substring(0, 10),
      dressingDate: new Date().toISOString().substring(0, 10),
      notes: lineData.notes,
      status: 'Active'
    };
    setLinesMap(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));
  };

  // Add Nursing Assessment Handler
  const handleAddAssessment = async (assessmentData: Partial<NursingAssessment>) => {
    if (!selectedPatientId) return;
    const newRecord: NursingAssessment = {
      id: `ass-${Date.now()}`,
      patientId: selectedPatientId,
      assessedAt: new Date().toISOString().substring(0, 16),
      shift: assessmentData.shift || 'เช้า',
      assessedBy: nurseName,
      airway: assessmentData.airway || '',
      breathing: assessmentData.breathing || '',
      circulation: assessmentData.circulation || '',
      disability: assessmentData.disability || '',
      exposure: assessmentData.exposure || '',
      bradenScore: assessmentData.bradenScore || 12,
      fallRiskScore: assessmentData.fallRiskScore || 50,
      sepsisScreening: assessmentData.sepsisScreening || 'Negative',
      nursingDiagnosis: assessmentData.nursingDiagnosis || [],
      intervention: assessmentData.intervention || '',
      evaluation: assessmentData.evaluation || ''
    };
    setAssessmentsMap(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));
  };

  // Create SBAR Handoff Handler
  const handleCreateSbar = async (sbarData: Partial<SBARHandoff>) => {
    if (!selectedPatientId) return;
    const newRecord: SBARHandoff = {
      id: `sbar-${Date.now()}`,
      patientId: selectedPatientId,
      shiftDate: new Date().toISOString().substring(0, 10),
      shift: sbarData.shift || 'เช้า',
      senderNurse: nurseName,
      situation: sbarData.situation || '',
      background: sbarData.background || '',
      assessment: sbarData.assessment || '',
      recommendation: sbarData.recommendation || '',
      watchList: sbarData.watchList,
      pendingTasks: sbarData.pendingTasks || []
    };
    setSbarMap(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));
  };

  // Sign SBAR Handoff Handler
  const handleSignSbar = async (sbarId: string, receiverNurse: string) => {
    if (!selectedPatientId) return;
    setSbarMap(prev => ({
      ...prev,
      [selectedPatientId]: (prev[selectedPatientId] || []).map(s => {
        if (s.id === sbarId) {
          return {
            ...s,
            receiverNurse,
            signedAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
          };
        }
        return s;
      })
    }));
  };

  // Acknowledge Alert Handler
  const handleAcknowledgeAlert = async (alertId: string, actionTaken: string) => {
    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        return {
          ...a,
          status: 'acknowledged',
          acknowledgedBy: nurseName,
          actionTaken,
          acknowledgedAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
        };
      }
      return a;
    }));
  };

  const handleOpenAdmitModal = () => {
    const newId = `p-00${(patients || []).length + 1}`;
    const newPatient: Patient = {
      id: newId,
      bedNumber: `Bed 0${(patients || []).length + 1}`,
      hn: `${Math.floor(60 + Math.random() * 30)}-${Math.floor(10 + Math.random() * 89)}-${Math.floor(1000 + Math.random() * 8999)}`,
      an: `AN-${Math.floor(100000 + Math.random() * 899999)}`,
      name: 'ผู้ป่วยใหม่ รับเข้าเตียง',
      gender: 'ชาย',
      age: 60,
      weightKg: 70,
      heightCm: 170,
      ward: currentWard,
      primaryNurse: nurseName,
      admittingDiagnosis: 'Acute Observation',
      attendingPhysician: 'นพ. วิกฤต มีสุข',
      admitDate: new Date().toISOString().substring(0, 10),
      severity: 'Stable',
      codeStatus: 'Full Code',
      isolation: 'None',
      allergies: ['ไม่มีประวัติแพ้ยา']
    };
    setPatients((prev) => [...prev, newPatient]);
    setSelectedPatientId(newId);
    setActiveTab('flowsheet');
  };

  // Derived maps for BedBoard
  const latestVitalsMap: Record<string, VitalSigns | undefined> = {};
  Object.keys(vitalsMap || {}).forEach((id) => {
    const list = vitalsMap[id];
    if (list && list.length > 0) {
      latestVitalsMap[id] = list[list.length - 1];
    }
  });

  const latestRespMap: Record<string, RespiratoryAssessment | undefined> = {};
  Object.keys(respMap || {}).forEach((id) => {
    const list = respMap[id];
    if (list && list.length > 0) {
      latestRespMap[id] = list[list.length - 1];
    }
  });

  const alertsGroupedMap: Record<string, CriticalAlert[]> = {};
  (alerts || []).forEach((a) => {
    if (!alertsGroupedMap[a.patientId]) {
      alertsGroupedMap[a.patientId] = [];
    }
    alertsGroupedMap[a.patientId].push(a);
  });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased selection:bg-cyan-500 selection:text-white pb-12">
      
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        currentNurseName={nurseName}
        onOpenRoleSelector={() => setIsRoleModalOpen(true)}
        onOpenAlerts={() => setIsAlertCenterOpen(true)}
        onOpenAppsScript={() => setIsAppsScriptOpen(true)}
        onOpenAdmitModal={handleOpenAdmitModal}
        activeAlertsCount={activeAlertsCount}
        activeWard={currentWard}
        onChangeWard={setCurrentWard}
        viewMode={selectedPatient ? 'patient' : 'bedboard'}
        onSwitchViewMode={(mode) => {
          if (mode === 'bedboard') setSelectedPatientId(null);
        }}
        selectedPatientName={selectedPatient?.name}
      />

      {/* Main Content Area */}
      <main className="pt-4">
        {!selectedPatient ? (
          /* View 1: Bed Board Dashboard */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <BedBoard
              patients={patients}
              vitalSignsMap={latestVitalsMap}
              infusionsMap={infusionsMap}
              respiratoryMap={latestRespMap}
              alertsMap={alertsGroupedMap}
              onSelectPatient={(p) => {
                setSelectedPatientId(p.id);
                setActiveTab('flowsheet');
              }}
              onOpenAdmitModal={handleOpenAdmitModal}
            />
          </div>
        ) : (
          /* View 2: Selected Patient ICU Flowsheet Workspace */
          <div className="space-y-4">
            
            <PatientHeader
              patient={selectedPatient}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onBackToBedBoard={() => setSelectedPatientId(null)}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {activeTab === 'flowsheet' && (
                <FlowsheetTab
                  patient={selectedPatient}
                  vitalSignsList={vitalsMap[selectedPatient.id] || []}
                  neuroList={neuroMap[selectedPatient.id] || []}
                  respiratoryList={respMap[selectedPatient.id] || []}
                  cardiovascularList={[]}
                  onAddVitals={handleAddVitals}
                  onAddNeuro={handleAddNeuro}
                  onAddRespiratory={handleAddRespiratory}
                  nurseName={nurseName}
                />
              )}

              {activeTab === 'trends' && (
                <TrendCharts
                  vitalSignsList={vitalsMap[selectedPatient.id] || []}
                />
              )}

              {activeTab === 'infusions' && (
                <InfusionsTab
                  patient={selectedPatient}
                  infusionsList={infusionsMap[selectedPatient.id] || []}
                  onAddInfusion={handleAddInfusion}
                  onTitrateInfusion={handleTitrateInfusion}
                  nurseName={nurseName}
                />
              )}

              {activeTab === 'fluid-balance' && (
                <FluidBalanceTab
                  patient={selectedPatient}
                  records={ioMap[selectedPatient.id] || []}
                  onAddRecord={handleAddIO}
                  nurseName={nurseName}
                />
              )}

              {activeTab === 'lines-drains' && (
                <LinesDrainsTab
                  patient={selectedPatient}
                  linesList={linesMap[selectedPatient.id] || []}
                  onAddLine={handleAddLine}
                  nurseName={nurseName}
                />
              )}

              {activeTab === 'nursing-assessment' && (
                <AssessmentTab
                  patient={selectedPatient}
                  assessmentsList={assessmentsMap[selectedPatient.id] || []}
                  onAddAssessment={handleAddAssessment}
                  nurseName={nurseName}
                />
              )}

              {activeTab === 'sbar-handoff' && (
                <SBARHandoffTab
                  patient={selectedPatient}
                  handoffsList={sbarMap[selectedPatient.id] || []}
                  onCreateHandoff={handleCreateSbar}
                  onSignHandoff={handleSignSbar}
                  nurseName={nurseName}
                />
              )}

              {activeTab === 'audit-trail' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-bold text-slate-800 text-base">ประวัติการบันทึกข้อมูลและแก้ไขระบบ (Immutable Audit Trail)</h3>
                  <div className="text-xs text-slate-500">
                    บันทึกประวัติการป้อนข้อมูล การปรับขนาดยา และการลงนามส่งเวรเพื่อความปลอดภัยและมาตรฐาน ISO/HA
                  </div>
                  <div className="p-4 bg-slate-900 text-cyan-400 font-mono text-xs rounded-xl space-y-1">
                    <div>[2026-08-02 08:30] Recorded Vital Signs: HR 98, SBP 110, DBP 70, MAP 83 by พว.สุดารัตน์</div>
                    <div>[2026-08-02 07:15] Titrated Norepinephrine: 4.0 ml/hr -&gt; 4.8 ml/hr by พว.สุดารัตน์ (Double check: พว.สุพรรษา)</div>
                    <div>[2026-08-02 07:00] Generated Gemini AI SBAR Summary for Bed 01</div>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </main>

      {/* Role Selector Modal */}
      <RoleSelectorModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        currentRole={currentRole}
        nurseName={nurseName}
        onSaveRole={(role, name) => {
          setCurrentRole(role);
          setNurseName(name);
        }}
      />

      {/* Alert Center Modal */}
      <AlertCenterModal
        isOpen={isAlertCenterOpen}
        onClose={() => setIsAlertCenterOpen(false)}
        alertsList={alerts}
        onAcknowledgeAlert={handleAcknowledgeAlert}
        nurseName={nurseName}
      />

      {/* Google Apps Script Modal */}
      <AppsScriptModal
        isOpen={isAppsScriptOpen}
        onClose={() => setIsAppsScriptOpen(false)}
      />

    </div>
  );
}
