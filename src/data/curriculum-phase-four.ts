import type { LanguageLesson } from './language-curriculum'

type LessonDraft = Omit<LanguageLesson, 'practiceTasks'>

const completeLesson = (draft: LessonDraft): LanguageLesson => ({
  ...draft,
  practiceTasks: [
    {
      title: 'تطبيق موجّه',
      brief: 'نفّذ مثالًا مستقلًا يثبت الفكرة الأساسية في درس ' + draft.title + '.',
      acceptance: [
        'يعمل المثال على الحالة الأساسية وحالة حدّية ذات صلة.',
        'الأسماء والبنية تعكسان معنى المفهوم ولا تخفي السلوك.',
        'يمكن إعادة تشغيل المثال أو الاختبار والتحقق من النتيجة.',
      ],
    },
    {
      title: 'مهمة تطبيقية',
      brief: draft.exercise,
      acceptance: [
        'التطبيق يحقق متطلبات التمرين دون حلول شكلية أو قيم ثابتة غير مبررة.',
        'توجد معالجة مناسبة للمدخلات غير الصالحة أو الحالات غير المتوقعة.',
        'التنفيذ موثق بتعليمات قصيرة ونتيجة متوقعة.',
      ],
    },
  ],
})

const lessonDrafts: Record<string, LessonDraft[]> = {
  "html": [
    {
      "id": "html-10",
      "title": "فحص HTML واكتشاف أخطاء البنية",
      "duration": "40–55 دقيقة",
      "objective": "مراجعة بنية المستند واستخدام أدوات التحقق لاكتشاف أخطاء العناصر والسمات والعلاقات الدلالية.",
      "explanation": [
        "قد يعرض المتصفح صفحة رغم وجود أخطاء في HTML لأنه يحاول إصلاح بعض التركيبات أثناء التحليل. هذا لا يعني أن المستند صحيح؛ فقد تختلف النتيجة بين المتصفحات أو تتأثر أدوات الوصول ومحركات البحث.",
        "HTML validator يساعد على اكتشاف عناصر غير مسموحة داخل عناصر أخرى، وسمات مكررة، وترتيب غير صحيح للعناوين، ومشكلات في بناء المستند. اقرأ رسالة الخطأ وحدد السبب والسطر، ولا تكتفِ بحذف العنصر الذي أشار إليه دون فهم السياق.",
        "بعد التصحيح، اختبر الصفحة بلوحة المفاتيح وراجع شجرة الوصول والعناوين والروابط. التحقق الآلي خطوة مهمة لكنه لا يحكم وحده على جودة المحتوى أو سهولة الاستخدام."
      ],
      "codeLabel": "valid-document.html",
      "code": "<!doctype html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>صفحة تعليمية</title>\n</head>\n<body>\n  <main>\n    <h1>مسار تطوير الويب</h1>\n    <p>ابدأ بخطوات صغيرة واختبر كل خطوة.</p>\n  </main>\n</body>\n</html>",
      "keyPoints": [
        "المتصفح قد يصلح بعض الأخطاء لكنه لا يجعل المصدر صحيحًا.",
        "التحقق الآلي يكشف أخطاء تركيبية ودلالية شائعة.",
        "اختبار الإتاحة والاستخدام يكمل فحص صحة HTML."
      ],
      "exercise": "راجع صفحة تدريبية باستخدام HTML validator، وأصلح خمس ملاحظات ثم اختبر التنقل بلوحة المفاتيح.",
      "quiz": {
        "question": "هل ظهور صفحة في المتصفح يثبت أن HTML صحيح؟",
        "options": [
          "لا، المتصفح قد يصلح بعض الأخطاء أثناء التحليل",
          "نعم في جميع الحالات",
          "فقط إذا كانت الصفحة تحتوي CSS"
        ],
        "answer": 0,
        "explanation": "المتصفح يحاول التعامل مع كثير من أخطاء HTML، لذلك يجب التحقق من المصدر نفسه وعدم الاعتماد على العرض وحده."
      },
      "moduleId": "html-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "الخلط بين العرض الصحيح وصحة المستند.",
        "حذف عناصر دون فهم رسالة validator.",
        "اعتبار validator بديلًا عن اختبار الإتاحة."
      ]
    },
    {
      "id": "html-11",
      "title": "Dialog وDetails للعناصر التفاعلية الأصلية",
      "duration": "40–55 دقيقة",
      "objective": "استخدام عناصر HTML الأصلية للحوار والمحتوى القابل للفتح مع الحفاظ على الدلالات وسلوك لوحة المفاتيح.",
      "explanation": [
        "يوفر عنصر details مع summary نمطًا أصليًا لعرض محتوى قابل للفتح والإغلاق، دون الحاجة إلى إعادة بناء السلوك بالكامل باستخدام div وJavaScript. يجب أن يكون نص summary وصفًا واضحًا للمحتوى المخفي.",
        "عنصر dialog يمثل نافذة حوارية. يمكن فتحه عبر showModal ليظهر في الطبقة العليا ويجعل الخلفية غير تفاعلية بالطريقة المتوقعة، ثم إغلاقه عبر close. لا تضع كل المحتوى الضروري خلف حوار يصعب الوصول إليه.",
        "العناصر الأصلية تقلل الكود المخصص وتحسن التوافق مع التقنيات المساعدة، لكنها لا تلغي الاختبار. تحقق من عنوان الحوار وعودة التركيز للعنصر الذي فتحه وإمكانية الإغلاق."
      ],
      "codeLabel": "native-dialog.html",
      "code": "<details>\n  <summary>ما الذي سأتعلمه؟</summary>\n  <p>بنية الصفحة والعناصر الدلالية وإتاحة الوصول.</p>\n</details>\n\n<button id=\"open-help\" type=\"button\">فتح المساعدة</button>\n<dialog id=\"help-dialog\" aria-labelledby=\"help-title\">\n  <h2 id=\"help-title\">مساعدة</h2>\n  <p>اختر مسارًا وابدأ بأول درس.</p>\n  <button id=\"close-help\" type=\"button\">إغلاق</button>\n</dialog>\n<script>\n  const dialog = document.querySelector(\"#help-dialog\");\n  document.querySelector(\"#open-help\").addEventListener(\"click\", () => dialog.showModal());\n  document.querySelector(\"#close-help\").addEventListener(\"click\", () => dialog.close());\n</script>",
      "keyPoints": [
        "details وsummary يوفران سلوك فتح وإغلاق أصليًا.",
        "dialog يقدم عنصر حوار دلاليًا وسلوك showModal.",
        "اختبر التركيز والإغلاق والتنقل بالتقنيات المساعدة."
      ],
      "exercise": "أضف قسم FAQ باستخدام details ثم نافذة مساعدة باستخدام dialog مع عنوان وأزرار فتح وإغلاق.",
      "quiz": {
        "question": "ما الفرق الأساسي بين dialog.showModal() وفتح عنصر عادي؟",
        "options": [
          "يفتح حوارًا في الطبقة العليا مع سلوك نمطي للخلفية",
          "يحذف عناصر الصفحة الأخرى",
          "يحوّل العنصر تلقائيًا إلى رابط"
        ],
        "answer": 0,
        "explanation": "showModal يفتح dialog كحوار modal ضمن top layer مع سلوك تركيز وحجب للتفاعل الخلفي وفق المنصة."
      },
      "moduleId": "html-m6",
      "stage": "مشروع",
      "commonMistakes": [
        "إعادة بناء عنصر تفاعلي أصلي باستخدام div دون داعٍ.",
        "نسيان تسمية الحوار بعنوان واضح.",
        "عدم اختبار عودة التركيز بعد الإغلاق."
      ]
    }
  ],
  "css": [
    {
      "id": "css-10",
      "title": "Transitions وAnimations مع مراعاة الوصول",
      "duration": "40–55 دقيقة",
      "objective": "إضافة حركة تخدم فهم الواجهة واحترام تفضيل المستخدم لتقليل الحركة.",
      "explanation": [
        "transition تناسب الانتقالات بين قيم CSS عند تغير الحالة، مثل hover أو إضافة class جديدة. حدد الخصائص التي تحتاج انتقالًا فعلًا، وتجنب transition: all بلا حاجة لأنه قد يحرك خصائص غير مقصودة.",
        "@keyframes تنفذ حركة ذات مراحل محددة، وهي مناسبة للتأكيد البصري أو حالات التحميل البسيطة. لا تجعل الحركة المستمرة تشتت المستخدم، ولا تستخدم الوميض أو الحركة السريعة وسيلة وحيدة لنقل المعلومة.",
        "استجب إلى prefers-reduced-motion لتقليل الحركة عند تفضيل المستخدم ذلك. حافظ على أن المعلومات والسلوك متاحان دون الحركة، واختبر التأثير على الأداء وتجربة اللمس."
      ],
      "codeLabel": "motion.css",
      "code": ".save-button {\n  background: #087f8c;\n  transition: background-color 180ms ease, transform 180ms ease;\n}\n.save-button:hover { transform: translateY(-2px); }\n\n@media (prefers-reduced-motion: reduce) {\n  .save-button { transition: none; transform: none; }\n}",
      "keyPoints": [
        "transition للانتقال بين حالات CSS.",
        "حدد الخصائص بدل transition: all بلا داعٍ.",
        "احترم prefers-reduced-motion ولا تجعل الحركة ضرورية لفهم المحتوى."
      ],
      "exercise": "أضف انتقالًا بسيطًا لزر ثم وفر بديلًا يقلل الحركة عند تفعيل إعداد النظام.",
      "quiz": {
        "question": "كيف تتعامل مع الحركة عند تفعيل prefers-reduced-motion؟",
        "options": [
          "تقليل أو إلغاء الحركة غير الضرورية مع إبقاء الوظيفة",
          "إخفاء كل الأزرار",
          "إيقاف تحميل CSS"
        ],
        "answer": 0,
        "explanation": "هذا التفضيل يساعد المستخدم على تقليل الحركة، وينبغي احترامه دون إزالة وظيفة العنصر."
      },
      "moduleId": "css-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام حركة مستمرة لجذب الانتباه بلا داعٍ.",
        "تطبيق transition على كل الخصائص بلا تمييز.",
        "تجاهل تفضيل تقليل الحركة."
      ]
    },
    {
      "id": "css-11",
      "title": "Logical Properties ودعم اتجاهات الكتابة",
      "duration": "35–50 دقيقة",
      "objective": "استخدام خصائص CSS المنطقية لبناء تخطيطات تعمل مع اتجاهات كتابة مختلفة دون تكرار قواعد left وright.",
      "explanation": [
        "خصائص مثل margin-inline وpadding-block وinset-inline-start ترتبط بمحاور الكتابة المنطقية بدل الاتجاهات الفيزيائية الثابتة. لذلك يمكن أن تتكيف مع dir وwriting-mode بصورة أفضل من margin-left أو right في واجهات متعددة اللغات.",
        "المحور inline يتبع اتجاه النص، بينما block يتبع اتجاه تدفق الكتل. في العربية يكون اتجاه inline غالبًا من اليمين إلى اليسار، لكن لا تفترض أن كل مشروع يستخدم اتجاهًا واحدًا؛ قد يحتوي التطبيق على محتوى مختلط أو لغات متعددة.",
        "استخدم الخصائص المنطقية في المكونات القابلة لإعادة الاستخدام، واختبرها في RTL وLTR. لا تخلط بين اتجاه النص وترتيب DOM؛ يجب أن يظل ترتيب القراءة الطبيعي صحيحًا."
      ],
      "codeLabel": "logical-layout.css",
      "code": ".notice {\n  padding-block: 1rem;\n  padding-inline: 1.25rem;\n  margin-inline: auto;\n  border-inline-start: 4px solid #087f8c;\n  text-align: start;\n}\n.icon { margin-inline-end: .5rem; }",
      "keyPoints": [
        "الخصائص المنطقية تتبع محاور الكتابة واتجاهها.",
        "inline وblock يصفان محاور التدفق لا اليمين واليسار الثابتين.",
        "اختبر المكونات في RTL وLTR."
      ],
      "exercise": "حوّل بطاقة واجهة من left/right إلى خصائص منطقية، واختبرها في صفحة عربية وإنجليزية.",
      "quiz": {
        "question": "ما فائدة margin-inline-start؟",
        "options": [
          "تطبيق هامش في بداية محور النص بحسب اتجاه الكتابة",
          "إضافة هامش أعلى الصفحة دائمًا",
          "تثبيت العنصر في يسار الشاشة"
        ],
        "answer": 0,
        "explanation": "الخصائص المنطقية ترتبط بمحور الكتابة وتتكيف مع اتجاه النص بدل موضع فيزيائي ثابت."
      },
      "moduleId": "css-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "الخلط بين المحاور المنطقية والاتجاهات الفيزيائية.",
        "تغيير ترتيب DOM بدل تصحيح التخطيط.",
        "اختبار RTL فقط وإهمال LTR."
      ]
    }
  ],
  "javascript": [
    {
      "id": "js-13",
      "title": "Promise Combinators وإدارة عدة طلبات",
      "duration": "45–60 دقيقة",
      "objective": "اختيار combinator مناسب لتنسيق عدة عمليات غير متزامنة ومعالجة الفشل الجزئي.",
      "explanation": [
        "Promise.all ينتظر اكتمال كل العمليات بنجاح، لكنه يرفض عند أول رفض في النتيجة المجمعة. الرفض لا يلغي العمليات الأخرى تلقائيًا، لذلك لا تفترض أن بقية الطلبات توقفت.",
        "Promise.allSettled ينتظر نتيجة كل Promise سواء نجح أو فشل، وهو مناسب عندما تحتاج تقريرًا عن عدة مهام مستقلة. Promise.race يعيد نتيجة أول Promise يستقر، سواء fulfilled أو rejected.",
        "اختر combinator وفق سياسة التطبيق. لا تستخدم Promise.race كإلغاء حقيقي للطلب؛ استخدم AbortController عند الحاجة إلى إيقاف fetch. تعامل مع كل نتيجة حسب نوعها."
      ],
      "codeLabel": "promise-tools.js",
      "code": "const results = await Promise.allSettled([\n  fetch(\"/api/profile\").then(response => {\n    if (!response.ok) throw new Error(\"Profile failed\");\n    return response.json();\n  }),\n  fetch(\"/api/courses\").then(response => {\n    if (!response.ok) throw new Error(\"Courses failed\");\n    return response.json();\n  })\n]);\n\nfor (const result of results) {\n  if (result.status === \"fulfilled\") console.log(result.value);\n  else console.error(result.reason);\n}",
      "keyPoints": [
        "Promise.all يفشل المجموع عند رفض إحدى العمليات.",
        "Promise.allSettled يعرض نتيجة كل عملية.",
        "Promise.race لا يلغي العمليات الأخرى تلقائيًا."
      ],
      "exercise": "حمّل ملفي إعدادات مستقلين باستخدام allSettled واعرض ما نجح ورسالة واضحة لما فشل.",
      "quiz": {
        "question": "أي combinator يعيد نتيجة كل Promise حتى عند وجود رفض؟",
        "options": [
          "Promise.allSettled",
          "Promise.all فقط",
          "Promise.resolve"
        ],
        "answer": 0,
        "explanation": "allSettled تنتظر استقرار كل Promise وتعيد status وقيمة أو سبب الرفض لكل واحدة."
      },
      "moduleId": "js-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "اعتبار Promise.race وسيلة لإلغاء العمليات.",
        "افتراض أن Promise.all يجمع نتائج الفشل الجزئي.",
        "نسيان فحص response.ok داخل fetch."
      ]
    },
    {
      "id": "js-14",
      "title": "Web Workers وفصل العمل عن واجهة المستخدم",
      "duration": "45–60 دقيقة",
      "objective": "فهم استخدام Web Workers لأعمال حسابية مستقلة دون تعطيل استجابة واجهة المتصفح.",
      "explanation": [
        "JavaScript في الصفحة تنفذ عادة على main thread الذي يتعامل مع أحداث المستخدم وتحديث DOM. عملية حسابية طويلة قد تؤخر الرسم والاستجابة، ويمكن نقل عمل مناسب إلى Web Worker ليعمل في سياق منفصل.",
        "Worker لا يملك وصولًا مباشرًا إلى DOM الصفحة، ويتبادل البيانات عبر postMessage ورسائل message. البيانات تمر بنظام structured clone، وبعض أنواع البيانات يمكن نقلها transfer لتجنب نسخ كبير عندما يناسب ذلك.",
        "استخدم worker للعمليات الحسابية أو التحليلية التي تستغرق وقتًا، وليس لكل وظيفة صغيرة. خطط لمعالجة الأخطاء وإنهاء العامل عند انتهاء الحاجة، وتأكد أن نقل البيانات لا يصبح هو عنق الزجاجة."
      ],
      "codeLabel": "worker.js",
      "code": "// main.js\nconst worker = new Worker(\"./worker.js\", { type: \"module\" });\nworker.postMessage({ values: [4, 7, 9] });\nworker.addEventListener(\"message\", (event) => {\n  console.log(\"Total:\", event.data.total);\n});\n\n// worker.js\nself.addEventListener(\"message\", (event) => {\n  const total = event.data.values.reduce((sum, value) => sum + value, 0);\n  self.postMessage({ total });\n});",
      "keyPoints": [
        "Worker يعمل خارج main thread ولا يصل مباشرة إلى DOM.",
        "التواصل يتم عبر postMessage ورسائل structured clone.",
        "استخدم Worker للأعمال الطويلة المناسبة لا لكل عملية صغيرة."
      ],
      "exercise": "انقل عملية حسابية تجريبية إلى Worker وأرسل النتيجة إلى الصفحة عبر message.",
      "quiz": {
        "question": "هل يستطيع Web Worker تعديل DOM الصفحة مباشرة؟",
        "options": [
          "لا، يتواصل مع الصفحة عبر الرسائل",
          "نعم دون أي قيود",
          "فقط عند استخدام CSS"
        ],
        "answer": 0,
        "explanation": "Worker يعمل في global scope منفصل ولا يملك document الخاص بالصفحة؛ يتواصل عبر الرسائل."
      },
      "moduleId": "js-m8",
      "stage": "متقدم",
      "commonMistakes": [
        "محاولة استخدام document داخل Worker.",
        "تمرير كميات ضخمة بلا التفكير في النسخ.",
        "عدم إنهاء Worker بعد انتهاء الحاجة."
      ]
    }
  ],
  "typescript": [
    {
      "id": "ts-11",
      "title": "unknown وCustom Type Guards",
      "duration": "45–60 دقيقة",
      "objective": "التحقق من البيانات غير الموثوقة باستخدام unknown وحراس أنواع مخصصين قبل استخدامها في التطبيق.",
      "explanation": [
        "البيانات القادمة من JSON أو API لا تصبح آمنة لمجرد تعريف interface. عند استقبال قيمة غير موثوقة، استخدم unknown بدل any حتى يجبرك TypeScript على فحصها قبل الوصول إلى خصائصها.",
        "Type guard دالة تعيد predicate من الشكل value is SomeType بعد تنفيذ تحقق وقت التشغيل. يجب أن يفحص الحارس الخصائص الفعلية وأنواعها، لا أن يكتفي بوجود اسم الخاصية فقط.",
        "اجعل حدود التحقق واضحة عند قراءة البيانات أو الرسائل أو التخزين. بعد التحقق يمكنك استخدام القيمة كنوع معروف، لكن لا تستخدم assertion لتجاوز الفحص؛ فهذا يخفي مشكلة بدل حلها."
      ],
      "codeLabel": "validation.ts",
      "code": "type Course = { id: string; title: string };\n\nfunction isCourse(value: unknown): value is Course {\n  if (typeof value !== \"object\" || value === null) return false;\n  if (!(\"id\" in value) || !(\"title\" in value)) return false;\n  return typeof value.id === \"string\" && typeof value.title === \"string\";\n}\n\nconst payload: unknown = JSON.parse('{\"id\":\"c1\",\"title\":\"HTML\"}');\nif (isCourse(payload)) console.log(payload.title);",
      "keyPoints": [
        "unknown يجبرك على التحقق قبل الاستخدام.",
        "Type guard يجب أن ينفذ فحصًا حقيقيًا وقت التشغيل.",
        "تعريف interface وحده لا يتحقق من بيانات JSON."
      ],
      "exercise": "اكتب type guard يتحقق من كائن Task يحتوي id نصيًا وcompleted قيمة منطقية.",
      "quiz": {
        "question": "ما الفرق بين unknown وany؟",
        "options": [
          "unknown يتطلب فحصًا قبل الاستخدام بينما any يعطل كثيرًا من الفحص",
          "unknown يحول القيمة إلى نص تلقائيًا",
          "لا يوجد أي فرق"
        ],
        "answer": 0,
        "explanation": "unknown أكثر أمانًا لأنك لا تستطيع استخدام خصائصه قبل تضييق النوع أو التحقق منه."
      },
      "moduleId": "ts-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "اعتبار interface تحققًا وقت التشغيل.",
        "استخدام any بدل unknown عند حدود البيانات.",
        "كتابة type guard لا يفحص كل الخصائص المطلوبة."
      ]
    },
    {
      "id": "ts-12",
      "title": "Strict Mode وإعداد مشروع TypeScript",
      "duration": "40–55 دقيقة",
      "objective": "ضبط مشروع TypeScript بفحص صارم وفهم الفرق بين إعدادات المترجم والتحقق من الأنواع وقت التشغيل.",
      "explanation": [
        "tsconfig.json يحدد ملفات المشروع وخيارات الترجمة والفحص. تفعيل strict يشغل مجموعة من الفحوصات الصارمة التي تكشف احتمالات مثل null غير المعالج أو معاملات دوال غير محددة النوع.",
        "noImplicitAny يساعد على كشف مواضع تسرب any الضمني، وstrictNullChecks يجعل null وundefined جزءًا واضحًا من نظام الأنواع. ابدأ بإعداد واضح وأصلح الأخطاء تدريجيًا بدل تعطيل الخيارات التي تكشفها.",
        "المترجم لا يتحقق من صحة البيانات التي تصل من الشبكة أو localStorage وقت التشغيل. احتج إلى validation منفصل على الحدود الخارجية، واستخدم إعدادات build المناسبة حتى لا تختلط ملفات المصدر بمخرجات الترجمة."
      ],
      "codeLabel": "tsconfig.json",
      "code": "{\n  \"compilerOptions\": {\n    \"target\": \"ES2022\",\n    \"module\": \"ESNext\",\n    \"moduleResolution\": \"Bundler\",\n    \"strict\": true,\n    \"noImplicitAny\": true,\n    \"noEmit\": true\n  },\n  \"include\": [\"src\"]\n}",
      "keyPoints": [
        "strict يجمع عدة فحوصات صارمة مفيدة.",
        "strictNullChecks يجعل null وundefined واضحين في الأنواع.",
        "الفحص الساكن لا يغني عن runtime validation."
      ],
      "exercise": "أنشئ tsconfig لمشروع تجريبي، وفعل strict ثم أصلح أخطاء النوع بدل تعطيل الخيار.",
      "quiz": {
        "question": "هل strict: true يتحقق من شكل JSON القادم من API وقت التشغيل؟",
        "options": [
          "لا، هو إعداد لفحوصات الأنواع أثناء التطوير والترجمة",
          "نعم لكل استجابة تلقائيًا",
          "فقط إذا كانت الاستجابة صورة"
        ],
        "answer": 0,
        "explanation": "TypeScript تفحص الشيفرة ساكنًا؛ لا تتحقق تلقائيًا من البيانات الخارجية عند runtime."
      },
      "moduleId": "ts-m1",
      "stage": "تطبيق",
      "commonMistakes": [
        "تعطيل strict لمعالجة الخطأ بدل فهمه.",
        "الاعتقاد أن نوع API يثبت شكل البيانات القادمة.",
        "تضمين ملفات build ضمن فحص المصدر بلا قصد."
      ]
    }
  ],
  "python": [
    {
      "id": "py-11",
      "title": "Exceptions وCustom Exceptions",
      "duration": "40–55 دقيقة",
      "objective": "التعامل مع الأخطاء المتوقعة وكتابة استثناءات مخصصة دون ابتلاع الفشل أو خلطه بالنتائج الطبيعية.",
      "explanation": [
        "الاستثناء يمثل حالة غير طبيعية تقطع المسار المعتاد إذا لم تُعالج. استخدم try حول العملية التي قد تفشل، وexcept لنوع الخطأ المتوقع، وelse عند نجاح كتلة try، وfinally لتنفيذ تنظيف لازم في كل الحالات.",
        "لا تستخدم except: أو except Exception بلا سبب واضح؛ قد يؤدي ذلك إلى إخفاء أخطاء برمجية لا تتوقعها. التقط أنواعًا محددة، ثم أعد رفع الاستثناء أو حوله إلى خطأ مجال واضح عندما تستطيع إضافة سياق مفيد.",
        "Custom exception class تجعل أخطاء المجال مفهومة ويمكن للمستدعي التعامل معها منفصلة. لا تستخدم الاستثناءات للتحكم في كل حالة عادية مثل نتيجة بحث فارغة؛ اختر return value عندما يكون غياب البيانات متوقعًا."
      ],
      "codeLabel": "errors.py",
      "code": "class InvalidScoreError(ValueError):\n    pass\n\n\ndef parse_score(raw):\n    try:\n        score = int(raw)\n    except ValueError as error:\n        raise InvalidScoreError(\"Score must be an integer\") from error\n\n    if not 0 <= score <= 100:\n        raise InvalidScoreError(\"Score must be between 0 and 100\")\n    return score\n\nprint(parse_score(\"85\"))",
      "keyPoints": [
        "التقط أنواع الاستثناءات المتوقعة فقط.",
        "Custom exceptions توضح أخطاء المجال.",
        "استخدم return للحالات الطبيعية والاستثناء للفشل المرفوض."
      ],
      "exercise": "اكتب دالة تحول درجة نصية إلى رقم بين 0 و100 وترفع InvalidScoreError عند الخطأ.",
      "quiz": {
        "question": "لماذا نستخدم raise ... from error؟",
        "options": [
          "للحفاظ على سبب الاستثناء الأصلي عند إضافة سياق جديد",
          "لإخفاء كل الأخطاء",
          "لإعادة تشغيل البرنامج"
        ],
        "answer": 0,
        "explanation": "from يربط الاستثناء الجديد بالسبب الأصلي، ما يساعد على تشخيص مسار الفشل."
      },
      "moduleId": "py-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام except عام ثم تجاهل الخطأ.",
        "رفع استثناء لحالة طبيعية متوقعة دون داعٍ.",
        "فقدان السبب الأصلي عند تحويل الاستثناء."
      ]
    },
    {
      "id": "py-12",
      "title": "unittest وكتابة اختبارات قابلة للتكرار",
      "duration": "45–60 دقيقة",
      "objective": "كتابة اختبارات وحدات في المكتبة القياسية للتحقق من السلوك والحالات الحدّية بصورة قابلة للتشغيل الآلي.",
      "explanation": [
        "اختبار الوحدة يتحقق من جزء صغير معزول نسبيًا من البرنامج. اختبر النتيجة والسلوك المتوقع بدل تفاصيل التنفيذ الداخلية، واجعل الاختبار قابلًا للتكرار دون اعتماد على حالة جهازك أو ملفات متغيرة غير مضبوطة.",
        "توفر unittest أصناف TestCase وassert methods مثل assertEqual وassertRaises. سمِّ الاختبارات باسم يوضح الحالة والنتيجة، وافصل setup عن التنفيذ والassertion حتى يسهل فهم سبب الفشل.",
        "اختبر المسار الطبيعي والحدود والمدخلات الخاطئة. لا تجعل الاختبارات مترابطة بحيث يعتمد أحدها على نتيجة الآخر؛ يجب أن يعمل كل اختبار منفردًا وبالترتيب المختلف."
      ],
      "codeLabel": "test_scores.py",
      "code": "import unittest\nfrom scores import parse_score, InvalidScoreError\n\nclass ScoreTests(unittest.TestCase):\n    def test_valid_score(self):\n        self.assertEqual(parse_score(\"85\"), 85)\n\n    def test_rejects_out_of_range(self):\n        with self.assertRaises(InvalidScoreError):\n            parse_score(\"120\")\n\nif __name__ == \"__main__\":\n    unittest.main()",
      "keyPoints": [
        "TestCase يجمع اختبارات مترابطة.",
        "assertRaises يختبر مسار الاستثناء المتوقع.",
        "الاختبارات المستقلة أسهل للتشغيل الآلي والصيانة."
      ],
      "exercise": "اكتب ثلاثة اختبارات لدالة تحقق من درجة: قيمة صحيحة، قيمة خارج النطاق، ونص غير رقمي.",
      "quiz": {
        "question": "ما الذي يثبته assertRaises في unittest؟",
        "options": [
          "أن تنفيذ كتلة معينة يرفع نوع الاستثناء المتوقع",
          "أن الدالة تعيد دائمًا صفرًا",
          "أن الاختبار لن يعمل على CI"
        ],
        "answer": 0,
        "explanation": "assertRaises يفشل الاختبار إذا لم يحدث الاستثناء المتوقع، أو إذا حدث نوع مختلف."
      },
      "moduleId": "py-m7",
      "stage": "تطبيق",
      "commonMistakes": [
        "الاعتماد على الطباعة بدل assertions.",
        "اختبار الحالة المثالية فقط.",
        "جعل الاختبارات تعتمد على بعضها أو على ملفات الجهاز."
      ]
    }
  ],
  "java": [
    {
      "id": "java-11",
      "title": "Generics وWildcards",
      "duration": "45–60 دقيقة",
      "objective": "فهم حدود الأنواع العامة واستخدام wildcards لتصميم دوال مرنة دون فقدان أمان الأنواع.",
      "explanation": [
        "Generics تسمح بكتابة أنواع ودوال تعمل مع أنواع مختلفة مع فحص ساكن. لكن Java لا تعتبر List<Integer> نوعًا فرعيًا من List<Number> رغم أن Integer نوع فرعي من Number؛ وهذا ما يسمى invariance.",
        "Wildcard ? extends T مناسب غالبًا لمصدر تقرأ منه قيمًا من نوع T أو فروعه، بينما ? super T مناسب لجهة تكتب إليها قيم T أو أنواعها الفرعية. تذكر قاعدة PECS: Producer Extends, Consumer Super.",
        "لا تضف wildcard في كل توقيع. استخدم أبسط نوع يعبّر عن الحاجة، واختبر الدالة مع Lists من أنواع مختلفة. الهدف هو مرونة محسوبة مع بقاء العقد واضحًا."
      ],
      "codeLabel": "Collections.java",
      "code": "import java.util.List;\n\nstatic double total(List<? extends Number> values) {\n    return values.stream().mapToDouble(Number::doubleValue).sum();\n}\n\nstatic void addDefaults(List<? super Integer> target) {\n    target.add(10);\n    target.add(20);\n}",
      "keyPoints": [
        "Java Generics invariant افتراضيًا.",
        "? extends مناسب غالبًا للقراءة من مصدر.",
        "? super مناسب غالبًا للكتابة إلى مستهلك."
      ],
      "exercise": "اكتب دالة تجمع List<? extends Number> ودالة أخرى تضيف أعدادًا إلى List<? super Integer>.",
      "quiz": {
        "question": "وفق قاعدة PECS، ما الأنسب لقائمة تستقبل قيم Integer من الدالة؟",
        "options": [
          "List<? super Integer>",
          "List<? extends Integer> دائمًا",
          "List<?> مع منع الإضافة"
        ],
        "answer": 0,
        "explanation": "super يجعل القائمة مستهلكًا يمكن إضافة Integer إليه بأمان."
      },
      "moduleId": "java-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "افتراض أن List<Integer> يمكن إسنادها إلى List<Number>.",
        "إضافة قيم إلى List<? extends T>.",
        "إضافة wildcards دون فهم اتجاه القراءة والكتابة."
      ]
    },
    {
      "id": "java-12",
      "title": "Unit Testing باستخدام JUnit",
      "duration": "45–60 دقيقة",
      "objective": "كتابة اختبارات وحدة منظمة باستخدام JUnit للتحقق من النتائج والحالات الاستثنائية.",
      "explanation": [
        "JUnit إطار شائع لاختبار Java. يحدد @Test method اختبارًا، وتوفر Assertions طرقًا لمقارنة القيم والتحقق من شروط أو استثناءات متوقعة.",
        "اجعل كل اختبار يركز على سلوك واحد واضح، وسمّه باسم يوضح الحالة. لا تعتمد على ترتيب تشغيل الاختبارات أو بيانات مشتركة تتغير بين الاختبارات؛ استخدم setup مناسبًا عند الحاجة.",
        "اختبر المسار الطبيعي والحالات الحدّية والفشل المتوقع. الاختبار لا يثبت خلو النظام من كل الأخطاء، لكنه يوثق السلوك الذي يجب أن يظل صحيحًا عند تعديل الكود."
      ],
      "codeLabel": "ScoreServiceTest.java",
      "code": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.*;\n\nclass ScoreServiceTest {\n    @Test\n    void calculatesAverage() {\n        assertEquals(80.0, ScoreService.average(70, 90));\n    }\n\n    @Test\n    void rejectsEmptyInput() {\n        assertThrows(IllegalArgumentException.class,\n            () -> ScoreService.average());\n    }\n}",
      "keyPoints": [
        "@Test يحدد حالة اختبار.",
        "Assertions تتحقق من النتائج والسلوك المتوقع.",
        "اختبارات الوحدة يجب أن تكون مستقلة وقابلة للتكرار."
      ],
      "exercise": "اكتب اختبارين لخدمة حساب متوسط: متوسط صحيح ومدخل فارغ يرفع استثناء.",
      "quiz": {
        "question": "لماذا يجب ألا تعتمد اختبارات الوحدة على ترتيب تشغيلها؟",
        "options": [
          "حتى تظل مستقلة وقابلة للتشغيل بأي ترتيب أو منفردة",
          "حتى تزيد سرعة الإنترنت",
          "لأن JUnit يمنع assertions المتعددة"
        ],
        "answer": 0,
        "explanation": "الاختبارات المستقلة لا تتأثر بترتيب التنفيذ، وهذا يجعل نتائج CI أكثر موثوقية."
      },
      "moduleId": "java-m8",
      "stage": "تطبيق",
      "commonMistakes": [
        "كتابة عدة سلوكيات مختلفة داخل اختبار واحد ضخم.",
        "الاعتماد على ترتيب التنفيذ أو state مشتركة.",
        "اختبار تنفيذ داخلي بدل سلوك عام."
      ]
    }
  ],
  "kotlin": [
    {
      "id": "kt-11",
      "title": "Coroutine Cancellation وStructured Concurrency",
      "duration": "45–60 دقيقة",
      "objective": "فهم إلغاء coroutines وربط المهام بعمر scope لتجنب أعمال خلفية مستمرة دون حاجة.",
      "explanation": [
        "CoroutineScope يحدد سياقًا وعمرًا لمجموعة من coroutines. Structured concurrency تعني أن المهام الأبناء ترتبط بعمر المهمة أو النطاق الأب، فلا تتحول العمليات إلى مهام يتيمة تستمر بعد انتهاء الشاشة أو العملية التي بدأت العمل.",
        "الإلغاء في kotlinx.coroutines تعاوني؛ يجب أن تصل coroutine إلى نقطة suspension أو تفحص حالة الإلغاء حتى تستجيب. لا تبتلع CancellationException داخل catch عام؛ أعد رميها أو دع الإلغاء ينتشر.",
        "في Android استخدم scopes المرتبطة بعمر مناسب مثل viewModelScope أو lifecycleScope. لا تستخدم GlobalScope لمهام الواجهة المعتادة؛ اختر مالكًا واضحًا للعمل وألغِ المهام عندما تنتهي الحاجة إليها."
      ],
      "codeLabel": "Cancellation.kt",
      "code": "suspend fun loadCourse(id: String): Course {\n    return withContext(Dispatchers.IO) {\n        ensureActive()\n        repository.fetch(id)\n    }\n}\n\nclass CourseViewModel : ViewModel() {\n    fun refresh(id: String) {\n        viewModelScope.launch {\n            val course = loadCourse(id)\n            _state.value = UiState.Success(course)\n        }\n    }\n}",
      "keyPoints": [
        "Scope يحدد عمر coroutines.",
        "الإلغاء تعاوني ويجب عدم ابتلاع CancellationException.",
        "اربط المهام بعمر ViewModel أو lifecycle المناسب."
      ],
      "exercise": "اكتب عملية تحميل داخل viewModelScope، ثم وضح كيف تتوقف عند زوال ViewModel أو إلغاء المهمة.",
      "quiz": {
        "question": "لماذا يُفضل تجنب GlobalScope في مهام واجهة Android المعتادة؟",
        "options": [
          "لأن المهمة لا ترتبط بعمر واجهة أو مالك واضح وقد تستمر دون حاجة",
          "لأنه لا يدعم suspend",
          "لأنه يحذف البيانات تلقائيًا"
        ],
        "answer": 0,
        "explanation": "المهام المنفصلة عن lifecycle قد تستمر بعد انتهاء الشاشة، لذلك يجب استخدام scope بعمر مناسب."
      },
      "moduleId": "kt-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "إطلاق مهام واجهة في GlobalScope.",
        "ابتلاع CancellationException.",
        "اختيار scope لا يعكس عمر العملية."
      ]
    },
    {
      "id": "kt-12",
      "title": "اختبار Coroutines وViewModel State",
      "duration": "45–60 دقيقة",
      "objective": "اختبار منطق coroutine وحالة ViewModel باستخدام أدوات اختبار تحكم الوقت والجدولة.",
      "explanation": [
        "اختبار الشيفرة غير المتزامنة يحتاج طريقة متوقعة للتحكم في التنفيذ. أدوات kotlinx-coroutines-test توفر runTest وTestDispatcher وساعة افتراضية لتجنب الاعتماد على تأخير زمني حقيقي طويل.",
        "استخدم TestDispatcher موحدًا للمهام التي تحتاج التحكم فيها، وتقدم بالوقت الوهمي عند اختبار delay أو timeout. لا تستخدم Thread.sleep في اختبارات coroutines لأنه يجعل الاختبار بطيئًا وغير مستقر.",
        "اختبر حالات ViewModel مثل loading ثم success أو error، وتحقق من ترتيب الانتقالات عند الحاجة. اجعل الاعتماديات قابلة للاستبدال حتى يمكن تقديم fake repository أثناء الاختبار."
      ],
      "codeLabel": "ViewModelTest.kt",
      "code": "@OptIn(ExperimentalCoroutinesApi::class)\nclass CourseViewModelTest {\n    @Test\n    fun loadPublishesCourse() = runTest {\n        val repository = FakeCourseRepository(Course(\"c1\", \"HTML\"))\n        val viewModel = CourseViewModel(repository)\n        viewModel.refresh(\"c1\")\n        advanceUntilIdle()\n        assertEquals(\"HTML\", viewModel.state.value.course?.title)\n    }\n}",
      "keyPoints": [
        "runTest يتيح اختبار coroutines بجدولة متحكم فيها.",
        "تجنب Thread.sleep في الاختبارات غير المتزامنة.",
        "استبدل repository بfake لتثبيت مدخلات الاختبار."
      ],
      "exercise": "اكتب اختبار ViewModel ينتقل من loading إلى success باستخدام FakeRepository وrunTest.",
      "quiz": {
        "question": "ما فائدة advanceUntilIdle في اختبار coroutines؟",
        "options": [
          "تقدم المهام المجدولة حتى لا يبقى عمل جاهز للتنفيذ",
          "إيقاف كل الاختبارات فورًا",
          "إزالة الحاجة إلى assertions"
        ],
        "answer": 0,
        "explanation": "تجعل المهام المجدولة القابلة للتنفيذ تتقدم حتى تستقر، بدل الانتظار الحقيقي."
      },
      "moduleId": "kt-m7",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام Thread.sleep بدل virtual time.",
        "ترك dispatcher غير مضبوط في الاختبار.",
        "الاعتماد على repository حقيقي في اختبار وحدة."
      ]
    }
  ],
  "cpp": [
    {
      "id": "cpp-11",
      "title": "STL Algorithms وIterators",
      "duration": "45–60 دقيقة",
      "objective": "استخدام خوارزميات STL مع iterators بدل كتابة حلقات يدوية لكل عملية على المجموعات.",
      "explanation": [
        "توفر STL algorithms عمليات عامة مثل sort وfind_if وcount_if وtransform. تعمل على نطاق iterator وتفصل العملية عن نوع الحاوية في كثير من الحالات، ما يجعل الكود أكثر قابلية لإعادة الاستخدام.",
        "iterator يمثل موضعًا أو طريقة للوصول إلى عناصر الحاوية. تأكد أن iterator range صالح وأنك لا تستخدم iterator بعد invalidation بسبب تعديل الحاوية؛ فبعض عمليات vector قد تبطل مكررات ومراجع سابقة.",
        "استخدم lambda عندما يكون شرط البحث أو التحويل قصيرًا وواضحًا. إذا أصبح التعبير معقدًا، انقله إلى دالة مسماة. اختر algorithm بما يعبر عن الغرض ولا تحسن الأداء قبل قياسه."
      ],
      "codeLabel": "algorithms.cpp",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> scores{72, 91, 58, 84};\n    std::sort(scores.begin(), scores.end());\n    const auto passed = std::count_if(scores.begin(), scores.end(),\n        [](int score) { return score >= 60; });\n    std::cout << passed << '\\n';\n}",
      "keyPoints": [
        "STL algorithms تعمل على ranges من iterators.",
        "قد تبطل بعض عمليات الحاوية iterators ومراجع سابقة.",
        "اختر lambda قصيرة أو دالة مسماة للمنطق المعقد."
      ],
      "exercise": "استخدم sort وcount_if وfind_if لمعالجة vector درجات دون كتابة حلقة يدوية لكل عملية.",
      "quiz": {
        "question": "ما الذي قد يحدث لمكررات vector بعد عملية تزيد سعته وتعيد تخصيص الذاكرة؟",
        "options": [
          "قد تصبح غير صالحة للاستخدام",
          "تتحول تلقائيًا إلى مكررات list",
          "تصبح const"
        ],
        "answer": 0,
        "explanation": "إعادة تخصيص storage في vector قد تبطل iterators والمراجع والمؤشرات السابقة."
      },
      "moduleId": "cpp-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام iterator بعد invalidation.",
        "كتابة خوارزمية يدوية رغم وجود STL algorithm واضحة.",
        "كتابة lambda معقدة يصعب قراءتها."
      ]
    },
    {
      "id": "cpp-12",
      "title": "Unit Testing وCTest في CMake",
      "duration": "45–60 دقيقة",
      "objective": "تنظيم اختبارات C++ بسيطة وربطها بنظام البناء باستخدام CTest.",
      "explanation": [
        "اختبار الوحدة يتحقق من وظيفة صغيرة بمعزل قدر الإمكان عن التطبيق الكامل. استخدم assertions أو إطار اختبار مناسبًا، وغطّ الحالات الطبيعية والحدّية والمدخلات غير الصحيحة.",
        "CTest جزء من منظومة CMake ويسمح بتسجيل اختبارات يمكن تشغيلها بعد البناء. فعّل testing، وأنشئ هدف اختبار، ثم أضف add_test لربط التنفيذ باسم واضح.",
        "اجعل الاختبار قابلًا للتكرار ولا تعتمد على ترتيب التنفيذ أو ملفات خارجية غير مضبوطة. إذا احتجت ملفات اختبار، أنشئ بيانات مؤقتة في مجلد الاختبار ونظفها بطريقة مضمونة."
      ],
      "codeLabel": "CMakeLists.txt",
      "code": "enable_testing()\n\nadd_executable(course_tests tests/course_tests.cpp)\ntarget_link_libraries(course_tests PRIVATE course_core)\n\nadd_test(NAME course_core_tests COMMAND course_tests)",
      "keyPoints": [
        "اختبار الوحدة يثبت سلوك جزء صغير من المشروع.",
        "enable_testing وadd_test يربطان الاختبارات بـ CTest.",
        "اختبر حالات طبيعية وحدّية وفشل متوقع."
      ],
      "exercise": "أضف هدفًا course_tests يسجل اختبارين، ثم شغله عبر ctest --output-on-failure.",
      "quiz": {
        "question": "ما دور add_test في CMake؟",
        "options": [
          "تسجيل أمر اختبار ليشغله CTest",
          "إنشاء ملف APK",
          "تحويل header إلى source"
        ],
        "answer": 0,
        "explanation": "add_test يربط اسم الاختبار بالأمر التنفيذي الذي يجب تشغيله."
      },
      "moduleId": "cpp-m7",
      "stage": "تطبيق",
      "commonMistakes": [
        "كتابة الاختبارات دون تسجيلها في CTest.",
        "إهمال حالة فشل متوقعة.",
        "اعتماد الاختبار على مسارات ثابتة من جهاز المطور."
      ]
    }
  ],
  "csharp": [
    {
      "id": "cs-11",
      "title": "Async وAwait وإدارة الإلغاء",
      "duration": "45–60 دقيقة",
      "objective": "كتابة عمليات غير متزامنة في .NET وتمرير CancellationToken بدل حجب الخيوط.",
      "explanation": [
        "async وawait يسهلان كتابة شيفرة تنتظر عمليات I/O دون حجب الخيط طوال الانتظار. لا يعني async إنشاء thread جديد في كل مرة؛ غالبًا تتيح المكتبة استكمال التنفيذ عند اكتمال العملية.",
        "مرر CancellationToken إلى العمليات التي تدعمه حتى يستطيع المستدعي طلب الإلغاء. لا تنشئ token جديدًا وتفقد token المستدعي، ولا تتجاهل OperationCanceledException إذا كان الإلغاء سلوكًا متوقعًا.",
        "تجنب .Result و.Wait على المهام داخل تطبيقات الويب والواجهات عندما يمكن استخدام await؛ الحجب قد يقلل الاستجابة ويؤدي إلى مشكلات تزامن. استخدم async all the way عندما تكون سلسلة الاستدعاءات غير متزامنة."
      ],
      "codeLabel": "CourseService.cs",
      "code": "public async Task<Course?> LoadCourseAsync(string id, CancellationToken cancellationToken)\n{\n    return await _repository.FindAsync(id, cancellationToken);\n}\n\npublic async Task<IResult> GetCourse(string id, CancellationToken cancellationToken)\n{\n    var course = await service.LoadCourseAsync(id, cancellationToken);\n    return course is null ? Results.NotFound() : Results.Ok(course);\n}",
      "keyPoints": [
        "await ينتظر العملية دون حجب الخيط أثناء I/O.",
        "مرر CancellationToken عبر حدود الاستدعاءات.",
        "تجنب .Result و.Wait عند توفر await."
      ],
      "exercise": "أضف CancellationToken إلى خدمة تحميل بيانات، ومرره إلى repository واختبر مسار الإلغاء.",
      "quiz": {
        "question": "هل async تعني إنشاء Thread جديد في كل استدعاء؟",
        "options": [
          "لا، هي تتيح نمط انتظار غير حاجب وتستخدم آليات التنفيذ المناسبة",
          "نعم دائمًا",
          "فقط عند استخدام SQL"
        ],
        "answer": 0,
        "explanation": "async/await لا تنشئ thread جديدًا بالضرورة؛ تستخدم مكتبات العمليات غير المتزامنة لتجنب الحجب أثناء الانتظار."
      },
      "moduleId": "cs-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "عدم تمرير CancellationToken إلى العمليات الداخلية.",
        "استخدام .Result لحجب async work.",
        "معاملة الإلغاء دائمًا كخطأ غير متوقع."
      ]
    },
    {
      "id": "cs-12",
      "title": "Unit Testing باستخدام xUnit",
      "duration": "45–60 دقيقة",
      "objective": "كتابة اختبارات .NET مستقلة باستخدام xUnit والتحقق من النتائج والحالات الاستثنائية.",
      "explanation": [
        "xUnit إطار اختبار لوحدات .NET. تحدد [Fact] اختبارًا مستقلًا، بينما [Theory] مع [InlineData] تسمح بتشغيل السلوك نفسه على عدة مجموعات بيانات.",
        "استخدم Assert.Equal وAssert.ThrowsAsync وغيرهما للتحقق من النتيجة. اجعل أسماء الاختبارات توضح الحالة والنتيجة، واعزل الاختبار عن قواعد البيانات أو الشبكة باستخدام fake أو mock مناسب.",
        "اختبر الحالات الطبيعية والمدخلات الحدّية والفشل. لا تختبر تفاصيل خاصة قد تتغير دون تأثير على المستخدم، ولا تجعل نجاح الاختبار يعتمد على ترتيب تنفيذه أو بيانات مشتركة قابلة للتغيير."
      ],
      "codeLabel": "ScoreTests.cs",
      "code": "public class ScoreTests\n{\n    [Theory]\n    [InlineData(70, 70)]\n    [InlineData(95, 95)]\n    public void ReturnsValidScore(int input, int expected)\n    {\n        Assert.Equal(expected, ScoreService.Validate(input));\n    }\n\n    [Fact]\n    public void RejectsOutOfRangeScore()\n    {\n        Assert.Throws<ArgumentOutOfRangeException>(() => ScoreService.Validate(120));\n    }\n}",
      "keyPoints": [
        "Fact لاختبار واحد وTheory لعدة بيانات لنفس السلوك.",
        "Assertions تتحقق من النتائج والاستثناءات.",
        "الاختبار المستقل لا يعتمد على ترتيب التشغيل."
      ],
      "exercise": "اكتب Theory لاختبار مجموعة درجات صحيحة وFact لرفض درجة خارج النطاق.",
      "quiz": {
        "question": "متى يكون Theory مناسبًا في xUnit؟",
        "options": [
          "عندما نريد اختبار السلوك نفسه مع عدة مجموعات بيانات",
          "عندما نريد منع الاختبارات من التشغيل",
          "عندما يكون التطبيق لا يحتوي دوال"
        ],
        "answer": 0,
        "explanation": "Theory وInlineData تسمح بإعادة تشغيل الاختبار مع قيم إدخال مختلفة."
      },
      "moduleId": "cs-m7",
      "stage": "تطبيق",
      "commonMistakes": [
        "وضع عدة حالات غير مترابطة في اختبار واحد.",
        "ربط اختبار الوحدة بقاعدة بيانات حقيقية دون ضرورة.",
        "تجاهل الحالات الحدودية."
      ]
    }
  ],
  "sql": [
    {
      "id": "sql-11",
      "title": "ACID وTransactions وعزل العمليات",
      "duration": "45–60 دقيقة",
      "objective": "فهم خصائص المعاملة واستخدام BEGIN وCOMMIT وROLLBACK لحماية العمليات متعددة الخطوات.",
      "explanation": [
        "Transaction تجمع عدة عمليات قاعدة بيانات كوحدة منطقية. خصائص ACID تصف الذرية والاتساق والعزل والاستمرارية، وتساعد على فهم ما يجب أن يحدث عند نجاح العملية أو فشل جزء منها.",
        "BEGIN يبدأ المعاملة وCOMMIT يثبت التغييرات وROLLBACK يتراجع عنها. إذا كانت العملية تنقل قيمة أو تنشئ مجموعة سجلات مترابطة، يجب أن تنجح الخطوات كلها أو لا يثبت أي منها.",
        "مستويات العزل تختلف في طريقة تعامل المعاملات المتزامنة مع القراءات والتحديثات. التفاصيل تختلف بين قواعد البيانات؛ افهم سلوك المحرك الذي تستخدمه ولا تفترض أن كل محرك يطبق التفاصيل نفسها."
      ],
      "codeLabel": "transfer.sql",
      "code": "BEGIN;\n\nUPDATE accounts SET balance = balance - 100\nWHERE id = 1 AND balance >= 100;\n\nUPDATE accounts SET balance = balance + 100\nWHERE id = 2;\n\nCOMMIT;\n-- Use ROLLBACK if validation or a required step fails.",
      "keyPoints": [
        "Transaction تجمع عمليات مترابطة كوحدة واحدة.",
        "COMMIT يثبت التغييرات وROLLBACK يتراجع عنها.",
        "تفاصيل مستويات العزل تختلف بين المحركات."
      ],
      "exercise": "اكتب معاملة تعليمية تنقل قيمة بين سجلين، وحدد شرطًا يمنع إتمام العملية إذا كان الرصيد غير كافٍ.",
      "quiz": {
        "question": "ما وظيفة ROLLBACK؟",
        "options": [
          "التراجع عن تغييرات المعاملة غير المثبتة",
          "تأكيد التغييرات نهائيًا",
          "إنشاء index تلقائي"
        ],
        "answer": 0,
        "explanation": "ROLLBACK يلغي التغييرات التي لم يتم تثبيتها بعد في المعاملة الحالية."
      },
      "moduleId": "sql-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "نسيان التراجع بعد فشل خطوة.",
        "تأكيد المعاملة قبل التأكد من شروط العمل.",
        "الخلط بين ACID ومستويات العزل."
      ]
    },
    {
      "id": "sql-12",
      "title": "Indexes وEXPLAIN وتحليل الاستعلام",
      "duration": "45–60 دقيقة",
      "objective": "فهم أثر الفهارس على القراءة والكتابة واستخدام خطة التنفيذ لتحديد فرص التحسين.",
      "explanation": [
        "Index بنية إضافية تساعد محرك قاعدة البيانات على الوصول إلى الصفوف وفق أعمدة أو تعبيرات معينة. يمكن أن تقلل تكلفة بعض عمليات القراءة والربط والترتيب، لكنها تستهلك مساحة وتزيد كلفة عمليات INSERT وUPDATE وDELETE.",
        "EXPLAIN يعرض خطة التنفيذ التي اختارها المحرك، وقد يبين scan أو index access وطريقة الربط وترتيب العمليات. بعض المحركات توفر EXPLAIN ANALYZE لتنفيذ الاستعلام وقياس خطواته الفعلية؛ استخدمه بحذر على بيئات الإنتاج.",
        "لا تضف فهرسًا لكل عمود. ابدأ باستعلام بطيء فعلي، وافحص شروط WHERE وJOIN وORDER BY وانتقائية الأعمدة، ثم قارن الأداء قبل التعديل وبعده باستخدام بيانات ممثلة."
      ],
      "codeLabel": "index-plan.sql",
      "code": "CREATE INDEX idx_enrollments_student\nON enrollments(student_id);\n\nEXPLAIN\nSELECT course_id, enrolled_at\nFROM enrollments\nWHERE student_id = 42\nORDER BY enrolled_at DESC;",
      "keyPoints": [
        "Index قد يسرع القراءة لكنه يضيف كلفة للمساحة والكتابة.",
        "EXPLAIN يساعد على فهم خطة التنفيذ.",
        "اختر الفهرس بناءً على استعلامات وقياسات فعلية."
      ],
      "exercise": "افحص خطة استعلام يستخدم شرطًا على student_id، ثم اقترح فهرسًا واكتب سبب الاختيار.",
      "quiz": {
        "question": "ما أثر إضافة index على جدول كثير الكتابة؟",
        "options": [
          "قد يزيد كلفة INSERT وUPDATE وDELETE",
          "يجعل كل عمليات الكتابة مجانية",
          "يحذف الحاجة إلى قيود البيانات"
        ],
        "answer": 0,
        "explanation": "الفهرس يحتاج إلى تحديث عند تغير البيانات، لذلك قد يحسن القراءة لكنه يضيف كلفة على الكتابة والتخزين."
      },
      "moduleId": "sql-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "إنشاء فهارس بلا مراجعة الاستعلامات.",
        "الاعتماد على EXPLAIN دون معرفة حجم البيانات.",
        "الاعتقاد أن index يحسن كل عملية تلقائيًا."
      ]
    }
  ],
  "php": [
    {
      "id": "php-11",
      "title": "PDO Transactions وإدارة الاتساق",
      "duration": "45–60 دقيقة",
      "objective": "تنفيذ عدة تغييرات مترابطة في قاعدة بيانات PHP داخل معاملة واحدة مع rollback عند الفشل.",
      "explanation": [
        "PDO تدعم beginTransaction وcommit وrollBack لإدارة المعاملة. استخدمها عندما تتكون العملية من أكثر من تغيير يجب أن يظل متسقًا، مثل إنشاء طلب وإضافة عناصره وتحديث حالة مرتبطة.",
        "ضع العمليات المترابطة داخل try، ونفذ commit بعد نجاح جميعها. عند وقوع exception، تحقق من وجود معاملة نشطة ثم نفذ rollback، وبعدها أعد رفع الخطأ أو حوله إلى استجابة مناسبة في طبقة التطبيق.",
        "المعاملة لا تغني عن قيود قاعدة البيانات أو التحقق من صلاحيات المستخدم. كذلك يجب معرفة سلوك محرك قاعدة البيانات والجداول المستخدمة؛ بعض الأنواع قد لا تشارك في transactional behavior بالطريقة المتوقعة."
      ],
      "codeLabel": "transaction.php",
      "code": "try {\n    $pdo->beginTransaction();\n    $order = $pdo->prepare('INSERT INTO orders (user_id) VALUES (:user_id)');\n    $order->execute(['user_id' => $userId]);\n    $item = $pdo->prepare('INSERT INTO order_items (order_id, product_id) VALUES (:order_id, :product_id)');\n    $item->execute(['order_id' => $pdo->lastInsertId(), 'product_id' => $productId]);\n    $pdo->commit();\n} catch (Throwable $error) {\n    if ($pdo->inTransaction()) $pdo->rollBack();\n    throw $error;\n}",
      "keyPoints": [
        "beginTransaction يبدأ المعاملة وcommit يثبتها.",
        "rollback يعيد الحالة عند الفشل قبل التثبيت.",
        "المعاملة تكمل القيود والتحقق ولا تستبدلها."
      ],
      "exercise": "نفّذ إنشاء سجل رئيسي وتفصيل تابع له داخل معاملة، واختبر فشل الخطوة الثانية.",
      "quiz": {
        "question": "متى يكون rollback مناسبًا؟",
        "options": [
          "عندما تفشل خطوة لازمة قبل تثبيت المعاملة",
          "بعد نجاح كل الخطوات وقبل commit دائمًا",
          "عند قراءة SELECT فقط في كل الحالات"
        ],
        "answer": 0,
        "explanation": "التراجع يلغي التغييرات غير المثبتة عندما لا تكتمل العملية المركبة كما هو مطلوب."
      },
      "moduleId": "php-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "تنفيذ commit قبل اكتمال جميع الخطوات.",
        "نسيان rollback عند exception.",
        "الاعتقاد أن transaction تحل محل التحقق والصلاحيات."
      ]
    },
    {
      "id": "php-12",
      "title": "Password Hashing وإدارة الجلسات",
      "duration": "45–60 دقيقة",
      "objective": "تخزين كلمات المرور باستخدام واجهات PHP المخصصة وفهم إعدادات الجلسات الأساسية.",
      "explanation": [
        "لا تخزن كلمات المرور كنص صريح ولا تستخدم خوارزمية hash سريعة عامة. password_hash ينشئ hash مخصصًا لتخزين كلمات المرور، وpassword_verify يتحقق من المدخلات لاحقًا دون حاجة إلى مقارنة نصوص أو كشف كلمة المرور.",
        "لا تفترض طول hash ثابتًا؛ استخدم عمودًا يناسب ناتج PASSWORD_DEFAULT المتغير مع الزمن. عند تسجيل الدخول، تحقق من النتيجة ثم جدد معرف الجلسة لتقليل مخاطر session fixation.",
        "استخدم HTTPS وخصائص cookie مثل Secure وHttpOnly وSameSite وفق طبيعة التطبيق. تحقق من الصلاحيات في كل طلب محمي، وأنهِ الجلسة عند تسجيل الخروج. لا تعد إعدادات الجلسة بديلًا عن حماية CSRF."
      ],
      "codeLabel": "auth-basics.php",
      "code": "$hash = password_hash($password, PASSWORD_DEFAULT);\n\nif (password_verify($submittedPassword, $hash)) {\n    session_regenerate_id(true);\n    $_SESSION['user_id'] = $userId;\n} else {\n    http_response_code(401);\n}\n\n// Configure secure cookie options before session_start().",
      "keyPoints": [
        "password_hash وpassword_verify هما الواجهتان المخصصتان لكلمات المرور.",
        "جدد معرف الجلسة بعد تسجيل الدخول.",
        "HTTPS وخصائص cookie والتحقق من الصلاحيات أجزاء مكملة."
      ],
      "exercise": "اكتب مسارًا تعليميًا لإنشاء hash والتحقق من كلمة المرور ثم تجديد معرف الجلسة بعد النجاح.",
      "quiz": {
        "question": "ما الدالة التي تتحقق من كلمة مرور مقابل hash محفوظ؟",
        "options": [
          "password_verify",
          "password_hash فقط",
          "md5"
        ],
        "answer": 0,
        "explanation": "password_verify تقارن قيمة كلمة المرور المدخلة بالـ hash الذي أنشأته واجهة التخزين."
      },
      "moduleId": "php-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "تخزين كلمة المرور كنص صريح.",
        "افتراض أن hash الناتج له طول ثابت دائمًا.",
        "نسيان تجديد معرف الجلسة بعد المصادقة."
      ]
    }
  ],
  "go": [
    {
      "id": "go-11",
      "title": "Context وTimeouts في خدمات Go",
      "duration": "45–60 دقيقة",
      "objective": "تمرير context بين طبقات التطبيق وإلغاء العمل عند انتهاء المهلة أو طلب المستدعي.",
      "explanation": [
        "context.Context يحمل deadline أو cancellation signal أو قيمًا مرتبطة بالطلب عبر حدود الدوال. في خدمات HTTP يكون request context نقطة البداية الطبيعية للعمل المرتبط بطلب المستخدم.",
        "استخدم context.WithTimeout لحد زمني واضح، ومرر context إلى عمليات الشبكة وقاعدة البيانات التي تدعمه. لا تخزن context في struct كحالة طويلة العمر؛ مرره عادة كأول parameter إلى الدوال التي تحتاجه.",
        "عندما ينتهي الطلب أو تلغى العملية، ينبغي أن تتوقف الأعمال التابعة له عند نقاط الإلغاء. لا تتجاهل context ولا تنشئ context.Background داخل كل دالة إذا كان ينبغي احترام إلغاء المستدعي."
      ],
      "codeLabel": "service.go",
      "code": "func loadCourse(ctx context.Context, id string) (Course, error) {\n    queryCtx, cancel := context.WithTimeout(ctx, 3*time.Second)\n    defer cancel()\n    return repository.FindByID(queryCtx, id)\n}\n\nfunc handler(w http.ResponseWriter, r *http.Request) {\n    course, err := loadCourse(r.Context(), r.URL.Query().Get(\"id\"))\n    if err != nil {\n        http.Error(w, \"Unable to load course\", http.StatusServiceUnavailable)\n        return\n    }\n    _ = json.NewEncoder(w).Encode(course)\n}",
      "keyPoints": [
        "Context يمرر الإلغاء والمهلة عبر حدود الدوال.",
        "مرر request.Context إلى العمل المرتبط بطلب HTTP.",
        "لا تخزن context كحالة طويلة العمر داخل struct."
      ],
      "exercise": "أضف timeout لعملية بحث في repository، وتأكد أن الدالة تحترم إلغاء الطلب.",
      "quiz": {
        "question": "لماذا نمرر r.Context() إلى طبقة الخدمة؟",
        "options": [
          "حتى يصل إلغاء الطلب ومهلته إلى العمليات التابعة",
          "لتحويل Query إلى JSON",
          "لإنشاء goroutine تلقائيًا"
        ],
        "answer": 0,
        "explanation": "request context يسمح للعمليات التابعة باحترام انتهاء الطلب أو إلغائه."
      },
      "moduleId": "go-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام context.Background داخل كل طبقة.",
        "تخزين context في struct طويل العمر.",
        "نسيان defer cancel عند إنشاء timeout context."
      ]
    },
    {
      "id": "go-12",
      "title": "Unit Tests وhttptest",
      "duration": "45–60 دقيقة",
      "objective": "اختبار handlers وخدمات Go باستخدام testing وhttptest دون تشغيل خادم فعلي أو الاعتماد على الشبكة.",
      "explanation": [
        "تدعم حزمة testing كتابة اختبارات table-driven عبر قائمة حالات وأسماء واضحة. هذا يقلل تكرار setup ويسمح بإضافة حالات إدخال ونتائج متوقعة جديدة بسهولة.",
        "حزمة httptest توفر ResponseRecorder لتسجيل استجابة handler وNewRequest لإنشاء طلب تجريبي. بذلك يمكن فحص status code وheaders وجسم الاستجابة دون فتح منفذ شبكة حقيقي.",
        "افصل منطق الخدمة عن طبقة HTTP حتى يمكن اختبارهما كل على حدة. استخدم fake dependency للتحكم في النجاح والفشل، ولا تربط اختبارات الوحدة بقاعدة بيانات حقيقية إلا إذا كانت اختبارات تكامل مقصودة."
      ],
      "codeLabel": "handler_test.go",
      "code": "func TestCourseHandler(t *testing.T) {\n    handler := newCourseHandler(fakeRepository{})\n    request := httptest.NewRequest(http.MethodGet, \"/courses/1\", nil)\n    response := httptest.NewRecorder()\n    handler.ServeHTTP(response, request)\n    if response.Code != http.StatusOK {\n        t.Fatalf(\"status = %d, want %d\", response.Code, http.StatusOK)\n    }\n}",
      "keyPoints": [
        "testing توفر أدوات اختبار عبر t.Errorf وt.Fatalf.",
        "httptest يختبر HTTP handlers دون خادم فعلي.",
        "fake dependencies تساعد على اختبار النجاح والفشل بصورة ثابتة."
      ],
      "exercise": "اكتب اختبارًا لـ HTTP handler يتحقق من status code وجسم JSON في حالة نجاح وفشل.",
      "quiz": {
        "question": "ما فائدة httptest.NewRecorder؟",
        "options": [
          "تسجيل استجابة handler لاختبارها دون خادم فعلي",
          "إنشاء قاعدة بيانات تجريبية",
          "تحويل الاختبار إلى benchmark"
        ],
        "answer": 0,
        "explanation": "ResponseRecorder يسجل status وheaders والجسم الناتج من handler داخل الاختبار."
      },
      "moduleId": "go-m7",
      "stage": "تطبيق",
      "commonMistakes": [
        "اختبار handler عبر خادم شبكة فعلي دون حاجة.",
        "عدم التحقق من جسم الاستجابة أو headers.",
        "استخدام اعتماديات حقيقية في اختبار وحدة معزول."
      ]
    }
  ],
  "rust": [
    {
      "id": "rust-11",
      "title": "Modules وVisibility في Rust",
      "duration": "40–55 دقيقة",
      "objective": "تنظيم كود Rust في وحدات وتحديد visibility والواجهات العامة بصورة واضحة.",
      "explanation": [
        "Modules تنظم أسماء الأنواع والدوال داخل crate وتقلل التصادم بين الأسماء. يمكن تعريف module داخل الملف أو توزيعها على ملفات منفصلة، ثم استخدام mod وuse لتنظيم الوصول.",
        "العناصر خاصة افتراضيًا ضمن قواعد Rust، ويمكن استخدام pub لإظهارها خارج نطاق الوحدة. لا تجعل كل شيء public؛ اترك التفاصيل الداخلية خاصة وقدم عمليات أو أنواعًا تمثل الواجهة المقصودة.",
        "عند بناء مكتبة، صمم public API مستقرة وصغيرة، واختبرها من منظور مستخدم خارجي. هذا يكشف اعتماديات داخلية قد لا تكون متاحة خارج crate ويجعل حدود المشروع أوضح."
      ],
      "codeLabel": "lib.rs",
      "code": "pub mod course {\n    pub struct Summary {\n        pub title: String,\n        completed: usize,\n    }\n    impl Summary {\n        pub fn new(title: String) -> Self {\n            Self { title, completed: 0 }\n        }\n        pub fn completed_count(&self) -> usize { self.completed }\n    }\n}",
      "keyPoints": [
        "Modules تنظم الأسماء والحدود داخل crate.",
        "العناصر خاصة افتراضيًا ويجب إظهار المطلوب فقط.",
        "public API صغيرة تجعل المكتبة أسهل للصيانة."
      ],
      "exercise": "قسّم برنامجًا إلى module باسم course، واجعل الحقول الداخلية خاصة مع methods للوصول المسموح.",
      "quiz": {
        "question": "ما السلوك الافتراضي لعناصر Rust داخل module؟",
        "options": [
          "خاصة ما لم تُعلن pub",
          "عامة دائمًا",
          "تُحذف عند الترجمة"
        ],
        "answer": 0,
        "explanation": "Rust تستخدم الخصوصية افتراضيًا، ويجب إعلان pub لإظهار العنصر خارج نطاقه."
      },
      "moduleId": "rust-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام pub لكل العناصر دون سبب.",
        "خلط mod وuse ودور كل منهما.",
        "اختبار المكتبة فقط من داخل الوحدة."
      ]
    },
    {
      "id": "rust-12",
      "title": "Rc وArc وInterior Mutability",
      "duration": "45–60 دقيقة",
      "objective": "فهم مشاركة الملكية عبر Rc وArc والتمييز بين RefCell وMutex عند الحاجة إلى تغيير داخلي مضبوط.",
      "explanation": [
        "Rust تجعل الملكية واضحة، لكن بعض التصاميم تحتاج مشاركة قيمة بين أكثر من مالك. Rc يسمح بتعداد المراجع ضمن خيط واحد، بينما Arc يوفر عدًا ذريًا مناسبًا للمشاركة بين خيوط متعددة.",
        "RefCell يطبق قواعد الاقتراض وقت التشغيل بدل الترجمة، ويسمح بالتغيير الداخلي ضمن single-threaded. Mutex يوفر حماية للتغيير المشترك بين الخيوط، ويجب استخدامه مع مراعاة احتمال الانتظار أو deadlock.",
        "لا تستخدم هذه الأنواع لمجرد تجاوز borrow checker. ابدأ بمحاولة تصميم ملكية أبسط، ثم اختر Rc أو Arc وRefCell أو Mutex عندما تكون المشاركة الفعلية مطلوبة. Arc وحده لا يجعل البيانات الداخلية قابلة للتعديل الآمن."
      ],
      "codeLabel": "shared-state.rs",
      "code": "use std::sync::{Arc, Mutex};\nuse std::thread;\n\nfn main() {\n    let total = Arc::new(Mutex::new(0));\n    let shared = Arc::clone(&total);\n    let worker = thread::spawn(move || {\n        let mut value = shared.lock().expect(\"lock poisoned\");\n        *value += 1;\n    });\n    worker.join().expect(\"worker failed\");\n    println!(\"{}\", *total.lock().expect(\"lock poisoned\"));\n}",
      "keyPoints": [
        "Rc لمشاركة الملكية ضمن خيط واحد.",
        "Arc لمشاركة الملكية بين خيوط متعددة.",
        "Mutex يحمي الحالة المشتركة القابلة للتعديل بين الخيوط."
      ],
      "exercise": "استخدم Arc<Mutex<i32>> في مثال صغير تشارك فيه مهمة thread واحدة تحديث قيمة مشتركة.",
      "quiz": {
        "question": "أي تركيب يناسب مشاركة قيمة قابلة للتعديل بين threads؟",
        "options": [
          "Arc<Mutex<T>>",
          "Rc<T> فقط",
          "RefCell<T> وحده بين الخيوط"
        ],
        "answer": 0,
        "explanation": "Arc يدير ملكية مشتركة آمنة عبر الخيوط، وMutex يزامن الوصول القابل للتعديل."
      },
      "moduleId": "rust-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام Rc بين threads.",
        "الاعتقاد أن Arc يجعل mutation آمنًا وحده.",
        "استخدام Mutex بلا حاجة ثم خلق تعقيد أو deadlocks."
      ]
    }
  ],
  "bash": [
    {
      "id": "bash-11",
      "title": "trap وCleanup للموارد المؤقتة",
      "duration": "40–55 دقيقة",
      "objective": "تنظيف الملفات والموارد المؤقتة عند خروج السكربت أو وقوع خطأ باستخدام trap.",
      "explanation": [
        "السكربت قد ينشئ ملفات مؤقتة أو مجلد عمل. إذا توقف بسبب خطأ أو إشارة، قد تبقى هذه الملفات وتسبب التباسًا لاحقًا. trap يسمح بتشغيل دالة تنظيف عند أحداث مثل EXIT أو INT أو TERM.",
        "أنشئ مجلدًا مؤقتًا باستخدام mktemp -d وخزن مساره في متغير، ثم اجعل cleanup تحذف المجلد المحدد فقط. اقتبس المسارات ولا تستخدم نمط حذف واسعًا يمكن أن يتوسع خارج المكان المقصود.",
        "لا تجعل trap يخفي سبب الخطأ أو يحذف ملفات المستخدم. اختبر مسار النجاح والفشل والإيقاف، واجعل التنظيف idempotent قدر الإمكان بحيث لا يسبب مشكلة إذا نفذ أكثر من مرة."
      ],
      "codeLabel": "cleanup.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\ntmp_dir=$(mktemp -d)\ncleanup() { rm -rf -- \"$tmp_dir\"; }\ntrap cleanup EXIT\n\nprintf 'Working in %s\\n' \"$tmp_dir\"\nprintf 'temporary data\\n' > \"$tmp_dir/result.txt\"\ncat \"$tmp_dir/result.txt\"",
      "keyPoints": [
        "trap يربط دالة تنظيف بحدث خروج أو إشارة.",
        "استخدم mktemp لإنشاء مسار مؤقت فريد.",
        "احذف المسار الذي أنشأته فقط وبعد التحقق منه."
      ],
      "exercise": "اكتب سكربتًا ينشئ مجلدًا مؤقتًا ويكتب ملفًا داخله ثم ينظفه عند الخروج الطبيعي أو الفشل.",
      "quiz": {
        "question": "ما وظيفة trap cleanup EXIT؟",
        "options": [
          "تشغيل cleanup عند خروج السكربت",
          "تشغيل السكربت مرة كل ساعة",
          "منع أي استثناء"
        ],
        "answer": 0,
        "explanation": "حدث EXIT ينفذ handler المسجل عند انتهاء shell script."
      },
      "moduleId": "bash-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام rm -rf على مسار غير متحقق منه.",
        "عدم اقتباس مسار المجلد المؤقت.",
        "اختبار مسار النجاح فقط وتجاهل الإشارات والفشل."
      ]
    },
    {
      "id": "bash-12",
      "title": "Parameter Expansion وArrays",
      "duration": "40–55 دقيقة",
      "objective": "استخدام توسعات Bash لمعالجة النصوص والمصفوفات وتمرير الوسائط دون فقدان الحدود بين الكلمات.",
      "explanation": [
        "Parameter expansion توفر عمليات على المتغيرات مثل القيمة الافتراضية واستخراج جزء من النص وحذف بادئة أو لاحقة. استخدمها بدل استدعاء أمر خارجي في كل عملية نصية بسيطة عندما يكون ذلك أوضح.",
        "المصفوفات indexed arrays تحفظ عناصر منفصلة. استخدم \"${array[@]}\" لتمرير كل عنصر كوسيط مستقل، بينما \"${array[*]}\" داخل سياق الاقتباس يجمع العناصر في كلمة واحدة غالبًا. فهم الفرق مهم عند وجود مسافات داخل العنصر.",
        "تعامل مع الوسائط عبر $@ و$# و$1 وما بعدها، واقتبس expansions التي قد تحتوي مسافات. لا تبنِ command string ثم تمرره إلى eval؛ احتفظ بالوسائط في arrays حتى لا تتحول البيانات إلى أوامر."
      ],
      "codeLabel": "arguments.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nfiles=(\"report one.txt\" \"report two.txt\")\nfor file in \"${files[@]}\"; do\n  printf 'File: %s\\n' \"$file\"\ndone\n\nname=${1:-guest}\nupper=${name^^}\nprintf 'Welcome, %s\\n' \"$upper\"",
      "keyPoints": [
        "Parameter expansion توفر معالجة نصية مدمجة.",
        "\"${array[@]}\" يحافظ على العناصر كوسائط منفصلة.",
        "اقتبس المتغيرات والوسائط لتجنب word splitting غير المقصود."
      ],
      "exercise": "أنشئ مصفوفة مسارات تحتوي مسافات، ومررها إلى حلقة تطبع كل مسار كسطر منفصل.",
      "quiz": {
        "question": "ما الفرق العملي بين \"${array[@]}\" و\"${array[*]}\" داخل الاقتباس؟",
        "options": [
          "الأولى تحافظ على كل عنصر كوسيط مستقل والثانية تجمع العناصر في كلمة واحدة",
          "لا يوجد أي فرق في كل السياقات",
          "الأولى تحذف المسافات من العناصر"
        ],
        "answer": 0,
        "explanation": "داخل الاقتباس، @ تحافظ على حدود العناصر، بينما * تجمعها في كلمة واحدة مفصولة بأول حرف من IFS."
      },
      "moduleId": "bash-m2",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام ${array[*]} بدل @ عند تمرير arguments.",
        "نسيان اقتباس توسعات المتغيرات.",
        "استخدام eval لمعالجة قائمة وسائط."
      ]
    }
  ]
}

export const phaseFourLessons: Record<string, LanguageLesson[]> = Object.fromEntries(
  Object.entries(lessonDrafts).map(([courseId, lessons]) => [courseId, lessons.map(completeLesson)]),
)
