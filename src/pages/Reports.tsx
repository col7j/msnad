import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Printer, Send, ShieldCheck, AlertTriangle, CheckCircle2, FileX2, Undo2, ClipboardPen } from 'lucide-react';
import { Button, Card, Chip, Empty, Field, Input, Modal, Select, SectionTitle, Textarea, Toggle, Ring, Bar, fmtDate, fmtN, fmtTime, Logo, SimChip, MetricDrawer } from '../components/ui';
import type { ReportStatus, Metric } from '../domain/types';
import { useMe, run } from '../app/hooks';
import { act, actAndDeliver } from '../repositories/store';
import * as W from '../workflows/workflows';
import { buildReport, orgName, projectOf, readinessFor, reportStatus, userName } from '../calculations/calc';
import { getProjectViewForActor, visibleProjects } from '../permissions/view';

export const ReportStatusChip = ({ s }: { s: ReportStatus }) => {
  const m: Record<ReportStatus, [string, any]> = { draft: ['مسودة قيد التكوين', 'blue'], overdue_incomplete: ['متأخر وناقص', 'red'], approved: ['معتمد', 'green'], sent: ['أُرسل (محاكاة)', 'violet'] };
  return <Chip tone={m[s][1]} dot>{m[s][0]}</Chip>;
};

export function ReportsList() {
  const { d, me } = useMe(); const ps = visibleProjects(d, me).map((p) => p.id);
  const isF = d.orgs.find((o) => o.id === me.orgId)?.kind === 'funder';
  const rs = d.reports.filter((r) => ps.includes(r.projectId) && (!isF || r.funderOrgId === me.orgId) && getProjectViewForActor(d, me.id, r.projectId)).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  return (
    <div className="space-y-4 anim-up"><SectionTitle title="التقارير المرحلية" hint="تتكوّن من بيانات التنفيذ المعتمدة؛ لا إعادة إدخال" />
      {rs.length === 0 ? <Card><Empty title="لا تقارير" /></Card> : <div className="grid md:grid-cols-2 gap-4">{rs.map((r) => { const rd = readinessFor(d, r); return (
        <Link key={r.id} to={`/app/reports/${r.id}`}><Card hover className="p-5 flex items-center gap-4"><Ring pct={rd.pct} size={72} stroke={8} color="#895EF6" /><div className="flex-1 min-w-0"><div className="font-bold">{r.title}</div><div className="text-xs text-ink-200 mt-1">{projectOf(d, r.projectId).name} • الفترة {fmtDate(r.periodStart)} – {fmtDate(r.periodEnd)}</div><div className="text-xs text-ink-200">الاستحقاق {fmtDate(r.dueAt)}</div><div className="flex gap-1.5 mt-2 flex-wrap"><ReportStatusChip s={reportStatus(d, r)} />{rd.missing.length > 0 && <Chip tone="yellow">{rd.missing.length} ناقص</Chip>}</div></div></Card></Link>); })}</div>}
    </div>
  );
}

