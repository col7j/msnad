import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, FileCheck2, Undo2, CheckCheck, ImagePlus, Users, Clock3, UserPlus } from 'lucide-react';
import { CATEGORIES } from '../../data/seed';
import { Button, Card, Chip, Empty, Field, Input, Modal, Select, Textarea, Check, fmtDate, SectionTitle, cx } from '../../components/ui';
import type { Activity, EvidenceKind } from '../../domain/types';
import type { ProjectView } from '../../permissions/view';
import { useMe, run } from '../../app/hooks';
import { act } from '../../repositories/store';
import * as W from '../../workflows/workflows';
import { ActivityStatus, TaskStatus } from '../../components/shared';
import { approvedActs, sum, userName } from '../../calculations/calc';
import { NewRequestModal } from './Negotiation';

export function ActivitiesTab({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const [sp, setSp] = useSearchParams();
  const [doc, setDoc] = useState<Activity | null>(null); const [adding, setAdding] = useState(false); const [reqFor, setReqFor] = useState<Activity | null>(null);
  const p = v.project;
  useEffect(() => { const k = sp.get('doc'); if (k) { const a = v.activities.find((x) => x.id === k); if (a && v.side === 'executor') setDoc(a); sp.delete('doc'); setSp(sp, { replace: true }); } }, [sp]);
  const canDoc = (a: Activity) => v.side === 'executor' && (a.assigneeId === me.id || v.canManage) && a.status !== 'approved';
  return (
    <div className="space-y-5">
      {v.canManage && <div className="flex justify-end"><Button icon={<Plus size={16} />} onClick={() => setAdding(true)}>إضافة نشاط</Button></div>}
      {p.stages.map((s) => {
        const acts = v.activities.filter((a) => a.stageId === s.id);
        return (
          <Card key={s.id} className="overflow-hidden">
            <div className="px-5 py-3 bg-n-50 border-b border-n-200 flex items-center justify-between"><div className="font-bold">{s.name}</div><div className="text-xs text-ink-200">{fmtDate(s.start)} – {fmtDate(s.due)}</div></div>
            {acts.length === 0 ? <div className="px-5 py-4 text-sm text-ink-200">{v.isExecutorOnly ? 'لا أنشطة مسندة إليك في هذه المرحلة.' : 'مرحلة إدارية: مهامها في تبويب المهام.'}</div> : (
              <ul className="divide-y divide-n-200">{acts.map((a) => (
                <li key={a.id} className={cx('p-4 md:px-5 flex flex-col gap-3', a.status === 'approved' && 'bg-white')}>
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="flex-1 min-w-56"><div className="flex items-center gap-2 flex-wrap"><span className="font-bold">{a.title}</span><ActivityStatus a={a} />{a.source === 'mcp-sim' && <Chip tone="violet">مستورد</Chip>}{a.date <= d.now.slice(0, 10) && a.status === 'planned' && <Chip tone="red" dot>مستحق التوثيق</Chip>}</div>
                      <div className="text-xs text-ink-200 mt-1 flex flex-wrap gap-x-4 gap-y-1"><span className="flex items-center gap-1"><Clock3 size={12} />{fmtDate(a.date)}</span>{v.side === 'executor' && <span>المسؤول: {userName(d, a.assigneeId)}</span>}<span>{a.trainer}</span></div>{a.goal && <p className="text-[13px] text-ink-500 mt-1.5">{a.goal}</p>}</div>
                    <div className="flex items-center gap-5 text-sm"><div className="text-center"><div className="text-lg font-bold num">{a.actualAttendees ?? '—'}<span className="text-xs text-ink-200 font-normal"> / {a.targetAttendees}</span></div><div className="text-[11px] text-ink-200 flex items-center gap-1 justify-center"><Users size={11} />الحضور</div></div><div className="text-center"><div className="text-lg font-bold num">{a.hours ?? '—'}<span className="text-xs text-ink-200 font-normal"> / {a.plannedHours}</span></div><div className="text-[11px] text-ink-200">ساعات</div></div></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {canDoc(a) && <Button size="sm" icon={<FileCheck2 size={14} />} onClick={() => setDoc(a)}>{a.status === 'submitted' ? 'تعديل التحضير' : 'تحضير وتوثيق'}</Button>}
                    {v.canManage && a.status === 'submitted' && <><Button size="sm" variant="soft" icon={<CheckCheck size={14} />} onClick={() => run(act((x) => W.approveActivity(x, me.id, a.id)), 'اعتُمد التوثيق — تحدّثت المؤشرات والتقارير')}>اعتماد</Button><Button size="sm" variant="secondary" icon={<Undo2 size={14} />} onClick={() => run(act((x) => W.returnActivity(x, me.id, a.id, 'يرجى استكمال المرفقات')), 'أُعيد للتعديل')}>إرجاع</Button></>}
                    {v.side === 'funder' && a.status === 'approved' && <Button size="sm" variant="secondary" icon={<ImagePlus size={14} />} onClick={() => setReqFor(a)}>اطلب دليلًا</Button>}
                    {v.evidence.filter((e) => e.activityId === a.id).map((e) => <Chip key={e.id} tone="neutral">{{ photo: 'صور', attendance: 'قائمة حضور', survey: 'استبانة', invoice: 'فاتورة', material: 'مواد' }[e.kind]}</Chip>)}
                  </div>
                  {a.notes && v.side === 'executor' && <p className="text-xs text-ink-200">ملاحظة: {a.notes}</p>}
                </li>))}</ul>)}
          </Card>
        );
      })}
      {doc && <DocModal a={doc} v={v} onClose={() => setDoc(null)} />}
      {adding && <AddActivity v={v} onClose={() => setAdding(false)} />}
      {reqFor && <NewRequestModal v={v} onClose={() => setReqFor(null)} preset={{ kind: 'evidence', title: `طلب دليل: ${reqFor.title}`, activityId: reqFor.id }} />}
    </div>
  );
}

function DocModal({ a, v, onClose }: { a: Activity; v: ProjectView; onClose: () => void }) {
  const { d, me } = useMe();
  const roster = d.participants.filter((x) => x.activityIds.includes(a.id));
  const [present, setPresent] = useState<Set<number>>(() => new Set(Object.entries(a.attendance).filter(([, s]) => s === 'present').map(([k]) => +k)));
  const [q, setQ] = useState(''); const [h, setH] = useState<string>((a.hours ?? a.plannedHours).toString()); const [notes, setNotes] = useState(a.notes);
  const [ev, setEv] = useState<Record<string, boolean>>({ photo: true, survey: false }); const [walk, setWalk] = useState(false); const [w, setW] = useState({ name: '', phone: '', consent: true });
  const hOk = Number(h) >= 0 && Number(h) <= 24 && h !== '';
  const shown = roster.filter((x) => !q || x.name.includes(q) || x.phone.includes(q));
  const base = sum(approvedActs(d, a.projectId).filter((x) => x.id !== a.id).map((x) => x.actualAttendees ?? 0));
  const flip = (id: number, on: boolean) => setPresent((s) => { const n = new Set(s); on ? n.add(id) : n.delete(id); return n; });
  const addWalk = () => { let nid = -1; if (run(act((x) => { nid = W.addParticipantManual(x, me.id, a.projectId, { name: w.name, phone: w.phone, city: '', category: CATEGORIES[0], consent: w.consent, activityIds: [a.id] }, 'walkin'); }), 'أُضيف المشارك وسُجّل حضوره')) { flip(nid, true); setW({ name: '', phone: '', consent: true }); setWalk(false); } };
  const save = (approve: boolean) => { const ok = run(act((x) => W.documentActivity(x, me.id, a.id, { presentIds: [...present], hours: Number(h), notes, evidence: (Object.keys(ev).filter((k) => ev[k]) as EvidenceKind[]), approve })), approve && v.canManage ? 'حُضّر الحضور واعتُمد — انعكس على كل اللوحات' : 'أُرسل التحضير للاعتماد'); if (ok) onClose(); };
  return (
    <Modal open onClose={onClose} wide title={`تحضير: ${a.title}`} footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button variant={v.canManage ? 'secondary' : 'primary'} disabled={!hOk} onClick={() => save(false)}>إرسال للاعتماد</Button>{v.canManage && <Button disabled={!hOk} onClick={() => save(true)}>حفظ واعتماد</Button>}</>}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm"><Chip tone="green" dot>حاضر: {present.size}</Chip><Chip tone="neutral" dot>غائب: {Math.max(0, roster.filter((x) => !present.has(x.id)).length)}</Chip><Chip tone="blue">المسجلون: {roster.length}</Chip><span className="text-xs text-ink-200">المستهدف {a.targetAttendees}</span></div>
        <div className="flex flex-col sm:flex-row gap-2"><Input placeholder="ابحث بالاسم أو الجوال" value={q} onChange={(e) => setQ(e.target.value)} /><div className="flex gap-2 shrink-0"><Button size="sm" variant="secondary" onClick={() => setPresent(new Set(roster.map((x) => x.id)))}>الكل حاضر</Button><Button size="sm" variant="ghost" onClick={() => setPresent(new Set())}>مسح</Button><Button size="sm" variant="soft" icon={<UserPlus size={14} />} onClick={() => setWalk(!walk)}>مشارك جديد</Button></div></div>
        {walk && <div className="rounded-2xl bg-n-50 p-3.5 space-y-2.5 anim-up"><div className="grid sm:grid-cols-2 gap-2.5"><Input placeholder="الاسم الكامل" value={w.name} onChange={(e) => setW({ ...w, name: e.target.value })} /><Input dir="ltr" className="text-left" inputMode="tel" placeholder="05XXXXXXXX" value={w.phone} onChange={(e) => setW({ ...w, phone: e.target.value })} /></div><Check checked={w.consent} onChange={(c) => setW({ ...w, consent: c })} label="أكّد المشارك موافقته على معالجة بياناته" /><Button size="sm" disabled={!w.name.trim() || !w.phone.trim()} onClick={addWalk}>تسجيل وتحضير</Button></div>}
        <ul className="rounded-2xl border border-n-200 divide-y divide-n-200 max-h-[44vh] overflow-y-auto scroll-thin">
          {shown.length === 0 && <li className="p-6 text-center text-sm text-ink-200">لا مسجلين في هذه الورشة بعد. شارك رابط التسجيل أو أضف مشاركًا.</li>}
          {shown.map((x) => { const on = present.has(x.id); return (
            <li key={x.id} className={cx('flex items-center gap-3 px-3.5 py-2.5 transition-colors', on && 'bg-green-100/30')}><div className="flex-1 min-w-0"><div className="text-sm font-medium truncate">{x.name}</div><div className="text-[11.5px] text-ink-200 num" dir="ltr" style={{ textAlign: 'right' }}>{x.phone}</div></div>
              <div className="flex rounded-full bg-n-100 p-0.5 shrink-0" role="group" aria-label={`حضور ${x.name}`}><button onClick={() => flip(x.id, true)} aria-pressed={on} className={cx('h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors', on ? 'bg-green-700 text-white' : 'text-ink-500')}>حاضر</button><button onClick={() => flip(x.id, false)} aria-pressed={!on} className={cx('h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors', !on ? 'bg-white shadow-sm text-ink-900' : 'text-ink-500')}>غائب</button></div></li>); })}
        </ul>
        <div className="grid sm:grid-cols-2 gap-3"><Field label="ساعات التدريب" error={!hOk ? 'قيمة غير صالحة' : undefined}><Input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} /></Field><div><div className="text-[13px] font-medium text-ink-500 mb-2">مرفقات التوثيق</div><div className="space-y-2"><Check checked={ev.photo} onChange={(c) => setEv({ ...ev, photo: c })} label="صور توثيق الورشة" /><Check checked={ev.survey} onChange={(c) => setEv({ ...ev, survey: c })} label="نماذج تقييم المشاركين" /></div></div></div>
        <Field label="ملاحظات"><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="أبرز ما حدث في الورشة…" /></Field>
        <div className="rounded-xl bg-blue-100/40 p-3 text-sm flex items-center gap-2"><CheckCheck size={16} className="text-blue-700 shrink-0" />بعد الاعتماد يصبح مجموع الحضور المعتمد <b className="num">{base + present.size}</b> بدل <b className="num">{base}</b>، وتتحدث لوحة كل داعم والتقارير، ويُحفظ كشف الحضور بالأسماء.</div>
        <p className="text-xs text-ink-200">{v.canManage ? 'بصفتك مديرًا يمكنك الاعتماد مباشرة.' : 'سيصل التحضير إلى مدير المشروع للاعتماد؛ ولا يُحتسب في المؤشرات قبله.'}</p>
      </div>
    </Modal>
  );
}
function AddActivity({ v, onClose }: { v: ProjectView; onClose: () => void }) {
  const { d, me } = useMe(); const p = v.project;
  const team = d.users.filter((u) => u.orgId === me.orgId && u.persona);
  const [f, setF] = useState({ title: '', date: d.now.slice(0, 10), target: 30, hours: 3, assigneeId: team.find((u) => u.orgRole === 'executor')?.id ?? me.id, stageId: p.stages[1]?.id ?? p.stages[0].id });
  return (
    <Modal open onClose={onClose} title="إضافة نشاط" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button disabled={!f.title.trim()} onClick={() => run(act((x) => W.addActivity(x, me.id, p.id, f)), 'أُضيف النشاط') && onClose()}>إضافة</Button></>}>
      <div className="space-y-3"><Field label="عنوان الورشة"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} autoFocus /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="الموعد"><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field><Field label="المرحلة"><Select value={f.stageId} onChange={(e) => setF({ ...f, stageId: e.target.value })}>{p.stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
          <Field label="مستهدف الحضور"><Input type="number" value={f.target} onChange={(e) => setF({ ...f, target: +e.target.value })} /></Field><Field label="الساعات"><Input type="number" value={f.hours} onChange={(e) => setF({ ...f, hours: +e.target.value })} /></Field></div>
        <Field label="المسؤول"><Select value={f.assigneeId} onChange={(e) => setF({ ...f, assigneeId: e.target.value })}>{team.map((u) => <option key={u.id} value={u.id}>{u.displayName} — {u.title}</option>)}</Select></Field></div>
    </Modal>
  );
}

