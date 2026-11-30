import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, FileText, Mail, Plug, RotateCcw, Compass, Bell, LogOut, Users2, ChevronDown, CheckCircle2, Circle, ArrowLeft, Repeat } from 'lucide-react';
import { Logo, Button, Drawer, cx, Avatar, Toasts } from '../components/ui';
import { resetDemo, useStore } from '../repositories/store';
import { loginAs, logout } from '../repositories/auth';
import { useMe, ROLE_LABEL, alertsFor } from './hooks';
import { create } from 'zustand';

const useGuide = create<{ open: boolean; visited: string[]; set: (o: boolean) => void; visit: (s: string) => void; clear: () => void }>((set) => ({ open: false, visited: [], set: (open) => set({ open }), visit: (s) => set((x) => ({ visited: [...x.visited, s] })), clear: () => set({ visited: [] }) }));
export const openGuide = () => useGuide.getState().set(true);

export function Guard({ children }: { children: React.ReactNode }) {
  const d = useStore(); const nav = useNavigate();
  const ok = !!d.currentUserId && d.users.some((u) => u.id === d.currentUserId);
  useEffect(() => { if (!ok) nav('/login', { replace: true }); }, [ok, nav]);
  return ok ? <>{children}</> : null;
}

export default function Shell() {
  const { d, me } = useMe(); const nav = useNavigate(); const loc = useLocation(); const guide = useGuide();
  const [menu, setMenu] = useState(false); const ref = useRef<HTMLDivElement>(null);
  const unread = d.emails.filter((e) => e.to.includes(me.id) && !e.readBy.includes(me.id)).length;
  const alerts = alertsFor(d, me).length;
  useEffect(() => { window.scrollTo(0, 0); setMenu(false); }, [loc.pathname]);
  useEffect(() => { const f = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, []);
  const org = d.orgs.find((o) => o.id === me.orgId)!;
  const hasProjects = me.orgRole !== 'platformAdmin';
  const items = [
    { to: '/app', end: true, label: 'الرئيسية', icon: LayoutDashboard, badge: alerts },
    { to: '/app/projects', label: me.orgRole === 'executor' ? 'مشاريعي ومهامي' : 'المشاريع', icon: FolderKanban },
    ...(me.orgRole !== 'executor' && hasProjects ? [{ to: '/app/reports', label: 'التقارير', icon: FileText }] : []),
    { to: '/app/mail', label: 'البريد', icon: Mail, badge: unread },
    ...(me.orgRole !== 'executor' ? [{ to: '/app/integrations', label: 'التكاملات', icon: Plug }] : []),
  ];
  const saved = d.users.filter((u) => u.persona);
  const out = () => { logout(); nav('/login'); };

  return (
    <div className="min-h-screen page-wash flex flex-col">
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur border-b border-n-200 no-print">
        <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 h-14">
          <NavLink to="/app" aria-label="مُسند"><Logo h={26} /></NavLink>
          <span className="hidden lg:inline text-[12px] text-ink-200 border-r border-n-300 pr-3">من التخطيط إلى الأثر</span>
          <div className="flex-1" />
          <NavLink to="/app" aria-label="التنبيهات" className="relative h-10 w-10 grid place-items-center rounded-full hover:bg-n-100"><Bell size={19} />{alerts > 0 && <span className="absolute top-1 right-1 h-4 min-w-4 px-1 grid place-items-center rounded-full bg-red-500 text-white text-[10px]">{alerts}</span>}</NavLink>
          <div className="relative" ref={ref}>
            <button onClick={() => setMenu(!menu)} aria-expanded={menu} className="flex items-center gap-2 rounded-full border border-n-300 bg-white pl-2.5 pr-1 py-1 hover:border-blue-300 transition-colors"><Avatar name={me.displayName} color={org.color} size={30} /><span className="hidden sm:block text-sm font-medium max-w-32 truncate">{me.displayName}</span><ChevronDown size={15} className="text-ink-200" /></button>
            {menu && (
              <div className="anim-pop absolute left-0 top-12 w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-lift border border-n-200 p-2 z-50">
                <div className="px-3 py-2.5"><div className="font-bold text-sm">{me.displayName}</div><div className="text-xs text-ink-200">{ROLE_LABEL[me.orgRole]} • {org.name}</div><div className="text-[11px] text-ink-200 mt-0.5" dir="ltr">{me.email}</div></div>
                <div className="px-3 pt-2 pb-1 text-[11px] font-bold text-ink-200 flex items-center gap-1.5"><Repeat size={12} />تبديل الحساب</div>
                <div className="max-h-56 overflow-y-auto scroll-thin">{saved.map((u) => <button key={u.id} onClick={() => { loginAs(u.id); nav('/app'); }} className={cx('w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-right hover:bg-n-100', u.id === me.id && 'bg-blue-100/40')}><Avatar name={u.displayName} size={26} color={d.orgs.find((o) => o.id === u.orgId)?.color} /><span className="flex-1 min-w-0"><span className="block text-[13px] truncate">{u.displayName}</span><span className="block text-[11px] text-ink-200 truncate">{ROLE_LABEL[u.orgRole]}</span></span>{u.id === me.id && <CheckCircle2 size={15} className="text-blue-700" />}</button>)}</div>
                <div className="border-t border-n-200 mt-1 pt-1">
                  <button onClick={() => { setMenu(false); guide.set(true); }} className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-n-100"><Compass size={16} />جولة تعريفية</button>
                  <button onClick={() => { if (confirm('إعادة بيانات هذا الجهاز إلى حالتها الأصلية؟')) { resetDemo(true); guide.clear(); nav('/app'); } }} className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-n-100"><RotateCcw size={16} />إعادة ضبط بيانات الجهاز</button>
                  <button onClick={out} className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-red-700 hover:bg-red-100/40"><LogOut size={16} />تسجيل الخروج</button></div>
              </div>)}
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="hidden md:flex md:w-[76px] lg:w-60 shrink-0 flex-col gap-1 p-3 lg:p-4 sticky top-14 self-start h-[calc(100vh-56px)] no-print">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} title={i.label} className={({ isActive }) => cx('relative flex items-center md:justify-center lg:justify-start gap-3 rounded-xl px-3 lg:px-3.5 py-3 lg:py-2.5 text-sm font-medium transition-colors', isActive ? 'bg-white text-blue-700 shadow-card' : 'text-ink-500 hover:bg-white/70')}>
              <i.icon size={20} /><span className="hidden lg:block flex-1">{i.label}</span>{!!i.badge && <span className="lg:static absolute top-1 left-1 h-5 min-w-5 px-1 grid place-items-center rounded-full bg-red-500 text-white text-[11px]">{i.badge}</span>}
            </NavLink>
          ))}
          <div className="mt-auto hidden lg:flex items-center gap-2 rounded-2xl bg-white p-3 shadow-card"><Users2 size={18} className="text-blue-700" /><div className="min-w-0"><div className="text-[13px] font-bold truncate">{org.name}</div><div className="text-[11px] text-ink-200">{ROLE_LABEL[me.orgRole]}</div></div></div>
        </aside>
        <main className="flex-1 min-w-0 px-3 sm:px-5 lg:px-7 pb-24 md:pb-10 pt-4"><div className="max-w-6xl mx-auto"><Outlet /></div></main>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-n-200 flex justify-around pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] no-print" aria-label="التنقل">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => cx('relative flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] min-w-14', isActive ? 'text-blue-700' : 'text-ink-200')}>
            <i.icon size={21} />{i.label}{!!i.badge && <span className="absolute top-0 right-2 h-4 min-w-4 px-1 grid place-items-center rounded-full bg-red-500 text-white text-[10px]">{i.badge}</span>}
          </NavLink>
        ))}
      </nav>
      <GuideDrawer />
      <Toasts />
    </div>
  );
}

