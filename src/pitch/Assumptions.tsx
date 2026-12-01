import { useSyncExternalStore } from 'react';
import { RotateCcw, Calculator, Wallet, Gift, Handshake, TrendingUp } from 'lucide-react';
import { Chip, cx, fmtN } from '../components/ui';

/* افتراضات قابلة للتعديل قبل العرض بدقائق — تُحفظ في المتصفح ويعاد ضبطها بزر واحد */
const KEY = 'musnad.pitch.assumptions.v1';
const DEFAULTS = {
  reportsPerYear: 4,      // تقارير مرحلية لكل جمعية في السنة (افتراض)
  hoursManual: 12,        // ساعات إعداد التقرير يدويًا (افتراض — يُستبدل بنتيجة المقابلات)
  hoursMusnad: 1,         // مستهدف مسند (من مؤشرات النجاح)
  hourCost: 75,           // تكلفة ساعة عمل إدارية بالريال (افتراض)
  associations: 100,      // عدد الجمعيات في سيناريو التوسع
  teamName: '',           // اسم الفريق (يظهر في شاشة البداية)
  basisNote: 'افتراض أولي — يُستبدل بنتيجة مقابلات الجهات',
  pilotCost: 80000,       // تكلفة مرحلة التجريب
  price: 15000,           // اشتراك الداعم السنوي
  funders1: 3, funders2: 12, funders3: 30, // الداعمون المشتركون في السنوات 1-3
  fixedCost: 150000,      // تكلفة التشغيل السنوية (استضافة، أمان، دعم)
};
type A = typeof DEFAULTS;

/* مخزن مشترك: أي تعديل في مشهد يظهر فورًا في بقية المشاهد (مثل مشهد المشكلة) */
let state: A = (() => { try { const s = localStorage.getItem(KEY); return s ? { ...DEFAULTS, ...JSON.parse(s) } : DEFAULTS; } catch { return DEFAULTS; } })();
const subs = new Set<() => void>();
const commit = (n: A) => { state = n; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* ignore */ } subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const getAssumptions = (): A => state;
export const subscribeAssumptions = subscribe;
export const resetAssumptions = () => commit(DEFAULTS);
/** تطبيق تعديل قادم من الجوال بعد التحقق من المفتاح والقيمة */
export function applyRemoteSet(k: unknown, v: unknown) {
  if (typeof k !== 'string' || !(k in DEFAULTS)) return;
  const key = k as keyof A;
  if (typeof DEFAULTS[key] === 'string') { commit({ ...state, [key]: String(v ?? '').slice(0, 80) } as A); return; }
  const n = Number(v); if (!Number.isFinite(n)) return;
  commit({ ...state, [key]: Math.max(0, Math.min(1e9, n)) } as A);
}
export const ASSUMPTION_FIELDS: { key: keyof A; label: string; unit?: string; text?: boolean }[] = [
  { key: 'teamName', label: 'اسم الفريق (شاشة البداية)', text: true },
  { key: 'hoursManual', label: 'ساعات التقرير يدويًا', unit: 'ساعة' }, { key: 'hoursMusnad', label: 'ساعات التقرير مع مسند', unit: 'ساعة' },
  { key: 'reportsPerYear', label: 'تقارير في السنة' }, { key: 'hourCost', label: 'تكلفة الساعة', unit: 'ريال' }, { key: 'associations', label: 'عدد الجمعيات' },
  { key: 'basisNote', label: 'مصدر الأرقام', text: true },
  { key: 'price', label: 'اشتراك الداعم السنوي', unit: 'ريال' }, { key: 'fixedCost', label: 'تكلفة التشغيل السنوية', unit: 'ريال' },
  { key: 'funders1', label: 'داعمون — السنة 1' }, { key: 'funders2', label: 'داعمون — السنة 2' }, { key: 'funders3', label: 'داعمون — السنة 3' }, { key: 'pilotCost', label: 'تكلفة التجريب', unit: 'ريال' },
];
export function useAssumptions(): [A, <K extends keyof A>(k: K, v: A[K]) => void, () => void] {
  const a = useSyncExternalStore(subscribe, () => state);
  return [a, (k, v) => commit({ ...state, [k]: v }), () => commit(DEFAULTS)];
}

const rv = (d: number) => ({ '--d': `${d}s` } as React.CSSProperties);
const stop = (e: React.KeyboardEvent) => e.stopPropagation();

function Num({ label, unit, value, onChange, min = 0 }: { label: string; unit?: string; value: number; onChange: (n: number) => void; min?: number }) {
  return (
    <label className="block">
      <span className="text-xs text-ink-200">{label}</span>
      <div className="mt-1 flex items-center gap-2 rounded-xl bg-white/70 border border-n-200 px-3 h-11 focus-within:ring-2 focus-within:ring-blue-300">
        <input type="number" inputMode="decimal" min={min} value={Number.isFinite(value) ? value : 0} onKeyDown={stop}
          onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))} className="w-full bg-transparent outline-none num font-bold text-lg text-ink-900" />
        {unit && <span className="text-xs text-ink-200 shrink-0">{unit}</span>}
      </div>
    </label>
  );
}

