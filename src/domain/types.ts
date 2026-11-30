export type OrgKind = 'association' | 'funder' | 'platform';
export type OrgRole = 'executive' | 'programManager' | 'projectManager' | 'executor' | 'funderExecutive' | 'funderObserver' | 'platformAdmin';
export type PartyRole = 'executor' | 'funder';

export interface Organization { id: string; name: string; kind: OrgKind; description: string; isFictional: true; color: string }
export interface User {
  id: string; displayName: string; title: string; orgId: string; orgRole: OrgRole;
  assignedProjectIds: string[]; persona: string; email: string; passHash: string;
}
export interface AccessPolicy {
  showFinance: boolean;
  evidenceKinds: EvidenceKind[]; // أنواع الأدلة المسموح للداعم برؤيتها
  showUnapprovedActivities: boolean;
  showParticipants: boolean; // كشف المشاركين بالأسماء (بعد موافقة الجمعية)
}
export interface ProjectParty {
  orgId: string; role: PartyRole; status: 'active' | 'invited' | 'declined';
  policy: AccessPolicy; representativeIds: string[]; invitedBy?: string;
}
export interface Stage { id: string; name: string; start: string; due: string }
export type ActivityStatus = 'planned' | 'submitted' | 'approved';
export interface Activity {
  id: string; projectId: string; stageId: string; type: 'workshop' | 'training';
  title: string; trainer: string; goal: string; date: string;
  targetAttendees: number; plannedHours: number;
  actualAttendees: number | null; hours: number | null; attendeeIds: number[];
  evidenceIds: string[]; notes: string; status: ActivityStatus; weight: number;
  assigneeId: string; docLagDays: number | null; source: 'manual' | 'mcp-sim'; attendeeStart: number;
  attendance: Record<number, 'present' | 'absent'>; location?: string;
  approvedBy?: string; approvedAt?: string;
}
export interface Task { id: string; projectId: string; stageId: string; activityId?: string; title: string; assigneeId: string; due: string; status: 'todo' | 'doing' | 'done' }
export type EvidenceKind = 'photo' | 'attendance' | 'survey' | 'invoice' | 'material';
export interface Evidence { id: string; projectId: string; activityId?: string; kind: EvidenceKind; title: string; audience: 'shared' | 'internal'; createdAt: string; by: string }
export interface Expense { id: string; projectId: string; title: string; category: string; amount: number; date: string; invoiceEvidenceId?: string }
export type SurveyKind = 'pre' | 'post' | 'satisfaction';
export interface Survey { id: string; projectId: string; kind: SurveyKind; n: number; score: number; date: string }
export type CheckKind = 'all_documented' | 'satisfaction_survey' | 'learning_survey' | 'photo_evidence' | 'expense_summary' | 'attendance_lists' | 'none';
export type ReqState = 'draft' | 'proposed' | 'revision_requested' | 'agreed' | 'amended';
export interface RequirementVersion { version: number; title: string; state: ReqState; at: string; by: string; note: string }
export interface Requirement {
  id: string; projectId: string; title: string; source: string; scope: 'shared' | 'funder_specific';
  partyOrgId?: string; mandatory: boolean; state: ReqState; version: number; check: CheckKind;
  history: RequirementVersion[];
}
export type RequestKind = 'comment' | 'evidence' | 'requirement' | 'amendment' | 'roster';
export type RequestState = 'open' | 'answered' | 'accepted' | 'revision_requested' | 'rejected' | 'closed';
export interface RequestMsg { id: string; by: string; text: string; at: string }
export interface RequestThread {
  id: string; projectId: string; kind: RequestKind; fromOrgId: string; toOrgId: string; title: string;
  state: RequestState; relatedActivityId?: string; relatedRequirementId?: string; owner: string; due: string;
  proposedCheck?: CheckKind; messages: RequestMsg[]; createdAt: string;
}
export interface Project {
  id: string; name: string; purpose: string; creatorOrgId: string; ownerOrgId: string; templateId: string;
  status: 'invited' | 'negotiating' | 'active' | 'closed'; start: string; end: string;
  stages: Stage[]; parties: ProjectParty[]; budget: number; demoData: true; imported?: boolean;
  targets: { workshops: number; attendance: number; beneficiaries: number; hours: number };
  registrationCode: string; registrationOpen: boolean; hub: Hub;
}
export interface Hub { welcome: string; location: string; phone: string; email: string; bring: string[]; faqs: { q: string; a: string }[] }
export interface Participant {
  id: number; projectId: string; name: string; phone: string; email?: string; city: string; category: string;
  consent: boolean; activityIds: string[]; createdAt: string; source: 'link' | 'manual' | 'walkin';
}
export type ReportStatus = 'draft' | 'overdue_incomplete' | 'approved' | 'sent';
export interface ReportSchedule {
  id: string; projectId: string; funderOrgId: string; title: string; periodStart: string; periodEnd: string; dueAt: string;
  reviewPolicy: 'manual_review_required' | 'auto_publish_after_complete';
  approval?: { by: string; at: string; exception?: string; snapshot: ReportContent };
  delivery?: { at: string; emailId: string };
}
export interface Metric {
  key: string; group: 'execution' | 'results' | 'readiness'; label: string; value: number; target?: number; unit: string; pct: number | null;
  method: string; sources: { id: string; label: string; value: string }[]; note?: string; pending?: boolean;
}
export interface ReadinessItem { id: string; title: string; mandatory: boolean; ok: boolean; owner: string; detail: string; source: string }
export interface ReportContent {
  reportId: string; projectId: string; funderOrgId: string; generatedAt: string; scope: string;
  summary: string; progress: number; stages: { name: string; pct: number }[];
  activities: { id: string; title: string; date: string; attendees: number | null; hours: number | null; target: number; status: ActivityStatus }[];
  metrics: Metric[]; expenses: { title: string; amount: number }[] | null; totalSpent: number | null; budget: number | null;
  evidence: { title: string; kind: EvidenceKind }[]; surveys: Survey[]; challenges: string[]; nextPlan: string[];
  readiness: { pct: number; missing: ReadinessItem[]; items: ReadinessItem[] }; sourceIds: string[];
}
export interface AuditEvent { id: string; projectId?: string; actor: string; action: string; entity: string; at: string; visibility: 'shared' | 'internal' | 'finance'; previous?: string; next?: string }
export interface EmailAttachment { kind: 'report'; reportId: string; title: string; snapshot: ReportContent }
export interface Email {
  id: string; from: string; to: string[]; subject: string; body: string; attachments: EmailAttachment[]; at: string;
  status: 'sent' | 'delivered' | 'read'; log: { status: string; at: string }[]; readBy: string[]; system?: boolean;
}
export interface Integration {
  id: string; systemId: string; name: string; orgId: string; mcpServer: string; auth: string; tools: string[];
  status: 'draft' | 'tested' | 'failed'; testedAt?: string; imported: string[]; createdBy: string;
}
export interface IntegrationLog { id: string; integrationId?: string; at: string; level: 'info' | 'ok' | 'warn' | 'error'; text: string; by: string }

export interface DemoData {
  version: number; now: string; currentUserId: string; orgs: Organization[]; users: User[]; projects: Project[];
  participants: Participant[]; activities: Activity[]; tasks: Task[]; evidence: Evidence[]; expenses: Expense[]; surveys: Survey[];
  requirements: Requirement[]; requests: RequestThread[]; reports: ReportSchedule[]; audit: AuditEvent[];
  emails: Email[]; integrations: Integration[]; integrationLogs: IntegrationLog[]; tourDismissed?: boolean;
}
