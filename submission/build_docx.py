from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import docx.opc.constants as C

BASE='https://col7j.github.io/msnad/'
LINKS=[('رابط قسم العرض (عرض المبادرة التفاعلي)',BASE+'#/brief-7k2m9x','عرض سينمائي من 9 مشاهد (4:30 دقيقة): استخدم الأسهم أو زر «تشغيل السيناريو»، وفي المشهد الخامس تجربة تفاعلية حية.'),
 ('رابط النموذج الأولي (المنصة)',BASE,'شاشة الدخول: اضغط أي حساب في «الدخول السريع بحسابات جاهزة».'),
 ('رابط التسجيل العام للمشاركين',BASE+'#/join/khutwa-26','صفحة تسجيل المشاركين ومركز المعلومات (لا تحتاج حسابًا).')]
ACC=[('مدير المشروع (جمعية)','nawaf@sullam.example'),('المنفذ (جمعية)','lujain@sullam.example'),('مدير الجمعية','amal@sullam.example'),('مدير الداعم الأول','dana@mada.example'),('مدير الداعم الثاني','haifa@afaq.example')]
d=Document()
sec=d.sections[0]; sec.page_width=Cm(21); sec.page_height=Cm(29.7)
for m in ('left_margin','right_margin'): setattr(sec,m,Cm(2.2))
sec.top_margin=Cm(2); sec.bottom_margin=Cm(2)
st=d.styles['Normal']; st.font.name='Arial'; st.font.size=Pt(12)
st.element.rPr.rFonts.set(qn('w:cs'),'Arial'); st.element.rPr.rFonts.set(qn('w:ascii'),'Arial'); st.element.rPr.rFonts.set(qn('w:hAnsi'),'Arial')
def rtl(p,align='right'):
    pPr=p._p.get_or_add_pPr(); b=OxmlElement('w:bidi'); pPr.append(b)
    p.alignment=WD_ALIGN_PARAGRAPH.RIGHT if align=='right' else (WD_ALIGN_PARAGRAPH.CENTER if align=='center' else WD_ALIGN_PARAGRAPH.LEFT)
def run(p,t,size=12,bold=False,color=None):
    r=p.add_run(t); r.font.size=Pt(size); r.bold=bold
    rPr=r._r.get_or_add_rPr(); x=OxmlElement('w:rtl'); rPr.append(x)
    if bold: rPr.append(OxmlElement('w:bCs'))
    szcs=OxmlElement('w:szCs'); szcs.set(qn('w:val'),str(int(size*2))); rPr.append(szcs)
    if color: r.font.color.rgb=RGBColor.from_string(color)
    return r
def para(t='',size=12,bold=False,color=None,align='right',before=0,after=6):
    p=d.add_paragraph(); rtl(p,align); p.paragraph_format.space_before=Pt(before); p.paragraph_format.space_after=Pt(after)
    if t: run(p,t,size,bold,color)
    return p
def link(p,url):
    rid=p.part.relate_to(url,C.RELATIONSHIP_TYPE.HYPERLINK,is_external=True)
    h=OxmlElement('w:hyperlink'); h.set(qn('r:id'),rid)
    r=OxmlElement('w:r'); rPr=OxmlElement('w:rPr')
    c=OxmlElement('w:color'); c.set(qn('w:val'),'4461D7'); u=OxmlElement('w:u'); u.set(qn('w:val'),'single'); sz=OxmlElement('w:sz'); sz.set(qn('w:val'),'24')
    for x in (c,u,sz): rPr.append(x)
    r.append(rPr); t=OxmlElement('w:t'); t.text=url; r.append(t); h.append(r); p._p.append(h)
# logo
p=d.add_paragraph(); rtl(p,'center'); p.add_run().add_picture('submission/shots/musnad-logo.png',width=Cm(7))
para('من التخطيط إلى الأثر',13,False,'737492','center',0,14)
para('روابط عرض المبادرة والنموذج الأولي',24,True,'1D1D39','center',4,4)
para('هكثون ملتقى تكامل 2026 (TECH-5) — ملف داعم لعرض المبادرة على لجنة التحكيم',11,False,'737492','center',0,16)
for title,url,note in LINKS:
    para(title,15,True,'313E9C',before=10,after=2)
    p=para(after=2); p.alignment=WD_ALIGN_PARAGRAPH.LEFT; link(p,url)
    para(note,11,False,'494E6B',after=8)
para('حسابات الدخول (كلمة المرور لجميع الحسابات: musnad2026)',15,True,'313E9C',before=12,after=6)
t=d.add_table(rows=1,cols=2); t.style='Light Grid Accent 1'; t.autofit=True
tblPr=t._tbl.tblPr; bidi=OxmlElement('w:bidiVisual'); tblPr.append(bidi)
for i,h in enumerate(('الدور','البريد الإلكتروني')):
    c=t.rows[0].cells[i]; c.text=''; pp=c.paragraphs[0]; rtl(pp); run(pp,h,11,True)
for r,e in ACC:
    cells=t.add_row().cells
    cells[0].text=''; pp=cells[0].paragraphs[0]; rtl(pp); run(pp,r,11)
    cells[1].text=''; pp=cells[1].paragraphs[0]; rtl(pp,'left'); run(pp,e,11)
para('مسار تجربة مقترح (3 دقائق)',15,True,'313E9C',before=14,after=4)
for i,s in enumerate(['ادخل بحساب «المنفذ» ← مشروع «خطوة مهنية» ← الأنشطة ← تحضير وتوثيق: حضّر المشاركين بالأسماء (الكل حاضر) وأرسل للاعتماد.',
 'بدّل إلى «مدير المشروع» من قائمة الحساب أعلى الصفحة، واعتمد الورشة: ترتفع المؤشرات فورًا في «نبض المشروع».',
 'بدّل إلى «مدير الداعم الأول» لترى اللوحة نفسها محدّثة، ثم إلى «الداعم الثاني» لترى حجب الماليات عنه.',
 'من تبويب «المشاركون» انسخ رابط التسجيل العام وافتحه لتسجّل مشاركًا جديدًا، ثم عد لترى اسمه في الكشف.',
 'من «التقارير» افتح التقرير الأول: ستظهر النواقص، أكملها ثم اعتمد التقرير وأرسله للداعم.'],1):
    para(f'{i}. {s}',11.5,False,'1D1D39',after=4)
para('ملاحظات مهمة',15,True,'313E9C',before=12,after=4)
for s in ['النموذج الأولي يعمل داخل المتصفح بلا خادم؛ تُحفظ البيانات على جهاز المستخدم، ولا تُزامن بين الأجهزة.',
 'جميع الجهات والأسماء والأرقام في النموذج مصطنعة لأغراض العرض، ولا توجد بيانات حقيقية.',
 'البريد داخلي للمنصة، والتكامل مع الأنظمة (API/MCP) في وضع الاختبار؛ التكامل الإنتاجي ضمن خطة التجريب.',
 'إن ظهرت بيانات قديمة، استخدم «إعادة ضبط بيانات الجهاز» من قائمة الحساب.']:
    para('• '+s,11,False,'494E6B',after=3)
d.save('اغلاقات المشروع/روابط عرض المبادرة — مسند.docx'); print('ok')
