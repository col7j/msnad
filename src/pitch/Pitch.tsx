import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Pause, Maximize2, AlertTriangle, CheckCircle2, X, Lock, Sparkles, FileText, Mail, Plug, Users, GitCompare, RotateCcw, Plane, Gauge, Box, Fuel, Cog } from 'lucide-react';
import { Logo, Button, Chip, Ring, cx, fmtN, useCountUp } from '../components/ui';
import { buildSeed } from '../data/seed';
import * as W from '../workflows/workflows';
import { buildReport, computeMetrics, readinessFor } from '../calculations/calc';
import { resetDemo } from '../repositories/store';
import { Impact, Sustain, useAssumptions } from './Assumptions';
import { useRemoteHost } from './remoteLink';

const SCENES = [
  { id: 'open', title: 'البداية', sec: 8 }, { id: 'hook', title: 'الصندوق الأسود', sec: 30 }, { id: 'problem', title: 'المشكلة', sec: 30 }, { id: 'workspace', title: 'الفكرة', sec: 20 },
  { id: 'live', title: 'لحظة الإثبات', sec: 55 }, { id: 'joint', title: 'صلاحيات لكل داعم', sec: 20 }, { id: 'pulse', title: 'نبض المشروع', sec: 25 },
  { id: 'report', title: 'التقرير المرحلي', sec: 25 }, { id: 'impact', title: 'حاسبة الأثر', sec: 30 }, { id: 'sustain', title: 'الاستدامة', sec: 30 },
  { id: 'vision', title: 'الختام والطلب', sec: 20 }, { id: 'mcp', title: 'ملحق: التكامل', sec: 0, appendix: true },
] as const;
const MAIN = SCENES.filter((x) => !('appendix' in x)).length;
const rv = (d: number) => ({ '--d': `${d}s` } as React.CSSProperties);
const tryApp = () => { resetDemo(); window.location.hash = '#/login'; };

