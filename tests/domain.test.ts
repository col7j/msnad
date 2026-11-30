import { describe, it, expect } from 'vitest';
import { buildSeed } from '../src/data/seed';
import { getProjectViewForActor, visibleProjects, userById } from '../src/permissions/view';
import { computeMetrics, readinessFor, buildReport, reportStatus, executionUnits } from '../src/calculations/calc';
import * as W from '../src/workflows/workflows';

const fresh = () => structuredClone(buildSeed());
const m = (d: ReturnType<typeof fresh>, k: string) => computeMetrics(d, 'p1').find((x) => x.key === k)!;

describe('T01 لحظة الإثبات: توثيق ورشة يغير كل شيء من المخزن نفسه', () => {
  it('26 حاضرًا ثم اعتماد يغير الحضور والتنفيذ والجاهزية', () => {
    const d = fresh();
    const att0 = m(d, 'attendance').value, ex0 = m(d, 'exec').value, rd0 = readinessFor(d, d.reports[0]).pct;
    W.documentActivity(d, 'u3', 'w4', { attendees: 26, hours: 3, notes: '', evidence: ['attendance', 'photo'], approve: false });
    expect(m(d, 'attendance').value).toBe(att0); // لم يُعتمد بعد: لا يُحتسب
    W.approveActivity(d, 'u2', 'w4');
    expect(m(d, 'attendance').value).toBe(att0 + 26);
    expect(m(d, 'exec').value).toBeGreaterThan(ex0);
    expect(readinessFor(d, d.reports[0]).pct).toBeGreaterThan(rd0);
    expect(buildReport(d, d.reports[0]).activities.find((a) => a.id === 'w4')!.attendees).toBe(26);
  });
  it('المنفذ لا يعتمد', () => {
    const d = fresh(); W.documentActivity(d, 'u3', 'w4', { attendees: 26, hours: 3, notes: '', evidence: [], approve: true });
    expect(d.activities.find((a) => a.id === 'w4')!.status).toBe('submitted');
    expect(() => W.approveActivity(d, 'u3', 'w4')).toThrow();
  });
  it('T09: التمييز بين الحضور والمستفيدين الفريدين', () => {
    const d = fresh(); expect(m(d, 'beneficiaries').value).toBeLessThan(m(d, 'attendance').value);
  });
});
describe('T02/T03 الصلاحيات وحجب الماليات', () => {
  it('كل جهة ترى مشاريعها', () => {
    const d = fresh();
    expect(visibleProjects(d, userById(d, 'u1')).map((p) => p.id).sort()).toEqual(['p1', 'p2']);
    expect(visibleProjects(d, userById(d, 'u5')).map((p) => p.id).sort()).toEqual(['p1', 'p2', 'p3']);
    expect(visibleProjects(d, userById(d, 'u7')).map((p) => p.id)).toEqual(['p1']);
    expect(visibleProjects(d, userById(d, 'u4')).map((p) => p.id).sort()).toEqual(['p1', 'p2']);
  });
  it('الداعم الثاني لا يرى الماليات في أي كائن', () => {
    const d = fresh(); const v = getProjectViewForActor(d, 'u7', 'p1')!;
    expect(v.expenses).toBeNull(); expect(v.project.budget).toBe(0);
    const json = JSON.stringify(v); expect(json).not.toContain('أتعاب مدرب'); expect(json).not.toContain('فاتورة');
    const rep = buildReport(d, d.reports.find((r) => r.id === 'r2')!); expect(rep.expenses).toBeNull(); expect(JSON.stringify(rep)).not.toContain('أتعاب');
  });
  it('الداعم الأول يرى الماليات', () => {
    const d = fresh(); expect(getProjectViewForActor(d, 'u5', 'p1')!.expenses!.length).toBeGreaterThan(0);
    expect(buildReport(d, d.reports[0]).totalSpent).toBe(26900);
  });
  it('تغيير السياسة يحجب فورًا', () => {
    const d = fresh(); W.setPolicy(d, 'u2', 'p1', 'o-f1', { showFinance: false });
    expect(getProjectViewForActor(d, 'u5', 'p1')!.expenses).toBeNull(); expect(buildReport(d, d.reports[0]).expenses).toBeNull();
  });
  it('المنفذ يرى أنشطته فقط ولا داعمين', () => {
    const d = fresh(); const v = getProjectViewForActor(d, 'u3', 'p1')!; expect(v.expenses).toBeNull(); expect(v.requests).toHaveLength(0);
    expect(getProjectViewForActor(d, 'u3', 'p3')).toBeNull();
  });
  it('الداعم لا يرى غير المعتمد ولا مهام الجمعية', () => {
    const d = fresh(); W.documentActivity(d, 'u3', 'w4', { attendees: 10, hours: 1, notes: 'سري', evidence: [], approve: false });
    const v = getProjectViewForActor(d, 'u7', 'p1')!; expect(v.activities.find((a) => a.id === 'w4')!.actualAttendees).toBeNull(); expect(v.tasks).toHaveLength(0);
    expect(v.parties.some((p) => p.orgId === 'o-f1')).toBe(false);
  });
});
describe('T04 إنشاء المشاريع', () => {
  it('جمعية تنشئ وتدعو داعمًا', () => {
    const d = fresh(); const id = W.createProject(d, 'u1', { name: 'مشروع اختبار', purpose: 'x', start: '2027-01-01', end: '2027-06-01', budget: 1000, workshops: 3, attendance: 60, hours: 9, counterpartOrgIds: ['o-f2'] });
    expect(d.projects.find((p) => p.id === id)!.parties).toHaveLength(2);
    expect(getProjectViewForActor(d, 'u7', id)!.invited).toBe(true);
    W.respondInvitation(d, 'u7', id, true); expect(d.projects.find((p) => p.id === id)!.status).toBe('active');
  });
  it('داعم ينشئ ويدعو جمعية، والجمعية تقبل', () => {
    const d = fresh(); const id = W.createProject(d, 'u5', { name: 'مشروع ممول', purpose: 'x', start: '2027-01-01', end: '2027-06-01', budget: 1000, workshops: 3, attendance: 60, hours: 9, counterpartOrgIds: ['o-assoc1'] });
    W.respondInvitation(d, 'u1', id, true); expect(getProjectViewForActor(d, 'u1', id)!.invited).toBe(false);
  });
  it('المنفذ لا ينشئ', () => { expect(() => W.createProject(fresh(), 'u3', { name: 'x', purpose: '', start: '2027-01-01', end: '2027-02-01', budget: 0, workshops: 1, attendance: 1, hours: 1, counterpartOrgIds: [] })).toThrow(); });
});
describe('T05 الطلبات والمتطلبات', () => {
  it('قبول طلب متطلب يضيفه ويخفض الجاهزية مع سجل', () => {
    const d = fresh(); const before = readinessFor(d, d.reports[0]); const n0 = d.requirements.length;
    W.resolveRequest(d, 'u2', 'th2', 'accept', 'تمت الموافقة');
    expect(d.requirements.length).toBe(n0 + 1); expect(d.requests.find((r) => r.id === 'th2')!.state).toBe('accepted');
    const after = readinessFor(d, d.reports[0]); expect(after.items.length).toBe(before.items.length + 1);
    expect(after.missing.some((x) => x.title.includes('استبانة تعلّم'))).toBe(true);
    expect(d.audit[0].action).toContain('متطلبًا');
  });
  it('تعديل متطلب معتمد ينشئ إصدارًا جديدًا ويحفظ القديم', () => {
    const d = fresh(); W.amendRequirement(d, 'u2', 'rq1', 'اعتماد التوثيق خلال يومين', 'تشديد'); const r = d.requirements.find((x) => x.id === 'rq1')!;
    expect(r.version).toBe(2); expect(r.history).toHaveLength(2); expect(r.history[0].title).toContain('اعتماد توثيق');
  });
});
describe('T06/T08 التقارير', () => {
  it('النواقص تظهر ثم تختفي، ولا اعتماد مع نقص إلزامي', () => {
    const d = fresh(); const r1 = d.reports[0];
    expect(readinessFor(d, r1).missing.map((x) => x.id)).toContain('rq3');
    expect(() => W.approveReport(d, 'u2', 'r1')).toThrow();
    W.documentActivity(d, 'u2', 'w4', { attendees: 26, hours: 3, notes: '', evidence: ['attendance', 'photo'], approve: true });
    W.addSurvey(d, 'u2', 'p1', 'satisfaction', 22, 88);
    expect(readinessFor(d, r1).missing).toHaveLength(0); W.approveReport(d, 'u2', 'r1'); expect(reportStatus(d, r1)).toBe('approved');
  });
  it('الاستثناء الموثق لمدير الجمعية فقط', () => {
    const d = fresh(); expect(() => W.approveReport(d, 'u2', 'r1', 'سبب')).toThrow(); W.approveReport(d, 'u1', 'r1', 'ظرف قاهر موثق'); expect(d.reports[0].approval!.exception).toBeTruthy();
  });
  it('التقرير يعيد الحساب بعد التعديل (لا أرقام قديمة)', () => {
    const d = fresh(); const a = buildReport(d, d.reports[0]).summary; W.documentActivity(d, 'u2', 'w4', { attendees: 30, hours: 3, notes: '', evidence: [], approve: true });
    expect(buildReport(d, d.reports[0]).summary).not.toBe(a);
  });
  it('الإرسال الآلي التجريبي', () => {
    const d = fresh(); W.setReviewPolicy(d, 'u2', 'r1', 'auto_publish_after_complete');
    W.documentActivity(d, 'u2', 'w4', { attendees: 26, hours: 3, notes: '', evidence: ['attendance'], approve: true }); expect(d.reports[0].approval).toBeUndefined();
    W.addSurvey(d, 'u2', 'p1', 'satisfaction', 20, 90); expect(d.reports[0].approval).toBeDefined(); expect(d.emails[0].system).toBe(true);
  });
  it('تنبيه تجاوز الاستحقاق', () => { const d = fresh(); d.now = '2026-12-06T10:00:00'; expect(reportStatus(d, d.reports.find((r) => r.id === 'r2')!)).toBe('overdue_incomplete'); });
});
describe('T13 البريد المحاكى', () => {
  it('اعتماد ثم إرسال ثم وصول وقراءة', () => {
    const d = fresh(); W.approveReport(d, 'u1', 'r1', 'استثناء'); const id = W.sendEmail(d, 'u2', { to: ['u5'], subject: 'تقرير', body: '', reportId: 'r1' });
    expect(d.reports[0].delivery).toBeDefined(); W.deliverEmail(d, id); W.readEmail(d, 'u5', id); expect(d.emails[0].status).toBe('read'); expect(d.emails[0].attachments[0].snapshot.reportId).toBe('r1');
    expect(() => W.sendEmail(d, 'u2', { to: ['u5'], subject: 'x', body: '', reportId: 'r3' })).toThrow();
  });
});
describe('MCP المحاكى', () => {
  it('رحلة الربط والاستيراد وانعكاسها', () => {
    const d = fresh(); const att0 = m(d, 'attendance').value;
    const id = W.saveIntegration(d, 'u2', { systemId: 'assoc-sys', mcpServer: '', auth: 'oauth-sim', tools: ['get_project_pulse'] });
    expect(() => W.importDataset(d, 'u2', id, 'attendance')).toThrow(); W.markTested(d, 'u2', id, true);
    expect(() => W.importDataset(d, 'u2', id, 'attendance')).toThrow(/الصلاحية/);
    d.integrations[0].tools.push('import_records'); W.importDataset(d, 'u2', id, 'attendance');
    expect(m(d, 'attendance').value).toBe(att0 + 24); expect(() => W.importDataset(d, 'u2', id, 'attendance')).toThrow();
    expect(d.activities.some((a) => a.source === 'mcp-sim')).toBe(true);
  });
});
describe('تقدم التنفيذ', () => { it('بداية السيناريو', () => { const d = fresh(); expect(executionUnits(d, 'p1').pct).toBeGreaterThan(30); }); });
describe('المشاركون والتحضير بالأسماء', () => {
  it('التسجيل عبر الرابط يضيف مشاركًا ويرفض الجوال الخاطئ وعدم الموافقة', () => {
    const d = fresh(); const n = d.participants.length;
    const id = W.registerParticipant(d, 'khutwa-26', { name: 'مها السالم', phone: '0511112222', city: 'جدة', category: 'طالب', consent: true, activityIds: ['w4', 'w5'] });
    expect(d.participants.length).toBe(n + 1); expect(d.participants.find((x) => x.id === id)!.activityIds).toEqual(['w4', 'w5']);
    expect(() => W.registerParticipant(d, 'khutwa-26', { name: 'مها السالم', phone: '123', city: '', category: '', consent: true, activityIds: [] })).toThrow(/الجوال/);
    expect(() => W.registerParticipant(d, 'khutwa-26', { name: 'مها السالم', phone: '0511112223', city: '', category: '', consent: false, activityIds: [] })).toThrow(/الموافقة/);
    expect(() => W.registerParticipant(d, 'bad', { name: 'مها السالم', phone: '0511112224', city: '', category: '', consent: true, activityIds: [] })).toThrow(/غير صالح/);
    W.registerParticipant(d, 'khutwa-26', { name: 'مها السالم', phone: '0511112222', city: 'جدة', category: 'طالب', consent: true, activityIds: ['w6'] });
    expect(d.participants.length).toBe(n + 1); // نفس الجوال: تحديث لا تكرار
  });
  it('تحضير بالأسماء ينعكس على الحضور والكشف', () => {
    const d = fresh(); const reg = W.registeredFor(d, 'w4').map((x) => x.id);
    W.documentActivity(d, 'u2', 'w4', { presentIds: reg.slice(0, 20), hours: 3, notes: '', evidence: [], approve: true });
    const a = d.activities.find((x) => x.id === 'w4')!; expect(a.actualAttendees).toBe(20); expect(Object.values(a.attendance).filter((s) => s === 'absent')).toHaveLength(reg.length - 20);
    expect(() => W.documentActivity(d, 'u2', 'w5', { presentIds: [99999], hours: 1, notes: '', evidence: [], approve: false })).toThrow();
  });
  it('الداعم لا يرى الكشف إلا بعد الموافقة، وبموافقة المشارك فقط وبجوال مخفي', () => {
    const d = fresh(); expect(getProjectViewForActor(d, 'u7', 'p1')!.participants).toHaveLength(0);
    const id = W.createRequest(d, 'u7', { projectId: 'p1', kind: 'roster', title: 'طلب كشف المشاركين', text: 'نرجو الكشف' });
    W.resolveRequest(d, 'u2', id, 'accept');
    const v = getProjectViewForActor(d, 'u7', 'p1')!; expect(v.rosterAccess).toBe(true);
    expect(v.participants.length).toBeGreaterThan(0); expect(v.participants.every((x) => x.consent)).toBe(true);
    expect(v.participants.every((x) => x.phone.includes('•••'))).toBe(true);
    expect(getProjectViewForActor(d, 'u5', 'p1')!.participants).toHaveLength(0); // الداعم الآخر لم يُمنح
  });
});