export function TasksTab({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const [adding, setAdding] = useState(false); const p = v.project;
  const team = d.users.filter((u) => u.orgId === me.orgId && u.persona);
  const today = d.now.slice(0, 10);
  return (
    <div className="space-y-4">
      <SectionTitle title={v.isExecutorOnly ? 'مهامي' : 'مهام الفريق'} hint="الإسناد والمتابعة والتوثيق" action={v.canManage ? <Button icon={<Plus size={16} />} onClick={() => setAdding(true)}>مهمة جديدة</Button> : undefined} />
      <Card className="overflow-x-auto">
        {v.tasks.length === 0 ? <Empty title="لا مهام" /> : (
          <table className="w-full text-sm min-w-[640px]"><thead className="text-xs text-ink-200 bg-n-50"><tr>{['المهمة', 'المسؤول', 'الاستحقاق', 'الحالة', ''].map((h) => <th key={h} className="text-right font-medium px-4 py-2.5">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-n-200">{v.tasks.map((t) => (
              <tr key={t.id} className="hover:bg-n-50/60"><td className="px-4 py-3 font-medium">{t.title}{t.status !== 'done' && t.due < today && <Chip tone="red" className="mr-2">متأخرة</Chip>}</td>
                <td className="px-4 py-3">{v.canManage ? <Select className="!h-9 !text-xs" value={t.assigneeId} onChange={(e) => run(act((x) => W.reassignTask(x, me.id, t.id, e.target.value)), 'أُعيد الإسناد')}>{team.map((u) => <option key={u.id} value={u.id}>{u.displayName}</option>)}</Select> : userName(d, t.assigneeId)}</td>
                <td className="px-4 py-3 text-ink-500 num">{fmtDate(t.due)}</td><td className="px-4 py-3"><TaskStatus t={t} /></td>
                <td className="px-4 py-3 text-left">{(t.assigneeId === me.id || v.canManage) && t.status !== 'done' && <Button size="sm" variant="soft" onClick={() => run(act((x) => W.setTaskStatus(x, me.id, t.id, t.status === 'todo' ? 'doing' : 'done')), t.status === 'todo' ? 'بدأت المهمة' : 'أُنجزت المهمة')}>{t.status === 'todo' ? 'ابدأ' : 'إنجاز'}</Button>}</td></tr>))}</tbody></table>)}
      </Card>
      {adding && <AddTask v={v} team={team} onClose={() => setAdding(false)} />}
    </div>
  );
}
function AddTask({ v, team, onClose }: { v: ProjectView; team: { id: string; displayName: string; title: string }[]; onClose: () => void }) {
  const { d, me } = useMe(); const p = v.project;
  const [f, setF] = useState({ title: '', assigneeId: team[0]?.id ?? me.id, due: d.now.slice(0, 10), stageId: p.stages[1]?.id ?? p.stages[0].id });
  return (
    <Modal open onClose={onClose} title="إسناد مهمة" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button disabled={!f.title.trim()} onClick={() => run(act((x) => W.addTask(x, me.id, p.id, f)), 'أُسندت المهمة') && onClose()}>إسناد</Button></>}>
      <div className="space-y-3"><Field label="المهمة"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} autoFocus /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="المسؤول"><Select value={f.assigneeId} onChange={(e) => setF({ ...f, assigneeId: e.target.value })}>{team.map((u) => <option key={u.id} value={u.id}>{u.displayName}</option>)}</Select></Field><Field label="الاستحقاق"><Input type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></Field></div>
        <Field label="المرحلة"><Select value={f.stageId} onChange={(e) => setF({ ...f, stageId: e.target.value })}>{p.stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field></div>
    </Modal>
  );
}