export default function Pitch() {
  const [i, setI] = useState(0); const [playing, setPlaying] = useState(false); const [dark, setDark] = useState(false);
  const go = useCallback((n: number) => setI((c) => Math.max(0, Math.min(SCENES.length - 1, typeof n === 'number' ? n : c))), []);
  const next = useCallback(() => setI((c) => Math.min(SCENES.length - 1, c + 1)), []); const prev = useCallback(() => setI((c) => Math.max(0, c - 1)), []);
  useEffect(() => { document.title = 'مُسند — عرض التحكيم'; }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const t = e.target as HTMLElement | null; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return; if (['ArrowLeft', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); } else if (['ArrowRight', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); } else if (e.key === 'f') document.documentElement.requestFullscreen?.(); else if (e.key === 'Home') go(0); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [next, prev, go]);
  useEffect(() => { if (!playing) return; if (i >= MAIN - 1) { setPlaying(false); return; } const t = setTimeout(next, SCENES[i].sec * 1000); return () => clearTimeout(t); }, [playing, i, next]);
  useEffect(() => setDark(['hook', 'vision'].includes(SCENES[i].id)), [i]);
  const total = SCENES.reduce((n, x) => n + x.sec, 0);
  const remote = useRemoteHost({ index: i, playing, titles: SCENES.map((x) => x.title), ids: SCENES.map((x) => x.id), total: SCENES.length, go, next, prev, toggle: () => { if (!playing && i >= MAIN - 1) go(0); setPlaying((p) => !p); } });

  return (
    <div className="pitch" dir="rtl">
      <header className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-5 md:px-8 h-16">
        {dark ? <Logo variant="symbol" h={30} /> : <Logo h={30} />}
        <div className="flex items-center gap-2"><Chip tone={dark ? 'violet' : 'violet'}>عرض تفاعلي • بيانات افتراضية</Chip>
          <span title="افتح صفحة التحكم على الجوال واكتب هذا الكود" className="hidden sm:flex items-center gap-2 h-8 px-3 rounded-full bg-ink-900/90 text-white text-xs"><span className={cx('h-2 w-2 rounded-full', remote.status === 'ready' ? (remote.peers ? 'bg-green-500' : 'bg-yellow-500') : remote.status === 'error' ? 'bg-red-500' : 'bg-n-400')} />جوال: <b dir="ltr" className="num tracking-widest">{remote.code}</b>{remote.peers > 0 && <span className="text-green-300">متصل</span>}</span>
          <button onClick={tryApp} className="h-10 px-5 rounded-full bg-blue-500 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">جرّب المنصة</button></div>
      </header>
      {playing && <div className="absolute top-0 inset-x-0 h-1 z-30 bg-n-200/60"><div key={i} className="h-full bg-blue-500" style={{ animation: `grow ${SCENES[i].sec}s linear forwards` }} /></div>}
      <style>{`@keyframes grow{from{width:0}to{width:100%}}`}</style>

      <Scene on={i === 0} bg="radial-gradient(900px 500px at 70% 20%, #C3CFF9aa, transparent 70%), radial-gradient(700px 500px at 10% 90%, #D5C9FBaa, transparent 70%), #F9FAFC"><Open /></Scene>
      <Scene on={i === 1} bg="radial-gradient(900px 600px at 30% 20%, #313E9C, transparent 70%), #1D1D39" dark><Hook /></Scene>
      <Scene on={i === 2} bg="radial-gradient(800px 500px at 20% 10%, #FFEAB580, transparent 70%), #F9FAFC"><Problem on={i === 2} /></Scene>
      <Scene on={i === 3} bg="radial-gradient(900px 500px at 50% 0%, #B9F4F288, transparent 70%), #F9FAFC"><Workspace /></Scene>
      <Scene on={i === 4} bg="radial-gradient(900px 600px at 50% 0%, #C3CFF9aa, transparent 70%), #F9FAFC"><Live on={i === 4} auto={playing} /></Scene>
      <Scene on={i === 5} bg="radial-gradient(900px 500px at 80% 0%, #D5C9FB88, transparent 70%), #F9FAFC"><Joint /></Scene>
      <Scene on={i === 6} bg="radial-gradient(900px 500px at 20% 0%, #B9F8DD88, transparent 70%), #F9FAFC"><Pulse /></Scene>
      <Scene on={i === 7} bg="radial-gradient(900px 500px at 80% 100%, #C3CFF9aa, transparent 70%), #F9FAFC"><Report /></Scene>
      <Scene on={i === 8} bg="radial-gradient(900px 500px at 30% 0%, #C3CFF9aa, transparent 70%), #F9FAFC"><Impact /></Scene>
      <Scene on={i === 9} bg="radial-gradient(900px 500px at 70% 0%, #D5C9FB88, transparent 70%), #F9FAFC"><Sustain /></Scene>
      <Scene on={i === 10} bg="radial-gradient(900px 600px at 30% 20%, #313E9C, transparent 70%), #1D1D39" dark><Vision /></Scene>
      <Scene on={i === 11} bg="radial-gradient(900px 500px at 50% 100%, #D5C9FB88, transparent 70%), #F9FAFC"><Mcp /></Scene>

      <footer className="absolute bottom-0 inset-x-0 z-20 px-4 pb-3 pt-2 flex items-center justify-between gap-3">
        <div className={cx('text-[11px] hidden md:block', dark ? 'text-n-400' : 'text-ink-200')}>جميع الجهات والأسماء والأرقام افتراضية لأغراض توضيحية • نسخة استعراضية تحاكي سير العمل</div>
        <div className="flex items-center gap-2 mx-auto md:mx-0 glass rounded-full px-2 py-1.5">
          <button aria-label="السابق" onClick={prev} disabled={i === 0} className="h-9 w-9 grid place-items-center rounded-full hover:bg-n-100 disabled:opacity-30"><ArrowRight size={18} /></button>
          <div className="flex items-center gap-1.5 px-1">{SCENES.map((s, k) => <button key={s.id} onClick={() => go(k)} aria-label={s.title} title={s.title} className={cx('h-2 rounded-full transition-all', k === i ? 'w-7 bg-blue-500' : 'w-2 bg-n-400 hover:bg-blue-300')} />)}</div>
          <button aria-label="التالي" onClick={next} disabled={i === SCENES.length - 1} className="h-9 w-9 grid place-items-center rounded-full hover:bg-n-100 disabled:opacity-30"><ArrowLeft size={18} /></button>
          <span className="w-px h-5 bg-n-300" />
          <button onClick={() => { if (!playing && i >= MAIN - 1) go(0); setPlaying(!playing); }} className="h-9 px-3 rounded-full flex items-center gap-1.5 text-sm font-medium hover:bg-n-100">{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'إيقاف' : `تشغيل السيناريو ${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`}</button>
          <button aria-label="ملء الشاشة" onClick={() => document.documentElement.requestFullscreen?.()} className="h-9 w-9 grid place-items-center rounded-full hover:bg-n-100"><Maximize2 size={16} /></button>
        </div>
        <div className={cx('text-xs hidden md:block num', dark ? 'text-n-400' : 'text-ink-200')}>{i + 1} / {SCENES.length} — {SCENES[i].title}</div>
      </footer>
    </div>
  );
}
function Scene({ on, bg, dark, children }: { on: boolean; bg: string; dark?: boolean; children: React.ReactNode }) {
  return <section className={cx('scene', on && 'on', dark && 'text-white')} style={{ background: bg }} aria-hidden={!on}><div className="w-full max-w-6xl mx-auto">{children}</div></section>;
}
const H = ({ children, d = 0.1, sub }: { children: React.ReactNode; d?: number; sub?: string }) => <div className="mb-8"><h2 className="rv text-3xl md:text-5xl font-black leading-tight" style={rv(d)}>{children}</h2>{sub && <p className="rv text-lg md:text-xl text-ink-200 mt-3 max-w-3xl leading-9" style={rv(d + 0.15)}>{sub}</p>}</div>;

