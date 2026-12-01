import type { Activity, DemoData, Metric, Project, ReadinessItem, ReportContent, ReportSchedule, ReportStatus, Requirement } from '../domain/types';

const arDays = (n: number) => (n === 1 ? 'يوم' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يومًا`);
export const day = (s: string) => s.slice(0, 10);
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const pctOf = (v: number, t: number) => (t > 0 ? Math.min(100, Math.round((v / t) * 100)) : 0);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(day(b)) - Date.parse(day(a))) / 86400000);

export const projectOf = (d: DemoData, id: string) => d.projects.find((p) => p.id === id)!;
export const userName = (d: DemoData, id: string) => d.users.find((u) => u.id === id)?.displayName ?? 'النظام';
export const orgName = (d: DemoData, id: string) => d.orgs.find((o) => o.id === id)?.name ?? '';
export const actsOf = (d: DemoData, pid: string) => d.activities.filter((a) => a.projectId === pid);
export const approvedActs = (d: DemoData, pid: string) => actsOf(d, pid).filter((a) => a.status === 'approved');

const UNIT_ACTIVITY_LABEL = 'النشاط = وزن 3، المهمة = وزن 1، ولا يُحتسب النشاط إلا بعد الاعتماد';

export function executionUnits(d: DemoData, pid: string, stageId?: string) {
  const acts = actsOf(d, pid).filter((a) => !stageId || a.stageId === stageId);
  const tasks = d.tasks.filter((t) => t.projectId === pid && (!stageId || t.stageId === stageId));
  const total = sum(acts.map((a) => a.weight)) + tasks.length;
  const done = sum(acts.filter((a) => a.status === 'approved').map((a) => a.weight)) + tasks.filter((t) => t.status === 'done').length;
  return { acts, tasks, total, done, pct: pctOf(done, total) };
}

export function uniqueBeneficiaries(acts: Activity[]) {
  return new Set(acts.flatMap((a) => a.attendeeIds)).size;
}

export function computeMetrics(d: DemoData, pid: string): Metric[] {
  const p = projectOf(d, pid);
  const ap = approvedActs(d, pid);
  const tasks = d.tasks.filter((t) => t.projectId === pid);
  const ex = executionUnits(d, pid);
  const att = sum(ap.map((a) => a.actualAttendees ?? 0));
  const hrs = sum(ap.map((a) => a.hours ?? 0));
  const uniq = uniqueBeneficiaries(ap);
  const avg = ap.length ? att / ap.length : 0;
  const avgTarget = ap.length ? sum(ap.map((a) => a.targetAttendees)) / ap.length : 0;
  const overdue = tasks.filter((t) => t.status !== 'done' && day(t.due) < day(d.now));
  const timely = ap.filter((a) => (a.docLagDays ?? 99) <= 3);
  const pre = d.surveys.find((s) => s.projectId === pid && s.kind === 'pre');
  const post = d.surveys.find((s) => s.projectId === pid && s.kind === 'post');
  const sat = d.surveys.find((s) => s.projectId === pid && s.kind === 'satisfaction');
  const actSrc = (f: (a: Activity) => string) => ap.map((a) => ({ id: a.id, label: a.title, value: f(a) }));
  const m: Metric[] = [
    { key: 'exec', group: 'execution', label: 'تقدم التنفيذ', value: ex.pct, target: 100, unit: '%', pct: ex.pct, method: `(مجموع أوزان العناصر المنجزة ÷ مجموع الأوزان) × 100. ${UNIT_ACTIVITY_LABEL}.`, sources: [{ id: 'units', label: 'الأوزان المنجزة / الكلية', value: `${ex.done} / ${ex.total}` }, ...ex.acts.map((a) => ({ id: a.id, label: a.title, value: a.status === 'approved' ? 'معتمد ✓' : a.status === 'submitted' ? 'بانتظار الاعتماد' : 'مخطط' }))] },
    { key: 'tasks', group: 'execution', label: 'إنجاز المهام', value: tasks.filter((t) => t.status === 'done').length, target: tasks.length, unit: 'مهمة', pct: pctOf(tasks.filter((t) => t.status === 'done').length, tasks.length), method: 'عدد المهام المنجزة ÷ إجمالي مهام المشروع.', sources: tasks.map((t) => ({ id: t.id, label: t.title, value: t.status === 'done' ? 'منجزة' : t.status === 'doing' ? 'قيد التنفيذ' : 'لم تبدأ' })) },
    { key: 'overdue', group: 'execution', label: 'مهام متأخرة', value: overdue.length, unit: 'مهمة', pct: null, method: 'مهام غير منجزة تجاوزت موعدها بحسب تاريخ اليوم.', sources: overdue.map((t) => ({ id: t.id, label: t.title, value: `استحقاق ${t.due}` })) },
    { key: 'registered', group: 'results', label: 'المسجلون عبر المنصة', value: d.participants.filter((x) => x.projectId === pid).length, target: p.targets.beneficiaries, unit: 'مسجل', pct: pctOf(d.participants.filter((x) => x.projectId === pid).length, p.targets.beneficiaries), method: 'عدد المشاركين المسجلين بالاسم عبر رابط التسجيل أو من فريق الجمعية، مقابل مستهدف المستفيدين.', sources: [{ id: 'link', label: 'عبر الرابط', value: String(d.participants.filter((x) => x.projectId === pid && x.source === 'link').length) }, { id: 'manual', label: 'إضافة يدوية / في الموقع', value: String(d.participants.filter((x) => x.projectId === pid && x.source !== 'link').length) }] },
    { key: 'workshops', group: 'results', label: 'الورش المنفذة', value: ap.filter((a) => a.type === 'workshop').length, target: p.targets.workshops, unit: 'ورشة', pct: pctOf(ap.length, p.targets.workshops), method: 'عدد الورش المعتمدة فقط ÷ مستهدف المشروع.', sources: actSrc((a) => a.date) },
    { key: 'attendance', group: 'results', label: 'إجمالي مرات الحضور', value: att, target: p.targets.attendance, unit: 'حضور', pct: pctOf(att, p.targets.attendance), method: 'مجموع الحضور الفعلي في الأنشطة المعتمدة. يُعدّ كل حضور مرة واحدة حتى لو تكرر الشخص، ولا يساوي المستفيدين الفريدين.', sources: actSrc((a) => `${a.actualAttendees} من ${a.targetAttendees}`) },
    { key: 'beneficiaries', group: 'results', label: 'المستفيدون الفريدون', value: uniq, target: p.targets.beneficiaries, unit: 'مستفيد', pct: pctOf(uniq, p.targets.beneficiaries), method: 'عدد المشاركين المختلفين (بالاسم) الذين حُضّروا في أنشطة معتمدة، بعد إزالة التكرار.', sources: [{ id: 'att', label: 'مرات الحضور قبل إزالة التكرار', value: String(att) }, { id: 'uniq', label: 'بعد إزالة التكرار', value: String(uniq) }] },
    { key: 'avgAttendance', group: 'results', label: 'متوسط الحضور للورشة', value: Math.round(avg * 10) / 10, target: Math.round(avgTarget * 10) / 10, unit: 'حاضر', pct: pctOf(avg, avgTarget), method: 'إجمالي الحضور ÷ عدد الورش المعتمدة؛ والمستهدف متوسط مستهدفات الورش نفسها.', sources: actSrc((a) => String(a.actualAttendees)) },
    { key: 'hours', group: 'results', label: 'ساعات التدريب', value: hrs, target: p.targets.hours, unit: 'ساعة', pct: pctOf(hrs, p.targets.hours), method: 'مجموع ساعات الأنشطة المعتمدة.', sources: actSrc((a) => `${a.hours} ساعة`) },
    { key: 'timely', group: 'results', label: 'الالتزام بموعد التوثيق', value: ap.length ? Math.round((timely.length / ap.length) * 100) : 0, target: 100, unit: '%', pct: ap.length ? Math.round((timely.length / ap.length) * 100) : 0, method: 'نسبة الأنشطة التي وُثقت خلال 3 أيام من تاريخ تنفيذها ÷ الأنشطة المعتمدة.', sources: actSrc((a) => `تأخر ${a.docLagDays ?? 0} يوم`) },
    post && pre
      ? { key: 'learning', group: 'results', label: 'تحسن نتيجة التعلم', value: post.score - pre.score, unit: 'نقطة', pct: null, method: 'متوسط الاستبانة البعدية − متوسط الاستبانة القبلية. مؤشر وصفي لا يثبت أثرًا سببيًا.', sources: [{ id: pre.id, label: 'قبلي', value: `${pre.score} (ن=${pre.n})` }, { id: post.id, label: 'بعدي', value: `${post.score} (ن=${post.n})` }] }
      : { key: 'learning', group: 'results', label: 'تحسن نتيجة التعلم', value: 0, unit: 'نقطة', pct: null, pending: true, method: 'يتطلب استبانة قبلية وبعدية مقترنة. المتوفر الآن: ' + (pre ? 'القبلية فقط' : 'لا شيء') + '.', sources: pre ? [{ id: pre.id, label: 'قبلي', value: `${pre.score} (ن=${pre.n})` }] : [], note: 'بانتظار الاستبانة البعدية' },
    sat
      ? { key: 'satisfaction', group: 'results', label: 'رضا المشاركين', value: sat.score, target: 100, unit: '%', pct: sat.score, method: 'متوسط نتيجة استبانة الرضا المدخلة.', sources: [{ id: sat.id, label: 'استبانة الرضا', value: `${sat.score}% (ن=${sat.n})` }] }
      : { key: 'satisfaction', group: 'results', label: 'رضا المشاركين', value: 0, unit: '%', pct: null, pending: true, method: 'لم تُدخل استبانة الرضا بعد.', sources: [], note: 'غير مُدخلة' },
  ];
  return m;
}

/* ---------------- جاهزية التقرير ---------------- */
export function agreedRequirementsFor(d: DemoData, funderOrgId: string, pid: string): Requirement[] {
  return d.requirements.filter((r) => r.projectId === pid && (r.state === 'agreed' || r.state === 'amended') && (r.scope === 'shared' || r.partyOrgId === funderOrgId));
}
const managerOf = (d: DemoData, pid: string) => d.users.find((u) => u.orgRole === 'projectManager' && u.assignedProjectIds.includes(pid))?.id ?? d.users.find((u) => u.orgRole === 'executive')?.id ?? 'u2';

export function readinessFor(d: DemoData, r: ReportSchedule): { pct: number; items: ReadinessItem[]; missing: ReadinessItem[] } {
  const reqs = agreedRequirementsFor(d, r.funderOrgId, r.projectId);
  const acts = actsOf(d, r.projectId).filter((a) => day(a.date) >= r.periodStart && day(a.date) <= r.periodEnd);
  const done = acts.filter((a) => a.status === 'approved');
  const due = acts.filter((a) => day(a.date) <= day(d.now));
  const surveys = d.surveys.filter((s) => s.projectId === r.projectId);
  const ev = (a: Activity, k: string) => d.evidence.some((e) => e.activityId === a.id && e.kind === k);
  const items: ReadinessItem[] = reqs.map((q): ReadinessItem => {
    const base = { id: q.id, title: q.title, mandatory: q.mandatory, source: q.source, owner: managerOf(d, r.projectId) };
    switch (q.check) {
      case 'all_documented': { const miss = due.filter((a) => a.status !== 'approved'); return { ...base, ok: miss.length === 0, owner: miss[0]?.assigneeId ?? base.owner, detail: miss.length ? `غير معتمدة: ${miss.map((a) => a.title).join('، ')}` : `كل الأنشطة المستحقة (${due.length}) معتمدة` }; }
      case 'attendance_lists': { const miss = done.filter((a) => !ev(a, 'attendance') && Object.keys(a.attendance).length === 0); return { ...base, ok: miss.length === 0, detail: miss.length ? `بلا قائمة حضور: ${miss.map((a) => a.title).join('، ')}` : 'قوائم الحضور مكتملة' }; }
      case 'photo_evidence': { const miss = done.filter((a) => !ev(a, 'photo')); return { ...base, ok: miss.length === 0, owner: miss[0]?.assigneeId ?? base.owner, detail: miss.length ? `بلا صور توثيق: ${miss.map((a) => a.title).join('، ')}` : 'صور التوثيق مكتملة' }; }
      case 'satisfaction_survey': { const s = surveys.find((x) => x.kind === 'satisfaction'); return { ...base, ok: !!s, detail: s ? `رضا ${s.score}% (ن=${s.n})` : 'لم تُدخل نتائج استبانة الرضا' }; }
      case 'learning_survey': { const ok = surveys.some((x) => x.kind === 'post') && surveys.some((x) => x.kind === 'pre'); return { ...base, ok, detail: ok ? 'قبلي وبعدي متوفران' : 'الاستبانة البعدية غير مدخلة' }; }
      case 'expense_summary': { const n = d.expenses.filter((e) => e.projectId === r.projectId).length; return { ...base, ok: n > 0, detail: n ? `${n} بنود مصروفات مسجلة` : 'لا مصروفات مسجلة' }; }
      default: return { ...base, ok: true, detail: 'بند إجرائي — يُراجع بشريًا' };
    }
  });
  const okN = items.filter((i) => i.ok).length;
  return { pct: items.length ? Math.round((okN / items.length) * 100) : 100, items, missing: items.filter((i) => !i.ok) };
}

export function reportStatus(d: DemoData, r: ReportSchedule): ReportStatus {
  if (r.delivery) return 'sent';
  if (r.approval) return 'approved';
  const rd = readinessFor(d, r);
  if (day(d.now) > r.dueAt && rd.missing.some((m) => m.mandatory)) return 'overdue_incomplete';
  return 'draft';
}
export const hasMandatoryMissing = (d: DemoData, r: ReportSchedule) => readinessFor(d, r).missing.some((m) => m.mandatory);

export function buildReport(d: DemoData, r: ReportSchedule): ReportContent {
  const p = projectOf(d, r.projectId);
  const party = p.parties.find((x) => x.orgId === r.funderOrgId)!;
  const pol = party.policy;
  const all = computeMetrics(d, r.projectId);
  const rd = readinessFor(d, r);
  const acts = actsOf(d, r.projectId).filter((a) => day(a.date) >= r.periodStart && day(a.date) <= r.periodEnd);
  const reveal = (a: Activity) => a.status === 'approved' || pol.showUnapprovedActivities;
  const exp = pol.showFinance ? d.expenses.filter((e) => e.projectId === r.projectId) : [];
  const ap = acts.filter((a) => a.status === 'approved');
  const att = sum(ap.map((a) => a.actualAttendees ?? 0));
  const ex = executionUnits(d, r.projectId);
  const ev = d.evidence.filter((e) => e.projectId === r.projectId && e.audience === 'shared' && pol.evidenceKinds.includes(e.kind) && (!e.activityId || acts.some((a) => a.id === e.activityId && a.status === 'approved')));
  const challenges: string[] = [];
  acts.filter((a) => a.status !== 'approved' && day(a.date) <= day(d.now)).forEach((a) => challenges.push(`لم يكتمل اعتماد توثيق «${a.title}» حتى تاريخ إعداد التقرير.`));
  ap.filter((a) => (a.actualAttendees ?? 0) < a.targetAttendees * 0.85).forEach((a) => challenges.push(`حضور «${a.title}» ${a.actualAttendees} من ${a.targetAttendees} مستهدف.`));
  rd.missing.forEach((m) => { const left = daysBetween(d.now, r.dueAt); challenges.push(`بند ناقص: ${m.title} — المسؤول: ${userName(d, m.owner)} — ${left > 0 ? `الاستحقاق بعد ${arDays(left)}` : left === 0 ? 'الاستحقاق اليوم' : `متأخر ${arDays(-left)}`}.`); });
  if (!challenges.length) challenges.push('لا توجد تحديات مسجلة في الفترة.');
  const upcoming = actsOf(d, r.projectId).filter((a) => a.status !== 'approved' && day(a.date) > day(d.now)).slice(0, 3);
  return {
    reportId: r.id, projectId: r.projectId, funderOrgId: r.funderOrgId, generatedAt: d.now, scope: `بيانات معتمدة فقط • الفترة ${r.periodStart} إلى ${r.periodEnd} • مُرشّحة بحسب سياسة اطلاع ${orgName(d, r.funderOrgId)}`,
    summary: `خلال الفترة نُفذت ${ap.length} من ${acts.length} أنشطة مخططة بإجمالي ${att} مرة حضور و${uniqueBeneficiaries(ap)} مستفيدًا فريدًا و${sum(ap.map((a) => a.hours ?? 0))} ساعة تدريب. تقدم التنفيذ ${ex.pct}% وجاهزية هذا التقرير ${rd.pct}%. الأرقام محسوبة من سجلات حضور بالأسماء.`,
    progress: ex.pct,
    stages: p.stages.map((s) => ({ name: s.name, pct: executionUnits(d, r.projectId, s.id).pct })),
    activities: acts.map((a) => ({ id: a.id, title: a.title, date: a.date, target: a.targetAttendees, status: reveal(a) ? a.status : 'planned', attendees: reveal(a) ? a.actualAttendees : null, hours: reveal(a) ? a.hours : null })),
    metrics: [...all.filter((m) => m.group === 'results'), ...all.filter((m) => m.key === 'exec')],
    expenses: pol.showFinance ? exp.map((e) => ({ title: e.title, amount: e.amount })) : null,
    totalSpent: pol.showFinance ? sum(exp.map((e) => e.amount)) : null, budget: pol.showFinance ? p.budget : null,
    evidence: ev.map((e) => ({ title: e.title, kind: e.kind })), surveys: d.surveys.filter((s) => s.projectId === r.projectId),
    challenges, nextPlan: upcoming.length ? upcoming.map((a) => `${a.title} — ${a.date}`) : ['لا أنشطة قادمة مجدولة ضمن الفترة.'],
    readiness: rd, sourceIds: [...acts.map((a) => a.id), ...ev.map((e) => (e as any).id ?? '').filter(Boolean)],
  };
}

export function projectStageStatus(d: DemoData, p: Project, stageId: string) {
  const u = executionUnits(d, p.id, stageId);
  return u.total === 0 ? 'upcoming' : u.pct === 100 ? 'done' : u.done > 0 || d.now >= p.stages.find((s) => s.id === stageId)!.start ? 'active' : 'upcoming';
}
