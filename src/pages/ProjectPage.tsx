import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Lock } from 'lucide-react';
import { Button, Card, Chip, Empty, Field, Input, Modal, Tabs, Textarea, fmtDate } from '../components/ui';
import { useMe, run } from '../app/hooks';
import { getProjectViewForActor } from '../permissions/view';
import { act } from '../repositories/store';
import * as W from '../workflows/workflows';
import { orgName } from '../calculations/calc';
import { PulseRings, statusLabel } from '../components/shared';
import PulseTab from './project/PulseTab';
import { ActivitiesTab, TasksTab } from './project/ActivitiesTasks';
import { RequirementsTab, RequestsTab } from './project/Negotiation';
import { PartiesTab, BudgetTab, EvidenceTab, LogTab } from './project/Others';
import { ParticipantsTab } from './project/Participants';

type TabId = 'pulse' | 'activities' | 'tasks' | 'requirements' | 'requests' | 'parties' | 'budget' | 'evidence' | 'log' | 'participants';

export default function ProjectPage() {
  const { id = '', tab } = useParams(); const nav = useNavigate(); const { d, me } = useMe();
  const v = getProjectViewForActor(d, me.id, id); const [edit, setEdit] = useState(false);
  if (!v) return <Card className="p-8"><Empty icon={<Lock />} title="هذا المشروع غير متاح لحسابك" hint="قد يكون الحساب الحالي لا يملك صلاحية الاطلاع. بدّل الحساب أو ارجع للمشاريع." action={<Link to="/app/projects"><Button variant="secondary">المشاريع</Button></Link>} /></Card>;
  const p = v.project; const [sl, st] = v.invited ? statusLabel.invited : statusLabel[p.status];
  const openReq = v.requests.filter((r) => r.state === 'open' || r.state === 'revision_requested').length;
  const pendingReq = v.requirements.filter((r) => r.state === 'proposed' || r.state === 'revision_requested').length;
  const all: { id: TabId; label: string; badge?: number; show: boolean }[] = [
    { id: 'pulse', label: 'نبض المشروع', show: !v.isExecutorOnly },
    { id: 'activities', label: 'الأنشطة والمراحل', show: true },
    { id: 'tasks', label: v.isExecutorOnly ? 'مهامي' : 'المهام', show: v.side === 'executor' },
    { id: 'requirements', label: 'المتطلبات', badge: pendingReq, show: !v.isExecutorOnly && v.side !== 'platform' },
    { id: 'requests', label: 'الطلبات والملاحظات', badge: openReq, show: !v.isExecutorOnly && v.side !== 'platform' },
    { id: 'participants', label: 'المشاركون', show: v.side !== 'platform' },
    { id: 'parties', label: 'الأطراف والاطلاع', show: !v.isExecutorOnly },
    { id: 'budget', label: 'الميزانية', show: !v.isExecutorOnly && v.side !== 'platform' },
    { id: 'evidence', label: 'التوثيق والأدلة', show: true },
    { id: 'log', label: 'سجل النشاط', show: !v.isExecutorOnly },
  ];
  const tabs = all.filter((t) => t.show); const cur = (tabs.find((t) => t.id === tab)?.id ?? tabs[0].id) as TabId;
  const funderOrg = v.side === 'funder' ? v.orgId : undefined;

  return (
    <div className="space-y-4 anim-up">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1"><Chip tone={st} dot>{sl}</Chip>{v.readOnly && <Chip tone="violet">عرض للدعم فقط — بلا صلاحية اعتماد</Chip>}{p.imported && <Chip tone="violet">مستورد</Chip>}</div>
            <h1 className="text-2xl font-black">{p.name}</h1><p className="text-sm text-ink-500 mt-1 max-w-2xl leading-7">{p.purpose}</p>
            <div className="flex flex-wrap gap-1.5 mt-3"><Chip>{fmtDate(p.start)} ← {fmtDate(p.end)}</Chip>{v.parties.map((x) => <Chip key={x.orgId} tone={x.role === 'executor' ? 'blue' : 'cyan'}>{x.role === 'executor' ? 'منفذ: ' : 'داعم: '}{orgName(d, x.orgId)}{x.status === 'invited' ? ' (مدعو)' : ''}</Chip>)}</div>
          </div>
          <div className="flex flex-col items-end gap-3">{!v.isExecutorOnly && <PulseRings d={d} pid={p.id} funder={funderOrg} />}{v.canManage && <Button size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => setEdit(true)}>تعديل التفاصيل</Button>}</div>
        </div>
        {v.invited && (
          <div className="mt-4 rounded-xl bg-yellow-100/60 p-4 flex flex-wrap items-center gap-3"><div className="flex-1 text-sm"><b>دعوة بانتظار قرارك.</b> راجع الخطة والمتطلبات المقترحة ثم اقبل الدعوة للانضمام.</div>
            <Button size="sm" onClick={() => run(act((x) => W.respondInvitation(x, me.id, p.id, true)), 'انضممت إلى المشروع')}>قبول الدعوة</Button><Button size="sm" variant="secondary" onClick={() => { run(act((x) => W.respondInvitation(x, me.id, p.id, false))); nav('/app'); }}>اعتذار</Button></div>
        )}
      </Card>
      <Tabs tabs={tabs} value={cur} onChange={(t) => nav(`/app/projects/${id}/${t}`)} />
      <div key={cur} className="anim-up">
        {cur === 'pulse' && <PulseTab v={v} />}
        {cur === 'activities' && <ActivitiesTab v={v} />}
        {cur === 'tasks' && <TasksTab v={v} />}
        {cur === 'requirements' && <RequirementsTab v={v} />}
        {cur === 'requests' && <RequestsTab v={v} />}
        {cur === 'participants' && <ParticipantsTab v={v} />}
        {cur === 'parties' && <PartiesTab v={v} />}
        {cur === 'budget' && <BudgetTab v={v} />}
        {cur === 'evidence' && <EvidenceTab v={v} />}
        {cur === 'log' && <LogTab v={v} />}
      </div>
      <EditModal open={edit} onClose={() => setEdit(false)} v={v} />
    </div>
  );
}

function EditModal({ open, onClose, v }: { open: boolean; onClose: () => void; v: NonNullable<ReturnType<typeof getProjectViewForActor>> }) {
  const { me } = useMe(); const p = v.project;
  const [f, setF] = useState({ name: p.name, purpose: p.purpose, start: p.start, end: p.end, budget: p.budget });
  return (
    <Modal open={open} onClose={onClose} title="تعديل تفاصيل المشروع" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button onClick={() => run(act((x) => W.updateProject(x, me.id, p.id, f)), 'حُفظت التعديلات') && onClose()}>حفظ</Button></>}>
      <div className="space-y-3"><Field label="الاسم"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field><Field label="الغرض"><Textarea value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="البداية"><Input type="date" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></Field><Field label="النهاية"><Input type="date" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></Field></div>
        <Field label="الميزانية (ريال)"><Input type="number" value={f.budget} onChange={(e) => setF({ ...f, budget: +e.target.value })} /></Field></div>
    </Modal>
  );
}
