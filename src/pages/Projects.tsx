import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { Button, Card, Field, Input, Select, Textarea, SectionTitle, Chip, Empty, Check as Ck } from '../components/ui';
import { useMe, run } from '../app/hooks';
import { visibleProjects } from '../permissions/view';
import { ProjectCard } from '../components/shared';
import { act } from '../repositories/store';
import * as W from '../workflows/workflows';

export default function Projects() {
  const { d, me } = useMe(); const ps = visibleProjects(d, me);
  const canCreate = !['executor', 'funderObserver', 'platformAdmin'].includes(me.orgRole);
  return (
    <div className="space-y-5 anim-up">
      <SectionTitle title="المشاريع" hint={me.orgRole === 'executor' ? 'المشاريع المسندة إليك' : 'المشاريع المرئية لحسابك فقط'} action={canCreate ? <Link to="/app/projects/new"><Button icon={<Plus size={16} />}>مشروع جديد</Button></Link> : undefined} />
      {ps.length ? <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{ps.map((p) => <ProjectCard key={p.id} d={d} p={p} invited={p.parties.find((x) => x.orgId === me.orgId)?.status === 'invited'} funder={d.orgs.find((o) => o.id === me.orgId)?.kind === 'funder' ? me.orgId : undefined} />)}</div> : <Card><Empty title="لا مشاريع" /></Card>}
    </div>
  );
}

