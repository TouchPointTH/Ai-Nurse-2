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
} from '../types';

export const initialPatients: Patient[] = [
  {
    id: 'p-001',
    hn: '67-104928',
    an: '69-002814',
    name: 'นายสมชาย ใจมั่นคง',
    age: 62,
    gender: 'ชาย',
    bedNumber: 'Bed 01',
    ward: 'ICU 1',
    admitDate: '2026-08-01 02:30',
    admittingDiagnosis: 'Septic Shock 2ndary to Community-Acquired Pneumonia',
    attendingPhysician: 'นพ.ประวิทย์ สุขเจริญ (Infectious & Critical Care)',
    primaryNurse: 'พว.สุดารัตน์ ศรีวิไล',
    allergies: ['Penicillin (Anaphylaxis)'],
    codeStatus: 'Full Code',
    isolation: 'Contact Precaution',
    severity: 'Critically Ill',
    weightKg: 65,
    heightCm: 168
  },
  {
    id: 'p-002',
    hn: '67-083921',
    an: '69-002815',
    name: 'นางสมศรี เด่นนภา',
    age: 48,
    gender: 'หญิง',
    bedNumber: 'Bed 02',
    ward: 'ICU 1',
    admitDate: '2026-08-01 05:15',
    admittingDiagnosis: 'Severe TBI with Subdural Hematoma s/p Decompressive Crainectomy',
    attendingPhysician: 'นพ.ธนกฤต ศิริสวัสดิ์ (Neurosurgery)',
    primaryNurse: 'พว.สุพรรษา มีสุข',
    allergies: ['ไม่มีประวัติแพ้ยา'],
    codeStatus: 'Full Code',
    isolation: 'None',
    severity: 'Critically Ill',
    weightKg: 58,
    heightCm: 155
  },
  {
    id: 'p-003',
    hn: '67-112049',
    an: '69-002816',
    name: 'นายวิชัย เลิศวิทยา',
    age: 71,
    gender: 'ชาย',
    bedNumber: 'Bed 03',
    ward: 'ICU 1',
    admitDate: '2026-07-31 18:40',
    admittingDiagnosis: 'Severe ARDS with Acute Respiratory Failure',
    attendingPhysician: 'พญ.ชลธิชา นิมิตรกุล (Pulmonologist)',
    primaryNurse: 'พว.สุดารัตน์ ศรีวิไล',
    allergies: ['Sulfa drugs'],
    codeStatus: 'Full Code',
    isolation: 'Droplet Precaution',
    severity: 'Critically Ill',
    weightKg: 72,
    heightCm: 172
  },
  {
    id: 'p-004',
    hn: '67-094112',
    an: '69-002817',
    name: 'นางมาลี วงศ์สว่าง',
    age: 55,
    gender: 'หญิง',
    bedNumber: 'Bed 04',
    ward: 'ICU 1',
    admitDate: '2026-08-01 10:00',
    admittingDiagnosis: 'Acute STEMI s/p Primary PCI to LAD with Cardiogenic Shock',
    attendingPhysician: 'นพ.กิตติพงษ์ เจริญทรัพย์ (Cardiologist)',
    primaryNurse: 'พว.สุพรรษา มีสุข',
    allergies: ['Aspirin (Bronchospasm)'],
    codeStatus: 'Full Code',
    isolation: 'None',
    severity: 'Unstable',
    weightKg: 60,
    heightCm: 160
  },
  {
    id: 'p-005',
    hn: '67-038192',
    an: '69-002818',
    name: 'นายบุญมี แก้วตา',
    age: 79,
    gender: 'ชาย',
    bedNumber: 'Bed 05',
    ward: 'ICU 1',
    admitDate: '2026-07-30 14:20',
    admittingDiagnosis: 'Acute Kidney Injury on top CKD with Hyperkalemia & Pulmonary Edema',
    attendingPhysician: 'นพ.สมเกียรติ รักไทย (Nephrologist)',
    primaryNurse: 'พว.สุดารัตน์ ศรีวิไล',
    allergies: ['ไม่มีประวัติแพ้ยา'],
    codeStatus: 'DNR',
    isolation: 'None',
    severity: 'Stable',
    weightKg: 70,
    heightCm: 165
  }
];

