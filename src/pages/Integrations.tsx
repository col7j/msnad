import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plug, CheckCircle2, Loader2, XCircle, ShieldAlert, Download, ArrowLeft } from 'lucide-react';
import { Button, Card, Chip, Check, Field, Input, Select, SectionTitle, Empty, SimChip, fmtTime, cx } from '../components/ui';
import { useMe, run } from '../app/hooks';
import { act } from '../repositories/store';
import * as W from '../workflows/workflows';
import { userName } from '../calculations/calc';

export default function Integrations() {
  const { d, me } = useMe();
  const [step, setStep] = useState(1); const [sys, setSys] = useState<string>(''); const [server, setServer] = useState(''); const [auth, setAuth] = useState('oauth'); const [tools, setTools] = useState<string[]>(['get_project_pulse']);
  const [igId, setIgId] = useState(''); const [forceFail, setForceFail] = useState(false); const [checks, setChecks] = useState<{ t: string; s: 'wait' | 'run' | 'ok' | 'err' }[]>([]); const [note, setNote] = useState<{ text: string; pid?: string } | null>(null);
  const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  if (me.orgRole === 'executor') return <Card className="p-8"><Empty title="مركز التكاملات للإدارة فقط" hint="بدّل إلى مدير المشروع أو مدير الداعم." /></Card>;
  const system = W.SYSTEMS.find((s) => s.id === sys); const ig = d.integrations.find((i) => i.id === igId);
  const mine = d.integrations.filter((i) => me.orgRole === 'platformAdmin' || i.orgId === me.orgId);
  const available = W.SYSTEMS.filter((s) => me.orgRole === 'platformAdmin' || (s.side === 'funder') === (d.orgs.find((o) => o.id === me.orgId)?.kind === 'funder'));
  const save = () => { let id = ''; if (run(act((x) => { id = W.saveIntegration(x, me.id, { systemId: sys, mcpServer: server, auth, tools }); }), 'حُفظ الإعداد (محاكاة)')) { setIgId(id); setStep(4); setChecks([]); } };
  const test = async () => {
    const names = ['مصافحة MCP (initialize)', 'مصادقة OAuth محاكاة', 'استعراض الأدوات (tools/list)', 'فحص الصلاحيات المطلوبة'];
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    setChecks(names.map((t) => ({ t, s: 'wait' as const })));
    for (let i = 0; i < names.length; i++) {
      setChecks((c) => c.map((x, k) => (k === i ? { ...x, s: 'run' } : x))); await sleep(600); if (!alive.current) return;
      const bad = forceFail && i === 1;
      setChecks((c) => c.map((x, k) => (k === i ? { ...x, s: bad ? 'err' : 'ok' } : x)));
      if (bad) { act((x) => W.markTested(x, me.id, igId, false)); return; }
    }
    act((x) => W.markTested(x, me.id, igId, true));
  };
  const doImport = (k: W.DatasetId) => { let res: { projectId?: string; note: string } | undefined; if (run(act((x) => { res = W.importDataset(x, me.id, igId, k); }), 'تم الاستيراد المحاكى')) setNote({ text: res!.note, pid: res!.projectId }); };
  return (
    <div className="space-y-5 anim-up">
      <SectionTitle title="مركز التكاملات و MCP" hint="رحلة ربط كاملة تعمل داخل المنصة" />
      <Card className="p-4 bg-violet-100/40 border-violet-100 flex gap-3 items-start"><ShieldAlert className="text-violet-700 shrink-0 mt-0.5" /><p className="text-sm leading-7"><b>بيئة محاكاة بالكامل:</b> لا يوجد خادم MCP ولا اتصال خارجي، وأسماء الأنظمة افتراضية. حالة «متصل» أدناه تعني نجاح اختبار محاكى داخل التطبيق فقط. التكامل الحقيقي مسار لاحق (API/موصلات/MCP حسب دعم كل نظام).</p></Card>
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5 space-y-5">
          <ol className="flex gap-2 text-xs overflow-x-auto">{['النظام', 'الإعداد', 'الصلاحيات', 'اختبار الاتصال', 'استيراد'].map((s, i) => <li key={s} className={cx('flex items-center gap-2 px-3 py-1.5 rounded-full whitespace-nowrap', i + 1 === step ? 'bg-blue-500 text-white' : i + 1 < step ? 'bg-green-100 text-green-900' : 'bg-n-100 text-ink-200')}>{i + 1 < step ? '✓' : i + 1} {s}</li>)}</ol>
          {step === 1 && <div className="grid sm:grid-cols-3 gap-3">{available.map((s) => <button key={s.id} onClick={() => { setSys(s.id); setServer(s.mcp); setStep(2); }} className={cx('text-right rounded-2xl border p-4 transition-all hover:shadow-lift hover:border-blue-300', sys === s.id ? 'border-blue-500 bg-blue-100/20' : 'border-n-200')}><Plug className="text-blue-700 mb-2" size={22} /><div className="font-bold text-sm">{s.name}</div><p className="text-xs text-ink-200 mt-1 leading-6">{s.desc}</p><SimChip /></button>)}</div>}
          {step === 2 && system && <div className="space-y-3 max-w-md"><div className="font-bold">{system.name}</div><Field label="خادم MCP (وهمي)"><Input value={server} onChange={(e) => setServer(e.target.value)} /></Field><Field label="طريقة المصادقة (محاكاة)"><Select value={auth} onChange={(e) => setAuth(e.target.value)}><option value="oauth">OAuth — محاكى</option><option value="apikey">مفتاح API — محاكى (لا تُدخل مفتاحًا حقيقيًا)</option></Select></Field><div className="flex gap-2"><Button variant="ghost" onClick={() => setStep(1)}>رجوع</Button><Button onClick={() => setStep(3)}>التالي</Button></div></div>}
          {step === 3 && <div className="space-y-3"><div className="font-bold">اختر الأدوات والصلاحيات</div><div className="grid sm:grid-cols-2 gap-2">{W.TOOLS.map((t) => <div key={t.id} className="rounded-xl border border-n-200 p-3"><Check checked={tools.includes(t.id)} onChange={(c) => setTools(c ? [...tools, t.id] : tools.filter((x) => x !== t.id))} label={<span><b className="text-[13px]">{t.label}</b><span className="block text-[11px] text-ink-200 num" dir="ltr">{t.id}</span></span>} />{t.write && <div className="mt-1.5"><Chip tone="orange">كتابة — تتطلب موافقة صريحة</Chip></div>}</div>)}</div><p className="text-xs text-ink-200">جرّب ألا تفعّل «استيراد سجلات» ثم حاول الاستيراد لترى رفض الصلاحية.</p><div className="flex gap-2"><Button variant="ghost" onClick={() => setStep(2)}>رجوع</Button><Button disabled={!tools.length} onClick={save}>حفظ والمتابعة</Button></div></div>}
          {step === 4 && ig && <div className="space-y-4"><div className="flex items-center justify-between flex-wrap gap-2"><div className="font-bold">اختبار الاتصال — {ig.name}</div><Check checked={forceFail} onChange={setForceFail} label="محاكاة فشل الاتصال" /></div>
            <ul className="space-y-2">{(checks.length ? checks : [{ t: 'لم يبدأ الاختبار بعد', s: 'wait' as const }]).map((c, i) => <li key={i} className="flex items-center gap-2.5 text-sm rounded-xl bg-n-50 px-3.5 py-2.5">{c.s === 'ok' ? <CheckCircle2 className="text-green-900" size={18} /> : c.s === 'err' ? <XCircle className="text-red-700" size={18} /> : c.s === 'run' ? <Loader2 className="animate-spin text-blue-700" size={18} /> : <span className="h-4 w-4 rounded-full border-2 border-n-400" />}{c.t}</li>)}</ul>
            {ig.status === 'tested' && <div className="rounded-xl bg-green-100/60 p-3 text-sm flex items-center gap-2"><CheckCircle2 className="text-green-900" size={18} /><b>متصل (محاكاة)</b> — لا اتصال خارجي فعلي.</div>}{ig.status === 'failed' && <div className="rounded-xl bg-red-100/50 p-3 text-sm">فشل الاختبار المحاكى. أعد المحاولة بعد إيقاف خيار الفشل.</div>}
            <div className="flex gap-2"><Button onClick={test} disabled={checks.some((c) => c.s === 'run')}>{checks.length ? 'إعادة الاختبار' : 'اختبر الاتصال'}</Button><Button variant="soft" disabled={ig.status !== 'tested'} onClick={() => setStep(5)}>التالي: الاستيراد</Button></div></div>}
          {step === 5 && ig && system && <div className="space-y-3"><div className="font-bold">استيراد بيانات افتراضية من «{ig.name}»</div>
            <div className="grid sm:grid-cols-2 gap-3">{system.datasets.map((k) => { const done = ig.imported.includes(k); return <div key={k} className="rounded-2xl border border-n-200 p-4 flex flex-col gap-3"><div className="text-sm font-medium">{W.DATASETS[k].label}</div><div className="text-[11px] text-ink-200">تتطلب الأداة: <span dir="ltr">{W.DATASETS[k].need}</span></div>{done ? <Chip tone="green" dot>تم الاستيراد</Chip> : <Button size="sm" icon={<Download size={14} />} onClick={() => doImport(k)}>استيراد</Button>}</div>; })}</div>
            {note && <div className="rounded-xl bg-green-100/60 p-4 text-sm space-y-2"><div className="flex items-center gap-2 font-bold"><CheckCircle2 size={18} className="text-green-900" />انعكس الاستيراد على المشروع</div><p>{note.text}</p><Link to={`/app/projects/${note.pid}`}><Button size="sm" variant="secondary" icon={<ArrowLeft size={14} />}>شاهد الأثر في المشروع</Button></Link></div>}
            <Button variant="ghost" onClick={() => { setStep(1); setIgId(''); setNote(null); setChecks([]); }}>ربط نظام آخر</Button></div>}
        </Card>
        <div className="space-y-4">
          <Card className="p-4"><div className="font-bold mb-2">الروابط المحاكاة</div>{mine.length === 0 ? <p className="text-sm text-ink-200">لا روابط بعد.</p> : <ul className="space-y-2">{mine.map((i) => <li key={i.id}><button onClick={() => { setIgId(i.id); setSys(i.systemId); setStep(i.status === 'tested' ? 5 : 4); setChecks([]); }} className="w-full text-right rounded-xl bg-n-50 p-3 hover:bg-blue-100/30"><div className="text-sm font-medium">{i.name}</div><div className="mt-1 flex gap-1.5"><Chip tone={i.status === 'tested' ? 'green' : i.status === 'failed' ? 'red' : 'neutral'}>{i.status === 'tested' ? 'متصل (محاكاة)' : i.status === 'failed' ? 'فشل' : 'مسودة'}</Chip><Chip>{i.tools.length} أدوات</Chip></div></button></li>)}</ul>}</Card>
          <Card className="p-4"><div className="font-bold mb-2">سجل عمليات التكامل</div><ul className="space-y-2.5 max-h-80 overflow-y-auto scroll-thin">{d.integrationLogs.map((l) => <li key={l.id} className="text-[13px] flex gap-2"><span className={cx('mt-1.5 h-2 w-2 rounded-full shrink-0', { ok: 'bg-green-700', info: 'bg-blue-500', warn: 'bg-yellow-700', error: 'bg-red-500' }[l.level])} /><div><div>{l.text}</div><div className="text-[11px] text-ink-200">{userName(d, l.by)} • {fmtTime(l.at)}</div></div></li>)}</ul></Card>
        </div>
      </div>
    </div>
  );
}
