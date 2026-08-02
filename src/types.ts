export type UserRole = 
  | 'admin' 
  | 'head_nurse' 
  | 'nurse' 
  | 'doctor' 
  | 'pharmacist' 
  | 'rt' 
  | 'auditor';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  licenseNumber?: string;
  department: string;
}

export type CodeStatus = 'Full Code' | 'DNR' | 'DNI' | 'Limited Intervention';
export type SeverityLevel = 'Critically Ill' | 'Unstable' | 'Stable';
export type RecordStatus = 'active' | 'void' | 'edited';

export interface Patient {
  id: string;
  hn: string;
  an: string;
  name: string;
  age: number;
  gender: 'ชาย' | 'หญิง';
  bedNumber: string; // e.g. "Bed 01"
  ward: string; // e.g. "ICU 1", "ER Resus", "Stroke Unit"
  admitDate: string;
  admittingDiagnosis: string;
  attendingPhysician: string;
  primaryNurse: string;
  allergies: string[];
  codeStatus: CodeStatus;
  isolation: string; // e.g. "Droplet Precaution", "Contact Precaution", "None"
  severity: SeverityLevel;
  weightKg: number;
  heightCm: number;
}

export interface VitalSigns {
  id: string;
  patientId: string;
  recordedAt: string; // ISO string or time string
  recordedBy: string;
  hr: number; // bpm
  sbp: number; // mmHg
  dbp: number; // mmHg
  map: number; // calculated (SBP + 2*DBP)/3
  rr: number; // /min
  spo2: number; // %
  temperature: number; // Celsius
  painScore: number; // 0-10
  bloodGlucose?: number; // mg/dL
  status: RecordStatus;
  voidReason?: string;
}

export interface NeuroAssessment {
  id: string;
  patientId: string;
  recordedAt: string;
  recordedBy: string;
  gcsEye: number; // 1-4
  gcsVerbal: number; // 1-5 (or T for Intubated)
  gcsMotor: number; // 1-6
  gcsTotal: number;
  pupilSizeLeft: number; // mm
  pupilReactionLeft: 'Prompt' | 'Sluggish' | 'Fixed';
  pupilSizeRight: number; // mm
  pupilReactionRight: 'Prompt' | 'Sluggish' | 'Fixed';
  motorPower: string; // e.g. "Grade 5/5 all limbs"
  rassScore: number; // -5 to +4
  deliriumCam: 'Positive' | 'Negative' | 'Unassessable';
}

export interface RespiratoryAssessment {
  id: string;
  patientId: string;
  recordedAt: string;
  recordedBy: string;
  oxygenDevice: 'Room Air' | 'Nasal Cannula' | 'Mask with Reservoir' | 'High Flow Nasal Cannula' | 'Ventilator (ETT)' | 'Tracheostomy';
  flowRateLmin?: number;
  fio2: number; // % (21-100)
  ventMode?: 'A/C VC' | 'A/C PC' | 'SIMV' | 'PSV' | 'CPAP' | 'BiPAP';
  peep?: number; // cmH2O
  tidalVolume?: number; // ml
  rrSetting?: number;
  pressureSupport?: number; // cmH2O
  peakPressure?: number; // cmH2O
  plateauPressure?: number; // cmH2O
  secretionColor?: 'Clear' | 'White' | 'Yellow' | 'Green' | 'Bloody';
  secretionAmount?: 'Scanty' | 'Moderate' | 'Profuse';
  cuffPressure?: number; // cmH2O
}

export interface CardiovascularAssessment {
  id: string;
  patientId: string;
  recordedAt: string;
  recordedBy: string;
  rhythm: 'Sinus Rhythm' | 'Sinus Tachycardia' | 'Atrial Fibrillation' | 'Atrial Flutter' | 'Paced' | 'VT/VF';
  perfusion: 'Warm & Dry' | 'Cold & Clammy' | 'Mottled';
  capillaryRefillSec: number;
  edemaGrade: 'Absent' | 'Trace' | '1+' | '2+' | '3+' | '4+';
}

export interface TitrationLog {
  id: string;
  timestamp: string;
  nurseName: string;
  oldRate: number;
  newRate: number;
  unit: string;
  mapBefore?: number;
  mapAfter?: number;
  rassBefore?: number;
  rassAfter?: number;
  reason: string;
}

