import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { create } from 'zustand';
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import type { Metric } from '../domain/types';

export const BASE = import.meta.env.BASE_URL;
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');
export const fmtN = (n: number) => new Intl.NumberFormat('ar-SA-u-nu-latn').format(n);
export const fmtDate = (s: string) => new Date(s.length === 10 ? s + 'T12:00:00' : s).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
export const fmtTime = (s: string) => new Date(s).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function Logo({ variant = 'horizontal', h = 32, className = '' }: { variant?: 'horizontal' | 'symbol' | 'vertical' | 'wordmark'; h?: number; className?: string }) {
  return <img src={`${BASE}brand/logo/musnad-${variant === 'horizontal' ? 'logo-horizontal' : variant === 'vertical' ? 'logo-vertical' : variant}.svg`} alt="شعار مُسند" style={{ height: h, width: 'auto' }} className={cx('select-none', className)} draggable={false} />;
}

/* ---------- Toasts ---------- */
interface T { id: number; text: string; kind: 'ok' | 'err' | 'info' }
export const useToast = create<{ items: T[]; push: (text: string, kind?: T['kind']) => void; drop: (id: number) => void }>((set) => ({
  items: [], push: (text, kind = 'ok') => { const id = Date.now() + Math.random(); set((s) => ({ items: [...s.items, { id, text, kind }] })); setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 4200); },
  drop: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}));