export const initialVitalSigns: VitalSigns[] = [
  // Patient 1
  {
    id: 'vs-101',
    patientId: 'p-001',
    recordedAt: '2026-08-01 08:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    hr: 115,
    sbp: 88,
    dbp: 52,
    map: 64,
    rr: 24,
    spo2: 94,
    temperature: 38.6,
    painScore: 2,
    bloodGlucose: 168,
    status: 'active'
  },
  {
    id: 'vs-102',
    patientId: 'p-001',
    recordedAt: '2026-08-01 09:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    hr: 108,
    sbp: 92,
    dbp: 56,
    map: 68,
    rr: 22,
    spo2: 96,
    temperature: 38.3,
    painScore: 1,
    bloodGlucose: 154,
    status: 'active'
  },
  {
    id: 'vs-103',
    patientId: 'p-001',
    recordedAt: '2026-08-01 10:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    hr: 102,
    sbp: 98,
    dbp: 60,
    map: 73,
    rr: 20,
    spo2: 97,
    temperature: 37.9,
    painScore: 0,
    bloodGlucose: 142,
    status: 'active'
  },
  {
    id: 'vs-104',
    patientId: 'p-001',
    recordedAt: '2026-08-01 11:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    hr: 98,
    sbp: 104,
    dbp: 64,
    map: 77,
    rr: 18,
    spo2: 98,
    temperature: 37.5,
    painScore: 0,
    status: 'active'
  },

  // Patient 2
  {
    id: 'vs-201',
    patientId: 'p-002',
    recordedAt: '2026-08-01 08:00',
    recordedBy: 'พว.สุพรรษา มีสุข',
    hr: 78,
    sbp: 135,
    dbp: 82,
    map: 100,
    rr: 16,
    spo2: 99,
    temperature: 37.1,
    painScore: 0,
    status: 'active'
  },
  {
    id: 'vs-202',
    patientId: 'p-002',
    recordedAt: '2026-08-01 10:00',
    recordedBy: 'พว.สุพรรษา มีสุข',
    hr: 82,
    sbp: 142,
    dbp: 88,
    map: 106,
    rr: 16,
    spo2: 98,
    temperature: 37.4,
    painScore: 0,
    status: 'active'
  }
];

export const initialNeuroAssessments: NeuroAssessment[] = [
  {
    id: 'neuro-1',
    patientId: 'p-001',
    recordedAt: '2026-08-01 08:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    gcsEye: 1,
    gcsVerbal: 1,
    gcsMotor: 4,
    gcsTotal: 6,
    pupilSizeLeft: 3,
    pupilReactionLeft: 'Prompt',
    pupilSizeRight: 3,
    pupilReactionRight: 'Prompt',
    motorPower: 'Withdraws to pain',
    rassScore: -3,
    deliriumCam: 'Unassessable'
  },
  {
    id: 'neuro-2',
    patientId: 'p-002',
    recordedAt: '2026-08-01 08:00',
    recordedBy: 'พว.สุพรรษา มีสุข',
    gcsEye: 1,
    gcsVerbal: 1,
    gcsMotor: 2,
    gcsTotal: 4,
    pupilSizeLeft: 4,
    pupilReactionLeft: 'Sluggish',
    pupilSizeRight: 2,
    pupilReactionRight: 'Prompt',
    motorPower: 'Extensor posturing',
    rassScore: -4,
    deliriumCam: 'Unassessable'
  }
];

