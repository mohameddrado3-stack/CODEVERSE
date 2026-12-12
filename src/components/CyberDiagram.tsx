import type { CyberDiagramKind } from '../data/cyber-academy-curriculum'

type Props = { kind: CyberDiagramKind }

function Node({ x, y = 74, width = 132, label, detail, index = 0 }: {
  x: number; y?: number; width?: number; label: string; detail: string; index?: number
}) {
  return <g className="cyber-diagram-node" transform={'translate(' + x + ' ' + y + ')'}>
    <rect width={width} height="76" rx="13" />
    <circle cx="17" cy="17" r="10" className="cyber-diagram-dot" />
    <text x="17" y="21" textAnchor="middle" className="cyber-diagram-index">{index + 1}</text>
    <text x={width / 2} y="39" textAnchor="middle" className="cyber-diagram-label">{label}</text>
    <text x={width / 2} y="57" textAnchor="middle" className="cyber-diagram-detail">{detail}</text>
  </g>
}

function Link({ x1, x2, y = 112 }: { x1: number; x2: number; y?: number }) {
  return <g className="cyber-diagram-link"><path d={'M' + x1 + ' ' + y + ' H' + x2} /><path d={'M' + (x2 - 7) + ' ' + (y - 5) + ' L' + x2 + ' ' + y + ' L' + (x2 - 7) + ' ' + (y + 5)} /></g>
}

