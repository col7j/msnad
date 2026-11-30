import { useMemo, useState } from 'react';
import { Link2, Copy, ExternalLink, Share2, Plus, Search, Download, Lock, Printer, Settings2, Send, CheckCircle2, UserRound } from 'lucide-react';
import { Button, Card, Chip, Drawer, Empty, Field, Input, Modal, Select, Textarea, Check, SectionTitle, Toggle, toast, fmtDate, cx } from '../../components/ui';
import type { Participant } from '../../domain/types';
import type { ProjectView } from '../../permissions/view';
import { useMe, run } from '../../app/hooks';
import { act } from '../../repositories/store';
import * as W from '../../workflows/workflows';
import { CATEGORIES } from '../../data/seed';
import { copyText, downloadCsv, joinLink } from '../../lib';
import { NewRequestModal } from './Negotiation';

function stats(v: ProjectView, x: Participant) {
  const done = v.activities.filter((a) => a.status === 'approved' && x.activityIds.concat(Object.keys(a.attendance).filter((k) => +k === x.id).map(() => a.id)).includes(a.id));
  const present = done.filter((a) => a.attendance[x.id] === 'present').length;
  return { registered: x.activityIds.length, held: done.length, present };
}
function exportRows(v: ProjectView, list: Participant[], masked: boolean) {
  const acts = v.activities.filter((a) => a.status === 'approved');
  return [['الاسم', 'الجوال', 'المدينة', 'الفئة', ...acts.map((a) => a.title), 'إجمالي الحضور'], ...list.map((x) => [x.name, x.phone, x.city, x.category, ...acts.map((a) => (a.attendance[x.id] === 'present' ? 'حضر' : a.attendance[x.id] === 'absent' ? 'غاب' : '—')), acts.filter((a) => a.attendance[x.id] === 'present').length])].map((r) => (masked ? r : r));
}

export function ParticipantsTab({ v }: { v: ProjectView }) { return v.side === 'funder' ? <FunderRoster v={v} /> : <TeamParticipants v={v} />; }

