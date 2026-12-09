import type { RequestType, WorkflowDefinition, RequestStepInstance } from '../types/trackit';

export const WORKFLOW_DEFINITIONS: Record<RequestType, WorkflowDefinition> = {
  certificate: {
    type: 'certificate',
    label: 'Certificate',
    shortLabel: 'Certificate',
    description: 'Transcripts, migration, provisional degree & conduct certificates',
    escalationTarget: 'Dean of Academics',
    steps: [
      { id: 'submitted', label: 'Request Submitted', ownerRole: 'Student', defaultOwnerName: 'You', slaHours: 1 },
      { id: 'mentor', label: 'Class Mentor Verification', ownerRole: 'Class Mentor', defaultOwnerName: 'Prof. Kavitha Rao', slaHours: 12 },
      { id: 'hod', label: 'HOD Endorsement', ownerRole: 'Head of Department', defaultOwnerName: 'Dr. Arvind Nair', slaHours: 24 },
      { id: 'registrar', label: 'Registrar & Seal', ownerRole: 'Registrar Office', defaultOwnerName: 'Academic Office', slaHours: 24 },
    ],
  },
  gate_pass: {
    type: 'gate_pass',
    label: 'Gate Pass',
    shortLabel: 'Gate Pass',
    description: 'Day-out, weekend & emergency campus exit passes',
    escalationTarget: 'Chief Warden',
    steps: [
      { id: 'submitted', label: 'Pass Requested', ownerRole: 'Student', defaultOwnerName: 'You', slaHours: 1 },
      { id: 'warden', label: 'Hostel Warden Approval', ownerRole: 'Hostel Warden', defaultOwnerName: 'Ramesh Kulkarni', slaHours: 4 },
      { id: 'security', label: 'QR Gate Pass Issued', ownerRole: 'Campus Security', defaultOwnerName: 'Main Gate Desk', slaHours: 2 },
    ],
  },
  grievance: {
    type: 'grievance',
    label: 'Grievance',
    shortLabel: 'Grievance',
    description: 'Academic, facility, mess or administrative escalations',
    escalationTarget: 'Ombudsperson & Dean Student Affairs',
    steps: [
      { id: 'submitted', label: 'Ticket Logged', ownerRole: 'Student', defaultOwnerName: 'You', slaHours: 1 },
      { id: 'nodal', label: 'Nodal Officer Triage', ownerRole: 'Nodal Officer', defaultOwnerName: 'Meera Iyer', slaHours: 12 },
      { id: 'committee', label: 'Grievance Cell Review', ownerRole: 'Grievance Committee', defaultOwnerName: 'Student Welfare Cell', slaHours: 48 },
      { id: 'resolution', label: 'Final Resolution', ownerRole: 'Dean Student Affairs', defaultOwnerName: 'Dr. S. Venkatesh', slaHours: 24 },
    ],
  },
  bonafide: {
    type: 'bonafide',
    label: 'Bonafide / Letters',
    shortLabel: 'Bonafide',
    description: 'Bank loan, passport, internship & visa bonafide letters',
    escalationTarget: 'Registrar Office',
    steps: [
      { id: 'submitted', label: 'Request Submitted', ownerRole: 'Student', defaultOwnerName: 'You', slaHours: 1 },
      { id: 'accounts', label: 'Fee Clearance Check', ownerRole: 'Accounts Office', defaultOwnerName: 'Accounts Office', slaHours: 16 },
      { id: 'registrar', label: 'Letter Signed & Ready', ownerRole: 'Registrar Desk', defaultOwnerName: 'Registrar Desk', slaHours: 12 },
    ],
  },
  hostel: {
    type: 'hostel',
    label: 'Hostel',
    shortLabel: 'Hostel',
    description: 'Room change, maintenance, mess rebate & visitor requests',
    escalationTarget: 'Chief Warden',
    steps: [
      { id: 'submitted', label: 'Request Logged', ownerRole: 'Student', defaultOwnerName: 'You', slaHours: 1 },
      { id: 'caretaker', label: 'Block Caretaker Check', ownerRole: 'Block Caretaker', defaultOwnerName: 'Suresh Babu', slaHours: 12 },
      { id: 'warden', label: 'Chief Warden Approval', ownerRole: 'Chief Warden', defaultOwnerName: 'Dr. Priya Menon', slaHours: 24 },
    ],
  },
  no_dues: {
    type: 'no_dues',
    label: 'No-Dues',
    shortLabel: 'No-Dues',
    description: 'Semester-end, graduation & transfer clearance',
    escalationTarget: 'Finance Officer',
    steps: [
      { id: 'submitted', label: 'Clearance Initiated', ownerRole: 'Student', defaultOwnerName: 'You', slaHours: 1 },
      { id: 'library', label: 'Library Clearance', ownerRole: 'Central Library', defaultOwnerName: 'Chief Librarian', slaHours: 16 },
      { id: 'lab', label: 'Department Lab Clearance', ownerRole: 'Lab In-charge', defaultOwnerName: 'CSE Lab Desk', slaHours: 16 },
      { id: 'accounts', label: 'Accounts & Deposit Refund', ownerRole: 'Accounts Office', defaultOwnerName: 'Accounts Office', slaHours: 24 },
    ],
  },
};

export const REQUEST_TYPE_LIST: WorkflowDefinition[] = Object.values(WORKFLOW_DEFINITIONS);

export function createInitialSteps(type: RequestType, createdAt: number): RequestStepInstance[] {
  const def = WORKFLOW_DEFINITIONS[type];
  return def.steps.map((step, index) => {
    if (index === 0) {
      return {
        id: step.id,
        label: step.label,
        ownerRole: step.ownerRole,
        ownerName: step.defaultOwnerName,
        slaHours: step.slaHours,
        state: 'completed',
        enteredAt: createdAt,
        completedAt: createdAt,
        note: 'Submitted via TrackIt mobile app',
      };
    }
    if (index === 1) {
      return {
        id: step.id,
        label: step.label,
        ownerRole: step.ownerRole,
        ownerName: step.defaultOwnerName,
        slaHours: step.slaHours,
        state: 'current',
        enteredAt: createdAt,
      };
    }
    return {
      id: step.id,
      label: step.label,
      ownerRole: step.ownerRole,
      ownerName: step.defaultOwnerName,
      slaHours: step.slaHours,
      state: 'upcoming',
    };
  });
}
