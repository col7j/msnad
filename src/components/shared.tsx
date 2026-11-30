import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, ChevronLeft, Clock } from 'lucide-react';
import type { Activity, AuditEvent, DemoData, Project, Task } from '../domain/types';
import { Card, Chip, Ring, fmtDate, fmtTime, cx, Avatar } from './ui';
import { pulseFor, type Alert } from '../app/hooks';
import { orgName, userName } from '../calculations/calc';

export const PulseRings = ({ d, pid, funder, size = 64 }: { d: DemoData; pid: string; funder?: string; size?: number }) => {
  const p = pulseFor(d, pid, funder);
  return (
    <div className="flex items-center gap-3">
      {[['التنفيذ', p.execution, '#6984ED'], ['النتائج', p.results, '#20CBDD'], ['الجاهزية', p.readiness, '#895EF6']].map(([l, v, c]) => (
        <div key={l as string} className="text-center"><Ring pct={v as number} size={size} stroke={7} color={c as string} label={l as string} /><div className="text-[11px] text-ink-200 mt-1">{l}</div></div>
      ))}
    </div>
  );
};
export const statusLabel: Record<string, [string, 'blue' | 'green' | 'yellow' | 'neutral' | 'red']> = { invited: ['دعوة معلقة', 'yellow'], negotiating: ['قيد الاتفاق', 'yellow'], active: ['نشط', 'green'], closed: ['مغلق', 'neutral'] };

export function ProjectCard({ d, p, funder, invited }: { d: DemoData; p: Project; funder?: string; invited?: boolean }) {
  const [sl, st] = invited ? statusLabel.invited : statusLabel[p.status];
  const owner = d.orgs.find((o) => o.id === p.ownerOrgId)!;
  return (
    <Link to={`/app/projects/${p.id}`} className="block group">
      <Card hover className="p-5 h-full">
        <div className="flex items-start justify-between gap-2"><div><div className="font-bold text-[17px] group-hover:text-blue-700 transition-colors">{p.name}</div><div className="text-xs text-ink-200 mt-1">{orgName(d, p.parties.find((x) => x.role === 'executor')?.orgId ?? '')} • {fmtDate(p.start)} – {fmtDate(p.end)}</div></div><Chip tone={st} dot>{sl}</Chip></div>
        <div className="flex flex-wrap gap-1.5 mt-3">{p.parties.filter((x) => x.role === 'funder').map((x) => <Chip key={x.orgId} tone={x.status === 'active' ? 'cyan' : 'yellow'}>{orgName(d, x.orgId)}{x.status !== 'active' ? ' (مدعو)' : ''}</Chip>)}{p.imported && <Chip tone="violet">مستورد (محاكاة)</Chip>}</div>
        <div className="mt-4 flex items-center justify-between"><PulseRings d={d} pid={p.id} funder={funder} /><span className="text-blue-700 text-sm flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">فتح<ChevronLeft size={16} /></span></div>
        <span className="sr-only">{owner.name}</span>
      </Card>
    </Link>
  );
}

export function AlertList({ alerts }: { alerts: Alert[] }) {
  if (!alerts.length) return <div className="text-sm text-ink-200 py-4 text-center">لا توجد تنبيهات — كل شيء في موعده ✓</div>;
  const tone = { red: 'bg-red-100/50 text-red-900', yellow: 'bg-yellow-100/70 text-orange-900', blue: 'bg-blue-100/50 text-blue-900' };
  return (
    <ul className="space-y-2">{alerts.map((a) => (
      <li key={a.id}><Link to={a.to} className={cx('flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-transform hover:-translate-x-0.5', tone[a.level])}>{a.level === 'red' ? <AlertTriangle size={16} /> : a.level === 'yellow' ? <Clock size={16} /> : <Bell size={16} />}<span className="flex-1">{a.text}</span><ChevronLeft size={15} /></Link></li>
    ))}</ul>
  );
}
export function AuditList({ d, items, limit = 8 }: { d: DemoData; items: AuditEvent[]; limit?: number }) {
  if (!items.length) return <div className="text-sm text-ink-200 py-4 text-center">لا نشاط بعد.</div>;
  return (
    <ul className="space-y-3">{items.slice(0, limit).map((a) => (
      <li key={a.id} className="flex gap-3 text-sm"><Avatar name={userName(d, a.actor)} size={28} color={d.orgs.find((o) => o.id === d.users.find((u) => u.id === a.actor)?.orgId)?.color ?? '#1D1D39'} />
        <div className="min-w-0"><div><b>{userName(d, a.actor)}</b> {a.action}</div>{a.previous !== undefined && <div className="text-xs text-ink-200">من «{a.previous}» إلى «{a.next}»</div>}<div className="text-xs text-ink-200">{fmtTime(a.at)}{a.visibility !== 'shared' && <span className="mr-2 text-violet-700">{a.visibility === 'finance' ? 'مالي' : 'داخلي'}</span>}</div></div></li>
    ))}</ul>
  );
}
export const ActivityStatus = ({ a }: { a: Activity }) => a.status === 'approved' ? <Chip tone="green" dot>معتمد</Chip> : a.status === 'submitted' ? <Chip tone="yellow" dot>بانتظار الاعتماد</Chip> : <Chip tone="neutral" dot>مخطط</Chip>;
export const TaskStatus = ({ t }: { t: Task }) => t.status === 'done' ? <Chip tone="green" dot>منجزة</Chip> : t.status === 'doing' ? <Chip tone="blue" dot>قيد التنفيذ</Chip> : <Chip tone="neutral" dot>لم تبدأ</Chip>;