export const initialRespiratoryAssessments: RespiratoryAssessment[] = [
  {
    id: 'resp-1',
    patientId: 'p-001',
    recordedAt: '2026-08-01 08:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    oxygenDevice: 'Ventilator (ETT)',
    fio2: 50,
    ventMode: 'A/C PC',
    peep: 8,
    tidalVolume: 420,
    rrSetting: 18,
    pressureSupport: 0,
    peakPressure: 24,
    plateauPressure: 21,
    secretionColor: 'Yellow',
    secretionAmount: 'Moderate',
    cuffPressure: 26
  },
  {
    id: 'resp-2',
    patientId: 'p-003',
    recordedAt: '2026-08-01 08:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    oxygenDevice: 'Ventilator (ETT)',
    fio2: 70,
    ventMode: 'A/C VC',
    peep: 12,
    tidalVolume: 380,
    rrSetting: 22,
    pressureSupport: 0,
    peakPressure: 32,
    plateauPressure: 28,
    secretionColor: 'White',
    secretionAmount: 'Profuse',
    cuffPressure: 28
  }
];

export const initialCardiovascularAssessments: CardiovascularAssessment[] = [
  {
    id: 'cv-1',
    patientId: 'p-001',
    recordedAt: '2026-08-01 08:00',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล',
    rhythm: 'Sinus Tachycardia',
    perfusion: 'Warm & Dry',
    capillaryRefillSec: 2,
    edemaGrade: '1+'
  }
];

export const initialInfusions: InfusionRecord[] = [
  {
    id: 'inf-101',
    patientId: 'p-001',
    medicationName: 'Norepinephrine (Levophed)',
    dose: 0.12,
    unit: 'mcg/kg/min',
    rateMlHr: 5.8,
    concentration: '8 mg in 250 ml D5W (32 mcg/ml)',
    route: 'Central Line (Lumen 1)',
    startTime: '2026-08-01 03:00',
    status: 'Running',
    isHighAlert: true,
    doubleCheckedBy: 'พว.สุพรรษา มีสุข',
    titrationLogs: [
      {
        id: 't-1',
        timestamp: '2026-08-01 08:30',
        nurseName: 'พว.สุดารัตน์ ศรีวิไล',
        oldRate: 7.2,
        newRate: 5.8,
        unit: 'ml/hr (0.12 mcg/kg/min)',
        mapBefore: 62,
        mapAfter: 68,
        reason: 'MAP ถึงเป้าหมาย > 65 mmHg จึงลดขนาดยาลง'
      }
    ]
  },
  {
    id: 'inf-102',
    patientId: 'p-001',
    medicationName: 'Fentanyl Infusion',
    dose: 50,
    unit: 'mcg/hr',
    rateMlHr: 2.5,
    concentration: '1,000 mcg in 50 ml NSS (20 mcg/ml)',
    route: 'Peripheral IV',
    startTime: '2026-08-01 03:00',
    status: 'Running',
    isHighAlert: true,
    doubleCheckedBy: 'พว.สุพรรษา มีสุข',
    titrationLogs: []
  },
  {
    id: 'inf-201',
    patientId: 'p-002',
    medicationName: 'Propofol 1%',
    dose: 20,
    unit: 'mcg/kg/min',
    rateMlHr: 7.0,
    concentration: '10 mg/ml (500 mg in 50 ml)',
    route: 'CVC - Medial',
    startTime: '2026-08-01 06:00',
    status: 'Running',
    isHighAlert: true,
    doubleCheckedBy: 'พว.สุดารัตน์ ศรีวิไล',
    titrationLogs: []
  }
];

export const initialIntakeOutput: IntakeOutputRecord[] = [
  {
    id: 'io-1',
    patientId: 'p-001',
    recordedAt: '2026-08-01 06:00',
    type: 'intake',
    category: 'IV Fluid',
    sourceName: 'Acetar (Ringer Acetate)',
    volumeMl: 500,
    shift: 'ดึก',
    recordedBy: 'พว.สมใจ แก้วกาญจน์'
  },
  {
    id: 'io-2',
    patientId: 'p-001',
    recordedAt: '2026-08-01 06:00',
    type: 'output',
    category: 'Urine',
    sourceName: 'Foley Catheter',
    volumeMl: 280,
    shift: 'ดึก',
    recordedBy: 'พว.สมใจ แก้วกาญจน์'
  },
  {
    id: 'io-3',
    patientId: 'p-001',
    recordedAt: '2026-08-01 09:00',
    type: 'intake',
    category: 'IV Medication',
    sourceName: 'Norepinephrine + Fentanyl + IV Antibiotics',
    volumeMl: 120,
    shift: 'เช้า',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล'
  },
  {
    id: 'io-4',
    patientId: 'p-001',
    recordedAt: '2026-08-01 09:00',
    type: 'output',
    category: 'Urine',
    sourceName: 'Foley Catheter',
    volumeMl: 110,
    shift: 'เช้า',
    recordedBy: 'พว.สุดารัตน์ ศรีวิไล'
  }
];

