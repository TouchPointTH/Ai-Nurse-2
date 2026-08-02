import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import {
  initialPatients,
  initialVitalSigns,
  initialNeuroAssessments,
  initialRespiratoryAssessments,
  initialCardiovascularAssessments,
  initialInfusions,
  initialIntakeOutput,
  initialFluidBalance,
  initialLinesDrains,
  initialNursingAssessments,
  initialSbarHandoffs,
  initialCriticalAlerts,
  initialAuditLogs
} from './src/data/mockData';
import {
  Patient,
  VitalSigns,
  NeuroAssessment,
  RespiratoryAssessment,
  CardiovascularAssessment,
  InfusionRecord,
  IntakeOutputRecord,
  FluidBalanceSummary,
  LineTubeDrain,
  NursingAssessment,
  SBARHandoff,
  CriticalAlert,
  AuditLog
} from './src/types';

dotenv.config();

// In-Memory Database Stores
let patients: Patient[] = [...initialPatients];
let vitalSignsList: VitalSigns[] = [...initialVitalSigns];
let neuroList: NeuroAssessment[] = [...initialNeuroAssessments];
let respiratoryList: RespiratoryAssessment[] = [...initialRespiratoryAssessments];
let cardiovascularList: CardiovascularAssessment[] = [...initialCardiovascularAssessments];
let infusionsList: InfusionRecord[] = [...initialInfusions];
let intakeOutputList: IntakeOutputRecord[] = [...initialIntakeOutput];
let fluidBalanceList: FluidBalanceSummary[] = [...initialFluidBalance];
let linesDrainsList: LineTubeDrain[] = [...initialLinesDrains];
let nursingAssessmentsList: NursingAssessment[] = [...initialNursingAssessments];
let sbarHandoffsList: SBARHandoff[] = [...initialSbarHandoffs];
let criticalAlertsList: CriticalAlert[] = [...initialCriticalAlerts];
let auditLogsList: AuditLog[] = [...initialAuditLogs];

// Gemini Client Lazy Initializer
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// Audit Helper
function addAuditLog(
  actorName: string,
  actorRole: any,
  action: 'CREATE' | 'UPDATE' | 'VOID' | 'ACKNOWLEDGE' | 'SIGN_HANDOFF',
  tableName: string,
  recordId: string,
  oldValue?: string,
  newValue?: string,
  editReason?: string
) {
  const newLog: AuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    actorName,
    actorRole,
    action,
    tableName,
    recordId,
    oldValue,
    newValue,
    editReason
  };
  auditLogsList.unshift(newLog);
}