export function NewProject() {
  const { d, me } = useMe(); const nav = useNavigate();
  const org = d.orgs.find((o) => o.id === me.orgId)!; const creatorIsAssoc = org.kind === 'association';
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: '', purpose: '', start: '2027-02-01', end: '2027-07-31', budget: 100000, workshops: 6, attendance: 150, hours: 18 });
  const [cp, setCp] = useState<string[]>([]); const [pol, setPol] = useState<Record<string, 'full' | 'limited'>>({});
  const options = d.orgs.filter((o) => (creatorIsAssoc ? o.kind === 'funder' : o.kind === 'association') && o.id !== org.id);
  if (['executor', 'funderObserver', 'platformAdmin'].includes(me.orgRole)) return <Card className="p-8"><Empty title="لا تملك صلاحية إنشاء مشروع" hint="بدّل إلى مدير الجمعية أو مدير الداعم." /></Card>;
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));
  const errs: Record<string, string> = {};
  if (!f.name.trim()) errs.name = 'اسم المشروع مطلوب'; if (f.end <= f.start) errs.end = 'تاريخ النهاية يجب أن يلي البداية'; if (f.workshops < 1) errs.workshops = 'ورشة واحدة على الأقل';
  const steps = ['القالب', 'التفاصيل', 'المستهدفات', 'الأطراف', 'المراجعة'];
  const create = () => {
    let id = ''; const r = act((x) => { id = W.createProject(x, me.id, { ...f, counterpartOrgIds: cp, policies: pol }); });
    if (run(r, 'أُنشئ المشروع' + (cp.length ? ' وأُرسلت الدعوة' : ''))) nav(`/app/projects/${id}`);
  };
  return (
    <div className="max-w-3xl mx-auto anim-up">
      <SectionTitle title="إنشاء مشروع جديد" hint={creatorIsAssoc ? 'تبدأ بصفتك جمعية منفذة وتدعو الداعم' : 'تبدأ بصفتك جهة داعمة وتدعو الجمعية المنفذة'} />
      <ol className="flex items-center gap-2 mb-5 overflow-x-auto">{steps.map((s, i) => <li key={s} className="flex items-center gap-2"><span className={`h-7 w-7 grid place-items-center rounded-full text-xs font-bold ${i < step ? 'bg-green-500 text-ink-900' : i === step ? 'bg-blue-500 text-white' : 'bg-n-200 text-ink-200'}`}>{i < step ? <Check size={14} /> : i + 1}</span><span className={`text-sm whitespace-nowrap ${i === step ? 'font-bold' : 'text-ink-200'}`}>{s}</span>{i < steps.length - 1 && <span className="w-6 h-px bg-n-300" />}</li>)}</ol>
      <Card className="p-6 space-y-4">
        {step === 0 && (<div className="grid sm:grid-cols-2 gap-3">
          <button className="text-right rounded-2xl border-2 border-blue-500 bg-blue-100/30 p-4"><div className="font-bold">البرنامج التدريبي / الورش</div><p className="text-sm text-ink-200 mt-1">4 مراحل جاهزة، أنشطة ورش، مؤشرات حضور وساعات، متطلبات توثيق.</p><Chip tone="green" className="mt-2">مختار</Chip></button>
          <div className="rounded-2xl border border-n-300 p-4 opacity-60"><div className="font-bold">مشروع ميداني</div><p className="text-sm text-ink-200 mt-1">خارج نطاق النموذج</p><Chip className="mt-2">قريبًا</Chip></div></div>)}
        {step === 1 && (<><Field label="اسم المشروع" error={errs.name}><Input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="مثال: برنامج مهارات المستقبل" /></Field>
          <Field label="الغرض والأثر المتوقع"><Textarea value={f.purpose} onChange={(e) => set('purpose', e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="تاريخ البداية"><Input type="date" value={f.start} onChange={(e) => set('start', e.target.value)} /></Field><Field label="تاريخ النهاية" error={errs.end}><Input type="date" value={f.end} onChange={(e) => set('end', e.target.value)} /></Field></div>
          <Field label="الميزانية (ريال)"><Input type="number" min={0} value={f.budget} onChange={(e) => set('budget', +e.target.value)} /></Field></>)}
        {step === 2 && (<div className="grid grid-cols-3 gap-3"><Field label="عدد الورش" error={errs.workshops}><Input type="number" min={1} value={f.workshops} onChange={(e) => set('workshops', +e.target.value)} /></Field><Field label="مستهدف الحضور"><Input type="number" min={1} value={f.attendance} onChange={(e) => set('attendance', +e.target.value)} /></Field><Field label="ساعات التدريب"><Input type="number" min={1} value={f.hours} onChange={(e) => set('hours', +e.target.value)} /></Field></div>)}
        {step === 3 && (<div className="space-y-3"><p className="text-sm text-ink-200">{creatorIsAssoc ? 'اختر الداعمين الذين تدعوهم (يمكن أكثر من داعم).' : 'اختر الجمعية المنفذة التي تدعوها.'} وحدد ما يظهر لكل جهة.</p>
          {options.map((o) => (<div key={o.id} className="rounded-xl border border-n-200 p-3 space-y-2"><Ck checked={cp.includes(o.id)} onChange={(v) => setCp((c) => (v ? [...c, o.id] : c.filter((x) => x !== o.id)))} label={<b>{o.name}</b>} />
            {cp.includes(o.id) && creatorIsAssoc && <Select value={pol[o.id] ?? 'full'} onChange={(e) => setPol((p) => ({ ...p, [o.id]: e.target.value as any }))}><option value="full">اطلاع كامل (يشمل الماليات)</option><option value="limited">اطلاع محدود (بلا ماليات وفواتير)</option></Select>}</div>))}
          {!cp.length && <p className="text-xs text-ink-200">يمكنك إنشاء المشروع دون دعوة الآن وإضافة الأطراف لاحقًا.</p>}</div>)}
        {step === 4 && (<div className="space-y-2 text-sm"><div className="font-bold text-lg">{f.name || '—'}</div><p className="text-ink-500">{f.purpose || 'لا وصف'}</p>
          <div className="flex flex-wrap gap-2"><Chip>{f.start} → {f.end}</Chip><Chip>{f.workshops} ورش</Chip><Chip>{f.attendance} حضور</Chip><Chip>{f.hours} ساعة</Chip><Chip>{f.budget.toLocaleString('ar-SA-u-nu-latn')} ريال</Chip></div>
          <p className="text-ink-200">سيُنشأ المشروع بأربع مراحل ومتطلب أولي ونشاطين تجريبيين، {cp.length ? `وتُرسل دعوة إلى: ${cp.map((c) => d.orgs.find((o) => o.id === c)!.name).join('، ')}.` : 'دون دعوة أطراف الآن.'}</p></div>)}
        <div className="flex justify-between pt-2"><Button variant="ghost" icon={<ArrowRight size={16} />} disabled={step === 0} onClick={() => setStep(step - 1)}>السابق</Button>
          {step < 4 ? <Button disabled={(step === 1 && !!(errs.name || errs.end)) || (step === 2 && !!errs.workshops)} onClick={() => setStep(step + 1)}>التالي <ArrowLeft size={16} /></Button> : <Button size="lg" onClick={create}>إنشاء المشروع</Button>}</div>
      </Card>
    </div>
  );
}
