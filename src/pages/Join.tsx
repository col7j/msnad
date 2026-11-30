import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, CalendarDays, MapPin, Phone, Mail, ChevronDown, BookOpen, UserCheck, ClipboardList, Backpack, Search } from 'lucide-react';
import { Button, Card, Chip, Field, Input, Select, Logo, Check, cx, fmtDate, Toasts, toast } from '../components/ui';
import { useStore, act } from '../repositories/store';
import * as W from '../workflows/workflows';
import { CATEGORIES } from '../data/seed';
import { orgName } from '../calculations/calc';

const CITIES = ['الرياض', 'جدة', 'المدينة المنورة', 'الدمام', 'أبها', 'تبوك', 'مدينة أخرى'];
type Tab = 'reg' | 'hub' | 'me';

export default function Join() {
  const { code = '' } = useParams(); const d = useStore();
  const p = d.projects.find((x) => x.registrationCode === code);
  const [tab, setTab] = useState<Tab>('reg'); const [doneId, setDoneId] = useState<number | null>(null);
  const [me, setMe] = useState<number | null>(null);
  if (!p) return <div className="min-h-screen grid place-items-center p-6 text-center page-wash"><div><Logo h={34} className="mx-auto mb-6" /><h1 className="text-2xl font-black">الرابط غير صالح</h1><p className="text-ink-200 mt-2">تأكد من الرابط الذي وصلك من الجهة المنظمة.</p></div></div>;
  const exec = p.parties.find((x) => x.role === 'executor')!;
  const upcoming = d.activities.filter((a) => a.projectId === p.id && a.status !== 'approved' && a.date >= d.now.slice(0, 10));
  const tabs: [Tab, string, any][] = [['reg', 'التسجيل', ClipboardList], ['hub', 'مركز المعلومات', BookOpen], ['me', 'تسجيلي', UserCheck]];
  return (
    <div className="min-h-screen page-wash" dir="rtl">
      <header className="bg-white/85 backdrop-blur border-b border-n-200 sticky top-0 z-30"><div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between"><Logo h={26} /><span className="text-xs text-ink-200 truncate max-w-48">{orgName(d, exec.orgId)}</span></div></header>
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        <section className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#4461D7,#1D1D39)' }}>
          <div className="blob bg-violet-500 w-56 h-56 -top-16 -left-10" /><div className="relative"><Chip tone="blue" className="!bg-white/15 !text-white mb-3">برنامج تدريبي</Chip><h1 className="text-3xl sm:text-4xl font-black leading-tight">{p.name}</h1><p className="mt-3 text-blue-100 leading-8 max-w-xl">{p.purpose}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-blue-100"><span className="flex items-center gap-1.5"><CalendarDays size={15} />{fmtDate(p.start)} – {fmtDate(p.end)}</span><span className="flex items-center gap-1.5"><MapPin size={15} />{p.hub.location}</span></div></div></section>
        <div className="flex gap-1 bg-n-200/70 rounded-full p-1">{tabs.map(([k, l, I]) => <button key={k} onClick={() => setTab(k)} className={cx('flex-1 flex items-center justify-center gap-1.5 h-10 rounded-full text-sm font-medium transition-all', tab === k ? 'bg-white shadow-card text-blue-700' : 'text-ink-500')}><I size={16} /><span>{l}</span></button>)}</div>
        {tab === 'reg' && (doneId !== null ? <Success id={doneId} code={code} onHub={() => setTab('hub')} onMe={() => { setMe(doneId); setTab('me'); }} /> : p.registrationOpen ? <RegForm code={code} upcoming={upcoming} onDone={(id) => setDoneId(id)} /> : <Card className="p-8 text-center"><h2 className="text-xl font-bold">التسجيل مغلق حاليًا</h2><p className="text-ink-200 mt-2">تواصل مع الجهة المنظمة لمعرفة موعد فتح التسجيل.</p></Card>)}
        {tab === 'hub' && <Hub pid={p.id} />}
        {tab === 'me' && <MyReg pid={p.id} initial={me} />}
      </main>
      <Toasts />
    </div>
  );
}

