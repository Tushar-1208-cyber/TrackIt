export type RequestType =
  | 'certificate'
  | 'gate_pass'
  | 'grievance'
  | 'bonafide'
  | 'hostel'
  | 'no_dues';

export type RequestStatus =
  | 'submitted'
  | 'in_review'
  | 'needs_action'
  | 'approved'
  | 'rejected'
  | 'escalated';

export type StepState = 'completed' | 'current' | 'upcoming' | 'needs_action' | 'rejected' | 'escalated';

export interface WorkflowStepDef {
  id: string;
  label: string;
  ownerRole: string;
  defaultOwnerName: string;
  slaHours: number;
}

export interface WorkflowDefinition {
  type: RequestType;
  label: string;
  shortLabel: string;
  description: string;
  escalationTarget: string;
  steps: WorkflowStepDef[];
}

export interface RequestStepInstance {
  id: string;
  label: string;
  ownerRole: string;
  ownerName: string;
  slaHours: number;
  state: StepState;
  enteredAt?: number; // epoch ms
  completedAt?: number; // epoch ms
  note?: string;
  lastRemindedAt?: number; // epoch ms
}

export interface RequestMessage {
  id: string;
  senderRole: 'student' | 'staff' | 'system';
  senderName: string;
  text: string;
  timestamp: number;
}

export interface InternalNote {
  id: string;
  author: string;
  text: string;
  timestamp: number;
}

export interface StudentInfo {
  id: string;
  name: string;
  usn: string;
  program: string;
  semester: string;
  email: string;
  hostelBlock?: string;
}

export interface ServiceRequest {
  id: string;
  type: RequestType;
  title: string;
  status: RequestStatus;
  student: StudentInfo;
  createdAt: number;
  updatedAt: number;
  details: Record<string, string>;
  attachments: string[];
  steps: RequestStepInstance[];
  messages: RequestMessage[];
  internalNotes: InternalNote[];
  rejectionReason?: string;
  escalationReason?: string;
  escalatedTo?: string;
  qrPassCode?: string;
  certificateDownloadReady?: boolean;
}

export interface NotificationItem {
  id: string;
  requestId: string;
  requestTitle: string;
  requestType: RequestType;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  actionable: boolean;
  priority: 'high' | 'normal' | 'low';
  collapsedCount?: number;
}