function GuideDrawer() {
  const g = useGuide(); const { d } = useMe(); const nav = useNavigate();
  const w4 = d.activities.find((a) => a.id === 'w4')!; const r1 = d.reports.find((r) => r.id === 'r1')!;
  const steps = [
    { id: 's0', user: 'u2', to: '/app/projects/p1/participants', title: 'التسجيل والمشاركون', text: 'انسخ رابط التسجيل العام من تبويب المشاركين وافتحه، سجّل مشاركًا ثم عد لترى اسمه في الكشف.', done: d.participants.some((p) => p.createdAt > '2026-12-01T10:00:00' && p.source === 'link') },
    { id: 's1', user: 'u3', to: '/app/projects/p1/activities?doc=w4', title: 'التحضير بالأسماء', text: 'حضّر المشاركين في «ورشة مهارة المقابلة» ثم أرسل للاعتماد.', done: w4.status !== 'planned' },
    { id: 's2', user: 'u2', to: '/app/projects/p1/activities', title: 'اعتماد التوثيق', text: 'اعتمد الورشة وراقب تغيّر الأرقام في كل اللوحات.', done: w4.status === 'approved' },
    { id: 's3', user: 'u5', to: '/app/projects/p1', title: 'لوحة الداعم', text: 'افتح «نبض المشروع» واضغط أي رقم لترى مصدره.', done: g.visited.includes('s3') },
    { id: 's4', user: 'u7', to: '/app/projects/p1/participants', title: 'كشف المشاركين للداعم', text: 'اطلب الكشف من هذا الحساب، ثم وافق من حساب مدير المشروع.', done: d.projects[0].parties.some((p) => p.role === 'funder' && p.policy.showParticipants) },
    { id: 's5', user: 'u2', to: '/app/reports/r1', title: 'التقرير والإرسال', text: 'أكمل النواقص ثم اعتمد التقرير وأرسله للداعم.', done: !!r1.delivery },
  ];
  const doneN = steps.filter((s) => s.done).length;
  return (
    <Drawer open={g.open} onClose={() => g.set(false)} title="جولة تعريفية">
      <div className="mb-4 text-sm text-ink-500">تعرّف على المنصة في 6 خطوات. <b>{doneN}</b> من {steps.length} مكتملة.</div>
      <ol className="space-y-3">{steps.map((s, i) => (
        <li key={s.id} className={cx('rounded-2xl border p-4', s.done ? 'border-green-300 bg-green-100/30' : 'border-n-200')}><div className="flex items-start gap-3">
          {s.done ? <CheckCircle2 className="text-green-900 mt-0.5" size={20} /> : <Circle className="text-n-400 mt-0.5" size={20} />}
          <div className="flex-1"><div className="font-bold text-sm">{i + 1}. {s.title}</div><p className="text-[13px] text-ink-200 mt-1 leading-6">{s.text}</p>
            <Button size="sm" variant={s.done ? 'secondary' : 'primary'} className="mt-3" icon={<ArrowLeft size={14} />} onClick={() => { loginAs(s.user); g.visit(s.id); g.set(false); nav(s.to); }}>{s.done ? 'افتحها مجددًا' : `ابدأ (${d.users.find((u) => u.id === s.user)!.persona})`}</Button></div></div></li>))}</ol>
    </Drawer>
  );
}