export const toast = (t: string, k: T['kind'] = 'ok') => useToast.getState().push(t, k);
export function Toasts() {
  const { items, drop } = useToast();
  return (
    <div className="fixed bottom-4 left-4 z-[100] flex flex-col gap-2 no-print" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={cx('anim-pop flex items-start gap-2 rounded-2xl px-4 py-3 shadow-lift text-sm max-w-sm bg-white border', t.kind === 'ok' && 'border-green-300', t.kind === 'err' && 'border-red-300', t.kind === 'info' && 'border-blue-300')}>
          {t.kind === 'ok' ? <CheckCircle2 className="text-green-900 mt-0.5 shrink-0" size={18} /> : t.kind === 'err' ? <AlertTriangle className="text-red-700 mt-0.5 shrink-0" size={18} /> : <Info className="text-blue-700 mt-0.5 shrink-0" size={18} />}
          <span className="flex-1">{t.text}</span>
          <button onClick={() => drop(t.id)} aria-label="إغلاق" className="text-ink-200"><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}

/* ---------- Buttons / Chips ---------- */
type BV = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft' | 'dark';
export function Button({ variant = 'primary', size = 'md', icon, className, children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BV; size?: 'sm' | 'md' | 'lg'; icon?: React.ReactNode }) {
  const v: Record<BV, string> = {
    primary: 'bg-blue-500 text-white hover:bg-blue-700 shadow-sm', secondary: 'bg-white text-ink-900 border border-n-200 hover:border-blue-300 hover:bg-n-50',
    ghost: 'text-ink-500 hover:bg-n-200/60', danger: 'bg-red-500 text-white hover:bg-red-700', soft: 'bg-blue-100/60 text-blue-900 hover:bg-blue-100', dark: 'bg-ink-900 text-white hover:bg-ink-700',
  };
  const s = { sm: 'h-8 px-3 text-[13px]', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base' }[size];
  return <button {...p} className={cx('inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 active:scale-[.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-nowrap', v[variant], s, className)}>{icon}{children}</button>;
}
type Tone = 'neutral' | 'blue' | 'green' | 'yellow' | 'red' | 'violet' | 'cyan' | 'orange';
export function Chip({ tone = 'neutral', children, dot, className }: { tone?: Tone; children: React.ReactNode; dot?: boolean; className?: string }) {
  const t: Record<Tone, string> = { neutral: 'bg-n-100 text-ink-500', blue: 'bg-blue-100/60 text-blue-900', green: 'bg-green-100 text-green-900', yellow: 'bg-yellow-100 text-orange-900', red: 'bg-red-100/60 text-red-900', violet: 'bg-violet-100/70 text-violet-900', cyan: 'bg-cyan-100/70 text-cyan-900', orange: 'bg-orange-100/70 text-orange-900' };
  return <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap', t[tone], className)}>{dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}{children}</span>;
}
export const SimChip = ({ children = 'وضع الاختبار' }: { children?: React.ReactNode }) => <Chip tone="violet" dot>{children}</Chip>;

export function Card({ className, children, hover, onClick, ...p }: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return <div {...p} onClick={onClick} className={cx('bg-white rounded-2xl border border-n-200/80 shadow-card', hover && 'transition-all duration-200 hover:shadow-lift hover:-translate-y-0.5 cursor-pointer', className)}>{children}</div>;
}
export const SectionTitle = ({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) => (
  <div className="flex items-end justify-between gap-3 mb-3"><div><h2 className="text-lg font-bold text-ink-900">{title}</h2>{hint && <p className="text-sm text-ink-200 mt-0.5">{hint}</p>}</div>{action}</div>
);
export const Empty = ({ icon, title, hint, action }: { icon?: React.ReactNode; title: string; hint?: string; action?: React.ReactNode }) => (
  <div className="text-center py-10 px-4 text-ink-200"><div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-n-100 grid place-items-center text-ink-200">{icon}</div><div className="font-medium text-ink-500">{title}</div>{hint && <div className="text-sm mt-1">{hint}</div>}{action && <div className="mt-4">{action}</div>}</div>
);

/* ---------- Forms ---------- */
const fieldCls = 'w-full rounded-xl border border-n-300 bg-white px-3.5 text-sm transition-colors focus:border-blue-500 outline-none placeholder:text-n-500';
export const Field = ({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) => (
  <label className="block"><span className="block text-[13px] font-medium text-ink-500 mb-1.5">{label}</span>{children}{hint && !error && <span className="block text-xs text-ink-200 mt-1">{hint}</span>}{error && <span className="block text-xs text-red-700 mt-1">{error}</span>}</label>
);
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => <input ref={ref} {...p} className={cx(fieldCls, 'h-11', className)} />);
export const Select = ({ className, children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(fieldCls, 'h-11', className)}>{children}</select>;
export const Textarea = ({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cx(fieldCls, 'py-2.5 min-h-[88px]', className)} />;
export const Check = ({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode; disabled?: boolean }) => (
  <label className={cx('flex items-center gap-2.5 text-sm cursor-pointer select-none', disabled && 'opacity-50 cursor-not-allowed')}>
    <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#6984ED]" />{label}
  </label>
);
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx('relative h-6 w-11 rounded-full transition-colors shrink-0', on ? 'bg-blue-500' : 'bg-n-400')}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', on ? 'right-[22px]' : 'right-0.5')} /></button>;
}

/* ---------- Modal / Drawer ---------- */
export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean; footer?: React.ReactNode }) {
  useEffect(() => { if (!open) return; const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div dir="rtl" className="fixed inset-0 z-[80] grid place-items-center p-4 no-print" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cx('anim-pop relative bg-white rounded-3xl shadow-lift w-full max-h-[90vh] flex flex-col', wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="flex items-center justify-between px-6 pt-5 pb-3"><h3 className="text-lg font-bold">{title}</h3><button onClick={onClose} aria-label="إغلاق" className="h-8 w-8 rounded-full hover:bg-n-100 grid place-items-center"><X size={18} /></button></div>
        <div className="px-6 pb-4 overflow-y-auto scroll-thin">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-n-200 flex flex-wrap gap-2 justify-end">{footer}</div>}
      </div>
    </div>, document.body
  );
}
export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => { if (!open) return; const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div dir="rtl" className="fixed inset-0 z-[70] no-print" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink-950/30" onClick={onClose} />
      <aside className="anim-slide absolute top-0 bottom-0 left-0 w-full max-w-md bg-white shadow-lift flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-n-200"><h3 className="font-bold text-lg">{title}</h3><button onClick={onClose} aria-label="إغلاق" className="h-8 w-8 rounded-full hover:bg-n-100 grid place-items-center"><X size={18} /></button></div>
        <div className="p-6 overflow-y-auto scroll-thin flex-1">{children}</div>
      </aside>
    </div>, document.body
  );
}
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; badge?: number }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto scroll-thin border-b border-n-200 no-print" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={cx('relative px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors', value === t.id ? 'text-blue-700' : 'text-ink-200 hover:text-ink-900')}>
          {t.label}{!!t.badge && <span className="mr-1.5 inline-grid place-items-center h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-[11px]">{t.badge}</span>}
          {value === t.id && <span className="absolute bottom-0 inset-x-3 h-0.5 rounded bg-blue-500" />}
        </button>
      ))}
    </div>
  );
}