function TeamParticipants({ v }: { v: ProjectView }) {
  const { me } = useMe(); const p = v.project; const link = joinLink(p.registrationCode);
  const [q, setQ] = useState(''); const [adding, setAdding] = useState(false); const [sel, setSel] = useState<Participant | null>(null); const [hub, setHub] = useState(false);
  const list = useMemo(() => v.participants.filter((x) => !q || x.name.includes(q) || x.phone.includes(q)), [v.participants, q]);
  const consent = v.participants.filter((x) => x.consent).length;
  return (
    <div className="space-y-5">
      <Card className="p-5 bg-gradient-to-br from-blue-100/40 to-white"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-black flex items-center gap-2"><Link2 size={18} className="text-blue-700" />رابط التسجيل العام</div><p className="text-sm text-ink-500 mt-1">شارك الرابط مع المشاركين: يسجّلون بياناتهم ويطّلعون على مركز المعلومات دون حساب.</p></div>
        {v.canManage && <label className="flex items-center gap-2 text-sm"><Toggle on={p.registrationOpen} label="فتح التسجيل" onChange={(c) => run(act((x) => W.setRegistrationOpen(x, me.id, p.id, c)), c ? 'فُتح باب التسجيل' : 'أُغلق باب التسجيل')} />{p.registrationOpen ? 'التسجيل مفتوح' : 'التسجيل مغلق'}</label>}</div>
        <div className="mt-3 flex flex-col sm:flex-row gap-2"><input readOnly dir="ltr" value={link} onFocus={(e) => e.currentTarget.select()} className="flex-1 min-w-0 h-11 rounded-xl border border-n-300 bg-white px-3 text-sm text-left" aria-label="رابط التسجيل" />
          <div className="flex gap-2"><Button icon={<Copy size={15} />} onClick={async () => toast((await copyText(link)) ? 'نُسخ الرابط' : 'تعذر النسخ', 'info')}>نسخ</Button>
            <a href={`#/join/${p.registrationCode}`} target="_blank" rel="noreferrer"><Button variant="secondary" icon={<ExternalLink size={15} />}>معاينة</Button></a>
            {'share' in navigator && <Button variant="secondary" icon={<Share2 size={15} />} onClick={() => navigator.share({ title: p.name, url: link }).catch(() => 0)}>مشاركة</Button>}</div></div>
        {v.canManage && <button onClick={() => setHub(true)} className="mt-3 text-sm text-blue-700 flex items-center gap-1.5"><Settings2 size={14} />تعديل مركز معلومات المشاركين</button>}</Card>
      <div className="grid grid-cols-3 gap-3">{[['المسجلون', v.participants.length], ['وافقوا على المشاركة', consent], ['عبر الرابط', v.participants.filter((x) => x.source === 'link').length]].map(([l, n]) => <Card key={l as string} className="p-4 text-center"><div className="text-2xl sm:text-3xl font-black num">{n}</div><div className="text-[11.5px] text-ink-200">{l}</div></Card>)}</div>
      <SectionTitle title="كشف المشاركين" hint="التحضير بالأسماء من تبويب الأنشطة ← توثيق" action={<div className="flex gap-2"><Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={() => downloadCsv(`مشاركو-${p.name}.csv`, exportRows(v, v.participants, false))}>تصدير</Button>{!v.isExecutorOnly && <Button size="sm" icon={<Plus size={15} />} onClick={() => setAdding(true)}>إضافة مشارك</Button>}</div>} />
      <div className="relative"><Search size={16} className="absolute top-3.5 right-3.5 text-ink-200" /><Input className="!pr-10" placeholder="ابحث بالاسم أو الجوال" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {list.length === 0 ? <Card><Empty icon={<UserRound />} title="لا مشاركين" hint="شارك رابط التسجيل أو أضف مشاركًا يدويًا." /></Card> : (
        <>
          <Card className="overflow-x-auto hidden md:block"><table className="w-full text-sm"><thead className="bg-n-50 text-xs text-ink-200"><tr>{['الاسم', 'الجوال', 'المدينة', 'الفئة', 'التسجيل', 'الحضور', ''].map((h) => <th key={h} className="text-right px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-n-200">{list.slice(0, 60).map((x) => { const s = stats(v, x); return <tr key={x.id} className="hover:bg-n-50/60 cursor-pointer" onClick={() => setSel(x)}><td className="px-4 py-2.5 font-medium">{x.name}{!x.consent && <Chip tone="yellow" className="mr-2">بلا موافقة</Chip>}</td><td className="px-4 py-2.5 num text-ink-500" dir="ltr">{x.phone}</td><td className="px-4 py-2.5 text-ink-500">{x.city}</td><td className="px-4 py-2.5 text-ink-500">{x.category}</td><td className="px-4 py-2.5 num">{s.registered} ورشة</td><td className="px-4 py-2.5 num">{s.held ? `${s.present} / ${s.held}` : '—'}</td><td className="px-4 py-2.5 text-blue-700 text-xs">التفاصيل</td></tr>; })}</tbody></table></Card>
          <div className="md:hidden space-y-2">{list.slice(0, 60).map((x) => { const s = stats(v, x); return <button key={x.id} onClick={() => setSel(x)} className="w-full text-right bg-white rounded-2xl border border-n-200 p-3.5 flex items-center gap-3"><span className="h-10 w-10 rounded-full bg-blue-100/60 grid place-items-center font-bold text-blue-900">{x.name[0]}</span><span className="flex-1 min-w-0"><span className="block font-medium text-sm truncate">{x.name}</span><span className="block text-xs text-ink-200">{x.city} • {x.category}</span></span><span className="text-xs text-ink-500 num">{s.held ? `${s.present}/${s.held}` : `${s.registered} ورشة`}</span></button>; })}</div>
          {list.length > 60 && <p className="text-xs text-ink-200 text-center">يعرض أول 60 من {list.length}؛ استخدم البحث أو التصدير للكشف الكامل.</p>}
        </>)}
      {adding && <AddParticipant v={v} onClose={() => setAdding(false)} />}
      <PDrawer v={v} x={sel} onClose={() => setSel(null)} />
      {hub && <HubModal v={v} onClose={() => setHub(false)} />}
    </div>
  );
}
function PDrawer({ v, x, onClose }: { v: ProjectView; x: Participant | null; onClose: () => void }) {
  const { d } = useMe(); const live = x && d.participants.find((q) => q.id === x.id);
  return (
    <Drawer open={!!live} onClose={onClose} title={live?.name ?? ''}>{live && <div className="space-y-4 text-sm"><div className="grid grid-cols-2 gap-3">{[['الجوال', live.phone], ['المدينة', live.city], ['الفئة', live.category], ['المصدر', live.source === 'link' ? 'رابط التسجيل' : live.source === 'walkin' ? 'تسجيل في الموقع' : 'إضافة يدوية']].map(([k, val]) => <div key={k} className="bg-n-50 rounded-xl p-3"><div className="text-xs text-ink-200">{k}</div><div className="font-medium mt-0.5">{val}</div></div>)}</div>
      <div>{live.consent ? <Chip tone="green" dot>وافق على مشاركة بياناته مع الداعم</Chip> : <Chip tone="yellow" dot>لا موافقة على مشاركة البيانات — لا يظهر في كشف الداعم</Chip>}</div>
      <div><div className="font-bold mb-2">الورش</div><ul className="divide-y divide-n-200 border border-n-200 rounded-xl">{v.activities.map((a) => { const st = a.attendance[live.id]; const reg = live.activityIds.includes(a.id); return <li key={a.id} className="flex items-center gap-2 px-3 py-2.5"><span className="flex-1"><span className="block">{a.title}</span><span className="text-xs text-ink-200">{fmtDate(a.date)}</span></span>{st === 'present' ? <Chip tone="green">حضر</Chip> : st === 'absent' ? <Chip tone="red">غاب</Chip> : <Check checked={reg} disabled={a.status === 'approved' || v.isExecutorOnly} onChange={(c) => act((s) => W.toggleRegistration(s, live.id, a.id, c))} label={<span className="text-xs">{reg ? 'مسجّل' : 'غير مسجّل'}</span>} />}</li>; })}</ul></div></div>}</Drawer>
  );
}
function AddParticipant({ v, onClose }: { v: ProjectView; onClose: () => void }) {
  const { me } = useMe(); const [f, setF] = useState({ name: '', phone: '', email: '', city: 'الرياض', category: CATEGORIES[0], consent: true, activityIds: [] as string[] });
  const upcoming = v.activities.filter((a) => a.status !== 'approved');
  return (
    <Modal open onClose={onClose} title="إضافة مشارك" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button disabled={!f.name.trim() || !f.phone.trim()} onClick={() => run(act((d) => { W.addParticipantManual(d, me.id, v.project.id, f); }), 'أُضيف المشارك') && onClose()}>إضافة</Button></>}>
      <div className="space-y-3"><Field label="الاسم الكامل"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></Field><div className="grid grid-cols-2 gap-3"><Field label="الجوال"><Input dir="ltr" className="text-left" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="05XXXXXXXX" /></Field><Field label="المدينة"><Input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field></div>
        <Field label="الفئة"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <div className="space-y-2"><div className="text-[13px] font-medium text-ink-500">تسجيل في الورش</div>{upcoming.map((a) => <Check key={a.id} checked={f.activityIds.includes(a.id)} onChange={(c) => setF({ ...f, activityIds: c ? [...f.activityIds, a.id] : f.activityIds.filter((x) => x !== a.id) })} label={a.title} />)}</div>
        <Check checked={f.consent} onChange={(c) => setF({ ...f, consent: c })} label="أكّد المشارك موافقته على معالجة بياناته ومشاركتها مع الداعم" /></div></Modal>
  );
}
function HubModal({ v, onClose }: { v: ProjectView; onClose: () => void }) {
  const { me } = useMe(); const h = v.project.hub; const [f, setF] = useState({ welcome: h.welcome, location: h.location, phone: h.phone, email: h.email });
  return <Modal open onClose={onClose} title="مركز معلومات المشاركين" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button onClick={() => run(act((d) => W.updateHub(d, me.id, v.project.id, f)), 'حُفظ مركز المعلومات') && onClose()}>حفظ</Button></>}><div className="space-y-3"><Field label="رسالة الترحيب"><Textarea value={f.welcome} onChange={(e) => setF({ ...f, welcome: e.target.value })} /></Field><Field label="الموقع"><Input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></Field><div className="grid grid-cols-2 gap-3"><Field label="هاتف التواصل"><Input dir="ltr" className="text-left" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field><Field label="بريد التواصل"><Input dir="ltr" className="text-left" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field></div></div></Modal>;
}