export default function CyberDiagram({ kind }: Props) {
  const title = {
    cia: 'الأهداف الثلاثة للحماية',
    risk: 'كيف تتكون المخاطر؟',
    network: 'رحلة طلب الويب',
    identity: 'المصادقة ثم التفويض',
    web: 'حدود الثقة في تطبيق الويب',
    session: 'دورة حياة الجلسة',
    logs: 'ربط الأحداث في خط زمني',
    incident: 'مراحل التعامل مع الحادث',
    evidence: 'التحقق من سلامة نسخة الدليل',
    'secure-build': 'بوابة بناء وإصدار آمن'
  }[kind]

  return <figure className="cyber-diagram" aria-label={title}>
    <figcaption><span>VISUAL MAP</span><strong>{title}</strong></figcaption>
    <svg viewBox="0 0 720 220" role="img" aria-label={title}>
      {kind === 'cia' && <>
        <Node x={42} y={67} width={190} label="CONFIDENTIALITY" detail="من يقرأ البيانات؟" index={0} />
        <Node x={265} y={67} width={190} label="INTEGRITY" detail="هل البيانات صحيحة؟" index={1} />
        <Node x={488} y={67} width={190} label="AVAILABILITY" detail="هل الخدمة متاحة؟" index={2} />
        <path className="cyber-diagram-orbit" d="M130 157 Q360 208 590 157" />
      </>}
      {kind === 'risk' && <>
        <Node x={12} width={118} label="ASSET" detail="أصل ذو قيمة" index={0} />
        <Node x={154} width={118} label="THREAT" detail="حدث محتمل" index={1} />
        <Node x={296} width={118} label="WEAKNESS" detail="نقطة ضعف" index={2} />
        <Node x={438} width={118} label="IMPACT" detail="أثر محتمل" index={3} />
        <Node x={580} width={128} label="RISK" detail="احتمال + أثر" index={4} />
        <Link x1={130} x2={154} /><Link x1={272} x2={296} /><Link x1={414} x2={438} /><Link x1={556} x2={580} />
      </>}
      {kind === 'network' && <>
        <Node x={8} width={116} label="BROWSER" detail="طلب المستخدم" index={0} />
        <Node x={151} width={116} label="DNS" detail="اسم ← عنوان" index={1} />
        <Node x={294} width={116} label="NETWORK" detail="توجيه الحزم" index={2} />
        <Node x={437} width={116} label="TLS / HTTPS" detail="قناة محمية" index={3} />
        <Node x={580} width={132} label="WEB SERVER" detail="استجابة التطبيق" index={4} />
        <Link x1={124} x2={151} /><Link x1={267} x2={294} /><Link x1={410} x2={437} /><Link x1={553} x2={580} />
      </>}
      {kind === 'identity' && <>
        <Node x={45} width={132} label="USER" detail="هوية مُدّعاة" index={0} />
        <Node x={216} width={132} label="AUTHENTICATE" detail="تحقق من الهوية" index={1} />
        <Node x={387} width={132} label="AUTHORIZE" detail="افحص الصلاحية" index={2} />
        <Node x={558} width={132} label="RESOURCE" detail="اسمح أو ارفض" index={3} />
        <Link x1={177} x2={216} /><Link x1={348} x2={387} /><Link x1={519} x2={558} />
      </>}
      {kind === 'web' && <>
        <Node x={28} width={142} label="BROWSER" detail="مدخل غير موثوق" index={0} />
        <Node x={208} width={142} label="VALIDATION" detail="نوع / طول / نطاق" index={1} />
        <Node x={388} width={142} label="API SERVER" detail="صلاحيات + منطق" index={2} />
        <Node x={568} width={130} label="DATABASE" detail="استعلام معلّم" index={3} />
        <Link x1={170} x2={208} /><Link x1={350} x2={388} /><Link x1={530} x2={568} />
        <path className="cyber-diagram-boundary" d="M190 54 V174 M370 54 V174 M550 54 V174" />
      </>}
      {kind === 'session' && <>
        <Node x={54} width={154} label="SIGN IN" detail="تحقق من الهوية" index={0} />
        <Node x={283} width={154} label="SESSION" detail="معرّف آمن" index={1} />
        <Node x={512} width={154} label="RENEW / EXPIRE" detail="تجديد أو إنهاء" index={2} />
        <Link x1={208} x2={283} /><Link x1={437} x2={512} />
        <path className="cyber-diagram-orbit" d="M588 166 Q360 210 132 166" />
      </>}
      {kind === 'logs' && <>
        <path className="cyber-diagram-timeline" d="M74 111 H646" />
        {[
          { x: 105, time: '09:15', label: 'فشل دخول' },
          { x: 275, time: '09:16', label: 'فشل متكرر' },
          { x: 445, time: '09:18', label: 'نجاح غير مألوف' },
          { x: 615, time: '09:19', label: 'تغيير حساب' }
        ].map((item, i) => <g key={item.time} className="cyber-diagram-event">
          <circle cx={item.x} cy="111" r="9" />
          <text x={item.x} y="75" textAnchor="middle" className="cyber-diagram-label">{item.time}</text>
          <text x={item.x} y="146" textAnchor="middle" className="cyber-diagram-detail">{item.label}</text>
          <text x={item.x} y="169" textAnchor="middle" className="cyber-diagram-index">{i + 1}</text>
        </g>)}
      </>}
      {kind === 'incident' && <>
        {[
          { x: 10, label: 'PREPARE', detail: 'استعداد' },
          { x: 130, label: 'DETECT', detail: 'اكتشاف' },
          { x: 250, label: 'ANALYZE', detail: 'تحليل' },
          { x: 370, label: 'CONTAIN', detail: 'احتواء' },
          { x: 490, label: 'RECOVER', detail: 'تعافٍ' },
          { x: 610, label: 'LEARN', detail: 'تحسين' }
        ].map((item, i) => <g key={item.label}>
          <Node x={item.x} y={76} width={100} label={item.label} detail={item.detail} index={i} />
          {i < 5 && <Link x1={item.x + 100} x2={item.x + 120} y={114} />}
        </g>)}
      </>}
      {kind === 'evidence' && <>
        <Node x={48} width={142} label="SOURCE" detail="الدليل الأصلي" index={0} />
        <Node x={218} width={142} label="SHA-256" detail="بصمة للمحتوى" index={1} />
        <Node x={388} width={142} label="COPY" detail="نسخة عمل" index={2} />
        <Node x={558} width={142} label="COMPARE" detail="تطابق؟" index={3} />
        <Link x1={190} x2={218} /><Link x1={360} x2={388} /><Link x1={530} x2={558} />
      </>}
      {kind === 'secure-build' && <>
        <Node x={18} width={126} label="SOURCE" detail="تغييرات الكود" index={0} />
        <Node x={163} width={126} label="REVIEW" detail="مراجعة بشرية" index={1} />
        <Node x={308} width={126} label="CI CHECKS" detail="اختبارات وفحص" index={2} />
        <Node x={453} width={126} label="APPROVAL" detail="موافقة الإصدار" index={3} />
        <Node x={598} width={114} label="RELEASE" detail="نسخة موثقة" index={4} />
        <Link x1={144} x2={163} /><Link x1={289} x2={308} /><Link x1={434} x2={453} /><Link x1={579} x2={598} />
      </>}
    </svg>
    <p>الرسم تبسيط بصري للمفهوم؛ التفاصيل والاستثناءات موضحة في الدرس.</p>
  </figure>
}
