import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, LineChart, Users2, LogIn, UserPlus, ChevronLeft } from 'lucide-react';
import { Button, Field, Input, Select, Logo, Avatar, cx, Toasts, toast } from '../components/ui';
import { useStore } from '../repositories/store';
import { login, loginAs, signup } from '../repositories/auth';
import { ROLE_LABEL } from '../app/hooks';
import type { OrgRole } from '../domain/types';
import { DEFAULT_PASSWORD } from '../data/seed';

export default function Login() {
  const d = useStore(); const nav = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>('in'); const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(''); const [pass, setPass] = useState(''); const [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', email: '', password: '', kind: 'association' as 'association' | 'funder', orgId: 'o-assoc1', newOrgName: '', role: 'projectManager' as OrgRole });
  if (d.currentUserId && d.users.some((u) => u.id === d.currentUserId)) return <Navigate to="/app" replace />;
  const orgs = d.orgs.filter((o) => o.kind === f.kind);
  const roles: OrgRole[] = f.kind === 'association' ? ['executive', 'projectManager', 'executor'] : ['funderExecutive', 'funderObserver'];
  const go = () => nav('/app');
  const submitIn = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setErr(''); const r = await login(email, pass); setBusy(false); r.ok ? go() : setErr(r.error); };
  const submitUp = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setErr(''); const r = await signup(f); setBusy(false); if (r.ok) { toast('تم إنشاء حسابك'); go(); } else setErr(r.error); };
  const quick = d.users.filter((u) => u.persona);
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] page-wash">
      <aside className="hidden lg:flex flex-col justify-between p-12 text-white relative overflow-hidden" style={{ background: 'linear-gradient(160deg,#313E9C 0%,#1D1D39 70%)' }}>
        <div className="blob bg-blue-500 w-80 h-80 -top-24 -left-20" /><div className="blob bg-violet-500 w-72 h-72 bottom-0 right-0" style={{ animationDelay: '-4s' }} />
        <Logo variant="symbol" h={44} className="relative" />
        <div className="relative max-w-md"><h1 className="text-5xl font-black leading-tight">من التخطيط<br />إلى الأثر</h1><p className="mt-5 text-lg text-blue-100 leading-9">مساحة عمل مشتركة تربط الجمعيات بالجهات الداعمة: تنفيذ واحد، متابعة شفافة، وتقارير تتكوّن من العمل نفسه.</p>
          <ul className="mt-8 space-y-4">{[[Users2, 'تسجيل المشاركين وتحضيرهم بالأسماء'], [LineChart, 'مؤشرات حية يراها الداعم لحظة التوثيق'], [ShieldCheck, 'صلاحيات اطلاع مخصصة لكل جهة']].map(([I, t]: any) => <li key={t} className="flex items-center gap-3"><span className="h-10 w-10 rounded-xl bg-white/10 grid place-items-center"><I size={20} /></span>{t}</li>)}</ul></div>
        <div className="relative text-xs text-blue-200">© مُسند</div>
      </aside>
      <main className="flex flex-col justify-center px-5 sm:px-10 py-10 max-w-xl w-full mx-auto">
        <div className="lg:hidden mb-8 flex justify-center"><Logo h={36} /></div>
        <div className="flex rounded-full bg-n-200/70 p-1 mb-6 self-start">{([['in', 'تسجيل الدخول', LogIn], ['up', 'إنشاء حساب', UserPlus]] as const).map(([k, l, I]) => <button key={k} onClick={() => { setMode(k); setErr(''); }} className={cx('flex items-center gap-2 px-5 h-10 rounded-full text-sm font-medium transition-all', mode === k ? 'bg-white shadow-card text-blue-700' : 'text-ink-500')}><I size={16} />{l}</button>)}</div>
        {mode === 'in' ? (
          <form onSubmit={submitIn} className="space-y-4"><h2 className="text-2xl font-black">مرحبًا بعودتك</h2><p className="text-ink-200 text-sm -mt-2">سجّل دخولك لمتابعة مشاريعك.</p>
            <Field label="البريد الإلكتروني"><Input type="email" autoComplete="username" dir="ltr" className="text-left" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required /></Field>
            <Field label="كلمة المرور"><Input type="password" autoComplete="current-password" dir="ltr" className="text-left" value={pass} onChange={(e) => setPass(e.target.value)} required /></Field>
            {err && <div role="alert" className="text-sm text-red-700 bg-red-100/50 rounded-xl px-3 py-2">{err}</div>}
            <Button size="lg" className="w-full" disabled={busy}>دخول</Button></form>
        ) : (
          <form onSubmit={submitUp} className="space-y-3.5"><h2 className="text-2xl font-black">إنشاء حساب جديد</h2>
            <Field label="الاسم الكامل"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
            <div className="grid sm:grid-cols-2 gap-3"><Field label="البريد الإلكتروني"><Input type="email" dir="ltr" className="text-left" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></Field><Field label="كلمة المرور"><Input type="password" dir="ltr" className="text-left" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></Field></div>
            <div className="grid sm:grid-cols-2 gap-3"><Field label="نوع الجهة"><Select value={f.kind} onChange={(e) => { const kind = e.target.value as any; setF({ ...f, kind, orgId: d.orgs.find((o) => o.kind === kind)?.id ?? 'new', role: kind === 'association' ? 'projectManager' : 'funderExecutive' }); }}><option value="association">جمعية منفذة</option><option value="funder">جهة داعمة</option></Select></Field>
              <Field label="الجهة"><Select value={f.orgId} onChange={(e) => setF({ ...f, orgId: e.target.value })}>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}<option value="new">+ جهة جديدة</option></Select></Field></div>
            {f.orgId === 'new' && <Field label="اسم الجهة الجديدة"><Input value={f.newOrgName} onChange={(e) => setF({ ...f, newOrgName: e.target.value })} /></Field>}
            <Field label="دورك في الجهة"><Select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as OrgRole })}>{roles.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</Select></Field>
            {err && <div role="alert" className="text-sm text-red-700 bg-red-100/50 rounded-xl px-3 py-2">{err}</div>}
            <Button size="lg" className="w-full" disabled={busy}>إنشاء الحساب</Button>
            <p className="text-xs text-ink-200">يُحفظ حسابك على هذا الجهاز.</p></form>
        )}
        <section className="mt-9"><div className="flex items-center gap-3 text-xs text-ink-200 mb-3"><span className="h-px flex-1 bg-n-300" />دخول سريع بحسابات جاهزة<span className="h-px flex-1 bg-n-300" /></div>
          <div className="grid sm:grid-cols-2 gap-2">{quick.map((u) => (
            <button key={u.id} onClick={() => { loginAs(u.id); go(); }} className="group flex items-center gap-3 text-right rounded-2xl bg-white border border-n-200 px-3 py-2.5 hover:border-blue-300 hover:shadow-lift transition-all"><Avatar name={u.displayName} color={d.orgs.find((o) => o.id === u.orgId)?.color} size={36} /><span className="min-w-0 flex-1"><span className="block text-sm font-bold truncate">{u.displayName}</span><span className="block text-[11.5px] text-ink-200 truncate">{ROLE_LABEL[u.orgRole]} • {d.orgs.find((o) => o.id === u.orgId)?.name}</span></span><ChevronLeft size={16} className="text-n-500 group-hover:text-blue-700" /></button>))}</div>
          <p className="text-[11.5px] text-ink-200 mt-3 leading-6">كلمة المرور للحسابات الجاهزة: <b dir="ltr" className="num">{DEFAULT_PASSWORD}</b> — والبريد ظاهر في بطاقة كل حساب عند الضغط عليها.</p></section>
        <p className="text-[11px] text-ink-200 mt-5 leading-6">نسخة تجريبية: جميع الجهات والأسماء والأرقام افتراضية، وبُنيت بمساعدة أدوات ذكاء اصطناعي بإشراف الفريق.</p>
      </main>
      <Toasts />
    </div>
  );
}
