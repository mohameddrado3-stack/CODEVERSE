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
      "id": "html-08",
      "title": "كيف يبني المتصفح شجرة DOM",
      "duration": "40–55 دقيقة",
      "objective": "فهم كيفية تحليل HTML وتحويله إلى شجرة DOM، والتمييز بين المصدر الأصلي وتمثيل المستند داخل المتصفح.",
      "explanation": [
        "عندما يقرأ المتصفح HTML، يحلل الرموز والعناصر وينشئ تمثيلًا شجريًا للمستند يسمى DOM. كل عنصر HTML يظهر عادة كعقدة، وترتبط العقد بعلاقات أب وأبناء وإخوة. هذا التمثيل هو ما تتعامل معه JavaScript عند الوصول إلى عناصر الصفحة.",
        "المتصفح قد يصلح بعض أخطاء HTML أثناء التحليل، لكن الاعتماد على هذا السلوك يجعل النتائج أصعب في التوقع. اكتب بنية صحيحة، وتجنب وضع عناصر في أماكن غير مسموحة أو إغلاق العناصر بترتيب خاطئ.",
        "مصدر HTML وDOM الحالي ليسا الشيء نفسه دائمًا؛ فقد تضيف JavaScript عناصر أو تغير سمات بعد التحميل. استخدم أدوات المطور لمعاينة شجرة DOM الفعلية، وافهم أن CSSOM وDOM يساهمان في بناء شجرة العرض التي يستخدمها المتصفح للرسم."
      ],
      "codeLabel": "document.html",
      "code": "<!doctype html>\n<html lang=\"ar\" dir=\"rtl\">\n<head><meta charset=\"UTF-8\"><title>DOM Demo</title></head>\n<body>\n  <main id=\"app\">\n    <h1>خريطة التعلم</h1>\n    <ul><li>HTML</li><li>CSS</li></ul>\n  </main>\n</body>\n</html>",
      "keyPoints": [
        "DOM تمثيل شجري للمستند يمكن للبرامج التعامل معه.",
        "قد تختلف شجرة DOM عن نص المصدر بعد إصلاح التحليل أو تعديل JavaScript.",
        "البنية الصحيحة تقلل اختلافات العرض والسلوك بين المتصفحات."
      ],
      "exercise": "اكتب صفحة بها header وmain وقائمة، ثم افحص العلاقات بين العقد في تبويب Elements بأدوات المطور.",
      "quiz": {
        "question": "ما DOM؟",
        "options": [
          "تمثيل شجري للمستند يمكن للبرامج التعامل معه",
          "ملف CSS منفصل",
          "قاعدة بيانات خارج المتصفح"
        ],
        "answer": 0,
        "explanation": "DOM واجهة وتمثيل للكائنات والعلاقات داخل المستند، وتستخدمه JavaScript وأدوات المتصفح للوصول إلى الصفحة وتعديلها."
      },
      "moduleId": "html-m1",
      "stage": "تأسيس",
      "commonMistakes": [
        "الخلط بين HTML الأصلي وشجرة DOM الحالية.",
        "اعتبار أي HTML غير صحيح سيُعرض بطريقة مضمونة.",
        "تعديل ترتيب DOM دون مراعاة المعنى وإتاحة الوصول."
      ]
    },
    {
      "id": "html-09",
      "title": "الصور المتجاوبة وتحميل الوسائط",
      "duration": "40–55 دقيقة",
      "objective": "اختيار صور مناسبة لأحجام الشاشات وكثافات العرض باستخدام srcset وsizes وpicture.",
      "explanation": [
        "إرسال صورة واحدة كبيرة لكل الأجهزة قد يستهلك بيانات أكثر من اللازم، بينما إرسال صورة صغيرة قد يجعلها غير واضحة على شاشة عالية الكثافة. يتيح srcset توفير عدة نسخ، ويستخدم المتصفح المعلومات لاختيار المورد الأنسب.",
        "السمة sizes تصف المساحة المتوقعة للصورة في التخطيط، وتساعد المتصفح على اختيار النسخة المناسبة قبل تحميلها. أما picture فيتيح اختيار مصادر مختلفة بحسب media أو type، مثل صور WebP أو AVIF مع fallback مناسب.",
        "استخدم width وheight أو aspect-ratio للمساعدة في حجز المساحة قبل التحميل وتقليل تحرك الصفحة. lazy loading مفيد للصور البعيدة عن الشاشة، لكن لا تؤخر تحميل صورة رئيسية ظاهرة فورًا دون سبب."
      ],
      "codeLabel": "responsive-image.html",
      "code": "<picture>\n  <source\n    type=\"image/avif\"\n    srcset=\"course-small.avif 480w, course-large.avif 1200w\"\n    sizes=\"(max-width: 600px) 100vw, 50vw\">\n  <img\n    src=\"course-large.jpg\"\n    srcset=\"course-small.jpg 480w, course-large.jpg 1200w\"\n    sizes=\"(max-width: 600px) 100vw, 50vw\"\n    width=\"1200\" height=\"800\"\n    loading=\"lazy\" alt=\"واجهة دورة تطوير الويب\">\n</picture>",
      "keyPoints": [
        "srcset يوفر نسخًا مختلفة ويختار المتصفح المورد المناسب.",
        "sizes تصف عرض الصورة المتوقع في التخطيط.",
        "احجز أبعاد الصورة واستخدم lazy loading للمحتوى غير الظاهر مبدئيًا."
      ],
      "exercise": "جهز نسختين من صورة واحدة، واستخدم picture وsrcset وsizes مع أبعاد ثابتة ونص بديل مناسب.",
      "quiz": {
        "question": "ما الغرض من sizes عند استخدام srcset بعروض مختلفة؟",
        "options": [
          "وصف عرض الصورة المتوقع في التخطيط لمساعدة اختيار المورد",
          "تحديد لون خلفية الصورة",
          "تغيير صيغة HTML إلى CSS"
        ],
        "answer": 0,
        "explanation": "sizes يصف مساحة العرض المتوقعة، ويستخدمه المتصفح مع srcset لاختيار ملف مناسب."
      },
      "moduleId": "html-m2",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام صور ضخمة في كل الشاشات.",
        "نسيان width وheight بما يسبب تحرك التخطيط.",
        "تطبيق lazy loading على صورة أساسية حرجة بلا قياس."
      ]
    }
  ],
  "css": [
    {
      "id": "css-08",
      "title": "Cascade وSpecificity و@layer",
      "duration": "45–60 دقيقة",
      "objective": "تحديد سبب فوز قاعدة CSS عند التعارض واستخدام Cascade Layers لتنظيم قواعد المشروع.",
      "explanation": [
        "عندما تتنافس أكثر من قاعدة على الخاصية نفسها، تحسم النتيجة وفق ترتيب الـ cascade الذي يشمل origin والأهمية والطبقة وspecificity وترتيب المصدر. فهم هذا الترتيب أفضل من إضافة !important عشوائيًا.",
        "Specificity تقارن وزن المحددات؛ محددات ID أعلى من class وattribute وpseudo-class، وهذه أعلى من محدد العنصر. لكن specificity ليست العامل الوحيد، فقد تتغلب طبقة أعلى أولوية على قاعدة ذات specificity أعلى بحسب ترتيب الطبقات.",
        "@layer تسمح بتقسيم القواعد إلى طبقات معلنة مثل reset وcomponents وutilities. هذا مفيد في المشاريع الكبيرة أو عند دمج مكتبات، لكنه يحتاج ترتيبًا مقصودًا للطبقات وفهم أولوية القواعد المهمة والعادية."
      ],
      "codeLabel": "cascade.css",
      "code": "@layer reset, base, components, utilities;\n\n@layer base {\n  button { color: #172033; }\n}\n\n@layer components {\n  .primary-button { color: white; background: #087f8c; }\n}\n\n@layer utilities {\n  .muted { opacity: .7; }\n}",
      "keyPoints": [
        "الـ cascade يحسم التعارض قبل النظر إلى ترتيب المصدر وحده.",
        "specificity تقارن أوزان المحددات ولا تعني أن القاعدة الأعلى دائمًا تفوز.",
        "@layer توفر ترتيبًا معلنًا للقواعد على مستوى المشروع."
      ],
      "exercise": "أنشئ ثلاث طبقات reset وcomponents وutilities، واختبر تعارض قاعدة عنصر مع class وقاعدة داخل طبقة أعلى.",
      "quiz": {
        "question": "ما الفائدة الأساسية من @layer؟",
        "options": [
          "تنظيم أولوية مجموعات قواعد CSS عند التعارض",
          "تحويل CSS إلى JavaScript",
          "منع استخدام المحددات"
        ],
        "answer": 0,
        "explanation": "طبقات cascade تسمح بإدارة ترتيب مجموعات القواعد بصورة أوضح، خصوصًا في المشاريع الكبيرة."
      },
      "moduleId": "css-m1",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام !important لإخفاء سبب التعارض.",
        "الاعتقاد أن specificity هي العامل الوحيد.",
        "إعلان طبقات دون تحديد ترتيب متوقع لها."
      ]
    },
    {
      "id": "css-09",
      "title": "Overflow وPosition وسياقات التكديس",
      "duration": "40–55 دقيقة",
      "objective": "فهم قص المحتوى وتدفق العناصر والتموضع وسياقات z-index لحل مشكلات الواجهة بدقة.",
      "explanation": [
        "خاصية overflow تتحكم فيما يحدث عندما يتجاوز المحتوى مساحة العنصر؛ قد يظهر أو يقص أو يصبح قابلًا للتمرير. اختيار auto أو hidden أو clip يجب أن يعتمد على سلوك المحتوى المطلوب، لا على إخفاء مشكلة التخطيط فقط.",
        "position: relative يتيح إزاحة العنصر مع الاحتفاظ بمكانه في التدفق، بينما absolute يخرجه من التدفق ويضعه بالنسبة إلى أقرب ancestor مناسب ذي positioning. fixed وsticky لهما سلوكيات مختلفة مرتبطة بالنافذة أو حاوية التمرير.",
        "z-index يعمل داخل سياق التكديس، وقد لا يستطيع عنصر ذو قيمة كبيرة تجاوز عنصر داخل سياق أعلى. خصائص مثل transform وopacity وبعض خصائص التموضع قد تنشئ stacking context جديدًا؛ افحص شجرة السياقات بدل زيادة الرقم بلا نهاية."
      ],
      "codeLabel": "layers.css",
      "code": ".panel {\n  position: relative;\n  overflow: auto;\n  max-height: 20rem;\n}\n\n.panel__badge {\n  position: absolute;\n  inset-block-start: .75rem;\n  inset-inline-end: .75rem;\n  z-index: 1;\n}\n\n.dialog-layer {\n  position: fixed;\n  inset: 0;\n  z-index: 100;\n}",
      "keyPoints": [
        "overflow يحدد كيفية التعامل مع المحتوى الزائد.",
        "absolute يتموضع بالنسبة إلى أقرب ancestor مناسب.",
        "z-index لا يعبر سياقات التكديس كما لو كان ترتيبًا عالميًا."
      ],
      "exercise": "أنشئ لوحة قابلة للتمرير مع شارة موضوعة داخلها، ثم أضف طبقة حوار فوق الصفحة واختبر stacking contexts.",
      "quiz": {
        "question": "لماذا قد لا يظهر عنصر z-index: 9999 فوق عنصر آخر؟",
        "options": [
          "لأنه داخل stacking context أدنى لا يمكنه تجاوزه",
          "لأن z-index يقبل أرقامًا سالبة فقط",
          "لأن overflow يغير لون العنصر"
        ],
        "answer": 0,
        "explanation": "قيم z-index تقارن ضمن سياقات التكديس. يجب فحص السياق الذي ينتمي إليه كل عنصر."
      },
      "moduleId": "css-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "إضافة z-index كبير دون فحص stacking context.",
        "استخدام overflow hidden لإخفاء تجاوز غير مفهوم.",
        "نسيان أن absolute يخرج العنصر من التدفق الطبيعي."
      ]
    }
  ],
  "javascript": [
    {
      "id": "js-11",
      "title": "Lexical Scope وClosures",
      "duration": "45–60 دقيقة",
      "objective": "فهم النطاق المعجمي وكيف تحتفظ الدوال الداخلية بإمكانية الوصول إلى بيئة إنشائها.",
      "explanation": [
        "النطاق يحدد أين يمكن الوصول إلى اسم متغير. JavaScript تستخدم lexical scope؛ أي أن مكان تعريف الدالة في الشيفرة هو ما يحدد المتغيرات التي يمكنها الوصول إليها، وليس مكان استدعائها.",
        "Closure يحدث عندما تحتفظ دالة بمرجع إلى متغيرات من النطاق الذي أنشئت فيه، حتى بعد انتهاء تنفيذ الدالة الخارجية. هذا مفيد لإنشاء حالة خاصة لا يمكن تعديلها إلا عبر واجهة محددة.",
        "Closures أساس لأنماط مثل factories وcallbacks وبعض hooks. لكنها قد تحتفظ بمراجع إلى كائنات كبيرة أطول مما يلزم؛ لذلك افهم دورة الحياة وأزل event listeners والاشتراكات عندما تنتهي الحاجة إليها."
      ],
      "codeLabel": "counter.js",
      "code": "function createCounter(start = 0) {\n  let value = start;\n  return {\n    increment() { value += 1; return value; },\n    current() { return value; }\n  };\n}\n\nconst counter = createCounter(4);\nconsole.log(counter.increment());\nconsole.log(counter.current());",
      "keyPoints": [
        "Lexical scope يعتمد على مكان التعريف.",
        "Closure يحتفظ ببيئة خارجية لازمة لاستمرار عمل الدالة.",
        "يمكن استخدام closures لإخفاء الحالة وتقديم عمليات مضبوطة عليها."
      ],
      "exercise": "اكتب factory تنشئ عدادًا لكل مستخدم على حدة، بحيث لا تشترك العدادات في القيمة نفسها.",
      "quiz": {
        "question": "ما الذي يجعل closure ممكنًا؟",
        "options": [
          "احتفاظ الدالة بالوصول إلى بيئة النطاق الذي أُنشئت فيه",
          "تشغيل الدالة مرة واحدة فقط",
          "تحويل المتغيرات إلى global"
        ],
        "answer": 0,
        "explanation": "الدالة الداخلية تحتفظ بإمكانية الوصول إلى bindings من النطاق المعجمي الذي أُنشئت فيه."
      },
      "moduleId": "js-m3",
      "stage": "متقدم",
      "commonMistakes": [
        "الخلط بين lexical scope ومكان استدعاء الدالة.",
        "إنشاء حالة عامة مشتركة دون قصد.",
        "ترك callbacks أو listeners تحتفظ بمراجع بعد انتهاء الحاجة."
      ]
    },
    {
      "id": "js-12",
      "title": "DOM Events وEvent Delegation",
      "duration": "45–60 دقيقة",
      "objective": "التعامل مع أحداث DOM وفهم bubbling واستخدام التفويض لتقليل عدد معالجات الأحداث.",
      "explanation": [
        "عند وقوع حدث مثل click، يمر الحدث بمراحل منها capturing وtarget وbubbling. في bubbling ينتقل الحدث من العنصر المستهدف إلى أسلافه، ما يسمح لعنصر أعلى بالتعامل مع أحداث أبنائه.",
        "Event delegation يعني إضافة listener واحد إلى عنصر أب بدل listener لكل عنصر فرعي. استخدم event.target أو closest لتحديد العنصر المقصود، وتحقق أن النتيجة داخل الحاوية المتوقعة قبل تنفيذ الإجراء.",
        "ليس كل حدث bubbles، وبعض العناصر لها سلوك افتراضي مثل إرسال النموذج أو الانتقال بالرابط. استخدم preventDefault فقط عندما تحتاج إلى منع السلوك الافتراضي عمدًا، وstopPropagation فقط عندما يكون إيقاف الانتشار جزءًا واضحًا من التصميم."
      ],
      "codeLabel": "delegation.js",
      "code": "const list = document.querySelector(\"#tasks\");\n\nlist.addEventListener(\"click\", (event) => {\n  const button = event.target.closest(\"[data-action='remove']\");\n  if (!button || !list.contains(button)) return;\n\n  const item = button.closest(\"li\");\n  item?.remove();\n});",
      "keyPoints": [
        "Bubbling يسمح للحدث بالانتقال إلى العناصر الأسلاف.",
        "Event delegation يستفيد من listener على الحاوية.",
        "استخدم preventDefault وstopPropagation فقط عند وجود سبب."
      ],
      "exercise": "أنشئ قائمة مهام تسمح بحذف عناصرها باستخدام listener واحد على القائمة بدل إضافة listener لكل زر.",
      "quiz": {
        "question": "لماذا يعمل Event Delegation مع عناصر أضيفت لاحقًا؟",
        "options": [
          "لأن الحدث يصعد إلى العنصر الأب الذي يحمل listener",
          "لأن المتصفح ينشئ listeners تلقائيًا لكل عنصر",
          "لأن العناصر الجديدة لا تصدر أحداثًا"
        ],
        "answer": 0,
        "explanation": "في أحداث bubbling، يمكن للعنصر الأب استقبال الحدث حتى لو أضيف العنصر الفرعي بعد إعداد listener."
      },
      "moduleId": "js-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "افتراض أن event.target هو الزر دائمًا.",
        "عدم التحقق أن العنصر المستهدف داخل الحاوية.",
        "إيقاف propagation بلا ضرورة."
      ]
    }
  ],
  "typescript": [
    {
      "id": "ts-09",
      "title": "Interfaces وFunction Contracts",
      "duration": "40–55 دقيقة",
      "objective": "تصميم عقود أنواع للكائنات والدوال واستخدام الخصائص الاختيارية والقراءة فقط بصورة واضحة.",
      "explanation": [
        "Interface تصف شكل كائن أو عقدًا يمكن لأنواع مختلفة تحقيقه. تساعد على تحديد خصائص البيانات التي يحتاجها جزء من النظام دون ربطه بتفاصيل تنفيذ محددة.",
        "يمكن للخصائص أن تكون اختيارية باستخدام ? أو للقراءة فقط باستخدام readonly. اختيار optional يجب أن يعكس احتمال غياب القيمة في البيانات، وليس مجرد رغبة في جعل المترجم أقل صرامة.",
        "يمكن للدوال استقبال interface وإرجاع interface حتى تعتمد على العقد بدل صنف محدد. استخدم النوع الأضيق الذي يحتاجه المستهلك، ولا توسع العقد إلى خصائص غير مستخدمة تجعل الاختبار والتنفيذ أصعب."
      ],
      "codeLabel": "contracts.ts",
      "code": "interface CourseSummary {\n  readonly id: string;\n  title: string;\n  subtitle?: string;\n}\n\nfunction formatCourse(course: CourseSummary): string {\n  return course.subtitle\n    ? course.title + \" — \" + course.subtitle\n    : course.title;\n}\n\nconst course: CourseSummary = { id: \"web-1\", title: \"Web Basics\" };",
      "keyPoints": [
        "Interface تصف عقدًا لشكل البيانات.",
        "optional property يجب أن تعكس احتمال الغياب الحقيقي.",
        "readonly يمنع إعادة الإسناد عبر هذا المرجع النوعي."
      ],
      "exercise": "صمم interface لبطاقة مشروع، مع معرف ثابت وحالة اختيارية، ثم اكتب دالة تعرض وصفًا منها.",
      "quiz": {
        "question": "ماذا تعني الخاصية subtitle?: string؟",
        "options": [
          "قد تكون الخاصية غير موجودة أو تحمل نصًا",
          "يجب أن تكون قيمتها null دائمًا",
          "يتم حذفها من JavaScript تلقائيًا"
        ],
        "answer": 0,
        "explanation": "علامة ? تجعل الخاصية اختيارية في النوع، ولا تضيف تحققًا وقت التشغيل."
      },
      "moduleId": "ts-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "جعل الخصائص اختيارية دون حاجة حقيقية.",
        "الاعتقاد أن readonly يمنع تعديل الكائن من كل المراجع.",
        "استخدام interface كبيرة لا يحتاج المستهلك لمعظمها."
      ]
    },
    {
      "id": "ts-10",
      "title": "Classes وAccess Modifiers",
      "duration": "45–60 دقيقة",
      "objective": "استخدام الأصناف والمُنشئات ومحددات الوصول لتنظيم الحالة والسلوك مع فهم حدود الحماية النوعية.",
      "explanation": [
        "Class تجمع بيانات وسلوكًا في قالب واحد، وينشئ constructor الكائن ويهيئ حالته. استخدم properties لتمثيل البيانات وmethods للعمليات المرتبطة بها، وحافظ على invariants حتى لا يبدأ الكائن بحالة غير صالحة.",
        "public وprivate وprotected تحدد الوصول عبر TypeScript. هذه القيود فحص ساكن للمترجم في أغلب الاستخدامات ولا تتحول كلها إلى حماية أمنية وقت التشغيل؛ لا تستخدمها بدل التحقق من المدخلات أو صلاحيات النظام.",
        "implements يسمح للصنف بتحقيق interface، بينما extends يورث من صنف آخر. لا تستخدم الوراثة لمجرد مشاركة بضعة أسطر؛ composition غالبًا أبسط عندما تكون العلاقة بين الكائنات علاقة استخدام لا علاقة نوع."
      ],
      "codeLabel": "course.ts",
      "code": "interface Identifiable {\n  readonly id: string;\n}\n\nclass Course implements Identifiable {\n  constructor(\n    public readonly id: string,\n    private title: string\n  ) {\n    if (!title.trim()) throw new Error(\"Title is required\");\n  }\n\n  rename(nextTitle: string) {\n    if (!nextTitle.trim()) throw new Error(\"Invalid title\");\n    this.title = nextTitle;\n  }\n}",
      "keyPoints": [
        "constructor يهيئ الحالة الأولية للكائن.",
        "محددات الوصول في TypeScript ليست بديلًا عن الأمان وقت التشغيل.",
        "استخدم composition عندما لا تكون علاقة الوراثة منطقية."
      ],
      "exercise": "أنشئ class لمشروع يحتوي معرفًا ثابتًا واسمًا خاصًا ودالة لتغيير الاسم بعد التحقق منه.",
      "quiz": {
        "question": "هل private في TypeScript وحدها تمنع الوصول إلى القيمة على مستوى JavaScript runtime؟",
        "options": [
          "ليس دائمًا؛ private التقليدية فحص وقت الترجمة، ولها صيغة # مختلفة",
          "نعم في جميع البيئات وتعمل كتشفير",
          "تحول الخاصية إلى قاعدة بيانات"
        ],
        "answer": 0,
        "explanation": "private التقليدية من TypeScript تقيد الوصول ساكنًا. حقول JavaScript الخاصة التي تبدأ بـ # لها semantics وقت التشغيل."
      },
      "moduleId": "ts-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "اعتبار access modifiers حماية أمنية كاملة.",
        "استخدام الوراثة لتمرير كود مشترك فقط.",
        "السماح بإنشاء كائن بحالة أولية غير صالحة."
      ]
    }
  ],
  "python": [
    {
      "id": "py-09",
      "title": "Lists وTuples وSets وDictionaries",
      "duration": "45–60 دقيقة",
      "objective": "اختيار بنية البيانات المناسبة بحسب ترتيب العناصر والتعديل والبحث والتكرار.",
      "explanation": [
        "list تحفظ ترتيب العناصر وتسمح بالتعديل والتكرار، وهي مناسبة للتسلسلات التي قد تتغير. tuple تحفظ مجموعة مرتبة لا يعاد إسناد عناصرها، ويمكن استخدامها لتمثيل سجل ثابت أو مفتاح مركب إذا كانت عناصرها قابلة للتجزئة.",
        "set تخزن عناصر فريدة وتناسب اختبار العضوية وإزالة التكرار، بينما dict تربط مفاتيح بقيم وتوفر وصولًا سريعًا عادة بالمفتاح. اختيار البنية المناسبة يوضح نية البرنامج ويؤثر في التعقيد والأداء.",
        "افهم أن tuple لا تجعل كل كائن داخلها immutable تلقائيًا؛ قد تحتوي على قائمة قابلة للتغيير. كذلك يجب أن تكون مفاتيح dict وعناصر set قابلة للتجزئة. لا تستخدم بنية بيانات لمجرد familiarity؛ اربطها بالعمليات التي تنفذها كثيرًا."
      ],
      "codeLabel": "collections.py",
      "code": "students = [\"Mona\", \"Ali\", \"Mona\"]\nunique_names = set(students)\n\nscores = {\"Mona\": 92, \"Ali\": 85}\nfor name, score in scores.items():\n    print(name, score)\n\nsummary = (len(students), len(unique_names))\nprint(\"total, unique:\", summary)",
      "keyPoints": [
        "list للتسلسلات المرتبة القابلة للتعديل.",
        "set للعناصر الفريدة واختبار العضوية.",
        "dict لربط مفتاح بقيمة، ويجب أن يكون المفتاح hashable."
      ],
      "exercise": "استخدم list لتخزين أسماء، وset لاستخراج الفريد، وdict لربط كل اسم بدرجة.",
      "quiz": {
        "question": "أي بنية مناسبة لربط اسم طالب بدرجته؟",
        "options": [
          "dict",
          "set",
          "range"
        ],
        "answer": 0,
        "explanation": "dict تربط مفاتيح بقيم، ولذلك تلائم الربط بين اسم الطالب ودرجته."
      },
      "moduleId": "py-m4",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام قائمة للبحث المتكرر دون التفكير في set أو dict.",
        "افتراض أن tuple تجعل العناصر الداخلية غير قابلة للتغيير.",
        "استخدام كائن غير قابل للتجزئة كمفتاح dict."
      ]
    },
    {
      "id": "py-10",
      "title": "Classes وDataclasses وComposition",
      "duration": "45–60 دقيقة",
      "objective": "نمذجة البيانات والسلوك باستخدام classes واختيار dataclass أو composition عندما يناسب التصميم.",
      "explanation": [
        "Class تعرف خصائص وسلوك كائنات من نوع معين. __init__ تهيئ الحالة، وself يشير إلى الكائن الحالي. اجعل الحالة الداخلية متسقة، ولا تنشئ خصائص عامة دون التفكير في القواعد التي تحكمها.",
        "dataclasses تقلل الكود المتكرر للأصناف التي تركز على تخزين البيانات، وتولد methods مثل __init__ و__repr__ و__eq__ وفق الإعدادات. لا تستخدمها تلقائيًا إذا كان الصنف يحمل منطقًا معقدًا أو يحتاج قواعد مساواة خاصة.",
        "Composition تعني أن كائنًا يحتوي على كائنات أخرى لتنفيذ مسؤولياته، وهي غالبًا أكثر مرونة من inheritance عندما لا توجد علاقة is-a حقيقية. افصل المسؤوليات واكتب اختبارات للسلوك بدل اختبار تفاصيل التنفيذ فقط."
      ],
      "codeLabel": "models.py",
      "code": "from dataclasses import dataclass\n\n@dataclass\nclass Course:\n    title: str\n    lesson_count: int = 0\n\n    def add_lesson(self):\n        self.lesson_count += 1\n\n\n@dataclass\nclass LearningPlan:\n    course: Course\n    target_lessons: int\n\n    def remaining(self):\n        return max(0, self.target_lessons - self.course.lesson_count)",
      "keyPoints": [
        "class تجمع الحالة والسلوك.",
        "dataclass تقلل boilerplate لكائنات البيانات.",
        "composition تتيح تركيب مسؤوليات دون وراثة غير لازمة."
      ],
      "exercise": "أنشئ Course وLearningPlan بحيث تحتوي الخطة على كائن الدورة وتحسب عدد الدروس المتبقية.",
      "quiz": {
        "question": "متى تكون dataclass اختيارًا مناسبًا؟",
        "options": [
          "عندما يكون الصنف غالبًا نموذج بيانات يحتاج methods قياسية مولدة",
          "عندما نحتاج إخفاء كل البيانات تلقائيًا",
          "عندما لا يحتوي البرنامج على كائنات"
        ],
        "answer": 0,
        "explanation": "dataclass مفيدة لتقليل الكود المتكرر في الأصناف التي تركز على حمل البيانات."
      },
      "moduleId": "py-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام inheritance لكل علاقة بين كائنين.",
        "تعديل متغير class مشترك بدل instance attribute.",
        "اختيار dataclass دون فهم سلوك المقارنة والحقول القابلة للتغيير."
      ]
    }
  ],
  "java": [
    {
      "id": "java-09",
      "title": "OOP: Composition وPolymorphism",
      "duration": "45–60 دقيقة",
      "objective": "تصميم أصناف مترابطة باستخدام composition وواجهات وتعدد الأشكال دون تعقيد وراثي زائد.",
      "explanation": [
        "الوراثة تسمح لصنف فرعي بتوسيع أو تخصيص سلوك صنف أساسي، لكن العلاقة يجب أن تكون is-a حقيقية. إذا كان الكائن يستخدم كائنًا آخر لتنفيذ مهمة، فغالبًا composition أوضح.",
        "Interface تحدد عقدًا يمكن لعدة أصناف تطبيقه. عند تمرير كائن عبر interface يستطيع المستهلك الاعتماد على السلوك المطلوب بدل معرفة الصنف الفعلي، وهذا هو أحد أشكال polymorphism.",
        "حافظ على encapsulation واجعل الحالة الداخلية محمية من التغيير العشوائي. لا تورث لمجرد إعادة استخدام method؛ فالعلاقة الضعيفة قد تجعل التغييرات في الصنف الأساسي تكسر أصنافًا فرعية غير متوقعة."
      ],
      "codeLabel": "Learning.java",
      "code": "interface ProgressReporter {\n    String report();\n}\n\nclass Course implements ProgressReporter {\n    private final String title;\n    private int completed;\n\n    Course(String title) { this.title = title; }\n    public String report() {\n        return title + \": \" + completed;\n    }\n}\n\nclass Dashboard {\n    String render(ProgressReporter reporter) {\n        return reporter.report();\n    }\n}",
      "keyPoints": [
        "استخدم الوراثة عند وجود علاقة is-a صحيحة.",
        "Interface تفصل المستهلك عن نوع التنفيذ.",
        "Composition مناسبة عندما يحتاج كائن إلى استخدام خدمة أخرى."
      ],
      "exercise": "صمم واجهة ProgressReporter وطبّقها في صنفين مختلفين، ثم مرر كليهما إلى دالة واحدة.",
      "quiz": {
        "question": "ما الميزة التي تقدمها interface في هذا المثال؟",
        "options": [
          "تمكين المستهلك من العمل مع تنفيذات مختلفة عبر عقد واحد",
          "منع إنشاء كائنات",
          "تحويل كل الأصناف إلى صنف واحد"
        ],
        "answer": 0,
        "explanation": "الواجهة تحدد السلوك المطلوب وتسمح بتعدد التنفيذات دون ربط المستهلك بصنف محدد."
      },
      "moduleId": "java-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام الوراثة لعلاقات ليست is-a.",
        "إضافة methods غير ضرورية إلى interface.",
        "كشف الحالة الداخلية بدل تقديم عمليات واضحة."
      ]
    },
    {
      "id": "java-10",
      "title": "Files وExceptions وtry-with-resources",
      "duration": "45–60 دقيقة",
      "objective": "قراءة وكتابة الملفات مع معالجة الاستثناءات وضمان إغلاق الموارد تلقائيًا.",
      "explanation": [
        "التعامل مع الملفات عملية قد تفشل بسبب غياب المسار أو صلاحيات الوصول أو مشاكل الإدخال والإخراج. لذلك يجب اختيار API واضح وتحديد charset عند التعامل مع النصوص لتجنب الاعتماد على ترميز افتراضي غير متوقع.",
        "try-with-resources يغلق الموارد التي تطبق AutoCloseable تلقائيًا عند الخروج من النطاق، سواء انتهت العملية بنجاح أو حدث استثناء. هذا يقلل تسرب file handles ويجعل إدارة الموارد أكثر موثوقية.",
        "تعامل مع الاستثناء في المستوى الذي يستطيع اتخاذ قرار مفيد. لا تلتقط Exception عامة ثم تتجاهلها، ولا تستخدم رسالة الخطأ وحدها لتحديد نوع العطل. أضف سياقًا مناسبًا مع الحفاظ على السبب الأصلي للاستثناء."
      ],
      "codeLabel": "FileSummary.java",
      "code": "import java.io.IOException;\nimport java.nio.file.Files;\nimport java.nio.file.Path;\nimport java.nio.charset.StandardCharsets;\n\npublic class FileSummary {\n    public static void main(String[] args) throws IOException {\n        Path file = Path.of(\"notes.txt\");\n        try (var reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {\n            String line;\n            while ((line = reader.readLine()) != null) {\n                System.out.println(line);\n            }\n        }\n    }\n}",
      "keyPoints": [
        "حدد charset عند قراءة النصوص وكتابتها.",
        "try-with-resources يغلق الموارد تلقائيًا.",
        "التقط الاستثناء في طبقة تستطيع التعامل معه."
      ],
      "exercise": "اقرأ ملف نصي UTF-8 سطرًا بسطر، وتعامل مع حالة عدم وجود الملف برسالة واضحة.",
      "quiz": {
        "question": "ما فائدة try-with-resources؟",
        "options": [
          "إغلاق الموارد تلقائيًا عند الخروج من النطاق",
          "تحويل الاستثناء إلى قيمة null",
          "منع كل أخطاء الملفات"
        ],
        "answer": 0,
        "explanation": "يغلق Java الموارد التي تطبق AutoCloseable في نهاية النطاق حتى لو حدث استثناء."
      },
      "moduleId": "java-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "عدم تحديد الترميز.",
        "ابتلاع IOException دون تسجيل أو معالجة.",
        "إغلاق الموارد يدويًا في مسار واحد فقط."
      ]
    }
  ],
  "kotlin": [
    {
      "id": "kt-09",
      "title": "Lambdas وHigher-Order Functions",
      "duration": "40–55 دقيقة",
      "objective": "استخدام lambdas والدوال عالية الرتبة لتمرير السلوك وتحويل المجموعات بطريقة موجزة وآمنة.",
      "explanation": [
        "Lambda تعبير ينشئ دالة دون اسم مستقل. يمكن تخزينها في متغير أو تمريرها كمعامل، ويستنتج المترجم أنواعها غالبًا من السياق. استخدم أسماء معاملات واضحة عندما يصبح التعبير غير بسيط.",
        "Higher-order function تستقبل دالة أو تعيد دالة. هذا يسمح بإنشاء أدوات عامة مثل map وfilter أو عمليات مخصصة تُحدد طريقة المعالجة من الخارج.",
        "لا تجعل سلسلة lambdas طويلة لدرجة يصعب قراءتها. عندما يصبح المنطق متعدد الخطوات، انقله إلى دالة ذات اسم يوضح غرضها. انتبه أيضًا إلى احتفاظ lambda بمرجع إلى كائنات خارجية إذا كانت ستعيش فترة طويلة."
      ],
      "codeLabel": "Collections.kt",
      "code": "data class Lesson(val title: String, val completed: Boolean)\n\nfun completedTitles(\n    lessons: List<Lesson>,\n    transform: (String) -> String\n): List<String> {\n    return lessons\n        .filter { it.completed }\n        .map { transform(it.title) }\n}\n\nval result = completedTitles(lessons) { title -> title.uppercase() }",
      "keyPoints": [
        "Lambda تعبير دالة يمكن تمريره كقيمة.",
        "Higher-order function تستقبل أو تعيد دالة.",
        "انقل منطق lambda المعقد إلى دالة مسماة."
      ],
      "exercise": "اكتب دالة تستقبل قائمة ودالة تحويل، ثم تعيد العناصر المكتملة بعد تطبيق التحويل.",
      "quiz": {
        "question": "ما المقصود بـ higher-order function؟",
        "options": [
          "دالة تستقبل دالة أخرى أو تعيد دالة",
          "دالة لا تستقبل معاملات مطلقًا",
          "دالة تعمل فقط على Android"
        ],
        "answer": 0,
        "explanation": "يمكن للدوال في Kotlin أن تُمرر كقيم؛ والدالة التي تستقبل أو تعيد دالة تسمى higher-order."
      },
      "moduleId": "kt-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام it في lambda متداخلة بلا أسماء توضيحية.",
        "كتابة تعبير طويل بدل دالة واضحة.",
        "نسيان أن lambda قد تحتفظ بمراجع إلى نطاقها الخارجي."
      ]
    },
    {
      "id": "kt-10",
      "title": "Data Classes وSealed Classes",
      "duration": "45–60 دقيقة",
      "objective": "اختيار data class لنماذج البيانات وsealed class لتمثيل حالات مغلقة يمكن فحصها exhaustively.",
      "explanation": [
        "data class مناسبة لنماذج البيانات وتولد methods مثل equals وhashCode وtoString وcopy بناءً على خصائص constructor الأساسية. copy تنشئ نسخة سطحية ولا تحول الكائنات الداخلية إلى immutable تلقائيًا.",
        "sealed class أو sealed interface تحدد مجموعة حالات معروفة يمكن للمترجم التحقق منها عند استخدام when. هذا مناسب لنتائج التحميل أو أحداث الواجهة حيث تختلف البيانات المطلوبة لكل حالة.",
        "لا تخلط بين نموذج بيانات وحالة سلوك. استخدم data class لتمثيل قيمة ذات خصائص، وsealed hierarchy عندما تريد مجموعة أنواع محددة ومعالجة كل احتمال بوضوح."
      ],
      "codeLabel": "UiState.kt",
      "code": "data class Course(val id: String, val title: String)\n\nsealed interface UiState {\n    data object Loading : UiState\n    data class Success(val courses: List<Course>) : UiState\n    data class Error(val message: String) : UiState\n}\n\nfun message(state: UiState): String = when (state) {\n    UiState.Loading -> \"Loading\"\n    is UiState.Success -> \"Courses: ${state.courses.size}\"\n    is UiState.Error -> state.message\n}",
      "keyPoints": [
        "data class مناسبة لنماذج البيانات.",
        "sealed hierarchy تمثل مجموعة حالات مغلقة.",
        "when يستطيع معالجة الحالات المعروفة بصورة شاملة."
      ],
      "exercise": "صمم UiState لعملية تحميل ملف، مع حالات loading وsuccess وerror وبيانات مناسبة لكل حالة.",
      "quiz": {
        "question": "لماذا تكون sealed interface مناسبة لحالة واجهة؟",
        "options": [
          "لأنها تمثل مجموعة حالات معروفة ويسهل فحصها بالكامل",
          "لأنها تخزن البيانات على الخادم",
          "لأنها تمنع استخدام when"
        ],
        "answer": 0,
        "explanation": "الأنواع المغلقة تسمح للمترجم بمعرفة الحالات الممكنة ومراجعة أن when يغطيها."
      },
      "moduleId": "kt-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "وضع حقول غير ملائمة في كل الحالات.",
        "استخدام String عشوائي لتمثيل حالات مغلقة.",
        "افتراض أن copy تنفذ deep copy."
      ]
    }
  ],
  "cpp": [
    {
      "id": "cpp-09",
      "title": "Value Categories وConst Correctness",
      "duration": "45–60 دقيقة",
      "objective": "فهم التمييز العملي بين القيمة والمرجع والثوابت واختيار تمرير المعاملات بما يقلل النسخ ويحافظ على الصحة.",
      "explanation": [
        "في C++ اختيار طريقة تمرير المعامل يؤثر في النسخ والملكية وإمكانية التعديل. التمرير بالقيمة مناسب للقيم الصغيرة أو عندما تحتاج نسخة مستقلة، والمرجع يسمح بالتعامل مع الكائن الأصلي دون نسخة إضافية.",
        "استخدم const reference لقراءة كائن كبير دون نسخه ودون السماح للدالة بتعديله. أما rvalue references فتظهر في سياقات move semantics وperfect forwarding، ويجب فهمها في سياق نقل الموارد لا استخدامها بشكل عشوائي.",
        "Const correctness توثق ما إذا كانت الدالة تغير الحالة. اجعل methods التي لا تغير الكائن const، ومرر البيانات للقراءة عبر const reference عند الحاجة. هذه العقود تجعل واجهة الصنف أوضح وتساعد المترجم على رفض تغييرات غير مقصودة."
      ],
      "codeLabel": "references.cpp",
      "code": "#include <iostream>\n#include <string>\n\nvoid printTitle(const std::string& title) {\n    std::cout << title << '\\n';\n}\n\nclass Course {\npublic:\n    explicit Course(std::string title) : title_(std::move(title)) {}\n    const std::string& title() const { return title_; }\nprivate:\n    std::string title_;\n};",
      "keyPoints": [
        "القيمة قد تنشئ نسخة، والمرجع يتعامل مع الكائن الأصلي.",
        "const reference مناسب للقراءة دون نسخ أو تعديل.",
        "ضع const على methods التي لا تغير الحالة."
      ],
      "exercise": "راجع دوال مشروع صغير وحدد أي معاملات تمر بالقيمة وأيها تحتاج const reference، وأضف const إلى methods القراءة.",
      "quiz": {
        "question": "ما فائدة const reference لمعامل من نوع string كبير؟",
        "options": [
          "تجنب النسخ ومنع الدالة من تعديل الكائن عبر هذا المرجع",
          "إنشاء نسخة مستقلة قابلة للتعديل",
          "تحويل النص إلى pointer خام"
        ],
        "answer": 0,
        "explanation": "const reference يسمح بقراءة الكائن دون نسخه، ويمنع التعديل عبر هذا المرجع."
      },
      "moduleId": "cpp-m2",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام references لكائنات عمرها انتهى.",
        "تمرير كل شيء بالمؤشر بدل عقد واضح.",
        "نسيان const على دوال القراءة."
      ]
    },
    {
      "id": "cpp-10",
      "title": "RAII وإدارة موارد C++",
      "duration": "45–60 دقيقة",
      "objective": "تطبيق مبدأ RAII لربط عمر المورد بعمر الكائن وتقليل أخطاء التسرب وإدارة الموارد يدويًا.",
      "explanation": [
        "الموارد تشمل الذاكرة والملفات والأقفال ومقابض النظام، وليس الذاكرة فقط. RAII يربط امتلاك المورد بعمر كائن، فينشأ المورد داخل constructor ويُحرر داخل destructor عند انتهاء عمر الكائن.",
        "smart pointers مثل unique_ptr وshared_ptr تنظم ملكية الذاكرة الديناميكية. استخدم unique_ptr عندما يوجد مالك واحد، ولا تستخدم shared_ptr إلا عندما تحتاج مشاركة الملكية بالفعل؛ فالمشاركة غير الضرورية قد تجعل دورة حياة الكائن غير واضحة.",
        "يفيد RAII أيضًا مع std::lock_guard لإدارة mutex ومع streams لإدارة الملفات. لا تعتمد على مسار خروج يدوي واحد لتنظيف الموارد؛ صمم الكائن بحيث يتحرر المورد تلقائيًا عند مغادرة النطاق."
      ],
      "codeLabel": "raii.cpp",
      "code": "#include <fstream>\n#include <memory>\n#include <string>\n\nint main() {\n    auto output = std::make_unique<std::ofstream>(\"report.txt\");\n    if (!*output) return 1;\n    *output << \"Course report\\n\";\n    // ofstream closes when its owning object is destroyed\n}",
      "keyPoints": [
        "RAII يربط المورد بعمر كائن.",
        "unique_ptr يعبّر عن ملكية منفردة.",
        "RAII ينطبق على الملفات والأقفال وموارد أخرى."
      ],
      "exercise": "استخدم unique_ptr لتمثيل ملكية كائن ديناميكي، ثم اقرأ مثالًا يستخدم lock_guard لإدارة قفل تلقائيًا.",
      "quiz": {
        "question": "متى يكون unique_ptr مناسبًا؟",
        "options": [
          "عندما يكون للكائن مالك واحد واضح",
          "عندما يجب أن يمتلكه كل كائن في البرنامج",
          "عندما تريد عدم تحرير الذاكرة أبدًا"
        ],
        "answer": 0,
        "explanation": "unique_ptr يعبر عن ملكية منفردة ويحرر المورد عند انتهاء عمر المالك."
      },
      "moduleId": "cpp-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام new وdelete يدويًا دون ضرورة.",
        "استخدام shared_ptr لكل شيء.",
        "نسيان أن RAII يشمل موارد غير الذاكرة أيضًا."
      ]
    }
  ],
  "csharp": [
    {
      "id": "cs-09",
      "title": "Generics وCollections في C#",
      "duration": "45–60 دقيقة",
      "objective": "استخدام الأنواع العامة ومجموعات .NET لاختيار بنية مناسبة تحفظ أمان الأنواع وتوضح العمليات المطلوبة.",
      "explanation": [
        "Generics تسمح بكتابة أصناف ودوال تعمل مع أنواع مختلفة دون فقدان أمان الأنواع. List<T> وDictionary<TKey,TValue> أمثلة شائعة، حيث يحدد النوع العام شكل العناصر أو المفاتيح والقيم.",
        "اختر collection بحسب نمط الاستخدام: List للتسلسل المرتب، HashSet للعناصر الفريدة، Dictionary للوصول عبر مفتاح، وQueue أو Stack لطوابير أو مكدسات. يجب أن تعكس البنية العمليات الأساسية المتكررة في التطبيق.",
        "قيود النوع where تسمح بتحديد ما يجب أن يقدمه T، مثل class أو interface محددة. لا تضف قيودًا أكثر من اللازم؛ اكتفِ بالعقد الذي تحتاجه الدالة أو الصنف."
      ],
      "codeLabel": "Collections.cs",
      "code": "public static Dictionary<string, T> IndexById<T>(\n    IEnumerable<T> items,\n    Func<T, string> getId)\n{\n    return items.ToDictionary(getId);\n}\n\nvar names = new HashSet<string> { \"Mona\", \"Ali\", \"Mona\" };\nConsole.WriteLine(names.Count);",
      "keyPoints": [
        "Generics تحافظ على أمان الأنواع وتقلل casting.",
        "اختر collection بناءً على العمليات الأكثر استخدامًا.",
        "where تضيف قيودًا للعقد العام عند الحاجة."
      ],
      "exercise": "اكتب دالة عامة تفهرس عناصرًا حسب معرف نصي باستخدام Dictionary، واستخدم HashSet لاستخراج عناصر فريدة.",
      "quiz": {
        "question": "أي Collection تناسب تخزين عناصر فريدة دون تكرار؟",
        "options": [
          "HashSet<T>",
          "List<T>",
          "Queue<T>"
        ],
        "answer": 0,
        "explanation": "HashSet<T> تحفظ عناصر فريدة وفق قواعد المساواة والـ hash."
      },
      "moduleId": "cs-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام List عندما تكون uniqueness شرطًا أساسيًا.",
        "إضافة قيود Generics لا تحتاجها الدالة.",
        "افتراض ترتيب HashSet مثل List."
      ]
    },
    {
      "id": "cs-10",
      "title": "Records وPattern Matching",
      "duration": "45–60 دقيقة",
      "objective": "استخدام records لنمذجة البيانات واستخدام pattern matching لصياغة القرارات بوضوح.",
      "explanation": [
        "record type مناسب غالبًا لتمثيل بيانات يكون التركيز فيها على القيمة والمقارنة، ويمكن أن يكون record class أو record struct. توفر records سلوكًا مولدًا مثل المقارنة بالقيمة ونسخًا غير مدمرة باستخدام with في الأنواع المناسبة.",
        "Pattern matching يسمح بفحص نوع أو شكل أو خصائص قيمة ضمن switch expressions أو is patterns. هذا يختصر فروعًا معقدة، لكنه يحتاج أن تظل الشروط واضحة ومحددة.",
        "اختيار record أو class يعتمد على معنى الكائن ودورة حياته وحجم بياناته. لا تحول كل الأصناف إلى records؛ إذا كانت الهوية والتغيير المستمر أهم من مقارنة القيم فقد يكون class تقليدي أنسب."
      ],
      "codeLabel": "CourseRecord.cs",
      "code": "public record CourseSummary(string Id, string Title, int Lessons);\n\nstatic string Describe(CourseSummary course) => course switch\n{\n    { Lessons: 0 } => \"Not started\",\n    { Lessons: > 0 and < 5 } => \"In progress\",\n    { Lessons: >= 5 } => \"Active course\",\n};\n\nvar first = new CourseSummary(\"c1\", \"C#\", 3);\nvar updated = first with { Lessons = 6 };",
      "keyPoints": [
        "Records مناسبة غالبًا لنمذجة البيانات ومقارنة القيم.",
        "with ينشئ نسخة معدلة بدل تعديل الكائن الأصلي في سياقات record.",
        "Pattern matching يجعل الشروط مبنية على شكل القيمة وخصائصها."
      ],
      "exercise": "أنشئ record لملخص دورة، واكتب switch expression يصنف الدورة حسب عدد الدروس المكتملة.",
      "quiz": {
        "question": "ما السلوك الذي توفره records عادة مقارنة بـ class تقليدي؟",
        "options": [
          "مقارنة افتراضية مبنية على القيم",
          "حفظ تلقائي في قاعدة بيانات",
          "منع إنشاء أكثر من كائن"
        ],
        "answer": 0,
        "explanation": "Records تولد equality semantics مبنية على القيم المعلنة بدل الاعتماد على مرجع الكائن فقط."
      },
      "moduleId": "cs-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام record لكائن له هوية وسلوك متغير معقد دون تفكير.",
        "الخلط بين نسخة with وتعديل الكائن الأصلي.",
        "كتابة pattern غير شامل للحالات المطلوبة."
      ]
    }
  ],
  "sql": [
    {
      "id": "sql-09",
      "title": "JOIN وأنواع العلاقات",
      "duration": "45–60 دقيقة",
      "objective": "ربط الجداول باستخدام JOIN وفهم أثر INNER وLEFT JOIN على الصفوف والنتائج.",
      "explanation": [
        "JOIN يربط الصفوف من جدولين وفق شرط علاقة. INNER JOIN يعرض الصفوف التي تحقق المطابقة في الطرفين، بينما LEFT JOIN يحتفظ بكل صفوف الجدول الأيسر ويضع NULL في أعمدة الطرف الآخر عند غياب المطابقة.",
        "اختيار شرط الربط مهم؛ إذا ربطت الأعمدة الخاطئة أو نسيت شرطًا قد تنتج Cartesian product وتضاعف عدد الصفوف. تحقق من المفاتيح الأساسية والخارجية، واختبر الاستعلام على بيانات صغيرة تعرف نتيجتها.",
        "بعد LEFT JOIN، انتبه إلى شروط WHERE التي تشير إلى جدول الطرف الأيمن؛ فقد تستبعد الصفوف التي لا تملك تطابقًا وتحول النتيجة عمليًا إلى سلوك قريب من INNER JOIN. ضع الشروط في ON أو WHERE بحسب المعنى المطلوب."
      ],
      "codeLabel": "joins.sql",
      "code": "SELECT\n  students.name,\n  enrollments.course_id\nFROM students\nLEFT JOIN enrollments\n  ON enrollments.student_id = students.id\nORDER BY students.name;",
      "keyPoints": [
        "INNER JOIN يحتفظ بالصفوف المطابقة.",
        "LEFT JOIN يحتفظ بكل صفوف الجدول الأيسر.",
        "شرط WHERE على أعمدة الطرف الأيمن قد يغير أثر LEFT JOIN."
      ],
      "exercise": "اعرض كل الطلاب مع الدورات المسجلين بها، مع إظهار الطالب الذي لا يملك أي تسجيل.",
      "quiz": {
        "question": "أي JOIN يحتفظ بكل صفوف الجدول الأيسر حتى عند غياب المطابقة؟",
        "options": [
          "LEFT JOIN",
          "INNER JOIN",
          "CROSS JOIN"
        ],
        "answer": 0,
        "explanation": "LEFT JOIN يعيد كل صفوف الطرف الأيسر ويملأ أعمدة الطرف الآخر بقيم NULL عند عدم وجود تطابق."
      },
      "moduleId": "sql-m4",
      "stage": "تطبيق",
      "commonMistakes": [
        "نسيان شرط ON.",
        "استخدام INNER JOIN عندما يجب إظهار الصفوف غير المرتبطة.",
        "وضع شرط في WHERE يلغي صفوف NULL دون قصد."
      ]
    },
    {
      "id": "sql-10",
      "title": "Normalization وتقليل تكرار البيانات",
      "duration": "45–60 دقيقة",
      "objective": "تطبيق مبادئ التطبيع الأساسية لتقليل التكرار وتجنب مشكلات التحديث والإدخال والحذف.",
      "explanation": [
        "التطبيع ينظم الجداول لتقليل تكرار البيانات والاعتماديات غير المناسبة. في التصميم غير المنظم قد تتكرر بيانات القسم في كل سجل طالب، ما يجعل تغيير اسم القسم يتطلب تعديل صفوف كثيرة وقد يؤدي إلى عدم اتساق.",
        "الصيغة الأولى 1NF تتطلب قيمًا ذرية وعدم تخزين قوائم متكررة داخل العمود. الصيغة الثانية والثالثة تعالجان أنواعًا من الاعتماديات الجزئية والمتعدية وفق المفاتيح. في التطبيقات العملية ابدأ بفهم المفاتيح والعلاقات قبل تطبيق القواعد آليًا.",
        "التطبيع ليس هدفًا شكليًا؛ هو وسيلة لحماية اتساق البيانات. قد تستخدم بعض الأنظمة denormalization مدروسًا لأسباب أداء أو قراءة، لكن يجب أن يكون قرارًا مبنيًا على قياس وسياسة واضحة لتحديث النسخ المكررة."
      ],
      "codeLabel": "normalized-schema.sql",
      "code": "CREATE TABLE departments (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL UNIQUE\n);\n\nCREATE TABLE students (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  department_id INTEGER NOT NULL REFERENCES departments(id)\n);",
      "keyPoints": [
        "التطبيع يقلل التكرار ومشكلات التحديث.",
        "1NF تتطلب قيمًا ذرية في الأعمدة.",
        "Denormalization قرار مقصود يجب أن يستند إلى قياس."
      ],
      "exercise": "أعد تصميم جدول واحد يكرر اسم القسم داخل كل سجل طالب إلى جدول departments وجدول students مرتبطين.",
      "quiz": {
        "question": "ما المشكلة الشائعة التي يقللها التطبيع؟",
        "options": [
          "تكرار البيانات ومشكلات تحديث النسخ المتعددة",
          "عدد الصفوف دائمًا",
          "الحاجة إلى المفاتيح الخارجية"
        ],
        "answer": 0,
        "explanation": "التطبيع يقلل التكرار ويساعد على منع اختلاف نسخ المعلومة عند التحديث."
      },
      "moduleId": "sql-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "تخزين قوائم قيم متعددة في عمود واحد.",
        "إهمال المفاتيح عند فصل الجداول.",
        "إزالة التكرار بلا فهم الاعتماديات بين الأعمدة."
      ]
    }
  ],
  "php": [
    {
      "id": "php-09",
      "title": "HTTP Forms ومعالجة الطلبات",
      "duration": "45–60 دقيقة",
      "objective": "فهم الفرق بين GET وPOST ومعالجة بيانات النماذج والتحقق والترميز عند إعادة عرضها.",
      "explanation": [
        "النموذج يرسل البيانات إلى الخادم باستخدام method. GET مناسب عادة لطلب بيانات يمكن تمثيل معاييره في URL، بينما POST يستخدم لإرسال بيانات ضمن جسم الطلب لعمليات مثل إنشاء أو تحديث مورد. اختيار الطريقة يجب أن يتبع معنى العملية.",
        "في PHP تصل قيم GET وPOST عبر superglobals، لكن وجود القيمة لا يعني صحتها. تحقق من وجود المفتاح ونوع القيمة وطولها ونطاقها، ثم طبق قواعد العمل قبل تنفيذ أي عملية حساسة.",
        "عند إعادة عرض نص أدخله المستخدم داخل HTML، استخدم htmlspecialchars مع ترميز مناسب لمنع تفسير النص كوسوم أو شيفرة. لا تعتمد على إخفاء الحقول أو أزرار الواجهة؛ فالخادم يجب أن يتحقق من كل طلب وصلاحية."
      ],
      "codeLabel": "submit.php",
      "code": "<?php\n$title = $_POST['title'] ?? '';\n$errors = [];\n\nif (!is_string($title) || trim($title) === '') {\n    $errors[] = 'Title is required';\n}\n\nif ($errors) {\n    http_response_code(422);\n    echo htmlspecialchars(implode(', ', $errors), ENT_QUOTES, 'UTF-8');\n    exit;\n}\n\necho 'Received: ' . htmlspecialchars(trim($title), ENT_QUOTES, 'UTF-8');",
      "keyPoints": [
        "اختر GET أو POST بحسب طبيعة العملية.",
        "تحقق من نوع وقيمة كل حقل في الخادم.",
        "رمّز المخرجات عند إدراج نص المستخدم داخل HTML."
      ],
      "exercise": "أنشئ نموذجًا يرسل عنوان دورة عبر POST، وتحقق من الحقل ثم اعرضه باستخدام htmlspecialchars.",
      "quiz": {
        "question": "لماذا نستخدم htmlspecialchars عند عرض نص المستخدم؟",
        "options": [
          "لمنع تفسير الرموز كوسوم HTML غير مقصودة",
          "لتشفير كلمة المرور",
          "لإنشاء جلسة تلقائيًا"
        ],
        "answer": 0,
        "explanation": "ترميز المخرجات يجعل المحارف الخاصة تعرض كنص بدل أن تفسرها واجهة HTML كوسوم."
      },
      "moduleId": "php-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "الثقة في بيانات $_POST دون تحقق.",
        "عرض نص المستخدم مباشرة داخل HTML.",
        "اعتبار POST وسيلة تشفير؛ HTTPS هو ما يحمي النقل."
      ]
    },
    {
      "id": "php-10",
      "title": "PDO وPrepared Statements",
      "duration": "45–60 دقيقة",
      "objective": "الاتصال بقاعدة بيانات باستخدام PDO وتنفيذ الاستعلامات المجهزة وفصل البيانات عن نص SQL.",
      "explanation": [
        "PDO توفر واجهة موحدة للوصول إلى قواعد بيانات مختلفة، وتسمح باستخدام prepared statements لتمرير القيم منفصلة عن نص الاستعلام. هذا يمنع إدخال قيمة المستخدم باعتبارها جزءًا من بنية SQL عند الاستخدام الصحيح.",
        "لا تبنِ الاستعلام بدمج النصوص من المدخلات. استخدم placeholders ومرر القيم عبر execute أو bindValue. لا يمكن عادة استخدام placeholder لاسم جدول أو عمود؛ لهذه الأجزاء استخدم قائمة سماح ثابتة إذا كان الاختيار ديناميكيًا.",
        "أعد استخدام اتصال قاعدة البيانات عبر حقن اعتماد أو factory مناسب، ولا تخزن كلمات مرور قاعدة البيانات داخل مستودع عام. تعامل مع exceptions برسائل عامة للمستخدم وتفاصيل مناسبة في سجلات الخادم."
      ],
      "codeLabel": "courses.php",
      "code": "<?php\n$pdo = new PDO($dsn, $dbUser, $dbPassword, [\n    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,\n]);\n\n$stmt = $pdo->prepare(\n    'SELECT id, title FROM courses WHERE category = :category'\n);\n$stmt->execute(['category' => $category]);\n$courses = $stmt->fetchAll(PDO::FETCH_ASSOC);",
      "keyPoints": [
        "PDO توفر واجهة وصول إلى قواعد البيانات.",
        "Prepared statements تفصل القيم عن صياغة SQL.",
        "استخدم allowlist للأجزاء التي لا يمكن تمريرها كقيمة parameter."
      ],
      "exercise": "اكتب استعلام قراءة لدورات حسب category باستخدام PDO وplaceholder، ثم اختبر قيمة تحتوي رموزًا خاصة.",
      "quiz": {
        "question": "ما الفائدة الأساسية من prepared statement؟",
        "options": [
          "فصل بيانات المستخدم عن بنية SQL",
          "تشفير قاعدة البيانات كاملة",
          "تسريع كل استعلام في جميع الحالات"
        ],
        "answer": 0,
        "explanation": "الاستعلام المجهز يمرر القيم كبيانات منفصلة بدل دمجها كنص داخل SQL."
      },
      "moduleId": "php-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "دمج مدخل المستخدم داخل SQL string.",
        "محاولة تمرير اسم عمود عبر parameter placeholder.",
        "عرض تفاصيل الاتصال أو الاستثناء للعميل."
      ]
    }
  ],
  "go": [
    {
      "id": "go-09",
      "title": "Slices وMaps وGenerics",
      "duration": "45–60 دقيقة",
      "objective": "اختيار slices وmaps وبناء دوال عامة آمنة الأنواع عند الحاجة في Go.",
      "explanation": [
        "Slice نافذة على array أساسي وتحتوي length وcapacity ومؤشرًا إلى البيانات. نسخ slice ينسخ descriptor لا كل العناصر، لذلك قد تؤثر التعديلات على عناصرها في slices أخرى تشترك في backing array.",
        "Map تربط مفاتيح بقيم وتناسب الوصول وفق مفتاح. القراءة من مفتاح غير موجود تعيد القيمة الصفرية، ويمكن استخدام صيغة comma ok لمعرفة هل المفتاح موجود فعلًا. لا تعتمد على ترتيب iteration في map.",
        "Generics تسمح بكتابة دوال وأنواع تعمل على مجموعة أنواع تحقق constraints. استخدم type parameters عندما توجد عملية مشتركة حقيقية، ولا تضف generic abstraction إذا كان حل مباشر أو interface أكثر وضوحًا."
      ],
      "codeLabel": "collections.go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc Last[T any](items []T) (T, bool) {\n    if len(items) == 0 {\n        var zero T\n        return zero, false\n    }\n    return items[len(items)-1], true\n}\n\nfunc main() {\n    scores := map[string]int{\"Mona\": 92}\n    score, ok := scores[\"Mona\"]\n    fmt.Println(score, ok)\n}",
      "keyPoints": [
        "Slice تشارك backing array عند النسخ.",
        "comma ok يميز غياب المفتاح عن قيمة الصفر.",
        "Generics تستخدم عندما يوجد منطق صالح عبر عدة أنواع."
      ],
      "exercise": "اكتب دالة عامة Last تعيد آخر عنصر من slice مع bool يوضح إن كانت القائمة غير فارغة.",
      "quiz": {
        "question": "لماذا نستخدم الصيغة value, ok := myMap[key]؟",
        "options": [
          "لمعرفة هل المفتاح موجود حتى لو كانت القيمة صفرية",
          "لترتيب عناصر map",
          "لنسخ الخريطة إلى slice"
        ],
        "answer": 0,
        "explanation": "ok يوضح وجود المفتاح، وهو مهم عندما تكون القيمة الصفرية نفسها قيمة صحيحة ممكنة."
      },
      "moduleId": "go-m4",
      "stage": "تطبيق",
      "commonMistakes": [
        "افتراض أن نسخ slice ينسخ backing array.",
        "الاعتماد على ترتيب map.",
        "إرجاع zero value دون تمييز غياب النتيجة عندما يكون ذلك مهمًا."
      ]
    },
    {
      "id": "go-10",
      "title": "Interfaces وDependency Boundaries",
      "duration": "45–60 دقيقة",
      "objective": "تصميم واجهات Go صغيرة عند حدود المكونات وكتابة تطبيقات قابلة للاختبار دون اقتران زائد.",
      "explanation": [
        "الواجهة في Go تصف مجموعة methods، ويحققها النوع ضمنيًا. هذا يسمح للمستهلك بقبول أنواع متعددة دون أن يحتاج المنتج إلى استيراد الواجهة أو التصريح بتطبيقها.",
        "يفضل غالبًا تعريف الواجهة في الحزمة التي تستهلك السلوك، وبأصغر مجموعة methods تحتاجها. الواجهة ذات method واحدة قد تكون كافية في كثير من الحالات، وتجعل كتابة fake أو stub للاختبار أسهل.",
        "لا تحول كل struct إلى interface دون حاجة. إذا كان هناك تنفيذ واحد ثابت ولا توجد حدود تحتاج فصلًا أو استبدالًا، فقد يكون استخدام النوع المباشر أبسط. الهدف هو فصل الاعتماديات عند نقاط التغيير والاختبار لا زيادة عدد الملفات."
      ],
      "codeLabel": "service.go",
      "code": "type CourseReader interface {\n    FindByID(id string) (Course, error)\n}\n\ntype CourseService struct {\n    reader CourseReader\n}\n\nfunc NewCourseService(reader CourseReader) *CourseService {\n    return &CourseService{reader: reader}\n}\n\nfunc (s *CourseService) GetCourse(id string) (Course, error) {\n    return s.reader.FindByID(id)\n}",
      "keyPoints": [
        "الواجهات في Go تطبق ضمنيًا.",
        "صمم interface لدى المستهلك وبأقل methods لازمة.",
        "استخدم فصل الاعتماديات عندما يسهل الاستبدال أو الاختبار."
      ],
      "exercise": "أنشئ خدمة تعتمد على واجهة قراءة صغيرة، واكتب fake implementation لاختبار السلوك.",
      "quiz": {
        "question": "أين يفضل تعريف واجهة Go غالبًا؟",
        "options": [
          "في الحزمة التي تحتاج السلوك وبأصغر عقد مطلوب",
          "في كل حزمة حتى لو لم تستخدمها",
          "داخل كل struct كحقل"
        ],
        "answer": 0,
        "explanation": "تعريف الواجهة عند المستهلك يقلل الاقتران ويجعل العقد مرتبطًا بالحاجة الحقيقية."
      },
      "moduleId": "go-m3",
      "stage": "متقدم",
      "commonMistakes": [
        "إنشاء واجهات لكل نوع دون داعٍ.",
        "بناء واجهة ضخمة تجمع عمليات غير مترابطة.",
        "جعل الاختبارات معتمدة على تفاصيل تنفيذ داخلية."
      ]
    }
  ],
  "rust": [
    {
      "id": "rust-09",
      "title": "Ownership وBorrowing عمليًا",
      "duration": "45–60 دقيقة",
      "objective": "تطبيق قواعد الملكية والاستعارة لفهم عمر القيم وتجنب المراجع غير الصالحة.",
      "explanation": [
        "كل قيمة في Rust لها مالك واحد في اللحظة نفسها، وعند خروج المالك من النطاق تُحرر القيمة. الإسناد لبعض الأنواع ينقل الملكية بدل نسخ المحتوى؛ لذلك قد يصبح الاسم السابق غير صالح للاستخدام بعد النقل.",
        "Borrowing يسمح بتمرير مرجع دون نقل الملكية. يمكن وجود عدة مراجع immutable معًا، أو مرجع mutable واحد ضمن قواعد الاستعارة، لكن لا يجتمع التعديل المتزامن مع مراجع قراءة قد تسبب تعارضًا.",
        "عند ظهور borrow checker error، راجع عمر المرجع وحدود النطاق ومن يملك القيمة. لا تبدأ بمحاولة إرضاء المترجم باستخدام clone في كل موضع؛ افهم هل تحتاج استعارة أو نقل ملكية أو نسخة فعلية."
      ],
      "codeLabel": "ownership.rs",
      "code": "fn word_count(text: &str) -> usize {\n    text.split_whitespace().count()\n}\n\nfn main() {\n    let title = String::from(\"Rust ownership basics\");\n    let count = word_count(&title);\n    println!(\"{title}: {count}\");\n}",
      "keyPoints": [
        "نقل الملكية يجعل الاسم السابق غير قابل للاستخدام في حالات كثيرة.",
        "الاستعارة تسمح باستخدام القيمة دون نقل ملكيتها.",
        "clone ينشئ نسخة وقد يكون مكلفًا؛ لا تستخدمه كحل تلقائي."
      ],
      "exercise": "اكتب دالة تحسب عدد الكلمات من &str دون استهلاك String الأصلية، واستدعها أكثر من مرة.",
      "quiz": {
        "question": "ما الذي تفعله الدالة التي تستقبل &String بدل String؟",
        "options": [
          "تستعير القيمة دون نقل ملكيتها",
          "تحذف القيمة الأصلية",
          "تنشئ نسخة عميقة دائمًا"
        ],
        "answer": 0,
        "explanation": "المرجع يسمح للدالة باستخدام القيمة دون امتلاكها أو نقلها."
      },
      "moduleId": "rust-m2",
      "stage": "تأسيس",
      "commonMistakes": [
        "استخدام clone لتجاوز كل أخطاء الملكية.",
        "إرجاع مرجع إلى قيمة محلية انتهى عمرها.",
        "إنشاء مراجع mutable متعددة في الوقت نفسه دون مراعاة القواعد."
      ]
    },
    {
      "id": "rust-10",
      "title": "Structs وEnums وPattern Matching",
      "duration": "45–60 دقيقة",
      "objective": "نمذجة بيانات المجال باستخدام structs وenums واستخدام match لمعالجة الحالات بوضوح.",
      "explanation": [
        "struct تجمع حقولًا مترابطة داخل نوع واحد، ويمكن تنفيذ methods لها عبر impl. اختر أسماء وحقولًا تعكس المفهوم، واستخدم أنواعًا مناسبة بدل تخزين كل شيء كنص.",
        "enum تنشئ نوعًا له variants محددة، ويمكن لكل variant حمل بيانات مختلفة. هذا يجعل الحالات الممكنة صريحة ويساعد على تمثيل حالة الطلب أو نتيجة العملية دون الاعتماد على أرقام أو نصوص سحرية.",
        "match يفحص كل variant ويجبرك على تغطية الحالات أو إضافة fallback. لا تستخدم _ لإخفاء حالة مهمة لا تتعامل معها؛ اجعل كل حالة لها سلوك معروف عندما يكون ذلك جزءًا من منطق البرنامج."
      ],
      "codeLabel": "states.rs",
      "code": "enum DownloadState {\n    Waiting,\n    Running { percent: u8 },\n    Finished(String),\n    Failed(String),\n}\n\nfn describe(state: DownloadState) -> String {\n    match state {\n        DownloadState::Waiting => \"Waiting\".into(),\n        DownloadState::Running { percent } => format!(\"{percent}%\"),\n        DownloadState::Finished(path) => format!(\"Saved: {path}\"),\n        DownloadState::Failed(error) => format!(\"Error: {error}\"),\n    }\n}",
      "keyPoints": [
        "struct تمثل مجموعة حقول مرتبطة.",
        "enum تحدد مجموعة حالات مسموح بها.",
        "match يعالج variants ويكشف الحالات غير المغطاة."
      ],
      "exercise": "صمم enum لحالة مهمة تحميل يتضمن waiting وrunning وcompleted وfailed مع بيانات لكل حالة عند الحاجة.",
      "quiz": {
        "question": "لماذا تكون enum أفضل من نصوص عشوائية لتمثيل حالة؟",
        "options": [
          "لأنها تحدد الحالات المسموح بها وتتيح فحصها وقت الترجمة",
          "لأنها تخزنها في قاعدة بيانات",
          "لأنها تمنع استخدام match"
        ],
        "answer": 0,
        "explanation": "enum يجعل مجموعة الحالات جزءًا من النوع ويقلل أخطاء الكتابة والحالات غير المتوقعة."
      },
      "moduleId": "rust-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "تمثيل الحالات بأرقام أو نصوص غير موحدة.",
        "تجاهل variant مهم عبر wildcard.",
        "إضافة بيانات لا ترتبط بمعنى الحالة."
      ]
    }
  ],
  "bash": [
    {
      "id": "bash-09",
      "title": "If وLoops وبناء تدفق تحكم واضح",
      "duration": "40–55 دقيقة",
      "objective": "كتابة شروط وحلقات Bash صحيحة وفهم exit status والفرق بين اختبار النصوص والأرقام.",
      "explanation": [
        "Bash تعتمد على exit status للأوامر؛ الصفر يعني نجاحًا وغير الصفر يعني فشلًا. لذلك يمكن استخدام أمر مباشرة في if، لكن لا تخلط بين نجاح تنفيذ الأمر وبين أن ناتجه النصي يساوي قيمة معينة.",
        "استخدم [[ ... ]] لاختبارات النصوص والمسارات في Bash، واستخدم المقارنات العددية مثل -eq و-lt عندما تكون القيم أرقامًا. for تمر على قائمة، وwhile تستمر ما دام الشرط ناجحًا؛ تأكد أن الحلقة تملك مسار خروج.",
        "ضع الاقتباس حول المتغيرات عند استخدام قيم قد تحتوي مسافات. داخل loops استخدم read -r عند قراءة نصوص لا تريد تفسير backslashes فيها، وتعامل مع حالات الملف الفارغ والصفوف غير الصحيحة."
      ],
      "codeLabel": "score-report.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nscores=(72 91 58 84)\npassed=0\n\nfor score in \"${scores[@]}\"; do\n  if (( score >= 60 )); then\n    ((passed += 1))\n  fi\ndone\n\nprintf 'Passed: %s\\n' \"$passed\"",
      "keyPoints": [
        "exit status صفر يعني نجاح الأمر.",
        "استخدم [[ ]] للنصوص والمسارات و(( )) للحسابات العددية.",
        "تأكد من شرط خروج قابل للوصول في while."
      ],
      "exercise": "اكتب سكربت يمر على مصفوفة درجات ويحسِب عدد الناجحين باستخدام حلقة وشرط عددي.",
      "quiz": {
        "question": "ما معنى exit status يساوي صفرًا في Bash؟",
        "options": [
          "أن الأمر انتهى بنجاح",
          "أن المتغير فارغ",
          "أن السكربت يجب أن يتوقف فورًا"
        ],
        "answer": 0,
        "explanation": "وفق convention شائع في Unix، الصفر يعني نجاح الأمر وأي قيمة أخرى تشير إلى حالة فشل أو نتيجة خاصة."
      },
      "moduleId": "bash-m3",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام مقارنة نصية لمقارنة أعداد.",
        "نسيان اقتباس متغير يحتوي مسافات.",
        "بناء while لا يتغير شرطها."
      ]
    },
    {
      "id": "bash-10",
      "title": "Pipes وRedirection ومعالجة التدفقات",
      "duration": "40–55 دقيقة",
      "objective": "ربط أوامر الطرفية باستخدام pipes وتوجيه stdout وstderr مع فهم أثر كل قناة.",
      "explanation": [
        "كل عملية في Unix لها تدفقات قياسية: stdin للإدخال وstdout للمخرجات وstderr للأخطاء. redirection يسمح بتوجيه كل تدفق إلى ملف أو إلى وجهة أخرى، بينما pipe يرسل stdout من أمر إلى stdin لأمر آخر.",
        "يمكن استخدام 2> لتوجيه stderr و> لتوجيه stdout، أما 2>&1 فيجعل stderr يذهب إلى الوجهة الحالية لـstdout حسب ترتيب التوجيه. الترتيب مهم، وكتابة 2>&1 >file تختلف عن >file 2>&1.",
        "صمم pipeline بحيث يكون لكل أمر دور واضح، واستخدم set -o pipefail عندما تريد أن تعكس نتيجة pipeline فشل أحد الأوامر الداخلية. لا تخلط بين grep لعرض النتائج وsed أو awk لتحويلها دون توثيق شكل البيانات المتوقع."
      ],
      "codeLabel": "pipeline.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nlog_file=\"${HOME}/course-check.log\"\n\nfind \"${HOME}/projects\" -maxdepth 1 -type f \\\n  | sort \\\n  | tee \"$log_file\" \\\n  | wc -l\n\nprintf 'Details saved to %s\\n' \"$log_file\" >&2",
      "keyPoints": [
        "stdin وstdout وstderr قنوات منفصلة.",
        "الترتيب مهم عند الجمع بين redirections.",
        "pipefail يساعد على كشف فشل أمر داخل pipeline."
      ],
      "exercise": "أنشئ pipeline يعرض الملفات ويرتبها ويحفظ نسخة ويحسب عددها، مع توجيه رسالة الحالة إلى stderr.",
      "quiz": {
        "question": "ما وظيفة pipe | بين أمرين؟",
        "options": [
          "يربط stdout للأمر الأول بـ stdin للأمر الثاني",
          "يحذف ملف الإخراج",
          "يشغل الأمرين داخل قاعدة بيانات"
        ],
        "answer": 0,
        "explanation": "الـ pipe يمرر مخرجات stdout من الأمر الأيسر كمدخل stdin للأمر الأيمن."
      },
      "moduleId": "bash-m4",
      "stage": "تطبيق",
      "commonMistakes": [
        "اعتبار stderr جزءًا من stdout تلقائيًا.",
        "نسيان أثر ترتيب redirections.",
        "إهمال فشل الأوامر السابقة في pipeline."
      ]
    }
  ]
}

export const phaseThreeLessons: Record<string, LanguageLesson[]> = Object.fromEntries(
  Object.entries(lessonDrafts).map(([courseId, lessons]) => [courseId, lessons.map(completeLesson)]),
)