const Head = ({ children, sub }: { children: React.ReactNode; sub: string }) => (
  <div className="mb-6"><h2 className="rv text-3xl md:text-5xl font-black leading-tight" style={rv(0.1)}>{children}</h2><p className="rv text-lg text-ink-200 mt-3 max-w-3xl leading-9" style={rv(0.25)}>{sub}</p></div>
);

/* ---------- حاسبة الأثر ---------- */
export function Impact() {
  const [a, set, reset] = useAssumptions();
  const savedHours = a.reportsPerYear * Math.max(0, a.hoursManual - a.hoursMusnad);
  const savedSar = savedHours * a.hourCost;
  const cutPct = a.hoursManual > 0 ? Math.round((1 - a.hoursMusnad / a.hoursManual) * 100) : 0;
  const totalHours = savedHours * a.associations;
  const totalSar = savedSar * a.associations;
  const Big = ({ t, v, u, c }: { t: string; v: number; u: string; c: string }) => (
    <div className="rounded-2xl p-4 bg-white/80 border border-n-200 text-center"><div className="text-xs text-ink-200">{t}</div><div className="text-4xl font-black num mt-1" style={{ color: c }}>{fmtN(v)}</div><div className="text-xs text-ink-200 mt-1">{u}</div></div>
  );
  return (
    <div>
      <Head sub="أرقام قابلة للتعديل مباشرة. الخانات الافتراضية ليست نتائج مثبتة، وتُستبدل بما نقيسه من مقابلات الجهات ثم من التجربة الميدانية.">كم يوفّر مسند <span className="text-blue-500">لكل جمعية</span>؟</Head>
      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-5 items-start">
        <div className="rv glass rounded-3xl p-5" style={rv(0.3)}>
          <div className="font-bold flex items-center gap-2 mb-3"><Calculator size={18} className="text-blue-700" />الافتراضات</div>
          <div className="grid grid-cols-2 gap-3">
            <Num label="تقارير مرحلية في السنة" value={a.reportsPerYear} onChange={(v) => set('reportsPerYear', v)} />
            <Num label="ساعات إعداد التقرير يدويًا" unit="ساعة" value={a.hoursManual} onChange={(v) => set('hoursManual', v)} />
            <Num label="ساعات الإعداد مع مسند" unit="ساعة" value={a.hoursMusnad} onChange={(v) => set('hoursMusnad', v)} />
            <Num label="تكلفة ساعة العمل" unit="ريال" value={a.hourCost} onChange={(v) => set('hourCost', v)} />
            <div className="col-span-2"><Num label="عدد الجمعيات في سيناريو التوسع" value={a.associations} onChange={(v) => set('associations', v)} /></div>
          </div>
          <label className="block mt-3"><span className="text-xs text-ink-200">مصدر الأرقام (يظهر للجنة)</span>
            <input value={a.basisNote} onKeyDown={stop} onChange={(e) => set('basisNote', e.target.value)} className="mt-1 w-full rounded-xl bg-white/70 border border-n-200 px-3 h-11 text-sm outline-none focus:ring-2 focus:ring-blue-300" /></label>
          <button onClick={reset} className="mt-3 text-xs text-ink-200 flex items-center gap-1.5 hover:text-ink-900"><RotateCcw size={13} />إرجاع الافتراضات الأولى</button>
        </div>
        <div className="rv" style={rv(0.5)}>
          <div className="grid sm:grid-cols-3 gap-3">
            <Big t="تخفيض زمن التقرير" v={cutPct} u="%" c="#6984ED" />
            <Big t="ساعات موفّرة / جمعية / سنة" v={savedHours} u="ساعة" c="#895EF6" />
            <Big t="قيمة التوفير / جمعية / سنة" v={savedSar} u="ريال" c="#20A7B8" />
          </div>
          <div className="mt-3 rounded-3xl p-5 bg-ink-900 text-white">
            <div className="text-sm text-n-300">لو اعتمدته <b className="num text-white">{fmtN(a.associations)}</b> جمعية</div>
            <div className="flex flex-wrap gap-x-10 gap-y-2 mt-2"><div><span className="text-4xl font-black num">{fmtN(totalHours)}</span> <span className="text-sm text-n-300">ساعة عمل في السنة</span></div><div><span className="text-4xl font-black num text-blue-300">{fmtN(totalSar)}</span> <span className="text-sm text-n-300">ريال في السنة</span></div></div>
            <div className="mt-3 flex flex-wrap gap-2"><Chip tone="yellow">افتراضات قابلة للتعديل</Chip><Chip tone="blue">{a.basisNote || 'بلا مصدر'}</Chip></div>
          </div>
          <p className="text-xs text-ink-200 mt-3 leading-6">المعادلة: التقارير في السنة × (ساعات اليدوي − ساعات مسند) × تكلفة الساعة. لا تتضمن توفير وقت الداعم في المتابعة ولا قيمة الثقة والشفافية.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- الاستدامة ---------- */
export function Sustain() {
  const [a, set] = useAssumptions();
  const yrs = [{ y: 'السنة 1', f: a.funders1 }, { y: 'السنة 2', f: a.funders2 }, { y: 'السنة 3', f: a.funders3 }].map((r) => ({ ...r, rev: r.f * a.price, net: r.f * a.price - a.fixedCost }));
  const max = Math.max(a.fixedCost, ...yrs.map((r) => r.rev), 1);
  const be = a.price > 0 ? Math.ceil(a.fixedCost / a.price) : 0;
  const pillars = [
    { I: Wallet, t: 'من يدفع؟', s: 'الجهة الداعمة باشتراك سنوي، لأنها المستفيد الأكبر من الشفافية وسرعة الاطلاع، وهي صاحبة ميزانية المتابعة.', c: 'text-blue-700' },
    { I: Gift, t: 'من يستفيد مجانًا؟', s: 'الجمعيات الصغيرة تستخدم المنصة دون رسوم، فلا يقف التبني عند الميزانية، ويكبر الاستخدام بدخول الداعمين.', c: 'text-violet-700' },
    { I: Handshake, t: 'كيف نتوسع؟', s: 'جمعية وداعم في التجريب ← داعم بعدة مشاريع ← عدة داعمين ← تكامل مع أنظمة الجهات (API/MCP).', c: 'text-cyan-700' },
  ];
  return (
    <div>
      <Head sub="نموذج الإيراد المقترح يقوم على اشتراك الداعم، ونطاق التجريب 90 يومًا بتكلفة تقديرية محددة. أرقام الأسفل افتراضات للنقاش، لا توقعات مثبتة.">يستمر بعد الهاكاثون: <span className="text-violet-500">الداعم يدفع</span>، والجمعية تستفيد</Head>
      <div className="grid md:grid-cols-3 gap-4">{pillars.map(({ I, t, s, c }, k) => <div key={t} className="rv glass rounded-2xl p-4" style={rv(0.3 + k * 0.15)}><div className="font-bold flex items-center gap-2"><I size={18} className={c} />{t}</div><p className="text-sm text-ink-500 mt-2 leading-7">{s}</p></div>)}</div>
      <div className="grid lg:grid-cols-[1fr_1.3fr] gap-5 mt-5 items-start">
        <div className="rv glass rounded-3xl p-5" style={rv(0.7)}>
          <div className="font-bold flex items-center gap-2 mb-3"><TrendingUp size={18} className="text-blue-700" />افتراضات النموذج</div>
          <div className="grid grid-cols-2 gap-3">
            <Num label="اشتراك الداعم السنوي" unit="ريال" value={a.price} onChange={(v) => set('price', v)} />
            <Num label="تكلفة التشغيل السنوية" unit="ريال" value={a.fixedCost} onChange={(v) => set('fixedCost', v)} />
            <Num label="داعمون — السنة 1" value={a.funders1} onChange={(v) => set('funders1', v)} />
            <Num label="داعمون — السنة 2" value={a.funders2} onChange={(v) => set('funders2', v)} />
            <Num label="داعمون — السنة 3" value={a.funders3} onChange={(v) => set('funders3', v)} />
            <Num label="تكلفة مرحلة التجريب" unit="ريال" value={a.pilotCost} onChange={(v) => set('pilotCost', v)} />
          </div>
        </div>
        <div className="rv glass rounded-3xl p-5" style={rv(0.9)}>
          <div className="flex items-center justify-between flex-wrap gap-2"><b>الإيراد مقابل تكلفة التشغيل</b><Chip tone="yellow">افتراضات قابلة للتعديل</Chip></div>
          <div className="mt-4 space-y-3">{yrs.map((r) => (
            <div key={r.y}><div className="flex justify-between text-xs mb-1"><span className="font-medium">{r.y} — <span className="num">{fmtN(r.f)}</span> داعم</span><span className={cx('num font-bold', r.net >= 0 ? 'text-green-900' : 'text-red-700')}>{r.net >= 0 ? 'فائض' : 'عجز'} {fmtN(Math.abs(r.net))}</span></div>
              <div className="relative h-5 rounded-full bg-n-100 overflow-hidden"><div className="absolute inset-y-0 right-0 rounded-full bg-blue-500 transition-all duration-500" style={{ width: `${(r.rev / max) * 100}%` }} /><div className="absolute inset-y-0 w-0.5 bg-ink-900" style={{ right: `${(a.fixedCost / max) * 100}%` }} /></div>
              <div className="text-[11px] text-ink-200 mt-1">الإيراد <span className="num">{fmtN(r.rev)}</span> ريال — الخط الأسود: تكلفة التشغيل</div></div>))}</div>
          <div className="mt-4 rounded-2xl bg-ink-900 text-white p-4 text-sm leading-7">نقطة التعادل: <b className="num text-blue-300">{fmtN(be)}</b> داعمًا مشتركًا لتغطية التشغيل. ومرحلة التجريب (<span className="num">{fmtN(a.pilotCost)}</span> ريال) تُموَّل مرة واحدة لإثبات الأثر قبل الاشتراكات.</div>
        </div>
      </div>
    </div>
  );
}
