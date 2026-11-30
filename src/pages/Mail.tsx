import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PenSquare, Inbox, SendHorizonal, ListTree, Paperclip, Mail as MailI } from 'lucide-react';
import { Button, Card, Chip, Empty, Field, Input, Modal, Select, Textarea, SimChip, SectionTitle, fmtTime, fmtN, cx, Avatar } from '../components/ui';
import { useMe, run } from '../app/hooks';
import { act, actAndDeliver } from '../repositories/store';
import * as W from '../workflows/workflows';
import type { Email } from '../domain/types';
import { userName } from '../calculations/calc';
import { getProjectViewForActor } from '../permissions/view';

type Folder = 'in' | 'out' | 'log';
export default function Mail() {
  const { d, me } = useMe(); const [folder, setFolder] = useState<Folder>('in'); const [selId, setSel] = useState<string>(''); const [compose, setCompose] = useState(false); const [preview, setPreview] = useState<Email['attachments'][number] | null>(null);
  const list = d.emails.filter((e) => (folder === 'in' ? e.to.includes(me.id) : e.from === me.id));
  const sel = d.emails.find((e) => e.id === selId && (e.to.includes(me.id) || e.from === me.id)) ?? (folder !== 'log' ? list[0] : undefined);
  useEffect(() => { if (sel && sel.to.includes(me.id) && !sel.readBy.includes(me.id)) act((x) => W.readEmail(x, me.id, sel.id)); }, [sel?.id, me.id]);
  const unread = (e: Email) => e.to.includes(me.id) && !e.readBy.includes(me.id);
  const logRows = d.emails.filter((e) => e.from === me.id || e.to.includes(me.id)).flatMap((e) => e.log.map((l) => ({ ...l, e })) ).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <div className="space-y-4 anim-up">
      <SectionTitle title="البريد التجريبي" hint="صندوق محاكى داخل المنصة — لا يرسل إلى أي بريد حقيقي" action={<Button icon={<PenSquare size={16} />} onClick={() => setCompose(true)}>رسالة جديدة</Button>} />
      <div className="rounded-xl bg-violet-100/40 text-sm px-4 py-2.5 flex items-center gap-2"><SimChip /> الرسائل تنتقل بين الحسابات التمثيلية فقط. بدّل الحساب (مثلًا إلى مدير الداعم) لترى الرسالة وصلت.</div>
      <div className="grid md:grid-cols-[220px_1fr] gap-4">
        <div className="flex md:flex-col gap-2">{([['in', 'الوارد', Inbox], ['out', 'الصادر', SendHorizonal], ['log', 'سجل الحالات', ListTree]] as const).map(([k, l, I]) => (
          <button key={k} onClick={() => setFolder(k)} className={cx('flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium', folder === k ? 'bg-white shadow-card text-blue-700' : 'text-ink-500 hover:bg-white/70')}><I size={17} />{l}{k === 'in' && d.emails.filter(unread).length > 0 && <span className="mr-auto h-5 min-w-5 px-1 grid place-items-center rounded-full bg-red-500 text-white text-[11px]">{d.emails.filter(unread).length}</span>}</button>))}</div>
        {folder === 'log' ? (
          <Card className="overflow-x-auto"><table className="w-full text-sm min-w-[520px]"><thead className="bg-n-50 text-xs text-ink-200"><tr><th className="text-right px-4 py-2.5 font-medium">الحالة</th><th className="text-right px-4 py-2.5 font-medium">الرسالة</th><th className="text-right px-4 py-2.5 font-medium">الوقت</th></tr></thead><tbody className="divide-y divide-n-200">{logRows.length ? logRows.map((r, i) => <tr key={i}><td className="px-4 py-2.5">{r.status}</td><td className="px-4 py-2.5 text-ink-500">{r.e.subject}</td><td className="px-4 py-2.5 num text-ink-200">{fmtTime(r.at)}</td></tr>) : <tr><td colSpan={3}><Empty title="لا سجل" /></td></tr>}</tbody></table></Card>
        ) : (
          <div className="grid lg:grid-cols-5 gap-4">
            <Card className="lg:col-span-2 divide-y divide-n-200 self-start">{list.length === 0 ? <Empty icon={<MailI />} title={folder === 'in' ? 'الوارد فارغ' : 'لا رسائل صادرة'} /> : list.map((e) => (
              <button key={e.id} onClick={() => setSel(e.id)} className={cx('w-full text-right p-3.5 flex gap-3 transition-colors', sel?.id === e.id ? 'bg-blue-100/30' : 'hover:bg-n-50')}><Avatar name={userName(d, e.from)} size={34} color={d.orgs.find((o) => o.id === d.users.find((u) => u.id === e.from)?.orgId)?.color} />
                <div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><span className={cx('text-sm truncate', unread(e) ? 'font-bold' : 'font-medium')}>{e.system ? 'نظام مسند (آلي)' : userName(d, e.from)}</span><span className="text-[11px] text-ink-200 whitespace-nowrap">{fmtTime(e.at)}</span></div><div className={cx('text-sm truncate', unread(e) && 'font-bold')}>{e.subject}</div><div className="flex gap-1.5 mt-1">{e.attachments.length > 0 && <Paperclip size={13} className="text-ink-200" />}{folder === 'out' && <Chip tone={e.status === 'read' ? 'green' : e.status === 'delivered' ? 'blue' : 'neutral'}>{{ sent: 'أُرسلت', delivered: 'سُلمت', read: 'قُرئت' }[e.status]}</Chip>}</div></div></button>))}</Card>
            <Card className="lg:col-span-3 p-5 min-h-60">{!sel ? <Empty title="اختر رسالة" /> : (
              <div className="space-y-4"><div><h3 className="font-bold text-lg">{sel.subject}</h3><div className="text-xs text-ink-200 mt-1">من {sel.system ? 'نظام مسند (آلي)' : userName(d, sel.from)} إلى {sel.to.map((t) => userName(d, t)).join('، ')} • {fmtTime(sel.at)}</div><div className="mt-2 flex gap-1.5"><SimChip>رسالة محاكاة</SimChip><Chip tone={sel.status === 'read' ? 'green' : 'blue'} dot>{{ sent: 'أُرسلت', delivered: 'سُلمت', read: 'قُرئت' }[sel.status]}</Chip></div></div>
                <p className="text-sm leading-8 whitespace-pre-line text-ink-500">{sel.body}</p>
                {sel.attachments.map((a) => { const can = a.kind === 'report' && !!getProjectViewForActor(d, me.id, a.snapshot.projectId); return (
                  <div key={a.reportId} className="rounded-xl border border-n-200 p-3.5 flex items-center gap-3"><Paperclip size={18} className="text-blue-700" /><div className="flex-1 min-w-0"><div className="text-sm font-medium truncate">{a.title}</div><div className="text-xs text-ink-200">تقرير معتمد — نسخة مجمدة بتاريخ {fmtTime(a.snapshot.generatedAt)}</div></div><Button size="sm" variant="soft" onClick={() => setPreview(a)}>معاينة</Button>{can && <Link to={`/app/reports/${a.reportId}`}><Button size="sm" variant="secondary">فتح</Button></Link>}</div>); })}
                <div><div className="text-xs font-bold text-ink-200 mb-2">سجل الحالات</div><ol className="text-xs space-y-1 text-ink-500">{sel.log.map((l, i) => <li key={i} className="flex gap-2"><span className="num text-ink-200">{fmtTime(l.at)}</span>{l.status}</li>)}</ol></div></div>)}</Card>
          </div>)}
      </div>
      {compose && <Compose onClose={() => setCompose(false)} />}
      <Modal open={!!preview} onClose={() => setPreview(null)} wide title={preview?.title ?? ''}>{preview && <div className="space-y-4 text-sm"><p className="leading-8">{preview.snapshot.summary}</p><div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{preview.snapshot.metrics.filter((m) => m.key !== 'exec' && !m.pending).map((m) => <div key={m.key} className="bg-n-50 rounded-xl p-3"><div className="text-xs text-ink-200">{m.label}</div><div className="text-xl font-bold num">{fmtN(m.value)} <span className="text-xs font-normal text-ink-200">{m.unit}</span></div></div>)}</div><div className="text-xs text-ink-200">{preview.snapshot.scope}</div></div>}</Modal>
    </div>
  );
}
function Compose({ onClose }: { onClose: () => void }) {
  const { d, me } = useMe(); const people = d.users.filter((u) => u.persona && u.id !== me.id);
  const reps = d.reports.filter((r) => r.approval && getProjectViewForActor(d, me.id, r.projectId));
  const [to, setTo] = useState(people[0]?.id ?? ''); const [subject, setSubject] = useState(''); const [body, setBody] = useState(''); const [rep, setRep] = useState('');
  return <Modal open onClose={onClose} title="رسالة جديدة (محاكاة)" footer={<><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button disabled={!subject.trim()} onClick={() => run(actAndDeliver((x) => W.sendEmail(x, me.id, { to: [to], subject, body, reportId: rep || undefined })), 'أُرسلت داخل البريد المحاكى') && onClose()}>إرسال</Button></>}>
    <div className="space-y-3"><Field label="إلى"><Select value={to} onChange={(e) => setTo(e.target.value)}>{people.map((u) => <option key={u.id} value={u.id}>{u.displayName} — {u.persona}</option>)}</Select></Field><Field label="الموضوع"><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></Field><Field label="الرسالة"><Textarea value={body} onChange={(e) => setBody(e.target.value)} /></Field>
      <Field label="إرفاق تقرير معتمد" hint={reps.length ? undefined : 'لا تقارير معتمدة بعد — اعتمد تقريرًا من صفحة التقارير.'}><Select value={rep} onChange={(e) => setRep(e.target.value)} disabled={!reps.length}><option value="">— بلا مرفق —</option>{reps.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</Select></Field></div></Modal>;
}
