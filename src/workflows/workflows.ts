import type { Activity, CheckKind, DemoData, Email, EvidenceKind, Integration, Project, ProjectParty, ReportSchedule, ReqState, SurveyKind } from '../domain/types';
import { POLICY_FULL, POLICY_LIMITED } from '../data/seed';
import { buildReport, day, hasMandatoryMissing, orgName, projectOf, userName } from '../calculations/calc';

let seq = 0;
export const uid = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

/** ساعة السيناريو: تتقدم دقيقة مع كل فعل لضمان ترتيب منطقي وحتمي. */
export function tick(d: DemoData): string {
  const t = new Date(d.now.length === 10 ? d.now + 'T10:00:00' : d.now);
  t.setMinutes(t.getMinutes() + 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  d.now = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${pad(t.getHours())}:${pad(t.getMinutes())}:00`;
  return d.now;
}
export function audit(d: DemoData, actor: string, action: string, entity: string, projectId?: string, visibility: 'shared' | 'internal' | 'finance' = 'shared', previous?: string, next?: string) {
  d.audit.unshift({ id: uid('a'), projectId, actor, action, entity, at: tick(d), visibility, previous, next });
}
const range = (a: number, n: number) => Array.from({ length: n }, (_, i) => a + i);
const err = (m: string): never => { throw new Error(m); };
const manageRoles = ['executive', 'programManager', 'projectManager'];
const isManager = (d: DemoData, uidv: string) => manageRoles.includes(d.users.find((u) => u.id === uidv)!.orgRole);

/* ---------------- الأنشطة ---------------- */
export interface DocInput { attendees: number; hours: number; notes: string; evidence: EvidenceKind[]; approve: boolean }
export function documentActivity(d: DemoData, userId: string, activityId: string, i: DocInput) {
  const a = d.activities.find((x) => x.id === activityId) ?? err('نشاط غير موجود');
  if (!Number.isFinite(i.attendees) || i.attendees < 0 || i.attendees > 500) err('عدد الحضور غير صالح');
  if (!(i.hours >= 0 && i.hours <= 24)) err('عدد الساعات غير صالح');
  const user = d.users.find((u) => u.id === userId)!;
  if (!(a.assigneeId === userId || isManager(d, userId)) || user.orgId !== d.projects.find((p) => p.id === a.projectId)!.parties.find((x) => x.role === 'executor')!.orgId) err('لا تملك صلاحية توثيق هذا النشاط');
  const before = a.actualAttendees;
  a.actualAttendees = i.attendees; a.hours = i.hours; a.notes = i.notes; a.attendeeIds = range(a.attendeeStart, i.attendees);
  a.docLagDays = Math.max(0, Math.round((Date.parse(day(d.now)) - Date.parse(a.date)) / 86400000));
  i.evidence.forEach((k) => {
    if (d.evidence.some((e) => e.activityId === a.id && e.kind === k)) return;
    const id = uid('e');
    const label = { photo: 'صور توثيق', attendance: 'قائمة حضور', survey: 'نموذج تقييم', material: 'مواد الورشة', invoice: 'فاتورة تمثيلية' }[k];
    d.evidence.push({ id, projectId: a.projectId, activityId: a.id, kind: k, title: `${label} — ${a.title}`, audience: 'shared', createdAt: tick(d), by: userId });
    a.evidenceIds.push(id);
  });
  d.tasks.filter((t) => t.activityId === a.id).forEach((t) => (t.status = 'done'));
  if (i.approve && isManager(d, userId)) approveActivityInner(d, userId, a);
  else { a.status = 'submitted'; audit(d, userId, `وثّق «${a.title}»: ${i.attendees} حاضرًا و${i.hours} ساعة وأرسله للاعتماد`, a.id, a.projectId, 'internal', before == null ? 'فارغ' : String(before), String(i.attendees)); }
  reconcile(d);
}
function approveActivityInner(d: DemoData, userId: string, a: Activity) {
  a.status = 'approved'; a.approvedBy = userId; a.approvedAt = tick(d);
  audit(d, userId, `اعتمد توثيق «${a.title}» (${a.actualAttendees} حاضرًا، ${a.hours} ساعة)`, a.id, a.projectId, 'shared');
}
export function approveActivity(d: DemoData, userId: string, activityId: string) {
  const a = d.activities.find((x) => x.id === activityId) ?? err('نشاط غير موجود');
  if (!isManager(d, userId)) err('الاعتماد لمدير المشروع أو الإدارة');
  if (a.actualAttendees == null) err('لا يمكن اعتماد نشاط بلا حضور مدخل');
  approveActivityInner(d, userId, a); reconcile(d);
}
export function returnActivity(d: DemoData, userId: string, activityId: string, note: string) {
  const a = d.activities.find((x) => x.id === activityId)!; if (!isManager(d, userId)) err('الإرجاع لمدير المشروع');
  a.status = 'planned'; a.notes = note || a.notes;
  audit(d, userId, `أعاد «${a.title}» للتعديل: ${note || 'بدون ملاحظة'}`, a.id, a.projectId, 'internal'); reconcile(d);
}
export function addActivity(d: DemoData, userId: string, pid: string, v: { title: string; date: string; target: number; hours: number; assigneeId: string; stageId: string }) {
  if (!isManager(d, userId)) err('إضافة الأنشطة لمدير المشروع');
  const p = projectOf(d, pid); const n = d.activities.filter((a) => a.projectId === pid).length;
  d.activities.push({ id: uid('w'), projectId: pid, stageId: v.stageId || p.stages[1]?.id || p.stages[0].id, type: 'workshop', title: v.title, trainer: 'مدرب افتراضي', goal: '', date: v.date, targetAttendees: v.target, plannedHours: v.hours, actualAttendees: null, hours: null, attendeeIds: [], evidenceIds: [], notes: '', status: 'planned', weight: 3, assigneeId: v.assigneeId, docLagDays: null, source: 'manual', attendeeStart: n * 20 });
  audit(d, userId, `أضاف نشاطًا: «${v.title}»`, 'activity', pid);
}
export function addEvidence(d: DemoData, userId: string, pid: string, activityId: string | undefined, kind: EvidenceKind, title: string, audience: 'shared' | 'internal' = 'shared') {
  const id = uid('e'); d.evidence.push({ id, projectId: pid, activityId, kind, title, audience, createdAt: tick(d), by: userId });
  const a = d.activities.find((x) => x.id === activityId); a?.evidenceIds.push(id);
  audit(d, userId, `أضاف دليلًا: ${title}`, id, pid, kind === 'invoice' ? 'finance' : 'shared'); reconcile(d);
}
export function addSurvey(d: DemoData, userId: string, pid: string, kind: SurveyKind, n: number, score: number) {
  if (!(n > 0) || !(score >= 0 && score <= 100)) err('بيانات الاستبانة غير صالحة');
  d.surveys = d.surveys.filter((s) => !(s.projectId === pid && s.kind === kind));
  d.surveys.push({ id: uid('sv'), projectId: pid, kind, n, score, date: day(d.now) });
  d.tasks.filter((t) => t.projectId === pid && /استبانة/.test(t.title) && ((kind === 'satisfaction' && /الرضا/.test(t.title)) || (kind === 'post' && /البعدية/.test(t.title)))).forEach((t) => (t.status = 'done'));
  const label = { pre: 'القبلية', post: 'البعدية', satisfaction: 'الرضا' }[kind];
  audit(d, userId, `أدخل نتائج استبانة ${label}: ${score}% (ن=${n})`, 'survey', pid); reconcile(d);
}
export function addExpense(d: DemoData, userId: string, pid: string, title: string, category: string, amount: number) {
  if (!isManager(d, userId)) err('تسجيل المصروفات لمدير المشروع'); if (!(amount > 0)) err('مبلغ غير صالح');
  d.expenses.push({ id: uid('x'), projectId: pid, title, category, amount, date: day(d.now) });
  audit(d, userId, `سجّل مصروفًا: ${title} (${amount.toLocaleString('ar-SA')} ريال)`, 'expense', pid, 'finance'); reconcile(d);
}

/* ---------------- المهام ---------------- */
export function addTask(d: DemoData, userId: string, pid: string, v: { title: string; assigneeId: string; due: string; stageId: string; activityId?: string }) {
  if (!isManager(d, userId)) err('إسناد المهام لمدير المشروع');
  d.tasks.push({ id: uid('t'), projectId: pid, stageId: v.stageId, activityId: v.activityId, title: v.title, assigneeId: v.assigneeId, due: v.due, status: 'todo' });
  audit(d, userId, `أسند مهمة «${v.title}» إلى ${userName(d, v.assigneeId)}`, 'task', pid, 'internal');
}
export function setTaskStatus(d: DemoData, userId: string, taskId: string, status: 'todo' | 'doing' | 'done') {
  const t = d.tasks.find((x) => x.id === taskId)!; if (t.assigneeId !== userId && !isManager(d, userId)) err('ليست مهمتك');
  t.status = status; audit(d, userId, `حدّث مهمة «${t.title}» إلى ${{ todo: 'لم تبدأ', doing: 'قيد التنفيذ', done: 'منجزة' }[status]}`, t.id, t.projectId, 'internal'); reconcile(d);
}
export function reassignTask(d: DemoData, userId: string, taskId: string, assigneeId: string) {
  const t = d.tasks.find((x) => x.id === taskId)!; if (!isManager(d, userId)) err('إعادة الإسناد لمدير المشروع');
  t.assigneeId = assigneeId; audit(d, userId, `أعاد إسناد «${t.title}» إلى ${userName(d, assigneeId)}`, t.id, t.projectId, 'internal');
}

/* ---------------- المشاريع والأطراف ---------------- */
export interface NewProject { name: string; purpose: string; start: string; end: string; budget: number; workshops: number; attendance: number; hours: number; counterpartOrgIds: string[]; policies?: Record<string, 'full' | 'limited'> }
export function createProject(d: DemoData, userId: string, v: NewProject): string {
  const user = d.users.find((u) => u.id === userId)!; const org = d.orgs.find((o) => o.id === user.orgId)!;
  if (org.kind === 'platform' || user.orgRole === 'executor' || user.orgRole === 'funderObserver') err('لا تملك صلاحية إنشاء مشروع');
  if (!v.name.trim()) err('اسم المشروع مطلوب'); if (v.end <= v.start) err('تاريخ النهاية يجب أن يلي البداية');
  const id = uid('p'); const creatorIsAssoc = org.kind === 'association';
  const parties: ProjectParty[] = [{ orgId: org.id, role: creatorIsAssoc ? 'executor' : 'funder', status: 'active', policy: POLICY_FULL, representativeIds: d.users.filter((u) => u.orgId === org.id && u.persona).map((u) => u.id) }];
  v.counterpartOrgIds.forEach((oid) => parties.push({ orgId: oid, role: creatorIsAssoc ? 'funder' : 'executor', status: 'invited', invitedBy: userId, policy: v.policies?.[oid] === 'limited' ? POLICY_LIMITED : POLICY_FULL, representativeIds: d.users.filter((u) => u.orgId === oid && u.persona).map((u) => u.id) }));
  const t0 = Date.parse(v.start), t1 = Date.parse(v.end), step = (t1 - t0) / 4;
  const fmt = (t: number) => new Date(t).toISOString().slice(0, 10);
  const names = ['التخطيط والتحضير', 'التنفيذ', 'القياس والتوثيق', 'الإغلاق والتقرير'];
  const p: Project = { id, name: v.name, purpose: v.purpose, creatorOrgId: org.id, ownerOrgId: org.id, templateId: 'training', status: v.counterpartOrgIds.length ? 'negotiating' : 'active', start: v.start, end: v.end, budget: v.budget, demoData: true, targets: { workshops: v.workshops, attendance: v.attendance, beneficiaries: Math.round(v.attendance * 0.6), hours: v.hours }, parties,
    stages: names.map((n, i) => ({ id: `${id}-s${i + 1}`, name: n, start: fmt(t0 + step * i), due: fmt(t0 + step * (i + 1)) })) };
  d.projects.push(p);
  const mgr = d.users.find((u) => u.orgId === (creatorIsAssoc ? org.id : v.counterpartOrgIds[0]) && u.orgRole === 'projectManager');
  [mgr, user].filter(Boolean).forEach((u) => { if (!u!.assignedProjectIds.includes(id)) u!.assignedProjectIds.push(id); });
  const st = p.stages;
  d.tasks.push({ id: uid('t'), projectId: id, stageId: st[0].id, title: 'تثبيت المتطلبات مع الطرف الآخر', assigneeId: user.id, due: st[0].due, status: 'todo' });
  for (let i = 0; i < Math.min(v.workshops, 3); i++) d.activities.push({ id: uid('w'), projectId: id, stageId: st[1].id, type: 'workshop', title: `ورشة ${i + 1} — تُحدد لاحقًا`, trainer: 'مدرب افتراضي', goal: '', date: fmt(Date.parse(st[1].start) + i * 14 * 86400000), targetAttendees: Math.round(v.attendance / v.workshops), plannedHours: Math.round((v.hours / v.workshops) * 10) / 10, actualAttendees: null, hours: null, attendeeIds: [], evidenceIds: [], notes: '', status: 'planned', weight: 3, assigneeId: mgr?.id ?? user.id, docLagDays: null, source: 'manual', attendeeStart: i * 20 });
  d.requirements.push({ id: uid('rq'), projectId: id, title: 'اعتماد توثيق كل ورشة قبل إدراجها في التقرير', source: 'قالب البرامج التدريبية', scope: 'shared', mandatory: true, state: v.counterpartOrgIds.length ? 'proposed' : 'agreed', version: 1, check: 'all_documented', history: [{ version: 1, title: 'اعتماد توثيق كل ورشة قبل إدراجها في التقرير', state: v.counterpartOrgIds.length ? 'proposed' : 'agreed', at: tick(d), by: userId, note: 'من قالب المشروع' }] });
  audit(d, userId, `أنشأ المشروع ${v.counterpartOrgIds.length ? 'ودعا ' + v.counterpartOrgIds.map((o) => orgName(d, o)).join('، ') : ''}`, v.name, id);
  return id;
}
export function updateProject(d: DemoData, userId: string, pid: string, patch: Partial<Pick<Project, 'name' | 'purpose' | 'start' | 'end' | 'budget'>>) {
  const p = projectOf(d, pid); if (!isManager(d, userId)) err('تعديل المشروع لمدير المشروع');
  if (patch.end && patch.start && patch.end <= patch.start) err('تاريخ النهاية يجب أن يلي البداية');
  Object.assign(p, patch); audit(d, userId, 'عدّل تفاصيل المشروع', p.name, pid);
}
export function respondInvitation(d: DemoData, userId: string, pid: string, accept: boolean) {
  const user = d.users.find((u) => u.id === userId)!; const p = projectOf(d, pid);
  const party = p.parties.find((x) => x.orgId === user.orgId && x.status === 'invited') ?? err('لا توجد دعوة');
  party.status = accept ? 'active' : 'declined';
  if (accept) { if (p.parties.every((x) => x.status === 'active')) p.status = 'active'; else p.status = 'negotiating'; if (!user.assignedProjectIds.includes(pid) && !['executive', 'funderExecutive', 'programManager'].includes(user.orgRole)) user.assignedProjectIds.push(pid); }
  audit(d, userId, accept ? 'قبل الدعوة وانضم للمشروع' : 'اعتذر عن الدعوة', p.name, pid);
}
export function inviteParty(d: DemoData, userId: string, pid: string, orgId: string, policy: 'full' | 'limited') {
  const p = projectOf(d, pid); if (!isManager(d, userId) && d.users.find((u) => u.id === userId)!.orgRole !== 'funderExecutive') err('الدعوة للإدارة');
  if (p.parties.some((x) => x.orgId === orgId)) err('الجهة مرتبطة بالمشروع مسبقًا');
  const org = d.orgs.find((o) => o.id === orgId)!;
  p.parties.push({ orgId, role: org.kind === 'funder' ? 'funder' : 'executor', status: 'invited', invitedBy: userId, policy: policy === 'limited' ? POLICY_LIMITED : POLICY_FULL, representativeIds: d.users.filter((u) => u.orgId === orgId && u.persona).map((u) => u.id) });
  audit(d, userId, `دعا ${org.name} للمشاركة في المشروع`, p.name, pid);
}
export function setPolicy(d: DemoData, userId: string, pid: string, orgId: string, patch: { showFinance?: boolean; showUnapprovedActivities?: boolean; kind?: EvidenceKind; kindOn?: boolean }) {
  if (!isManager(d, userId)) err('تغيير سياسة الاطلاع لمدير المشروع');
  const party = projectOf(d, pid).parties.find((x) => x.orgId === orgId)!; const before = JSON.stringify(party.policy.showFinance);
  party.policy = { ...party.policy, evidenceKinds: [...party.policy.evidenceKinds] };
  if (patch.showFinance !== undefined) party.policy.showFinance = patch.showFinance;
  if (patch.showUnapprovedActivities !== undefined) party.policy.showUnapprovedActivities = patch.showUnapprovedActivities;
  if (patch.kind) party.policy.evidenceKinds = patch.kindOn ? Array.from(new Set([...party.policy.evidenceKinds, patch.kind])) : party.policy.evidenceKinds.filter((k) => k !== patch.kind);
  audit(d, userId, `عدّل سياسة اطلاع ${orgName(d, orgId)}`, 'policy', pid, 'internal', before, JSON.stringify(party.policy.showFinance)); reconcile(d);
}

/* ---------------- المتطلبات والطلبات ---------------- */
export function proposeRequirement(d: DemoData, userId: string, pid: string, title: string, check: CheckKind, mandatory: boolean, partyOrgId?: string) {
  if (!title.trim()) err('عنوان المتطلب مطلوب'); const u = d.users.find((x) => x.id === userId)!;
  const id = uid('rq'); d.requirements.push({ id, projectId: pid, title, source: `مقترح من ${orgName(d, u.orgId)}`, scope: partyOrgId ? 'funder_specific' : 'shared', partyOrgId, mandatory, state: 'proposed', version: 1, check, history: [{ version: 1, title, state: 'proposed', at: tick(d), by: userId, note: 'اقتراح جديد' }] });
  audit(d, userId, `اقترح متطلبًا: ${title}`, id, pid);
}
export function decideRequirement(d: DemoData, userId: string, reqId: string, decision: 'agree' | 'revise', note = '') {
  const r = d.requirements.find((x) => x.id === reqId)!; const nextState: ReqState = decision === 'agree' ? (r.version > 1 ? 'amended' : 'agreed') : 'revision_requested';
  r.state = nextState; r.history.push({ version: r.version, title: r.title, state: nextState, at: tick(d), by: userId, note: note || (decision === 'agree' ? 'تمت الموافقة' : 'طُلب تعديل') });
  audit(d, userId, decision === 'agree' ? `وافق على المتطلب «${r.title}»` : `طلب تعديل المتطلب «${r.title}»: ${note}`, r.id, r.projectId); reconcile(d);
}
export function amendRequirement(d: DemoData, userId: string, reqId: string, title: string, note: string) {
  const r = d.requirements.find((x) => x.id === reqId)!; if (!title.trim()) err('العنوان مطلوب');
  const prev = r.title; r.version += 1; r.title = title; r.state = 'proposed';
  r.history.push({ version: r.version, title, state: 'proposed', at: tick(d), by: userId, note: note || 'تعديل جوهري' });
  audit(d, userId, `عدّل متطلبًا معتمدًا إلى الإصدار ${r.version} (يحتاج موافقة الطرف الآخر)`, r.id, r.projectId, 'shared', prev, title); reconcile(d);
}
export function createRequest(d: DemoData, userId: string, v: { projectId: string; kind: 'comment' | 'evidence' | 'requirement' | 'amendment'; title: string; text: string; activityId?: string; proposedCheck?: CheckKind; due?: string; toOrgId?: string }) {
  const u = d.users.find((x) => x.id === userId)!; const p = projectOf(d, v.projectId);
  const isFunder = d.orgs.find((o) => o.id === u.orgId)!.kind === 'funder';
  const other = p.parties.find((x) => x.orgId !== u.orgId && x.role === (isFunder ? 'executor' : 'funder') && (!v.toOrgId || x.orgId === v.toOrgId));
  const to = other?.orgId ?? err('لا يوجد طرف مقابل'); if (!v.title.trim() || !v.text.trim()) err('العنوان والنص مطلوبان');
  const id = uid('th'); const mgr = d.users.find((x) => x.orgId === (isFunder ? to : u.orgId) && x.orgRole === 'projectManager')?.id ?? userId;
  d.requests.push({ id, projectId: v.projectId, kind: v.kind, fromOrgId: u.orgId, toOrgId: to, title: v.title, state: 'open', relatedActivityId: v.activityId, proposedCheck: v.proposedCheck, owner: mgr, due: v.due || day(d.now), createdAt: tick(d), messages: [{ id: uid('m'), by: userId, at: d.now, text: v.text }] });
  audit(d, userId, `أرسل طلبًا: ${v.title}`, id, v.projectId); return id;
}
export function replyRequest(d: DemoData, userId: string, id: string, text: string) {
  const r = d.requests.find((x) => x.id === id)!; if (!text.trim()) err('الرد فارغ');
  r.messages.push({ id: uid('m'), by: userId, at: tick(d), text }); r.state = r.state === 'open' ? 'answered' : r.state;
  audit(d, userId, `ردّ على الطلب «${r.title}»`, r.id, r.projectId);
}
export function resolveRequest(d: DemoData, userId: string, id: string, decision: 'accept' | 'revise' | 'reject' | 'close' | 'reopen', text = '') {
  const r = d.requests.find((x) => x.id === id)!; const u = d.users.find((x) => x.id === userId)!;
  if (text) r.messages.push({ id: uid('m'), by: userId, at: tick(d), text });
  const map = { accept: 'accepted', revise: 'revision_requested', reject: 'rejected', close: 'closed', reopen: 'open' } as const; r.state = map[decision];
  if (decision === 'accept' && (r.kind === 'requirement' || r.kind === 'amendment') && u.orgId === r.toOrgId) {
    const title = r.title.replace(/^اقتراح:\s*/, '');
    d.requirements.push({ id: uid('rq'), projectId: r.projectId, title, source: `طلب ${orgName(d, r.fromOrgId)} — مقبول`, scope: 'funder_specific', partyOrgId: r.fromOrgId, mandatory: true, state: 'agreed', version: 1, check: r.proposedCheck ?? 'none', history: [{ version: 1, title, state: 'agreed', at: tick(d), by: userId, note: `قُبل من الطلب ${r.id}` }] });
    audit(d, userId, `قبل الطلب وأضاف متطلبًا جديدًا: ${title}`, r.id, r.projectId);
  } else audit(d, userId, `${{ accept: 'قبل', revise: 'طلب تعديل على', reject: 'رفض', close: 'أغلق', reopen: 'أعاد فتح' }[decision]} الطلب «${r.title}»`, r.id, r.projectId);
  reconcile(d);
}

/* ---------------- التقارير والبريد ---------------- */
export function setReviewPolicy(d: DemoData, userId: string, reportId: string, policy: ReportSchedule['reviewPolicy']) {
  const r = d.reports.find((x) => x.id === reportId)!; if (!isManager(d, userId)) err('سياسة المراجعة لمدير المشروع'); r.reviewPolicy = policy;
  audit(d, userId, policy === 'manual_review_required' ? 'جعل اعتماد التقرير يدويًا' : 'فعّل الإرسال الآلي التجريبي عند الاكتمال', r.title, r.projectId, 'internal'); reconcile(d);
}
export function approveReport(d: DemoData, userId: string, reportId: string, exception?: string) {
  const r = d.reports.find((x) => x.id === reportId)!; if (!isManager(d, userId)) err('اعتماد التقرير لمدير المشروع أو الإدارة');
  if (hasMandatoryMissing(d, r)) {
    if (!exception?.trim()) err('توجد متطلبات إلزامية ناقصة — لا يُعتمد التقرير إلا باستثناء موثق');
    if (d.users.find((u) => u.id === userId)!.orgRole !== 'executive') err('الاستثناء الموثق لمدير الجمعية فقط');
  }
  r.approval = { by: userId, at: tick(d), exception: exception?.trim() || undefined, snapshot: buildReport(d, r) };
  audit(d, userId, exception ? `اعتمد التقرير باستثناء موثق: ${exception}` : 'اعتمد التقرير المرحلي', r.title, r.projectId);
}
export function revokeApproval(d: DemoData, userId: string, reportId: string) {
  const r = d.reports.find((x) => x.id === reportId)!; if (r.delivery) err('أُرسل التقرير؛ لا يمكن سحب الاعتماد'); r.approval = undefined; audit(d, userId, 'سحب اعتماد التقرير لإعادة المراجعة', r.title, r.projectId);
}
export function sendEmail(d: DemoData, userId: string, v: { to: string[]; subject: string; body: string; reportId?: string }, system = false): string {
  if (!v.to.length) err('اختر مستلمًا'); if (!v.subject.trim()) err('الموضوع مطلوب');
  const att: Email['attachments'] = [];
  if (v.reportId) { const r = d.reports.find((x) => x.id === v.reportId)!; if (!r.approval) err('لا يُرفق إلا تقرير معتمد'); att.push({ kind: 'report', reportId: r.id, title: r.title, snapshot: r.approval!.snapshot }); }
  const id = uid('em'); const at = tick(d);
  d.emails.unshift({ id, from: userId, to: v.to, subject: v.subject, body: v.body, attachments: att, at, status: 'sent', readBy: [], system, log: [{ status: 'أُرسلت (محاكاة داخلية — لا بريد حقيقي)', at }] });
  if (v.reportId) { const r = d.reports.find((x) => x.id === v.reportId)!; if (!r.delivery) r.delivery = { at, emailId: id }; audit(d, userId, `أرسل التقرير إلى الداعم (محاكاة)`, r.title, r.projectId); }
  return id;
}
export function deliverEmail(d: DemoData, id: string) { const e = d.emails.find((x) => x.id === id); if (e && e.status === 'sent') { e.status = 'delivered'; e.log.push({ status: 'سُلمت إلى صندوق المستلم (محاكاة)', at: tick(d) }); } }
export function readEmail(d: DemoData, userId: string, id: string) { const e = d.emails.find((x) => x.id === id); if (e && e.to.includes(userId) && !e.readBy.includes(userId)) { e.readBy.push(userId); e.status = 'read'; e.log.push({ status: `قرأها ${userName(d, userId)}`, at: tick(d) }); } }

/** الإرسال الآلي التجريبي: يعتمد ويرسل داخل المحاكاة فور اكتمال المتطلبات الإلزامية. */
export function reconcile(d: DemoData) {
  d.reports.filter((r) => r.reviewPolicy === 'auto_publish_after_complete' && !r.approval && !hasMandatoryMissing(d, r) && d.now.slice(0, 10) >= r.periodStart).forEach((r) => {
    r.approval = { by: 'sys', at: tick(d), snapshot: buildReport(d, r) };
    const p = projectOf(d, r.projectId); const reps = p.parties.find((x) => x.orgId === r.funderOrgId)!.representativeIds;
    sendEmail(d, 'sys', { to: reps, subject: `[محاكاة] ${r.title}`, body: 'اكتملت المتطلبات الإلزامية فاعتُمد التقرير آليًا بحسب سياسة النشر التجريبي.\nهذه رسالة داخل بيئة المحاكاة فقط.', reportId: r.id }, true);
    audit(d, 'sys', 'اعتُمد التقرير وأُرسل آليًا (محاكاة)', r.title, r.projectId);
  });
}

/* ---------------- التكاملات (محاكاة MCP) ---------------- */
export const SYSTEMS = [
  { id: 'assoc-sys', name: 'نظام إدارة الجمعية (افتراضي)', side: 'association', desc: 'نظام داخلي متخيل لإدارة برامج الجمعية وقوائم الحضور.', mcp: 'assoc-programs-mcp (محاكى)', datasets: ['attendance', 'project'] },
  { id: 'funder-sys', name: 'بوابة الداعم (افتراضية)', side: 'funder', desc: 'بوابة منح متخيلة تحتفظ بمتطلبات الداعم ومواعيد التقارير.', mcp: 'funder-portal-mcp (محاكى)', datasets: ['requirements'] },
  { id: 'fin-sys', name: 'نظام مالي (افتراضي)', side: 'association', desc: 'دفتر مصروفات متخيل لمزامنة بنود الصرف.', mcp: 'ledger-mcp (محاكى)', datasets: ['expenses'] },
] as const;
export const TOOLS = [
  { id: 'list_funded_projects', label: 'عرض المشاريع الممولة', write: false },
  { id: 'get_project_pulse', label: 'قراءة نبض المشروع', write: false },
  { id: 'get_report_status', label: 'حالة التقارير', write: false },
  { id: 'request_evidence', label: 'طلب دليل', write: true },
  { id: 'propose_requirement_change', label: 'اقتراح تعديل متطلب', write: true },
  { id: 'import_records', label: 'استيراد سجلات (أنشطة/حضور/مصروفات)', write: true },
] as const;
export const DATASETS = {
  attendance: { label: 'سجل حضور ورشة «التفاوض على العروض الوظيفية»', need: 'import_records' },
  project: { label: 'مشروع «برنامج ريادة المهارات» من نظام الجمعية', need: 'import_records' },
  requirements: { label: 'متطلب «تقرير تحديات موجز» من بوابة الداعم', need: 'propose_requirement_change' },
  expenses: { label: 'ثلاثة بنود مصروفات من الدفتر المالي', need: 'import_records' },
} as const;
export type DatasetId = keyof typeof DATASETS;

const ilog = (d: DemoData, by: string, text: string, level: 'info' | 'ok' | 'warn' | 'error' = 'info', integrationId?: string) => d.integrationLogs.unshift({ id: uid('il'), integrationId, at: tick(d), level, text, by });
export function saveIntegration(d: DemoData, userId: string, v: { systemId: string; mcpServer: string; auth: string; tools: string[] }): string {
  const sys = SYSTEMS.find((s) => s.id === v.systemId) ?? err('نظام غير معروف'); const u = d.users.find((x) => x.id === userId)!;
  if (!v.tools.length) err('اختر أداة واحدة على الأقل'); const id = uid('ig');
  d.integrations.push({ id, systemId: sys.id, name: sys.name, orgId: u.orgId, mcpServer: v.mcpServer || sys.mcp, auth: v.auth, tools: v.tools, status: 'draft', imported: [], createdBy: userId });
  ilog(d, userId, `حُفظ إعداد الربط «${sys.name}» بأدوات: ${v.tools.join('، ')} — محاكاة`, 'info', id); return id;
}
export function markTested(d: DemoData, userId: string, id: string, ok: boolean) {
  const i = d.integrations.find((x) => x.id === id)!; i.status = ok ? 'tested' : 'failed'; i.testedAt = tick(d);
  ilog(d, userId, ok ? `اختبار الاتصال المحاكى نجح: «${i.name}» (لا اتصال خارجي فعلي)` : `فشل اختبار الاتصال المحاكى: «${i.name}»`, ok ? 'ok' : 'error', id);
}
export function importDataset(d: DemoData, userId: string, id: string, ds: DatasetId): { projectId?: string; note: string } {
  const i = d.integrations.find((x) => x.id === id) ?? err('ربط غير موجود'); if (i.status !== 'tested') err('اختبر الاتصال أولًا');
  const need = DATASETS[ds].need; if (!i.tools.includes(need)) { ilog(d, userId, `رُفض الاستيراد: الأداة ${need} غير مفعلة في الصلاحيات`, 'warn', id); err(`الصلاحية ناقصة: فعّل أداة «${TOOLS.find((t) => t.id === need)!.label}»`); }
  if (i.imported.includes(ds)) err('استُورد هذا النموذج مسبقًا'); const u = d.users.find((x) => x.id === userId)!;
  let pid = 'p1'; let note = '';
  if (ds === 'attendance') {
    d.activities.push({ id: uid('w'), projectId: 'p1', stageId: 's2', type: 'workshop', title: 'ورشة التفاوض على العروض الوظيفية', trainer: 'مدرب افتراضي', goal: 'سجل مستورد من نظام الجمعية (محاكاة)', date: '2026-11-25', targetAttendees: 25, plannedHours: 2, actualAttendees: 24, hours: 2, attendeeIds: range(120, 24), evidenceIds: [], notes: 'مستورد عبر MCP (محاكاة)', status: 'approved', weight: 3, assigneeId: 'u3', docLagDays: 1, source: 'mcp-sim', attendeeStart: 120, approvedBy: 'sys', approvedAt: d.now });
    d.evidence.push({ id: uid('e'), projectId: 'p1', activityId: d.activities[d.activities.length - 1].id, kind: 'attendance', title: 'قائمة حضور مستوردة (محاكاة)', audience: 'shared', createdAt: d.now, by: userId });
    note = 'أُضيف نشاط معتمد بـ24 حاضرًا؛ ارتفع مجموع الحضور والساعات والمؤشرات.';
  } else if (ds === 'project') {
    pid = uid('p'); const org = u.orgId; const fmt = (s: string) => s;
    d.projects.push({ id: pid, name: 'برنامج ريادة المهارات (مستورد)', purpose: 'مشروع مستورد من نظام الجمعية الافتراضي لعرض الاستيراد.', creatorOrgId: org, ownerOrgId: org, templateId: 'training', status: 'active', start: fmt('2027-01-10'), end: fmt('2027-05-30'), budget: 60000, demoData: true, imported: true, targets: { workshops: 3, attendance: 75, beneficiaries: 45, hours: 9 }, stages: [{ id: pid + 'a', name: 'التخطيط', start: '2027-01-10', due: '2027-01-31' }, { id: pid + 'b', name: 'التنفيذ', start: '2027-02-01', due: '2027-05-30' }], parties: [{ orgId: org, role: 'executor', status: 'active', policy: POLICY_FULL, representativeIds: d.users.filter((x) => x.orgId === org && x.persona).map((x) => x.id) }] });
    d.users.filter((x) => x.orgId === org && x.orgRole === 'projectManager').forEach((x) => x.assignedProjectIds.push(pid)); u.assignedProjectIds.includes(pid) || u.assignedProjectIds.push(pid);
    ['مدخل إلى ريادة المهارات', 'بناء خطة العمل المهنية'].forEach((t, k) => d.activities.push({ id: uid('w'), projectId: pid, stageId: pid + 'b', type: 'workshop', title: t, trainer: 'مدرب افتراضي', goal: '', date: `2027-0${2 + k}-1${k}`, targetAttendees: 25, plannedHours: 3, actualAttendees: null, hours: null, attendeeIds: [], evidenceIds: [], notes: '', status: 'planned', weight: 3, assigneeId: u.id, docLagDays: null, source: 'mcp-sim', attendeeStart: k * 25 }));
    note = 'أُنشئ مشروع جديد بمرحلتين ونشاطين من بيانات النظام المحاكى.';
  } else if (ds === 'requirements') {
    d.requirements.push({ id: uid('rq'), projectId: 'p1', title: 'تقرير تحديات موجز مع كل تقرير مرحلي', source: 'مستورد من بوابة الداعم (محاكاة)', scope: 'funder_specific', partyOrgId: 'o-f1', mandatory: false, state: 'proposed', version: 1, check: 'none', history: [{ version: 1, title: 'تقرير تحديات موجز مع كل تقرير مرحلي', state: 'proposed', at: tick(d), by: userId, note: 'استيراد MCP محاكى' }] });
    note = 'ظهر متطلب مقترح جديد في تبويب المتطلبات بانتظار قرار الجمعية.';
  } else {
    [['أتعاب مدرب — ورشة التفاوض', 'تدريب', 4500], ['ضيافة — ورشة التفاوض', 'تشغيل', 1200], ['قاعة — ورشة التفاوض', 'تشغيل', 2800]].forEach(([t, c, a]) => d.expenses.push({ id: uid('x'), projectId: 'p1', title: String(t), category: String(c), amount: Number(a), date: '2026-11-26' }));
    note = 'أُضيفت ثلاثة بنود مصروفات بقيمة 8,500 ريال (ظاهرة فقط لمن يملك صلاحية الماليات).';
  }
  i.imported.push(ds); const p = projectOf(d, pid);
  ilog(d, userId, `استيراد محاكى: ${DATASETS[ds].label} ← ${p.name}`, 'ok', id); audit(d, userId, `استورد بيانات عبر تكامل محاكى: ${DATASETS[ds].label}`, p.name, pid, ds === 'expenses' ? 'finance' : 'shared'); reconcile(d);
  return { projectId: pid, note };
}