export const initialFluidBalance: FluidBalanceSummary[] = [
  {
    patientId: 'p-001',
    date: '2026-08-01',
    morningIntake: 420,
    morningOutput: 260,
    afternoonIntake: 0,
    afternoonOutput: 0,
    nightIntake: 850,
    nightOutput: 420,
    total24hIntake: 1270,
    total24hOutput: 680,
    balance24h: 590,
    cumulativeBalance: +1450,
    urineTotal24h: 680,
    urineMlKgHr: 0.82
  }
];

export const initialLinesDrains: LineTubeDrain[] = [
  {
    id: 'ltd-1',
    patientId: 'p-001',
    type: 'ETT',
    site: 'Oral - Fix @ 21 cm',
    size: '7.5 Fr',
    insertionDate: '2026-08-01 02:45',
    dressingDate: '2026-08-01 08:00',
    status: 'Active',
    notes: 'Cuff pressure 26 cmH2O, Position verified by CXR'
  },
  {
    id: 'ltd-2',
    patientId: 'p-001',
    type: 'Central Line',
    site: 'Right Internal Jugular (RIJ)',
    size: '7 Fr Triple Lumen',
    insertionDate: '2026-08-01 03:15',
    dressingDate: '2026-08-01 03:15',
    status: 'Active',
    notes: 'Tegaderm dressing dry & intact'
  },
  {
    id: 'ltd-3',
    patientId: 'p-001',
    type: 'Foley Catheter',
    site: 'Urethra',
    size: '16 Fr with 10 ml balloon',
    insertionDate: '2026-08-01 02:30',
    dressingDate: '2026-08-01 08:00',
    status: 'Active',
    notes: 'Clear amber urine flowing freely'
  }
];

export const initialNursingAssessments: NursingAssessment[] = [
  {
    id: 'na-1',
    patientId: 'p-001',
    shift: 'เช้า',
    assessedAt: '2026-08-01 08:30',
    assessedBy: 'พว.สุดารัตน์ ศรีวิไล',
    airway: 'On ETT No. 7.5 mark 21 cm at teeth, patent, suctioning required q 2h',
    breathing: 'Ventilator A/C PC, FiO2 50%, PEEP 8, SpO2 96%, Rhonchi both lower lung fields',
    circulation: 'On Norepinephrine infusion 0.12 mcg/kg/min, MAP 68 mmHg, Warm peripheries',
    disability: 'Sedated with Fentanyl, GCS E1VTM4 (RASS -3), Pupils 3mm RTLBE',
    exposure: 'Body temp 38.3 C, Cooling blanket applied, Skin intact',
    bradenScore: 11,
    fallRiskScore: 75,
    sepsisScreening: 'Septic Shock Alert',
    nursingDiagnosis: [
      'Impaired Gas Exchange r/t alveolar capillary membrane changes',
      'Decreased Cardiac Output r/t altered vascular resistance',
      'Risk for Impaired Skin Integrity r/t immobility & edema'
    ],
    intervention: 'Maintain MAP >= 65 mmHg with Levophed titration, Monitor ABG & ventilator settings, Perform oral care with Chlorhexidine q 4h, Position turn q 2h',
    evaluation: 'MAP 68 mmHg stable, SpO2 96-98%, No new skin breakdown noted'
  }
];

