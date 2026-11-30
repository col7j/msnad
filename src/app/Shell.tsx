import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, FileText, Mail, Plug, RotateCcw, Compass, Presentation, ShieldAlert, CheckCircle2, Circle, ArrowLeft } from 'lucide-react';
import { Logo, Button, Chip, Modal, Drawer, cx, Avatar, Toasts, SimChip } from '../components/ui';
import { resetDemo, switchUser } from '../repositories/store';
import { useMe, ROLE_LABEL, alertsFor } from './hooks';
import { create } from 'zustand';

const useGuide = create<{ open: boolean; visited: string[]; set: (o: boolean) => void; visit: (s: string) => void; clear: () => void }>((set) => ({ open: false, visited: [], set: (open) => set({ open }), visit: (s) => set((x) => ({ visited: [...x.visited, s] })), clear: () => set({ visited: [] }) }));
export const openGuide = () => useGuide.getState().set(true);

export default function Shell() {
  const { d, me } = useMe(); const nav = useNavigate(); const loc = useLocation();
  const guide = useGuide();
  const [intro, setIntro] = useState(() => !sessionStorage.getItem('musnad-intro'));
  const personas = d.users.filter((u) => u.persona);
  const unread = d.emails.filter((e) => e.to.includes(me.id) && !e.readBy.includes(me.id)).length;
  const alerts = alertsFor(d, me).length;
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

  const items = [
    { to: '/app', end: true, label: 'الرئيسية', icon: LayoutDashboard, badge: alerts },
    { to: '/app/projects', label: me.orgRole === 'executor' ? 'مشاريعي ومهامي' : 'المشاريع', icon: FolderKanban },
    ...(me.orgRole !== 'executor' && me.orgRole !== 'platformAdmin' ? [{ to: '/app/reports', label: 'التقارير', icon: FileText }] : []),
    { to: '/app/mail', label: 'البريد (محاكى)', icon: Mail, badge: unread },
    ...(me.orgRole !== 'executor' ? [{ to: '/app/integrations', label: 'التكاملات (MCP)', icon: Plug }] : []),
  ];
  const doReset = () => { resetDemo(); guide.clear(); nav('/app'); };

  return (
    <div className="min-h-screen page-wash flex flex-col">
      <div className="bg-ink-900 text-white text-[12.5px] py-1.5 px-4 text-center no-print flex items-center justify-center gap-2 flex-wrap"><ShieldAlert size={14} className="text-yellow-500" />نسخة استعراضية تحاكي سير العمل — جميع الجهات والأسماء والأرقام افتراضية، لا تُدخل بيانات حقيقية.</div>

      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur border-b border-n-200 no-print">
        <div className="flex items-center gap-3 px-4 h-14">
          <NavLink to="/app" aria-label="مُسند"><Logo h={28} /></NavLink>
          <span className="hidden sm:inline text-[12px] text-ink-200 border-r border-n-300 pr-3">من التخطيط إلى الأثر</span>
          <div className="flex-1" />
          <Button variant="soft" size="sm" icon={<Compass size={15} />} onClick={() => guide.set(true)}>ابدأ تجربة محكومة</Button>
          <a href="#/pitch"><Button variant="secondary" size="sm" icon={<Presentation size={15} />} className="hidden md:inline-flex">عرض التحكيم</Button></a>
        </div>
        <div className="flex items-center gap-2 px-4 pb-2.5 overflow-x-auto scroll-thin" aria-label="تبديل الحساب التجريبي">
          <span className="text-[11px] font-bold text-ink-200 whitespace-nowrap">تجربة التحكيم — بدّل الحساب:</span>
          {personas.map((u) => (
            <button key={u.id} onClick={() => { switchUser(u.id); nav('/app'); }} aria-pressed={u.id === me.id}
              className={cx('flex items-center gap-1.5 rounded-full pl-3 pr-1 py-1 text-[13px] border whitespace-nowrap transition-all', u.id === me.id ? 'bg-ink-900 text-white border-ink-900 shadow-sm' : 'bg-white text-ink-500 border-n-300 hover:border-blue-300')}>
              <Avatar name={u.displayName} size={22} color={d.orgs.find((o) => o.id === u.orgId)?.color} />{u.persona}
            </button>
          ))}
          <button onClick={doReset} className="flex items-center gap-1 text-[13px] text-red-700 px-3 py-1 rounded-full hover:bg-red-100/50 whitespace-nowrap"><RotateCcw size={13} />إعادة ضبط</button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="hidden md:flex w-60 shrink-0 flex-col gap-1 p-4 sticky top-[104px] self-start no-print">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors', isActive ? 'bg-white text-blue-700 shadow-card' : 'text-ink-500 hover:bg-white/70')}>
              <i.icon size={18} /><span className="flex-1">{i.label}</span>{!!i.badge && <span className="h-5 min-w-5 px-1 grid place-items-center rounded-full bg-red-500 text-white text-[11px]">{i.badge}</span>}
            </NavLink>
          ))}
          <div className="mt-4 rounded-2xl bg-white p-3 shadow-card">
            <div className="flex items-center gap-2"><Avatar name={me.displayName} color={d.orgs.find((o) => o.id === me.orgId)?.color} /><div className="min-w-0"><div className="text-sm font-bold truncate">{me.displayName}</div><div className="text-[11.5px] text-ink-200">{ROLE_LABEL[me.orgRole]}</div></div></div>
            <div className="text-[11.5px] text-ink-200 mt-2">{d.orgs.find((o) => o.id === me.orgId)?.name}</div>
            <div className="mt-2"><SimChip>حساب تمثيلي — ليس تسجيل دخول</SimChip></div>
          </div>
        </aside>
        <main className="flex-1 min-w-0 px-4 md:px-6 pb-24 md:pb-10 pt-4"><div className="max-w-6xl mx-auto"><Outlet /></div></main>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-n-200 flex justify-around py-1.5 no-print" aria-label="التنقل">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => cx('relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px]', isActive ? 'text-blue-700' : 'text-ink-200')}>
            <i.icon size={20} />{i.label.split(' ')[0]}{!!i.badge && <span className="absolute top-0 right-1.5 h-4 min-w-4 px-1 grid place-items-center rounded-full bg-red-500 text-white text-[10px]">{i.badge}</span>}
          </NavLink>
        ))}
      </nav>

      <Modal open={intro} onClose={() => { sessionStorage.setItem('musnad-intro', '1'); setIntro(false); }} title="مرحبًا في نسخة مُسند التجريبية"
        footer={<Button onClick={() => { sessionStorage.setItem('musnad-intro', '1'); setIntro(false); openGuide(); }} size="lg">فهمت، ابدأ التجربة</Button>}>
        <div className="space-y-3 text-sm leading-7 text-ink-500">
          <p><b className="text-ink-900">بيانات الجهات والمشاريع والأسماء كلها تجريبية ومتخيلة</b> لأغراض العرض، وأي تشابه مع الواقع غير مقصود.</p>
          <p>هذه النسخة تعمل كاملة داخل متصفحك: تبديل الأدوار تمثيلي، والبريد وMCP والإرسال <b>محاكاة</b> داخل التطبيق، ولا يخرج أي شيء إلى الإنترنت.</p>
          <p>بياناتك محفوظة محليًا على جهازك فقط، ويمكنك «إعادة الضبط» في أي لحظة.</p>
        </div>
      </Modal>
      <GuideDrawer />
      <Toasts />
    </div>
  );
}