export function ReportPage() {
  const { id = '' } = useParams(); const nav = useNavigate(); const { d, me } = useMe();
  const r = d.reports.find((x) => x.id === id); const v = r && getProjectViewForActor(d, me.id, r.projectId);
  const [sel, setSel] = useState<Metric | null>(null); const [exc, setExc] = useState(false); const [reason, setReason] = useState(''); const [mailOpen, setMailOpen] = useState(false); const [survey, setSurvey] = useState(false);
  if (!r || !v || (v.side === 'funder' && r.funderOrgId !== me.orgId) || v.isExecutorOnly) return <Card className="p-8"><Empty icon={<FileX2 />} title="التقرير غير متاح لحسابك" action={<Link to="/app/reports"><Button variant="secondary">التقارير</Button></Link>} /></Card>;
  const status = reportStatus(d, r); const live = buildReport(d, r); const frozen = r.approval?.snapshot;
  const c = frozen ?? live; const stale = !!frozen && JSON.stringify({ ...frozen, generatedAt: 0 }) !== JSON.stringify({ ...live, generatedAt: 0 });
  const mandatoryMissing = live.readiness.missing.filter((m) => m.mandatory);
  const canApprove = v.canManage && !r.approval; const funderUsers = d.projects.find((p) => p.id === r.projectId)!.parties.find((x) => x.orgId === r.funderOrgId)!.representativeIds;
  const isExec = v.side === 'executor';
  return (
    <div className="space-y-5 anim-up">
      <div className="no-print flex flex-wrap items-center justify-between gap-3"><div><Link to="/app/reports" className="text-sm text-blue-700">← التقارير</Link><h1 className="text-2xl font-black mt-1">{r.title}</h1><div className="flex gap-2 mt-2 flex-wrap items-center"><ReportStatusChip s={status} /><span className="text-xs text-ink-200">استحقاق {fmtDate(r.dueAt)}</span>{r.approval?.exception && <Chip tone="orange">اعتماد باستثناء موثق</Chip>}</div></div>
        <div className="flex gap-2 flex-wrap"><Button variant="secondary" icon={<Printer size={16} />} onClick={() => window.print()}>طباعة / PDF</Button>
          {canApprove && <Button icon={<ShieldCheck size={16} />} disabled={mandatoryMissing.length > 0} onClick={() => run(act((x) => W.approveReport(x, me.id, r.id)), 'اعتُمد التقرير — يمكنك إرساله للداعم')}>اعتماد التقرير</Button>}
          {r.approval && !r.delivery && v.canManage && <Button variant="secondary" icon={<Undo2 size={15} />} onClick={() => run(act((x) => W.revokeApproval(x, me.id, r.id)))}>سحب الاعتماد</Button>}
          {r.approval && !r.delivery && isExec && <Button icon={<Send size={16} />} onClick={() => setMailOpen(true)}>إرسال للداعم (محاكاة)</Button>}</div></div>

      {isExec && (
        <div className="grid lg:grid-cols-3 gap-4 no-print">
          <Card className="p-5 lg:col-span-2"><div className="flex items-center gap-4"><Ring pct={live.readiness.pct} size={84} stroke={9} color="#895EF6" /><div><div className="font-bold">جاهزية التقرير</div><p className="text-sm text-ink-200">{live.readiness.missing.length === 0 ? 'كل المتطلبات مكتملة.' : `${live.readiness.missing.length} بند ناقص${mandatoryMissing.length ? ` — منها ${mandatoryMissing.length} إلزامي يمنع الاعتماد` : ''}`}</p></div></div>
            <ul className="mt-4 divide-y divide-n-200">{live.readiness.items.map((i) => (
              <li key={i.id} className="py-2.5 flex items-start gap-2.5 text-sm">{i.ok ? <CheckCircle2 size={18} className="text-green-900 mt-0.5 shrink-0" /> : <AlertTriangle size={18} className={i.mandatory ? 'text-red-700 mt-0.5 shrink-0' : 'text-yellow-900 mt-0.5 shrink-0'} />}
                <div className="flex-1"><div className="font-medium">{i.title} {!i.ok && <Chip tone={i.mandatory ? 'red' : 'yellow'}>{i.mandatory ? 'إلزامي' : 'استرشادي'}</Chip>}</div><div className="text-xs text-ink-200">{i.detail}{!i.ok && <> • المسؤول: {userName(d, i.owner)}</>} • {i.source}</div></div>
                {!i.ok && i.id === 'rq3' && v.canManage && <Button size="sm" variant="soft" icon={<ClipboardPen size={14} />} onClick={() => setSurvey(true)}>أدخل النتائج</Button>}
                {!i.ok && i.title.includes('استبانة تعلّم') && v.canManage && <Button size="sm" variant="soft" onClick={() => run(act((x) => W.addSurvey(x, me.id, r.projectId, 'post', 24, 79)), 'أُدخلت الاستبانة البعدية')}>أدخل البعدية</Button>}
                {!i.ok && !i.title.includes('استبانة') && i.id !== 'rq3' && <Link to={`/app/projects/${r.projectId}/activities`} className="text-xs text-blue-700 whitespace-nowrap">اذهب للمصدر</Link>}</li>))}</ul></Card>
          <Card className="p-5 space-y-4"><div><div className="font-bold mb-1">سياسة المراجعة</div><div className="flex items-start gap-3 text-sm"><Toggle on={r.reviewPolicy === 'auto_publish_after_complete'} label="الإرسال الآلي" onChange={(c) => v.canManage ? run(act((x) => W.setReviewPolicy(x, me.id, r.id, c ? 'auto_publish_after_complete' : 'manual_review_required')), c ? 'فُعّل الإرسال الآلي التجريبي' : 'عاد الاعتماد اليدوي') : undefined} /><div><b>إرسال آلي تجريبي عند الاكتمال</b><p className="text-xs text-ink-200 mt-0.5">اعتماد وإرسال داخل المحاكاة فقط عند اكتمال كل الإلزامي. الافتراضي: مراجعة بشرية.</p></div></div></div>
            {mandatoryMissing.length > 0 && !r.approval && me.orgRole === 'executive' && <div><Button size="sm" variant="secondary" onClick={() => setExc(true)}>اعتماد باستثناء موثق</Button><p className="text-xs text-ink-200 mt-1">صلاحية مدير الجمعية فقط، ويُسجَّل السبب في التقرير والسجل.</p></div>}
            {r.delivery && <div className="text-xs bg-violet-100/50 rounded-xl p-3">أُرسل في {fmtTime(r.delivery.at)} <SimChip>محاكاة</SimChip><Link className="block text-blue-700 mt-1" to="/app/mail">عرض في البريد</Link></div>}</Card>
        </div>)}
      {stale && isExec && <div className="no-print rounded-xl bg-yellow-100/70 text-orange-900 text-sm p-3">تغيّرت بيانات المشروع بعد الاعتماد؛ المعروض أدناه هو النسخة المعتمدة المجمّدة. اسحب الاعتماد لإعادة توليد التقرير من البيانات الحالية.</div>}
      {v.side === 'funder' && !r.approval && <div className="no-print rounded-xl bg-blue-100/40 text-blue-900 text-sm p-3">هذه مسودة حية تتحدث من بيانات التنفيذ، وسيصلك الإصدار المعتمد عبر البريد.</div>}

      <Card className="print-area p-6 md:p-10 max-w-4xl mx-auto w-full space-y-7">
        <div className="flex items-start justify-between gap-4 border-b border-n-200 pb-5"><div><Logo h={30} /><h2 className="text-2xl font-black mt-4">{r.title}</h2><div className="text-sm text-ink-500 mt-1">{projectOf(d, r.projectId).name} • {orgName(d, projectOf(d, r.projectId).parties.find((x) => x.role === 'executor')!.orgId)}</div></div>
          <div className="text-left text-xs text-ink-200 leading-6"><div>أُنشئ: {fmtTime(c.generatedAt)}</div><div>الفترة: {fmtDate(r.periodStart)} – {fmtDate(r.periodEnd)}</div><Chip tone="violet">تقرير تجريبي — بيانات افتراضية</Chip></div></div>
        <section><h3 className="font-bold text-lg mb-2">الملخص التنفيذي</h3><p className="leading-8 text-ink-500">{c.summary}</p><p className="text-xs text-ink-200 mt-2">النطاق: {c.scope}</p></section>
        <section><h3 className="font-bold text-lg mb-3">تقدم المراحل</h3><div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">{c.stages.map((s) => <div key={s.name}><div className="flex justify-between text-sm mb-1"><span>{s.name}</span><span className="num">{s.pct}%</span></div><Bar pct={s.pct} /></div>)}</div></section>
        <section><h3 className="font-bold text-lg mb-3">الأنشطة المنفذة</h3><table className="w-full text-sm"><thead className="text-xs text-ink-200 border-b border-n-200"><tr>{['النشاط', 'التاريخ', 'الحضور', 'الساعات', 'الحالة'].map((h) => <th key={h} className="text-right py-2 font-medium">{h}</th>)}</tr></thead><tbody className="divide-y divide-n-200">{c.activities.map((a) => <tr key={a.id}><td className="py-2.5">{a.title}</td><td className="num">{fmtDate(a.date)}</td><td className="num">{a.attendees ?? '—'} / {a.target}</td><td className="num">{a.hours ?? '—'}</td><td>{a.status === 'approved' ? '✓ معتمد' : a.status === 'submitted' ? 'بانتظار الاعتماد' : 'مخطط'}</td></tr>)}</tbody></table></section>
        <section><h3 className="font-bold text-lg mb-3">المؤشرات والنتائج <span className="no-print text-xs font-normal text-ink-200">(اضغط رقمًا لعرض مصدره)</span></h3><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{c.metrics.filter((m) => m.key !== 'exec').map((m) => (
          <button key={m.key} onClick={() => setSel(m)} className="text-right rounded-xl bg-n-50 p-3.5 hover:bg-blue-100/40 transition-colors"><div className="text-xs text-ink-200">{m.label}</div><div className="text-2xl font-bold num mt-1">{m.pending ? '—' : fmtN(m.value)}<span className="text-xs font-normal text-ink-200"> {m.pending ? m.note : m.unit}</span></div>{m.target !== undefined && !m.pending && m.unit !== '%' && <div className="text-[11px] text-ink-200">المستهدف {fmtN(m.target)}</div>}</button>))}</div></section>
        {c.expenses ? <section><h3 className="font-bold text-lg mb-3">المصروفات (تجريبية)</h3><div className="text-sm mb-2">المصروف <b className="num">{fmtN(c.totalSpent ?? 0)}</b> من ميزانية <b className="num">{fmtN(c.budget ?? 0)}</b> ريال</div><ul className="text-sm divide-y divide-n-200 border border-n-200 rounded-xl">{c.expenses.map((e, i) => <li key={i} className="flex justify-between px-3 py-2"><span>{e.title}</span><span className="num">{fmtN(e.amount)}</span></li>)}</ul></section> : <section className="text-sm text-ink-200 bg-n-50 rounded-xl p-3">قسم المصروفات غير مضمّن بحسب سياسة اطلاع هذه الجهة.</section>}
        <section><h3 className="font-bold text-lg mb-2">التوثيق المرفق</h3><div className="flex flex-wrap gap-2">{c.evidence.length ? c.evidence.map((e, i) => <Chip key={i}>{e.title}</Chip>) : <span className="text-sm text-ink-200">لا أدلة مسموحة.</span>}</div></section>
        <section className="grid sm:grid-cols-2 gap-6"><div><h3 className="font-bold text-lg mb-2">التحديات</h3><ul className="list-disc pr-5 text-sm leading-8 text-ink-500">{c.challenges.map((t, i) => <li key={i}>{t}</li>)}</ul></div><div><h3 className="font-bold text-lg mb-2">خطة الفترة القادمة</h3><ul className="list-disc pr-5 text-sm leading-8 text-ink-500">{c.nextPlan.map((t, i) => <li key={i}>{t}</li>)}</ul></div></section>
        {r.approval && <section className="border-t border-n-200 pt-4 text-sm text-ink-500">اعتمده: <b>{userName(d, r.approval.by)}</b> في {fmtTime(r.approval.at)}{r.approval.exception && <> — استثناء موثق: <b>{r.approval.exception}</b></>}</section>}
        <div className="text-[11px] text-ink-200 border-t border-n-200 pt-3">مُسند — نسخة استعراضية. جميع الجهات والبيانات افتراضية ولا يمثل هذا المستند تقريرًا حقيقيًا. مصادر البيانات: {c.sourceIds.length} سجل.</div>
      </Card>

      <MetricDrawer m={sel} onClose={() => setSel(null)} />
      <Modal open={exc} onClose={() => setExc(false)} title="اعتماد باستثناء موثق" footer={<><Button variant="ghost" onClick={() => setExc(false)}>إلغاء</Button><Button disabled={!reason.trim()} onClick={() => run(act((x) => W.approveReport(x, me.id, r.id, reason)), 'اعتُمد باستثناء موثق') && setExc(false)}>اعتماد</Button></>}>
        <p className="text-sm text-ink-500 mb-3 leading-7">النواقص الإلزامية: {mandatoryMissing.map((m) => m.title).join('، ')}. سيظهر الاستثناء وسببه في التقرير وسجل المشروع.</p><Field label="سبب الاستثناء"><Textarea value={reason} onChange={(e) => setReason(e.target.value)} autoFocus /></Field></Modal>
      <SurveyModal open={survey} onClose={() => setSurvey(false)} pid={r.projectId} />
      <SendModal open={mailOpen} onClose={() => setMailOpen(false)} rid={r.id} to={funderUsers} title={r.title} onSent={() => nav('/app/mail')} />
    </div>
  );
}
function SurveyModal({ open, onClose, pid }: { open: boolean; onClose: () => void; pid: string }) {
  const { me } = useMe(); const [n, setN] = useState('22'); const [s, setS] = useState('88');
  return <Modal open={open} onClose={onClose} title="نتائج استبانة رضا المشاركين" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button onClick={() => run(act((x) => W.addSurvey(x, me.id, pid, 'satisfaction', +n, +s)), 'سُجلت الاستبانة — اختفى النقص وارتفعت الجاهزية') && onClose()}>حفظ</Button></>}><div className="grid grid-cols-2 gap-3"><Field label="عدد المجيبين"><Input value={n} onChange={(e) => setN(e.target.value)} /></Field><Field label="متوسط الرضا (%)"><Input value={s} onChange={(e) => setS(e.target.value)} /></Field></div><p className="text-xs text-ink-200 mt-3">قيم تجريبية لأغراض العرض.</p></Modal>;
}
export function SendModal({ open, onClose, rid, to, title, onSent }: { open: boolean; onClose: () => void; rid: string; to: string[]; title: string; onSent?: () => void }) {
  const { d, me } = useMe(); const [body, setBody] = useState('السلام عليكم،\nنرفق التقرير المرحلي المعتمد للفترة. نسعد بملاحظاتكم عبر مساحة المشروع.\n\n(رسالة داخل بيئة المحاكاة)'); const [rcp, setRcp] = useState('all');
  return <Modal open={open} onClose={onClose} title="إرسال التقرير للداعم (محاكاة)" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button icon={<Send size={14} />} onClick={() => run(actAndDeliver((x) => W.sendEmail(x, me.id, { to: rcp === 'all' ? to : [rcp], subject: `${title} — معتمد`, body, reportId: rid })), 'أُرسلت الرسالة داخل البريد المحاكى') && (onClose(), onSent?.())}>إرسال</Button></>}>
    <div className="space-y-3"><div className="rounded-xl bg-violet-100/40 text-sm p-3">لن يُرسل شيء إلى بريد حقيقي؛ ستظهر الرسالة في صندوق الوارد التجريبي للمستلم.</div><Field label="إلى"><Select value={rcp} onChange={(e) => setRcp(e.target.value)}><option value="all">جميع ممثلي الداعم</option>{to.map((u) => <option key={u} value={u}>{userName(d, u)}</option>)}</Select></Field><Field label="نص الرسالة"><Textarea value={body} onChange={(e) => setBody(e.target.value)} /></Field><Chip tone="blue">مرفق: {title} (نسخة معتمدة)</Chip></div></Modal>;
}