// Critical Value Auto Checker
function evaluateClinicalThresholds(p: Patient, vs: VitalSigns, nurseName: string) {
  // MAP < 65 mmHg check
  if (vs.map < 65) {
    const existing = criticalAlertsList.find(a => a.patientId === p.id && a.alertType === 'Hypotension' && a.status === 'active');
    if (!existing) {
      const alert: CriticalAlert = {
        id: `alt-${Date.now()}`,
        patientId: p.id,
        patientName: p.name,
        bedNumber: p.bedNumber,
        alertType: 'Hypotension',
        severity: 'critical',
        triggerValue: `MAP ${vs.map} mmHg (BP ${vs.sbp}/${vs.dbp})`,
        threshold: 'MAP < 65 mmHg',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        status: 'active'
      };
      criticalAlertsList.unshift(alert);
    }
  }

  // SpO2 < 90%
  if (vs.spo2 < 90) {
    const existing = criticalAlertsList.find(a => a.patientId === p.id && a.alertType === 'Desaturation' && a.status === 'active');
    if (!existing) {
      const alert: CriticalAlert = {
        id: `alt-${Date.now() + 1}`,
        patientId: p.id,
        patientName: p.name,
        bedNumber: p.bedNumber,
        alertType: 'Desaturation',
        severity: 'critical',
        triggerValue: `SpO2 ${vs.spo2}%`,
        threshold: 'SpO2 < 90%',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        status: 'active'
      };
      criticalAlertsList.unshift(alert);
    }
  }

  // High Fever > 38.5 C
  if (vs.temperature >= 38.5) {
    const existing = criticalAlertsList.find(a => a.patientId === p.id && a.alertType === 'High Fever' && a.status === 'active');
    if (!existing) {
      const alert: CriticalAlert = {
        id: `alt-${Date.now() + 2}`,
        patientId: p.id,
        patientName: p.name,
        bedNumber: p.bedNumber,
        alertType: 'High Fever',
        severity: 'warning',
        triggerValue: `Temp ${vs.temperature} °C`,
        threshold: 'Temp >= 38.5 °C',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        status: 'active'
      };
      criticalAlertsList.unshift(alert);
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // === REST API ENDPOINTS ===

  // Patients
  app.get('/api/patients', (req, res) => {
    res.json({ status: 'success', data: patients });
  });

  app.get('/api/patients/:id', (req, res) => {
    const patient = patients.find(p => p.id === req.params.id);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json({ status: 'success', data: patient });
  });

  app.post('/api/patients', (req, res) => {
    const { hn, an, name, age, gender, bedNumber, ward, admittingDiagnosis, attendingPhysician, primaryNurse, allergies, codeStatus, isolation, severity, weightKg, heightCm } = req.body;
    const newPatient: Patient = {
      id: `p-${Date.now()}`,
      hn: hn || `67-${Math.floor(100000 + Math.random() * 900000)}`,
      an: an || `69-${Math.floor(100000 + Math.random() * 900000)}`,
      name,
      age: Number(age),
      gender,
      bedNumber,
      ward: ward || 'ICU 1',
      admitDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      admittingDiagnosis,
      attendingPhysician,
      primaryNurse,
      allergies: Array.isArray(allergies) ? allergies : [allergies],
      codeStatus: codeStatus || 'Full Code',
      isolation: isolation || 'None',
      severity: severity || 'Unstable',
      weightKg: Number(weightKg) || 60,
      heightCm: Number(heightCm) || 165
    };

    patients.push(newPatient);
    addAuditLog(primaryNurse || 'Nurse', 'nurse', 'CREATE', 'patients', newPatient.id, undefined, `${newPatient.name} (${newPatient.hn}) admitted to ${newPatient.bedNumber}`);
    res.json({ status: 'success', data: newPatient });
  });

  app.put('/api/patients/:id', (req, res) => {
    const index = patients.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Patient not found' });
    const oldP = { ...patients[index] };
    patients[index] = { ...patients[index], ...req.body };
    addAuditLog(req.body.updatedBy || 'Nurse', 'nurse', 'UPDATE', 'patients', req.params.id, JSON.stringify(oldP), JSON.stringify(patients[index]), req.body.editReason || 'Updated profile');
    res.json({ status: 'success', data: patients[index] });
  });

  // Flowsheet - Vital Signs, Neuro, Resp, CV
  app.get('/api/flowsheet/:patientId', (req, res) => {
    const pid = req.params.patientId;
    const vitals = vitalSignsList.filter(v => v.patientId === pid && v.status === 'active');
    const neuro = neuroList.filter(n => n.patientId === pid);
    const resp = respiratoryList.filter(r => r.patientId === pid);
    const cv = cardiovascularList.filter(c => c.patientId === pid);

    res.json({
      status: 'success',
      data: {
        vitalSigns: vitals,
        neuroAssessment: neuro,
        respiratoryAssessment: resp,
        cardiovascularAssessment: cv
      }
    });
  });

  app.post('/api/flowsheet/vitals', (req, res) => {
    const { patientId, recordedBy, hr, sbp, dbp, rr, spo2, temperature, painScore, bloodGlucose } = req.body;
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });

    const mapVal = Math.round((Number(sbp) + 2 * Number(dbp)) / 3);
    const newVS: VitalSigns = {
      id: `vs-${Date.now()}`,
      patientId,
      recordedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      recordedBy: recordedBy || 'Nurse',
      hr: Number(hr),
      sbp: Number(sbp),
      dbp: Number(dbp),
      map: mapVal,
      rr: Number(rr),
      spo2: Number(spo2),
      temperature: Number(temperature),
      painScore: Number(painScore) || 0,
      bloodGlucose: bloodGlucose ? Number(bloodGlucose) : undefined,
      status: 'active'
    };

    vitalSignsList.unshift(newVS);
    evaluateClinicalThresholds(patient, newVS, recordedBy || 'Nurse');
    addAuditLog(recordedBy || 'Nurse', 'nurse', 'CREATE', 'vital_signs', newVS.id, undefined, `HR:${newVS.hr}, BP:${newVS.sbp}/${newVS.dbp}, MAP:${newVS.map}, SpO2:${newVS.spo2}%`);

    res.json({ status: 'success', data: newVS });
  });

  app.post('/api/flowsheet/neuro', (req, res) => {
    const { patientId, recordedBy, gcsEye, gcsVerbal, gcsMotor, pupilSizeLeft, pupilReactionLeft, pupilSizeRight, pupilReactionRight, motorPower, rassScore, deliriumCam } = req.body;
    const gEye = Number(gcsEye) || 1;
    const gVerb = Number(gcsVerbal) || 1;
    const gMot = Number(gcsMotor) || 1;

    const newNeuro: NeuroAssessment = {
      id: `neuro-${Date.now()}`,
      patientId,
      recordedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      recordedBy: recordedBy || 'Nurse',
      gcsEye: gEye,
      gcsVerbal: gVerb,
      gcsMotor: gMot,
      gcsTotal: gEye + gVerb + gMot,
      pupilSizeLeft: Number(pupilSizeLeft) || 3,
      pupilReactionLeft: pupilReactionLeft || 'Prompt',
      pupilSizeRight: Number(pupilSizeRight) || 3,
      pupilReactionRight: pupilReactionRight || 'Prompt',
      motorPower: motorPower || 'Grade 5 all limbs',
      rassScore: Number(rassScore) || 0,
      deliriumCam: deliriumCam || 'Negative'
    };

    neuroList.unshift(newNeuro);
    addAuditLog(recordedBy || 'Nurse', 'nurse', 'CREATE', 'neuro_assessments', newNeuro.id, undefined, `GCS Total: ${newNeuro.gcsTotal}, RASS: ${newNeuro.rassScore}`);
    res.json({ status: 'success', data: newNeuro });
  });

  app.post('/api/flowsheet/respiratory', (req, res) => {
    const { patientId, recordedBy, oxygenDevice, flowRateLmin, fio2, ventMode, peep, tidalVolume, rrSetting, pressureSupport, peakPressure, plateauPressure, secretionColor, secretionAmount, cuffPressure } = req.body;
    
    const newResp: RespiratoryAssessment = {
      id: `resp-${Date.now()}`,
      patientId,
      recordedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      recordedBy: recordedBy || 'Nurse',
      oxygenDevice: oxygenDevice || 'Room Air',
      flowRateLmin: flowRateLmin ? Number(flowRateLmin) : undefined,
      fio2: Number(fio2) || 21,
      ventMode: ventMode || undefined,
      peep: peep ? Number(peep) : undefined,
      tidalVolume: tidalVolume ? Number(tidalVolume) : undefined,
      rrSetting: rrSetting ? Number(rrSetting) : undefined,
      pressureSupport: pressureSupport ? Number(pressureSupport) : undefined,
      peakPressure: peakPressure ? Number(peakPressure) : undefined,
      plateauPressure: plateauPressure ? Number(plateauPressure) : undefined,
      secretionColor,
      secretionAmount,
      cuffPressure: cuffPressure ? Number(cuffPressure) : undefined
    };

    respiratoryList.unshift(newResp);
    addAuditLog(recordedBy || 'Nurse', 'nurse', 'CREATE', 'respiratory_assessments', newResp.id, undefined, `Device: ${newResp.oxygenDevice}, FiO2: ${newResp.fio2}%`);
    res.json({ status: 'success', data: newResp });
  });

  // Infusions & Titration
  app.get('/api/infusions/:patientId', (req, res) => {
    const list = infusionsList.filter(i => i.patientId === req.params.patientId);
    res.json({ status: 'success', data: list });
  });

  app.post('/api/infusions', (req, res) => {
    const { patientId, medicationName, dose, unit, rateMlHr, concentration, route, startTime, isHighAlert, doubleCheckedBy, nurseName } = req.body;
    const newInfusion: InfusionRecord = {
      id: `inf-${Date.now()}`,
      patientId,
      medicationName,
      dose: Number(dose),
      unit,
      rateMlHr: Number(rateMlHr),
      concentration,
      route,
      startTime: startTime || new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Running',
      isHighAlert: Boolean(isHighAlert),
      doubleCheckedBy,
      titrationLogs: []
    };

    infusionsList.push(newInfusion);
    addAuditLog(nurseName || 'Nurse', 'nurse', 'CREATE', 'infusion_records', newInfusion.id, undefined, `Started ${medicationName} @ ${rateMlHr} ml/hr`);
    res.json({ status: 'success', data: newInfusion });
  });

  app.post('/api/infusions/titrate', (req, res) => {
    const { infusionId, newRate, unit, mapBefore, mapAfter, rassBefore, rassAfter, reason, nurseName } = req.body;
    const inf = infusionsList.find(i => i.id === infusionId);
    if (!inf) return res.status(404).json({ error: 'Infusion not found' });

    const oldRate = inf.rateMlHr;
    inf.rateMlHr = Number(newRate);

    const logEntry = {
      id: `t-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      nurseName: nurseName || 'Nurse',
      oldRate,
      newRate: Number(newRate),
      unit: unit || 'ml/hr',
      mapBefore: mapBefore ? Number(mapBefore) : undefined,
      mapAfter: mapAfter ? Number(mapAfter) : undefined,
      rassBefore: rassBefore ? Number(rassBefore) : undefined,
      rassAfter: rassAfter ? Number(rassAfter) : undefined,
      reason: reason || 'Titrated according to clinical target'
    };

    inf.titrationLogs.unshift(logEntry);
    addAuditLog(nurseName || 'Nurse', 'nurse', 'UPDATE', 'infusion_records', inf.id, `Rate: ${oldRate}`, `Rate: ${newRate}`, reason);
    res.json({ status: 'success', data: inf });
  });

  // Intake & Output + Fluid Balance
  app.get('/api/fluid-balance/:patientId', (req, res) => {
    const pid = req.params.patientId;
    const ioRecords = intakeOutputList.filter(io => io.patientId === pid);
    const summary = fluidBalanceList.find(f => f.patientId === pid);

    res.json({
      status: 'success',
      data: {
        records: ioRecords,
        summary
      }
    });
  });

  app.post('/api/fluid-balance', (req, res) => {
    const { patientId, type, category, sourceName, volumeMl, shift, recordedBy } = req.body;
    const newIO: IntakeOutputRecord = {
      id: `io-${Date.now()}`,
      patientId,
      recordedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      type,
      category,
      sourceName,
      volumeMl: Number(volumeMl),
      shift: shift || 'เช้า',
      recordedBy: recordedBy || 'Nurse'
    };

    intakeOutputList.unshift(newIO);
    addAuditLog(recordedBy || 'Nurse', 'nurse', 'CREATE', 'intake_output_records', newIO.id, undefined, `${type.toUpperCase()} - ${category}: ${volumeMl} ml (${sourceName})`);
    res.json({ status: 'success', data: newIO });
  });

  // Lines, Tubes & Drains (LTD)
  app.get('/api/lines-drains/:patientId', (req, res) => {
    const list = linesDrainsList.filter(l => l.patientId === req.params.patientId);
    res.json({ status: 'success', data: list });
  });

  app.post('/api/lines-drains', (req, res) => {
    const { patientId, type, site, size, insertionDate, dressingDate, notes, nurseName } = req.body;
    const newLTD: LineTubeDrain = {
      id: `ltd-${Date.now()}`,
      patientId,
      type,
      site,
      size,
      insertionDate: insertionDate || new Date().toISOString().replace('T', ' ').substring(0, 16),
      dressingDate: dressingDate || new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Active',
      notes
    };

    linesDrainsList.push(newLTD);
    addAuditLog(nurseName || 'Nurse', 'nurse', 'CREATE', 'lines_devices', newLTD.id, undefined, `Inserted ${type} (${size}) at ${site}`);
    res.json({ status: 'success', data: newLTD });
  });

  // Nursing Assessment
  app.get('/api/nursing-assessments/:patientId', (req, res) => {
    const list = nursingAssessmentsList.filter(n => n.patientId === req.params.patientId);
    res.json({ status: 'success', data: list });
  });

  app.post('/api/nursing-assessments', (req, res) => {
    const { patientId, shift, assessedBy, airway, breathing, circulation, disability, exposure, bradenScore, fallRiskScore, sepsisScreening, nursingDiagnosis, intervention, evaluation } = req.body;
    const newAssessment: NursingAssessment = {
      id: `na-${Date.now()}`,
      patientId,
      shift: shift || 'เช้า',
      assessedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      assessedBy: assessedBy || 'Nurse',
      airway: airway || '-',
      breathing: breathing || '-',
      circulation: circulation || '-',
      disability: disability || '-',
      exposure: exposure || '-',
      bradenScore: Number(bradenScore) || 15,
      fallRiskScore: Number(fallRiskScore) || 45,
      sepsisScreening: sepsisScreening || 'Negative',
      nursingDiagnosis: Array.isArray(nursingDiagnosis) ? nursingDiagnosis : [nursingDiagnosis],
      intervention: intervention || '-',
      evaluation: evaluation || '-'
    };

    nursingAssessmentsList.unshift(newAssessment);
    addAuditLog(assessedBy || 'Nurse', 'nurse', 'CREATE', 'nursing_assessments', newAssessment.id, undefined, `Shift Assessment (${shift}): Braden ${newAssessment.bradenScore}`);
    res.json({ status: 'success', data: newAssessment });
  });

  // SBAR Shift Handoff
  app.get('/api/sbar-handoffs/:patientId', (req, res) => {
    const list = sbarHandoffsList.filter(s => s.patientId === req.params.patientId);
    res.json({ status: 'success', data: list });
  });

  app.post('/api/sbar-handoffs', (req, res) => {
    const { patientId, shift, shiftDate, senderNurse, situation, background, assessment, recommendation, pendingTasks, watchList } = req.body;
    const newSbar: SBARHandoff = {
      id: `sbar-${Date.now()}`,
      patientId,
      shift: shift || 'เช้า',
      shiftDate: shiftDate || new Date().toISOString().split('T')[0],
      senderNurse: senderNurse || 'Nurse',
      situation,
      background,
      assessment,
      recommendation,
      pendingTasks: pendingTasks || [],
      watchList: watchList || ''
    };

    sbarHandoffsList.unshift(newSbar);
    addAuditLog(senderNurse || 'Nurse', 'nurse', 'CREATE', 'shift_handoffs', newSbar.id, undefined, `Created SBAR Shift Handoff (${shift})`);
    res.json({ status: 'success', data: newSbar });
  });

  app.post('/api/sbar-handoffs/sign', (req, res) => {
    const { sbarId, receiverNurse } = req.body;
    const sbar = sbarHandoffsList.find(s => s.id === sbarId);
    if (!sbar) return res.status(404).json({ error: 'SBAR handoff not found' });

    sbar.receiverNurse = receiverNurse;
    sbar.signedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    addAuditLog(receiverNurse, 'nurse', 'SIGN_HANDOFF', 'shift_handoffs', sbarId, undefined, `Signed by receiver nurse: ${receiverNurse}`);
    res.json({ status: 'success', data: sbar });
  });

  // AI Assistant Route: Gemini Powered SBAR Generator
  app.post('/api/ai/sbar-generate', async (req, res) => {
    const { patientId } = req.body;
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });

    const vitals = vitalSignsList.filter(v => v.patientId === patientId).slice(0, 4);
    const infs = infusionsList.filter(i => i.patientId === patientId && i.status === 'Running');
    const resps = respiratoryList.filter(r => r.patientId === patientId).slice(0, 2);
    const ltds = linesDrainsList.filter(l => l.patientId === patientId && l.status === 'Active');

    try {
      const ai = getGeminiClient();
      const prompt = `
คุณคือพยาบาลวิชาชีพผู้เชี่ยวชาญการดูแลผู้ป่วยวิกฤต (ICU Specialist Nurse) กรุณาสรุปรายงานส่งเวรในรูปแบบ SBAR (Situation, Background, Assessment, Recommendation) เป็นภาษาไทยอย่างเป็นทางการและถูกต้องตามหลักการพยาบาลวิกฤต โดยสรุปจากข้อมูลผู้ป่วยจริงดังนี้:

ข้อมูลผู้ป่วย:
- ชื่อ: ${patient.name} อายุ ${patient.age} ปี เพศ ${patient.gender} Bed: ${patient.bedNumber} HN: ${patient.hn} AN: ${patient.an}
- Admitting Diagnosis: ${patient.admittingDiagnosis}
- แพ้ยา: ${patient.allergies.join(', ')}
- Code Status: ${patient.codeStatus} | Isolation: ${patient.isolation}
- น้ำหนัก: ${patient.weightKg} kg

สัญญาณชีพล่าสุด:
${vitals.map(v => `- เวลา ${v.recordedAt}: HR ${v.hr} bpm, BP ${v.sbp}/${v.dbp} (MAP ${v.map}), RR ${v.rr}, SpO2 ${v.spo2}%, Temp ${v.temperature}°C`).join('\n')}

การรักษาทางระบบการหายใจ/เครื่องช่วยหายใจ:
${resps.map(r => `- Device: ${r.oxygenDevice}, Mode: ${r.ventMode || '-'}, FiO2: ${r.fio2}%, PEEP: ${r.peep || '-'}, TV: ${r.tidalVolume || '-'}`).join('\n')}

ยารวมถึง Continuous Infusion ที่ได้รับอยู่:
${infs.map(i => `- ${i.medicationName}: Rate ${i.rateMlHr} ml/hr (${i.dose} ${i.unit}) Conc: ${i.concentration}`).join('\n')}

อุปกรณ์และสายต่างๆ (Lines/Tubes/Drains):
${ltds.map(l => `- ${l.type} (${l.size}) @ ${l.site}`).join('\n')}

ตอบเป็น JSON object รูปแบบดังนี้:
{
  "situation": "ข้อความสรุป Situation",
  "background": "ข้อความสรุป Background",
  "assessment": "ข้อความสรุป Assessment",
  "recommendation": "ข้อความสรุป Recommendation",
  "watchList": "ข้อความสิ่งที่ต้องเฝ้าระวังพิเศษ"
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const jsonText = response.text || '{}';
      const parsed = JSON.parse(jsonText);
      res.json({ status: 'success', data: parsed });
    } catch (err: any) {
      console.error('Gemini SBAR Error:', err);
      // Fallback response if API key is not configured or error occurs
      res.json({
        status: 'success',
        data: {
          situation: `ผู้ป่วย ${patient.name} เตียง ${patient.bedNumber} รับไว้ด้วย ${patient.admittingDiagnosis}`,
          background: `HN ${patient.hn} AN ${patient.an} โรคประจำตัว/ข้อควรระวัง: แพ้ยา ${patient.allergies.join(', ')} Code status: ${patient.codeStatus}`,
          assessment: `สัญญาณชีพล่าสุด MAP ${vitals[0]?.map || 65} mmHg, SpO2 ${vitals[0]?.spo2 || 98}%, Temp ${vitals[0]?.temperature || 37.0}°C ได้รับยาทางหลอดเลือดดำ ${infs.map(i => i.medicationName).join(', ') || 'ไม่มี'}`,
          recommendation: `1. เฝ้าระวังสัญญาณชีพและค่าวิตกวิกฤต\n2. ติดตาม Fluid balance และ Urine output\n3. ดูแลอุปกรณ์ทางเดินหายใจและสายต่างๆ ให้พร้อมใช้งาน`,
          watchList: `เฝ้าระวังความดันโลหิตและภาวะแทรกซ้อนทางระบบหายใจ`
        }
      });
    }
  });

  // Critical Alerts
  app.get('/api/alerts', (req, res) => {
    res.json({ status: 'success', data: criticalAlertsList });
  });

  app.post('/api/alerts/acknowledge', (req, res) => {
    const { alertId, acknowledgedBy, actionTaken } = req.body;
    const alert = criticalAlertsList.find(a => a.id === alertId);
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    alert.status = 'acknowledged';
    alert.acknowledgedBy = acknowledgedBy || 'Nurse';
    alert.acknowledgedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    alert.actionTaken = actionTaken || 'Acknowledged and monitored';

    addAuditLog(acknowledgedBy || 'Nurse', 'nurse', 'ACKNOWLEDGE', 'alert_events', alertId, undefined, `Acknowledged ${alert.alertType} alert: ${actionTaken}`);
    res.json({ status: 'success', data: alert });
  });

  // Audit Logs
  app.get('/api/audit-logs', (req, res) => {
    res.json({ status: 'success', data: auditLogsList });
  });

  // Google Apps Script Source Generator Endpoint
  app.get('/api/google-script', (req, res) => {
    const scriptCode = `/**
 * Google Apps Script Backend for ICU Patient Flowsheet & Assessment System
 * ฐานข้อมูล Google Sheets + Web App API สำหรับระบบติดตามอาการผู้ป่วยวิกฤต
 * 
 * วิธีการติดตั้ง:
 * 1. สร้าง Google Sheets ใหม่
 * 2. ไปที่ Extensions -> Apps Script
 * 3. วางโค้ดนี้ทั้งหมดลงใน Code.gs
 * 4. กด Deploy -> New deployment -> Select type: Web App
 * 5. Execute as: Me, Who has access: Anyone
 * 6. คัดลอก Web App URL มาใส่ในระบบบันทึกข้อมูล
 */

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "online",
    system: "ICU Patient Monitoring System Backend",
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var requestData = JSON.parse(e.postData.contents);
    var action = requestData.action;
    var sheet = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === "RECORD_VITALS") {
      var vitalSheet = getOrCreateSheet(sheet, "VitalSigns");
      vitalSheet.appendRow([
        new Date(),
        requestData.patientId,
        requestData.bedNumber,
        requestData.recordedBy,
        requestData.hr,
        requestData.sbp,
        requestData.dbp,
        requestData.map,
        requestData.rr,
        requestData.spo2,
        requestData.temperature,
        requestData.painScore,
        requestData.bloodGlucose || ""
      ]);
      return responseJSON({ status: "success", message: "บันทึก Vital Signs สำเร็จ" });
    }
    
    if (action === "RECORD_HANDOFF") {
      var handoffSheet = getOrCreateSheet(sheet, "SBARHandoffs");
      handoffSheet.appendRow([
        new Date(),
        requestData.patientId,
        requestData.shift,
        requestData.senderNurse,
        requestData.situation,
        requestData.background,
        requestData.assessment,
        requestData.recommendation,
        requestData.watchList
      ]);
      return responseJSON({ status: "success", message: "บันทึกส่งเวร SBAR สำเร็จ" });
    }

    return responseJSON({ status: "error", message: "Invalid action" });
  } catch (err) {
    return responseJSON({ status: "error", message: err.toString() });
  }
}

function getOrCreateSheet(ss, sheetName) {
  var s = ss.getSheetByName(sheetName);
  if (!s) {
    s = ss.insertSheet(sheetName);
    if (sheetName === "VitalSigns") {
      s.appendRow(["Timestamp", "Patient ID", "Bed", "Recorded By", "HR", "SBP", "DBP", "MAP", "RR", "SpO2", "Temp", "Pain", "Glucose"]);
    } else if (sheetName === "SBARHandoffs") {
      s.appendRow(["Timestamp", "Patient ID", "Shift", "Sender Nurse", "Situation", "Background", "Assessment", "Recommendation", "WatchList"]);
    }
  }
  return s;
}

function responseJSON(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
`;

    res.json({
      status: 'success',
      code: scriptCode,
      instructions: [
        "1. เปิด Google Sheets ของโรงพยาบาล/หน่วยงาน",
        "2. ไปที่เมนู 'ส่วนขยาย' (Extensions) -> 'Apps Script'",
        "3. วางโค้ดภาษา Apps Script ที่ระบบเตรียมไว้ให้ลงใน Code.gs",
        "4. กดเมนู 'ทำให้ใช้งานได้' (Deploy) -> 'การทำให้ใช้งานได้ใหม่' (New deployment)",
        "5. เลือกประเภท: เว็บแอป (Web App)",
        "6. ตั้งค่า สิทธิ์การเข้าถึง (Who has access) เป็น 'ทุกคน' (Anyone)",
        "7. คัดลอก URL ของ Web App มาใช้ในระบบเพื่อเชื่อมโยงฐานข้อมูล Google Sheets"
      ]
    });
  });

  // Serve Vite in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