function FunderRoster({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const [ask, setAsk] = useState(false);
  const pending = v.requests.find((r) => r.kind === 'roster' && !['closed', 'rejected'].includes(r.state));
  if (!v.rosterAccess) return (
    <Card className="p-8 text-center max-w-xl mx-auto"><div className="mx-auto h-14 w-14 rounded-2xl bg-n-100 grid place-items-center mb-3"><Lock className="text-ink-200" /></div><div className="font-black text-lg">كشف المشاركين غير مشارَك بعد</div>
      <p className="text-sm text-ink-500 mt-2 leading-7">تحتفظ الجمعية بقائمة المشاركين بالأسماء (مع حضور كل ورشة). يمكنك طلب الكشف، وبعد موافقة الجمعية يظهر هنا ويمكن تصديره.</p>
      {pending ? <div className="mt-4"><Chip tone="yellow" dot>طلبك قيد المراجعة لدى الجمعية</Chip></div> : <Button className="mt-5" icon={<Send size={15} />} onClick={() => setAsk(true)}>طلب كشف المشاركين</Button>}
      {ask && <NewRequestModal v={v} onClose={() => setAsk(false)} preset={{ kind: 'roster', title: 'طلب كشف المشاركين', text: 'نرجو مشاركة كشف المشاركين الموثّق بالأسماء مع حضور كل ورشة لأغراض المتابعة والتقرير.' }} />}</Card>
  );
  const list = v.participants; const acts = v.activities.filter((a) => a.status === 'approved');
  return (
    <div className="space-y-4"><SectionTitle title="كشف المشاركين الموثّق" hint={`${list.length} مشاركًا وافقوا على مشاركة بياناتهم — الجوال مخفي جزئيًا`} action={<div className="flex gap-2"><Button size="sm" variant="secondary" icon={<Printer size={14} />} onClick={() => window.print()}>طباعة</Button><Button size="sm" icon={<Download size={14} />} onClick={() => downloadCsv(`كشف-المشاركين-${v.project.name}.csv`, exportRows(v, list, true))}>تصدير CSV</Button></div>} />
      <Card className="overflow-x-auto print-area"><table className="w-full text-sm min-w-[640px]"><thead className="bg-n-50 text-xs text-ink-200"><tr><th className="text-right px-4 py-2.5 font-medium">الاسم</th><th className="text-right px-3 font-medium">المدينة</th><th className="text-right px-3 font-medium">الجوال</th>{acts.map((a) => <th key={a.id} className="px-2 font-medium text-center max-w-24">{a.title.replace('ورشة ', '').slice(0, 14)}</th>)}<th className="px-3 font-medium text-center">الحضور</th></tr></thead>
        <tbody className="divide-y divide-n-200">{list.map((x) => <tr key={x.id}><td className="px-4 py-2.5 font-medium">{x.name}</td><td className="px-3 text-ink-500">{x.city}</td><td className="px-3 num text-ink-500" dir="ltr">{x.phone}</td>{acts.map((a) => <td key={a.id} className="text-center">{a.attendance[x.id] === 'present' ? <CheckCircle2 size={16} className="inline text-green-900" /> : a.attendance[x.id] === 'absent' ? <span className="text-red-700">✕</span> : <span className="text-n-400">—</span>}</td>)}<td className="text-center num font-medium">{acts.filter((a) => a.attendance[x.id] === 'present').length}/{acts.length}</td></tr>)}</tbody></table></Card>
      <span className="hidden">{d.now}{me.id}{cx('a')}</span></div>
  );
}
