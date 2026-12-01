import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Play, Pause, RotateCcw, Wifi, WifiOff } from 'lucide-react';
import { ASSUMPTION_FIELDS } from './Assumptions';
import { useRemoteClient } from './remoteLink';

/* جهاز تحكم على الجوال: يتصل بصفحة العرض بالكود الظاهر على الشاشة */
export default function Remote() {
  const { code: param = '' } = useParams();
  const [code, setCode] = useState(param.toUpperCase());
  const { state, status, connect, send, setState } = useRemoteClient();
  useEffect(() => { document.title = 'مُسند — جهاز التحكم'; if (param) connect(param.toUpperCase()); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const edit = (key: string, v: string | number) => {
    send({ type: 'set', key, value: v });
    setState(state && { ...state, a: { ...state.a, [key]: v } as any });
  };
  const card = 'rounded-2xl bg-white border border-n-200 p-4';

  if (!state) return (
    <div dir="rtl" className="min-h-screen bg-n-50 grid place-items-center px-5">
      <form className={card + ' w-full max-w-sm text-center space-y-4'} onSubmit={(e) => { e.preventDefault(); if (code.trim().length >= 5) connect(code.trim().toUpperCase()); }}>
        <div className="text-xl font-black">جهاز تحكم مُسند</div>
        <p className="text-sm text-ink-200">اكتب الكود الظاهر أعلى شاشة العرض</p>
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} maxLength={5} autoFocus inputMode="text" autoCapitalize="characters" dir="ltr"
          className="w-full h-16 rounded-xl border border-n-300 text-center text-3xl font-black tracking-[0.35em] outline-none focus:ring-2 focus:ring-blue-300" placeholder="•••••" />
        <button className="w-full h-12 rounded-full bg-blue-500 text-white font-bold disabled:opacity-40" disabled={code.length < 5}>اتصال</button>
        {status === 'connecting' && <div className="text-sm text-ink-200">جارٍ الاتصال… تأكد أن صفحة العرض مفتوحة والكود صحيح.</div>}
      </form>
    </div>
  );

  const n = state.total;
  return (
    <div dir="rtl" className="min-h-screen bg-n-50 px-4 py-5 pb-16 max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5">{status === 'connected' ? <Wifi size={14} className="text-green-900" /> : <WifiOff size={14} className="text-red-700" />}{status === 'connected' ? 'متصل' : 'إعادة الاتصال…'}</span><span className="num text-ink-200">{state.index + 1} / {state.titles.length}</span></div>
      <div className={card + ' text-center'}><div className="text-xs text-ink-200">المشهد الحالي</div><div className="text-2xl font-black mt-1">{state.titles[state.index]}</div></div>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => send({ type: 'prev' })} className="h-20 rounded-2xl bg-white border border-n-200 text-lg font-bold flex items-center justify-center gap-2 active:bg-n-100"><ArrowRight size={22} />السابق</button>
        <button onClick={() => send({ type: 'next' })} className="h-20 rounded-2xl bg-blue-500 text-white text-lg font-bold flex items-center justify-center gap-2 active:bg-blue-700">التالي<ArrowLeft size={22} /></button>
      </div>
      <button onClick={() => send({ type: 'toggle' })} className="w-full h-12 rounded-full bg-white border border-n-200 font-medium flex items-center justify-center gap-2">{state.playing ? <Pause size={16} /> : <Play size={16} />}{state.playing ? 'إيقاف التشغيل التلقائي' : 'تشغيل السيناريو'}</button>
      <div className="flex flex-wrap gap-2">{state.titles.map((t, k) => <button key={k} onClick={() => send({ type: 'go', n: k })} className={'h-9 px-3 rounded-full text-xs ' + (k === state.index ? 'bg-ink-900 text-white' : 'bg-white border border-n-200')}>{k + 1}. {t}</button>)}</div>
      <div className={card}>
        <div className="flex items-center justify-between mb-3"><b>الأرقام (تتحدث على الشاشة فورًا)</b><button onClick={() => send({ type: 'reset' })} className="text-xs text-ink-200 flex items-center gap-1"><RotateCcw size={12} />إرجاع</button></div>
        <div className="grid grid-cols-2 gap-3">{ASSUMPTION_FIELDS.map((f) => (
          <label key={f.key} className={f.text ? 'col-span-2' : ''}><span className="text-[11px] text-ink-200">{f.label}{f.unit ? ` (${f.unit})` : ''}</span>
            <input type={f.text ? 'text' : 'number'} inputMode={f.text ? 'text' : 'decimal'} value={(state.a as any)[f.key] as any} onChange={(e) => edit(f.key, f.text ? e.target.value : Number(e.target.value) || 0)}
              className="mt-1 w-full h-11 rounded-xl border border-n-300 px-3 num font-bold outline-none focus:ring-2 focus:ring-blue-300" /></label>))}</div>
      </div>
      <span className="hidden">{n}</span>
    </div>
  );
}
