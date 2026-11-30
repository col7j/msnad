import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, History, Send, CheckCircle2, MessageSquare, Paperclip, GitCompare } from 'lucide-react';
import { Button, Card, Chip, Empty, Field, Input, Modal, Select, Textarea, Check, SectionTitle, fmtDate, fmtTime, cx, Avatar } from '../../components/ui';
import type { CheckKind, Requirement, RequestThread } from '../../domain/types';
import type { ProjectView } from '../../permissions/view';
import { useMe, run } from '../../app/hooks';
import { act } from '../../repositories/store';
import * as W from '../../workflows/workflows';
import { orgName, userName } from '../../calculations/calc';

const CHECKS: Record<CheckKind, string> = { all_documented: 'اعتماد كل الأنشطة المستحقة', attendance_lists: 'قوائم حضور لكل ورشة', photo_evidence: 'صور توثيق لكل ورشة', satisfaction_survey: 'نتائج استبانة الرضا', learning_survey: 'استبانة قبلية وبعدية', expense_summary: 'ملخص المصروفات', none: 'بند إجرائي (مراجعة بشرية)' };
const REQ_STATE: Record<string, [string, 'neutral' | 'yellow' | 'orange' | 'green' | 'blue']> = { draft: ['مسودة', 'neutral'], proposed: ['مقترح', 'yellow'], revision_requested: ['طُلب تعديل', 'orange'], agreed: ['متفق عليه', 'green'], amended: ['معدّل ومتفق', 'blue'] };
const TH_STATE: Record<string, [string, 'neutral' | 'yellow' | 'green' | 'red' | 'blue' | 'orange']> = { open: ['مفتوح', 'yellow'], answered: ['تم الرد', 'blue'], accepted: ['مقبول', 'green'], revision_requested: ['مطلوب تعديل', 'orange'], rejected: ['مرفوض', 'red'], closed: ['مغلق', 'neutral'] };
const KIND: Record<string, string> = { comment: 'ملاحظة', evidence: 'طلب دليل', requirement: 'متطلب جديد', amendment: 'تعديل شرط', roster: 'طلب كشف المشاركين' };