export interface InfusionRecord {
  id: string;
  patientId: string;
  medicationName: string;
  dose: number;
  unit: string; // e.g., "mcg/kg/min", "units/hr", "mg/hr"
  rateMlHr: number;
  concentration: string; // e.g., "4 mg in 50 ml D5W"
  route: string; // e.g. "CVC - Distal"
  startTime: string;
  stopTime?: string;
  status: 'Running' | 'Paused' | 'Stopped';
  isHighAlert: boolean;
  doubleCheckedBy?: string;
  titrationLogs: TitrationLog[];
}

export type IntakeCategory = 'IV Fluid' | 'Blood Product' | 'Enteral Feeding' | 'Oral Intake' | 'IV Medication';
export type OutputCategory = 'Urine' | 'Surgical Drain' | 'NG Tube' | 'Emesis' | 'Blood Loss' | 'Stool';

export interface IntakeOutputRecord {
  id: string;
  patientId: string;
  recordedAt: string;
  type: 'intake' | 'output';
  category: IntakeCategory | OutputCategory;
  sourceName: string; // e.g., "0.9% NaCl", "Foley Catheter", "Jackson-Pratt Drain"
  volumeMl: number;
  shift: 'เช้า' | 'บ่าย' | 'ดึก';
  recordedBy: string;
}

export interface FluidBalanceSummary {
  patientId: string;
  date: string;
  morningIntake: number;
  morningOutput: number;
  afternoonIntake: number;
  afternoonOutput: number;
  nightIntake: number;
  nightOutput: number;
  total24hIntake: number;
  total24hOutput: number;
  balance24h: number;
  cumulativeBalance: number;
  urineTotal24h: number;
  urineMlKgHr: number;
}

export interface LineTubeDrain {
  id: string;
  patientId: string;
  type: 'ETT' | 'Tracheostomy' | 'Central Line' | 'Arterial Line' | 'Foley Catheter' | 'NG Tube' | 'Chest Tube' | 'Surgical Drain' | 'Peripheral IV';
  site: string; // e.g., "Oral - Fix 22 cm", "Right Internal Jugular", "Left Radial"
  size: string; // e.g., "7.5 Fr", "7 Fr Triple Lumen", "16 Fr"
  insertionDate: string;
  dressingDate: string;
  status: 'Active' | 'Removed';
  notes?: string;
}

export interface NursingAssessment {
  id: string;
  patientId: string;
  shift: 'เช้า' | 'บ่าย' | 'ดึก';
  assessedAt: string;
  assessedBy: string;
  airway: string;
  breathing: string;
  circulation: string;
  disability: string;
  exposure: string;
  bradenScore: number; // 6-23 (High risk <= 12)
  fallRiskScore: number;
  sepsisScreening: 'Negative' | 'Possible Sepsis' | 'Septic Shock Alert';
  nursingDiagnosis: string[];
  intervention: string;
  evaluation: string;
}

export interface HandoffTask {
  id: string;
  text: string;
  completed: boolean;
  assignedRole?: string;
}

export interface SBARHandoff {
  id: string;
  patientId: string;
  shift: 'เช้า' | 'บ่าย' | 'ดึก';
  shiftDate: string;
  senderNurse: string;
  receiverNurse?: string;
  signedAt?: string;
  situation: string;
  background: string;
  assessment: string;
  recommendation: string;
  pendingTasks: HandoffTask[];
  watchList: string;
  isAiGenerated?: boolean;
}

export interface CriticalAlert {
  id: string;
  patientId: string;
  patientName: string;
  bedNumber: string;
  alertType: 'Hypotension' | 'Desaturation' | 'High Fever' | 'Low Urine Output' | 'High Peak Pressure' | 'Tachycardia' | 'RASS Change' | 'Critical Lab';
  severity: 'critical' | 'warning' | 'info';
  triggerValue: string;
  threshold: string;
  createdAt: string;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  actionTaken?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: 'CREATE' | 'UPDATE' | 'VOID' | 'ACKNOWLEDGE' | 'SIGN_HANDOFF';
  tableName: string;
  recordId: string;
  oldValue?: string;
  newValue?: string;
  editReason?: string;
}