function GuideDrawer() {
  const g = useGuide(); const { d } = useMe(); const nav = useNavigate();
  const w4 = d.activities.find((a) => a.id === 'w4')!; const r1 = d.reports.find((r) => r.id === 'r1')!;
  const steps = [
    { id: 's1', user: 'u3', to: '/app/projects/p1/activities?doc=w4', title: 'المنفذ يوثّق ورشة المقابلة', text: 'أدخل 26 حاضرًا و3 ساعات وأرفق قائمة الحضور والصور ثم أرسل للاعتماد.', done: w4.status !== 'planned' },
    { id: 's2', user: 'u2', to: '/app/projects/p1/activities', title: 'مدير المشروع يعتمد التوثيق', text: 'اعتمد الورشة وراقب تغير الأرقام فورًا.', done: w4.status === 'approved' },
    { id: 's3', user: 'u5', to: '/app/projects/p1', title: 'الداعم الأول يرى «نبض المشروع»', text: 'تغيرت المؤشرات دون أي إدخال إضافي. اضغط أي رقم لترى مصدره.', done: g.visited.includes('s3') },
    { id: 's4', user: 'u7', to: '/app/projects/p1/budget', title: 'الداعم الثاني: ما خُصص له فقط', text: 'لاحظ حجب الماليات والفواتير عن هذا الداعم، ثم افتح الطلبات.', done: g.visited.includes('s4') },
    { id: 's5', user: 'u2', to: '/app/reports/r1', title: 'التقرير: اكتشاف النواقص وإرساله', text: 'أدخل استبانة الرضا، اعتمد التقرير ثم أرسله للداعم عبر البريد المحاكى.', done: !!r1.delivery },
    { id: 's6', user: 'u2', to: '/app/integrations', title: 'محاكاة MCP: ربط واستيراد', text: 'اختر نظامًا، حدد الصلاحيات، اختبر الاتصال ثم استورد بيانات وشاهد أثرها.', done: d.integrations.some((i) => i.imported.length > 0) },
  ];
  const doneN = steps.filter((s) => s.done).length;
  return (
    <Drawer open={g.open} onClose={() => g.set(false)} title="تجربة محكومة — 6 محطات">
      <div className="mb-4 text-sm text-ink-500">اتبع المحطات بالترتيب؛ كل زر يبدّل الحساب ويأخذك للشاشة المناسبة. <b>{doneN}</b> من {steps.length} مكتملة.</div>
      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={s.id} className={cx('rounded-2xl border p-4 transition-colors', s.done ? 'border-green-300 bg-green-100/30' : 'border-n-200')}>
            <div className="flex items-start gap-3">
              {s.done ? <CheckCircle2 className="text-green-900 mt-0.5" size={20} /> : <Circle className="text-n-400 mt-0.5" size={20} />}
              <div className="flex-1"><div className="font-bold text-sm">{i + 1}. {s.title}</div><p className="text-[13px] text-ink-200 mt-1 leading-6">{s.text}</p>
                <Button size="sm" variant={s.done ? 'secondary' : 'primary'} className="mt-3" icon={<ArrowLeft size={14} />} onClick={() => { switchUser(s.user); g.visit(s.id); g.set(false); nav(s.to); }}>
                  {s.done ? 'افتحها مجددًا' : `انتقل بصفة ${d.users.find((u) => u.id === s.user)!.persona}`}
                </Button></div>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex gap-2"><Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => { resetDemo(); g.clear(); nav('/app'); }}>ابدأ من جديد</Button><a href="#/pitch"><Button variant="ghost" size="sm">العودة لصفحة العرض</Button></a></div>
    </Drawer>
  );
}