function RegForm({ code, upcoming, onDone }: { code: string; upcoming: { id: string; title: string; date: string }[]; onDone: (id: number) => void }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', city: 'الرياض', category: CATEGORIES[0], consent: false, activityIds: upcoming.map((a) => a.id) });
  const [err, setErr] = useState('');
  const submit = (e: React.FormEvent) => { e.preventDefault(); let id = -1; const r = act((d) => { id = W.registerParticipant(d, code, f); }); if (r.ok) onDone(id); else setErr(r.error); };
  return (
    <Card className="p-5 sm:p-7"><form onSubmit={submit} className="space-y-4"><h2 className="text-xl font-black">سجّل بياناتك</h2>
      <Field label="الاسم الكامل"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" placeholder="الاسم الأول واسم العائلة" /></Field>
      <div className="grid sm:grid-cols-2 gap-3"><Field label="رقم الجوال"><Input inputMode="tel" dir="ltr" className="text-left" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="05XXXXXXXX" autoComplete="tel" /></Field><Field label="البريد الإلكتروني (اختياري)"><Input type="email" dir="ltr" className="text-left" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="المدينة"><Select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select></Field><Field label="وضعك الحالي"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field></div>
      <div><div className="text-[13px] font-medium text-ink-500 mb-2">الورش التي ترغب بحضورها</div><div className="space-y-2">{upcoming.map((a) => <label key={a.id} className="flex items-center gap-3 rounded-xl border border-n-200 px-3.5 py-3 cursor-pointer hover:border-blue-300"><input type="checkbox" className="h-4 w-4 accent-[#6984ED]" checked={f.activityIds.includes(a.id)} onChange={(e) => setF({ ...f, activityIds: e.target.checked ? [...f.activityIds, a.id] : f.activityIds.filter((x) => x !== a.id) })} /><span className="flex-1 text-sm font-medium">{a.title}</span><span className="text-xs text-ink-200">{fmtDate(a.date)}</span></label>)}{upcoming.length === 0 && <p className="text-sm text-ink-200">لا ورش قادمة حاليًا.</p>}</div></div>
      <div className="rounded-xl bg-n-50 p-3.5"><Check checked={f.consent} onChange={(c) => setF({ ...f, consent: c })} label={<span className="text-[13px] leading-6">أوافق على معالجة بياناتي لأغراض البرنامج، وعلى مشاركة قائمة المشاركين مع الجهة الداعمة عند طلبها لأغراض المتابعة والتقارير.</span>} /></div>
      {err && <div role="alert" className="text-sm text-red-700 bg-red-100/50 rounded-xl px-3 py-2">{err}</div>}
      <Button size="lg" className="w-full">إرسال التسجيل</Button></form></Card>
  );
}
function Success({ id, onHub, onMe }: { id: number; code: string; onHub: () => void; onMe: () => void }) {
  const d = useStore(); const x = d.participants.find((q) => q.id === id)!;
  return (
    <Card className="p-7 text-center"><div className="mx-auto h-16 w-16 rounded-full bg-green-100 grid place-items-center mb-4"><CheckCircle2 className="text-green-900" size={34} /></div><h2 className="text-2xl font-black">تم تسجيلك بنجاح</h2><p className="text-ink-500 mt-2">أهلًا {x.name.split(' ')[0]}، سنراك في الورش المسجّل بها.</p>
      <div className="mt-5 inline-block rounded-2xl bg-n-50 px-6 py-3"><div className="text-xs text-ink-200">رقم تسجيلك</div><div className="text-2xl font-black num tracking-wider" dir="ltr">MS-{String(1000 + id)}</div></div>
      <ul className="mt-5 text-sm space-y-1.5 text-ink-500">{x.activityIds.map((a) => { const act = d.activities.find((q) => q.id === a); return act ? <li key={a}>• {act.title} — {fmtDate(act.date)}</li> : null; })}</ul>
      <div className="flex flex-wrap gap-2 justify-center mt-6"><Button onClick={onHub}>مركز المعلومات</Button><Button variant="secondary" onClick={onMe}>تسجيلي</Button></div></Card>
  );
}
function Hub({ pid }: { pid: string }) {
  const d = useStore(); const p = d.projects.find((x) => x.id === pid)!; const acts = d.activities.filter((a) => a.projectId === pid).sort((a, b) => a.date.localeCompare(b.date)); const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-4">
      <Card className="p-5"><p className="leading-8 text-ink-500">{p.hub.welcome}</p></Card>
      <Card className="p-5"><h3 className="font-black mb-3 flex items-center gap-2"><CalendarDays size={18} className="text-blue-700" />جدول الورش</h3><ul className="divide-y divide-n-200">{acts.map((a) => <li key={a.id} className="py-3.5 flex gap-3"><div className="w-14 shrink-0 text-center rounded-xl bg-blue-100/40 py-1.5"><div className="text-lg font-black num leading-none">{new Date(a.date + 'T12:00').getDate()}</div><div className="text-[11px] text-ink-200">{new Date(a.date + 'T12:00').toLocaleDateString('ar-SA-u-ca-gregory', { month: 'short' })}</div></div><div className="min-w-0"><div className="font-bold text-sm">{a.title}</div><div className="text-xs text-ink-200 mt-0.5">{a.trainer} • {a.plannedHours} ساعات</div><div className="text-xs text-ink-200 flex items-center gap-1 mt-0.5"><MapPin size={11} />{a.location ?? p.hub.location}</div>{a.goal && <p className="text-[13px] text-ink-500 mt-1">{a.goal}</p>}</div></li>)}</ul></Card>
      <Card className="p-5"><h3 className="font-black mb-3 flex items-center gap-2"><Backpack size={18} className="text-violet-700" />ماذا تحضر معك؟</h3><ul className="space-y-1.5 text-sm text-ink-500">{p.hub.bring.map((b) => <li key={b} className="flex gap-2"><CheckCircle2 size={16} className="text-green-900 mt-0.5 shrink-0" />{b}</li>)}</ul></Card>
      <Card className="p-5"><h3 className="font-black mb-2">أسئلة شائعة</h3>{p.hub.faqs.map((f, i) => <div key={i} className="border-t border-n-200 first:border-0"><button className="w-full flex items-center justify-between py-3.5 text-right text-sm font-medium" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>{f.q}<ChevronDown size={17} className={cx('transition-transform text-ink-200', open === i && 'rotate-180')} /></button>{open === i && <p className="pb-3.5 text-sm text-ink-500 leading-7 anim-up">{f.a}</p>}</div>)}</Card>
      {(p.hub.phone || p.hub.email) && <Card className="p-5 flex flex-wrap gap-x-8 gap-y-2 text-sm"><span className="font-black">تواصل معنا</span>{p.hub.phone && <span className="flex items-center gap-1.5" dir="ltr"><Phone size={15} />{p.hub.phone}</span>}{p.hub.email && <span className="flex items-center gap-1.5" dir="ltr"><Mail size={15} />{p.hub.email}</span>}</Card>}
    </div>
  );
}
function MyReg({ pid, initial }: { pid: string; initial: number | null }) {
  const d = useStore(); const [phone, setPhone] = useState(''); const [id, setId] = useState<number | null>(initial); const [err, setErr] = useState('');
  const x = d.participants.find((q) => q.id === id && q.projectId === pid);
  const find = (e: React.FormEvent) => { e.preventDefault(); const f = d.participants.find((q) => q.projectId === pid && q.phone === W.normPhone(phone)); if (f) { setId(f.id); setErr(''); } else setErr('لم نجد تسجيلًا بهذا الرقم'); };
  if (!x) return <Card className="p-6"><form onSubmit={find} className="space-y-3"><h2 className="font-black text-lg">استعرض تسجيلك</h2><Field label="رقم الجوال المسجّل"><Input inputMode="tel" dir="ltr" className="text-left" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05XXXXXXXX" /></Field>{err && <div className="text-sm text-red-700">{err}</div>}<Button icon={<Search size={16} />}>بحث</Button></form></Card>;
  const acts = d.activities.filter((a) => a.projectId === pid).sort((a, b) => a.date.localeCompare(b.date));
  const attended = acts.filter((a) => a.attendance[x.id] === 'present').length; const reg = acts.filter((a) => x.activityIds.includes(a.id));
  return (
    <div className="space-y-4"><Card className="p-5 flex items-center gap-4 flex-wrap"><div className="flex-1 min-w-48"><div className="font-black text-lg">{x.name}</div><div className="text-xs text-ink-200 num" dir="ltr">MS-{1000 + x.id}</div></div><div className="text-center"><div className="text-3xl font-black num">{attended}<span className="text-base text-ink-200 font-normal"> / {reg.length}</span></div><div className="text-xs text-ink-200">ورش حضرتها</div></div></Card>
      <Card className="p-5"><h3 className="font-black mb-3">ورشي</h3><ul className="divide-y divide-n-200">{acts.map((a) => { const isReg = x.activityIds.includes(a.id); const st = a.attendance[x.id]; return (
        <li key={a.id} className="py-3 flex items-center gap-3 flex-wrap"><div className="flex-1 min-w-48"><div className="text-sm font-medium">{a.title}</div><div className="text-xs text-ink-200">{fmtDate(a.date)}</div></div>
          {st === 'present' ? <Chip tone="green" dot>حضرت</Chip> : st === 'absent' ? <Chip tone="red" dot>غبت</Chip> : isReg ? <Chip tone="blue" dot>مسجّل</Chip> : a.status !== 'approved' && a.date >= d.now.slice(0, 10) ? <Button size="sm" variant="soft" onClick={() => { act((q) => W.toggleRegistration(q, x.id, a.id, true)); toast('سُجّلت في الورشة'); }}>سجّلني</Button> : <Chip>—</Chip>}</li>); })}</ul></Card></div>
  );
}