/* ---------- Data viz ---------- */
export function useCountUp(target: number, ms = 700) {
  const [v, setV] = useState(target);
  const prev = React.useRef(target);
  useEffect(() => {
    const from = prev.current; prev.current = target; if (from === target) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setV(target); return; }
    const t0 = performance.now(); let raf = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); setV(from + (target - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return Math.round(v * 10) / 10;
}
export function Ring({ pct, size = 96, stroke = 10, color = '#6984ED', label, sub }: { pct: number; size?: number; stroke?: number; color?: string; label?: string; sub?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r; const v = useCountUp(pct);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label ?? ''} ${pct}%`}>
      <svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E7EAF1" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, v) / 100)} style={{ transition: 'stroke-dashoffset .8s var(--ease)' }} /></svg>
      <div className="absolute text-center leading-tight"><div className="font-bold num" style={{ fontSize: size / 4.2 }}>{Math.round(v)}<span className="text-[.6em] text-ink-200">%</span></div>{sub && <div className="text-[10px] text-ink-200">{sub}</div>}</div>
    </div>
  );
}
export function Bar({ pct, color = 'bg-blue-500', h = 'h-2' }: { pct: number; color?: string; h?: string }) {
  return <div className={cx('w-full rounded-full bg-n-200 overflow-hidden', h)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className={cx('h-full rounded-full transition-[width] duration-700', color)} style={{ width: `${Math.min(100, pct)}%`, transitionTimingFunction: 'var(--ease)' }} /></div>;
}
export function Avatar({ name, color = '#6984ED', size = 32 }: { name: string; color?: string; size?: number }) {
  return <span className="inline-grid place-items-center rounded-full text-white font-bold shrink-0" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>{name.trim()[0]}</span>;
}

export function MetricCard({ m, onClick, accent = '#6984ED' }: { m: Metric; onClick: () => void; accent?: string }) {
  const v = useCountUp(m.value);
  return (
    <button onClick={onClick} className="text-right bg-white rounded-2xl border border-n-200/80 p-4 shadow-card transition-all hover:shadow-lift hover:-translate-y-0.5 w-full" aria-label={`${m.label}: ${m.value} — اضغط لعرض المصدر وطريقة الحساب`}>
      <div className="flex items-center justify-between text-xs text-ink-200"><span>{m.label}</span><Info size={14} /></div>
      {m.pending ? <div className="mt-2 text-sm text-orange-900 bg-yellow-100/70 rounded-lg px-2 py-1.5 inline-block">{m.note ?? 'غير متوفر'}</div> : (
        <>
          <div className="mt-1.5 flex items-baseline gap-1.5"><span className="text-3xl font-bold num">{fmtN(v)}</span><span className="text-sm text-ink-200">{m.unit}{m.target !== undefined && m.unit !== '%' ? ` / ${fmtN(m.target)}` : ''}</span></div>
          {m.pct !== null && <div className="mt-3"><Bar pct={m.pct} /></div>}
        </>
      )}
    </button>
  );
}
export function MetricDrawer({ m, onClose }: { m: Metric | null; onClose: () => void }) {
  return (
    <Drawer open={!!m} onClose={onClose} title={m?.label ?? ''}>
      {m && (
        <div className="space-y-5">
          <div className="flex items-baseline gap-2"><span className="text-4xl font-bold num">{m.pending ? '—' : fmtN(m.value)}</span><span className="text-ink-200">{m.unit}{m.target !== undefined && m.unit !== '%' ? ` من ${fmtN(m.target)}` : ''}</span></div>
          <div><div className="text-xs font-bold text-ink-200 mb-1">طريقة الحساب</div><p className="text-sm leading-7 bg-n-100 rounded-xl p-3">{m.method}</p></div>
          <div><div className="text-xs font-bold text-ink-200 mb-2">السجلات المصدر ({m.sources.length})</div>
            {m.sources.length === 0 ? <p className="text-sm text-ink-200">لا سجلات مصدر بعد.</p> : <ul className="divide-y divide-n-200 border border-n-200 rounded-xl">{m.sources.map((s) => <li key={s.id} className="flex justify-between gap-3 px-3 py-2.5 text-sm"><span>{s.label}</span><span className="text-ink-200 num whitespace-nowrap">{s.value}</span></li>)}</ul>}</div>
          <p className="text-xs text-ink-200">كل رقم مرتبط بسجلات المشروع نفسها؛ عدّل النشاط يتغير الرقم هنا وفي التقرير.</p>
        </div>
      )}
    </Drawer>
  );
}
