import type { DemoData, Activity, AccessPolicy, EvidenceKind, Hub, Participant } from '../domain/types';

export const SCENARIO_NOW = '2026-12-01T10:00:00';
export const DATA_VERSION = 4;
const ALL_KINDS: EvidenceKind[] = ['photo', 'attendance', 'survey', 'invoice', 'material'];
export const POLICY_FULL: AccessPolicy = { showFinance: true, evidenceKinds: ALL_KINDS, showUnapprovedActivities: true, showParticipants: false };
export const POLICY_LIMITED: AccessPolicy = { showFinance: false, evidenceKinds: ['photo', 'attendance', 'survey'], showUnapprovedActivities: false, showParticipants: false };

const act = (p: Partial<Activity> & Pick<Activity, 'id' | 'title' | 'date' | 'targetAttendees'>): Activity => ({
  projectId: 'p1', stageId: 's2', type: 'workshop', trainer: 'مدرب افتراضي', goal: '', plannedHours: 3,
  actualAttendees: null, hours: null, attendeeIds: [], evidenceIds: [], notes: '', status: 'planned', weight: 3,
  assigneeId: 'u3', docLagDays: null, source: 'manual', attendeeStart: 0, attendance: {}, location: 'قاعة التدريب — مقر الجمعية', ...p,
});
const range = (a: number, n: number) => Array.from({ length: n }, (_, i) => a + i);


export const PASS_HASH = '9e6bd7c0566f53aba13c90efc852856e411bea5de1c52fca5da7743721897154'; // كلمة المرور الأولية للحسابات الجاهزة
export const DEFAULT_PASSWORD = 'musnad2026';
const FIRST = ['سارة','نورة','ريما','هند','جود','لينا','أروى','دانيا','مها','رهف','شهد','غادة','وجدان','إيمان','أسيل','ملاك','تالا','رغد','عبير','ميار','فهد','سلطان','تركي','بندر','ماجد','راكان','نايف','وليد','عمر','يوسف','خالد','فيصل','زياد','أنس','مازن','رياض','حمد','سعود','طلال','باسل'];
const FAM = ['الشمري','القرني','الغامدي','البلوي','العنزي','الحازمي','المالكي','الزهراني','الدوسري','العتيبي','الحربي','السلمي','الجهني','المطيري','الرشيدي','الشهري','الغنام','البقمي','الفيفي','الصاعدي','اليامي','العمري','الخالدي','الناصر','الحمدان','الجريان','المنصور','الصالح','الهذلي','السبيعي'];
const CITY = ['الرياض','جدة','المدينة المنورة','الدمام','أبها','تبوك'];
export const CATEGORIES = ['باحث عن عمل', 'خريج جديد', 'طالب', 'موظف يرغب بالتطوير'];
export const defaultHub = (): Hub => ({
  welcome: 'أهلًا بك! هذا البرنامج التدريبي العملي صُمم ليؤهلك مهنيًا خطوة بعد خطوة. سجّل بياناتك، واختر الورش التي تناسبك، وتابع كل ما يخص البرنامج من هنا.',
  location: 'مقر الجمعية — قاعة التدريب', phone: '0500000000', email: 'info@sullam.example',
  bring: ['هويتك الشخصية', 'جهازك المحمول أو الحاسب المحمول', 'نسخة من سيرتك الذاتية إن وجدت'],
  faqs: [
    { q: 'هل البرنامج مجاني؟', a: 'نعم، المشاركة مجانية للمسجلين المقبولين.' },
    { q: 'هل أستطيع التسجيل في ورش لاحقًا؟', a: 'نعم، من تبويب «تسجيلي» تستطيع إضافة ورش أخرى في أي وقت قبل موعدها.' },
    { q: 'كيف يُسجَّل حضوري؟', a: 'يحضّر فريق البرنامج المشاركين بالاسم عند الدخول، وتجد سجل حضورك في «تسجيلي».' },
    { q: 'من يطّلع على بياناتي؟', a: 'فريق الجمعية فقط. وبموافقتك قد تُشارَك قائمة المشاركين مع الجهة الداعمة لأغراض المتابعة والتقارير.' },
  ],
});
export function makeParticipant(i: number, projectId = 'p1'): Participant {
  return { id: i, projectId, name: `${FIRST[i % 40]} ${FAM[(i * 7 + 3 + Math.floor(i / 120) * 5) % 30]}`, phone: `05${String(50000000 + i * 137).padStart(8, '0')}`, city: CITY[i % 6], category: CATEGORIES[i % 4], consent: i % 11 !== 0, activityIds: [], createdAt: '2026-09-20T10:00:00', source: 'link' };
}
const REG: Record<string, [number, number]> = { w1: [0, 30], w2: [20, 30], w3: [36, 25], w4: [55, 30], w5: [75, 30], w6: [95, 30] };
const range0 = (a: number, n: number) => Array.from({ length: n }, (_, i) => a + i);

