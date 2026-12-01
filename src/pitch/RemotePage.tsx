import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Play, Pause, RotateCcw, Wifi, WifiOff } from 'lucide-react';
import { ASSUMPTION_FIELDS } from './Assumptions';
import { useRemoteClient } from './remoteLink';
import { NOTES, QA } from './notes';

/* جهاز تحكم + ملاحظات المتحدث على الجوال. خلفية داكنة هادئة، والنص كبير للمرور السريع. */
type Tab = 'notes' | 'control' | 'numbers' | 'qa';
export default function RemotePage() {
  const { code: param = '' } = useParams();
  const [code, setCode] = useState(param.replace(/\D/g, '').slice(0, 4));
  const [tab, setTab] = useState<Tab>('notes');
  const { state, status, connect, send, setState, disconnect } = useRemoteClient();
  const [slow, setSlow] = useState(false);
  useEffect(() => { if (status !== 'connecting') { setSlow(false); return; } const t = setTimeout(() => setSlow(true), 6000); return () => clearTimeout(t); }, [status]);
  const change = () => { disconnect(); setCode(''); };
  useEffect(() => { document.title = 'مُسند — جهاز التحكم'; if (/^\d{4}$/.test(param)) connect(param); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const edit = (key: string, v: string | number) => { send({ type: 'set', key, value: v }); setState(state && { ...state, a: { ...state.a, [key]: v } as any }); };

  if (!state) return (
    <div dir="rtl" className="min-h-screen bg-ink-900 text-white grid place-items-center px-5">
      <form className="w-full max-w-sm text-center space-y-4" onSubmit={(e) => { e.preventDefault(); if (code.length === 4) connect(code); }}>
        <div className="text-xl font-black">جهاز تحكم مُسند</div>
        <p className="text-sm text-n-400">اكتب الكود الظاهر أعلى شاشة العرض</p>
        <input value={code} onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setCode(v); if (v.length === 4) connect(v); }} maxLength={4} autoFocus inputMode="numeric" pattern="[0-9]*" dir="ltr"
          className="w-full h-16 rounded-xl bg-white/10 border border-white/20 text-center text-3xl font-black tracking-[0.5em] outline-none focus:ring-2 focus:ring-blue-300" placeholder="••••" />
        <button className="w-full h-12 rounded-full bg-blue-500 text-white font-bold disabled:opacity-40" disabled={code.length < 4}>اتصال</button>
        {status === 'connecting' && <div className="text-sm text-n-400">{slow ? 'لم يتم الاتصال. تأكد من الكود الظاهر على الشاشة الآن وأعد كتابته.' : 'جارٍ الاتصال…'}</div>}
        {status === 'connecting' && slow && <button type="button" onClick={change} className="text-sm text-blue-300 underline">مسح وإدخال كود جديد</button>}
        {status === 'connected' && <div className="text-sm text-green-300">تم الاتصال، جارٍ تحميل الملاحظات…</div>}
      </form>
    </div>
  );

  const id = state.ids?.[state.index] ?? ''; const nid = state.ids?.[state.index + 1] ?? '';
  const note = NOTES[id]; const nextNote = NOTES[nid];
  const tabs: [Tab, string][] = [['notes', 'ملاحظات'], ['control', 'تحكم'], ['numbers', 'أرقام'], ['qa', 'أسئلة']];
  return (
    <div dir="rtl" className="min-h-screen bg-ink-900 text-white max-w-md mx-auto flex flex-col">
      <div className="px-4 pt-3 pb-2 flex items-center justify-between text-[11px] text-n-400">
        <span className="flex items-center gap-1.5">{status === 'connected' ? <Wifi size={13} className="text-green-300" /> : <WifiOff size={13} className="text-red-300" />}{status === 'connected' ? 'متصل' : slow ? 'انقطع الاتصال — ربما تغيّر الكود' : 'إعادة الاتصال…'}</span>
        <span className="flex items-center gap-3"><span className="num">{state.index + 1} / {state.titles.length}</span><button onClick={change} className="h-7 px-2.5 rounded-full bg-white/10 text-n-300">تغيير الكود</button></span>
      </div>
      <div className="px-4 flex gap-1.5">{tabs.map(([k, t]) => <button key={k} onClick={() => setTab(k)} className={'flex-1 h-9 rounded-full text-xs ' + (tab === k ? 'bg-white text-ink-900 font-bold' : 'bg-white/10 text-n-300')}>{t}</button>)}</div>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-28">
        {tab === 'notes' && (note ? (
          <div className="space-y-4">
            <div><div className="text-[11px] text-blue-300">{state.index + 1}. {state.titles[state.index]}</div><div className="text-sm text-n-300 mt-1">الهدف: {note.goal}</div></div>
            <ul className="space-y-2.5">{note.say.map((t, k) => <li key={k} className="text-[19px] leading-8 flex gap-2"><span className="text-blue-300">•</span><span>{t}</span></li>)}</ul>
            {note.doit && <div className="rounded-xl bg-yellow-500/15 border border-yellow-500/30 p-3 space-y-1">{note.doit.map((t, k) => <div key={k} className="text-sm text-yellow-100">▸ {t}</div>)}</div>}
            <div className="rounded-xl bg-blue-500/20 border border-blue-300/30 p-3 text-sm"><span className="text-blue-300">النقطة: </span>{note.point}</div>
            {nextNote && <div className="text-xs text-n-400 pt-2 border-t border-white/10">التالي: {state.titles[state.index + 1]} — {nextNote.goal}</div>}
          </div>) : <div className="text-n-400 text-sm">لا ملاحظات لهذا المشهد.</div>)}

        {tab === 'control' && (
          <div className="space-y-3">
            <button onClick={() => send({ type: 'toggle' })} className="w-full h-12 rounded-full bg-white/10 font-medium flex items-center justify-center gap-2">{state.playing ? <Pause size={16} /> : <Play size={16} />}{state.playing ? 'إيقاف التشغيل التلقائي' : 'تشغيل السيناريو'}</button>
            <div className="flex flex-wrap gap-2">{state.titles.map((t, k) => <button key={k} onClick={() => send({ type: 'go', n: k })} className={'h-9 px-3 rounded-full text-xs ' + (k === state.index ? 'bg-white text-ink-900 font-bold' : 'bg-white/10 text-n-300')}>{k + 1}. {t}</button>)}</div>
          </div>)}

        {tab === 'numbers' && (
          <div>
            <div className="flex items-center justify-between mb-3"><b className="text-sm">الأرقام (تتحدث على الشاشة فورًا)</b><button onClick={() => send({ type: 'reset' })} className="text-xs text-n-400 flex items-center gap-1"><RotateCcw size={12} />إرجاع</button></div>
            <div className="grid grid-cols-2 gap-3">{ASSUMPTION_FIELDS.map((f) => (
              <label key={f.key} className={f.text ? 'col-span-2' : ''}><span className="text-[11px] text-n-400">{f.label}{f.unit ? ` (${f.unit})` : ''}</span>
                <input type={f.text ? 'text' : 'number'} inputMode={f.text ? 'text' : 'decimal'} value={(state.a as any)[f.key] as any} onChange={(e) => edit(f.key, f.text ? e.target.value : Number(e.target.value) || 0)}
                  className="mt-1 w-full h-11 rounded-xl bg-white/10 border border-white/15 px-3 num font-bold outline-none focus:ring-2 focus:ring-blue-300" /></label>))}</div>
          </div>)}

        {tab === 'qa' && <ul className="space-y-3">{QA.map(([q, a]) => <li key={q} className="rounded-xl bg-white/5 border border-white/10 p-3"><div className="text-sm font-bold text-blue-200">{q}</div><div className="text-[15px] leading-7 mt-1">{a}</div></li>)}</ul>}
      </div>

      <div className="fixed bottom-0 inset-x-0 max-w-md mx-auto p-3 bg-ink-900/95 backdrop-blur grid grid-cols-2 gap-3 border-t border-white/10">
        <button onClick={() => send({ type: 'prev' })} className="h-16 rounded-2xl bg-white/10 text-lg font-bold flex items-center justify-center gap-2 active:bg-white/20"><ArrowRight size={22} />السابق</button>
        <button onClick={() => send({ type: 'next' })} className="h-16 rounded-2xl bg-blue-500 text-lg font-bold flex items-center justify-center gap-2 active:bg-blue-700">التالي<ArrowLeft size={22} /></button>
      </div>
    </div>
  );
}
