import { Link } from 'react-router-dom';
import { Plus, Building2, FolderKanban, Plug, Mail, ShieldCheck } from 'lucide-react';
import { Card, SectionTitle, Chip, Button, Empty, fmtDate } from '../components/ui';
import { useMe, alertsFor, ROLE_LABEL, run } from '../app/hooks';
import { visibleProjects } from '../permissions/view';
import { AlertList, AuditList, ProjectCard, TaskStatus } from '../components/shared';
import { act } from '../repositories/store';
import * as W from '../workflows/workflows';
import { orgName, readinessFor, reportStatus } from '../calculations/calc';
import { ReportStatusChip } from './Reports';

export default function Dashboard() {
  const { d, me } = useMe();
  const projects = visibleProjects(d, me); const alerts = alertsFor(d, me);
  const org = d.orgs.find((o) => o.id === me.orgId)!;
  const isFunder = org.kind === 'funder'; const isAdmin = org.kind === 'platform';
  const invited = projects.filter((p) => p.parties.find((x) => x.orgId === me.orgId)?.status === 'invited');
  const mine = projects.filter((p) => !invited.includes(p));
  const myTasks = d.tasks.filter((t) => t.assigneeId === me.id && t.status !== 'done');
  const myAudit = d.audit.filter((a) => (isAdmin ? a.visibility === 'shared' : mine.some((p) => p.id === a.projectId) && (!isFunder || a.visibility === 'shared' || (a.visibility === 'finance' && mine.some((p) => p.parties.find((x) => x.orgId === me.orgId)?.policy.showFinance)))));
  const reports = d.reports.filter((r) => mine.some((p) => p.id === r.projectId) && (isAdmin ? false : isFunder ? r.funderOrgId === me.orgId : true)).sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  return (
    <div className="space-y-6 anim-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><div className="flex items-center gap-2 mb-1"><Chip tone="blue">{ROLE_LABEL[me.orgRole]}</Chip><span className="text-xs text-ink-200">تاريخ السيناريو: {fmtDate(d.now)}</span></div>
          <h1 className="text-2xl md:text-3xl font-black">أهلًا {me.displayName.split(' ')[0]}</h1><p className="text-ink-200 mt-1">{org.name} — {isAdmin ? 'لوحة التشغيل والدعم' : isFunder ? 'لوحة المتابعة للجهة الداعمة' : me.orgRole === 'executor' ? 'مهامك وأنشطتك اليوم' : 'لوحة إدارة المشاريع'}</p></div>
        {!isAdmin && me.orgRole !== 'executor' && me.orgRole !== 'funderObserver' && <Link to="/app/projects/new"><Button icon={<Plus size={16} />}>مشروع جديد</Button></Link>}
      </div>

      {isAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[['الجهات', d.orgs.length - 1, Building2], ['المشاريع', d.projects.length, FolderKanban], ['الربط التجريبي', d.integrations.length, Plug], ['رسائل محاكاة', d.emails.length, Mail]].map(([l, v, I]: any) => (
            <Card key={l} className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-blue-100/60 grid place-items-center text-blue-700"><I size={20} /></div><div><div className="text-2xl font-bold num">{v}</div><div className="text-xs text-ink-200">{l}</div></div></Card>
          ))}
          <Card className="p-4 col-span-2 md:col-span-4 flex gap-3 items-start bg-violet-100/40 border-violet-100"><ShieldCheck className="text-violet-700 mt-0.5" /><p className="text-sm leading-7">دور إدارة مسند: دعم وتشغيل ومراجعة جودة النظام. <b>لا تملك صلاحية الاعتماد نيابة عن الجمعيات أو الداعمين</b>، ولا ترى الماليات ولا الأدلة المحجوبة.</p></Card>
        </div>
      )}

      {invited.length > 0 && (
        <Card className="p-5 border-blue-300 bg-blue-100/20"><SectionTitle title="دعوات بانتظار قرارك" />
          <div className="grid md:grid-cols-2 gap-3">{invited.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-n-200 p-4 flex flex-col gap-3"><div><div className="font-bold">{p.name}</div><div className="text-sm text-ink-200">دعوة من {orgName(d, p.creatorOrgId)}</div></div>
              <div className="flex gap-2"><Button size="sm" onClick={() => run(act((x) => W.respondInvitation(x, me.id, p.id, true)), 'انضممت إلى المشروع')}>قبول الدعوة</Button><Button size="sm" variant="secondary" onClick={() => run(act((x) => W.respondInvitation(x, me.id, p.id, false)))}>اعتذار</Button><Link to={`/app/projects/${p.id}`}><Button size="sm" variant="ghost">معاينة</Button></Link></div></div>
          ))}</div></Card>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div><SectionTitle title={isFunder ? 'المشاريع التي تموّلها' : 'المشاريع'} hint="كل بطاقة تعرض نبض المشروع: تنفيذ • نتائج • جاهزية" />
            {mine.length ? <div className="grid md:grid-cols-2 gap-4">{mine.map((p) => <ProjectCard key={p.id} d={d} p={p} funder={isFunder ? me.orgId : undefined} />)}</div> : <Card><Empty icon={<FolderKanban />} title="لا مشاريع بعد" hint="أنشئ مشروعًا أو انتظر دعوة." /></Card>}</div>
          {me.orgRole === 'executor' && (
            <div><SectionTitle title="مهامي المفتوحة" />
              <Card className="divide-y divide-n-200">{myTasks.length ? myTasks.map((t) => (
                <div key={t.id} className="p-4 flex items-center gap-3 flex-wrap"><div className="flex-1 min-w-48"><div className="font-medium text-sm">{t.title}</div><div className="text-xs text-ink-200">استحقاق {fmtDate(t.due)}</div></div><TaskStatus t={t} />
                  <Button size="sm" variant="soft" onClick={() => run(act((x) => W.setTaskStatus(x, me.id, t.id, 'done')), 'أُنجزت المهمة')}>إنجاز</Button></div>
              )) : <Empty title="لا مهام مفتوحة" />}</Card></div>
          )}
          {reports.length > 0 && (
            <div><SectionTitle title="التقارير المرحلية" hint="تتولد من بيانات التنفيذ — دون إعادة إدخال" />
              <Card className="divide-y divide-n-200">{reports.map((r) => { const rd = readinessFor(d, r); return (
                <Link key={r.id} to={`/app/reports/${r.id}`} className="p-4 flex items-center gap-3 hover:bg-n-50 transition-colors flex-wrap"><div className="flex-1 min-w-48"><div className="font-medium text-sm">{r.title}</div><div className="text-xs text-ink-200">استحقاق {fmtDate(r.dueAt)} • جاهزية {rd.pct}%{rd.missing.length ? ` • ${rd.missing.length} ناقص` : ''}</div></div><ReportStatusChip s={reportStatus(d, r)} /></Link>); })}</Card></div>
          )}
        </div>
        <div className="space-y-5">
          <div><SectionTitle title="التنبيهات" /><Card className="p-4"><AlertList alerts={alerts} /></Card></div>
          <div><SectionTitle title="سجل النشاط" /><Card className="p-4"><AuditList d={d} items={myAudit} limit={6} /></Card></div>
        </div>
      </div>
    </div>
  );
}