export function buildSeed(): DemoData {
  const activities: Activity[] = [
    act({ id: 'w1', title: 'ورشة كتابة السيرة الذاتية', trainer: 'المدربة رند الخالدي (افتراضية)', goal: 'إعداد سيرة ذاتية مهنية مناسبة للتقديم', date: '2026-10-18', targetAttendees: 30, plannedHours: 3, actualAttendees: 28, hours: 3, attendeeStart: 0, attendeeIds: range(0, 28), evidenceIds: ['e1', 'e2'], status: 'approved', docLagDays: 1, approvedBy: 'u2', approvedAt: '2026-10-19T09:00:00', notes: 'تفاعل جيد، طُلب نموذج سيرة بالإنجليزية.' }),
    act({ id: 'w2', title: 'ورشة مهارات التواصل المهني', trainer: 'المدرب يزن العنزي (افتراضي)', goal: 'تعزيز التواصل الفعال في بيئة العمل', date: '2026-11-01', targetAttendees: 30, plannedHours: 3, actualAttendees: 24, hours: 3, attendeeStart: 20, attendeeIds: range(20, 24), evidenceIds: ['e3', 'e4'], status: 'approved', docLagDays: 2, approvedBy: 'u2', approvedAt: '2026-11-03T11:00:00', notes: 'تغيب ستة مسجلين لظرف امتحانات.' }),
    act({ id: 'w3', title: 'ورشة التعرّف على سوق العمل المحلي', trainer: 'المدربة لمى الجبري (افتراضية)', goal: 'فهم القطاعات والفرص الوظيفية المتاحة', date: '2026-11-15', targetAttendees: 25, plannedHours: 2.5, actualAttendees: 25, hours: 2.5, attendeeStart: 36, attendeeIds: range(36, 25), evidenceIds: ['e5'], status: 'approved', docLagDays: 5, approvedBy: 'u2', approvedAt: '2026-11-20T10:00:00', notes: 'لم تُرفع صور التوثيق بعد.' }),
    act({ id: 'w4', title: 'ورشة مهارة المقابلة الوظيفية', trainer: 'المدرب فهد الصاعدي (افتراضي)', goal: 'التدرب على المقابلة الشخصية وإدارة الأسئلة الصعبة', date: '2026-12-01', targetAttendees: 30, plannedHours: 3, attendeeStart: 55 }),
    act({ id: 'w5', title: 'ورشة العمل الحر وبناء الحضور المهني', trainer: 'المدربة جود المطيري (افتراضية)', goal: 'بناء ملف أعمال وحضور مهني رقمي', date: '2026-12-20', targetAttendees: 30, plannedHours: 3, attendeeStart: 75, assigneeId: 'u3' }),
    act({ id: 'w6', title: 'ورشة الاستعداد لسوق العمل (الختامية)', trainer: 'فريق مدربين (افتراضي)', goal: 'ربط المهارات بخطة التقديم الفعلية', date: '2027-01-24', targetAttendees: 30, plannedHours: 3, attendeeStart: 95, stageId: 's3' }),
    // مشروع الداعم الأول مع جمعية أخرى
    act({ id: 'x1', projectId: 'p3', stageId: 'q2', title: 'ورشة التصميم الأساسي للمحتوى الرقمي', date: '2026-11-10', targetAttendees: 20, plannedHours: 4, actualAttendees: 18, hours: 4, attendeeIds: range(300, 18), status: 'approved', docLagDays: 1, assigneeId: 'u8', trainer: 'مدرب افتراضي', approvedBy: 'u8', approvedAt: '2026-11-11T10:00:00' }),
    act({ id: 'x2', projectId: 'p3', stageId: 'q2', title: 'ورشة إنتاج الفيديو القصير', date: '2026-12-12', targetAttendees: 20, plannedHours: 4, assigneeId: 'u8', trainer: 'مدرب افتراضي' }),
  ];

  const participants = range0(0, 150).map((i) => makeParticipant(i));
  Object.entries(REG).forEach(([aid, [st, n]]) => range0(st, n).forEach((i) => participants[i].activityIds.push(aid)));
  activities.forEach((a) => {
    if (a.status !== 'approved') return;
    const reg = REG[a.id] ? range0(REG[a.id][0], REG[a.id][1]) : [];
    [...new Set([...reg, ...a.attendeeIds])].forEach((i) => (a.attendance[i] = a.attendeeIds.includes(i) ? 'present' : 'absent'));
  });
  return {
    version: DATA_VERSION, now: SCENARIO_NOW, currentUserId: '', participants,
    orgs: [
      { id: 'o-assoc1', name: 'جمعية سُلَّم المهارة', kind: 'association', description: 'جمعية افتراضية لتأهيل الشباب مهنيًا.', isFictional: true, color: '#6984ED' },
      { id: 'o-assoc2', name: 'جمعية دروب الإبداع', kind: 'association', description: 'جمعية افتراضية للمهارات الرقمية الإبداعية.', isFictional: true, color: '#895EF6' },
      { id: 'o-f1', name: 'مؤسسة مدى التمكين', kind: 'funder', description: 'جهة داعمة افتراضية لبرامج التمكين المهني.', isFictional: true, color: '#20CBDD' },
      { id: 'o-f2', name: 'صندوق آفاق الأثر', kind: 'funder', description: 'جهة داعمة افتراضية للمبادرات النوعية.', isFictional: true, color: '#FFB520' },
      { id: 'o-musnad', name: 'فريق مسند', kind: 'platform', description: 'إدارة المنصة والدعم التشغيلي.', isFictional: true, color: '#1D1D39' },
    ],
    users: [
      { id: 'u1', email: 'amal@sullam.example', passHash: PASS_HASH, displayName: 'أمل المرزوق', title: 'مديرة الجمعية', orgId: 'o-assoc1', orgRole: 'executive', assignedProjectIds: [], persona: 'مدير الجمعية' },
      { id: 'u2', email: 'nawaf@sullam.example', passHash: PASS_HASH, displayName: 'نواف الحربي', title: 'مدير المشروع', orgId: 'o-assoc1', orgRole: 'projectManager', assignedProjectIds: ['p1', 'p2'], persona: 'مدير المشروع' },
      { id: 'u3', email: 'lujain@sullam.example', passHash: PASS_HASH, displayName: 'لجين السبيعي', title: 'عضو الفريق التنفيذي', orgId: 'o-assoc1', orgRole: 'executor', assignedProjectIds: ['p1'], persona: 'المنفذ' },
      { id: 'u4', email: 'majed@mada.example', passHash: PASS_HASH, displayName: 'ماجد التميمي', title: 'مسؤول متابعة — مدى التمكين', orgId: 'o-f1', orgRole: 'funderObserver', assignedProjectIds: ['p1', 'p2'], persona: 'مسؤول متابعة الداعم' },
      { id: 'u5', email: 'dana@mada.example', passHash: PASS_HASH, displayName: 'دانة الفهد', title: 'المديرة التنفيذية — مدى التمكين', orgId: 'o-f1', orgRole: 'funderExecutive', assignedProjectIds: [], persona: 'مدير الداعم الأول' },
      { id: 'u7', email: 'haifa@afaq.example', passHash: PASS_HASH, displayName: 'هيفاء العمري', title: 'المديرة التنفيذية — آفاق الأثر', orgId: 'o-f2', orgRole: 'funderExecutive', assignedProjectIds: [], persona: 'مدير الداعم الثاني' },
      { id: 'u6', email: 'admin@musnad.example', passHash: PASS_HASH, displayName: 'مشرف مسند', title: 'إدارة مسند', orgId: 'o-musnad', orgRole: 'platformAdmin', assignedProjectIds: [], persona: 'إدارة مسند' },
      { id: 'u8', email: 'khaled@duroob.example', passHash: PASS_HASH, displayName: 'خالد الزهراني', title: 'مدير جمعية دروب الإبداع', orgId: 'o-assoc2', orgRole: 'executive', assignedProjectIds: ['p3'], persona: '' },
    ],
    projects: [
      {
        id: 'p1', name: 'برنامج خطوة مهنية', purpose: 'تأهيل شباب الباحثين عن عمل بمهارات التقديم والمقابلة والعمل الحر عبر برنامج ورش تدريبية متتابعة.',
        creatorOrgId: 'o-assoc1', ownerOrgId: 'o-assoc1', templateId: 'training', status: 'active', start: '2026-10-01', end: '2027-03-15', budget: 180000, demoData: true, registrationCode: 'khutwa-26', registrationOpen: true, hub: defaultHub(),
        targets: { workshops: 6, attendance: 175, beneficiaries: 100, hours: 17.5 },
        stages: [
          { id: 's1', name: 'التخطيط والتحضير', start: '2026-10-01', due: '2026-10-14' },
          { id: 's2', name: 'التنفيذ', start: '2026-10-15', due: '2026-12-31' },
          { id: 's3', name: 'القياس والتوثيق', start: '2027-01-01', due: '2027-02-20' },
          { id: 's4', name: 'الإغلاق والتقرير', start: '2027-02-21', due: '2027-03-15' },
        ],
        parties: [
          { orgId: 'o-assoc1', role: 'executor', status: 'active', policy: POLICY_FULL, representativeIds: ['u1', 'u2', 'u3'] },
          { orgId: 'o-f1', role: 'funder', status: 'active', policy: { ...POLICY_FULL }, representativeIds: ['u4', 'u5'] },
          { orgId: 'o-f2', role: 'funder', status: 'active', policy: { ...POLICY_LIMITED }, representativeIds: ['u7'] },
        ],
      },
      {
        id: 'p2', name: 'برنامج مسار الإتقان', purpose: 'برنامج تدريبي مقترح من الداعم لرفع كفاءة الخريجين في المهارات المهنية الأساسية.',
        creatorOrgId: 'o-f1', ownerOrgId: 'o-f1', templateId: 'training', status: 'invited', start: '2027-02-01', end: '2027-07-30', budget: 120000, demoData: true, registrationCode: 'itqan-27', registrationOpen: false, hub: defaultHub(),
        targets: { workshops: 8, attendance: 240, beneficiaries: 120, hours: 24 },
        stages: [
          { id: 'r1', name: 'التخطيط والتحضير', start: '2027-02-01', due: '2027-02-20' },
          { id: 'r2', name: 'التنفيذ', start: '2027-02-21', due: '2027-06-15' },
          { id: 'r3', name: 'الإغلاق والتقرير', start: '2027-06-16', due: '2027-07-30' },
        ],
        parties: [
          { orgId: 'o-f1', role: 'funder', status: 'active', policy: { ...POLICY_FULL }, representativeIds: ['u4', 'u5'] },
          { orgId: 'o-assoc1', role: 'executor', status: 'invited', policy: POLICY_FULL, representativeIds: ['u1', 'u2'], invitedBy: 'u5' },
        ],
      },
      {
        id: 'p3', name: 'ورش الإبداع الرقمي', purpose: 'تدريب الشباب على إنتاج المحتوى الرقمي القصير.',
        creatorOrgId: 'o-assoc2', ownerOrgId: 'o-assoc2', templateId: 'training', status: 'active', start: '2026-10-15', end: '2027-02-28', budget: 90000, demoData: true, registrationCode: 'ibdaa-26', registrationOpen: true, hub: defaultHub(),
        targets: { workshops: 4, attendance: 80, beneficiaries: 40, hours: 16 },
        stages: [
          { id: 'q1', name: 'التخطيط', start: '2026-10-15', due: '2026-10-31' },
          { id: 'q2', name: 'التنفيذ', start: '2026-11-01', due: '2027-01-31' },
          { id: 'q3', name: 'التقرير', start: '2027-02-01', due: '2027-02-28' },
        ],
        parties: [
          { orgId: 'o-assoc2', role: 'executor', status: 'active', policy: POLICY_FULL, representativeIds: ['u8'] },
          { orgId: 'o-f1', role: 'funder', status: 'active', policy: { ...POLICY_FULL }, representativeIds: ['u5'] },
        ],
      },
    ],
    activities,
    tasks: [
      { id: 't1', projectId: 'p1', stageId: 's1', title: 'إعداد المنهج التدريبي', assigneeId: 'u2', due: '2026-10-08', status: 'done' },
      { id: 't2', projectId: 'p1', stageId: 's1', title: 'تأكيد المدربين والقاعات', assigneeId: 'u2', due: '2026-10-12', status: 'done' },
      { id: 't3', projectId: 'p1', stageId: 's1', title: 'اعتماد المتطلبات مع الداعمين', assigneeId: 'u1', due: '2026-10-14', status: 'done' },
      { id: 't4', projectId: 'p1', stageId: 's2', activityId: 'w4', title: 'التحقق من حضور ورشة المقابلة', assigneeId: 'u3', due: '2026-12-02', status: 'todo' },
      { id: 't5', projectId: 'p1', stageId: 's2', activityId: 'w4', title: 'رفع توثيق ورشة المقابلة', assigneeId: 'u3', due: '2026-12-03', status: 'todo' },
      { id: 't6', projectId: 'p1', stageId: 's2', activityId: 'w5', title: 'تجهيز مواد ورشة العمل الحر', assigneeId: 'u3', due: '2026-11-28', status: 'doing' },
      { id: 't7', projectId: 'p1', stageId: 's2', title: 'تجميع نتائج استبانة الرضا', assigneeId: 'u2', due: '2026-12-04', status: 'todo' },
      { id: 't8', projectId: 'p1', stageId: 's3', title: 'تطبيق الاستبانة البعدية', assigneeId: 'u2', due: '2027-01-30', status: 'todo' },
      { id: 't9', projectId: 'p1', stageId: 's4', title: 'إعداد التقرير الختامي', assigneeId: 'u2', due: '2027-03-05', status: 'todo' },
    ],
    evidence: [
      { id: 'e1', projectId: 'p1', activityId: 'w1', kind: 'photo', title: 'صورة قاعة الورشة الأولى', audience: 'shared', createdAt: '2026-10-19T08:00:00', by: 'u3' },
      { id: 'e2', projectId: 'p1', activityId: 'w1', kind: 'attendance', title: 'قائمة حضور الورشة الأولى', audience: 'shared', createdAt: '2026-10-19T08:10:00', by: 'u3' },
      { id: 'e3', projectId: 'p1', activityId: 'w2', kind: 'photo', title: 'صور نشاط التواصل المهني', audience: 'shared', createdAt: '2026-11-02T08:00:00', by: 'u3' },
      { id: 'e4', projectId: 'p1', activityId: 'w2', kind: 'attendance', title: 'قائمة حضور الورشة الثانية', audience: 'shared', createdAt: '2026-11-02T08:10:00', by: 'u3' },
      { id: 'e5', projectId: 'p1', activityId: 'w3', kind: 'attendance', title: 'قائمة حضور ورشة سوق العمل', audience: 'shared', createdAt: '2026-11-16T09:00:00', by: 'u3' },
      { id: 'e6', projectId: 'p1', activityId: 'w1', kind: 'invoice', title: 'فاتورة تجريبية — قاعة التدريب (تمثيلية)', audience: 'shared', createdAt: '2026-10-20T09:00:00', by: 'u2' },
      { id: 'e7', projectId: 'p1', activityId: 'w2', kind: 'invoice', title: 'فاتورة تجريبية — أتعاب المدرب (تمثيلية)', audience: 'shared', createdAt: '2026-11-04T09:00:00', by: 'u2' },
      { id: 'e8', projectId: 'p1', kind: 'material', title: 'الحقيبة التدريبية — نسخة تجريبية', audience: 'internal', createdAt: '2026-10-05T09:00:00', by: 'u2' },
    ],
    expenses: [
      { id: 'x-1', projectId: 'p1', title: 'أتعاب مدرب — الورشة الأولى', category: 'تدريب', amount: 6000, date: '2026-10-20' },
      { id: 'x-2', projectId: 'p1', title: 'قاعة وتجهيزات — الورشة الأولى', category: 'تشغيل', amount: 4500, date: '2026-10-20', invoiceEvidenceId: 'e6' },
      { id: 'x-3', projectId: 'p1', title: 'مطبوعات وحقائب تدريبية', category: 'مواد', amount: 2300, date: '2026-10-22' },
      { id: 'x-4', projectId: 'p1', title: 'أتعاب مدرب — الورشة الثانية', category: 'تدريب', amount: 6000, date: '2026-11-04', invoiceEvidenceId: 'e7' },
      { id: 'x-5', projectId: 'p1', title: 'ضيافة وتشغيل — الورشة الثانية', category: 'تشغيل', amount: 3100, date: '2026-11-04' },
      { id: 'x-6', projectId: 'p1', title: 'أتعاب مدرب — الورشة الثالثة', category: 'تدريب', amount: 5000, date: '2026-11-17' },
    ],
    surveys: [{ id: 'sv1', projectId: 'p1', kind: 'pre', n: 27, score: 58, date: '2026-10-17' }],
    requirements: [
      { id: 'rq1', projectId: 'p1', title: 'اعتماد توثيق كل ورشة من مدير المشروع', source: 'بند 4 — اتفاقية المشروع (تجريبية)', scope: 'shared', mandatory: true, state: 'agreed', version: 1, check: 'all_documented', history: [{ version: 1, title: 'اعتماد توثيق كل ورشة من مدير المشروع', state: 'agreed', at: '2026-10-13T10:00:00', by: 'u1', note: 'اتفاق أولي' }] },
      { id: 'rq5', projectId: 'p1', title: 'إرفاق قائمة حضور لكل ورشة', source: 'بند 4.2 — اتفاقية المشروع (تجريبية)', scope: 'shared', mandatory: true, state: 'agreed', version: 1, check: 'attendance_lists', history: [{ version: 1, title: 'إرفاق قائمة حضور لكل ورشة', state: 'agreed', at: '2026-10-13T10:00:00', by: 'u1', note: 'اتفاق أولي' }] },
      { id: 'rq2', projectId: 'p1', title: 'ملخص المصروفات في كل تقرير مرحلي', source: 'بند 6 — متطلبات مؤسسة مدى التمكين', scope: 'funder_specific', partyOrgId: 'o-f1', mandatory: true, state: 'agreed', version: 1, check: 'expense_summary', history: [{ version: 1, title: 'ملخص المصروفات في كل تقرير مرحلي', state: 'agreed', at: '2026-10-13T10:30:00', by: 'u5', note: 'اتفاق أولي' }] },
      { id: 'rq3', projectId: 'p1', title: 'نتائج استبانة رضا المشاركين لكل فترة', source: 'بند 7 — متطلبات مؤسسة مدى التمكين', scope: 'funder_specific', partyOrgId: 'o-f1', mandatory: true, state: 'agreed', version: 1, check: 'satisfaction_survey', history: [{ version: 1, title: 'نتائج استبانة رضا المشاركين لكل فترة', state: 'agreed', at: '2026-10-13T10:30:00', by: 'u5', note: 'اتفاق أولي' }] },
      { id: 'rq4', projectId: 'p1', title: 'صور توثيق لكل ورشة منفذة', source: 'بند 3 — متطلبات صندوق آفاق الأثر', scope: 'funder_specific', partyOrgId: 'o-f2', mandatory: true, state: 'agreed', version: 1, check: 'photo_evidence', history: [{ version: 1, title: 'صور توثيق لكل ورشة منفذة', state: 'agreed', at: '2026-10-13T11:00:00', by: 'u7', note: 'اتفاق أولي' }] },
      { id: 'rq6', projectId: 'p2', title: 'استبانة قبلية وبعدية لكل دفعة', source: 'مقترح الداعم عند إنشاء المشروع', scope: 'shared', mandatory: true, state: 'proposed', version: 1, check: 'learning_survey', history: [{ version: 1, title: 'استبانة قبلية وبعدية لكل دفعة', state: 'proposed', at: '2026-11-25T09:00:00', by: 'u5', note: 'مقترح الداعم' }] },
      { id: 'rq7', projectId: 'p2', title: 'ملخص مصروفات شهري', source: 'مقترح الداعم عند إنشاء المشروع', scope: 'funder_specific', partyOrgId: 'o-f1', mandatory: true, state: 'proposed', version: 1, check: 'expense_summary', history: [{ version: 1, title: 'ملخص مصروفات شهري', state: 'proposed', at: '2026-11-25T09:00:00', by: 'u5', note: 'مقترح الداعم' }] },
    ],
    requests: [
      { id: 'th1', projectId: 'p1', kind: 'evidence', fromOrgId: 'o-f2', toOrgId: 'o-assoc1', title: 'طلب صور توثيق ورشة التعرّف على سوق العمل', state: 'open', relatedActivityId: 'w3', owner: 'u2', due: '2026-12-04', createdAt: '2026-11-29T09:00:00', messages: [{ id: 'm1', by: 'u7', at: '2026-11-29T09:00:00', text: 'لم نجد صور توثيق للورشة الثالثة ضمن المرفقات. نرجو رفعها لاستكمال متطلب الصور.' }] },
      { id: 'th2', projectId: 'p1', kind: 'requirement', fromOrgId: 'o-f1', toOrgId: 'o-assoc1', title: 'اقتراح: استبانة تعلّم بعدية قبل التقرير المرحلي', state: 'open', proposedCheck: 'learning_survey', owner: 'u2', due: '2026-12-05', createdAt: '2026-11-30T14:00:00', messages: [{ id: 'm2', by: 'u5', at: '2026-11-30T14:00:00', text: 'نقترح إضافة متطلب: استبانة تعلّم بعدية لقياس تطور المشاركين قبل تسليم كل تقرير مرحلي.' }] },
    ],
    reports: [
      { id: 'r1', projectId: 'p1', funderOrgId: 'o-f1', title: 'التقرير المرحلي الأول — مدى التمكين', periodStart: '2026-10-01', periodEnd: '2026-12-15', dueAt: '2026-12-08', reviewPolicy: 'manual_review_required' },
      { id: 'r2', projectId: 'p1', funderOrgId: 'o-f2', title: 'التقرير المرحلي الأول — آفاق الأثر', periodStart: '2026-10-01', periodEnd: '2026-12-15', dueAt: '2026-12-05', reviewPolicy: 'manual_review_required' },
      { id: 'r3', projectId: 'p1', funderOrgId: 'o-f1', title: 'التقرير المرحلي الثاني — مدى التمكين', periodStart: '2026-12-16', periodEnd: '2027-03-15', dueAt: '2027-03-25', reviewPolicy: 'manual_review_required' },
    ],
    audit: [
      { id: 'a1', projectId: 'p1', actor: 'u1', action: 'أنشأت المشروع ودعت الداعمين', entity: 'برنامج خطوة مهنية', at: '2026-10-01T09:00:00', visibility: 'shared' },
      { id: 'a2', projectId: 'p1', actor: 'u5', action: 'اعتمدت متطلبات مؤسسة مدى التمكين', entity: 'المتطلبات', at: '2026-10-13T10:30:00', visibility: 'shared' },
      { id: 'a3', projectId: 'p1', actor: 'u2', action: 'اعتمد توثيق «ورشة كتابة السيرة الذاتية»', entity: 'w1', at: '2026-10-19T09:00:00', visibility: 'shared' },
      { id: 'a4', projectId: 'p1', actor: 'u2', action: 'سجّل مصروفات الورشة الأولى', entity: 'المصروفات', at: '2026-10-20T10:00:00', visibility: 'finance' },
      { id: 'a5', projectId: 'p1', actor: 'u2', action: 'اعتمد توثيق «ورشة مهارات التواصل المهني»', entity: 'w2', at: '2026-11-03T11:00:00', visibility: 'shared' },
      { id: 'a6', projectId: 'p1', actor: 'u2', action: 'اعتمد توثيق «ورشة التعرّف على سوق العمل المحلي»', entity: 'w3', at: '2026-11-20T10:00:00', visibility: 'shared' },
      { id: 'a7', projectId: 'p1', actor: 'u7', action: 'أرسلت طلب دليل: صور توثيق الورشة الثالثة', entity: 'th1', at: '2026-11-29T09:00:00', visibility: 'shared' },
      { id: 'a8', projectId: 'p1', actor: 'u5', action: 'اقترحت متطلبًا: استبانة تعلّم بعدية', entity: 'th2', at: '2026-11-30T14:00:00', visibility: 'shared' },
    ],
    emails: [
      { id: 'em1', from: 'u2', to: ['u5'], subject: 'تهيئة مساحة مشروع «خطوة مهنية»', body: 'السلام عليكم،\nتم تجهيز مساحة المشروع المشتركة وتثبيت المتطلبات. نرحب بملاحظاتكم.\n\n(رسالة تجريبية داخل بيئة المحاكاة)', attachments: [], at: '2026-10-13T12:00:00', status: 'read', readBy: ['u5'], log: [{ status: 'أُرسلت (محاكاة)', at: '2026-10-13T12:00:00' }, { status: 'سُلمت (محاكاة)', at: '2026-10-13T12:00:01' }, { status: 'قُرئت', at: '2026-10-13T15:00:00' }] },
    ],
    integrations: [],
    integrationLogs: [{ id: 'il0', at: '2026-12-01T09:00:00', level: 'info', text: 'تهيئة بيئة محاكاة التكاملات — لا اتصال خارجي', by: 'u6' }],
  };
}