export function RequirementsTab({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const [hist, setHist] = useState<Requirement | null>(null); const [prop, setProp] = useState(false); const [amend, setAmend] = useState<Requirement | null>(null); const [rev, setRev] = useState<Requirement | null>(null);
  const canAct = ['executive', 'programManager', 'projectManager', 'funderExecutive'].includes(me.orgRole) && !v.readOnly;
  const lastOrg = (r: Requirement) => d.users.find((u) => u.id === r.history[r.history.length - 1].by)?.orgId;
  const changes = v.requirements.flatMap((r) => r.history.filter((h) => h.version > 1 || h.state === 'agreed' || h.state === 'revision_requested').map((h) => ({ ...h, req: r }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  return (
    <div className="space-y-5">
      <SectionTitle title="المتطلبات المتفق عليها" hint="أي تعديل جوهري على متطلب معتمد يُنشئ إصدارًا جديدًا وسجلًا — لا تعديل صامت" action={canAct ? <Button icon={<Plus size={16} />} onClick={() => setProp(true)}>اقتراح متطلب</Button> : undefined} />
      <div className="grid gap-3">{v.requirements.length === 0 && <Card><Empty title="لا متطلبات بعد" /></Card>}
        {v.requirements.map((r) => { const [sl, st] = REQ_STATE[r.state]; const pending = (r.state === 'proposed' || r.state === 'revision_requested') && lastOrg(r) !== me.orgId;
          return (
            <Card key={r.id} className={cx('p-4', pending && canAct && 'border-yellow-300')}>
              <div className="flex flex-wrap items-start gap-3"><div className="flex-1 min-w-60"><div className="flex items-center gap-2 flex-wrap"><span className="font-bold">{r.title}</span><Chip tone={st} dot>{sl}</Chip><Chip>الإصدار {r.version}</Chip>{r.mandatory ? <Chip tone="red">إلزامي</Chip> : <Chip>استرشادي</Chip>}<Chip tone={r.scope === 'shared' ? 'blue' : 'cyan'}>{r.scope === 'shared' ? 'مشترك' : `خاص بـ ${orgName(d, r.partyOrgId ?? '')}`}</Chip></div>
                <div className="text-xs text-ink-200 mt-1.5">{r.source} • يُقاس بـ: {CHECKS[r.check]}</div></div>
                <div className="flex gap-2 flex-wrap"><Button size="sm" variant="ghost" icon={<History size={14} />} onClick={() => setHist(r)}>السجل</Button>
                  {canAct && pending && <><Button size="sm" onClick={() => run(act((x) => W.decideRequirement(x, me.id, r.id, 'agree')), 'تمت الموافقة وتثبيت المتطلب')}>موافقة</Button><Button size="sm" variant="secondary" onClick={() => setRev(r)}>طلب تعديل</Button></>}
                  {canAct && (r.state === 'agreed' || r.state === 'amended') && <Button size="sm" variant="secondary" onClick={() => setAmend(r)}>اقتراح تعديل</Button>}</div></div>
            </Card>); })}</div>
      {changes.length > 0 && <Card className="p-5"><SectionTitle title="سجل التغييرات الجوهرية" /><ul className="space-y-2.5 text-sm">{changes.map((c, i) => <li key={i} className="flex gap-2.5"><GitCompare size={16} className="text-blue-700 mt-1 shrink-0" /><div><b>{c.req.title}</b> — الإصدار {c.version}: {REQ_STATE[c.state][0]}<div className="text-xs text-ink-200">{userName(d, c.by)} • {fmtTime(c.at)} • {c.note}</div></div></li>)}</ul></Card>}

      <Modal open={!!hist} onClose={() => setHist(null)} title="سجل إصدارات المتطلب">{hist && <ol className="space-y-3">{[...hist.history].reverse().map((h, i) => <li key={i} className="border-r-2 border-blue-300 pr-3"><div className="text-sm font-bold">الإصدار {h.version} — {REQ_STATE[h.state][0]}</div><div className="text-sm">{h.title}</div><div className="text-xs text-ink-200">{userName(d, h.by)} • {fmtTime(h.at)} • {h.note}</div></li>)}</ol>}</Modal>
      {prop && <ProposeModal v={v} onClose={() => setProp(false)} />}
      {amend && <TextModal title="اقتراح تعديل جوهري" label="الصياغة الجديدة للمتطلب" initial={amend.title} extra="سيُنشأ إصدار جديد بانتظار موافقة الطرف الآخر، ويبقى الإصدار السابق في السجل." cta="إرسال التعديل" onClose={() => setAmend(null)} onSubmit={(t) => run(act((x) => W.amendRequirement(x, me.id, amend.id, t, 'تعديل مقترح')), 'أُنشئ إصدار جديد وسُجّل التغيير')} />}
      {rev && <TextModal title="طلب تعديل المتطلب" label="ما المطلوب تعديله؟" initial="" cta="إرسال" onClose={() => setRev(null)} onSubmit={(t) => run(act((x) => W.decideRequirement(x, me.id, rev.id, 'revise', t)), 'أُرسل طلب التعديل')} />}
    </div>
  );
}
function TextModal({ title, label, initial, extra, cta, onClose, onSubmit }: { title: string; label: string; initial: string; extra?: string; cta: string; onClose: () => void; onSubmit: (t: string) => boolean }) {
  const [t, setT] = useState(initial);
  return <Modal open onClose={onClose} title={title} footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button disabled={!t.trim()} onClick={() => onSubmit(t) && onClose()}>{cta}</Button></>}><Field label={label} hint={extra}><Textarea value={t} onChange={(e) => setT(e.target.value)} autoFocus /></Field></Modal>;
}
function ProposeModal({ v, onClose }: { v: ProjectView; onClose: () => void }) {
  const { d, me } = useMe(); const isF = v.side === 'funder';
  const [t, setT] = useState(''); const [c, setC] = useState<CheckKind>('none'); const [m, setM] = useState(true);
  return <Modal open onClose={onClose} title="اقتراح متطلب جديد" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button disabled={!t.trim()} onClick={() => run(act((x) => W.proposeRequirement(x, me.id, v.project.id, t, c, m, isF ? me.orgId : undefined)), 'أُرسل المتطلب للطرف الآخر') && onClose()}>اقتراح</Button></>}>
    <div className="space-y-3"><Field label="نص المتطلب"><Textarea value={t} onChange={(e) => setT(e.target.value)} autoFocus /></Field><Field label="كيف يُقاس في التقرير؟"><Select value={c} onChange={(e) => setC(e.target.value as CheckKind)}>{Object.entries(CHECKS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field><Check checked={m} onChange={setM} label="إلزامي (يمنع اعتماد التقرير عند نقصه)" />{isF && <p className="text-xs text-ink-200">سيكون المتطلب خاصًا بـ {orgName(d, me.orgId)} ولا يظهر لداعم آخر.</p>}</div></Modal>;
}

export function NewRequestModal({ v, onClose, preset }: { v: ProjectView; onClose: () => void; preset?: { kind: 'evidence' | 'roster'; title: string; activityId?: string; text?: string } }) {
  const { d, me } = useMe(); const isF = v.side === 'funder';
  const [kind, setKind] = useState<'comment' | 'evidence' | 'requirement' | 'amendment' | 'roster'>(preset?.kind ?? (isF ? 'evidence' : 'comment')); const [title, setTitle] = useState(preset?.title ?? ''); const [text, setText] = useState(preset?.text ?? '');
  const [act0, setAct0] = useState(preset?.activityId ?? ''); const [chk, setChk] = useState<CheckKind>('none');
  const to = v.parties.find((x) => x.orgId !== me.orgId && x.role === (isF ? 'executor' : 'funder'));
  const [toOrg, setToOrg] = useState(to?.orgId);
  return <Modal open onClose={onClose} title="طلب أو ملاحظة جديدة" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button icon={<Send size={14} />} disabled={!title.trim() || !text.trim()} onClick={() => run(act((x) => { W.createRequest(x, me.id, { projectId: v.project.id, kind, title: (kind === 'requirement' ? 'اقتراح: ' : '') + title, text, activityId: act0 || undefined, proposedCheck: kind === 'requirement' ? chk : undefined, toOrgId: toOrg }); }), 'أُرسل الطلب وسُجّل في المشروع') && onClose()}>إرسال</Button></>}>
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><Field label="النوع"><Select value={kind} onChange={(e) => setKind(e.target.value as any)}>{(isF ? ['evidence', 'roster', 'comment', 'requirement', 'amendment'] : ['comment', 'amendment']).map((k) => <option key={k} value={k}>{KIND[k]}</option>)}</Select></Field>
        {!isF && v.parties.filter((x) => x.role === 'funder').length > 1 ? <Field label="موجّه إلى"><Select value={toOrg} onChange={(e) => setToOrg(e.target.value)}>{v.parties.filter((x) => x.role === 'funder').map((x) => <option key={x.orgId} value={x.orgId}>{orgName(d, x.orgId)}</option>)}</Select></Field> : <Field label="موجّه إلى"><Input readOnly value={to ? orgName(d, to.orgId) : '—'} /></Field>}</div>
      <Field label="العنوان"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      {(kind === 'evidence' || kind === 'comment') && <Field label="النشاط المرتبط (اختياري)"><Select value={act0} onChange={(e) => setAct0(e.target.value)}><option value="">— بلا —</option>{v.activities.filter((a) => a.status === 'approved' || v.side === 'executor').map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</Select></Field>}
      {kind === 'requirement' && <Field label="كيف يُقاس؟"><Select value={chk} onChange={(e) => setChk(e.target.value as CheckKind)}>{Object.entries(CHECKS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>}
      <Field label="التفاصيل"><Textarea value={text} onChange={(e) => setText(e.target.value)} /></Field></div></Modal>;
}

export function RequestsTab({ v }: { v: ProjectView }) {
  const { d, me } = useMe(); const [sp, setSp] = useSearchParams(); const [mk, setMk] = useState(false); const [reply, setReply] = useState('');
  const list = [...v.requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const sel = list.find((r) => r.id === sp.get('t')) ?? list[0];
  const isExecSide = v.side === 'executor'; const canResolve = isExecSide && ['executive', 'programManager', 'projectManager'].includes(me.orgRole);
  const wrap = (r: RequestThread) => r;
  void wrap;
  return (
    <div className="space-y-4">
      <SectionTitle title="الطلبات والملاحظات" hint="كل طلب مرتبط بمشروع ونشاط أو متطلب ومسؤول وموعد وحالة" action={!v.readOnly && <Button icon={<Plus size={16} />} onClick={() => setMk(true)}>طلب جديد</Button>} />
      {list.length === 0 ? <Card><Empty icon={<MessageSquare />} title="لا طلبات" /></Card> : (
        <div className="grid lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 space-y-2">{list.map((r) => { const [sl, st] = TH_STATE[r.state]; return (
            <button key={r.id} onClick={() => setSp({ t: r.id })} className={cx('w-full text-right rounded-2xl border p-3.5 bg-white transition-all', sel?.id === r.id ? 'border-blue-500 shadow-lift' : 'border-n-200 hover:border-blue-300')}>
              <div className="flex items-center gap-2 mb-1"><Chip tone={st} dot>{sl}</Chip><Chip>{KIND[r.kind]}</Chip></div><div className="font-medium text-sm">{r.title}</div><div className="text-xs text-ink-200 mt-1">من {orgName(d, r.fromOrgId)} • موعد {fmtDate(r.due)}</div></button>); })}</div>
          {sel && (
            <Card className="lg:col-span-3 p-5 flex flex-col gap-4">
              <div><div className="flex items-center gap-2 flex-wrap"><Chip tone={TH_STATE[sel.state][1]} dot>{TH_STATE[sel.state][0]}</Chip><Chip>{KIND[sel.kind]}</Chip></div><h3 className="font-bold text-lg mt-2">{sel.title}</h3>
                <div className="text-xs text-ink-200 mt-1">المسؤول: {userName(d, sel.owner)} • الموعد: {fmtDate(sel.due)}{sel.relatedActivityId && <> • النشاط: {d.activities.find((a) => a.id === sel.relatedActivityId)?.title}</>}</div></div>
              <ul className="space-y-3 max-h-72 overflow-y-auto scroll-thin">{sel.messages.map((m) => { const u = d.users.find((x) => x.id === m.by); return (
                <li key={m.id} className="flex gap-2.5"><Avatar name={u?.displayName ?? 'م'} size={30} color={d.orgs.find((o) => o.id === u?.orgId)?.color} /><div className="bg-n-100 rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-sm flex-1"><div className="text-xs text-ink-200 mb-0.5">{u?.displayName} • {fmtTime(m.at)}</div>{m.text}</div></li>); })}</ul>
              {sel.state !== 'closed' && sel.state !== 'rejected' && !v.readOnly && (
                <div className="space-y-2"><Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="اكتب ردًا…" className="!min-h-[64px]" />
                  <div className="flex flex-wrap gap-2"><Button size="sm" icon={<Send size={14} />} disabled={!reply.trim()} onClick={() => run(act((x) => W.replyRequest(x, me.id, sel.id, reply)), 'أُرسل الرد') && setReply('')}>إرسال الرد</Button>
                    {canResolve && sel.toOrgId === me.orgId && sel.kind === 'evidence' && sel.relatedActivityId && <Button size="sm" variant="soft" icon={<Paperclip size={14} />} onClick={() => run(act((x) => { W.addEvidence(x, me.id, sel.projectId, sel.relatedActivityId, 'photo', `صور توثيق — ${x.activities.find((a) => a.id === sel.relatedActivityId)!.title}`); W.replyRequest(x, me.id, sel.id, 'تم رفع صور التوثيق المطلوبة .'); }), 'أُرفق الدليل وأُرسل الرد — ارتفعت جاهزية التقرير')}>أرفق الدليل المطلوب الآن</Button>}
                    {canResolve && sel.toOrgId === me.orgId && (sel.kind === 'requirement' || sel.kind === 'amendment' || sel.kind === 'roster') && <Button size="sm" variant="soft" icon={<CheckCircle2 size={14} />} onClick={() => run(act((x) => W.resolveRequest(x, me.id, sel.id, 'accept', reply)), sel.kind === 'roster' ? 'تمت الموافقة — صار الكشف ظاهرًا للداعم' : 'قُبل الطلب وأُضيف كمتطلب — راجع الجاهزية') && setReply('')}>{sel.kind === 'roster' ? 'موافقة ومشاركة الكشف' : 'قبول وإضافة للمتطلبات'}</Button>}
                    {canResolve && sel.toOrgId === me.orgId && <><Button size="sm" variant="secondary" onClick={() => run(act((x) => W.resolveRequest(x, me.id, sel.id, 'revise', reply)))}>طلب تعديل</Button><Button size="sm" variant="ghost" onClick={() => run(act((x) => W.resolveRequest(x, me.id, sel.id, 'reject', reply || 'غير ممكن ضمن نطاق الاتفاق')))}>رفض بسبب</Button></>}
                    {sel.fromOrgId === me.orgId && (sel.state === 'answered' || sel.state === 'accepted') && <Button size="sm" variant="secondary" onClick={() => run(act((x) => W.resolveRequest(x, me.id, sel.id, 'close', reply)), 'أُغلق الطلب')}>إغلاق الطلب</Button>}</div></div>)}
              {(sel.state === 'closed' || sel.state === 'rejected') && sel.fromOrgId === me.orgId && <Button size="sm" variant="secondary" onClick={() => run(act((x) => W.resolveRequest(x, me.id, sel.id, 'reopen')))}>إعادة فتح</Button>}
            </Card>)}
        </div>)}
      {mk && <NewRequestModal v={v} onClose={() => setMk(false)} />}
    </div>
  );
}
