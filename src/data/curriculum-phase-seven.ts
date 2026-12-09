import type { LanguageLesson } from './language-curriculum'

type LessonDraft = Omit<LanguageLesson, 'practiceTasks'>

const completeLesson = (draft: LessonDraft): LanguageLesson => ({
  ...draft,
  practiceTasks: [
    { title: 'تطبيق موجّه', brief: 'نفّذ مثالًا مستقلًا يثبت الفكرة الأساسية في درس ' + draft.title + '.', acceptance: ['يعمل المثال على الحالة الأساسية وحالة حدّية ذات صلة.','الأسماء والبنية تعكسان معنى المفهوم ولا تخفي السلوك.','يمكن إعادة تشغيل المثال أو الاختبار والتحقق من النتيجة.'] },
    { title: 'مهمة تطبيقية', brief: draft.exercise, acceptance: ['التطبيق يحقق متطلبات التمرين دون حلول شكلية.','توجد معالجة مناسبة للمدخلات غير الصالحة أو الحالات غير المتوقعة.','التنفيذ موثق بتعليمات قصيرة ونتيجة متوقعة.'] },
  ],
})

const lessonDrafts: Record<string, LessonDraft[]> = {
  "html": [
    {
      "id": "html-16",
      "title": "Accessible Data Tables",
      "duration": "40–55 دقيقة",
      "objective": "بناء جداول بيانات دلالية يمكن فهم علاقاتها عبر قارئات الشاشة.",
      "explanation": [
        "استخدم table للبيانات الجدولية التي تربط صفوفًا وأعمدة، وليس لترتيب تخطيط الصفحة. caption يوضح موضوع الجدول، وthead وtbody وtfoot تساعد في تنظيم المناطق.",
        "استخدم th لخلايا العناوين وحدد scope مثل col أو row عندما تكون العلاقة مباشرة. في الجداول المعقدة قد تحتاج headers مع id لربط كل خلية بيانات بالعناوين الصحيحة.",
        "اختبر الجدول بالتنقل باستخدام قارئ الشاشة وتأكد أن عناوين الصفوف والأعمدة تُقرأ بوضوح. لا تعتمد على اللون أو الموقع البصري وحده لشرح العلاقة."
      ],
      "codeLabel": "data-table.html",
      "code": "<table>\n  <caption>نتائج التقييم حسب المسار</caption>\n  <thead>\n    <tr><th scope=\"col\">المسار</th><th scope=\"col\">الدرجة</th></tr>\n  </thead>\n  <tbody>\n    <tr><th scope=\"row\">HTML</th><td>92</td></tr>\n    <tr><th scope=\"row\">CSS</th><td>88</td></tr>\n  </tbody>\n</table>",
      "keyPoints": [
        "استخدم table للبيانات ذات العلاقات الصفية والعمودية.",
        "caption يصف الجدول وth يحدد العناوين.",
        "scope وheaders يوضحان علاقة الخلايا بالعناوين."
      ],
      "exercise": "أنشئ جدول درجات مع caption وعناوين صفوف وأعمدة واختبر قراءته بالتقنيات المساعدة.",
      "quiz": {
        "question": "ما وظيفة scope=\"col\" في th؟",
        "options": [
          "توضيح أن الخلية عنوان لعمود",
          "دمج العمود مع التالي",
          "إخفاء عنوان العمود"
        ],
        "answer": 0,
        "explanation": "scope يساعد التقنيات المساعدة على فهم أن خلية th تمثل عنوان العمود المرتبط بها."
      },
      "moduleId": "html-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام الجداول للتخطيط البصري.",
        "نسيان caption أو عناوين الخلايا.",
        "الاعتماد على التنسيق المرئي لشرح العلاقات."
      ]
    },
    {
      "id": "html-17",
      "title": "SVG Inline وإتاحة الرسومات",
      "duration": "40–55 دقيقة",
      "objective": "إضافة رسومات SVG داخل HTML مع توفير اسم accessible أو استبعاد الرسومات الزخرفية من شجرة الوصول.",
      "explanation": [
        "SVG صيغة رسومية متجهية مناسبة للأيقونات والمخططات التي تحتاج إلى التكبير دون فقدان الجودة. يمكن تضمينها عبر img أو inline داخل المستند، ويختلف التحكم في عناصرها بحسب طريقة التضمين.",
        "عندما تحمل الرسمة معنى، وفر اسمًا واضحًا عبر title أو aria-labelledby مع role مناسب حسب السياق. أما الرسمة الزخرفية التي لا تضيف معلومة، فيمكن إخفاؤها عن شجرة الوصول عبر aria-hidden=\"true\".",
        "لا تستخدم النص البديل نفسه لكل الرسومات؛ اشرح المعلومة التي تنقلها الصورة. للمخططات المعقدة قدم ملخصًا أو جدول بيانات مكافئًا حتى لا تعتمد المعلومة على الشكل وحده."
      ],
      "codeLabel": "accessible-chart.html",
      "code": "<svg viewBox=\"0 0 240 120\" role=\"img\" aria-labelledby=\"chart-title\">\n  <title id=\"chart-title\">تقدم إكمال الدروس</title>\n  <rect x=\"20\" y=\"30\" width=\"160\" height=\"24\" rx=\"6\" fill=\"#087f8c\" />\n  <text x=\"190\" y=\"48\">80%</text>\n</svg>\n\n<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n  <path d=\"M4 12h16\" stroke=\"currentColor\" />\n</svg>",
      "keyPoints": [
        "SVG متجهية وقابلة للتكبير.",
        "الرسمة ذات المعنى تحتاج اسمًا أو وصفًا مناسبًا.",
        "الرسمة الزخرفية لا ينبغي أن تكرر ضوضاء قارئ الشاشة."
      ],
      "exercise": "أضف SVG لمؤشر تقدم مع عنوان accessible، ثم أضف SVG زخرفية مخفية عن شجرة الوصول.",
      "quiz": {
        "question": "متى يكون aria-hidden=\"true\" مناسبًا لرسمة SVG؟",
        "options": [
          "عندما تكون الرسمة زخرفية ولا تضيف معنى للمستخدم",
          "عندما تحمل الرسمة البيانات الوحيدة في الصفحة",
          "لكل SVG دون استثناء"
        ],
        "answer": 0,
        "explanation": "يمكن إخفاء العنصر الزخرفي عن شجرة الوصول حتى لا يشتت مستخدم قارئ الشاشة."
      },
      "moduleId": "html-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "إخفاء رسمة تحمل معنى دون بديل.",
        "تكرار اسم لا يصف الرسم الفعلي.",
        "نسيان وصف بديل للمخططات المعقدة."
      ]
    }
  ],
  "css": [
    {
      "id": "css-16",
      "title": "CSS Custom Fonts وVariable Fonts",
      "duration": "40–55 دقيقة",
      "objective": "تحميل خطوط الويب وتعريف أوزانها ونطاقاتها مع مراعاة الأداء والقراءة.",
      "explanation": [
        "@font-face يعرّف ملفات الخط التي يمكن للمتصفح استخدامها. حدد font-family وsrc وfont-weight وfont-style بدقة، ولا تعلن وزنًا واحدًا إذا كان الملف variable يدعم نطاق أوزان.",
        "Variable fonts تجمع نطاقًا من الأوزان أو المحاور داخل ملف واحد، ويمكن ضبط weight أو خصائص إضافية عند دعم الخط لذلك. قد تقلل عدد الملفات لكنها تحتاج التأكد من دعم الملف وصيغته.",
        "اختر استراتيجية تحميل لا تؤخر النص؛ استخدم font-display مثل swap وفق تجربة المنتج، وقلل أحجام الملفات واحتفظ بخط fallback مناسب. اختبر النص العربي وعلامات التشكيل والأرقام في أحجام مختلفة."
      ],
      "codeLabel": "fonts.css",
      "code": "@font-face {\n  font-family: \"Codeverse Arabic\";\n  src: url(\"/fonts/arabic-variable.woff2\") format(\"woff2\");\n  font-weight: 300 800;\n  font-style: normal;\n  font-display: swap;\n}\n\nbody {\n  font-family: \"Codeverse Arabic\", system-ui, sans-serif;\n  font-weight: 450;\n}",
      "keyPoints": [
        "@font-face يربط ملف الخط باسم وخصائص.",
        "Variable fonts قد تدعم نطاقًا من الأوزان.",
        "font-display وfallback يؤثران في ظهور النص والأداء."
      ],
      "exercise": "عرّف خط variable بنطاق أوزان ثم اختبر تحميله مع font-display وfallback على الهاتف.",
      "quiz": {
        "question": "ما فائدة تعريف font-weight: 300 800 لخط variable؟",
        "options": [
          "إعلان نطاق الأوزان الذي يدعمه ملف الخط",
          "تحميل ثمانية ملفات خط منفصلة",
          "منع المتصفح من استخدام fallback"
        ],
        "answer": 0,
        "explanation": "النطاق يوضح للمتصفح الأوزان المتاحة داخل ملف variable font."
      },
      "moduleId": "css-m2",
      "stage": "تطبيق",
      "commonMistakes": [
        "إعلان أوزان لا يدعمها الملف.",
        "عدم تحديد fallback.",
        "تحميل ملفات كثيرة دون قياس أو حاجة."
      ]
    },
    {
      "id": "css-17",
      "title": "CSS Architecture وComponent Styling",
      "duration": "45–60 دقيقة",
      "objective": "تنظيم أسماء الأصناف وقواعد CSS لتقليل التعارض وتحسين قابلية الصيانة.",
      "explanation": [
        "في مشروع كبير، قد تصبح selectors العامة مصدر تعارض عندما تؤثر على عناصر غير مقصودة. تنظيم CSS يبدأ بتحديد نطاق المكون واستخدام أسماء تصف الوظيفة بدل الشكل المؤقت.",
        "BEM نمط تسمية شائع يميز block وelement وmodifier، لكنه ليس إلزاميًا. الأهم أن يكون هناك اتفاق ثابت بين الفريق وأن لا يتكرر تعريف الحالة نفسها بأسماء مختلفة.",
        "قلل specificity واجعل قاعدة المكون قابلة للتوقع، وافصل utilities العامة عن أنماط المكونات. عند إعادة استخدام المكون، اختبره في سياقات متعددة حتى لا يعتمد على parent غير موثق."
      ],
      "codeLabel": "component.css",
      "code": "/* Block */\n.course-card { display: grid; gap: 1rem; }\n\n/* Element */\n.course-card__title { margin: 0; }\n\n/* Modifier */\n.course-card--featured { border-inline-start: 4px solid teal; }\n\n/* Small utility */\n.u-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; }",
      "keyPoints": [
        "استخدم أسماء أصناف ثابتة تصف دور المكون.",
        "BEM يفصل block وelement وmodifier.",
        "قلل specificity وافصل utility عن قواعد المكونات."
      ],
      "exercise": "أعد تنظيم CSS لبطاقة دورة إلى block وelements وmodifier، واحذف selectors العامة غير الضرورية.",
      "quiz": {
        "question": "ما فائدة تقليل specificity في CSS Architecture؟",
        "options": [
          "جعل قواعد المكون أسهل في التوقع والتعديل",
          "جعل كل القواعد مهمة تلقائيًا",
          "منع استخدام class selectors"
        ],
        "answer": 0,
        "explanation": "الـ specificity الأقل والواضحة تقلل التعارض وتجعل صيانة الأنماط أسهل."
      },
      "moduleId": "css-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "تسميات مرتبطة بالشكل بدل الوظيفة.",
        "تضخم selectors المتداخلة.",
        "تسريب قواعد مكون إلى أجزاء أخرى من التطبيق."
      ]
    }
  ],
  "javascript": [
    {
      "id": "js-19",
      "title": "Service Workers وOffline Caching",
      "duration": "45–60 دقيقة",
      "objective": "فهم دورة حياة Service Worker واستخدام Cache API لتقديم محتوى أساسي عند انقطاع الشبكة.",
      "explanation": [
        "Service Worker script يعمل في سياق منفصل عن الصفحة ويمكنه اعتراض طلبات الشبكة ضمن نطاقه. تسجيله غير متزامن وله مراحل install وactivate، وقد يستمر في الخلفية وفق سياسات المتصفح.",
        "Cache API تسمح بتخزين استجابات موارد محددة وإعادتها لاحقًا. يجب تحديد ما الذي يجوز تخزينه، وكيف يتم تحديث cache عند تغير إصدار التطبيق، وكيف يتم حذف النسخ القديمة.",
        "لا تخزن بيانات حساسة أو استجابات خاصة بالمستخدم داخل cache عام بلا تصميم أمان واضح. اختبر offline mode وتحديث النسخة وتعارض الإصدارات، وتذكر أن Service Worker يتطلب secure context في الاستخدام المعتاد."
      ],
      "codeLabel": "sw.js",
      "code": "self.addEventListener(\"install\", event => {\n  event.waitUntil(\n    caches.open(\"app-shell-v1\").then(cache =>\n      cache.addAll([\"/\", \"/index.html\", \"/offline.html\"])\n    )\n  );\n});\n\nself.addEventListener(\"fetch\", event => {\n  if (event.request.method !== \"GET\") return;\n  event.respondWith(\n    caches.match(event.request).then(cached => cached || fetch(event.request))\n  );\n});",
      "keyPoints": [
        "Service Worker له دورة حياة منفصلة عن الصفحة.",
        "Cache API تخزن موارد محددة ويمكن تحديثها حسب الإصدار.",
        "لا تخزن بيانات حساسة دون سياسة واضحة واختبر حذف الكاش."
      ],
      "exercise": "سجل Service Worker لمشروع بسيط وخزن صفحة offline مع موردين ثابتين ثم اختبر وضع الطيران في بيئة تجريبية.",
      "quiz": {
        "question": "ما الحدث الذي يستخدم غالبًا لتجهيز cache عند تثبيت Service Worker؟",
        "options": [
          "install",
          "keydown",
          "DOMContentLoaded"
        ],
        "answer": 0,
        "explanation": "حدث install هو موضع شائع لتجهيز موارد التطبيق الأساسية داخل Cache API."
      },
      "moduleId": "js-m8",
      "stage": "متقدم",
      "commonMistakes": [
        "إهمال تحديث وإزالة caches القديمة.",
        "تخزين كل الردود دون تمييز.",
        "افتراض أن أي طلب يمكن إرجاعه من cache بأمان."
      ]
    },
    {
      "id": "js-20",
      "title": "FormData وConstraint Validation API",
      "duration": "40–55 دقيقة",
      "objective": "جمع بيانات النماذج والتحقق من صحتها باستخدام HTML constraints وواجهات JavaScript.",
      "explanation": [
        "FormData تجمع قيم النموذج من عناصر تحمل name، وتسمح بإرسالها عبر fetch دون بناء الجسم يدويًا لكل حقل. يجب أن تكون العناصر قابلة للإرسال ومفعلة وتحمل الأسماء المناسبة.",
        "HTML يوفر قيودًا مثل required وminlength وtype=email، ويمكن فحصها عبر checkValidity وreportValidity. يمكن إضافة تحقق خاص عبر setCustomValidity لكن يجب مسح رسالة الخطأ عند تصحيح القيمة.",
        "تحقق الواجهة يحسن تجربة المستخدم لكنه لا يحل محل التحقق على الخادم. اجعل رسائل الخطأ مرتبطة بالحقول، ولا تعتمد على اللون وحده، وتأكد من إمكان إرسال النموذج بلوحة المفاتيح."
      ],
      "codeLabel": "form-data.js",
      "code": "const form = document.querySelector(\"#course-form\");\n\nform.addEventListener(\"submit\", async event => {\n  event.preventDefault();\n  if (!form.reportValidity()) return;\n\n  const payload = new FormData(form);\n  const response = await fetch(\"/api/courses\", {\n    method: \"POST\",\n    body: payload\n  });\n  console.log(response.status);\n});",
      "keyPoints": [
        "FormData تجمع قيم عناصر النموذج المسماة.",
        "Constraint Validation API تفحص القيود وتعرض رسائل.",
        "التحقق في المتصفح لا يغني عن التحقق من الخادم."
      ],
      "exercise": "أنشئ نموذج دورة مع required وminlength، واجمع البيانات عبر FormData ثم اختبر رسائل الخطأ.",
      "quiz": {
        "question": "ما وظيفة reportValidity()؟",
        "options": [
          "التحقق من القيود وعرض رسائل المتصفح عند فشلها",
          "إرسال النموذج تلقائيًا إلى الخادم",
          "حذف عناصر النموذج"
        ],
        "answer": 0,
        "explanation": "reportValidity تنفذ فحص القيود وتطلب من المتصفح إظهار رسائل التحقق عند وجود خطأ."
      },
      "moduleId": "js-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "الاعتماد على validation في المتصفح فقط.",
        "نسيان name على عناصر النموذج.",
        "عرض أخطاء دون ربطها بالحقول أو وصفها نصيًا."
      ]
    }
  ],
  "typescript": [
    {
      "id": "ts-17",
      "title": "Module Augmentation وDeclaration Merging",
      "duration": "40–55 دقيقة",
      "objective": "فهم دمج التصريحات وتوسيع أنواع مكتبة موجودة ضمن نطاق محدود ومدروس.",
      "explanation": [
        "TypeScript تسمح بدمج بعض التصريحات المتكررة مثل interfaces في نفس الاسم، وتسمح module augmentation بإضافة وصف نوعي لواجهة وحدة موجودة. هذا يستخدم أحيانًا عند توسيع أنواع مكتبة خارجية.",
        "التوسيع يجب أن يطابق السلوك الحقيقي الذي تضيفه طبقة التنفيذ. إضافة property إلى interface لا تضيفها فعليًا إلى الكائن وقت التشغيل، لذلك يجب أن يوجد كود ينفذها أو يوفرها قبل استخدامها.",
        "لا توسع namespace عام بلا داعٍ؛ قد تتعارض أسماء التوسعات مع إصدار لاحق من المكتبة. حصر التصريحات في ملف مناسب واختبار compile-time contracts يقلل مفاجآت التحديث."
      ],
      "codeLabel": "express-augmentation.d.ts",
      "code": "import \"express\";\n\ndeclare module \"express-serve-static-core\" {\n  interface Request {\n    requestId?: string;\n  }\n}\n\n// Runtime middleware must still assign req.requestId.",
      "keyPoints": [
        "Declaration merging يجمع بعض التصريحات التي تحمل الاسم نفسه.",
        "Module augmentation يوسع وصف نوع وحدة موجودة.",
        "التصريح لا ينشئ الخاصية فعليًا وقت التشغيل."
      ],
      "exercise": "أضف requestId اختياريًا إلى نوع Request عبر augmentation، ثم نفذ middleware يضع القيمة فعليًا.",
      "quiz": {
        "question": "هل module augmentation تضيف property إلى الكائن وقت التشغيل؟",
        "options": [
          "لا، هي توسع وصف النوع فقط ويجب أن يوفر التنفيذ الخاصية",
          "نعم تلقائيًا",
          "فقط عند استخدام enum"
        ],
        "answer": 0,
        "explanation": "ملفات الأنواع لا تنفذ JavaScript؛ يجب أن يضيف runtime code الخاصية فعلًا."
      },
      "moduleId": "ts-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "افتراض أن التصريح يضيف خاصية وقت التشغيل.",
        "توسيع مكتبات عامة دون سبب واضح.",
        "عدم مراجعة احتمال تعارض التصريح مع إصدار لاحق."
      ]
    },
    {
      "id": "ts-18",
      "title": "Readonly وImmutability Patterns",
      "duration": "40–55 دقيقة",
      "objective": "استخدام Readonly وReadonlyArray وأنماط تحديث غير مدمرة لتقليل التغييرات غير المقصودة.",
      "explanation": [
        "Readonly<T> يحول خصائص النوع إلى خصائص لا يمكن إعادة إسنادها عبر ذلك المرجع النوعي. ReadonlyArray<T> يمنع عمليات تعديل المصفوفة عبر الواجهة النوعية، ويساعد على توضيح أن الدالة تستهلك البيانات للقراءة فقط.",
        "immutability في TypeScript مفهوم تصميمي مدعوم بفحوصات الأنواع، لكنه لا يجمد الكائن فعليًا وقت التشغيل. Object.freeze يقدم تجميدًا runtime محدودًا وسطحيًا ما لم تتعامل مع البنية المتداخلة بشكل إضافي.",
        "استخدم تحديثات غير مدمرة مثل spread أو map لإنشاء قيمة جديدة عند تغيير جزء من الحالة. هذا يسهل تتبع التغيرات في واجهات المستخدم، لكنه قد ينسخ بيانات كثيرة؛ اختر الطريقة وفق حجم البنية واحتياج التطبيق."
      ],
      "codeLabel": "readonly-state.ts",
      "code": "type Course = Readonly<{\n  id: string;\n  title: string;\n  tags: ReadonlyArray<string>;\n}>;\n\nfunction rename(course: Course, title: string): Course {\n  return { ...course, title };\n}\n\nconst updated = rename({ id: \"c1\", title: \"HTML\", tags: [\"web\"] }, \"HTML Basics\");",
      "keyPoints": [
        "Readonly يمنع إعادة الإسناد عبر النوع.",
        "ReadonlyArray يمنع عمليات تعديل المصفوفة عبر الواجهة النوعية.",
        "الـ immutability النوعية لا تعني freeze عميقًا وقت التشغيل."
      ],
      "exercise": "عرّف نموذج Course للقراءة فقط، واكتب دالة تعيد نسخة جديدة عند تغيير عنوانه دون تعديل الأصل.",
      "quiz": {
        "question": "هل Readonly<T> يجمد الكائن في JavaScript وقت التشغيل؟",
        "options": [
          "لا، هو قيد نوعي أثناء فحص TypeScript",
          "نعم تجميدًا عميقًا",
          "نعم ويحذف الخصائص القابلة للتعديل"
        ],
        "answer": 0,
        "explanation": "Readonly أداة نوعية ساكنة ولا تستدعي Object.freeze أو تمنع التغيير من JavaScript وقت التشغيل."
      },
      "moduleId": "ts-m4",
      "stage": "تطبيق",
      "commonMistakes": [
        "اعتبار readonly حماية runtime.",
        "تعديل كائن أصلي في دالة يفترض أنها للقراءة فقط.",
        "نسخ هياكل بيانات ضخمة دون قياس."
      ]
    }
  ],
  "python": [
    {
      "id": "py-17",
      "title": "Context Managers وcontextlib",
      "duration": "40–55 دقيقة",
      "objective": "بناء وإعادة استخدام context managers لإدارة الموارد وتنفيذ التنظيف بصورة مضمونة.",
      "explanation": [
        "عبارة with تستدعي بروتوكول context manager عبر __enter__ و__exit__، ما يسمح بإعداد مورد وتنظيفه حتى عند حدوث استثناء داخل الكتلة. الملفات مثال جاهز على هذا النمط.",
        "contextlib توفر أدوات مثل contextmanager لإنشاء مدير سياق من generator، وExitStack لإدارة عدد من الموارد التي قد لا يكون عددها معروفًا إلا وقت التشغيل.",
        "التنظيف يجب أن يكون واضحًا وآمنًا، ولا تبتلع الاستثناءات داخل __exit__ دون قصد. استخدم context manager عندما يكون للعمل بداية ونهاية أو مورد يحتاج تحريرًا، وليس لمجرد اختصار سطور."
      ],
      "codeLabel": "temporary_context.py",
      "code": "from contextlib import contextmanager\n\n@contextmanager\ndef course_session(name):\n    print(\"Opening:\", name)\n    try:\n        yield {\"course\": name, \"active\": True}\n    finally:\n        print(\"Closing:\", name)\n\nwith course_session(\"Python\") as session:\n    print(session[\"course\"])",
      "keyPoints": [
        "with يستخدم بروتوكول إدارة السياق.",
        "contextmanager يحول generator إلى مدير سياق.",
        "ضع cleanup في finally ولا تبتلع الأخطاء دون قصد."
      ],
      "exercise": "أنشئ context manager يسجل بداية ونهاية جلسة عمل حتى إذا وقع استثناء داخل الكتلة.",
      "quiz": {
        "question": "لماذا يستخدم context manager غالبًا؟",
        "options": [
          "لربط إعداد المورد بتنظيفه عند مغادرة الكتلة",
          "لتحويل list إلى tuple",
          "لمنع كل exceptions"
        ],
        "answer": 0,
        "explanation": "مدير السياق يضمن تنفيذ خطوات الخروج والتنظيف وفق البروتوكول حتى عند حدوث استثناء."
      },
      "moduleId": "py-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "نسيان finally في مدير سياق مخصص.",
        "إخفاء الاستثناء دون توثيق.",
        "إدارة مورد خارج نطاق عمره المقصود."
      ]
    },
    {
      "id": "py-18",
      "title": "collections.deque وheapq وbisect",
      "duration": "45–60 دقيقة",
      "objective": "اختيار هياكل بيانات متخصصة لعمليات الطوابير والأولوية والإدراج في قوائم مرتبة.",
      "explanation": [
        "deque من collections توفر إضافة وحذفًا فعالين من الطرفين، ولذلك تناسب queue وstack في حالات كثيرة أكثر من list عندما تكثر عمليات الحذف من البداية.",
        "heapq تنفذ min-heap وتسمح بالحصول على أصغر عنصر بكفاءة مناسبة لإدارة الأولويات. لا تعني heap أن العناصر كلها مرتبة؛ هي تضمن خاصية heap فقط عند الجذر.",
        "bisect تبحث عن موضع إدراج في قائمة مرتبة باستخدام binary search، لكن عملية الإدراج نفسها في list قد تظل O(n) بسبب تحريك العناصر. افهم تكلفة العملية كاملة ولا تعتمد على تكلفة البحث وحده."
      ],
      "codeLabel": "data_structures.py",
      "code": "from collections import deque\nimport heapq\nimport bisect\n\nqueue = deque([\"first\", \"second\"])\nqueue.append(\"third\")\nqueue.popleft()\n\npriorities = [5, 2, 8]\nheapq.heapify(priorities)\nnext_priority = heapq.heappop(priorities)\n\nscores = [60, 75, 90]\nbisect.insort(scores, 82)",
      "keyPoints": [
        "deque للطوابير والعمليات عند الطرفين.",
        "heapq لإدارة أصغر أولوية في min-heap.",
        "bisect يبحث عن موضع لكن الإدراج في list قد يكلف O(n)."
      ],
      "exercise": "نفذ طابور مهام باستخدام deque، وطابور أولويات باستخدام heapq، ثم رتب درجات باستخدام bisect.insort.",
      "quiz": {
        "question": "أي بنية مناسبة لحذف وإضافة عناصر من بداية ونهاية الطابور بكفاءة؟",
        "options": [
          "collections.deque",
          "str",
          "set"
        ],
        "answer": 0,
        "explanation": "deque مصممة لعمليات الإضافة والحذف عند الطرفين دون تحريك كل العناصر كما يحدث غالبًا في list."
      },
      "moduleId": "py-m4",
      "stage": "تطبيق",
      "commonMistakes": [
        "افتراض أن heapq ترتب كل العناصر بالكامل.",
        "استخدام list.pop(0) لطابور كبير متكرر.",
        "نسيان أن الإدراج في list بعد bisect قد يتطلب تحريك عناصر."
      ]
    }
  ],
  "java": [
    {
      "id": "java-17",
      "title": "CompletableFuture وتنسيق العمليات",
      "duration": "45–60 دقيقة",
      "objective": "تنسيق عمليات Java غير المتزامنة باستخدام CompletableFuture مع معالجة الأخطاء وتجميع النتائج.",
      "explanation": [
        "CompletableFuture يمثل نتيجة قد تكتمل لاحقًا، ويمكن بناء سلسلة عمليات عبر thenApply وthenCompose وthenAccept. كل method لها دور يحدد هل تحول القيمة أو تسطح عملية غير متزامنة أو تستهلك النتيجة.",
        "thenCombine يجمع نتائج عمليتين مستقلتين بعد اكتمالهما، بينما exceptionally أو handle تسمحان بمعالجة الفشل. اختيار executor مهم؛ لا تضع عملًا blocking ثقيلًا داخل common pool دون فهم أثره.",
        "لا تخلط بين تشغيل غير متزامن وعمليات متوازية آمنة تلقائيًا. شارك الحالة بعناية، وتعامل مع timeout والإلغاء إذا كان التطبيق يحتاجهما، واختبر مسار النجاح والفشل."
      ],
      "codeLabel": "FutureFlow.java",
      "code": "CompletableFuture<String> profile = loadProfileAsync(\"u1\");\nCompletableFuture<List<Course>> courses = loadCoursesAsync();\n\nCompletableFuture<String> summary = profile.thenCombine(\n    courses,\n    (name, items) -> name + \" has \" + items.size() + \" courses\"\n).exceptionally(error -> \"Unable to build summary\");\n\nsummary.thenAccept(System.out::println);",
      "keyPoints": [
        "thenApply لتحويل قيمة وthenCompose لربط عملية غير متزامنة.",
        "thenCombine يجمع نتيجتين مستقلتين.",
        "exceptionally وhandle يعالجان مسار الفشل."
      ],
      "exercise": "اجمع عمليتي تحميل مستقلتين باستخدام thenCombine، وأضف معالجة واضحة عند فشل إحداهما.",
      "quiz": {
        "question": "ما الاستخدام المناسب لـ thenCombine؟",
        "options": [
          "دمج نتائج عمليتين CompletableFuture مستقلتين",
          "إيقاف JVM",
          "تحويل List إلى Set"
        ],
        "answer": 0,
        "explanation": "thenCombine ينتظر اكتمال العمليتين ثم يطبق دالة على النتيجتين."
      },
      "moduleId": "java-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "استخدام thenApply لعملية تعيد Future فينتج nesting غير مقصود.",
        "تشغيل مهام blocking في executor غير مناسب.",
        "نسيان معالجة الاستثناءات."
      ]
    },
    {
      "id": "java-18",
      "title": "JVM Memory وGarbage Collection Basics",
      "duration": "45–60 دقيقة",
      "objective": "فهم مناطق الذاكرة العامة في JVM ومبادئ garbage collection وقراءة مؤشرات الذاكرة دون افتراضات مضللة.",
      "explanation": [
        "JVM تدير الذاكرة للكائنات وتستخدم garbage collector لاستعادة مساحة كائنات لم تعد قابلة للوصول. stack frames تحمل بيانات استدعاءات الدوال والمراجع المحلية، بينما توجد الكائنات عادة في heap وفق تنفيذ JVM.",
        "جمع القمامة لا يعني أن الذاكرة تعود فورًا إلى نظام التشغيل أو أن كل تسرب ذاكرة مستحيل. الاحتفاظ بمراجع غير لازمة في collections أو listeners قد يجعل كائنات كبيرة تظل reachable.",
        "راقب الذاكرة عبر أدوات JVM وheap dumps عند وجود مشكلة قابلة للقياس، ولا تغير إعدادات GC بالحدس. عالج سبب الاحتفاظ غير الضروري أولًا، واختبر الأداء تحت حمل ممثل."
      ],
      "codeLabel": "MemoryExample.java",
      "code": "List<byte[]> cache = new ArrayList<>();\n\nfor (int i = 0; i < 10; i++) {\n    cache.add(new byte[1024 * 1024]);\n}\n\n// These arrays remain reachable while cache holds references.\nSystem.out.println(\"Cached blocks: \" + cache.size());\ncache.clear();\n// The objects become eligible for collection when no references remain.",
      "keyPoints": [
        "Heap تحتوي كائنات تبقى حية ما دامت reachable.",
        "GC يستعيد كائنات غير قابلة للوصول لكنه لا يمنع الاحتفاظ غير المقصود.",
        "استخدم أدوات القياس قبل تعديل إعدادات الذاكرة."
      ],
      "exercise": "افحص مثالًا يحتفظ بمراجع إلى مصفوفات داخل List، ثم أزل المراجع وفسر الفرق بين eligible for collection والتحرير الفوري.",
      "quiz": {
        "question": "متى يصبح كائن Java مؤهلًا لجمع القمامة؟",
        "options": [
          "عندما لا يعود قابلًا للوصول عبر مراجع حية",
          "فور إنشاء الكائن",
          "عند انتهاء كل method حتى لو بقي مرجع"
        ],
        "answer": 0,
        "explanation": "GC ينظر إلى إمكانية الوصول؛ إذا لم توجد مراجع حية تصل للكائن يصبح مؤهلًا للجمع."
      },
      "moduleId": "java-m8",
      "stage": "متقدم",
      "commonMistakes": [
        "الاعتقاد أن GC يمنع كل memory leaks.",
        "توقع تحرير فوري للذاكرة بعد إزالة مرجع.",
        "تعديل JVM flags دون قياس."
      ]
    }
  ],
  "kotlin": [
    {
      "id": "kt-17",
      "title": "Compose Recomposition وState Hoisting",
      "duration": "45–60 دقيقة",
      "objective": "فهم إعادة تركيب واجهة Compose ورفع الحالة إلى مستوى مناسب لتسهيل إعادة الاستخدام والاختبار.",
      "explanation": [
        "Jetpack Compose يبني الواجهة من دوال composable تعتمد على state. عندما تتغير حالة تمت قراءتها داخل composable، قد يعيد النظام تركيب الأجزاء المتأثرة بدل إعادة بناء الواجهة يدويًا.",
        "State hoisting ينقل الحالة إلى المستدعي ويجعل المكون أكثر قابلية لإعادة الاستخدام. المكون يعرض قيمة ويصدر callback عند التغيير، بينما يقرر parent أين وكيف يخزن الحالة.",
        "لا تفترض أن كل recomposition سيئة؛ هي جزء طبيعي من نموذج Compose. قلل العمل المكلف داخل composable، واستخدم remember أو derivedStateOf عندما يناسب الاعتماد، وقِس قبل إضافة تحسينات."
      ],
      "codeLabel": "CourseTitle.kt",
      "code": "@Composable\nfun CourseTitle(\n    title: String,\n    onTitleChange: (String) -> Unit\n) {\n    OutlinedTextField(\n        value = title,\n        onValueChange = onTitleChange,\n        label = { Text(\"Course title\") }\n    )\n}\n\n@Composable\nfun CourseEditor() {\n    var title by rememberSaveable { mutableStateOf(\"\") }\n    CourseTitle(title = title, onTitleChange = { title = it })\n}",
      "keyPoints": [
        "State تقود تحديث واجهة Compose.",
        "State hoisting يفصل المكون عن مكان تخزين الحالة.",
        "ليست كل recomposition مشكلة؛ قِس العمل المكلف أولًا."
      ],
      "exercise": "حوّل حقل عنوان دورة إلى مكون يستقبل value وonValueChange، وارفع الحالة إلى composable الأب.",
      "quiz": {
        "question": "ما الهدف من State Hoisting؟",
        "options": [
          "رفع ملكية الحالة إلى المستدعي وجعل المكون قابلًا لإعادة الاستخدام",
          "تخزين الحالة في ملف CSS",
          "منع إعادة التركيب تمامًا"
        ],
        "answer": 0,
        "explanation": "عندما يملك المستدعي الحالة، يصبح المكون تابعًا للقيم والcallbacks ويمكن إعادة استخدامه بسهولة."
      },
      "moduleId": "kt-m7",
      "stage": "متقدم",
      "commonMistakes": [
        "تخزين الحالة في أماكن متعددة بلا مصدر حقيقة واضح.",
        "وضع كل منطق التطبيق داخل composable واحد.",
        "تحسين recomposition دون قياس."
      ]
    },
    {
      "id": "kt-18",
      "title": "Kotlin Serialization وJSON",
      "duration": "40–55 دقيقة",
      "objective": "تحويل نماذج Kotlin إلى JSON والعكس باستخدام kotlinx.serialization مع التعامل مع القيم الاختيارية.",
      "explanation": [
        "kotlinx.serialization توفر serializers مبنية على تعريفات الأنواع، وتسمح بتحويل كائنات Kotlin إلى JSON والعكس عند إضافة @Serializable إلى النماذج المطلوبة.",
        "Json configuration تحدد سلوك الحقول الاختيارية والقيم الافتراضية والمفاتيح غير المعروفة. اختر إعدادات متوافقة مع API الذي تتعامل معه، ولا تجعل ignoreUnknownKeys بديلًا عن فهم تغييرات العقد.",
        "التحويل الناجح لا يعني أن قواعد المجال صحيحة؛ تحقق من القيم بعد decoding. تعامل مع SerializationException ورسائل الخطأ دون كشف بيانات حساسة، واختبر توافق النموذج مع عينات API حقيقية."
      ],
      "codeLabel": "CourseJson.kt",
      "code": "@Serializable\ndata class CourseDto(\n    val id: String,\n    val title: String,\n    val description: String? = null\n)\n\nval json = Json {\n    ignoreUnknownKeys = true\n    encodeDefaults = false\n}\n\nval course = json.decodeFromString<CourseDto>(payload)\nval encoded = json.encodeToString(course)",
      "keyPoints": [
        "@Serializable يجهز النموذج للتسلسل.",
        "Json configuration تتحكم في الحقول والسلوك.",
        "تحقق من قواعد المجال بعد decoding."
      ],
      "exercise": "عرّف CourseDto اختياري الوصف، وفك JSON يحتوي حقلًا إضافيًا ثم أعد ترميز الكائن.",
      "quiz": {
        "question": "ما فائدة ignoreUnknownKeys؟",
        "options": [
          "السماح بتجاهل مفاتيح JSON غير المعروفة في هذا الإعداد",
          "إضافة المفاتيح المفقودة تلقائيًا إلى الخادم",
          "تشفير جميع الحقول"
        ],
        "answer": 0,
        "explanation": "هذا الإعداد يسمح للمحلل بتجاهل مفاتيح إضافية لا يعرفها النموذج، وفق سياسة توافق API."
      },
      "moduleId": "kt-m8",
      "stage": "تطبيق",
      "commonMistakes": [
        "اعتبار نجاح decoding إثباتًا لصحة قواعد العمل.",
        "تجاهل تغييرات API دون اختبارات.",
        "إخفاء أخطاء parsing بلا تسجيل مناسب."
      ]
    }
  ],
  "cpp": [
    {
      "id": "cpp-17",
      "title": "C++20 Concepts وTemplate Constraints",
      "duration": "45–60 دقيقة",
      "objective": "استخدام Concepts لتقييد القوالب وكتابة أخطاء ترجمة أوضح عند عدم توافق الأنواع.",
      "explanation": [
        "Templates تسمح ببناء شيفرة عامة تنشأ لأنواع متعددة. قبل Concepts كانت القيود تظهر أحيانًا داخل جسم القالب برسائل ترجمة طويلة وغير واضحة عندما لا يوفر النوع العمليات المتوقعة.",
        "C++20 Concepts تعرف شروطًا على الأنواع باستخدام requires، ويمكن وضعها في تعريف template أو function. هذا يجعل واجهة القالب أكثر صراحة ويساعد المترجم على رفض نوع لا يحقق العقد قبل التوسع.",
        "لا تصمم concept أعقد من العمليات التي تحتاجها. استخدم المفاهيم القياسية مثل std::integral أو ranges concepts عندما تنطبق، واختبر نوعًا يحقق الشرط وآخر لا يحققه."
      ],
      "codeLabel": "concepts.cpp",
      "code": "#include <concepts>\n#include <iostream>\n\ntemplate <std::integral T>\nT add(T left, T right) {\n    return left + right;\n}\n\nint main() {\n    std::cout << add(4, 7) << '\\n';\n}",
      "keyPoints": [
        "Concepts تضيف قيودًا معلنة للـ templates.",
        "requires يحدد متطلبات نوعية أو تعبيرية.",
        "استخدم أبسط concept يصف العمليات اللازمة."
      ],
      "exercise": "اكتب template function تقبل أنواعًا تحقق std::integral، واختبر استدعاءً صحيحًا وآخر بنوع لا يحقق الشرط.",
      "quiz": {
        "question": "ما الفائدة الأساسية من Concepts في C++20؟",
        "options": [
          "تحديد متطلبات الأنواع للقوالب برسائل أوضح",
          "إلغاء templates",
          "تنفيذ الكود وقت التشغيل فقط"
        ],
        "answer": 0,
        "explanation": "Concepts تجعل متطلبات القالب صريحة وتساعد على كشف عدم التوافق أثناء الترجمة."
      },
      "moduleId": "cpp-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "كتابة concepts أوسع أو أعقد من الحاجة.",
        "افتراض أن كل compiler يستخدم إصدارًا يدعم C++20.",
        "إهمال اختبار الأنواع غير المطابقة."
      ]
    },
    {
      "id": "cpp-18",
      "title": "std::optional وstd::variant ونمذجة القيم",
      "duration": "45–60 دقيقة",
      "objective": "تمثيل القيم الاختيارية والبدائل المغلقة باستخدام أدوات المكتبة القياسية بدل قيم sentinel غير واضحة.",
      "explanation": [
        "std::optional<T> يمثل قيمة قد تكون موجودة أو غير موجودة. هذا أوضح من استخدام رقم خاص أو pointer null عندما يكون غياب القيمة حالة متوقعة في النموذج.",
        "std::variant<T...> يمثل قيمة واحدة من مجموعة أنواع محددة. يمكن فحص النوع النشط عبر std::get_if أو std::visit، ويجب التعامل مع الحالات المعروفة بوضوح.",
        "اختر optional عندما يكون الحقل اختياريًا، وvariant عندما توجد بدائل مختلفة لها معنى. لا تخزن أنواعًا غير مترابطة في variant دون عقد واضح، ولا تستخدم value() دون التعامل مع احتمال عدم وجود قيمة."
      ],
      "codeLabel": "value-types.cpp",
      "code": "#include <optional>\n#include <variant>\n#include <string>\n#include <iostream>\n\nusing Result = std::variant<int, std::string>;\n\nstd::optional<int> findScore(bool exists) {\n    if (exists) return 92;\n    return std::nullopt;\n}\n\nint main() {\n    auto score = findScore(true);\n    if (score) std::cout << *score << '\\n';\n    Result result = std::string(\"Not graded\");\n    std::visit([](const auto& value) { std::cout << value; }, result);\n}",
      "keyPoints": [
        "optional يمثل قيمة قد تغيب بصورة طبيعية.",
        "variant يمثل بديلًا واحدًا من مجموعة أنواع محددة.",
        "تحقق من الحالة النشطة قبل استخدام القيمة."
      ],
      "exercise": "صمم نتيجة تقييم قد تكون درجة رقمية أو رسالة توضح سبب عدم توفر الدرجة باستخدام optional وvariant.",
      "quiz": {
        "question": "متى يكون std::optional مناسبًا؟",
        "options": [
          "عندما تكون القيمة موجودة أو غائبة كحالتين واضحتين",
          "عندما يجب تخزين قيمتين في الوقت نفسه",
          "لتمثيل كل أنواع البيانات دون تمييز"
        ],
        "answer": 0,
        "explanation": "optional يميز وجود قيمة من غيابها دون اللجوء إلى sentinel غير واضح."
      },
      "moduleId": "cpp-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "استدعاء value دون التحقق من وجود قيمة.",
        "استخدام variant دون معالجة كل البدائل.",
        "الخلط بين غياب القيمة والخطأ الفعلي."
      ]
    }
  ],
  "csharp": [
    {
      "id": "cs-15",
      "title": "Nullable Reference Types",
      "duration": "40–55 دقيقة",
      "objective": "استخدام nullable reference types لتمثيل احتمالات null وتقليل NullReferenceException.",
      "explanation": [
        "Nullable reference types تضيف تحليلًا ساكنًا لاحتمال أن تكون قيمة reference null. بتفعيل nullable context يستطيع المترجم تحذيرك عندما تستخدم قيمة قد تكون null دون فحص.",
        "string تعني أن القيمة يفترض ألا تكون null، وstring? توضح أن null احتمال مسموح. استخدم null checks وpattern matching أو null-coalescing لتضييق الاحتمال قبل الاستخدام.",
        "هذا النظام لا يضيف منعًا تلقائيًا وقت التشغيل ولا يفحص كل البيانات الخارجية. حافظ على التحقق عند حدود API وقواعد البيانات، ولا تستخدم ! لإسكات التحذيرات إلا عند وجود ضمان حقيقي موثق."
      ],
      "codeLabel": "NullableCourse.cs",
      "code": "#nullable enable\n\nstring? FindTitle(string id) => repository.TryGetTitle(id);\n\nvar title = FindTitle(\"c1\");\nif (title is not null)\n{\n    Console.WriteLine(title.Trim());\n}\n\nstring display = title ?? \"Untitled\";",
      "keyPoints": [
        "string وstring? يعبران عن توقعات مختلفة حول null.",
        "افحص القيمة أو استخدم null-coalescing قبل الوصول.",
        "nullable analysis ساكن ولا يغني عن runtime validation."
      ],
      "exercise": "فعّل nullable في مشروع صغير، وعدّل دالة بحث قد تعيد null حتى تختفي التحذيرات دون استخدام !.",
      "quiz": {
        "question": "ماذا تعني string? في nullable context؟",
        "options": [
          "أن null قيمة محتملة ومسموح بها",
          "أن النص يجب أن يكون فارغًا",
          "أن القيمة مشفرة"
        ],
        "answer": 0,
        "explanation": "علامة ? تعلن أن المرجع قد يحمل null، ويجب التعامل مع هذا الاحتمال."
      },
      "moduleId": "cs-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام ! لإخفاء كل التحذيرات.",
        "اعتبار nullable reference types فحصًا وقت التشغيل.",
        "نسيان null عند حدود البيانات الخارجية."
      ]
    },
    {
      "id": "cs-16",
      "title": "System.Text.Json وSerialization Contracts",
      "duration": "40–55 دقيقة",
      "objective": "تحويل نماذج C# إلى JSON وتحديد أسماء الحقول وسلوك القيم باستخدام System.Text.Json.",
      "explanation": [
        "System.Text.Json توفر JsonSerializer لتحويل الكائنات إلى JSON والعكس. يمكن التحكم في serialization options مثل naming policy والتنسيق والتعامل مع الحقول أو الخصائص.",
        "Attributes مثل JsonPropertyName تحدد اسم حقل مستقلًا عن اسم property في C#. هذا مفيد عندما تختلف naming conventions بين التطبيق والـ API أو عند الحفاظ على عقد ثابت.",
        "نجاح deserialization لا يضمن أن القيم صحيحة وفق قواعد المجال. تحقق من المدخلات بعد التحويل، وتعامل مع JsonException برسالة مناسبة، ولا تعرض تفاصيل داخلية أو payload حساسة في logs."
      ],
      "codeLabel": "CourseJson.cs",
      "code": "public record CourseDto(\n    [property: JsonPropertyName(\"course_id\")] string Id,\n    [property: JsonPropertyName(\"display_title\")] string Title\n);\n\nvar options = new JsonSerializerOptions {\n    PropertyNameCaseInsensitive = true\n};\n\nCourseDto? course = JsonSerializer.Deserialize<CourseDto>(json, options);\nstring output = JsonSerializer.Serialize(course, options);",
      "keyPoints": [
        "JsonSerializer يحول البيانات بين الكائن وJSON.",
        "JsonPropertyName يثبت اسم الحقل في العقد.",
        "تحقق من قواعد المجال بعد deserialization."
      ],
      "exercise": "عرّف DTO بأسماء JSON مختلفة عن خصائص C#، ثم اختبر serialization وdeserialization بعينة ثابتة.",
      "quiz": {
        "question": "ما وظيفة JsonPropertyName؟",
        "options": [
          "تحديد اسم الحقل المقابل في JSON",
          "التحقق من صلاحية كلمة المرور",
          "إنشاء جدول SQL"
        ],
        "answer": 0,
        "explanation": "JsonPropertyName يحدد الاسم الذي يستخدمه serializer للحقل عند التحويل."
      },
      "moduleId": "cs-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "اعتبار deserialization تحققًا كاملًا من بيانات المجال.",
        "تغيير JSON contract دون تنسيق مع API.",
        "تسجيل payload كاملة قد تحتوي بيانات حساسة."
      ]
    }
  ],
  "sql": [
    {
      "id": "sql-15",
      "title": "Constraints وReferential Actions",
      "duration": "45–60 دقيقة",
      "objective": "استخدام قيود قاعدة البيانات للحفاظ على صحة البيانات والعلاقات بين الجداول.",
      "explanation": [
        "Constraints تفرض قواعد على البيانات داخل قاعدة البيانات نفسها. NOT NULL يمنع الغياب، UNIQUE يمنع تكرار المفتاح، CHECK يفرض شرطًا على القيمة، وFOREIGN KEY يحافظ على العلاقة مع جدول آخر.",
        "عند حذف أو تحديث صف مرتبط، تحدد referential actions مثل RESTRICT أو CASCADE أو SET NULL ما يحدث للسجلات التابعة. اختر السلوك حسب معنى البيانات ولا تستخدم CASCADE على نطاق واسع دون فهم أثر الحذف.",
        "قيود الخادم تكمل التحقق في واجهة التطبيق؛ لا تعتمد على validation في الصفحة فقط. أضف القيود عبر migrations واختبر إدخال بيانات صالحة وغير صالحة للتأكد من عملها."
      ],
      "codeLabel": "constraints.sql",
      "code": "CREATE TABLE courses (\n  id INTEGER PRIMARY KEY,\n  title TEXT NOT NULL,\n  code TEXT NOT NULL UNIQUE,\n  lesson_count INTEGER NOT NULL CHECK (lesson_count >= 0)\n);\n\nCREATE TABLE lessons (\n  id INTEGER PRIMARY KEY,\n  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,\n  title TEXT NOT NULL\n);",
      "keyPoints": [
        "Constraints تحمي اتساق البيانات داخل قاعدة البيانات.",
        "FOREIGN KEY يحدد علاقة بين الجداول.",
        "اختر CASCADE أو RESTRICT وفق قواعد العمل."
      ],
      "exercise": "أضف NOT NULL وUNIQUE وCHECK وFOREIGN KEY إلى نموذج دورات ودروس، واختبر رفض البيانات غير الصالحة.",
      "quiz": {
        "question": "ما الذي تضمنه CHECK (lesson_count >= 0)؟",
        "options": [
          "رفض القيم السالبة عند إدخالها أو تحديثها",
          "ترتيب الدروس تلقائيًا",
          "إنشاء index لكل صف"
        ],
        "answer": 0,
        "explanation": "CHECK يفرض شرطًا على القيم التي تحفظ في العمود أو الصف وفق تعبير الشرط."
      },
      "moduleId": "sql-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "الاعتماد على واجهة التطبيق فقط للتحقق.",
        "اختيار ON DELETE CASCADE دون فهم أثره.",
        "نسيان تطبيق القيود عبر migrations."
      ]
    },
    {
      "id": "sql-16",
      "title": "NULL Semantics وCOALESCE",
      "duration": "40–55 دقيقة",
      "objective": "فهم منطق NULL في SQL واستخدام IS NULL وCOALESCE والتعامل مع المقارنات التي قد تنتج UNKNOWN.",
      "explanation": [
        "NULL لا تعني صفرًا أو نصًا فارغًا؛ هي تمثل قيمة غير معروفة أو غائبة. لذلك المقارنة باستخدام = NULL لا تعمل كما يتوقع كثيرون، ويجب استخدام IS NULL أو IS NOT NULL.",
        "منطق SQL يتضمن TRUE وFALSE وUNKNOWN، ولذلك قد لا تمر صفوف تحتوي NULL عبر شروط WHERE حتى لو لم تكن النتيجة FALSE صراحة. افهم كيف تؤثر NULL في joins والتجميعات والحسابات.",
        "COALESCE تعيد أول قيمة غير NULL من قائمة مدخلات، ويمكن استخدامها لتقديم قيمة عرض افتراضية. لا تستبدل NULL بلا تفكير إذا كان الغياب يحمل معنى تجاريًا ينبغي الاحتفاظ به."
      ],
      "codeLabel": "null-semantics.sql",
      "code": "SELECT\n  student_id,\n  COALESCE(phone_number, 'Not provided') AS phone_display\nFROM students\nWHERE graduation_date IS NULL;\n\nSELECT COUNT(phone_number) AS known_phones,\n       COUNT(*) AS all_students\nFROM students;",
      "keyPoints": [
        "NULL ليست صفرًا أو نصًا فارغًا.",
        "استخدم IS NULL بدل = NULL.",
        "COALESCE تعرض أول قيمة غير NULL لكنها لا تغير معنى البيانات المخزنة."
      ],
      "exercise": "اكتب استعلامًا يعرض الطلاب الذين لا يملكون تاريخ تخرج ويقدم نصًا بديلًا لرقم الهاتف الغائب.",
      "quiz": {
        "question": "كيف تختبر أن العمود لا يحتوي قيمة؟",
        "options": [
          "IS NULL",
          "= NULL",
          "== empty"
        ],
        "answer": 0,
        "explanation": "SQL توفر IS NULL لفحص غياب القيمة؛ المقارنة باستخدام = NULL لا تنتج TRUE بالطريقة المطلوبة."
      },
      "moduleId": "sql-m5",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام = NULL.",
        "الخلط بين NULL والقيمة الفارغة أو الصفر.",
        "استخدام COALESCE لإخفاء غياب له معنى."
      ]
    }
  ],
  "php": [
    {
      "id": "php-15",
      "title": "PHPUnit وUnit Testing",
      "duration": "45–60 دقيقة",
      "objective": "كتابة اختبارات وحدات PHP باستخدام PHPUnit والتحقق من النتائج والاستثناءات.",
      "explanation": [
        "اختبار الوحدة يتحقق من سلوك جزء صغير من البرنامج دون الاعتماد على قاعدة بيانات أو شبكة حقيقية. PHPUnit يوفر TestCase وassertions لتحديد النتيجة المتوقعة.",
        "اكتب اختبارًا مستقلًا لكل سلوك، واسمح للبيانات التجريبية بأن تكون ثابتة وقابلة للتكرار. استخدم data providers عندما تحتاج تنفيذ الاختبار نفسه على عدة مجموعات من المدخلات.",
        "اختبر المسارات الطبيعية والقيم الحدّية والاستثناءات. لا تختبر تفاصيل داخلية غير ضرورية، ولا تستخدم بيانات اعتماد إنتاجية أو خدمات فعلية في اختبارات الوحدة."
      ],
      "codeLabel": "CourseServiceTest.php",
      "code": "use PHPUnit\\Framework\\TestCase;\n\nfinal class CourseServiceTest extends TestCase\n{\n    public function testFormatsCourseTitle(): void\n    {\n        $service = new CourseService();\n        self::assertSame('HTML Basics', $service->formatTitle('html basics'));\n    }\n\n    public function testRejectsBlankTitle(): void\n    {\n        $this->expectException(InvalidArgumentException::class);\n        (new CourseService())->formatTitle(' ');\n    }\n}",
      "keyPoints": [
        "TestCase يجمع اختبارات الوحدة.",
        "assertions تقارن النتائج الفعلية والمتوقعة.",
        "اختبارات الوحدة تستخدم بيانات واعتماديات تجريبية."
      ],
      "exercise": "اكتب اختبارًا لتنسيق عنوان دورة وآخر للتحقق من رفض عنوان فارغ.",
      "quiz": {
        "question": "ما فائدة expectException في PHPUnit؟",
        "options": [
          "التأكد من أن تنفيذ الاختبار يرفع الاستثناء المتوقع",
          "تجاهل جميع exceptions",
          "إنشاء اتصال بقاعدة البيانات"
        ],
        "answer": 0,
        "explanation": "expectException يجعل الاختبار ناجحًا عند رفع النوع المحدد ويفشل إذا لم يحدث ذلك."
      },
      "moduleId": "php-m7",
      "stage": "تطبيق",
      "commonMistakes": [
        "ربط اختبار الوحدة بخدمات خارجية بلا داعٍ.",
        "اختبار عدة سلوكيات غير مترابطة في method واحدة.",
        "الاعتماد على بيانات غير ثابتة."
      ]
    },
    {
      "id": "php-16",
      "title": "HTTP Caching وResponse Headers",
      "duration": "40–55 دقيقة",
      "objective": "فهم رؤوس HTTP التي تتحكم في التخزين المؤقت واختيار سياسة مناسبة للمحتوى.",
      "explanation": [
        "HTTP caching تسمح للمتصفح أو وسيط التخزين بإعادة استخدام استجابة عندما تظل صالحة وفق السياسة. Cache-Control يحدد توجيهات مثل max-age وno-store وprivate، ويجب اختيارها وفق حساسية المحتوى وتغيره.",
        "ETag يسمح للخادم بتقديم validator يمثل نسخة من المورد، ويمكن للعميل إرسال If-None-Match للتحقق مما إذا كان المورد تغير. عند عدم التغير يمكن للخادم إرجاع 304 دون إعادة جسم الاستجابة.",
        "لا تخزن ردود الحسابات الخاصة أو البيانات الحساسة في public cache. راجع اختلاف المحتوى حسب المستخدم واللغة وheaders التي تؤثر في التمثيل، واختبر السلوك باستخدام أدوات الشبكة."
      ],
      "codeLabel": "cache-headers.php",
      "code": "header('Cache-Control: private, max-age=60');\nheader('ETag: \"course-list-v3\"');\n\n$clientTag = $_SERVER['HTTP_IF_NONE_MATCH'] ?? '';\nif ($clientTag === '\"course-list-v3\"') {\n    http_response_code(304);\n    exit;\n}\n\nheader('Content-Type: application/json; charset=utf-8');\necho json_encode($courses, JSON_THROW_ON_ERROR);",
      "keyPoints": [
        "Cache-Control يحدد سياسة التخزين المؤقت.",
        "ETag وIf-None-Match يساعدان على التحقق من تغير المورد.",
        "لا تستخدم public cache لبيانات خاصة بالمستخدم."
      ],
      "exercise": "أضف ETag لاستجابة قائمة دورات عامة واختبر طلبًا ثانيًا بشرط If-None-Match.",
      "quiz": {
        "question": "ماذا يعني Cache-Control: private؟",
        "options": [
          "يمكن تخزين الاستجابة في cache خاصة بالمستخدم مثل المتصفح دون مشاركتها في shared cache",
          "يمنع كل التخزين محليًا",
          "يجعل كل الاستجابات عامة"
        ],
        "answer": 0,
        "explanation": "private يمنع shared caches من تخزين الاستجابة، لكنه يسمح للـ private cache بتخزينها وفق بقية التوجيهات."
      },
      "moduleId": "php-m8",
      "stage": "متقدم",
      "commonMistakes": [
        "تخزين بيانات مستخدم في public cache.",
        "نسيان تحديث ETag عند تغير المحتوى.",
        "اعتبار 304 استجابة تحمل جسم المورد كاملًا."
      ]
    }
  ],
  "go": [
    {
      "id": "go-15",
      "title": "HTTP Client Timeouts وRetries",
      "duration": "45–60 دقيقة",
      "objective": "إعداد HTTP clients بمهل زمنية وحدود إعادة المحاولة مع تجنب تكرار العمليات غير الآمنة.",
      "explanation": [
        "HTTP client يحتاج timeout حتى لا تنتظر الخدمة إلى ما لا نهاية عند تعطل الخادم البعيد. اضبط مهلة عامة ومرر request context حتى يمكن إلغاء الطلب عندما ينتهي عمر العملية أو المستدعي.",
        "Retry مفيد للأخطاء المؤقتة مثل انقطاع اتصال أو استجابة 503، لكنه يجب أن يكون محدودًا مع backoff وjitter. إعادة الطلب بلا حدود قد تضاعف الحمل على خدمة متدهورة.",
        "لا تعاود تلقائيًا تنفيذ عملية تغير بيانات إلا إذا كان endpoint مصممًا لذلك أو توجد آلية idempotency. افحص status codes وحرر response body دائمًا، وسجل عدد المحاولات بطريقة لا تكشف بيانات حساسة."
      ],
      "codeLabel": "http-client.go",
      "code": "client := &http.Client{Timeout: 5 * time.Second}\n\nfunc fetchCourse(ctx context.Context, client *http.Client, url string) ([]byte, error) {\n    req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)\n    if err != nil { return nil, err }\n    response, err := client.Do(req)\n    if err != nil { return nil, err }\n    defer response.Body.Close()\n    if response.StatusCode != http.StatusOK {\n        return nil, fmt.Errorf(\"unexpected status: %s\", response.Status)\n    }\n    return io.ReadAll(response.Body)\n}",
      "keyPoints": [
        "اضبط timeout ومرر context للطلب.",
        "Retry محدود مع backoff وjitter.",
        "لا تكرر عمليات غير idempotent بصورة عمياء."
      ],
      "exercise": "أنشئ HTTP client بمهلة محددة، وتعامل مع status غير ناجح، ثم صمم سياسة retry محدودة لطلبات GET.",
      "quiz": {
        "question": "لماذا لا ينبغي إعادة كل طلب POST تلقائيًا عند الفشل؟",
        "options": [
          "لأن العملية قد تكون نفذت بالفعل قبل انقطاع الاستجابة وتتكرر آثارها",
          "لأن POST لا يستخدم HTTP",
          "لأن الخادم لا يقبل أجسام الطلب"
        ],
        "answer": 0,
        "explanation": "قد يصل الطلب وينفذ ثم تضيع الاستجابة، فتكراره قد ينشئ عملية مكررة ما لم توجد idempotency protection."
      },
      "moduleId": "go-m5",
      "stage": "متقدم",
      "commonMistakes": [
        "عميل HTTP بلا timeout.",
        "إعادة المحاولة بلا حد أو backoff.",
        "عدم إغلاق response body."
      ]
    },
    {
      "id": "go-16",
      "title": "Error Wrapping وerrors.Is/errors.As",
      "duration": "40–55 دقيقة",
      "objective": "إضافة سياق للأخطاء في Go مع الاحتفاظ بإمكانية تصنيفها والتعامل معها.",
      "explanation": [
        "Go تستخدم error كواجهة بسيطة، ويمكن أن تعيد الدوال أخطاء من طبقات مختلفة. عند إضافة سياق، استخدم %w في fmt.Errorf حتى تحتفظ بسلسلة الخطأ الأصلية.",
        "errors.Is يفحص ما إذا كان الخطأ يطابق قيمة sentinel ضمن السلسلة، بينما errors.As يبحث عن نوع خطأ معين. هذا يسمح للمستدعي باتخاذ قرار دون مقارنة نص رسالة الخطأ.",
        "لا تعتمد على strings.Contains في رسائل الخطأ لتحديد نوع الفشل؛ صياغة الرسالة قد تتغير. أضف السياق عند حدود الطبقات، لكن لا تكرر نفس المعلومات أو تبتلع السبب الأصلي."
      ],
      "codeLabel": "errors.go",
      "code": "var ErrNotFound = errors.New(\"course not found\")\n\ntype ValidationError struct { Field string }\nfunc (e *ValidationError) Error() string { return \"invalid field: \" + e.Field }\n\nfunc loadCourse(id string) error {\n    if id == \"\" { return fmt.Errorf(\"load course: %w\", ErrNotFound) }\n    return nil\n}\n\nif errors.Is(loadCourse(\"\"), ErrNotFound) {\n    log.Println(\"course is missing\")\n}",
      "keyPoints": [
        "%w يحتفظ بسلسلة الخطأ عند إضافة سياق.",
        "errors.Is يقارن قيمة خطأ وerrors.As يبحث عن نوع.",
        "لا تصنف الأخطاء بمقارنة نص الرسالة."
      ],
      "exercise": "أنشئ sentinel error وخطأ مخصصًا، ومررهما عبر طبقة خدمة مع اختبار errors.Is وerrors.As.",
      "quiz": {
        "question": "ما وظيفة %w في fmt.Errorf؟",
        "options": [
          "تغليف الخطأ مع الحفاظ على إمكانية فحصه عبر errors.Is وerrors.As",
          "حذف الخطأ الأصلي",
          "تحويل error إلى JSON"
        ],
        "answer": 0,
        "explanation": "%w يربط الخطأ الأصلي كسلسلة wrapped error يمكن فحصها لاحقًا."
      },
      "moduleId": "go-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "استخدام %v بدل %w عندما يلزم الحفاظ على السلسلة.",
        "فحص نص الخطأ بدل errors.Is أو As.",
        "تغليف الخطأ عدة مرات دون إضافة سياق مفيد."
      ]
    }
  ],
  "rust": [
    {
      "id": "rust-15",
      "title": "Lifetime Annotations",
      "duration": "45–60 دقيقة",
      "objective": "قراءة وكتابة lifetime annotations لتوضيح العلاقة بين عمر المراجع في تواقيع الدوال.",
      "explanation": [
        "Rust تحتاج معرفة أن المرجع لا يعيش أطول من القيمة التي يشير إليها. غالبًا يستطيع المترجم استنتاج lifetimes، لكن في بعض التواقيع التي تربط أكثر من مرجع تحتاج إلى توضيح العلاقة صراحة.",
        "Lifetime annotation مثل 'a لا تغير مدة حياة القيمة ولا تجعلها أطول؛ هي تصف علاقة بين المراجع. في دالة تعيد مرجعًا لأحد المدخلات، يمكن أن يوضح التوقيع أن المرجع الناتج مرتبط بعمر مدخل محدد.",
        "لا تضف lifetime annotation عشوائيًا لحل كل borrow checker error. افهم من يملك البيانات، وأي مرجع يجب أن يبقى صالحًا، وإذا كانت الدالة تستطيع إعادة قيمة مملوكة بدل مرجع فربما يكون ذلك أبسط."
      ],
      "codeLabel": "lifetimes.rs",
      "code": "fn longer<'a>(left: &'a str, right: &'a str) -> &'a str {\n    if left.len() >= right.len() { left } else { right }\n}\n\nfn main() {\n    let first = String::from(\"Rust\");\n    let second = String::from(\"Ownership and Lifetimes\");\n    println!(\"{}\", longer(&first, &second));\n}",
      "keyPoints": [
        "Lifetime annotation تصف علاقة أعمار المراجع.",
        "'a لا تمدد عمر القيمة وقت التشغيل.",
        "راجع الملكية قبل محاولة إضافة lifetimes."
      ],
      "exercise": "اكتب دالة تختار أطول نص من مرجعين، وحدد lifetime مشتركة للمرجع المعاد.",
      "quiz": {
        "question": "هل 'a تنشئ عمرًا جديدًا للقيمة؟",
        "options": [
          "لا، تصف علاقة صلاحية المراجع فقط",
          "نعم وتمنع تحرير الذاكرة",
          "نعم وتحول المرجع إلى String"
        ],
        "answer": 0,
        "explanation": "Lifetime annotation جزء من نظام الأنواع يوضح علاقات صلاحية المراجع ولا يغير عمر الكائن الفعلي."
      },
      "moduleId": "rust-m4",
      "stage": "متقدم",
      "commonMistakes": [
        "الاعتقاد أن lifetime تمدد عمر المتغير.",
        "إضافة annotations بلا فهم الملكية.",
        "إرجاع مرجع إلى قيمة محلية."
      ]
    },
    {
      "id": "rust-16",
      "title": "Traits وGeneric Bounds",
      "duration": "45–60 دقيقة",
      "objective": "تصميم سلوك مشترك عبر traits وتقييد الأنواع العامة بالعمليات التي تحتاجها.",
      "explanation": [
        "Trait تصف مجموعة سلوكيات يمكن لأنواع متعددة تنفيذها. يمكن استخدام trait bounds لتحديد ما يجب أن يوفره النوع العام حتى تقبل الدالة العمل عليه.",
        "impl Trait في مواضع معينة توفر صياغة مختصرة لحدود النوع، بينما where clause تساعد على توضيح شروط متعددة أو تواقيع طويلة. اختر الصيغة التي تجعل العقد أسهل قراءة.",
        "لا تنشئ trait لكل struct دون حاجة. افصل السلوك المشترك الحقيقي، واستفد من traits القياسية مثل Display وIterator عندما يكون ذلك مناسبًا، واكتب تطبيقات واختبارات للأنواع التي تحقق العقد."
      ],
      "codeLabel": "traits.rs",
      "code": "trait Summary {\n    fn summary(&self) -> String;\n}\n\nstruct Course { title: String }\nimpl Summary for Course {\n    fn summary(&self) -> String { format!(\"Course: {}\", self.title) }\n}\n\nfn print_summary<T: Summary>(item: &T) {\n    println!(\"{}\", item.summary());\n}",
      "keyPoints": [
        "Trait تصف سلوكًا مشتركًا.",
        "Trait bounds تحدد العمليات المطلوبة من النوع العام.",
        "استخدم traits القياسية عندما تطابق الحاجة."
      ],
      "exercise": "أنشئ trait باسم Summary ونفذها لنوعين مختلفين، ثم اكتب دالة عامة تستقبل أي نوع يطبقها.",
      "quiz": {
        "question": "ما الذي يضمنه T: Summary؟",
        "options": [
          "أن النوع T يطبق السلوك المحدد في trait",
          "أن T نوع رقمي فقط",
          "أن T مخزن في heap"
        ],
        "answer": 0,
        "explanation": "Trait bound يقيد T بأن ينفذ السلوك المعلن في Summary."
      },
      "moduleId": "rust-m6",
      "stage": "متقدم",
      "commonMistakes": [
        "إنشاء trait بلا سلوك مشترك حقيقي.",
        "إضافة bounds أكثر من حاجة الدالة.",
        "الخلط بين trait وstruct."
      ]
    }
  ],
  "bash": [
    {
      "id": "bash-15",
      "title": "getopts وParsing Command-Line Arguments",
      "duration": "40–55 دقيقة",
      "objective": "قراءة خيارات سطر الأوامر والتحقق من الوسائط المطلوبة برسائل استخدام واضحة.",
      "explanation": [
        "السكربتات التي تقبل خيارات تحتاج عقدًا واضحًا للمدخلات. getopts أداة Bash لقراءة خيارات قصيرة مثل -h و-o، وتعيد كل خيار وقيمته لتتمكن من ضبط سلوك السكربت.",
        "تحقق من وجود قيمة بعد كل خيار، وارفض الخيارات غير المعروفة، وقدم usage message يشرح المعاملات. لا تعتمد على ترتيب الوسائط عندما يسمح العقد بترتيبات متعددة.",
        "لخيارات GNU الطويلة توجد أدوات أخرى تختلف باختلاف النظام، وقد يكون parsing يدوي بسيط مناسبًا عند وضوح المطلوب. حدد نطاق portability المطلوب واختبر الخيارات الناقصة والمكررة وغير الصحيحة."
      ],
      "codeLabel": "options.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\noutput=\"report.txt\"\nverbose=0\nwhile getopts \":o:vh\" option; do\n  case \"$option\" in\n    o) output=$OPTARG ;;\n    v) verbose=1 ;;\n    h) printf 'Usage: %s [-v] [-o file]\\n' \"$0\"; exit 0 ;;\n    :) printf 'Option -%s needs a value\\n' \"$OPTARG\" >&2; exit 2 ;;\n    \\?) printf 'Unknown option: -%s\\n' \"$OPTARG\" >&2; exit 2 ;;\n  esac\ndone",
      "keyPoints": [
        "getopts يقرأ خيارات قصيرة ويقدم قيمها.",
        "اكتب usage واضحًا وتعامل مع الخيارات الناقصة والمجهولة.",
        "حدد مستوى portability المطلوب."
      ],
      "exercise": "أنشئ سكربتًا يقبل -o لمسار ملف و-v للوضع التفصيلي و-h للمساعدة.",
      "quiz": {
        "question": "ماذا يعني النقطتان بعد حرف الخيار في optstring مثل o:؟",
        "options": [
          "أن الخيار يحتاج قيمة",
          "أن الخيار اختياري دائمًا",
          "أن الخيار لا يقبل قيمة"
        ],
        "answer": 0,
        "explanation": "علامة النقطتين تعني أن الخيار التالي يجب أن يتبعه argument."
      },
      "moduleId": "bash-m6",
      "stage": "تطبيق",
      "commonMistakes": [
        "عدم التحقق من قيمة الخيار.",
        "تجاهل الخيارات المجهولة.",
        "كتابة usage لا يطابق السلوك الفعلي."
      ]
    },
    {
      "id": "bash-16",
      "title": "Here Documents وProcess Substitution",
      "duration": "40–55 دقيقة",
      "objective": "تمرير نصوص متعددة الأسطر ومخرجات أوامر إلى أدوات أخرى دون ملفات مؤقتة غير ضرورية.",
      "explanation": [
        "Here document باستخدام << يسمح بتمرير كتلة نصية إلى stdin لأمر ما. يمكن استخدام quoted delimiter لمنع expansion داخل النص عندما تريد محتوى حرفيًا.",
        "Process substitution بصيغ مثل <(command) تعرض مخرجات أمر كمسار يمكن لأمر آخر قراءته، وهي مفيدة للمقارنة بين ناتجين دون إنشاء ملف يدوي في حالات Bash المناسبة.",
        "هذه التركيبات ليست POSIX portable في كل البيئات، وبعض الأدوات تتعامل مع named pipes أو file descriptors بطريقة مختلفة. اختبرها في shell المستهدف، ولا تضع بيانات حساسة في سطر أو سجل قد يظهر للمستخدم."
      ],
      "codeLabel": "streams.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\ncat <<'MESSAGE'\nCODEVERSE report\nGenerated by a shell script.\nMESSAGE\n\ndiff -u <(printf 'HTML\\nCSS\\n') <(printf 'HTML\\nJavaScript\\n') || true",
      "keyPoints": [
        "Here document يمرر نصًا متعدد الأسطر عبر stdin.",
        "quoted delimiter يمنع expansion داخل النص.",
        "Process substitution مفيدة لكنها ليست متاحة في كل shells."
      ],
      "exercise": "استخدم here document لتوليد ملف إعداد تجريبي، ثم قارن نتيجتي أمرين باستخدام process substitution.",
      "quiz": {
        "question": "ما أثر وضع delimiter بين اقتباس في here document مثل <<'TEXT'؟",
        "options": [
          "منع توسعات المتغيرات والأوامر داخل المحتوى",
          "تشغيل المحتوى كأوامر فورًا",
          "حذف كل الأسطر الفارغة"
        ],
        "answer": 0,
        "explanation": "عندما يكون delimiter مقتبسًا، لا تنفذ shell توسعات المتغيرات أو command substitutions داخل النص."
      },
      "moduleId": "bash-m4",
      "stage": "تطبيق",
      "commonMistakes": [
        "نسيان الفرق بين delimiter المقتبس وغير المقتبس.",
        "افتراض دعم process substitution في كل shell.",
        "تضمين أسرار داخل نصوص قد تظهر في logs."
      ]
    }
  ]
}

export const phaseSevenLessons: Record<string, LanguageLesson[]> = Object.fromEntries(
  Object.entries(lessonDrafts).map(([courseId, lessons]) => [courseId, lessons.map(completeLesson)]),
)
