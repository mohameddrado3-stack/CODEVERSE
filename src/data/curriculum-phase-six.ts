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
      "id": "html-14",
      "title": "Audio وVideo وCaptions في HTML",
      "duration": "40–55 دقيقة",
      "objective": "إضافة وسائط صوت وفيديو باستخدام عناصر HTML الأصلية وتوفير بدائل نصية وترجمات مناسبة.",
      "explanation": [
        "عنصرا audio وvideo يقدمان مشغلات وسائط أصلية في المتصفح. استخدم controls عندما يحتاج المستخدم إلى التحكم بالتشغيل، واختر preload وفق الحاجة بدل تحميل الوسائط كاملة تلقائيًا.",
        "عنصر track يضيف ترجمات أو captions للفيديو، ويجب تحديد kind وsrclang وlabel بصورة صحيحة. captions تساعد المستخدم على فهم الحوار والأصوات المهمة، بينما transcripts توفر بديلًا نصيًا كاملًا عندما يناسب المحتوى.",
        "لا تجعل تشغيل الصوت تلقائيًا مفاجئًا، واختبر الوسائط على الهاتف والاتصالات البطيئة. قدم نصًا بديلًا أو وصفًا مناسبًا عند تعذر تشغيل الملف، وتأكد من أن التحكم متاح بلوحة المفاتيح."
      ],
      "codeLabel": "media.html",
      "code": "<video controls width=\"720\" preload=\"metadata\" poster=\"lesson-cover.jpg\">\n  <source src=\"lesson.mp4\" type=\"video/mp4\">\n  <track\n    src=\"captions-ar.vtt\"\n    kind=\"captions\"\n    srclang=\"ar\"\n    label=\"العربية\"\n    default>\n  متصفحك لا يدعم تشغيل الفيديو.\n</video>\n\n<audio controls preload=\"none\">\n  <source src=\"intro.ogg\" type=\"audio/ogg\">\n  <source src=\"intro.mp3\" type=\"audio/mpeg\">\n  متصفحك لا يدعم تشغيل الصوت.\n</audio>",
      "keyPoints": [
        "controls يوفر تحكمًا أصليًا في الوسائط.",
        "track يضيف captions أو subtitles بملف WebVTT.",
        "اختر preload وتجنب التشغيل التلقائي المفاجئ."
      ],
      "exercise": "أضف فيديو تعليميًا مع captions عربية ونص بديل، واختبر تشغيله على شاشة صغيرة.",
      "quiz": {
        "question": "ما الاستخدام الأساسي لعنصر track داخل video؟",
        "options": [
          "إضافة مسارات ترجمة أو captions",
          "تغيير سرعة الشبكة",
          "حفظ الفيديو في قاعدة البيانات"
        ],
        "answer": 0,
        "explanation": "track يربط ملفًا نصيًا مثل WebVTT بمسار ترجمة أو captions أو وصف."
      },
      "moduleId": "html-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "إهمال captions للفيديو الذي يحتوي حوارًا مهمًا.",
        "استخدام autoplay بلا حاجة أو تحكم واضح.",
        "اختيار preload ثقيل دون مراعاة الاتصال."
      ]
    },
    {
      "id": "html-15",
      "title": "Metadata وResource Hints",
      "duration": "40–55 دقيقة",
      "objective": "إعداد metadata الأساسية للصفحة وفهم resource hints التي قد تساعد المتصفح في تحميل الموارد.",
      "explanation": [
        "metadata داخل head تصف الصفحة للمتصفح ومحركات البحث ومشاركة الروابط. title يجب أن يكون محددًا لكل صفحة، وdescription يلخص محتواها بصدق، وviewport يساعد على ضبط العرض على الأجهزة المختلفة.",
        "resource hints مثل preconnect وpreload وprefetch توجه المتصفح إلى موارد قد يحتاجها. preload مناسب لمورد حرج معروف تحتاجه الصفحة الحالية، بينما prefetch يمكن أن يساعد في مورد متوقع لصفحة لاحقة.",
        "لا تضف hints عشوائيًا؛ قد تستهلك اتصالات وذاكرة بلا فائدة. تحقق من أثرها بأدوات Network وPerformance، وتأكد أن crossorigin وas وtype مضبوطة عندما يتطلب المورد ذلك."
      ],
      "codeLabel": "page-head.html",
      "code": "<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>تعلم JavaScript | CODEVERSE</title>\n  <meta name=\"description\" content=\"مسار تدريبي لتعلم JavaScript خطوة بخطوة.\">\n  <link rel=\"preconnect\" href=\"https://fonts.example.com\" crossorigin>\n  <link rel=\"preload\" href=\"/fonts/arabic.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n</head>",
      "keyPoints": [
        "title وdescription يجب أن يصفا الصفحة بدقة.",
        "preload للمورد الحرج المستخدم في الصفحة الحالية.",
        "اختبر أثر resource hints بدل إضافتها عشوائيًا."
      ],
      "exercise": "جهز head لصفحة درس بعنوان ووصف مناسبين، ثم استخدم preload لخط حرج وتحقق من طلبه في Network.",
      "quiz": {
        "question": "متى يكون preload اختيارًا مناسبًا؟",
        "options": [
          "عندما يكون المورد حرجًا ومعروفًا أن الصفحة الحالية تحتاجه مبكرًا",
          "لكل صورة في كل الصفحات",
          "لمنع المتصفح من تحميل CSS"
        ],
        "answer": 0,
        "explanation": "preload يوجه المتصفح إلى مورد حرج تحتاجه الصفحة الحالية، ويجب استخدامه باعتدال."
      },
      "moduleId": "html-m2",
      "stage": "تطبيق",
      "commonMistakes": [
        "تكرار title وdescription نفسها في كل الصفحات.",
        "preload لموارد لا تستخدمها الصفحة.",
        "نسيان خصائص المورد مثل as وcrossorigin."
      ]
    }
  ],
  "css": [
    {
      "id": "css-14",
      "title": "Responsive Typography وclamp()",
      "duration": "40–55 دقيقة",
      "objective": "إنشاء أحجام كتابة مرنة تتكيف مع مساحة العرض دون فقدان حدود القراءة.",
      "explanation": [
        "التصميم المرن لا يعني جعل النص صغيرًا جدًا على الهاتف وكبيرًا جدًا على الشاشة الواسعة. يمكن استخدام clamp(min, preferred, max) لتحديد قيمة تزداد تدريجيًا ضمن حدين واضحين.",
        "الوحدات مثل rem ترتبط بحجم الخط الأساسي، بينما vw تتأثر بعرض viewport. مزج قيمة نسبية مع حدود ثابتة يسمح بتدرج بصري معقول، لكن يجب اختبار التكبير وتفضيلات المستخدم.",
        "Typography الجيدة تشمل line-height وعرض السطر وطول الفقرة والتباين، وليس حجم الخط فقط. احرص أن يبقى النص مقروءًا عند تكبير الصفحة، ولا تمنع zoom عبر إعدادات viewport."
      ],
      "codeLabel": "fluid-type.css",
      "code": "html { font-size: 100%; }\n\n.page-title {\n  font-size: clamp(2rem, 1.2rem + 3vw, 3.5rem);\n  line-height: 1.15;\n}\n\n.article-copy {\n  max-width: 68ch;\n  font-size: clamp(1rem, .95rem + .25vw, 1.15rem);\n  line-height: 1.75;\n}",
      "keyPoints": [
        "clamp تحدد قيمة دنيا ومرنة وعليا.",
        "rem وvw تؤثران بطرق مختلفة في القياس.",
        "اختبر التكبير وعرض السطر وline-height."
      ],
      "exercise": "أنشئ نظام عناوين ونصوص باستخدام clamp مع حدود تحافظ على القراءة في الهاتف وسطح المكتب.",
      "quiz": {
        "question": "ما الذي تضمنه clamp(min, preferred, max)؟",
        "options": [
          "إبقاء القيمة ضمن حد أدنى وأقصى مع قيمة مرنة",
          "تثبيت القيمة على preferred دائمًا",
          "حذف القيمة عند صغر الشاشة"
        ],
        "answer": 0,
        "explanation": "clamp تختار القيمة المفضلة لكنها لا تسمح بتجاوز الحدين الأدنى والأقصى."
      },
      "moduleId": "css-m2",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام vw فقط دون حدود.",
        "تجاهل line-height وعرض السطر.",
        "منع المستخدم من تكبير النص."
      ]
    },
    {
      "id": "css-15",
      "title": "Feature Queries وFallbacks",
      "duration": "40–55 دقيقة",
      "objective": "استخدام @supports لتقديم تحسينات تدريجية مع الحفاظ على تصميم أساسي يعمل عند غياب دعم ميزة.",
      "explanation": [
        "Progressive enhancement يعني تقديم أساس صالح أولًا ثم إضافة تحسينات عندما يدعمها المتصفح. @supports تسمح بتطبيق قواعد عندما يعرف المتصفح خاصية أو قيمة CSS معينة.",
        "ضع القاعدة الأساسية خارج @supports، ثم أضف التحسين داخلها. هذا يمنع اعتماد الواجهة بالكامل على خاصية حديثة دون بديل، ويسهل اختبار التصميم في بيئات مختلفة.",
        "اختبار @supports لا يضمن أن الميزة تعمل بلا عيوب في كل حالة؛ هو يختبر تعرف المتصفح على التصريح. اختبر السلوك الفعلي والأداء وإمكانية الوصول في المتصفحات المستهدفة."
      ],
      "codeLabel": "supports.css",
      "code": ".course-card {\n  display: flex;\n  gap: 1rem;\n}\n\n@supports (display: grid) {\n  .course-card {\n    display: grid;\n    grid-template-columns: 8rem 1fr;\n  }\n}\n\n@supports (backdrop-filter: blur(12px)) {\n  .glass-panel { backdrop-filter: blur(12px); }\n}",
      "keyPoints": [
        "ابدأ بتصميم أساسي ثم أضف التحسينات.",
        "@supports تختبر تعرف المتصفح على تصريح CSS.",
        "اختبر السلوك الفعلي ولا تعتمد على feature query وحدها."
      ],
      "exercise": "أضف تخطيطًا أساسيًا بـ flex ثم تحسينًا بـ grid داخل @supports، واختبر fallback.",
      "quiz": {
        "question": "ما الهدف من progressive enhancement؟",
        "options": [
          "تقديم تجربة أساسية صالحة ثم إضافة تحسينات مدعومة",
          "منع المتصفحات القديمة من عرض الصفحة",
          "استخدام أحدث خاصية في كل عنصر"
        ],
        "answer": 0,
        "explanation": "التحسين التدريجي يحافظ على الوظائف الأساسية ثم يحسنها عندما تتوفر ميزات أحدث."
      },
      "moduleId": "css-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "وضع كل التصميم داخل @supports دون fallback.",
        "اعتبار التعرف على الخاصية دليلًا على جودة التجربة.",
        "إهمال المتصفحات والأجهزة المستهدفة."
      ]
    }
  ],
  "javascript": [
    {
      "id": "js-17",
      "title": "Event Loop وMicrotasks وMacrotasks",
      "duration": "45–60 دقيقة",
      "objective": "فهم ترتيب تنفيذ المهام في JavaScript والتمييز بين microtasks ومهام event loop الأخرى.",
      "explanation": [
        "JavaScript في بيئة المتصفح تنفذ جزءًا من العمل على main thread، وتستخدم event loop لتنظيم المهام عندما يفرغ call stack. عمليات مثل timers وواجهات الشبكة تتفاعل مع طوابير مختلفة وفق قواعد المنصة.",
        "Promise callbacks وqueueMicrotask تنفذ ضمن microtask queue بعد انتهاء المهمة الحالية وقبل الانتقال عادة إلى مهمة أخرى ورسم لاحق. setTimeout يضيف callback إلى task queue ولا يضمن تنفيذها بالمللي ثانية المحددة إذا كان الخيط مشغولًا.",
        "فهم الترتيب يساعد في تشخيص تحديثات الواجهة والتوقيت، لكنه لا يبرر الاعتماد على ترتيب عشوائي بين عمليات غير مترابطة. اكتب كودًا يعبر عن الاعتماد باستخدام await أو promises بدل افتراض توقيت ثابت."
      ],
      "codeLabel": "event-loop.js",
      "code": "console.log(\"A\");\n\nsetTimeout(() => console.log(\"B - task\"), 0);\n\nPromise.resolve().then(() => console.log(\"C - microtask\"));\nqueueMicrotask(() => console.log(\"D - microtask\"));\n\nconsole.log(\"E\");\n// Typical order: A, E, C, D, B",
      "keyPoints": [
        "المهمة الحالية تنتهي قبل تنفيذ callbacks المؤجلة.",
        "Promise callbacks وqueueMicrotask تدخل طابور microtasks.",
        "setTimeout لا يضمن توقيتًا دقيقًا للتنفيذ."
      ],
      "exercise": "توقع ترتيب مجموعة callbacks تجمع Promise وqueueMicrotask وsetTimeout، ثم شغل المثال وقارن الترتيب.",
      "quiz": {
        "question": "متى تنفذ microtasks عادة؟",
        "options": [
          "بعد انتهاء المهمة الحالية وقبل الانتقال لمهمة لاحقة",
          "قبل أول سطر في الملف",
          "بعد إغلاق المتصفح فقط"
        ],
        "answer": 0,
        "explanation": "يتم تفريغ microtask queue عند نقاطها المحددة في event loop بعد انتهاء المهمة الحالية."
      },
      "moduleId": "js-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "افتراض أن setTimeout(..., 0) يعمل فورًا.",
        "الخلط بين call stack وtask queue.",
        "الاعتماد على توقيت بدل توضيح ترتيب الاعتماديات."
      ]
    },
    {
      "id": "js-18",
      "title": "IndexedDB والتخزين المنظم في المتصفح",
      "duration": "45–60 دقيقة",
      "objective": "فهم IndexedDB كقاعدة بيانات محلية غير متزامنة للبيانات المنظمة داخل المتصفح.",
      "explanation": [
        "IndexedDB تخزن كائنات منظمة داخل object stores، وتدعم فهارس ومعاملات وعمليات غير متزامنة. تناسب بيانات أكبر أو أكثر تنظيمًا من localStorage، خاصة عندما لا تريد حجب main thread أثناء القراءة والكتابة.",
        "تتضمن دورة الاستخدام فتح قاعدة البيانات وتحديد version وإنشاء stores أو indexes داخل onupgradeneeded. بعد ذلك تنشئ transaction على store وتنفذ عمليات مثل get وput وdelete.",
        "خطط لترحيل schema بين الإصدارات، وتعامل مع رفض التخزين أو حذف المستخدم للبيانات. IndexedDB ليست مكانًا لتخزين أسرار حساسة؛ أي شيفرة تعمل ضمن أصل الصفحة قد تصل إلى البيانات."
      ],
      "codeLabel": "indexeddb.js",
      "code": "const request = indexedDB.open(\"CodeverseLocal\", 1);\n\nrequest.onupgradeneeded = () => {\n  const db = request.result;\n  if (!db.objectStoreNames.contains(\"notes\")) {\n    db.createObjectStore(\"notes\", { keyPath: \"id\" });\n  }\n};\n\nrequest.onsuccess = () => {\n  const db = request.result;\n  const tx = db.transaction(\"notes\", \"readwrite\");\n  tx.objectStore(\"notes\").put({ id: \"n1\", title: \"First note\" });\n};",
      "keyPoints": [
        "IndexedDB غير متزامنة وتدعم بيانات منظمة وفهارس.",
        "تغيير schema يكون عبر version وonupgradeneeded.",
        "خطط للترحيل والنسخ الاحتياطي ولا تخزن أسرارًا فيها."
      ],
      "exercise": "افتح قاعدة بيانات محلية بإصدار أول، وأنشئ store للملاحظات واكتب سجلًا ثم اقرأه.",
      "quiz": {
        "question": "ما الفرق العملي بين IndexedDB وlocalStorage؟",
        "options": [
          "IndexedDB قاعدة بيانات غير متزامنة تدعم بيانات منظمة وفهارس",
          "localStorage يدعم معاملات متعددة الجداول",
          "IndexedDB تخزن CSS فقط"
        ],
        "answer": 0,
        "explanation": "IndexedDB توفر object stores ومعاملات وعمليات غير متزامنة، بينما localStorage تخزن نصوصًا بمفاتيح بسيطة."
      },
      "moduleId": "js-m8",
      "stage": "متقدم",
      "commonMistakes": [
        "تجاهل version migrations.",
        "عدم التعامل مع أخطاء open أو transaction.",
        "الاعتقاد أن التخزين المحلي مكان آمن للأسرار."
      ]
    }
  ],
  "typescript": [
    {
      "id": "ts-15",
      "title": "satisfies وconst Assertions",
      "duration": "40–55 دقيقة",
      "objective": "استخدام satisfies وas const للحفاظ على استنتاجات دقيقة مع التحقق من مطابقة عقد نوعي.",
      "explanation": [
        "as const يحافظ على القيم literal ويجعل خصائص الكائن أو عناصر tuple للقراءة فقط على المستوى النوعي. يفيد عندما تمثل البيانات إعدادات ثابتة أو خرائط قيم محددة.",
        "satisfies يتحقق من أن التعبير يطابق نوعًا مطلوبًا دون إجبار القيمة كلها على أن تصبح النوع العام نفسه. لذلك يمكن الحفاظ على inference مفيد مع ضمان أن الشكل يتوافق مع العقد.",
        "هذه الأدوات لا تغير البيانات وقت التشغيل ولا تجعل الكائن immutable فعليًا في JavaScript. استخدمها لتقوية النمذجة الساكنة، ولا تخلط بين readonly في النوع والحماية من تعديل البيانات من مراجع أخرى."
      ],
      "codeLabel": "config.ts",
      "code": "type ThemeName = \"light\" | \"dark\";\ntype ThemeConfig = { background: string; foreground: string };\n\nconst themes = {\n  light: { background: \"#fff\", foreground: \"#172033\" },\n  dark: { background: \"#111827\", foreground: \"#f9fafb\" },\n} as const satisfies Record<ThemeName, ThemeConfig>;\n\nconst activeTheme = themes.dark;",
      "keyPoints": [
        "as const يحافظ على literal types ويضيف readonly نوعيًا.",
        "satisfies يتحقق من العقد مع الاحتفاظ باستنتاج النوع.",
        "لا توفر هذه الأدوات immutability وقت التشغيل."
      ],
      "exercise": "عرّف خريطة إعدادات لثيمات light وdark باستخدام as const وsatisfies، وتأكد من رفض مفتاح ناقص.",
      "quiz": {
        "question": "ما الميزة التي يقدمها satisfies غالبًا؟",
        "options": [
          "التحقق من مطابقة النوع مع الحفاظ على inference المحدد",
          "تحويل الكائن إلى JSON تلقائيًا",
          "تنفيذ validation وقت التشغيل"
        ],
        "answer": 0,
        "explanation": "satisfies يختبر توافق التعبير مع نوع دون فرض نوع واسع على القيمة نفسها."
      },
      "moduleId": "ts-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "اعتبار as const حماية وقت التشغيل.",
        "استخدام type assertion بدل التحقق عبر satisfies.",
        "توسيع الأنواع أكثر من اللازم وفقدان literal inference."
      ]
    },
    {
      "id": "ts-16",
      "title": "Generic Constraints وFunction Overloads",
      "duration": "45–60 دقيقة",
      "objective": "تصميم دوال عامة بقيود واضحة واستخدام overloads عندما تختلف علاقة المدخلات بالمخرجات.",
      "explanation": [
        "Generic function تسمح باستخدام نوع متغير T مع الحفاظ على العلاقة بين مدخلاتها ومخرجاتها. عندما تحتاج الدالة إلى خاصية محددة من T، استخدم extends مع عقد يصف هذه الخاصية بدل افتراض وجودها.",
        "Function overloads تقدم عدة تواقيع استدعاء للمستهلك ثم implementation واحدة تحققها كلها. استخدمها عندما تؤثر تركيبة المدخلات في نوع القيمة المرجعة، واجعل التواقيع متسقة مع التنفيذ.",
        "لا تكثر overloads لمجرد حالات بسيطة يمكن تمثيلها بunion أو generic أو discriminated union. اختر أبسط عقد يستطيع المستخدم فهمه، واختبر الأنواع التي يجب قبولها أو رفضها."
      ],
      "codeLabel": "generic-functions.ts",
      "code": "type Identified = { id: string };\n\nfunction indexById<T extends Identified>(items: T[]): Map<string, T> {\n  return new Map(items.map(item => [item.id, item]));\n}\n\nfunction parseValue(value: string): number;\nfunction parseValue(value: number): number;\nfunction parseValue(value: string | number): number {\n  return typeof value === \"number\" ? value : Number(value);\n}",
      "keyPoints": [
        "extends يحدد خصائص النوع العام المطلوبة.",
        "overloads تعرض عدة تواقيع لimplementation واحدة.",
        "اختر overload أو union بحسب وضوح عقد الاستخدام."
      ],
      "exercise": "اكتب دالة عامة تفهرس عناصرًا لها id، ثم أضف overload لدالة تحويل تقبل string أو number.",
      "quiz": {
        "question": "ما فائدة T extends Identified؟",
        "options": [
          "اشتراط وجود id في الأنواع المقبولة مع الحفاظ على بقية خصائص T",
          "حذف كل خصائص T عدا id",
          "تحويل T إلى string"
        ],
        "answer": 0,
        "explanation": "القيد يضمن وجود الخصائص التي تحتاجها الدالة دون فقدان بقية المعلومات النوعية للعنصر."
      },
      "moduleId": "ts-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام generic دون وجود علاقة نوعية حقيقية.",
        "كتابة overload لا يطابق implementation.",
        "تقييد T أكثر من حاجة الدالة."
      ]
    }
  ],
  "python": [
    {
      "id": "py-13",
      "title": "pathlib وLogging لإدارة الملفات والتشخيص",
      "duration": "45–60 دقيقة",
      "objective": "استخدام pathlib للمسارات وlogging لتسجيل أحداث التطبيق بدل الاعتماد على طباعة عشوائية.",
      "explanation": [
        "pathlib توفر كائنات Path للتعامل مع المسارات بطريقة مستقلة نسبيًا عن تفاصيل الفواصل بين الأنظمة. يمكنك تركيب المسارات باستخدام / والتحقق من وجود الملفات وقراءة المحتوى بصورة أوضح.",
        "logging تقدم مستويات مثل DEBUG وINFO وWARNING وERROR وCRITICAL. عوضًا عن print في تطبيق طويل العمر، استخدم logger حتى يمكن التحكم في مستوى الرسائل ووجهتها وتنسيقها.",
        "لا تسجل كلمات مرور أو رموز وصول أو بيانات شخصية حساسة. أضف سياقًا كافيًا لتشخيص الخطأ دون تسريب معلومات، واستخدم exception logging عندما تحتاج stack trace في بيئة التطوير."
      ],
      "codeLabel": "files_and_logs.py",
      "code": "from pathlib import Path\nimport logging\n\nlogging.basicConfig(level=logging.INFO)\nlogger = logging.getLogger(__name__)\n\nreport = Path(\"reports\") / \"summary.txt\"\nreport.parent.mkdir(parents=True, exist_ok=True)\n\ntry:\n    report.write_text(\"Course summary\", encoding=\"utf-8\")\n    logger.info(\"Report saved to %s\", report)\nexcept OSError:\n    logger.exception(\"Could not save report\")",
      "keyPoints": [
        "Path يبني المسارات ويتعامل معها بطريقة أوضح.",
        "logging يوفر مستويات ووجهات قابلة للضبط.",
        "لا تسجل أسرارًا أو بيانات حساسة في السجلات."
      ],
      "exercise": "أنشئ مجلد تقارير باستخدام pathlib، واحفظ ملفًا مع تسجيل نجاح أو فشل العملية.",
      "quiz": {
        "question": "ما الفائدة من استخدام logging بدل print في تطبيق أكبر؟",
        "options": [
          "إدارة مستويات السجل ووجهته وتنسيقه",
          "تشفير كل رسائل البرنامج",
          "منع كل الاستثناءات"
        ],
        "answer": 0,
        "explanation": "logging يتيح التحكم في مستوى الرسائل والوجهات والتنسيق، ما يسهل التشخيص والصيانة."
      },
      "moduleId": "py-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "تسجيل أسرار أو بيانات شخصية.",
        "استخدام مسارات نصية ثابتة غير مناسبة لكل نظام.",
        "ابتلاع OSError دون توثيق أو معالجة."
      ]
    },
    {
      "id": "py-14",
      "title": "Asyncio والمهام غير المتزامنة",
      "duration": "45–60 دقيقة",
      "objective": "فهم event loop واستخدام async وawait لتنسيق عمليات I/O غير المتزامنة.",
      "explanation": [
        "async def تنشئ coroutine function، واستدعاؤها يعيد coroutine object لا ينفذ العمل كاملًا فورًا. يجب تشغيله ضمن event loop باستخدام أدوات مثل asyncio.run أو تضمينه في مهمة أخرى.",
        "await يسمح للـ coroutine بالتنازل عن التنفيذ أثناء انتظار عملية غير متزامنة، حتى يستطيع event loop تشغيل مهمة أخرى جاهزة. asyncio.gather يجمع عدة عمليات مستقلة وينتظر نتائجها وفق سياسة التعامل مع الأخطاء.",
        "asyncio مفيد غالبًا للـ I/O وليس لتسريع حسابات CPU الثقيلة تلقائيًا. لا تستخدم time.sleep داخل coroutine لأنه يحجب event loop؛ استخدم asyncio.sleep أو واجهة غير متزامنة مناسبة."
      ],
      "codeLabel": "async_tasks.py",
      "code": "import asyncio\n\nasync def load_course(course_id):\n    await asyncio.sleep(0.1)  # Represents asynchronous I/O\n    return {\"id\": course_id, \"title\": \"Web Basics\"}\n\nasync def main():\n    results = await asyncio.gather(\n        load_course(\"c1\"),\n        load_course(\"c2\")\n    )\n    print(results)\n\nasyncio.run(main())",
      "keyPoints": [
        "async def تنتج coroutine function.",
        "await يتيح للـ event loop تشغيل مهام أخرى أثناء الانتظار.",
        "تجنب حجب event loop بعمليات blocking."
      ],
      "exercise": "اكتب دالتين async مستقلتين، وشغلهما باستخدام gather وقارن ذلك بتشغيلهما بالتتابع.",
      "quiz": {
        "question": "لماذا يعد time.sleep غير مناسب داخل coroutine؟",
        "options": [
          "لأنه يحجب event loop بدل السماح لمهام أخرى بالتقدم",
          "لأنه يعيد Promise",
          "لأنه لا يقبل أرقامًا"
        ],
        "answer": 0,
        "explanation": "time.sleep يوقف الخيط الحالي، بينما asyncio.sleep يسمح للـ event loop بجدولة مهام أخرى."
      },
      "moduleId": "py-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "استدعاء coroutine دون await أو جدولة.",
        "استخدام time.sleep داخل async function.",
        "اعتبار asyncio طريقة لتسريع كل حساب CPU."
      ]
    }
  ],
  "java": [
    {
      "id": "java-13",
      "title": "JDBC وPrepared Statements",
      "duration": "45–60 دقيقة",
      "objective": "الاتصال بقاعدة بيانات من Java باستخدام JDBC وفصل القيم عن نص SQL عبر PreparedStatement.",
      "explanation": [
        "JDBC واجهة Java للتعامل مع قواعد البيانات عبر Connection وPreparedStatement وResultSet. الاتصال يمثل جلسة مع قاعدة البيانات، والاستعلام المجهز ينفذ SQL مع تمرير القيم منفصلة.",
        "استخدم placeholders مثل ? ثم setString أو setInt لتعيين القيم. لا تدمج مدخلات المستخدم في SQL string؛ أسماء الجداول والأعمدة لا تمر عادة كقيم parameters، لذا يجب اختيارها من قائمة سماح ثابتة عند الحاجة.",
        "أغلق Connection وStatement وResultSet عبر try-with-resources. في التطبيق الفعلي، راجع إعدادات الاتصال وإدارة الاعتماديات ولا تضع كلمات المرور داخل المستودع."
      ],
      "codeLabel": "CourseRepository.java",
      "code": "String sql = \"SELECT id, title FROM courses WHERE category = ?\";\n\ntry (Connection connection = dataSource.getConnection();\n     PreparedStatement statement = connection.prepareStatement(sql)) {\n    statement.setString(1, category);\n    try (ResultSet result = statement.executeQuery()) {\n        while (result.next()) {\n            System.out.println(result.getString(\"title\"));\n        }\n    }\n}",
      "keyPoints": [
        "JDBC توفر واجهات الاتصال والاستعلام.",
        "PreparedStatement يفصل القيم عن صياغة SQL.",
        "try-with-resources يغلق موارد الاتصال والاستعلام."
      ],
      "exercise": "اكتب استعلام قراءة يستخدم PreparedStatement وplaceholder لفئة دورة، ثم اقرأ النتائج باستخدام ResultSet.",
      "quiz": {
        "question": "ما فائدة PreparedStatement مقارنة بدمج النصوص في SQL؟",
        "options": [
          "تمرير القيم منفصلة عن صياغة SQL",
          "تشفير قاعدة البيانات بالكامل",
          "حذف الحاجة إلى اتصال"
        ],
        "answer": 0,
        "explanation": "PreparedStatement يمرر القيم كبيانات منفصلة، ما يقلل خطر إدخال قيمة المستخدم ضمن بنية SQL."
      },
      "moduleId": "java-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "دمج مدخلات المستخدم في SQL string.",
        "عدم إغلاق الموارد بعد القراءة.",
        "محاولة استخدام placeholder لاسم عمود أو جدول."
      ]
    },
    {
      "id": "java-14",
      "title": "java.time والتعامل الصحيح مع التاريخ والوقت",
      "duration": "40–55 دقيقة",
      "objective": "استخدام java.time لتمثيل التواريخ والأوقات والمناطق الزمنية دون الاعتماد على API القديمة.",
      "explanation": [
        "توفر java.time أنواعًا متخصصة مثل LocalDate للتاريخ دون وقت، وLocalTime للوقت دون تاريخ، وLocalDateTime لقيمة محلية لا تحمل منطقة زمنية. اختر النوع الذي يعبر عن معنى البيانات.",
        "Instant يمثل نقطة زمنية على خط UTC، بينما ZonedDateTime يربط التاريخ والوقت بمنطقة زمنية مثل Africa/Cairo. تخزين موعد عالمي غالبًا يحتاج Instant مع الاحتفاظ بالمنطقة المطلوبة لعرضه حسب سياسة المنتج.",
        "تجنب الاعتماد على المنطقة الزمنية الافتراضية للجهاز عندما تكون الدقة مهمة. استخدم DateTimeFormatter للتنسيق، وتذكر أن التحويل بين المناطق قد يتأثر بالتوقيت الصيفي."
      ],
      "codeLabel": "DateExamples.java",
      "code": "import java.time.*;\nimport java.time.format.DateTimeFormatter;\n\nLocalDate dueDate = LocalDate.of(2027, 1, 15);\nInstant createdAt = Instant.now();\nZonedDateTime cairoTime = createdAt.atZone(ZoneId.of(\"Africa/Cairo\"));\n\nString label = cairoTime.format(DateTimeFormatter.ofPattern(\"yyyy-MM-dd HH:mm z\"));\nSystem.out.println(dueDate + \" / \" + label);",
      "keyPoints": [
        "اختر نوع التاريخ بحسب وجود الوقت والمنطقة الزمنية.",
        "Instant يمثل لحظة زمنية، وZonedDateTime يضيف منطقة.",
        "لا تعتمد على المنطقة الافتراضية عندما تكون الدقة مهمة."
      ],
      "exercise": "مثل موعد تسليم كتاريخ مستقل، ووقت إنشاء كسجل زمني، ثم اعرضه في منطقة Africa/Cairo.",
      "quiz": {
        "question": "أي نوع مناسب لتخزين لحظة زمنية عالمية؟",
        "options": [
          "Instant",
          "LocalTime",
          "Month"
        ],
        "answer": 0,
        "explanation": "Instant يمثل نقطة زمنية على خط UTC ويمكن تحويلها لاحقًا إلى منطقة عرض."
      },
      "moduleId": "java-m8",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام LocalDateTime لحدث عالمي دون منطقة.",
        "الخلط بين وقت العرض واللحظة المخزنة.",
        "استخدام تنسيق نصي بدل نوع زمني مناسب في منطق البرنامج."
      ]
    }
  ],
  "kotlin": [
    {
      "id": "kt-13",
      "title": "Room Database وFlow في Android",
      "duration": "45–60 دقيقة",
      "objective": "فهم مكونات Room وربط استعلامات قاعدة بيانات محلية بتدفق بيانات يمكن مراقبته.",
      "explanation": [
        "Room طبقة تجريد فوق SQLite في Android. Entity تصف جدولًا، وDAO يحدد عمليات القراءة والكتابة، وRoomDatabase تجمع هذه المكونات وتوفر نقطة وصول منظمة.",
        "يمكن أن يعيد DAO Flow لقائمة بيانات؛ عندما تتغير الجداول المرتبطة بالاستعلام، يصدر التدفق قيمة محدثة. هذا يتكامل مع ViewModel وواجهة Compose لمزامنة عرض البيانات المحلية.",
        "اجعل عمليات قاعدة البيانات خارج main thread، وحدد migrations عند تغير schema بدل حذف بيانات المستخدم. اختبر DAO على قاعدة بيانات مؤقتة، وراجع الفهارس والقيود وفق نمط الاستعلام."
      ],
      "codeLabel": "CourseDao.kt",
      "code": "@Entity(tableName = \"courses\")\ndata class CourseEntity(\n    @PrimaryKey val id: String,\n    val title: String\n)\n\n@Dao\ninterface CourseDao {\n    @Query(\"SELECT * FROM courses ORDER BY title\")\n    fun observeCourses(): Flow<List<CourseEntity>>\n\n    @Insert(onConflict = OnConflictStrategy.REPLACE)\n    suspend fun save(course: CourseEntity)\n}",
      "keyPoints": [
        "Entity وDAO وRoomDatabase أركان تنظيم Room.",
        "Flow يسمح بمراقبة نتائج استعلام محلي تتغير.",
        "استخدم migrations للحفاظ على بيانات المستخدم."
      ],
      "exercise": "أنشئ Entity لدورة وDAO يراقب قائمة الدورات ويحفظ عنصرًا جديدًا.",
      "quiz": {
        "question": "ما فائدة أن يعيد DAO قيمة Flow<List<CourseEntity>>؟",
        "options": [
          "إصدار تحديثات عند تغير البيانات التي يراقبها الاستعلام",
          "تشغيل SQL داخل المتصفح",
          "تشفير قاعدة البيانات تلقائيًا"
        ],
        "answer": 0,
        "explanation": "Room يمكنه مراقبة الجداول المرتبطة بالاستعلام وإصدار قيم جديدة عبر Flow عند تغيرها."
      },
      "moduleId": "kt-m8",
      "stage": "متقدم",
      "commonMistakes": [
        "تنفيذ عمليات قاعدة البيانات على main thread.",
        "حذف قاعدة البيانات عند كل تغيير schema.",
        "تعريض Entity مباشرة لكل طبقات التطبيق دون نموذج ملائم."
      ]
    },
    {
      "id": "kt-14",
      "title": "WorkManager للمهام الخلفية المؤجلة",
      "duration": "45–60 دقيقة",
      "objective": "اختيار WorkManager لمهام خلفية يمكن تأجيلها وإعادة محاولتها وفق قيود النظام.",
      "explanation": [
        "WorkManager مناسب للعمل المؤجل الذي يجب أن يستمر بطريقة موثوقة حتى لو غادر المستخدم الشاشة أو أعاد تشغيل الجهاز. لا يعني ذلك أنه مناسب لكل مهمة فورية؛ العمليات القصيرة المرتبطة بواجهة حالية قد يناسبها coroutine ضمن lifecycle.",
        "Worker يحدد العمل، وWorkRequest يصف متى يمكن تنفيذه والقيود مثل توفر الشبكة أو الشحن. يمكن وضع input data وإضافة backoff عند الفشل المؤقت، لكن يجب أن تكون المهمة قابلة للتكرار بصورة آمنة.",
        "اختر unique work عندما تريد منع جدولة نسخ متكررة من المهمة نفسها. راقب حالات العمل، ولا تفترض وقت تنفيذ دقيقًا لأن النظام يحدد الجدولة حسب القيود والموارد."
      ],
      "codeLabel": "UploadWorker.kt",
      "code": "class UploadWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {\n    override suspend fun doWork(): Result {\n        return try {\n            repository.uploadPendingItems()\n            Result.success()\n        } catch (error: IOException) {\n            Result.retry()\n        }\n    }\n}\n\nval request = OneTimeWorkRequestBuilder<UploadWorker>()\n    .setConstraints(Constraints.Builder()\n        .setRequiredNetworkType(NetworkType.CONNECTED).build())\n    .build()",
      "keyPoints": [
        "WorkManager للمهام الخلفية المؤجلة الموثوقة.",
        "القيود وbackoff تتحكم في ظروف إعادة المحاولة.",
        "اجعل العمل idempotent واستخدم unique work عند الحاجة."
      ],
      "exercise": "صمم مهمة مزامنة مؤجلة تشترط وجود شبكة، وتعيد المحاولة عند فشل I/O مؤقت.",
      "quiz": {
        "question": "متى يكون WorkManager اختيارًا مناسبًا؟",
        "options": [
          "لمهام خلفية مؤجلة يجب جدولتها بصورة موثوقة",
          "لتحريك زر داخل الشاشة فور الضغط",
          "لاستبدال كل coroutines"
        ],
        "answer": 0,
        "explanation": "WorkManager يناسب العمل المؤجل الذي يجب أن يستمر وفق قيود النظام بدل الارتباط بشاشة مفتوحة."
      },
      "moduleId": "kt-m8",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام WorkManager لعمليات واجهة فورية قصيرة.",
        "افتراض توقيت تشغيل دقيق.",
        "تصميم مهمة غير آمنة عند تكرار المحاولة."
      ]
    }
  ],
  "cpp": [
    {
      "id": "cpp-13",
      "title": "Move Semantics وstd::move",
      "duration": "45–60 دقيقة",
      "objective": "فهم نقل الموارد في C++ واستخدام move semantics لتقليل النسخ غير الضروري.",
      "explanation": [
        "Move semantics تسمح بنقل الموارد من كائن إلى آخر بدل نسخها عندما يكون ذلك آمنًا. يظهر أثرها خصوصًا مع كائنات تملك ذاكرة ديناميكية أو موارد، وقد تسمح بنقل المؤشرات الداخلية بكلفة أقل.",
        "std::move لا تنقل المورد بنفسها؛ هي تحول التعبير إلى rvalue reference حتى يمكن اختيار move constructor أو move assignment عند توفره. بعد النقل يظل الكائن المصدر صالحًا للتدمير وإعادة الإسناد، لكن لا تفترض قيمة محتواه السابق.",
        "لا تستخدم move مع كائن ستحتاج إلى قيمته القديمة بعد ذلك. راجع توقيع الدالة ونوع الكائن، واستخدم أدوات المكتبة القياسية وإدارة الملكية مثل unique_ptr بدل إدارة الذاكرة الخام يدويًا."
      ],
      "codeLabel": "move-example.cpp",
      "code": "#include <iostream>\n#include <string>\n#include <utility>\n\nint main() {\n    std::string source = \"CODEVERSE\";\n    std::string destination = std::move(source);\n    std::cout << destination << '\\n';\n    // source remains valid, but its value is unspecified.\n    source = \"ready again\";\n}",
      "keyPoints": [
        "std::move يتيح اختيار مسار النقل ولا ينقل بنفسه.",
        "الكائن المصدر يظل صالحًا لكن قيمته بعد النقل غير محددة.",
        "لا تستخدم القيمة القديمة بعد نقلها دون إعادة تعيين أو تحقق."
      ],
      "exercise": "قارن تمرير string إلى دالة بالقيمة ثم نقلها داخل الدالة، ووضح أثر move على استخدام المصدر.",
      "quiz": {
        "question": "ما الذي تفعله std::move بذاتها؟",
        "options": [
          "تحول التعبير إلى rvalue مناسب لاختيار عملية نقل",
          "تحرر الذاكرة فورًا",
          "تنسخ كل حقول الكائن"
        ],
        "answer": 0,
        "explanation": "std::move هي cast تساعد overload resolution على اختيار move operations؛ عملية النقل الفعلية تنفذها الدالة المناسبة."
      },
      "moduleId": "cpp-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "الاعتقاد أن std::move تنقل المورد بنفسها.",
        "استخدام كائن بعد نقله وكأن قيمته لم تتغير.",
        "إضافة move إلى كل تعبير دون قياس أو حاجة."
      ]
    },
    {
      "id": "cpp-14",
      "title": "Smart Pointers وإدارة الملكية",
      "duration": "45–60 دقيقة",
      "objective": "اختيار unique_ptr وshared_ptr وweak_ptr بما يعكس ملكية الموارد ويمنع دورات المراجع.",
      "explanation": [
        "unique_ptr يعبر عن ملكية منفردة؛ لا يمكن نسخه، لكن يمكن نقل ملكيته. استخدمه غالبًا عندما ينشئ كائن موردًا ويمتلكه وحده، مع الاستفادة من تحرير المورد تلقائيًا.",
        "shared_ptr يسمح بعدة ملاك عبر reference counting. weak_ptr يراقب كائنًا مملوكًا بـ shared_ptr دون زيادة عدد المراجع، ويمكن استخدامه لتجنب دورات الملكية التي تمنع تحرير الكائنات.",
        "لا تجعل shared_ptr الخيار الافتراضي لكل مؤشر؛ المشاركة يجب أن تكون جزءًا حقيقيًا من نموذج الملكية. استخدم raw pointer أو reference غالبًا كوسيلة غير مالكة عند وضوح العمر."
      ],
      "codeLabel": "smart-pointers.cpp",
      "code": "#include <memory>\n#include <string>\n#include <utility>\n\nstruct Course {\n    explicit Course(std::string value) : title(std::move(value)) {}\n    std::string title;\n};\n\nint main() {\n    auto course = std::make_unique<Course>(\"C++ Basics\");\n    auto sharedCourse = std::shared_ptr<Course>(std::move(course));\n    std::weak_ptr<Course> observer = sharedCourse;\n    if (auto locked = observer.lock()) {\n        // Use the object while the shared owner exists.\n    }\n}",
      "keyPoints": [
        "unique_ptr لملكية واحدة قابلة للنقل.",
        "shared_ptr لمشاركة ملكية فعلية.",
        "weak_ptr لمراقبة مورد دون تكوين دورة ملكية."
      ],
      "exercise": "صمم علاقة بين كائنين قد تتسبب في shared_ptr cycle، ثم استخدم weak_ptr لكسر الدورة.",
      "quiz": {
        "question": "لماذا نستخدم weak_ptr؟",
        "options": [
          "للاحتفاظ بمرجع مراقبة لا يزيد عداد الملكية",
          "لتحرير الذاكرة فورًا",
          "لنسخ الكائن إلى stack"
        ],
        "answer": 0,
        "explanation": "weak_ptr لا يملك المورد ولا يزيد strong reference count، ويمكن محاولة تحويله مؤقتًا عبر lock."
      },
      "moduleId": "cpp-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام shared_ptr لكل المؤشرات.",
        "إنشاء دورة ملكية بين shared_ptr.",
        "نسيان التحقق من نتيجة weak_ptr::lock."
      ]
    }
  ],
  "csharp": [
    {
      "id": "cs-13",
      "title": "LINQ وDeferred Execution",
      "duration": "45–60 دقيقة",
      "objective": "فهم تنفيذ LINQ المؤجل والفرق بين استعلامات IEnumerable وعمليات التنفيذ الفوري.",
      "explanation": [
        "LINQ يوفر أسلوبًا موحدًا للاستعلام عن مجموعات البيانات. عمليات مثل Where وSelect غالبًا تعيد enumerable مؤجلًا، فلا تنفذ المعالجة كاملة عند تعريف الاستعلام بل عند المرور على النتائج.",
        "عمليات مثل ToList وToArray وCount تنفذ الاستعلام أو تقيمه فورًا بحسب السياق. إذا تغير المصدر بين تعريف الاستعلام وتنفيذه فقد تختلف النتيجة، وإذا مررت عليه مرات متعددة فقد يعاد تنفيذ نفس العمل.",
        "اختر توقيت التنفيذ بوضوح. استخدم ToList عندما تحتاج snapshot ثابتة أو إعادة المرور دون إعادة حساب المصدر، لكن لا تحول كل استعلام إلى قائمة بلا حاجة لأنه يستهلك ذاكرة."
      ],
      "codeLabel": "LinqQuery.cs",
      "code": "var query = courses\n    .Where(course => course.IsActive)\n    .OrderBy(course => course.Title)\n    .Select(course => course.Title);\n\nforeach (var title in query)\n{\n    Console.WriteLine(title);\n}\n\nvar snapshot = query.ToList();",
      "keyPoints": [
        "Where وSelect غالبًا مؤجلتان حتى enumeration.",
        "ToList ينفذ الاستعلام وينشئ snapshot.",
        "تعدد المرور قد يعيد تنفيذ الاستعلام المصدر."
      ],
      "exercise": "أنشئ LINQ query مؤجلًا على قائمة دورات، ثم عدّل المصدر قبل enumeration ولاحظ النتيجة، وقارنها بنسخة ToList.",
      "quiz": {
        "question": "متى ينفذ استعلام LINQ مؤجل غالبًا؟",
        "options": [
          "عند المرور على نتائجه أو استدعاء عملية تنفذه",
          "فور تعريف المتغير دائمًا",
          "فقط عند إعادة تشغيل التطبيق"
        ],
        "answer": 0,
        "explanation": "العمليات المؤجلة لا تقيم النتائج حتى يبدأ enumeration أو تستدعى عملية نهائية مناسبة."
      },
      "moduleId": "cs-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "اعتبار تعريف query تنفيذًا فوريًا.",
        "تكرار enumeration مكلف دون قصد.",
        "استخدام ToList بكثرة مع مجموعات كبيرة."
      ]
    },
    {
      "id": "cs-14",
      "title": "ASP.NET Core Middleware Pipeline",
      "duration": "45–60 دقيقة",
      "objective": "فهم ترتيب middleware في ASP.NET Core وبناء مكون يضيف سلوكًا قبل وبعد تمرير الطلب.",
      "explanation": [
        "طلب HTTP يمر عبر سلسلة middleware مرتبة. كل مكون يستطيع تنفيذ عمل قبل تمرير الطلب إلى التالي وبعد عودة الاستجابة، أو إنهاء السلسلة مبكرًا وفق شرط واضح.",
        "ترتيب التسجيل مهم؛ middleware للمصادقة والتفويض والتوجيه والتعامل مع الأخطاء يجب أن تكون في ترتيب مناسب لتطبيقك. إضافة middleware في موضع غير مناسب قد تجعل معلومات السياق أو الصلاحيات غير متاحة.",
        "اجعل كل middleware مسؤولًا عن concern واحد مثل logging أو معالجة الأخطاء أو headers. لا تضع منطق المجال كله داخل pipeline، واختبر المسارات التي تستمر والمسارات التي تنتهي مبكرًا."
      ],
      "codeLabel": "RequestTimingMiddleware.cs",
      "code": "app.Use(async (context, next) => {\n    var started = Stopwatch.GetTimestamp();\n    try { await next(); }\n    finally {\n        var elapsed = Stopwatch.GetElapsedTime(started);\n        logger.LogInformation(\"Request completed in {Elapsed}\", elapsed);\n    }\n});\n\napp.MapGet(\"/health\", () => Results.Ok(new { status = \"ready\" }));",
      "keyPoints": [
        "Middleware ترتب في pipeline متسلسلة.",
        "next ينقل التنفيذ إلى المكون التالي.",
        "اجعل كل middleware محدودة المسؤولية واختبر ترتيبها."
      ],
      "exercise": "أضف middleware يقيس مدة الطلب ويسجلها، ثم اختبره مع endpoint ناجح وآخر يعيد خطأ.",
      "quiz": {
        "question": "ما الذي يحدث عند عدم استدعاء next داخل middleware؟",
        "options": [
          "يمكن إنهاء pipeline في ذلك المكون وعدم تمرير الطلب",
          "يتم استدعاء كل المكونات تلقائيًا",
          "يُحذف الطلب من الخادم"
        ],
        "answer": 0,
        "explanation": "يمكن للمكون أن يكون terminal middleware إذا كان إنهاء الطلب جزءًا مقصودًا من تصميمه."
      },
      "moduleId": "cs-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "تسجيل middleware بترتيب غير مناسب.",
        "نسيان await next عند الحاجة إلى الاستمرار.",
        "وضع منطق العمل الكامل داخل middleware واحدة."
      ]
    }
  ],
  "sql": [
    {
      "id": "sql-13",
      "title": "CTE وRecursive Queries",
      "duration": "45–60 دقيقة",
      "objective": "استخدام Common Table Expressions لتقسيم الاستعلامات وبناء استعلامات هرمية عند دعم المحرك.",
      "explanation": [
        "CTE تعبير مؤقت مسمى داخل استعلام واحد يبدأ عادة بـ WITH. يمكن أن يجعل الاستعلام المعقد أسهل قراءة عبر فصل مراحل التحضير والتصفية والربط إلى أسماء واضحة.",
        "Recursive CTE تتكون من anchor member يحدد البداية وrecursive member يكرر الارتباط حتى يتحقق شرط توقف. تستخدم لعرض شجرة أقسام أو تسلسل تصنيفات أو علاقات هرمية.",
        "ضع شرط توقف واضحًا وحدد حماية مناسبة عند التعامل مع بيانات قد تحتوي دورات غير متوقعة. تفاصيل syntax والقيود تختلف بين محركات SQL؛ راجع المحرك المستهدف واختبر الحالات الحدّية."
      ],
      "codeLabel": "hierarchy.sql",
      "code": "WITH RECURSIVE category_tree AS (\n  SELECT id, parent_id, name, 0 AS depth\n  FROM categories WHERE parent_id IS NULL\n  UNION ALL\n  SELECT child.id, child.parent_id, child.name, parent.depth + 1\n  FROM categories AS child\n  JOIN category_tree AS parent ON child.parent_id = parent.id\n)\nSELECT id, name, depth FROM category_tree ORDER BY depth, name;",
      "keyPoints": [
        "CTE تعطي الاستعلامات مراحل مسماة قابلة للقراءة.",
        "Recursive CTE تحتاج anchor وrecursive member.",
        "شرط التوقف مهم لتجنب تكرار غير منتهٍ."
      ],
      "exercise": "اكتب CTE تعرض شجرة أقسام من الجذر إلى الأبناء مع عمق كل مستوى.",
      "quiz": {
        "question": "ما الجزآن الأساسيان في Recursive CTE؟",
        "options": [
          "Anchor member وrecursive member",
          "SELECT وDROP فقط",
          "WHERE وORDER BY فقط"
        ],
        "answer": 0,
        "explanation": "الجزء الأول ينشئ نقطة البداية، والثاني يربط النتائج السابقة بالصفوف التالية."
      },
      "moduleId": "sql-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "نسيان شرط يحد التكرار.",
        "عدم معالجة بيانات هرمية غير متصلة.",
        "افتراض أن كل محركات SQL تستخدم الصياغة نفسها."
      ]
    },
    {
      "id": "sql-14",
      "title": "Views وMaterialized Views",
      "duration": "40–55 دقيقة",
      "objective": "اختيار View أو Materialized View لتبسيط الاستعلامات وفهم أثر تخزين النتائج.",
      "explanation": [
        "View تحفظ تعريف استعلام باسم يمكن استخدامه كما لو كان جدولًا في استعلامات أخرى. هذا يفصل تفاصيل الاستعلام المتكرر عن المستهلك، وقد يساعد على تقديم واجهة موحدة لبعض البيانات.",
        "Materialized View تخزن نتيجة الاستعلام فعليًا في بعض المحركات، ولذلك قد تحسن القراءة المكلفة لكنها تحتاج تحديثًا أو refresh حتى تعكس تغييرات المصدر. ليست مدعومة أو مدارة بالطريقة نفسها في كل قواعد البيانات.",
        "لا تعتبر View حاجز أمان تلقائيًا؛ راجع صلاحيات الوصول وتعريفات الـ view وسياسات محركك. اخترها لتقليل تكرار SQL أو تقديم نموذج قراءة، ثم اختبر أثرها على الأداء والتحديث."
      ],
      "codeLabel": "course-summary-view.sql",
      "code": "CREATE VIEW course_summary AS\nSELECT courses.id, courses.title,\n       COUNT(enrollments.student_id) AS student_count\nFROM courses\nLEFT JOIN enrollments ON enrollments.course_id = courses.id\nGROUP BY courses.id, courses.title;\n\nSELECT * FROM course_summary WHERE student_count > 10;",
      "keyPoints": [
        "View تحفظ تعريف استعلام باسم.",
        "Materialized View تخزن ناتجًا وقد تحتاج refresh.",
        "افحص الصلاحيات وسلوك التحديث والأداء."
      ],
      "exercise": "أنشئ View تعرض الدورات وعدد المسجلين، ثم اكتب استعلامًا يقرأ منها دون تكرار JOIN.",
      "quiz": {
        "question": "ما الفرق الأساسي بين View عادية وMaterialized View؟",
        "options": [
          "الأولى تعرض نتيجة استعلام عند الاستخدام غالبًا، والثانية تخزن نتيجة وتحتاج تحديثًا",
          "الأولى تخزن كل البيانات والثانية لا تخزن شيئًا",
          "لا يوجد أي اختلاف"
        ],
        "answer": 0,
        "explanation": "Materialized View تحتفظ بنسخة مخزنة من النتيجة، ما يخلق حاجة لإدارة تحديثها."
      },
      "moduleId": "sql-m7",
      "stage": "تطبيق",
      "commonMistakes": [
        "اعتبار View العادية جدولًا مستقلًا مخزنًا دائمًا.",
        "نسيان تحديث Materialized View.",
        "افتراض دعم syntax نفسها في كل المحركات."
      ]
    }
  ],
  "php": [
    {
      "id": "php-13",
      "title": "Routing وفصل طبقات تطبيق PHP",
      "duration": "45–60 دقيقة",
      "objective": "تنظيم مسارات التطبيق وفصل استقبال HTTP عن منطق المجال والوصول إلى البيانات.",
      "explanation": [
        "Router يربط مسار الطلب وطريقته بالـ handler المناسب. بدل وضع شروط كثيرة متداخلة في ملف واحد، عرّف مسارات واضحة ونقطة دخول تمرر الطلب إلى المكون الصحيح.",
        "افصل controller الذي يتعامل مع تفاصيل HTTP عن service الذي يحمل منطق المجال وعن repository الذي يتعامل مع مصدر البيانات. هذا يجعل اختبار كل طبقة أسهل ويقلل اعتماد القواعد على إطار ويب بعينه.",
        "لا تعتمد على إخفاء المسارات أو الأزرار لحماية العمليات؛ تحقق من المصادقة والتفويض داخل المسار أو الخدمة. اجعل أخطاء 404 و405 و422 مختلفة المعنى، ولا تعرض stack traces للمستخدم."
      ],
      "codeLabel": "router.php",
      "code": "$routes = [\n    'GET /courses' => [CourseController::class, 'index'],\n    'POST /courses' => [CourseController::class, 'store'],\n];\n\n$key = $_SERVER['REQUEST_METHOD'] . ' ' . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);\n$handler = $routes[$key] ?? null;\nif ($handler === null) { http_response_code(404); exit; }\n[$controllerClass, $method] = $handler;\n(new $controllerClass())->$method();",
      "keyPoints": [
        "Router يربط method والمسار بالـ handler.",
        "افصل controller وservice وrepository حسب المسؤولية.",
        "تحقق من الصلاحيات في الخادم لكل عملية محمية."
      ],
      "exercise": "نظم تطبيقًا صغيرًا إلى Router وCourseController وCourseService مع مسار GET ومسار POST.",
      "quiz": {
        "question": "ما فائدة فصل service عن controller؟",
        "options": [
          "عزل منطق المجال عن تفاصيل HTTP وتحسين الاختبار",
          "منع تشغيل PHP",
          "تخزين البيانات داخل CSS"
        ],
        "answer": 0,
        "explanation": "الخدمة تحمل قواعد المجال ويمكن اختبارها واستخدامها دون الحاجة إلى طلب HTTP كامل."
      },
      "moduleId": "php-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "وضع قواعد العمل كلها داخل controller.",
        "الاعتماد على إخفاء الواجهة بدل التفويض.",
        "الخلط بين 404 و405 و422."
      ]
    },
    {
      "id": "php-14",
      "title": "File Uploads والتحقق من الملفات",
      "duration": "45–60 دقيقة",
      "objective": "فهم بنية رفع الملفات والتحقق من الحجم والنوع وتخزينها خارج المسارات العامة عندما يلزم.",
      "explanation": [
        "PHP تعرض معلومات الملف المرفوع عبر $_FILES، لكن الاسم والامتداد وMIME المرسل من المتصفح لا تكفي وحدها لإثبات نوع الملف. تحقق من حالة الرفع والحجم والنوع باستخدام أدوات الخادم المناسبة.",
        "لا تستخدم الاسم الأصلي كمسار تخزين مباشر؛ أنشئ اسمًا داخليًا عشوائيًا وتحقق من عدم استبدال ملفات موجودة. في التطبيقات الحساسة خزن الملفات خارج web root وقدّمها عبر endpoint يتحقق من صلاحية الوصول.",
        "حدد أنواع الملفات والحجم المسموحين بوضوح، وتعامل مع أخطاء الرفع وانقطاع الاتصال. لا تسمح بتحميل أو تنفيذ ملفات غير متوقعة، واختبر سياسة الوصول والحذف والاحتفاظ."
      ],
      "codeLabel": "upload-check.php",
      "code": "$file = $_FILES['document'] ?? null;\n$maxBytes = 2 * 1024 * 1024;\n$allowedMime = ['application/pdf'];\n\nif (!$file || $file['error'] !== UPLOAD_ERR_OK) {\n    http_response_code(400); exit('Upload failed');\n}\nif ($file['size'] > $maxBytes) { http_response_code(413); exit('File too large'); }\n$mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);\nif (!in_array($mime, $allowedMime, true)) { http_response_code(415); exit('Unsupported file type'); }",
      "keyPoints": [
        "لا تثق باسم الملف أو MIME المرسل من المتصفح وحده.",
        "تحقق من حالة الرفع والحجم والنوع على الخادم.",
        "استخدم اسم تخزين داخليًا وسياسة وصول واضحة."
      ],
      "exercise": "اكتب فحصًا مبدئيًا لملف PDF يتحقق من حالة الرفع والحجم وMIME قبل نقله إلى تخزين مخصص.",
      "quiz": {
        "question": "لماذا لا يكفي امتداد .pdf لتحديد نوع الملف؟",
        "options": [
          "لأن الاسم يمكن تغييره ولا يثبت المحتوى الفعلي",
          "لأن PHP لا تقرأ الملفات",
          "لأن كل الملفات لها الامتداد نفسه"
        ],
        "answer": 0,
        "explanation": "الامتداد مجرد جزء من الاسم؛ يجب فحص المحتوى على الخادم وعدم الوثوق ببيانات العميل."
      },
      "moduleId": "php-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "الثقة في الاسم أو MIME المرسل من العميل.",
        "تخزين الملف باسم المستخدم مباشرة.",
        "إتاحة الملفات المرفوعة للعامة دون فحص الصلاحيات."
      ]
    }
  ],
  "go": [
    {
      "id": "go-13",
      "title": "HTTP Middleware وJSON Validation",
      "duration": "45–60 دقيقة",
      "objective": "تنظيم middleware لخادم Go والتحقق من أجسام JSON وحدود حجم الطلب.",
      "explanation": [
        "HTTP middleware في Go هي دوال تلتف حول http.Handler لتضيف سلوكًا مشتركًا مثل logging أو headers أو المصادقة. يمكن تركيب عدة middlewares بصورة متسلسلة، ويجب أن يكون ترتيبها واضحًا.",
        "عند قراءة JSON، حد حجم جسم الطلب قبل فك الترميز حتى لا يستقبل الخادم محتوى أكبر من المتوقع. استخدم Decoder وتحقق من الحقول المطلوبة وأنواعها، وتعامل مع JSON غير صالح أو حقول غير معروفة وفق سياسة API.",
        "لا تعتبر نجاح json.Decoder.Decode دليلًا على صحة قواعد المجال. افصل schema validation عن business validation، وأعد status codes واضحة دون كشف تفاصيل داخلية."
      ],
      "codeLabel": "json-handler.go",
      "code": "func courseHandler(w http.ResponseWriter, r *http.Request) {\n    r.Body = http.MaxBytesReader(w, r.Body, 1<<20)\n    defer r.Body.Close()\n\n    var input struct { Title string `json:\"title\"` }\n    decoder := json.NewDecoder(r.Body)\n    decoder.DisallowUnknownFields()\n    if err := decoder.Decode(&input); err != nil || strings.TrimSpace(input.Title) == \"\" {\n        http.Error(w, \"Invalid course payload\", http.StatusBadRequest)\n        return\n    }\n    w.WriteHeader(http.StatusCreated)\n}",
      "keyPoints": [
        "Middleware تضيف سلوكًا مشتركًا حول Handler.",
        "حد حجم جسم الطلب قبل فك JSON.",
        "تحقق من الشكل ومن قواعد المجال وأعد status مناسبًا."
      ],
      "exercise": "أنشئ middleware يضيف request ID، ثم handler يقبل JSON محدود الحجم ويتحقق من title.",
      "quiz": {
        "question": "ما الغرض من http.MaxBytesReader؟",
        "options": [
          "فرض حد أقصى لحجم جسم الطلب",
          "تشفير JSON",
          "إنشاء قاعدة بيانات"
        ],
        "answer": 0,
        "explanation": "يساعد على منع قراءة أجسام طلبات أكبر من الحد الذي يحدده التطبيق."
      },
      "moduleId": "go-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "قراءة body كاملًا دون حد.",
        "الخلط بين صحة JSON وصحة بيانات المجال.",
        "ترتيب middleware دون مراجعة أثر كل واحدة."
      ]
    },
    {
      "id": "go-14",
      "title": "Benchmarking وProfiling في Go",
      "duration": "45–60 دقيقة",
      "objective": "قياس أداء وظائف Go باستخدام benchmarks وتحديد استهلاك CPU والذاكرة قبل التحسين.",
      "explanation": [
        "اختبار benchmark يقيس تكلفة تنفيذ وظيفة عبر تكرارات كثيرة. في Go تكتب دوال Benchmark ضمن ملفات الاختبار وتستخدم b.N أو أدوات القياس التي يوفرها testing package.",
        "قياس benchmark وحده لا يوضح دائمًا سبب البطء. profiling عبر pprof يساعد على رؤية أين يستهلك البرنامج وقت CPU أو الذاكرة، لكن يجب جمع profile في بيئة تمثل الاستخدام الحقيقي.",
        "قارن النتائج على نفس الجهاز والإعدادات والمدخلات، وتجنب الاستنتاج من ضوضاء قياس صغيرة. بعد التحسين أعد تشغيل الاختبارات الوظيفية حتى لا تكسب سرعة على حساب صحة النتيجة."
      ],
      "codeLabel": "benchmark_test.go",
      "code": "func BenchmarkFormatCourse(b *testing.B) {\n    course := Course{ID: \"c1\", Title: \"Go Basics\"}\n    b.ReportAllocs()\n    for i := 0; i < b.N; i++ {\n        _ = formatCourse(course)\n    }\n}\n\n// Run with: go test -bench=. -benchmem",
      "keyPoints": [
        "Benchmark يكرر العملية لقياس التكلفة.",
        "pprof يساعد على تحديد مواضع استهلاك الموارد.",
        "قارن قياسات قابلة للتكرار وأعد الاختبارات الوظيفية."
      ],
      "exercise": "اكتب benchmark لوظيفة تنسيق بيانات، ثم قارن الزمن وعدد التخصيصات قبل تعديل التنفيذ وبعده.",
      "quiz": {
        "question": "ما فائدة b.ReportAllocs في Benchmark؟",
        "options": [
          "الإبلاغ عن عدد وحجم تخصيصات الذاكرة",
          "تشغيل الاختبار على عدة أجهزة",
          "تشفير بيانات القياس"
        ],
        "answer": 0,
        "explanation": "ReportAllocs يضيف معلومات عن allocations إلى نتائج benchmark لتقييم تكلفة الذاكرة."
      },
      "moduleId": "go-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "تحسين الكود قبل القياس.",
        "مقارنة قياسات بمدخلات أو ظروف مختلفة.",
        "إهمال صحة المخرجات بعد التحسين."
      ]
    }
  ],
  "rust": [
    {
      "id": "rust-13",
      "title": "Option وResult ومعالجة الأخطاء",
      "duration": "45–60 دقيقة",
      "objective": "استخدام Option وResult لتمثيل غياب القيمة والفشل المتوقع دون الاعتماد على panic.",
      "explanation": [
        "Option<T> يمثل قيمة قد تكون موجودة Some أو غائبة None. هذا يجعل احتمال الغياب جزءًا من نوع الدالة بدل إخفائه داخل قيمة خاصة مثل رقم سالب أو نص فارغ.",
        "Result<T, E> يمثل نجاحًا Ok أو فشلًا Err. يمكن استخدام ? لنشر الخطأ إلى المستدعي عندما يسمح توقيع الدالة بذلك، مع إمكانية تحويل الأخطاء أو إضافة سياق في طبقة أعلى.",
        "panic مناسب لحالات لا يمكن للبرنامج الاستمرار معها أو لانتهاك invariant داخلي، وليس لمعالجة أخطاء تشغيل متوقعة مثل ملف غير موجود أو مدخل غير صالح. صمم error types بحيث يستطيع المستدعي اتخاذ قرار مفيد."
      ],
      "codeLabel": "result.rs",
      "code": "use std::fs;\nuse std::io;\n\nfn load_title(path: &str) -> Result<String, io::Error> {\n    let content = fs::read_to_string(path)?;\n    let title = content.lines().next().unwrap_or(\"\").trim();\n    if title.is_empty() { return Ok(String::from(\"Untitled\")); }\n    Ok(title.to_string())\n}\n\nfn main() -> Result<(), io::Error> {\n    println!(\"{}\", load_title(\"course.txt\")?);\n    Ok(())\n}",
      "keyPoints": [
        "Option يمثل احتمال وجود قيمة أو غيابها.",
        "Result يميز النجاح عن الفشل المتوقع.",
        "? ينشر الخطأ إلى الدالة المستدعية عندما يتوافق النوع."
      ],
      "exercise": "اكتب دالة تقرأ ملفًا وتعيد Result<String, io::Error> دون استخدام unwrap على عملية الإدخال.",
      "quiz": {
        "question": "متى يكون Result أنسب من panic؟",
        "options": [
          "عند وجود فشل متوقع يستطيع المستدعي التعامل معه",
          "عند كل عملية حسابية ناجحة",
          "لإخفاء الأخطاء عن المترجم"
        ],
        "answer": 0,
        "explanation": "Result يجعل الفشل جزءًا واضحًا من توقيع الدالة ويتيح للمستدعي اختيار طريقة التعامل معه."
      },
      "moduleId": "rust-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام unwrap في مسار فشل متوقع.",
        "إرجاع قيمة افتراضية تخفي خطأ مهمًا.",
        "الخلط بين None وErr."
      ]
    },
    {
      "id": "rust-14",
      "title": "Iterators وClosures في Rust",
      "duration": "45–60 دقيقة",
      "objective": "استخدام iter وinto_iter وiter_mut مع closures لمعالجة المجموعات دون حلقات يدوية غير ضرورية.",
      "explanation": [
        "Iterator يقدم سلسلة من القيم عند الطلب عبر next. توفر Rust طرقًا مثل map وfilter وcollect لبناء pipelines تعبر عن التحويل والتصفية وتجميع النتائج.",
        "iter يستعير العناصر بشكل immutable، وiter_mut يستعيرها للتعديل، بينما into_iter يستهلك المجموعة وينقل ملكية العناصر وفق نوع الحاوية والسياق. اختيار الطريقة يحدد هل ستظل المجموعة الأصلية قابلة للاستخدام.",
        "Closures يمكن أن تلتقط متغيرات من نطاقها وفق قواعد الملكية والاستعارة. اجعل closures قصيرة ومقروءة، وانقل المنطق المعقد إلى دوال مسماة حتى يسهل اختبارها."
      ],
      "codeLabel": "iterators.rs",
      "code": "let scores = vec![72, 91, 58, 84];\n\nlet passed: Vec<i32> = scores\n    .iter()\n    .copied()\n    .filter(|score| *score >= 60)\n    .map(|score| score + 5)\n    .collect();\n\nprintln!(\"{passed:?}\");\nprintln!(\"Original count: {}\", scores.len());",
      "keyPoints": [
        "iter يستعير العناصر، وiter_mut يتيح تعديلها، وinto_iter يستهلك المجموعة.",
        "map وfilter وcollect تبني خط معالجة للعناصر.",
        "الـ closure تلتقط المتغيرات وفق قواعد الملكية والاستعارة."
      ],
      "exercise": "أنشئ pipeline يستخرج الدرجات الناجحة ويضيف إليها قيمة ثم يجمع النتائج في Vec دون استهلاك المصدر.",
      "quiz": {
        "question": "أي method تستعير عناصر المجموعة للقراءة؟",
        "options": [
          "iter",
          "into_iter دائمًا",
          "clear"
        ],
        "answer": 0,
        "explanation": "iter يعيد مكررات على مراجع immutable للعناصر، فلا يستهلك المجموعة الأصلية."
      },
      "moduleId": "rust-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "الخلط بين iter وinto_iter.",
        "إضافة نسخ غير ضرورية بدل الاستعارة.",
        "كتابة closures طويلة يصعب فهمها."
      ]
    }
  ],
  "bash": [
    {
      "id": "bash-13",
      "title": "Functions وSourcing في Bash",
      "duration": "40–55 دقيقة",
      "objective": "تنظيم سكربتات Bash إلى دوال وملفات قابلة لإعادة الاستخدام وفهم الفرق بين تشغيل الملف وsourcing.",
      "explanation": [
        "الدوال تجمع أوامر مرتبطة تحت اسم يمكن استدعاؤه أكثر من مرة. استخدم local للمتغيرات الداخلية حتى لا تتسرب إلى النطاق العام، وأعد status code واضحًا باستخدام return للحالات المنطقية.",
        "تشغيل ملف Bash كعملية مستقلة ينشئ shell جديدًا، بينما source أو . ينفذ محتوى الملف داخل shell الحالي. هذا مفيد لملفات الإعداد والدوال، لكنه قد يغير متغيرات shell الحالية؛ لذلك لا تعمل source لملف غير موثوق.",
        "افصل الدوال عن نقطة الدخول، وضع منطق التشغيل داخل main عند بناء سكربت كبير. اختبر الدوال منفردة قدر الإمكان، ووثق المعاملات وكود الخروج المتوقع."
      ],
      "codeLabel": "helpers.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nlog_info() {\n  local message=${1:?message required}\n  printf '[INFO] %s\\n' \"$message\"\n}\n\nmain() {\n  log_info \"Starting course report\"\n}\n\nmain",
      "keyPoints": [
        "local يحد نطاق المتغير داخل الدالة.",
        "return يعيد status code لا قيمة نصية عامة.",
        "source ينفذ الملف داخل shell الحالي."
      ],
      "exercise": "انقل دوال التسجيل والتحقق إلى ملف helpers.sh ثم استدعها من سكربت رئيسي باستخدام source.",
      "quiz": {
        "question": "ما الفرق الأساسي بين source file.sh وbash file.sh؟",
        "options": [
          "source ينفذ داخل shell الحالي بينما bash ينشئ عملية shell منفصلة",
          "كلاهما يحذف المتغيرات",
          "bash يقرأ الملف دون تنفيذه"
        ],
        "answer": 0,
        "explanation": "source يغير البيئة الحالية للمستدعي، أما تشغيل bash فيتم داخل عملية منفصلة."
      },
      "moduleId": "bash-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "نسيان local للمتغيرات المؤقتة.",
        "استخدام source لملف غير موثوق.",
        "استخدام return لإرجاع نص بدل status code."
      ]
    },
    {
      "id": "bash-14",
      "title": "Portability وShellCheck",
      "duration": "40–55 دقيقة",
      "objective": "تحسين قابلية نقل سكربتات shell واستخدام ShellCheck لاكتشاف أخطاء شائعة مبكرًا.",
      "explanation": [
        "Bash ليست POSIX sh؛ بعض الصيغ مثل arrays و[[ ]] وparameter transformations خاصة بـ Bash. حدد interpreter بوضوح في shebang ولا تفترض أن /bin/sh يشير إلى Bash على كل الأنظمة.",
        "ShellCheck يحلل السكربتات ويقدم تحذيرات عن اقتباس المتغيرات والأنماط الخاطئة وأخطاء شائعة. اقرأ سبب التحذير، وافهمه قبل إضافة suppression؛ فإخفاء التحذير لا يصلح المشكلة تلقائيًا.",
        "عندما تحتاج portability، استخدم POSIX shell features أو صرح باعتماد Bash. اختبر السكربت في البيئة المستهدفة، وحدد الأدوات الخارجية المطلوبة وإصداراتها."
      ],
      "codeLabel": "portable-check.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\ncommand -v bash >/dev/null || {\n  printf 'Bash is required\\n' >&2\n  exit 1\n}\n\nprintf 'Shell: %s\\n' \"$BASH_VERSION\"\n\n# Review this file with: shellcheck portable-check.sh",
      "keyPoints": [
        "صرح بنوع shell المطلوب في shebang.",
        "ShellCheck يكتشف أنماط أخطاء شائعة لكنه لا يغني عن الاختبار.",
        "راجع توفر الأدوات وخياراتها في البيئة المستهدفة."
      ],
      "exercise": "شغل ShellCheck على سكربت سابق، وأصلح التحذيرات التي تنطبق عليه مع توثيق أي suppression مبرر.",
      "quiz": {
        "question": "لماذا لا يجب افتراض أن /bin/sh هو Bash؟",
        "options": [
          "لأنه قد يشير إلى shell مختلف لا يدعم صيغ Bash",
          "لأنه يمنع تنفيذ الملفات",
          "لأن Bash لا يدعم shebang"
        ],
        "answer": 0,
        "explanation": "الأنظمة قد تربط /bin/sh بمفسر POSIX مختلف، لذلك يجب تحديد Bash عند الاعتماد على ميزاته."
      },
      "moduleId": "bash-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام صياغة Bash مع shebang يشير إلى sh.",
        "إخفاء كل تحذيرات ShellCheck دون مراجعة.",
        "افتراض أن خيارات GNU متاحة في كل نظام."
      ]
    }
  ]
}

export const phaseSixLessons: Record<string, LanguageLesson[]> = Object.fromEntries(
  Object.entries(lessonDrafts).map(([courseId, lessons]) => [courseId, lessons.map(completeLesson)]),
)
