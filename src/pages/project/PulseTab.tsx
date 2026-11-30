import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { Card, MetricCard, MetricDrawer, SectionTitle, Bar, Ring, Chip, fmtDate } from '../../components/ui';
import type { Metric } from '../../domain/types';
import type { ProjectView } from '../../permissions/view';
import { useMe } from '../../app/hooks';
import { computeMetrics, executionUnits, projectStageStatus, readinessFor, reportStatus, orgName } from '../../calculations/calc';
import { ReportStatusChip } from '../Reports';

export default function PulseTab({ v }: { v: ProjectView }) {
  const { d } = useMe(); const [sel, setSel] = useState<Metric | null>(null);
  const p = v.project; const isF = v.side === 'funder';
  let ms = computeMetrics(d, p.id);
  if (isF) {
    const showU = !!v.party?.policy.showUnapprovedActivities;
    ms = ms.filter((m) => !['tasks', 'overdue'].includes(m.key)).map((m) => ({ ...m, sources: m.sources.map((s) => (!showU && s.value === 'بانتظار الاعتماد' ? { ...s, value: 'مخطط' } : s)).filter((s) => !(m.key === 'exec' && s.id === 'units')) }));
  }
  const grp = (g: string) => ms.filter((m) => m.group === g);
  const maxA = Math.max(...v.activities.map((a) => Math.max(a.targetAttendees, a.actualAttendees ?? 0)), 1);
  const reports = v.reports;
  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-5">
        <div><SectionTitle title="التنفيذ" hint="ما أُنجز من الأنشطة والمهام" /><div className="space-y-3">{grp('execution').map((m) => <MetricCard key={m.key} m={m} onClick={() => setSel(m)} />)}</div></div>
        <div><SectionTitle title="النتائج" hint="مؤشرات من الأنشطة المعتمدة فقط" /><div className="grid grid-cols-2 gap-3">{grp('results').map((m) => <MetricCard key={m.key} m={m} onClick={() => setSel(m)} />)}</div></div>
        <div><SectionTitle title="الجاهزية" hint="اكتمال متطلبات التقارير" />
          <div className="space-y-3">{reports.length === 0 && <Card className="p-4 text-sm text-ink-200">لا تقارير مجدولة لحسابك.</Card>}
            {reports.map((r) => { const rd = readinessFor(d, r); return (
              <Link key={r.id} to={`/app/reports/${r.id}`} className="block"><Card hover className="p-4"><div className="flex items-center gap-3"><Ring pct={rd.pct} size={64} stroke={7} color="#895EF6" /><div className="flex-1 min-w-0"><div className="text-sm font-bold truncate">{r.title}</div><div className="text-xs text-ink-200">استحقاق {fmtDate(r.dueAt)}</div><div className="mt-1.5 flex gap-1.5 flex-wrap"><ReportStatusChip s={reportStatus(d, r)} />{rd.missing.length > 0 && <Chip tone="yellow">{rd.missing.length} ناقص</Chip>}</div></div><FileText size={18} className="text-ink-200" /></div></Card></Link>); })}</div></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5"><SectionTitle title="الحضور: المستهدف مقابل الفعلي" hint="الأنشطة غير المعتمدة تظهر بلا رقم فعلي" />
          <div className="flex items-end gap-3 h-44 pt-2" role="img" aria-label="رسم أعمدة للحضور">
            {v.activities.filter((a) => a.type === 'workshop').map((a) => (
              <div key={a.id} className="flex-1 min-w-0 flex flex-col items-center gap-1.5 h-full justify-end"><div className="text-[11px] font-bold num">{a.status === 'approved' ? a.actualAttendees : '—'}</div>
                <div className="relative w-full max-w-10 flex items-end h-full"><div className="absolute bottom-0 inset-x-0 rounded-t-lg bg-n-200" style={{ height: `${(a.targetAttendees / maxA) * 100}%` }} />
                  <div className="absolute bottom-0 inset-x-0 rounded-t-lg bg-blue-500 transition-all duration-700" style={{ height: `${a.status === 'approved' ? ((a.actualAttendees ?? 0) / maxA) * 100 : 0}%` }} /></div>
                <div className="text-[10.5px] text-ink-200 text-center leading-tight line-clamp-2 h-7 w-full">{a.title.replace('ورشة ', '')}</div></div>))}
          </div>
          <div className="flex gap-4 text-xs text-ink-200 mt-2"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded bg-n-200" />المستهدف</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded bg-blue-500" />الفعلي المعتمد</span></div></Card>
        <Card className="p-5"><SectionTitle title="المراحل" />
          <div className="space-y-4">{p.stages.map((s) => { const u = executionUnits(d, p.id, s.id); const stt = projectStageStatus(d, p, s.id); return (
            <div key={s.id}><div className="flex items-center justify-between text-sm mb-1.5"><span className="font-medium">{s.name}</span><span className="flex items-center gap-2 text-xs text-ink-200"><Chip tone={stt === 'done' ? 'green' : stt === 'active' ? 'blue' : 'neutral'}>{stt === 'done' ? 'مكتملة' : stt === 'active' ? 'جارية' : 'قادمة'}</Chip><span className="num">{u.pct}%</span></span></div><Bar pct={u.pct} color={u.pct === 100 ? 'bg-green-700' : 'bg-blue-500'} /><div className="text-[11px] text-ink-200 mt-1">{fmtDate(s.start)} – {fmtDate(s.due)}</div></div>); })}</div></Card>
      </div>
      {v.side === 'executor' && <p className="text-xs text-ink-200">تلميح: عند اعتماد توثيق نشاط تتغير هذه اللوحة ولوحة كل داعم والتقارير في اللحظة نفسها، لأنها كلها تقرأ من حالة البيانات الواحدة. {v.parties.filter((x) => x.role === 'funder').length > 1 && `الداعمون: ${v.parties.filter((x) => x.role === 'funder').map((x) => orgName(d, x.orgId)).join('، ')}.`}</p>}
      <MetricDrawer m={sel} onClose={() => setSel(null)} />
    </div>
  );
}
