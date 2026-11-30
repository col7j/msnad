import type { Activity, AuditEvent, DemoData, Evidence, Expense, Project, ProjectParty, ReportSchedule, RequestThread, Requirement, Task, User } from '../domain/types';

export type Side = 'executor' | 'funder' | 'platform';
export interface ProjectView {
  project: Project; side: Side; user: User; orgId: string; party?: ProjectParty; policy: { showFinance: boolean };
  invited: boolean; canManage: boolean; isExecutorOnly: boolean; readOnly: boolean;
  parties: ProjectParty[]; activities: Activity[]; tasks: Task[]; evidence: Evidence[]; expenses: Expense[] | null;
  requirements: Requirement[]; requests: RequestThread[]; reports: ReportSchedule[]; audit: AuditEvent[];
}

export const userById = (d: DemoData, id: string) => d.users.find((u) => u.id === id)!;
export const currentUser = (d: DemoData) => userById(d, d.currentUserId);

/** هل يستطيع المستخدم رؤية المشروع (تمثيليًا)؟ */
export function canSeeProject(d: DemoData, u: User, p: Project): boolean {
  if (u.orgRole === 'platformAdmin') return true;
  const party = p.parties.find((x) => x.orgId === u.orgId);
  if (!party || party.status === 'declined') return false;
  if (u.orgRole === 'executive' || u.orgRole === 'programManager' || u.orgRole === 'funderExecutive') return true;
  return u.assignedProjectIds.includes(p.id);
}
export const visibleProjects = (d: DemoData, u: User) => d.projects.filter((p) => canSeeProject(d, u, p));

/**
 * كل واجهة تعرض بيانات مشروع تمر من هنا؛ تُحذف البيانات المحجوبة من الكائن نفسه (لا إخفاء بصري فقط).
 * تنبيه: تدريب معماري داخل مصدر ثابت — ليس حماية أمنية فعلية.
 */
export function getProjectViewForActor(d: DemoData, userId: string, projectId: string): ProjectView | null {
  const user = userById(d, userId);
  const p = d.projects.find((x) => x.id === projectId);
  if (!p || !canSeeProject(d, user, p)) return null;
  const party = p.parties.find((x) => x.orgId === user.orgId);
  const side: Side = user.orgRole === 'platformAdmin' ? 'platform' : party!.role;
  const invited = party?.status === 'invited';
  const manageRoles = ['executive', 'programManager', 'projectManager'];
  const canManage = side === 'executor' && manageRoles.includes(user.orgRole);
  const isExecutorOnly = side === 'executor' && user.orgRole === 'executor';
  const showFinance = side === 'executor' ? true : side === 'funder' ? !!party!.policy.showFinance : false;
  const ownFunder = side === 'funder' ? user.orgId : null;

  let activities = d.activities.filter((a) => a.projectId === p.id);
  let tasks = d.tasks.filter((t) => t.projectId === p.id);
  let evidence = d.evidence.filter((e) => e.projectId === p.id);
  let parties = p.parties;
  let requirements = d.requirements.filter((r) => r.projectId === p.id);
  let requests = d.requests.filter((r) => r.projectId === p.id);
  let reports = d.reports.filter((r) => r.projectId === p.id);
  let audit = d.audit.filter((a) => a.projectId === p.id);

  if (isExecutorOnly) {
    activities = activities.filter((a) => a.assigneeId === user.id);
    tasks = tasks.filter((t) => t.assigneeId === user.id);
    evidence = evidence.filter((e) => e.activityId && activities.some((a) => a.id === e.activityId));
    requirements = []; requests = []; reports = [];
  }
  if (side === 'funder') {
    const pol = party!.policy;
    activities = activities.map((a) => (a.status === 'approved' || pol.showUnapprovedActivities ? a : { ...a, status: 'planned', actualAttendees: null, hours: null, attendeeIds: [], evidenceIds: [], notes: '', approvedBy: undefined, approvedAt: undefined }));
    tasks = [];
    evidence = evidence.filter((e) => e.audience === 'shared' && pol.evidenceKinds.includes(e.kind) && (!e.activityId || activities.find((a) => a.id === e.activityId)?.status === 'approved'));
    parties = parties.filter((x) => x.role === 'executor' || x.orgId === ownFunder).map((x) => (x.orgId === ownFunder ? x : { ...x, policy: { ...x.policy } }));
    requirements = requirements.filter((r) => r.scope === 'shared' || r.partyOrgId === ownFunder);
    requests = requests.filter((r) => r.fromOrgId === ownFunder || r.toOrgId === ownFunder);
    reports = reports.filter((r) => r.funderOrgId === ownFunder);
    audit = audit.filter((a) => a.visibility === 'shared' || (a.visibility === 'finance' && showFinance));
  }
  if (side === 'platform') {
    tasks = []; evidence = evidence.filter((e) => e.audience === 'shared' && e.kind !== 'invoice');
    audit = audit.filter((a) => a.visibility === 'shared');
  }
  const expenses = showFinance && side !== 'platform' && !isExecutorOnly ? d.expenses.filter((e) => e.projectId === p.id) : null;
  const projectOut: Project = showFinance && !isExecutorOnly && side !== 'platform' ? p : { ...p, budget: 0 };
  return { project: projectOut, side, user, orgId: user.orgId, party, policy: { showFinance: !!expenses }, invited, canManage, isExecutorOnly, readOnly: side === 'platform', parties, activities, tasks, evidence, expenses, requirements, requests, reports, audit };
}