export const initialSbarHandoffs: SBARHandoff[] = [
  {
    id: 'sbar-1',
    patientId: 'p-001',
    shift: 'เช้า',
    shiftDate: '2026-08-01',
    senderNurse: 'พว.สุดารัตน์ ศรีวิไล',
    receiverNurse: 'พว.สุพรรษา มีสุข',
    signedAt: '2026-08-01 16:00',
    situation: 'ผู้ป่วยชาย 62 ปี รับไว้ด้วย Septic shock 2ndary to CAP, On ETT Ventilator + Levophed infusion',
    background: 'Admit เมื่อคืน 02:30 น. โรคประจำตัว HT, DLP ประวัติแพ้ยา Penicillin (Anaphylaxis), Code status: Full Code',
    assessment: 'อาการวันนี้: ไข้ลดลงจาก 38.6 เหลือ 37.5 C, MAP ดีขึ้นลดยา Levophed จาก 0.18 เหลือ 0.12 mcg/kg/min, SpO2 98% บน FiO2 50%, Urine output 110 ml ใน 3 ชม. ล่าสุด',
    recommendation: '1. ติดตาม MAP เป้าหมาย >= 65 mmHg และ Wean Levophed ต่อหากความดันคงที่\n2. รอผล Hemoculture & Sputum Gram stain/Culture\n3. ติดตาม ABG รอบบ่ายเวลา 14:00 น.\n4. ทำ Oral care & Suction ตามข้อบ่งชี้',
    pendingTasks: [
      { id: 't-1', text: 'ส่ง ABG รอบบ่าย 14:00 น.', completed: false },
      { id: 't-2', text: 'ติดตามผล Hemoculture 2 sets', completed: false },
      { id: 't-3', text: 'ทำ Dressing Central line เข็มแรก', completed: true }
    ],
    watchList: 'เฝ้าระวังความดันตกช่วงลดขนาดยา Levophed และติดตามระดับน้ำตาลในเลือด'
  }
];

export const initialCriticalAlerts: CriticalAlert[] = [
  {
    id: 'alt-1',
    patientId: 'p-001',
    patientName: 'นายสมชาย ใจมั่นคง',
    bedNumber: 'Bed 01',
    alertType: 'Hypotension',
    severity: 'critical',
    triggerValue: 'MAP 64 mmHg',
    threshold: 'MAP < 65 mmHg',
    createdAt: '2026-08-01 08:00',
    status: 'acknowledged',
    acknowledgedBy: 'พว.สุดารัตน์ ศรีวิไล',
    acknowledgedAt: '2026-08-01 08:05',
    actionTaken: 'ปรับเพิ่มขนาดยา Levophed เป็น 0.15 mcg/kg/min และรายงานแพทย์เจ้าของไข้'
  },
  {
    id: 'alt-2',
    patientId: 'p-002',
    patientName: 'นางสมศรี เด่นนภา',
    bedNumber: 'Bed 02',
    alertType: 'RASS Change',
    severity: 'warning',
    triggerValue: 'Pupil L 4mm Sluggish / R 2mm Prompt',
    threshold: 'Pupil Asymmetry >= 2mm',
    createdAt: '2026-08-01 08:15',
    status: 'active',
    acknowledgedBy: undefined,
    actionTaken: undefined
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'aud-1',
    timestamp: '2026-08-01 08:05',
    actorName: 'พว.สุดารัตน์ ศรีวิไล',
    actorRole: 'nurse',
    action: 'CREATE',
    tableName: 'vital_signs',
    recordId: 'vs-101',
    newValue: 'HR: 115, BP: 88/52 (MAP 64), Temp: 38.6'
  },
  {
    id: 'aud-2',
    timestamp: '2026-08-01 08:30',
    actorName: 'พว.สุดารัตน์ ศรีวิไล',
    actorRole: 'nurse',
    action: 'UPDATE',
    tableName: 'infusion_records',
    recordId: 'inf-101',
    oldValue: 'Rate: 7.2 ml/hr',
    newValue: 'Rate: 5.8 ml/hr',
    editReason: 'Titrate down Levophed as MAP reached target > 65 mmHg'
  }
];
