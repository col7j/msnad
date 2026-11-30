import { useState } from 'react';
import { Lock, Plus, Camera, ListChecks, ClipboardList, Receipt, BookOpen, Eye, UserPlus } from 'lucide-react';
import { Button, Card, Chip, Empty, Field, Input, Modal, Select, Toggle, Check, SectionTitle, Bar, fmtDate, fmtN, cx } from '../../components/ui';
import type { EvidenceKind } from '../../domain/types';
import { getProjectViewForActor, type ProjectView } from '../../permissions/view';
import { useMe, run } from '../../app/hooks';
import { act } from '../../repositories/store';
import * as W from '../../workflows/workflows';
import { orgName, sum, userName } from '../../calculations/calc';
import { AuditList } from '../../components/shared';

const KINDS: Record<EvidenceKind, [string, any]> = { photo: ['صور توثيق', Camera], attendance: ['قوائم حضور', ListChecks], survey: ['استبانات', ClipboardList], invoice: ['فواتير', Receipt], material: ['مواد تدريبية', BookOpen] };

export function PartiesTab({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const p = v.project; const [inv, setInv] = useState(false);
  const funders = p.parties.filter((x) => x.role === 'funder');
  const preview = (orgId: string) => { const rep = p.parties.find((x) => x.orgId === orgId)!.representativeIds[0]; return getProjectViewForActor(d, rep, p.id); };
  return (
    <div className="space-y-5">
      <SectionTitle title="الأطراف وسياسة الاطلاع" hint="أصل بيانات التنفيذ واحد؛ لكل داعم عرض مُرشَّح بحسب ما خُصص له" action={v.canManage && <Button icon={<UserPlus size={16} />} onClick={() => setInv(true)}>دعوة طرف</Button>} />
      <div className="grid md:grid-cols-2 gap-4">
        {v.parties.map((x) => { const org = d.orgs.find((o) => o.id === x.orgId)!; const pv = v.side === 'executor' && x.role === 'funder' ? preview(x.orgId) : null; return (
          <Card key={x.orgId} className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2"><div><div className="font-bold">{org.name}</div><div className="text-xs text-ink-200">{org.description}</div></div><div className="flex flex-col gap-1 items-end"><Chip tone={x.role === 'executor' ? 'blue' : 'cyan'}>{x.role === 'executor' ? 'جهة منفذة' : 'جهة داعمة'}</Chip>{x.status !== 'active' && <Chip tone="yellow">{x.status === 'invited' ? 'دعوة معلقة' : 'اعتذرت'}</Chip>}</div></div>
            <div className="text-xs text-ink-200">الممثلون: {x.representativeIds.map((i) => userName(d, i)).join('، ')}</div>
            {x.role === 'funder' && (v.canManage || v.orgId === x.orgId) && (
              <div className="rounded-xl bg-n-50 p-3.5 space-y-3"><div className="text-xs font-bold text-ink-200 flex items-center gap-1.5"><Eye size={13} />{v.orgId === x.orgId ? 'ما خُصص لك' : 'سياسة الاطلاع'}</div>
                <div className="flex items-center justify-between text-sm"><span>الماليات والمصروفات</span>{v.canManage ? <Toggle on={x.policy.showFinance} label="الماليات" onChange={(c) => run(act((s) => W.setPolicy(s, me.id, p.id, x.orgId, { showFinance: c })), c ? 'ظهرت الماليات لهذا الداعم' : 'حُجبت الماليات عن هذا الداعم')} /> : <Chip tone={x.policy.showFinance ? 'green' : 'red'}>{x.policy.showFinance ? 'مسموح' : 'محجوب'}</Chip>}</div>
                <div className="flex items-center justify-between text-sm"><span>كشف المشاركين بالأسماء</span>{v.canManage ? <Toggle on={x.policy.showParticipants} label="كشف المشاركين" onChange={(c) => run(act((s) => W.setPolicy(s, me.id, p.id, x.orgId, { showParticipants: c })), c ? 'صار الكشف ظاهرًا لهذا الداعم' : 'حُجب الكشف عن هذا الداعم')} /> : <Chip tone={x.policy.showParticipants ? 'green' : 'red'}>{x.policy.showParticipants ? 'مسموح' : 'محجوب'}</Chip>}</div>
                <div className="flex items-center justify-between text-sm"><span>الأنشطة غير المعتمدة</span>{v.canManage ? <Toggle on={x.policy.showUnapprovedActivities} label="غير المعتمد" onChange={(c) => run(act((s) => W.setPolicy(s, me.id, p.id, x.orgId, { showUnapprovedActivities: c })))} /> : <Chip tone={x.policy.showUnapprovedActivities ? 'green' : 'red'}>{x.policy.showUnapprovedActivities ? 'مسموح' : 'محجوب'}</Chip>}</div>
                <div><div className="text-sm mb-1.5">أنواع الأدلة</div><div className="flex flex-wrap gap-x-4 gap-y-2">{(Object.keys(KINDS) as EvidenceKind[]).filter((k) => k !== 'material').map((k) => <Check key={k} disabled={!v.canManage} checked={x.policy.evidenceKinds.includes(k)} onChange={(c) => run(act((s) => W.setPolicy(s, me.id, p.id, x.orgId, { kind: k, kindOn: c })))} label={KINDS[k][0]} />)}</div></div></div>)}
            {pv && x.status === 'active' && <div className="text-xs text-ink-500 bg-violet-100/40 rounded-xl p-3">معاينة ما يراه ممثلهم الآن: <b>{pv.activities.filter((a) => a.status === 'approved').length}</b> أنشطة معتمدة، <b>{pv.evidence.length}</b> دليلًا، الماليات: <b>{pv.expenses ? 'ظاهرة' : 'محجوبة'}</b>.</div>}
          </Card>); })}
      </div>
      {funders.length > 1 && <p className="text-xs text-ink-200">كل داعم يرى نفسه والجهة المنفذة فقط؛ ولا يرى الداعم الآخر ولا سياسته.</p>}
      {inv && <InviteModal v={v} onClose={() => setInv(false)} />}
    </div>
  );
}
function InviteModal({ v, onClose }: { v: ProjectView; onClose: () => void }) {
  const { d, me } = useMe(); const opts = d.orgs.filter((o) => o.kind === 'funder' && !v.parties.some((x) => x.orgId === o.id));
  const [o, setO] = useState(opts[0]?.id ?? ''); const [pol, setPol] = useState<'full' | 'limited'>('limited');
  return <Modal open onClose={onClose} title="دعوة جهة داعمة" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button disabled={!o} onClick={() => run(act((x) => W.inviteParty(x, me.id, v.project.id, o, pol)), 'أُرسلت الدعوة — سجّل دخول الجهة لتقبلها') && onClose()}>إرسال الدعوة</Button></>}>
    {opts.length === 0 ? <Empty title="كل الجهات الداعمة مرتبطة بالمشروع" /> : <div className="space-y-3"><Field label="الجهة"><Select value={o} onChange={(e) => setO(e.target.value)}>{opts.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select></Field><Field label="سياسة الاطلاع"><Select value={pol} onChange={(e) => setPol(e.target.value as any)}><option value="limited">محدود (بلا ماليات وفواتير)</option><option value="full">كامل</option></Select></Field></div>}</Modal>;
}

export function BudgetTab({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const [add, setAdd] = useState(false); const [f, setF] = useState({ title: '', category: 'تشغيل', amount: 0 });
  if (!v.expenses) return <Card className="p-10 text-center"><div className="mx-auto h-14 w-14 rounded-2xl bg-n-100 grid place-items-center mb-3"><Lock className="text-ink-200" /></div><div className="font-bold">الماليات غير متاحة لحسابك</div><p className="text-sm text-ink-200 mt-1 max-w-md mx-auto leading-7">{v.side === 'funder' ? 'سياسة الاطلاع المتفق عليها لا تشمل الماليات لهذه الجهة. لم تُرسل أي بيانات مالية إلى هذا العرض أصلًا.' : 'هذا الدور لا يملك صلاحية عرض الماليات.'}</p></Card>;
  const spent = sum(v.expenses.map((e) => e.amount)); const by = Object.entries(v.expenses.reduce((m: Record<string, number>, e) => ({ ...m, [e.category]: (m[e.category] ?? 0) + e.amount }), {}));
  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-3 gap-4"><Card className="p-5"><div className="text-xs text-ink-200">الميزانية</div><div className="text-2xl font-bold num mt-1">{fmtN(v.project.budget)} <span className="text-sm font-normal text-ink-200">ريال</span></div></Card>
        <Card className="p-5"><div className="text-xs text-ink-200">المصروف</div><div className="text-2xl font-bold num mt-1">{fmtN(spent)} <span className="text-sm font-normal text-ink-200">ريال</span></div><div className="mt-3"><Bar pct={Math.round((spent / v.project.budget) * 100)} color="bg-cyan-700" /></div></Card>
        <Card className="p-5"><div className="text-xs text-ink-200 mb-2">حسب الفئة</div>{by.map(([k, a]) => <div key={k} className="flex justify-between text-sm py-0.5"><span>{k}</span><span className="num">{fmtN(a)}</span></div>)}</Card></div>
      <SectionTitle title="بنود المصروفات" action={v.canManage && <Button icon={<Plus size={16} />} onClick={() => setAdd(true)}>تسجيل مصروف</Button>} />
      <Card className="overflow-x-auto"><table className="w-full text-sm min-w-[520px]"><thead className="bg-n-50 text-xs text-ink-200"><tr>{['البند', 'الفئة', 'التاريخ', 'المبلغ'].map((h) => <th key={h} className="text-right px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-n-200">{v.expenses.map((e) => <tr key={e.id}><td className="px-4 py-3">{e.title}{e.invoiceEvidenceId && <Chip tone="neutral" className="mr-2">فاتورة</Chip>}</td><td className="px-4 py-3 text-ink-500">{e.category}</td><td className="px-4 py-3 num">{fmtDate(e.date)}</td><td className="px-4 py-3 num font-medium">{fmtN(e.amount)}</td></tr>)}</tbody></table></Card>
      <Modal open={add} onClose={() => setAdd(false)} title="تسجيل مصروف" footer={<><Button variant="ghost" onClick={() => setAdd(false)}>إلغاء</Button><Button disabled={!f.title.trim() || f.amount <= 0} onClick={() => run(act((x) => W.addExpense(x, me.id, v.project.id, f.title, f.category, f.amount)), 'سُجل المصروف') && setAdd(false)}>حفظ</Button></>}>
        <div className="space-y-3"><Field label="البند"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field><div className="grid grid-cols-2 gap-3"><Field label="الفئة"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{['تدريب', 'تشغيل', 'مواد', 'أخرى'].map((c) => <option key={c}>{c}</option>)}</Select></Field><Field label="المبلغ (ريال)"><Input type="number" value={f.amount || ''} onChange={(e) => setF({ ...f, amount: +e.target.value })} /></Field></div></div></Modal>
      <span className="hidden">{d.now}{me.id}</span>
    </div>
  );
}

export function EvidenceTab({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const [add, setAdd] = useState(false); const [f, setF] = useState({ kind: 'photo' as EvidenceKind, title: '', activityId: '', audience: 'shared' as 'shared' | 'internal' });
  const canAdd = v.side === 'executor' && !v.readOnly; const [filter, setFilter] = useState('');
  const items = v.evidence.filter((e) => !filter || e.activityId === filter);
  return (
    <div className="space-y-4">
      <SectionTitle title="التوثيق والأدلة" hint="مرفقات التوثيق والأدلة" action={canAdd && <Button icon={<Plus size={16} />} onClick={() => setAdd(true)}>إضافة دليل</Button>} />
      <div className="flex gap-2 flex-wrap"><button onClick={() => setFilter('')} className={cx('rounded-full px-3 py-1 text-sm border', !filter ? 'bg-ink-900 text-white border-ink-900' : 'bg-white border-n-300')}>الكل</button>{v.activities.filter((a) => v.evidence.some((e) => e.activityId === a.id)).map((a) => <button key={a.id} onClick={() => setFilter(a.id)} className={cx('rounded-full px-3 py-1 text-sm border', filter === a.id ? 'bg-ink-900 text-white border-ink-900' : 'bg-white border-n-300')}>{a.title.replace('ورشة ', '')}</button>)}</div>
      {items.length === 0 ? <Card><Empty title="لا أدلة ظاهرة لحسابك" hint={v.side === 'funder' ? 'تظهر الأدلة المعتمدة والمسموح بها فقط.' : undefined} /></Card> : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{items.map((e) => { const [l, I] = KINDS[e.kind]; const tint = { photo: 'from-cyan-100 to-blue-100', attendance: 'from-green-100 to-cyan-100', survey: 'from-violet-100 to-magenta-100', invoice: 'from-yellow-100 to-orange-100', material: 'from-n-200 to-blue-100' }[e.kind]; return (
          <Card key={e.id} className="overflow-hidden"><div className={cx('h-24 bg-gradient-to-br grid place-items-center text-ink-700', tint)}><I size={30} /></div><div className="p-3"><div className="text-sm font-medium leading-snug line-clamp-2">{e.title}</div><div className="text-[11px] text-ink-200 mt-1.5 flex items-center justify-between"><span>{l}</span><span>{e.audience === 'internal' ? 'داخلي' : 'مشترك'}</span></div></div></Card>); })}</div>)}
      <Modal open={add} onClose={() => setAdd(false)} title="إضافة دليل" footer={<><Button variant="ghost" onClick={() => setAdd(false)}>إلغاء</Button><Button disabled={!f.title.trim()} onClick={() => run(act((x) => W.addEvidence(x, me.id, v.project.id, f.activityId || undefined, f.kind, f.title, f.audience)), 'أُضيف الدليل') && setAdd(false)}>إضافة</Button></>}>
        <div className="space-y-3"><div className="grid grid-cols-2 gap-3"><Field label="النوع"><Select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as EvidenceKind })}>{(Object.keys(KINDS) as EvidenceKind[]).map((k) => <option key={k} value={k}>{KINDS[k][0]}</option>)}</Select></Field><Field label="الجمهور"><Select value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value as any })}><option value="shared">مشترك مع الداعمين (بحسب السياسة)</option><option value="internal">داخلي للجمعية</option></Select></Field></div>
          <Field label="العنوان"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field><Field label="النشاط المرتبط"><Select value={f.activityId} onChange={(e) => setF({ ...f, activityId: e.target.value })}><option value="">— بلا —</option>{v.activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</Select></Field></div></Modal>
      <span className="hidden">{d.now}</span>
    </div>
  );
}
export function LogTab({ v }: { v: ProjectView }) { const { d } = useMe(); return <Card className="p-5 max-w-2xl"><SectionTitle title="سجل النشاط" hint="تغييرات وطلبات وقرارات المشروع" /><AuditList d={d} items={v.audit} limit={40} /></Card>; }
void orgName;
