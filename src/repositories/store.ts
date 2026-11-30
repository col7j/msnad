import { create } from 'zustand';
import type { DemoData } from '../domain/types';
import { buildSeed, DATA_VERSION } from '../data/seed';
import { deliverEmail } from '../workflows/workflows';

const KEY = 'musnad-demo-state';
const load = (): DemoData => {
  try { const raw = localStorage.getItem(KEY); if (raw) { const d = JSON.parse(raw) as DemoData; if (d.version === DATA_VERSION) return d; } } catch { /* ignore */ }
  return buildSeed();
};
export const useStore = create<DemoData>(() => load());

const persist = (d: DemoData) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } };
useStore.subscribe((s) => persist(s));
if (typeof window !== 'undefined') {
  // مزامنة اختيارية بين تبويبات نفس المتصفح فقط
  window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { try { useStore.setState(JSON.parse(e.newValue), true); } catch { /* ignore */ } } });
}

export type Result = { ok: true } | { ok: false; error: string };
/** يطبق فعلًا على نسخة معمّقة من الحالة؛ عند الخطأ لا يتغير شيء. */
export function act(fn: (d: DemoData) => void): Result {
  const draft = structuredClone(useStore.getState());
  try { fn(draft); } catch (e) { return { ok: false, error: (e as Error).message }; }
  useStore.setState(draft, true);
  return { ok: true };
}
export function actAndDeliver(fn: (d: DemoData) => string | void): Result {
  let before = new Set(useStore.getState().emails.map((e) => e.id));
  const r = act((d) => { fn(d); });
  if (r.ok) useStore.getState().emails.filter((e) => !before.has(e.id)).forEach((e) => setTimeout(() => act((d) => deliverEmail(d, e.id)), 1100));
  return r;
}
export const switchUser = (id: string) => act((d) => { d.currentUserId = id; });
/** إعادة بيانات هذا الجهاز إلى حالتها الأصلية (تُبقي الجلسة الحالية إن أمكن). */
export const resetDemo = (keepUser = false) => { const cur = useStore.getState().currentUserId; useStore.setState({ ...buildSeed(), currentUserId: keepUser ? cur : '' }, true); };
export const getData = () => useStore.getState();
