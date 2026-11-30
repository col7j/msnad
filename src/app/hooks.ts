import { useStore, type Result } from '../repositories/store';
import { toast } from '../components/ui';
import { computeMetrics, executionUnits, pctOf, readinessFor, day, reportStatus } from '../calculations/calc';
import type { DemoData, User } from '../domain/types';
import { visibleProjects } from '../permissions/view';

export const useMe = () => { const d = useStore(); return { d, me: d.users.find((u) => u.id === d.currentUserId)! }; };
export function run(r: Result, ok?: string): boolean { if (!r.ok) { toast(r.error, 'err'); return false; } if (ok) toast(ok); return true; }

export const ROLE_LABEL: Record<string, string> = { executive: 'مدير الجمعية', programManager: 'مدير البرامج', projectManager: 'مدير المشروع', executor: 'عضو الفريق التنفيذي', funderExecutive: 'المدير التنفيذي للداعم', funderObserver: 'مسؤول المتابعة', platformAdmin: 'إدارة مسند' };
export const isManagerRole = (u: User) => ['executive', 'programManager', 'projectManager'].includes(u.orgRole);

export function pulseFor(d: DemoData, pid: string, funderOrgId?: string) {
  const ms = computeMetrics(d, pid);
  const g = (k: string) => ms.find((m) => m.key === k)!;
  const results = Math.round((g('workshops').pct! + g('attendance').pct! + g('hours').pct! + g('beneficiaries').pct!) / 4);
  const reps = d.reports.filter((r) => r.projectId === pid && (!funderOrgId || r.funderOrgId === funderOrgId) && !r.delivery).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const next = reps[0];
  const readiness = next ? readinessFor(d, next).pct : 100;
  return { execution: executionUnits(d, pid).pct, results, readiness, nextReport: next };
}

export interface Alert { id: string; level: 'red' | 'yellow' | 'blue'; text: string; to: string }
export function alertsFor(d: DemoData, u: User): Alert[] {
  const out: Alert[] = []; const today = day(d.now);
  const projs = visibleProjects(d, u).filter((p) => p.parties.find((x) => x.orgId === u.orgId)?.status !== 'invited');
  projs.forEach((p) => {
    if (u.orgRole === 'platformAdmin') return;
    const side = p.parties.find((x) => x.orgId === u.orgId)?.role;
    if (side === 'executor') {
      d.tasks.filter((t) => t.projectId === p.id && t.status !== 'done' && t.due < today && (u.orgRole !== 'executor' || t.assigneeId === u.id)).forEach((t) => out.push({ id: t.id, level: 'red', text: `مهمة متأخرة: ${t.title}`, to: `/app/projects/${p.id}/tasks` }));
      d.activities.filter((a) => a.projectId === p.id && a.status === 'planned' && a.date <= today && (u.orgRole !== 'executor' || a.assigneeId === u.id)).forEach((a) => out.push({ id: a.id, level: 'yellow', text: `«${a.title}» بانتظار التوثيق`, to: `/app/projects/${p.id}/activities?doc=${a.id}` }));
      if (u.orgRole !== 'executor') {
        d.activities.filter((a) => a.projectId === p.id && a.status === 'submitted').forEach((a) => out.push({ id: 'ap' + a.id, level: 'blue', text: `«${a.title}» بانتظار اعتمادك`, to: `/app/projects/${p.id}/activities` }));
        d.requests.filter((r) => r.projectId === p.id && r.toOrgId === u.orgId && (r.state === 'open' || r.state === 'revision_requested')).forEach((r) => out.push({ id: r.id, level: 'yellow', text: `طلب بانتظار ردك: ${r.title}`, to: `/app/projects/${p.id}/requests?t=${r.id}` }));
      }
    }
    if (u.orgRole !== 'executor') d.reports.filter((r) => r.projectId === p.id && (side === 'executor' || r.funderOrgId === u.orgId) && !r.delivery).forEach((r) => {
      const left = Math.round((Date.parse(r.dueAt) - Date.parse(today)) / 86400000); const miss = readinessFor(d, r).missing.filter((m) => m.mandatory).length;
      if (reportStatus(d, r) === 'overdue_incomplete') out.push({ id: r.id, level: 'red', text: `تقرير متأخر وناقص: ${r.title}`, to: `/app/reports/${r.id}` });
      else if (left <= 14 && miss) out.push({ id: r.id, level: 'yellow', text: `${r.title} يستحق بعد ${left} يوم وينقصه ${miss} بند إلزامي`, to: `/app/reports/${r.id}` });
    });
    if (side === 'funder') d.requests.filter((r) => r.projectId === p.id && r.fromOrgId === u.orgId && r.state === 'answered').forEach((r) => out.push({ id: r.id, level: 'blue', text: `تم الرد على طلبك: ${r.title}`, to: `/app/projects/${p.id}/requests?t=${r.id}` }));
  });
  visibleProjects(d, u).filter((p) => p.parties.find((x) => x.orgId === u.orgId)?.status === 'invited').forEach((p) => out.push({ id: 'inv' + p.id, level: 'blue', text: `دعوة للمشاركة في «${p.name}»`, to: `/app/projects/${p.id}` }));
  return out;
}
export { pctOf };