/* ---------- شاشة البداية ---------- */
function Open() {
  const [as] = useAssumptions();
  return (
    <div className="text-center relative">
      <div className="blob bg-blue-300 w-72 h-72 -top-20 right-10" /><div className="blob bg-violet-300 w-60 h-60 bottom-0 left-10" style={{ animationDelay: '-3s' }} />
      <div className="relative">
        <div className="rv flex justify-center" style={rv(0.1)}><Logo variant="vertical" h={120} /></div>
        <h1 className="rv text-5xl md:text-7xl font-black mt-8 leading-tight" style={rv(0.35)}>من <span className="text-blue-500">التخطيط</span> إلى <span className="text-violet-500">الأثر</span></h1>
        <p className="rv text-xl md:text-2xl text-ink-500 mt-6 max-w-3xl mx-auto leading-10" style={rv(0.6)}>مساحة عمل مشتركة تصل التنفيذ بالدعم.</p>
        <div className="rv mt-8 flex justify-center gap-2 flex-wrap" style={rv(0.85)}><Chip tone="violet" className="!text-sm !py-1.5">المسار: الحوكمة والتطوع الذكي</Chip><Chip tone="blue" className="!text-sm !py-1.5">هاكثون تكامل 2026</Chip><Chip className="!text-sm !py-1.5 num">W26-MM5AA</Chip></div>
        {as.teamName && <div className="rv mt-6 text-lg font-bold text-ink-500" style={rv(1.05)}>{as.teamName}</div>}
      </div>
    </div>
  );
}
/* ---------- 1: الهوك — الصندوق الأسود ---------- */
function Hook() {
  const G = ({ I, t, d }: { I: any; t: string; d: number }) => <div className="rv rounded-2xl bg-white/5 border border-white/15 p-4 text-center" style={rv(d)}><div className="mx-auto h-16 w-16 rounded-full border-2 border-dashed border-white/30 grid place-items-center"><I size={26} className="text-white/40" /></div><div className="mt-3 text-sm text-n-300">{t}</div><div className="text-3xl font-black text-white/30 mt-1">؟</div></div>;
  return (
    <div className="grid md:grid-cols-2 gap-10 items-center">
      <div>
        <p className="rv text-2xl md:text-4xl font-black leading-snug" style={rv(0.3)}>تخيّلوا طائرة <span className="text-blue-300">بلا عدّادات</span>…</p>
        <p className="rv text-xl md:text-2xl text-n-300 mt-5 leading-10" style={rv(1.6)}>لا ارتفاع، ولا وقود، ولا حالة محركات.<br />ولا تعرفون ما حدث إلا بعد الهبوط… بفتح <b className="text-white">الصندوق الأسود</b>.</p>
        <p className="rv text-xl md:text-2xl mt-6 leading-10 font-bold" style={rv(3.4)}>هكذا تُتابَع <span className="text-orange-500">بعض المشاريع التنموية</span> اليوم: نموّل وننتظر، ثم يصلنا تقرير بما حدث.</p>
      </div>
      <div className="relative">
        <div className="rv flex items-center gap-2 text-sm text-n-300 mb-3" style={rv(0.6)}><Plane size={18} />لوحة القيادة اليوم</div>
        <div className="grid grid-cols-3 gap-3"><G I={Gauge} t="الارتفاع" d={0.9} /><G I={Fuel} t="الوقود" d={1.1} /><G I={Cog} t="المحركات" d={1.3} /></div>
        <div className="rv mt-4 rounded-2xl bg-black/50 border border-white/15 p-4 flex items-center gap-3" style={rv(2.8)}><Box size={28} className="text-orange-500 shrink-0" /><div><div className="font-bold">الصندوق الأسود</div><div className="text-xs text-n-400">يُفتح بعد انتهاء الرحلة… وقد تأخر الوقت</div></div></div>
      </div>
    </div>
  );
}
/* ---------- 2 ---------- */
function Problem({ on }: { on: boolean }) {
  const [as] = useAssumptions();
  const papers = [['تقرير Word', 18, 8, -6], ['جدول Excel', 60, 2, 5], ['رسالة واتساب', 4, 46, -4], ['صور متفرقة', 70, 52, 7], ['طلب تحديث عاجل', 36, 70, -3], ['بريد قديم', 8, 80, 4]];
  return (
    <div className="grid md:grid-cols-2 gap-10 items-center">
      <div><H sub="الداعم يقرأ الصورة بعد فوات وقت القرار.">الداعم ينتظر… والجمعية <span className="text-orange-500">تعيد</span> ما وثّقته أصلًا</H>
        <ul className="space-y-3 text-lg">{['المانح لا يرى الصورة إلا بعد طلب تحديث أو وصول تقرير', 'الفريق يجمع الأرقام من ملفات متفرقة عند كل موعد', 'المتطلبات والملاحظات تتناثر بين الرسائل والاجتماعات'].map((t, k) => <li key={k} className="rv flex gap-3 items-start" style={rv(0.5 + k * 0.5)}><AlertTriangle className="text-orange-500 mt-1.5 shrink-0" size={20} />{t}</li>)}</ul>
        <div className="rv mt-6 grid grid-cols-2 gap-3" style={rv(2.2)}><div className="glass rounded-2xl p-4"><div className="text-3xl font-black num text-blue-700">7,200+</div><div className="text-xs text-ink-200 mt-1">منظمة غير ربحية — حجم القطاع (المركز الوطني، 2025)</div></div><div className="glass rounded-2xl p-4"><div className="text-3xl font-black num text-orange-500">≈ {as.hoursManual} ساعة</div><div className="text-xs text-ink-200 mt-1">لإعداد التقرير الواحد يدويًا — {as.basisNote}</div></div></div></div>
      <div className="relative h-80 md:h-[420px] rv" style={rv(0.3)}>
        {papers.map(([t, x, y, r], k) => <div key={t as string} className="paper absolute glass rounded-xl px-4 py-3 text-sm font-medium shadow-card" style={{ right: `${x}%`, top: `${y}%`, ['--r' as any]: `${r}deg`, animationDelay: `${-k * 0.8}s` }}><FileText size={16} className="inline ml-2 text-blue-700" />{t}</div>)}
        <div className="absolute inset-0 grid place-items-center pointer-events-none"><div className={cx('h-24 w-24 rounded-full grid place-items-center bg-ink-900 text-white text-3xl font-black shadow-lift', on && 'pulse-dot')}>؟</div></div>
        <div className="absolute bottom-0 inset-x-0 text-center text-sm text-ink-200">جهة داعمة تبحث عن صورة واضحة</div>
      </div>
    </div>
  );
}
/* ---------- 3 ---------- */
function Workspace() {
  const N = ({ x, y, t, s, c }: { x: number; y: number; t: string; s: string; c: string }) => <g><rect x={x - 90} y={y - 34} width="180" height="68" rx="20" fill="#fff" stroke={c} strokeWidth="2" /><text x={x} y={y - 4} textAnchor="middle" fontSize="16" fontWeight="700" fill="#1D1D39">{t}</text><text x={x} y={y + 18} textAnchor="middle" fontSize="12" fill="#737492">{s}</text></g>;
  return (
    <div><H sub="توثّق الجمعية مرة واحدة، فيرى كل داعم — بحسب صلاحيته — المشروع وهو يُنفَّذ. ولا نفرض على أحد تغيير نظامه.">من صندوق أسود… إلى <span className="text-blue-500">لوحة قيادة مشتركة</span></H>
      <div className="rv glass rounded-3xl p-4 md:p-6" style={rv(0.4)}>
        <svg viewBox="0 0 900 330" className="w-full" role="img" aria-label="خريطة جمعية مشروع داعمين">
          {[['M 690 165 C 600 165, 560 165, 480 165', 0.8], ['M 210 165 C 300 165, 340 165, 420 165', 1.0], ['M 210 165 C 280 80, 330 70, 420 130', 1.2], ['M 690 165 C 620 250, 560 260, 480 200', 1.3]].map(([d, t], k) => <path key={k} d={d as string} className="draw" style={{ ['--d' as any]: `${t}s` }} fill="none" stroke="#6984ED" strokeWidth="3" strokeLinecap="round" />)}
          <N x={110} y={165} t="جمعية سُلَّم المهارة" s="الجهة المنفذة (افتراضية)" c="#6984ED" />
          <circle cx="450" cy="165" r="62" fill="#6984ED" /><text x="450" y="160" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">برنامج</text><text x="450" y="184" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">خطوة مهنية</text>
          <N x={790} y={80} t="مؤسسة مدى التمكين" s="داعم أول (افتراضي)" c="#20CBDD" /><N x={790} y={250} t="صندوق آفاق الأثر" s="داعم ثانٍ (افتراضي)" c="#FFB520" />
          <path d="M 700 100 C 640 130, 560 150, 505 160" className="draw" style={{ ['--d' as any]: '1.5s' } as any} fill="none" stroke="#20CBDD" strokeWidth="3" /><path d="M 700 230 C 640 200, 560 180, 505 172" className="draw" style={{ ['--d' as any]: '1.6s' } as any} fill="none" stroke="#FFB520" strokeWidth="3" />
        </svg>
        <div className="flex flex-wrap justify-center gap-2 mt-2">{['إدخال واحد للتنفيذ', 'رؤية مشتركة بحسب الصلاحية', 'تقرير يتكوّن من التنفيذ نفسه'].map((t) => <Chip key={t} tone="blue" className="!text-sm !py-1.5">{t}</Chip>)}</div></div>
    </div>
  );
}
/* ---------- 4 ---------- */
function Joint() {
  return (
    <div><H sub="الجمعية أو الداعم يبدأ المشروع، ويتفقان على المتطلبات وحدود الاطلاع — وكل تعديل جوهري له إصدار وسجل.">إدارة مشتركة بقواعد واضحة</H>
      <div className="grid md:grid-cols-3 gap-5">
        <div className="rv glass rounded-3xl p-5" style={rv(0.3)}><div className="font-bold flex items-center gap-2 mb-3"><GitCompare size={18} className="text-blue-700" />متطلبات قابلة للتتبع</div>
          {[['توثيق كل ورشة باعتماد المدير', 'متفق v1', 'green'], ['صور توثيق لكل ورشة', 'خاص بداعم', 'cyan'], ['استبانة تعلّم بعدية', 'مقترح', 'yellow']].map(([t, s, c]) => <div key={t} className="flex items-center justify-between gap-2 py-2.5 border-b border-n-200 last:border-0 text-sm"><span>{t}</span><Chip tone={c as any}>{s}</Chip></div>)}</div>
        <div className="rv glass rounded-3xl p-5" style={rv(0.55)}><div className="font-bold flex items-center gap-2 mb-3"><Lock size={18} className="text-violet-700" />سياسة اطلاع لكل داعم</div>
          <table className="w-full text-sm"><thead className="text-xs text-ink-200"><tr><th className="text-right pb-2"></th><th>داعم أ</th><th>داعم ب</th></tr></thead><tbody>{[['الأنشطة المعتمدة', 1, 1], ['صور التوثيق', 1, 1], ['المصروفات', 1, 0], ['الفواتير', 1, 0]].map(([t, a, b]) => <tr key={t as string} className="border-t border-n-200"><td className="py-2.5">{t}</td>{[a, b].map((v, k) => <td key={k} className="text-center">{v ? <CheckCircle2 size={18} className="inline text-green-900" /> : <X size={18} className="inline text-red-700" />}</td>)}</tr>)}</tbody></table></div>
        <div className="rv glass rounded-3xl p-5" style={rv(0.8)}><div className="font-bold flex items-center gap-2 mb-3"><Users size={18} className="text-cyan-700" />طلبات بحالة وسجل</div>
          {[['طلب صور الورشة 3', 'مفتوح'], ['اقتراح استبانة بعدية', 'قيد القرار'], ['تعديل موعد تقرير', 'مقبول']].map(([t, s]) => <div key={t} className="flex items-center justify-between py-2.5 border-b border-n-200 last:border-0 text-sm"><span>{t}</span><Chip>{s}</Chip></div>)}<p className="text-xs text-ink-200 mt-3">كل طلب: مسؤول، موعد، وسجل قرار.</p></div>
      </div>
    </div>
  );
}
/* ---------- 5: الحاسمة (أرقام من محرك الديمو الفعلي) ---------- */
function useScenario(n: number | null) {
  return useMemo(() => {
    const d = structuredClone(buildSeed());
    if (n !== null) W.documentActivity(d, 'u2', 'w4', { attendees: n, hours: 3, notes: '', evidence: ['attendance', 'photo'], approve: true });
    const m = (k: string) => computeMetrics(d, 'p1').find((x) => x.key === k)!;
    const r1 = d.reports.find((r) => r.id === 'r1')!;
    return { att: m('attendance').value, exec: m('exec').value, hours: m('hours').value, uniq: m('beneficiaries').value, ready: readinessFor(d, r1).pct, missing: readinessFor(d, r1).missing.length, summary: buildReport(d, r1).summary };
  }, [n]);
}
function Live({ on, auto }: { on: boolean; auto: boolean }) {
  const [n, setN] = useState(26); const [done, setDone] = useState(false);
  const before = useScenario(null); const after = useScenario(done ? n : null); const s = done ? after : before;
  useEffect(() => { if (!on) { setDone(false); return; } if (!auto) return; const t = setTimeout(() => setDone(true), 5000); return () => clearTimeout(t); }, [on, auto]);
  const att = useCountUp(s.att), ex = useCountUp(s.exec), rd = useCountUp(s.ready);
  const Panel = ({ title, role, children, hot }: { title: string; role: string; children: React.ReactNode; hot?: boolean }) => <div className={cx('glass rounded-2xl p-4 transition-all duration-700', hot && done && 'ring-2 ring-green-500')}><div className="flex items-center justify-between mb-2"><b className="text-sm">{title}</b><span className="text-[11px] text-ink-200">{role}</span></div>{children}</div>;
  return (
    <div><H d={0.05} sub="نفس بيانات التنفيذ تغذي كل الواجهات — الأرقام هنا محسوبة من محرك الديمو الفعلي لا من رسوم ثابتة.">وثّقنا ورشة واحدة… فتغيّرت <span className="text-blue-500">ثلاث وجهات</span></H>
      <div className="grid lg:grid-cols-[320px_1fr] gap-5 items-start">
        <div className="rv glass rounded-3xl p-5" style={rv(0.3)}>
          <div className="text-xs text-ink-200">المنفذ — لجين السبيعي</div><div className="font-bold text-lg mt-1">ورشة مهارة المقابلة الوظيفية</div><div className="text-xs text-ink-200">المستهدف 30 حاضرًا • 3 ساعات</div>
          <div className="mt-4 flex items-center gap-3"><button aria-label="أنقص" className="h-10 w-10 rounded-full bg-n-100 text-xl disabled:opacity-40" disabled={done || n <= 0} onClick={() => setN(n - 1)}>−</button><div className="flex-1 text-center"><div className="text-5xl font-black num">{n}</div><div className="text-xs text-ink-200">حاضرًا فعليًا</div></div><button aria-label="زد" className="h-10 w-10 rounded-full bg-n-100 text-xl disabled:opacity-40" disabled={done || n >= 30} onClick={() => setN(n + 1)}>+</button></div>
          {!done ? <button onClick={() => setDone(true)} className="mt-5 w-full h-12 rounded-full bg-blue-500 text-white font-medium hover:bg-blue-700 transition-colors">وثّق واعتمد</button> : <div className="mt-5 space-y-2"><div className="rounded-full bg-green-100 text-green-900 text-center py-3 font-medium flex items-center justify-center gap-2"><CheckCircle2 size={18} />تم التوثيق والاعتماد</div><button onClick={() => setDone(false)} className="w-full text-sm text-ink-200 flex items-center justify-center gap-1.5"><RotateCcw size={14} />أعد المشهد</button></div>}
          <p className="text-[11px] text-ink-200 mt-3 leading-5">يُرفق تلقائيًا: قائمة الحضور وصور التوثيق (تمثيلية).</p></div>
        <div className="grid sm:grid-cols-3 gap-4">
          <Panel title="لوحة الجمعية" role="مدير المشروع" hot><div className="text-4xl font-black num">{fmtN(att)}</div><div className="text-xs text-ink-200">إجمالي الحضور المعتمد</div><div className="mt-3 text-sm">تقدم التنفيذ <b className="num">{Math.round(ex)}%</b></div><div className="h-2 rounded-full bg-n-200 mt-1.5 overflow-hidden"><div className="h-full bg-blue-500 transition-all duration-700" style={{ width: `${ex}%` }} /></div><div className="text-xs text-ink-200 mt-3">{done ? `أُضيف ${n} حاضرًا — إجمالي التدريب ${s.hours} ساعة` : 'بانتظار توثيق ورشة اليوم'}</div></Panel>
          <Panel title="لوحة الداعم" role="مدى التمكين" hot><div className="text-4xl font-black num">{fmtN(att)}</div><div className="text-xs text-ink-200">إجمالي الحضور (معتمد)</div><div className="mt-3 text-sm">مستفيدون فريدون <b className="num">{s.uniq}</b></div>{done && <Chip tone="green" className="mt-3">تحديث جديد الآن</Chip>}{!done && <Chip className="mt-3">لا تحديث جديد</Chip>}</Panel>
          <Panel title="مسودة التقرير" role="تتكوّن تلقائيًا" hot><div className="flex items-center gap-3"><Ring pct={Math.round(rd)} size={72} stroke={8} color="#895EF6" /><div className="text-xs text-ink-200 leading-5">جاهزية<br />{s.missing} بند ناقص</div></div><p className="text-xs text-ink-500 mt-3 leading-5">{done ? 'اكتمل بند توثيق الورشة؛ ينقص: استبانة الرضا.' : 'ينقص: توثيق الورشة واستبانة الرضا.'}</p></Panel>
        </div></div>
    </div>
  );
}
/* ---------- 6 ---------- */
function Pulse() {
  const s = useMemo(() => { const d = structuredClone(buildSeed()); W.documentActivity(d, 'u2', 'w4', { attendees: 26, hours: 3, notes: '', evidence: ['attendance', 'photo'], approve: true }); return { ms: computeMetrics(d, 'p1'), ready: readinessFor(d, d.reports[0]).pct }; }, []);
  const g = (k: string) => s.ms.find((m) => m.key === k)!; const [open, setOpen] = useState(false); const att = g('attendance');
  return (
    <div><H sub="بدل رقم واحد مضلل: ثلاثة جوانب منفصلة، وكل رقم قابل للنقر ليكشف مصدره ومعادلته.">«نبض المشروع»</H>
      <div className="grid md:grid-cols-3 gap-5">
        {[['التنفيذ', 'الأنشطة والمراحل والمهام', g('exec').pct!, '#6984ED'], ['النتائج', 'المستفيدون والمؤشرات المسجلة', Math.round((g('workshops').pct! + g('attendance').pct! + g('hours').pct!) / 3), '#20CBDD'], ['الجاهزية', 'اكتمال متطلبات التقارير والأدلة', s.ready, '#895EF6']].map(([t, sub, v, c], k) => (
          <div key={t as string} className="rv glass rounded-3xl p-6 text-center" style={rv(0.3 + k * 0.25)}><Ring pct={v as number} size={150} stroke={14} color={c as string} /><div className="font-black text-xl mt-3">{t}</div><div className="text-sm text-ink-200">{sub}</div></div>))}
      </div>
      <div className="rv mt-6 flex justify-center" style={rv(1.1)}><button onClick={() => setOpen(!open)} className="glass rounded-2xl px-5 py-3 text-sm flex items-center gap-2 hover:shadow-lift transition-shadow"><Sparkles size={16} className="text-blue-700" />اضغط الرقم: إجمالي الحضور <b className="num">{att.value}</b> — من أين جاء؟</button></div>
      {open && <div className="anim-pop mt-3 glass rounded-2xl p-5 max-w-3xl mx-auto text-sm leading-7"><b>طريقة الحساب:</b> {att.method}<div className="mt-2 flex flex-wrap gap-2">{att.sources.map((x) => <Chip key={x.id}>{x.label}: {x.value}</Chip>)}</div></div>}
    </div>
  );
}
/* ---------- 7 ---------- */
function Report() {
  const c = useMemo(() => { const d = structuredClone(buildSeed()); W.documentActivity(d, 'u2', 'w4', { attendees: 26, hours: 3, notes: '', evidence: ['attendance', 'photo'], approve: true }); return buildReport(d, d.reports[0]); }, []);
  const rows: [string, boolean][] = [['الملخص التنفيذي', true], ['الأنشطة المنفذة', true], ['الحضور والمستفيدون', true], ['المؤشرات والنتائج', true], ['المصروفات (بحسب سياسة الداعم)', true], ['استبانة رضا المشاركين', false]];
  return (
    <div className="grid md:grid-cols-2 gap-8 items-center"><div><H sub="يُبنى من الأنشطة المعتمدة دون إعادة إدخال، ويكشف النواقص قبل الاستحقاق، ولا يُعتمد آليًا مع نقص إلزامي.">تقرير <span className="text-violet-500">يتكوّن</span> من التنفيذ نفسه</H>
      <ul className="space-y-2.5">{rows.map(([t, ok], k) => <li key={t} className="rv flex items-center gap-3 text-lg" style={rv(0.4 + k * 0.3)}>{ok ? <CheckCircle2 className="text-green-900" size={22} /> : <AlertTriangle className="text-orange-500" size={22} />}<span>{t}</span>{!ok && <Chip tone="yellow">ناقص — المسؤول: مدير المشروع</Chip>}</li>)}</ul></div>
      <div className="rv glass rounded-3xl p-6" style={rv(0.5)}><div className="flex items-center justify-between"><Logo h={22} /><Chip tone="violet">تقرير تجريبي</Chip></div><div className="font-black text-lg mt-4">التقرير المرحلي الأول — مدى التمكين</div><p className="text-sm text-ink-500 leading-8 mt-2">{c.summary}</p>
        <div className="grid grid-cols-3 gap-2 mt-4">{c.metrics.filter((m) => ['workshops', 'attendance', 'hours'].includes(m.key)).map((m) => <div key={m.key} className="bg-n-50 rounded-xl p-3 text-center"><div className="text-2xl font-black num">{m.value}</div><div className="text-[11px] text-ink-200">{m.label}</div></div>)}</div>
        <div className="mt-4 flex gap-2 flex-wrap"><Chip tone="green" dot>اعتماد بشري</Chip><Chip tone="blue">طباعة / PDF</Chip><Chip tone="violet">إرسال تجريبي</Chip></div></div></div>
  );
}
/* ---------- 8 ---------- */
function Mcp() {
  const Box = ({ x, t, s, I, c }: { x: number; t: string; s: string; I: any; c: string }) => <foreignObject x={x} y="60" width="190" height="130"><div className="glass rounded-2xl h-full p-3 text-center flex flex-col items-center justify-center gap-1.5" style={{ borderColor: c }}><I size={24} style={{ color: c }} /><b className="text-sm">{t}</b><span className="text-[11px] text-ink-200 leading-4">{s}</span></div></foreignObject>;
  return (
    <div><H sub="رحلة كاملة تعمل داخل المنصة: اختيار نظام ← صلاحيات ← اختبار اتصال ← استيراد ← أثر على المشروع ← تقرير ← بريد.">محاكاة MCP والبريد</H>
      <div className="rv glass rounded-3xl p-4" style={rv(0.4)}>
        <svg viewBox="0 0 880 250" className="w-full" role="img" aria-label="مخطط محاكاة">
          <Box x={690} t="نظام الجمعية" s="افتراضي — مصدر البيانات" I={Plug} c="#6984ED" /><Box x={470} t="MCP محاكى" s="أدوات + صلاحيات + اختبار" I={Sparkles} c="#895EF6" /><Box x={250} t="مُسند" s="مشروع • نبض • تقرير" I={FileText} c="#20CBDD" /><Box x={20} t="بريد الداعم" s="صندوق محاكى بحالات" I={Mail} c="#FFB520" />
          {[[690, 660], [470, 440], [250, 220]].map(([a, b], k) => <g key={k}><line x1={a - 2} y1="125" x2={a - 30} y2="125" className="flow-line" stroke="#6984ED" strokeWidth="3" /></g>)}
          <circle r="7" fill="#6984ED" style={{ offsetPath: 'path("M 800 125 L 100 125")', animation: 'travel 4.5s linear infinite' } as any} />
        </svg>
        <div className="flex flex-wrap justify-center gap-2"><Chip tone="violet" className="!py-1.5 !text-sm">محاكاة تفاعلية — لا خادم ولا اتصال خارجي</Chip></div></div>
      <div className="grid md:grid-cols-3 gap-4 mt-5">{[['A', 'بلا نظام', 'تستخدم الجهة واجهة مسند مباشرة', 'يعمل الآن'], ['B', 'نظام قائم', 'تكامل عبر API وموصلات متفق عليها', 'خارطة طريق'], ['C', 'نظام يدعم MCP', 'أدوات مثل get_project_pulse بموافقة صريحة', 'خارطة طريق']].map(([k, t, s, st], j) => <div key={k} className="rv glass rounded-2xl p-4" style={rv(0.9 + j * 0.2)}><div className="flex items-center justify-between"><b>الوضع {k} — {t}</b><Chip tone={st === 'يعمل الآن' ? 'green' : 'neutral'}>{st}</Chip></div><p className="text-sm text-ink-200 mt-2 leading-6">{s}</p></div>)}</div>
    </div>
  );
}
/* ---------- الختام والطلب ---------- */
function Vision() {
  const asks = [['١', 'جمعية تتبنى التجربة', 'مشروع حقيقي بخمسة أنشطة على الأقل'], ['٢', 'داعم شريك', 'يطّلع على المشروع أثناء التنفيذ لا بعده'], ['٣', '80,000 ريال — 90 يومًا', 'تأمين النموذج ← تجربة ميدانية ← قياس الأثر']];
  return (
    <div className="text-center"><div className="rv flex justify-center" style={rv(0.05)}><Logo variant="symbol" h={64} /></div>
      <h2 className="rv text-4xl md:text-6xl font-black mt-5 leading-tight" style={rv(0.2)}>لوحة قيادة… <span className="text-blue-300">لا صندوق أسود</span></h2>
      <p className="rv text-lg md:text-xl text-n-300 mt-4" style={rv(0.45)}>نطلب ثلاثة أشياء لنثبت الأثر في 90 يومًا:</p>
      <div className="grid md:grid-cols-3 gap-4 mt-7 text-right">{asks.map(([k, t, sub], j) => <div key={k} className="rv rounded-3xl p-5 bg-white/10 border border-white/15" style={rv(0.7 + j * 0.2)}><Chip tone="blue" className="!bg-white/15 !text-white">{k}</Chip><div className="font-bold text-lg mt-3">{t}</div><p className="text-sm text-n-300 mt-1.5 leading-7">{sub}</p></div>)}</div>
      <p className="rv text-sm text-n-400 mt-5 max-w-3xl mx-auto leading-7" style={rv(1.5)}>الأثر المتوقع فرضيات تُختبر في التجربة الميدانية — وأرقام حاسبة الأثر افتراضات قابلة للتعديل لا نتائج مثبتة. سياق السوق: نحو 7,200 منظمة غير ربحية في 2025 بحسب المركز الوطني لتنمية القطاع غير الربحي.</p>
      <div className="rv mt-7 flex flex-wrap justify-center gap-3" style={rv(1.7)}><button onClick={tryApp} className="h-14 px-9 rounded-full bg-blue-500 text-white text-lg font-bold hover:bg-blue-300 hover:text-ink-900 transition-colors shadow-lift">جرّب المنصة الآن</button><a href="#/login" className="h-14 px-7 rounded-full border border-white/30 grid place-items-center hover:bg-white/10 transition-colors">فتح التطبيق دون إعادة ضبط</a></div>
    </div>
  );
}
void Button;
