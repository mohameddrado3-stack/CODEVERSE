import type { LanguageLesson } from './language-curriculum'

export const phaseTwoLessons: Record<string, LanguageLesson[]> = {
  "html": [
    {
      "id": "html-06",
      "title": "النماذج المتقدمة والتحقق من المدخلات",
      "duration": "40–55 دقيقة",
      "objective": "بناء نموذج HTML واضح وقابل للوصول مع استخدام أنواع الحقول والقيود الأصلية والتحقق المناسب.",
      "explanation": [
        "النموذج يبدأ من form، لكن جودة تجربة الإدخال تعتمد على اختيار نوع input المناسب وربط كل حقل بعنصر label. استخدم email للبريد وtel للهاتف وnumber للأعداد عندما يتوافق ذلك مع معنى البيانات، وأضف autocomplete لمساعدة المتصفح على تعبئة البيانات المعروفة.",
        "خصائص required وmin وmax وminlength وmaxlength وpattern توفر تحققًا مبدئيًا داخل المتصفح. هذه القيود تحسن تجربة المستخدم لكنها لا تثبت صحة البيانات ولا تحل محل التحقق في الخادم؛ يمكن تجاوز تحقق المتصفح أو إرسال طلبات مباشرة.",
        "اجعل رسائل الخطأ مرتبطة بالحقل، واشرح المطلوب بوضوح، ولا تعتمد على اللون وحده. استخدم fieldset وlegend لمجموعات الخيارات، واختبر التنقل بلوحة المفاتيح وحالات الإدخال الصحيحة والخاطئة."
      ],
      "codeLabel": "contact-form.html",
      "code": "<form action=\"/contact\" method=\"post\">\n  <fieldset>\n    <legend>بيانات التواصل</legend>\n    <label for=\"email\">البريد الإلكتروني</label>\n    <input id=\"email\" name=\"email\" type=\"email\" required autocomplete=\"email\">\n\n    <label for=\"topic\">الموضوع</label>\n    <select id=\"topic\" name=\"topic\" required>\n      <option value=\"\">اختر موضوعًا</option>\n      <option value=\"support\">الدعم</option>\n      <option value=\"feedback\">اقتراح</option>\n    </select>\n  </fieldset>\n  <button type=\"submit\">إرسال</button>\n</form>",
      "keyPoints": [
        "كل حقل يحتاج تسمية واضحة ومرتبطة به.",
        "تحقق HTML يحسن الإدخال لكنه لا يغني عن تحقق الخادم.",
        "fieldsets وlegends تنظم مجموعات الحقول والخيارات."
      ],
      "exercise": "أنشئ نموذج تسجيل لدورة يحتوي الاسم والبريد ومستوى الخبرة، وأضف قيودًا مناسبة ورسائل مساعدة واضحة.",
      "quiz": {
        "question": "ما العبارة الصحيحة عن required وpattern في HTML؟",
        "options": [
          "تتحقق من المدخلات داخل المتصفح ولا تغني عن تحقق الخادم",
          "تمنع إرسال أي طلب غير صالح من أي عميل",
          "تشفّر قيمة الحقل تلقائيًا"
        ],
        "answer": 0,
        "explanation": "التحقق الأصلي يساعد المستخدم في المتصفح، لكن الخادم يجب أن يعيد التحقق من كل البيانات المستلمة."
      },
      "moduleId": "html-m4",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ نموذجًا من ثلاثة حقول مع labels وأنواع إدخال وقيود تناسب البيانات.",
          "acceptance": [
            "كل حقل مرتبط بتسمية عبر for وid.",
            "تظهر رسائل تحقق مفهومة عند ترك الحقول المطلوبة فارغة أو إدخال قيمة غير مناسبة.",
            "يمكن إكمال النموذج باستخدام لوحة المفاتيح فقط."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "راجع النموذج من منظور مستخدم على الهاتف وقارئ شاشة، ثم وثّق الحالات التي اختبرتها.",
          "acceptance": [
            "لا يعتمد فهم الخطأ على اللون وحده.",
            "تم اختبار حالة صحيحة وحالتين غير صحيحتين على الأقل.",
            "يوضح التقرير أن تحقق الخادم ما زال مطلوبًا."
          ]
        }
      ],
      "commonMistakes": [
        "اعتبار تحقق المتصفح بديلًا عن تحقق الخادم.",
        "نسيان ربط label بالحقل.",
        "استخدام placeholder بدل تسمية دائمة."
      ]
    },
    {
      "id": "html-07",
      "title": "مشروع موقع متعدد الصفحات",
      "duration": "45–60 دقيقة",
      "objective": "تخطيط موقع HTML صغير متعدد الصفحات مع تنقل متسق وبنية دلالية واختبار الروابط والنماذج.",
      "explanation": [
        "ابدأ بتحديد الصفحات التي يحتاجها الموقع، ثم ارسم خريطة تنقل بسيطة توضح كيف يصل المستخدم من الصفحة الرئيسية إلى صفحات التفاصيل والتواصل. لا تنشئ صفحات كثيرة بلا حاجة؛ اجعل لكل صفحة غرضًا واضحًا.",
        "استخدم header وnav وmain وfooter لتقسيم الصفحة بحسب المعنى، واجعل عنوان h1 يصف محتوى الصفحة. ضع روابط داخلية بمسارات نسبية صحيحة، وتأكد أن كل صفحة تحتوي على وسيلة واضحة للعودة أو الانتقال.",
        "قبل اعتبار المشروع مكتملًا، راجع الروابط والصور والنماذج والعناوين واللغة واتجاه النص. اختبر الملفات مباشرة من المشروع، ولا تكتب مسارًا يعمل على جهازك فقط إذا كان الموقع سيُنشر في مسار مختلف."
      ],
      "codeLabel": "site-map.html",
      "code": "<header>\n  <a href=\"index.html\">دليل المتعلم</a>\n  <nav aria-label=\"التنقل الرئيسي\">\n    <a href=\"courses.html\">الدورات</a>\n    <a href=\"about.html\">عن الموقع</a>\n    <a href=\"contact.html\">تواصل</a>\n  </nav>\n</header>\n<main>\n  <h1>الدورات المتاحة</h1>\n  <section aria-labelledby=\"web-title\">\n    <h2 id=\"web-title\">تطوير الويب</h2>\n    <p>ابدأ ببناء صفحات منظمة وقابلة للوصول.</p>\n    <a href=\"course-html.html\">تفاصيل دورة HTML</a>\n  </section>\n</main>",
      "keyPoints": [
        "خريطة الموقع تحدد الغرض والعلاقات بين الصفحات.",
        "المسارات النسبية تجعل ملفات الموقع قابلة للنقل معًا.",
        "المراجعة النهائية تشمل الروابط والعناوين والإتاحة."
      ],
      "exercise": "أنشئ موقعًا من ثلاث صفحات: رئيسية، تفاصيل دورة، وتواصل. أضف قائمة تنقل مشتركة وعناوينًا دلالية.",
      "quiz": {
        "question": "ما أفضل خطوة قبل إنشاء صفحات موقع متعدد الصفحات؟",
        "options": [
          "رسم خريطة بسيطة للصفحات والتنقل",
          "كتابة كل المحتوى في ملف واحد دائمًا",
          "اختيار ألوان CSS قبل تحديد الصفحات"
        ],
        "answer": 0,
        "explanation": "تحديد بنية الصفحات ومسارات التنقل أولًا يقلل الروابط المكسورة والتكرار غير الضروري."
      },
      "moduleId": "html-m6",
      "stage": "مشروع",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ الصفحة الرئيسية وصفحة تفاصيل واربطهما بمسارات نسبية.",
          "acceptance": [
            "كل رابط يصل إلى الملف الصحيح.",
            "لكل صفحة عنوان رئيسي h1 واحد واضح.",
            "تستخدم العناصر الدلالية وفق معنى المحتوى."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف صفحة تواصل ونفّذ مراجعة نهائية للموقع.",
          "acceptance": [
            "التنقل متسق في الصفحات الثلاث.",
            "النماذج لها labels وتعليمات مناسبة.",
            "لا توجد صور أو روابط مفقودة في مراجعة المشروع."
          ]
        }
      ],
      "commonMistakes": [
        "كتابة مسارات مطلقة مرتبطة بمجلد الجهاز.",
        "تكرار بنية تنقل مختلفة دون سبب.",
        "استخدام العناوين لأغراض شكلية فقط."
      ]
    }
  ],
  "css": [
    {
      "id": "css-06",
      "title": "Custom Properties وبناء نظام تصميم",
      "duration": "40–55 دقيقة",
      "objective": "إنشاء متغيرات CSS قابلة لإعادة الاستخدام لبناء ألوان ومسافات وأنماط متسقة ودعم السمات.",
      "explanation": [
        "تسمح Custom Properties بتخزين قيم قابلة لإعادة الاستخدام داخل CSS. ابدأ بمتغيرات للألوان الأساسية والمسافات وأنصاف الأقطار، وضع المتغيرات العامة في :root حتى تكون متاحة في معظم أجزاء المستند.",
        "يمكن تغيير قيمة المتغير داخل selector أو class لتكوين سمة داكنة أو فاتحة دون تكرار كل القواعد. استخدم fallback داخل var عندما تحتاج قيمة بديلة، وانتبه إلى أن المتغيرات تتبع قواعد الوراثة والنطاق.",
        "النظام الجيد لا يعني إنشاء عشرات المتغيرات من البداية. اختر مجموعة صغيرة تمثل قرارات تصميم حقيقية، ثم اختبر التباين وحالات hover وfocus وdisabled. لا تجعل لونًا واحدًا الوسيلة الوحيدة لتمييز حالة عنصر."
      ],
      "codeLabel": "theme.css",
      "code": ":root {\n  --color-bg: #f5f7fb;\n  --color-text: #172033;\n  --color-accent: #087f8c;\n  --space-card: 1.25rem;\n  --radius-card: 1rem;\n}\n\n[data-theme=\"dark\"] {\n  --color-bg: #111827;\n  --color-text: #f3f4f6;\n  --color-accent: #67e8f9;\n}\n\n.card {\n  color: var(--color-text);\n  background: var(--color-bg);\n  padding: var(--space-card);\n  border-radius: var(--radius-card);\n}",
      "keyPoints": [
        "متغيرات :root توفر قيمًا عامة قابلة لإعادة الاستخدام.",
        "النطاق والوراثة يحددان أي قيمة تصل إلى العنصر.",
        "اختبر تباين النص وحالات التركيز في كل سمة."
      ],
      "exercise": "حوّل لوحة ألوان صفحة موجودة إلى متغيرات، ثم أضف سمة ثانية باستخدام data-theme.",
      "quiz": {
        "question": "ما فائدة كتابة var(--color-accent, teal)؟",
        "options": [
          "استخدام teal كقيمة بديلة إذا لم تكن الخاصية معرفة",
          "تحويل اللون إلى صيغة RGB",
          "جعل المتغير عامًا في كل المواقع"
        ],
        "answer": 0,
        "explanation": "المعامل الثاني في var هو fallback يستخدم عندما لا تتوفر قيمة المتغير."
      },
      "moduleId": "css-m2",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "عرّف متغيرات للألوان والمسافات ونصف قطر البطاقة واستخدمها في ثلاثة مكونات.",
          "acceptance": [
            "لا تتكرر القيم الأساسية بلا داعٍ.",
            "تتغير المكونات عند تغيير المتغيرات من مكان واحد.",
            "يوجد fallback منطقي لقيمة متغير واحدة على الأقل."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف سمة داكنة قابلة للتبديل واختبر التباين والتركيز.",
          "acceptance": [
            "السمة تغيّر الخلفية والنص واللون البارز بصورة متسقة.",
            "النص مقروء في السمات المختلفة.",
            "حالة focus مرئية ولا تعتمد على اللون وحده."
          ]
        }
      ],
      "commonMistakes": [
        "إنشاء متغير لكل قيمة عشوائية بلا نظام.",
        "نسيان أن المتغيرات تتبع الوراثة والنطاق.",
        "اختيار ألوان لا تحقق تباينًا كافيًا."
      ]
    },
    {
      "id": "css-07",
      "title": "Container Queries وتخطيط المكونات",
      "duration": "40–55 دقيقة",
      "objective": "جعل المكون يستجيب لحجم الحاوية التي يوجد فيها بدل الاعتماد دائمًا على عرض الشاشة.",
      "explanation": [
        "Media Queries تستجيب عادة إلى خصائص viewport مثل عرض الشاشة، لكن المكون قد يظهر داخل عمود ضيق في شاشة كبيرة. Container Queries تسمح بتغيير تصميم المكون بحسب مساحة الحاوية المتاحة له.",
        "يجب تعريف حاوية باستخدام container-type أو الاختصار container، ثم كتابة @container لتطبيق القواعد عندما تتحقق عتبة معينة. اختر عتبات مرتبطة بمقدار المحتوى والمساحة المطلوبة، لا بأسماء أجهزة محددة.",
        "هذه التقنية مفيدة للمكونات القابلة لإعادة الاستخدام مثل بطاقة المنتج أو لوحة الإحصاءات. اختبر المكون داخل حاويات عريضة وضيقة وعلى صفحات مختلفة، وتأكد أن المحتوى لا يفيض عند زيادة طول النص."
      ],
      "codeLabel": "container.css",
      "code": ".card-region {\n  container-type: inline-size;\n}\n\n.course-card {\n  display: grid;\n  gap: .75rem;\n}\n\n@container (min-width: 34rem) {\n  .course-card {\n    grid-template-columns: 9rem 1fr;\n    align-items: center;\n  }\n}",
      "keyPoints": [
        "Container Queries تستجيب لحجم الحاوية لا viewport فقط.",
        "يجب تعريف الحاوية قبل تطبيق @container عليها.",
        "اختبر المكون في سياقات تضمين مختلفة ونصوص طويلة."
      ],
      "exercise": "أنشئ بطاقة دورة تتحول من تخطيط عمودي إلى صفّي عندما تتسع الحاوية، حتى لو ظلت الشاشة نفسها.",
      "quiz": {
        "question": "ما الفرق الأساسي بين @media و@container؟",
        "options": [
          "الأولى تستجيب غالبًا للـ viewport والثانية لحجم حاوية محددة",
          "@container لا يعمل إلا على الصور",
          "@media مخصص للألوان فقط"
        ],
        "answer": 0,
        "explanation": "استعلامات الحاوية تسمح للمكونات بالتكيف مع المساحة الممنوحة لها داخل تخطيط الصفحة."
      },
      "moduleId": "css-m6",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "ضع بطاقة داخل حاويتين بأحجام مختلفة واستخدم @container لتغيير التخطيط.",
          "acceptance": [
            "الحاوية معرفة بنوع مناسب.",
            "البطاقة تتغير بحسب مساحة الحاوية فعلًا.",
            "لا يحدث قص أفقي في الحالة الضيقة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أعد استخدام البطاقة في صفحة ذات عمود جانبي وصفحة كاملة العرض.",
          "acceptance": [
            "المكون يعمل في السياقين دون CSS مكرر غير ضروري.",
            "تم اختبار نص طويل وصورة ذات أبعاد مختلفة.",
            "التخطيط يحافظ على ترتيب قراءة مفهوم."
          ]
        }
      ],
      "commonMistakes": [
        "نسيان تعريف الحاوية.",
        "استخدام عتبات عشوائية لا ترتبط بالمحتوى.",
        "افتراض أن Container Queries بديل لكل Media Queries."
      ]
    }
  ],
  "javascript": [
    {
      "id": "js-09",
      "title": "Fetch وإدارة الطلبات غير المتزامنة",
      "duration": "45–60 دقيقة",
      "objective": "جلب بيانات HTTP ومعالجة حالات التحميل والنجاح والفشل وإلغاء الطلبات غير المطلوبة.",
      "explanation": [
        "الدالة fetch تنشئ طلب HTTP وتعيد Promise. نجاح Promise لا يعني أن استجابة HTTP ناجحة؛ افحص response.ok أو status قبل محاولة قراءة البيانات، لأن استجابات مثل 404 قد تصل كاستجابة مكتملة.",
        "قراءة JSON عملية غير متزامنة أيضًا، وقد تفشل إذا كان جسم الاستجابة ليس JSON صالحًا. افصل حالة الشبكة عن حالة الاستجابة غير الناجحة وعن خطأ تحليل المحتوى، واعرض رسالة مناسبة بدل افتراض أن كل طلب سينجح.",
        "يمكن استخدام AbortController لإلغاء طلب عند مغادرة الصفحة أو بدء بحث أحدث. هذا يقلل عملًا غير ضروري، لكن لا تتعامل مع الإلغاء كخطأ عام للمستخدم؛ ميّز AbortError عن بقية الأخطاء."
      ],
      "codeLabel": "api-client.js",
      "code": "async function loadCourses(signal) {\n  const response = await fetch(\"/api/courses\", { signal });\n  if (!response.ok) {\n    throw new Error(\"Request failed: \" + response.status);\n  }\n  return response.json();\n}\n\nconst controller = new AbortController();\nloadCourses(controller.signal)\n  .then(data => console.log(data))\n  .catch(error => {\n    if (error.name !== \"AbortError\") console.error(error);\n  });",
      "keyPoints": [
        "افحص response.ok؛ fetch لا يرفض Promise تلقائيًا لكل status غير ناجح.",
        "قراءة response.json عملية غير متزامنة وقد تفشل.",
        "AbortController يسمح بإلغاء طلب لم تعد تحتاجه."
      ],
      "exercise": "اكتب دالة تجلب قائمة مهام، وتتعامل مع HTTP error وخطأ الشبكة وخطأ تحليل JSON والإلغاء.",
      "quiz": {
        "question": "ماذا يحدث عادة عندما يعيد الخادم 404 إلى fetch؟",
        "options": [
          "تحصل على Response ويجب فحص response.ok",
          "يرفض fetch Promise دائمًا",
          "يعيد fetch مصفوفة فارغة تلقائيًا"
        ],
        "answer": 0,
        "explanation": "fetch يرفض غالبًا عند أخطاء الشبكة، لكنه لا يرفض تلقائيًا لمجرد أن HTTP status مثل 404 أو 500."
      },
      "moduleId": "js-m6",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "ابنِ دالة fetch تقرأ JSON وتفحص status قبل إرجاع البيانات.",
          "acceptance": [
            "تتعامل مع response.ok بصورة صريحة.",
            "تعرض الأخطاء برسالة مناسبة للمطور والمستخدم.",
            "لا تعتبر كل استجابة HTTP استجابة ناجحة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف إلغاء طلب البحث السابق عندما يبدأ المستخدم كتابة استعلام جديد.",
          "acceptance": [
            "يُلغي الطلب السابق عند الحاجة.",
            "لا يعرض الإلغاء كرسالة فشل للمستخدم.",
            "تم اختبار نجاح الطلب وحالة HTTP غير الناجحة."
          ]
        }
      ],
      "commonMistakes": [
        "نسيان await عند تحليل JSON.",
        "افتراض أن 404 يرفض fetch تلقائيًا.",
        "إظهار تفاصيل تقنية داخلية للمستخدم."
      ]
    },
    {
      "id": "js-10",
      "title": "Storage وإدارة حالة المتصفح",
      "duration": "40–55 دقيقة",
      "objective": "اختيار آلية تخزين مناسبة في المتصفح وفهم حدود localStorage وsessionStorage وبيانات IndexedDB.",
      "explanation": [
        "localStorage يخزن نصوصًا مرتبطة بأصل الموقع وتبقى عادة بعد إغلاق المتصفح، بينما sessionStorage مرتبطة بجلسة التبويب. كلاهما متزامن ويخزن أزواج مفاتيح وقيم نصية، ولذلك لا يناسبان كميات ضخمة أو عمليات متكررة ثقيلة.",
        "عند تخزين كائنات، حوّلها إلى JSON باستخدام JSON.stringify ثم أعد قراءتها باستخدام JSON.parse مع معالجة احتمال تلف القيمة أو تغيّر شكل البيانات. لا تحفظ كلمات مرور أو رموز جلسات حساسة في تخزين يمكن لشيفرة الصفحة الوصول إليه.",
        "IndexedDB قاعدة بيانات داخل المتصفح تدعم بيانات أكبر وعمليات غير متزامنة وفهارس. اخترها عندما تحتاج إلى بيانات منظمة أو كمية أكبر، وصمم سياسة واضحة للإصدارات والترحيل والحذف والنسخ الاحتياطي."
      ],
      "codeLabel": "preferences.js",
      "code": "const KEY = \"codeverse.preferences.v1\";\n\nfunction savePreferences(value) {\n  localStorage.setItem(KEY, JSON.stringify(value));\n}\n\nfunction readPreferences() {\n  try {\n    const raw = localStorage.getItem(KEY);\n    return raw ? JSON.parse(raw) : { theme: \"light\" };\n  } catch {\n    return { theme: \"light\" };\n  }\n}\n\nsavePreferences({ theme: \"dark\", fontScale: 1 });",
      "keyPoints": [
        "localStorage وsessionStorage يخزنان نصوصًا وبشكل متزامن.",
        "JSON.parse يحتاج معالجة القيمة غير الصالحة أو القديمة.",
        "لا تخزن أسرار المصادقة في تخزين متاح لشيفرة الصفحة."
      ],
      "exercise": "نفّذ حفظ إعداد السمة وحجم الخط مع قيمة افتراضية، ثم أضف معالجة لبيانات JSON التالفة.",
      "quiz": {
        "question": "أي عبارة صحيحة عن localStorage؟",
        "options": [
          "يخزن قيمًا نصية متزامنة مرتبطة بأصل الموقع",
          "هو قاعدة بيانات علائقية",
          "يشفّر كل قيمة تلقائيًا"
        ],
        "answer": 0,
        "explanation": "localStorage واجهة تخزين بسيطة للنصوص؛ لا تقدم تشفيرًا تلقائيًا ولا نموذج استعلام علائقيًا."
      },
      "moduleId": "js-m8",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "احفظ إعدادات واجهة صغيرة واسترجعها عند بدء التطبيق.",
          "acceptance": [
            "تستخدم JSON.stringify وJSON.parse بشكل صحيح.",
            "توجد قيمة افتراضية عند غياب البيانات.",
            "تُعالج البيانات التالفة دون انهيار الواجهة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "اكتب قرارًا تقنيًا يحدد متى تختار localStorage أو IndexedDB.",
          "acceptance": [
            "المقارنة تشمل الحجم والتزامن وطبيعة البيانات.",
            "توضح مخاطر تخزين الأسرار في المتصفح.",
            "تصف طريقة التعامل مع إصدار جديد لشكل البيانات."
          ]
        }
      ],
      "commonMistakes": [
        "تخزين كائن مباشرة دون تحويله إلى JSON.",
        "عدم التعامل مع بيانات قديمة أو تالفة.",
        "اعتبار التخزين المحلي مكانًا آمنًا للأسرار."
      ]
    }
  ],
  "typescript": [
    {
      "id": "ts-07",
      "title": "Discriminated Unions وتصميم حالات التطبيق",
      "duration": "40–55 دقيقة",
      "objective": "نمذجة حالات التطبيق والنتائج المتباينة باستخدام اتحاد مميز مع فحص شامل للفروع.",
      "explanation": [
        "عندما تكون القيمة واحدة من عدة حالات، يمكن تمثيل كل حالة بكائن مستقل له حقل literal مشترك مثل status أو kind. هذا الحقل هو discriminant ويتيح لـ TypeScript تضييق النوع تلقائيًا داخل if أو switch.",
        "هذا النمط مناسب لطلبات الشبكة مثل idle وloading وsuccess وerror. اجعل بيانات كل حالة متوافقة مع معناها؛ لا تضع data وerror اختياريين في كائن واحد ثم تترك البرنامج يتخمن أيهما موجود.",
        "يمكن استخدام never في الفرع الافتراضي لضمان أن كل الحالات معالجة. عندما تضيف حالة جديدة إلى union، سيشير المترجم إلى الأماكن التي تحتاج إلى تحديث، ما يقلل الحالات المنسية."
      ],
      "codeLabel": "request-state.ts",
      "code": "type RequestState<T> =\n  | { status: \"idle\" }\n  | { status: \"loading\" }\n  | { status: \"success\"; data: T }\n  | { status: \"error\"; message: string };\n\nfunction describe(state: RequestState<string[]>): string {\n  switch (state.status) {\n    case \"idle\": return \"لم يبدأ الطلب\";\n    case \"loading\": return \"جارٍ التحميل\";\n    case \"success\": return \"عدد النتائج: \" + state.data.length;\n    case \"error\": return state.message;\n    default: {\n      const exhaustive: never = state;\n      return exhaustive;\n    }\n  }\n}",
      "keyPoints": [
        "الحقل المميز يحدد شكل البيانات المتاح في كل حالة.",
        "لا تجمع حقولًا متعارضة اختيارية إذا كان يمكن فصل الحالات.",
        "never يساعد على اكتشاف الفروع غير المعالجة."
      ],
      "exercise": "صمم نوعًا لحالة حفظ مستند يشمل idle وsaving وsaved وfailed، واكتب دالة تعرض وصفًا لكل حالة.",
      "quiz": {
        "question": "ما الغرض من إسناد القيمة إلى متغير من النوع never في default؟",
        "options": [
          "التأكد من أن كل حالات union عولجت",
          "تحويل القيمة إلى أي نوع",
          "تجاهل الحالات الجديدة"
        ],
        "answer": 0,
        "explanation": "إذا أضيفت حالة جديدة ولم تُعالج، لن تكون قيمة state في default من النوع never، فيظهر خطأ نوعي."
      },
      "moduleId": "ts-m4",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ RequestState عامًّا واستخدمه في واجهة نتائج.",
          "acceptance": [
            "كل حالة لها حقولها المناسبة فقط.",
            "يحدث تضييق النوع دون assertions غير مبررة.",
            "كل فروع switch تعالج الحالات المعروفة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف حالة جديدة ثم تحقق من اكتشاف المواقع التي لم تُحدّث.",
          "acceptance": [
            "يظهر خطأ نوعي قبل معالجة الحالة الجديدة.",
            "بعد إضافة الفرع يعود الفحص للنجاح.",
            "تشرح ملاحظة قصيرة كيف ساعد never في المراجعة."
          ]
        }
      ],
      "commonMistakes": [
        "جعل كل الحقول اختيارية داخل نوع واحد.",
        "استخدام as لتجاوز فحص الحالة.",
        "نسيان تحديث الفروع عند إضافة حالة جديدة."
      ]
    },
    {
      "id": "ts-08",
      "title": "Utility Types وتحويل شكل الأنواع",
      "duration": "40–55 دقيقة",
      "objective": "استخدام Utility Types المدمجة لاشتقاق أنواع صيانةً للعقود وتقليل التكرار.",
      "explanation": [
        "توفر TypeScript أنواعًا مساعدة مثل Partial وRequired وPick وOmit وReadonly وRecord. هذه الأنواع تحول شكل نوع موجود بدل إعادة كتابة نسخة أخرى قد تنحرف عنه مع الوقت.",
        "Partial<T> يجعل خصائص النوع اختيارية، وهو مفيد لمدخلات التحديث الجزئي لكنه لا يعني أن كل قيمة آمنة؛ يجب دمجها مع كائن موجود والتحقق من قواعد المجال. Pick يختار مجموعة خصائص، بينما Omit يستبعد مجموعة منها.",
        "Record<K, V> ينشئ كائنًا بمفاتيح من نوع K وقيم من نوع V. استخدم هذه الأدوات عندما توضح القصد، ولا تحولها إلى تعقيد نوعي لا يستطيع الفريق قراءته. تذكر أن أنواع TypeScript لا تتحقق من البيانات وقت التشغيل."
      ],
      "codeLabel": "user-types.ts",
      "code": "type User = {\n  id: string;\n  name: string;\n  email: string;\n  active: boolean;\n};\n\ntype UserPreview = Pick<User, \"id\" | \"name\">;\ntype UserUpdate = Partial<Omit<User, \"id\">>;\ntype UserDirectory = Record<string, UserPreview>;\n\nconst preview: UserPreview = { id: \"u1\", name: \"Mona\" };",
      "keyPoints": [
        "Pick يختار خصائص، وOmit يستبعدها.",
        "Partial مفيد للتحديث الجزئي لكنه لا ينفذ تحققًا وقت التشغيل.",
        "Record يحدد شكل كائن مفاتيحه من نوع وقيمه من نوع آخر."
      ],
      "exercise": "صمم أنواعًا لعرض مستخدم في قائمة وتحديث بياناته، مع منع تعديل المعرف من نوع التحديث.",
      "quiz": {
        "question": "أي Utility Type تختار خصائص محددة من نوع موجود؟",
        "options": [
          "Pick",
          "Omit",
          "Required"
        ],
        "answer": 0,
        "explanation": "Pick<T, K> ينشئ نوعًا يحتوي فقط على الخصائص المحددة في K."
      },
      "moduleId": "ts-m6",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "اشتق نوع بطاقة عرض ونوع تحديث من نوع User واحد.",
          "acceptance": [
            "لا يعاد تعريف الخصائص نفسها يدويًا.",
            "المعرف غير موجود في نوع التحديث.",
            "تنجح أمثلة صحيحة ويرفض المترجم أمثلة غير متوافقة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "ابنِ Record لفهرس عناصر حسب معرفها، ووثّق حدود التحقق الساكن.",
          "acceptance": [
            "المفاتيح والقيم لها أنواع واضحة.",
            "لا تستخدم any لتجاوز المترجم.",
            "توضح أن بيانات JSON تحتاج تحققًا وقت التشغيل."
          ]
        }
      ],
      "commonMistakes": [
        "اعتبار Partial تحققًا من صحة البيانات.",
        "تكرار الأنواع بدل اشتقاقها عند الحاجة.",
        "الخلط بين الفحص الساكن والتحقق وقت التشغيل."
      ]
    }
  ],
  "python": [
    {
      "id": "py-07",
      "title": "Iterators وGenerators وإدارة الذاكرة",
      "duration": "45–60 دقيقة",
      "objective": "فهم بروتوكول التكرار واستخدام generators لمعالجة تدفقات بيانات دون تحميلها كلها مرة واحدة.",
      "explanation": [
        "الكائن القابل للتكرار iterable يمكن الحصول منه على iterator باستخدام iter. يحتفظ iterator بحالة المرور ويعيد العنصر التالي عبر next، وينتهي بإثارة StopIteration. حلقات for تتولى هذا البروتوكول تلقائيًا.",
        "Generator function تستخدم yield بدل بناء قائمة كاملة وإرجاعها. عند كل طلب للعنصر تتوقف الدالة مؤقتًا وتحفظ موضع التنفيذ، ثم تكمل عند طلب العنصر التالي. هذا مناسب للملفات الكبيرة أو البيانات المتدفقة.",
        "الـ generator لا يجعل كل برنامج أسرع تلقائيًا؛ هو يقلل الحاجة للاحتفاظ بكل النتائج في الذاكرة، وقد يكون غير مناسب عندما تحتاج إعادة المرور على النتائج عدة مرات. قارن بين بناء القائمة والتوليد الكسول وفق حاجة البرنامج."
      ],
      "codeLabel": "generators.py",
      "code": "def read_scores(lines):\n    for line in lines:\n        value = line.strip()\n        if value:\n            yield int(value)\n\nwith open(\"scores.txt\", encoding=\"utf-8\") as file:\n    total = 0\n    count = 0\n    for score in read_scores(file):\n        total += score\n        count += 1\n\naverage = total / count if count else 0\nprint(\"Average:\", average)",
      "keyPoints": [
        "iter وnext يشكلان أساس بروتوكول التكرار.",
        "yield ينتج قيمة ويحفظ حالة generator لاستكمالها لاحقًا.",
        "التوليد الكسول مفيد للبيانات الكبيرة لكنه ليس بديلًا لكل قائمة."
      ],
      "exercise": "اكتب generator يقرأ أرقامًا من iterable نصي ويتجاهل الأسطر الفارغة ثم احسب المتوسط دون إنشاء قائمة وسيطة.",
      "quiz": {
        "question": "ما الميزة الأساسية لاستخدام generator مع بيانات كبيرة؟",
        "options": [
          "إنتاج العناصر عند الطلب وتقليل تخزين النتائج كلها في الذاكرة",
          "تحويل كل البيانات إلى قاعدة بيانات",
          "تشغيل الكود على عدة معالجات تلقائيًا"
        ],
        "answer": 0,
        "explanation": "generator ينتج القيمة عند الحاجة بدل إنشاء مجموعة النتائج كاملة مسبقًا."
      },
      "moduleId": "py-m7",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "حوّل دالة تعيد قائمة نتائج إلى generator باستخدام yield.",
          "acceptance": [
            "تنتج الدالة العناصر بالترتيب المتوقع.",
            "تتعامل مع مدخل فارغ دون خطأ غير مقصود.",
            "لا تنشئ قائمة وسيطة لكل البيانات."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "عالج ملفًا نصيًا كبيرًا سطرًا بسطر واحسب إحصاءً بسيطًا.",
          "acceptance": [
            "يستخدم with لإغلاق الملف بصورة آمنة.",
            "يتم التعامل مع الأسطر الفارغة أو غير الصالحة وفق سياسة واضحة.",
            "تشرح متى يكون generator أفضل من list."
          ]
        }
      ],
      "commonMistakes": [
        "الاعتقاد أن generator يمكن إعادة المرور عليه بلا إعادة إنشائه.",
        "تخزين كل القيم في قائمة ثم تسميتها generator.",
        "تجاهل أخطاء تحويل البيانات."
      ]
    },
    {
      "id": "py-08",
      "title": "Decorators وContext Managers",
      "duration": "45–60 دقيقة",
      "objective": "فهم decorators لتغليف سلوك الدوال وcontext managers لإدارة الموارد بصورة آمنة.",
      "explanation": [
        "الدوال في Python كائنات يمكن تمريرها وإرجاعها. Decorator يستقبل دالة ويعيد دالة أخرى غالبًا تضيف سلوكًا مثل القياس أو التسجيل أو التحقق دون تغيير جسم الدالة الأصلية.",
        "استخدم functools.wraps داخل decorator للحفاظ على metadata مثل اسم الدالة وdocstring. اجعل decorator واضحًا ومحدود المسؤولية، ولا تخفِ أخطاء الدالة الأصلية أو تغير سلوكها دون توثيق.",
        "Context manager يحدد ما يجب فعله عند الدخول إلى نطاق وعند الخروج منه حتى لو حدث استثناء. عبارة with شائعة لإدارة الملفات والأقفال والموارد. يمكن بناء مدير سياق باستخدام class أو contextlib.contextmanager."
      ],
      "codeLabel": "tools.py",
      "code": "from functools import wraps\nfrom time import perf_counter\n\n\ndef measure_time(function):\n    @wraps(function)\n    def wrapper(*args, **kwargs):\n        started = perf_counter()\n        try:\n            return function(*args, **kwargs)\n        finally:\n            elapsed = perf_counter() - started\n            print(\"Elapsed:\", round(elapsed, 4))\n    return wrapper\n\n\n@measure_time\ndef calculate_total(values):\n    return sum(values)\n\nprint(calculate_total([2, 4, 6]))",
      "keyPoints": [
        "Decorator يضيف سلوكًا حول استدعاء دالة.",
        "functools.wraps يحافظ على بيانات الدالة الأصلية.",
        "with يضمن تنفيذ منطق التنظيف عند الخروج من النطاق."
      ],
      "exercise": "أنشئ decorator يسجل اسم الدالة وزمن التنفيذ، ثم استخدم with لفتح ملف وقراءته بأمان.",
      "quiz": {
        "question": "لماذا نستخدم functools.wraps داخل decorator؟",
        "options": [
          "للحفاظ على metadata الخاصة بالدالة المغلفة",
          "لتحويل الدالة إلى class",
          "لمنع الدالة من استقبال معاملات"
        ],
        "answer": 0,
        "explanation": "wraps تنسخ معلومات مهمة من الدالة الأصلية إلى wrapper، ما يجعل التوثيق وأدوات الفحص أوضح."
      },
      "moduleId": "py-m8",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "نفّذ decorator يطبع اسم الدالة وزمن تنفيذها دون تغيير القيمة المعادة.",
          "acceptance": [
            "يحافظ على args وkwargs.",
            "يستخدم wraps.",
            "تظل القيمة المعادة كما هي حتى عند وجود نتيجة غير نصية."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "اكتب مدير سياق بسيطًا لقياس مدة كتلة with أو استخدم contextmanager.",
          "acceptance": [
            "يعمل منطق الدخول والخروج بصورة متوقعة.",
            "ينفذ التنظيف حتى عند حدوث استثناء.",
            "تتضمن التجربة حالة نجاح وحالة استثناء."
          ]
        }
      ],
      "commonMistakes": [
        "نسيان تمرير args وkwargs إلى الدالة الأصلية.",
        "نسيان wraps وفقدان بيانات الدالة.",
        "تنفيذ تنظيف الموارد بعد with بدل ضمانه داخل مدير السياق."
      ]
    }
  ],
  "java": [
    {
      "id": "java-07",
      "title": "Streams وعمليات Collections",
      "duration": "45–60 دقيقة",
      "objective": "استخدام Stream API لمعالجة المجموعات بتعبيرات واضحة وفهم الفرق بين العمليات الوسيطة والنهائية.",
      "explanation": [
        "Stream يمثل مسارًا لمعالجة عناصر مصدر مثل List. operations الوسيطة مثل filter وmap وsorted تعيد Stream جديدًا وتكون غالبًا lazy، بينما العمليات النهائية مثل collect وcount وforEach تبدأ تنفيذ خط المعالجة.",
        "استخدم filter لاختيار العناصر وmap لتحويلها، ثم collect لتجميع النتيجة. لا تخلط بين Stream وCollection؛ الـ Stream ليس مخزنًا للبيانات وعادة لا يعاد استخدامه بعد عملية نهائية.",
        "اجعل عمليات stream خالية من الآثار الجانبية قدر الإمكان. لا تعدل نفس القائمة من داخل forEach أثناء المرور عليها، ولا تلجأ إلى parallel streams إلا بعد فهم طبيعة العمل وقياس الأداء."
      ],
      "codeLabel": "CourseStats.java",
      "code": "import java.util.List;\nimport java.util.stream.Collectors;\n\npublic class CourseStats {\n    public static void main(String[] args) {\n        List<Integer> scores = List.of(72, 91, 58, 84);\n        List<Integer> highScores = scores.stream()\n            .filter(score -> score >= 80)\n            .sorted()\n            .collect(Collectors.toList());\n        System.out.println(highScores);\n    }\n}",
      "keyPoints": [
        "العمليات الوسيطة مثل filter وmap لا تنفذ عادة حتى عملية نهائية.",
        "Stream ليس Collection ولا يعاد استخدامه بعد العملية النهائية.",
        "قلل الآثار الجانبية داخل خط المعالجة."
      ],
      "exercise": "استخدم Stream لاستخراج أسماء الطلاب النشطين وترتيبهم ثم جمعهم في قائمة جديدة.",
      "quiz": {
        "question": "أي عملية عادة تبدأ تنفيذ خط Stream؟",
        "options": [
          "collect",
          "filter",
          "map"
        ],
        "answer": 0,
        "explanation": "filter وmap عمليتان وسيطتان lazy، بينما collect عملية نهائية تنفذ خط المعالجة."
      },
      "moduleId": "java-m7",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "حوّل قائمة درجات باستخدام filter وmap وcollect.",
          "acceptance": [
            "يتم اختيار العناصر وفق شرط صحيح.",
            "يتم التحويل دون تعديل المصدر.",
            "توجد نتيجة متوقعة قابلة للتحقق."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "قارن حلقة تقليدية بخط Stream لنفس المهمة.",
          "acceptance": [
            "النسختان تنتجان النتيجة نفسها.",
            "لا توجد آثار جانبية غير ضرورية.",
            "توضح متى تكون الحلقة التقليدية أسهل قراءة."
          ]
        }
      ],
      "commonMistakes": [
        "محاولة إعادة استخدام Stream بعد terminal operation.",
        "تعديل المجموعة المصدر أثناء المعالجة.",
        "اختيار parallel دون قياس أو حاجة."
      ]
    },
    {
      "id": "java-08",
      "title": "Executors وتنظيم المهام المتزامنة",
      "duration": "45–60 دقيقة",
      "objective": "تشغيل مهام مستقلة باستخدام ExecutorService وإدارة إغلاق مجموعة الخيوط والتعامل مع النتائج والأخطاء.",
      "explanation": [
        "إنشاء Thread يدويًا لكل مهمة قد يجعل إدارة الموارد صعبة. ExecutorService يفصل إرسال المهمة عن تفاصيل الخيوط، ويمكنه إعادة استخدام مجموعة محدودة منها بدل إنشاء خيط جديد باستمرار.",
        "submit يعيد Future يمكن من خلاله معرفة اكتمال المهمة أو الحصول على نتيجتها. get قد ينتظر، لذلك لا تستدعِه قبل إرسال المهام كلها إذا كان ذلك سيمنع التوازي المقصود. تعامل مع ExecutionException وInterruptedException بصورة واعية.",
        "أغلق ExecutorService عند انتهاء العمل حتى لا تبقى خيوط غير مطلوبة. في إصدارات Java الحديثة توجد طرق إغلاق ملائمة، ويمكن استخدام shutdown ثم awaitTermination عند الحاجة. لا تفترض أن التزامن يجعل كل مهمة أسرع؛ يعتمد ذلك على طبيعة العمل والموارد."
      ],
      "codeLabel": "TaskRunner.java",
      "code": "import java.util.concurrent.*;\n\npublic class TaskRunner {\n    public static void main(String[] args) throws Exception {\n        ExecutorService pool = Executors.newFixedThreadPool(2);\n        try {\n            Future<Integer> first = pool.submit(() -> 20 + 22);\n            Future<Integer> second = pool.submit(() -> 10 * 5);\n            System.out.println(first.get());\n            System.out.println(second.get());\n        } finally {\n            pool.shutdown();\n        }\n    }\n}",
      "keyPoints": [
        "ExecutorService يدير مجموعة خيوط لإعادة استخدامها.",
        "Future يمثل نتيجة مهمة قد تكتمل لاحقًا.",
        "أغلق الموارد وتعامل مع الاستثناءات والمقاطعة."
      ],
      "exercise": "أرسل ثلاث مهام حسابية إلى pool محدود، واجمع نتائج Future بعد إرسالها كلها.",
      "quiz": {
        "question": "ما الغرض من Future في هذا المثال؟",
        "options": [
          "تمثيل نتيجة مهمة غير متزامنة يمكن استرجاعها لاحقًا",
          "إنشاء قاعدة بيانات",
          "تحويل Thread إلى ملف"
        ],
        "answer": 0,
        "explanation": "Future يسمح بمتابعة اكتمال المهمة والحصول على نتيجتها أو معرفة فشلها."
      },
      "moduleId": "java-m8",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ ExecutorService محدودًا وأرسل عدة Callable مستقلة.",
          "acceptance": [
            "يتم إرسال المهام قبل انتظار النتائج.",
            "تُجمع القيم من Future بطريقة صحيحة.",
            "يُغلق ExecutorService عند الانتهاء."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف معالجة لفشل مهمة وللمقاطعة أثناء الانتظار.",
          "acceptance": [
            "لا يتم ابتلاع الاستثناء دون تفسير.",
            "تُحترم حالة المقاطعة عند التقاط InterruptedException.",
            "تم اختبار نتيجة نجاح ونتيجة فشل."
          ]
        }
      ],
      "commonMistakes": [
        "إنشاء عدد غير محدود من الخيوط.",
        "انتظار كل Future فور إرساله دون داعٍ.",
        "ترك executor دون إغلاق."
      ]
    }
  ],
  "kotlin": [
    {
      "id": "kt-07",
      "title": "Flow وStateFlow لتدفق البيانات",
      "duration": "45–60 دقيقة",
      "objective": "فهم تدفقات Kotlin واستخدام StateFlow لتمثيل حالة قابلة للمراقبة في تطبيق Android.",
      "explanation": [
        "Flow يمثل سلسلة غير متزامنة من القيم يمكن جمعها باستخدام collect. التدفق البسيط يكون cold غالبًا؛ يبدأ تنفيذ المصدر عند وجود collector، ويمكن أن ينتج قيمًا متعددة مع الزمن.",
        "StateFlow تدفق hot يحتفظ دائمًا بقيمة حالية، ويصدر تحديثات الحالة للمشتركين. لهذا يناسب تمثيل حالة واجهة مثل قائمة البيانات أو حالة التحميل، ويجب أن تبدأ له قيمة أولية.",
        "في Android اربط جمع التدفق بعمر الواجهة باستخدام lifecycle-aware collection مثل collectAsStateWithLifecycle في Compose عند توفر الاعتماد المناسب، أو repeatOnLifecycle في الواجهات التقليدية. لا تجمع التدفقات بلا مراعاة دورة الحياة."
      ],
      "codeLabel": "CourseViewModel.kt",
      "code": "import kotlinx.coroutines.flow.MutableStateFlow\nimport kotlinx.coroutines.flow.StateFlow\nimport kotlinx.coroutines.flow.asStateFlow\n\nclass CourseViewModel {\n    private val _completed = MutableStateFlow(0)\n    val completed: StateFlow<Int> = _completed.asStateFlow()\n\n    fun markCompleted() {\n        _completed.value += 1\n    }\n}",
      "keyPoints": [
        "Flow يقدم تدفقًا غير متزامن من القيم.",
        "StateFlow يحتفظ بقيمة حالية ويصدر تغييراتها.",
        "اجمع التدفقات مع مراعاة lifecycle في Android."
      ],
      "exercise": "أنشئ StateFlow لعدد المهام المكتملة، واكتب عملية تزيد العدد ثم اعرض كيف يقرأ المستهلك القيمة.",
      "quiz": {
        "question": "ما الذي يميز StateFlow عن Flow بارد عادي؟",
        "options": [
          "يحتفظ بقيمة حالية ويصدرها للمشتركين",
          "لا يمكن جمعه",
          "يعمل على قاعدة البيانات فقط"
        ],
        "answer": 0,
        "explanation": "StateFlow تدفق hot له قيمة حالية دائمًا، وهو مناسب لتمثيل حالة مستمرة."
      },
      "moduleId": "kt-m6",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "عرّف MutableStateFlow خاصًا وواجهة StateFlow للقراءة.",
          "acceptance": [
            "لا يستطيع المستهلك الخارجي تعديل التدفق مباشرة.",
            "يوجد تحديث واضح للقيمة.",
            "تُقرأ القيمة الحالية قبل وبعد التحديث."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "اربط حالة التحميل والنتيجة والخطأ بنموذج حالة واحد.",
          "acceptance": [
            "الحالات ممثلة بوضوح ولا تتداخل.",
            "تراعي عملية الجمع عمر الواجهة.",
            "لا يبدأ جمع غير محدود عند كل إعادة تركيب للواجهة."
          ]
        }
      ],
      "commonMistakes": [
        "تعريض MutableStateFlow للتعديل من كل الطبقات.",
        "جمع التدفق خارج دورة حياة الواجهة.",
        "اعتبار كل Flow تدفقًا يحتفظ بقيمته الأخيرة."
      ]
    },
    {
      "id": "kt-08",
      "title": "Compose State وإدارة إعادة التركيب",
      "duration": "45–60 دقيقة",
      "objective": "فهم نموذج الحالة في Jetpack Compose واستخدام state hoisting لبناء مكونات قابلة لإعادة الاستخدام.",
      "explanation": [
        "Compose واجهة تصريحية؛ تصف شكل الواجهة بناءً على الحالة الحالية. عندما تتغير State مراقبة، يعيد Compose تركيب الأجزاء التي قرأت تلك الحالة بدل أن تطلب منك تعديل كل عنصر يدويًا.",
        "remember يحتفظ بالحالة خلال إعادة التركيب، بينما rememberSaveable يستطيع حفظ حالات مناسبة عبر إعادة إنشاء Activity باستخدام آلية saveable state. لا تستخدم remember لحفظ بيانات دائمة أو ملفات مشروع.",
        "State hoisting يعني نقل الحالة إلى المستوى الأعلى وتمرير value وcallback للمكون الأدنى. هذا يجعل المكونات أكثر قابلية للاختبار وإعادة الاستخدام، ويحدد مالكًا واضحًا للحالة."
      ],
      "codeLabel": "CounterScreen.kt",
      "code": "@Composable\nfun CounterScreen() {\n    var count by rememberSaveable { mutableIntStateOf(0) }\n\n    CounterButton(\n        count = count,\n        onIncrement = { count += 1 }\n    )\n}\n\n@Composable\nfun CounterButton(count: Int, onIncrement: () -> Unit) {\n    Button(onClick = onIncrement) {\n        Text(\"Completed: $count\")\n    }\n}",
      "keyPoints": [
        "واجهة Compose تصف الحالة بدل تعديل عناصرها يدويًا.",
        "rememberSaveable يحفظ الحالة القابلة للحفظ عند إعادة إنشاء الواجهة.",
        "State hoisting يفصل مالك الحالة عن مكون العرض."
      ],
      "exercise": "حوّل زر عداد إلى مكون يستقبل القيمة وcallback بدل امتلاك الحالة داخله.",
      "quiz": {
        "question": "ما المقصود بـ state hoisting؟",
        "options": [
          "رفع ملكية الحالة إلى المكون الأعلى وتمرير القيمة والأحداث",
          "حفظ كل شيء في قاعدة بيانات",
          "زيادة عدد composables بلا سبب"
        ],
        "answer": 0,
        "explanation": "رفع الحالة يجعل المصدر المسؤول عن التغيير واضحًا ويتيح إعادة استخدام المكون الأدنى."
      },
      "moduleId": "kt-m8",
      "stage": "مشروع",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ عدادًا يستخدم rememberSaveable ويرسل التغيير عبر callback.",
          "acceptance": [
            "تظل القيمة بعد إعادة التركيب.",
            "المكون الأدنى لا يملك حالة داخلية غير مطلوبة.",
            "يمكن استخدام المكون في أكثر من شاشة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أنشئ قائمة مهام صغيرة مع حالة اختيار وحدث تبديل.",
          "acceptance": [
            "مالك الحالة واضح في الشجرة.",
            "التحديث ينعكس على العنصر الصحيح فقط.",
            "توجد حالات فارغة وقائمة بها عناصر للاختبار."
          ]
        }
      ],
      "commonMistakes": [
        "تخزين حالة الواجهة داخل متغير عادي غير مراقب.",
        "حفظ حالة مؤقتة في remember بدل آلية حفظ مناسبة.",
        "جعل كل مكون يدير مصدر حقيقة منفصلًا للحالة نفسها."
      ]
    }
  ],
  "cpp": [
    {
      "id": "cpp-07",
      "title": "CMake وبناء المشاريع متعددة الملفات",
      "duration": "45–60 دقيقة",
      "objective": "تنظيم مشروع C++ متعدد الملفات باستخدام CMake وربط أهداف البناء والاعتمادات.",
      "explanation": [
        "عندما يكبر برنامج C++، يصبح تجميع كل الملفات يدويًا أمرًا صعب الصيانة. CMake يصف أهداف المشروع والملفات والإعدادات، ثم يولد ملفات بناء مناسبة لأداة البناء المتاحة.",
        "استخدم add_executable للبرنامج وadd_library للمكتبات، واربط الاعتمادات عبر target_link_libraries. فضّل خصائص target_* مثل target_include_directories وtarget_compile_features على إعدادات عامة تؤثر في كل الأهداف.",
        "افصل ملفات headers عن source files، وأضف اختبارات قابلة للتكرار. مجلد build يجب أن يكون منفصلًا عن ملفات المصدر، ويمكن حذفه وإعادة إنشائه لأن CMake يستطيع توليد نواتج البناء مجددًا."
      ],
      "codeLabel": "CMakeLists.txt",
      "code": "cmake_minimum_required(VERSION 3.20)\nproject(CourseTracker LANGUAGES CXX)\n\nadd_library(course_core src/course.cpp)\ntarget_include_directories(course_core PUBLIC include)\ntarget_compile_features(course_core PUBLIC cxx_std_20)\n\nadd_executable(course_app src/main.cpp)\ntarget_link_libraries(course_app PRIVATE course_core)",
      "keyPoints": [
        "CMake يصف أهداف البناء والاعتمادات بدل كتابة أمر تجميع واحد يدويًا.",
        "استخدم إعدادات target_* بدل الإعدادات العامة قدر الإمكان.",
        "افصل مجلد build عن ملفات المصدر."
      ],
      "exercise": "حوّل برنامجًا من ملف واحد إلى مكتبة course_core وبرنامج تنفيذي يربط بها باستخدام CMake.",
      "quiz": {
        "question": "ما الغرض من target_link_libraries؟",
        "options": [
          "ربط هدف البناء بمكتبة أو هدف آخر",
          "حذف الملفات المصدرية",
          "تنفيذ البرنامج أثناء الترجمة"
        ],
        "answer": 0,
        "explanation": "تحدد target_link_libraries الاعتمادات التي يحتاج إليها هدف البناء عند الربط."
      },
      "moduleId": "cpp-m8",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ هدف مكتبة وهدفًا تنفيذيًا يربط به.",
          "acceptance": [
            "ينجح configure وbuild من مجلد منفصل.",
            "ملفات headers متاحة عبر target_include_directories.",
            "يحدد المشروع معيار C++ المطلوب على الهدف المناسب."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف اختبارًا صغيرًا أو هدف اختبار مستقلًا للدوال الأساسية.",
          "acceptance": [
            "يمكن إعادة بناء المشروع من مجلد نظيف.",
            "يمكن تشغيل الاختبار دون تشغيل التطبيق الكامل.",
            "تعليمات البناء واضحة وقابلة للتكرار."
          ]
        }
      ],
      "commonMistakes": [
        "وضع نواتج البناء داخل مجلد المصدر.",
        "ضبط include directories عالميًا دون الحاجة.",
        "الاعتماد على مسارات ملفات محلية ثابتة."
      ]
    },
    {
      "id": "cpp-08",
      "title": "Sanitizers وقياس الأداء",
      "duration": "45–60 دقيقة",
      "objective": "استخدام أدوات الفحص الديناميكي لاكتشاف أخطاء الذاكرة والسلوك غير المعرف وقياس الأداء قبل التحسين.",
      "explanation": [
        "بعض أخطاء C++ لا تظهر في كل تشغيل؛ فقد ينتج عنها سلوك غير معرف أو قراءة خارج الحدود. AddressSanitizer يساعد على اكتشاف كثير من أخطاء الوصول إلى الذاكرة، بينما UndefinedBehaviorSanitizer يكشف فئات من السلوك غير المعرف أثناء التشغيل.",
        "أضف خيارات الفحص إلى بناء Debug في بيئة تدعمها، ثم شغّل اختبارات تمثل الحالات الطبيعية والحدّية. هذه الأدوات لا تثبت خلو البرنامج من كل الأخطاء، لكنها تقلل مساحة المشكلات التي يصعب تتبعها.",
        "لا تحسن الأداء بالتخمين. قِس زمن المهمة قبل التغيير وبعده باستخدام بيانات ممثلة، وراقب أن التحسين لم يكسر صحة النتائج. افصل بين قياسات Debug وRelease لأن إعدادات البناء تؤثر في الأداء."
      ],
      "codeLabel": "CMakeLists.txt",
      "code": "option(ENABLE_SANITIZERS \"Enable runtime checks\" OFF)\n\nif(ENABLE_SANITIZERS AND CMAKE_CXX_COMPILER_ID MATCHES \"GNU|Clang\")\n  target_compile_options(course_core PRIVATE\n    -fsanitize=address,undefined -fno-omit-frame-pointer)\n  target_link_options(course_core PRIVATE\n    -fsanitize=address,undefined)\nendif()",
      "keyPoints": [
        "AddressSanitizer وUndefinedBehaviorSanitizer يكشفان فئات من أخطاء التشغيل.",
        "الأدوات لا تثبت خلو البرنامج من كل العيوب.",
        "قِس الأداء على بيانات ممثلة قبل وبعد التعديل."
      ],
      "exercise": "فعّل sanitizer في بناء Debug لمشروع صغير، ثم شغّل مجموعة اختبارات موثقة.",
      "quiz": {
        "question": "لماذا لا يكفي تشغيل البرنامج مرة واحدة لإثبات سلامة الذاكرة؟",
        "options": [
          "لأن بعض الأخطاء تعتمد على مسار التنفيذ والبيانات وقد لا تظهر في كل تشغيل",
          "لأن C++ لا تدعم الاختبارات",
          "لأن كل الأخطاء تظهر عند الترجمة"
        ],
        "answer": 0,
        "explanation": "أخطاء الذاكرة والسلوك غير المعرف قد تكون مرتبطة بمسارات أو مدخلات معينة؛ الاختبارات وأدوات الفحص توسع التغطية."
      },
      "moduleId": "cpp-m7",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "شغّل اختبارات مشروعك مع AddressSanitizer وUndefinedBehaviorSanitizer في بيئة مدعومة.",
          "acceptance": [
            "خيارات الفحص مفعلة لبناء Debug فقط.",
            "يتم تشغيل مجموعة الاختبارات بعد البناء.",
            "لا يتم تجاهل تقرير فحص دون تفسير."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "قِس وقت دالة قبل تحسينها وبعده مع التحقق من صحة النتيجة.",
          "acceptance": [
            "تستخدم مدخلات ممثلة وقابلة لإعادة التكرار.",
            "تُقارن النتائج الصحيحة قبل وبعد.",
            "توضح حدود القياس وعدم تعميم نتيجة تشغيل واحد."
          ]
        }
      ],
      "commonMistakes": [
        "اعتبار sanitizer بديلًا عن الاختبارات.",
        "التحسين قبل تحديد موضع البطء.",
        "مقارنة Debug مع Release وكأن ظروفهما متطابقة."
      ]
    }
  ],
  "csharp": [
    {
      "id": "cs-07",
      "title": "ASP.NET Core وDependency Injection",
      "duration": "45–60 دقيقة",
      "objective": "إنشاء نقطة API بسيطة وفهم تسجيل الخدمات وحقن الاعتمادات في ASP.NET Core.",
      "explanation": [
        "ASP.NET Core إطار لبناء تطبيقات ويب وواجهات HTTP في .NET. يمكن تعريف endpoints لاستقبال الطلبات وإرجاع استجابات، مع فصل منطق العمل في خدمات بدل وضع كل شيء داخل نقطة الاستقبال.",
        "Dependency Injection توفر الاعتمادات المطلوبة للكائن من حاوية الخدمات. سجّل الخدمات باستخدام AddSingleton أو AddScoped أو AddTransient بحسب عمر الكائن المطلوب، وافهم الفرق حتى لا تشارك حالة لا ينبغي مشاركتها بين الطلبات.",
        "لا تجعل الواجهة وحدها مسؤولة عن حماية العمليات؛ افحص المدخلات والصلاحيات في الخادم. اجعل الاستجابات واضحة، واستخدم status codes المناسبة، واختبر الحالات الصحيحة وغير الصحيحة."
      ],
      "codeLabel": "Program.cs",
      "code": "var builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddScoped<ICourseService, CourseService>();\n\nvar app = builder.Build();\n\napp.MapGet(\"/courses\", (ICourseService courses) =>\n    Results.Ok(courses.GetAll()));\n\napp.Run();\n\npublic interface ICourseService\n{\n    IReadOnlyList<string> GetAll();\n}",
      "keyPoints": [
        "ASP.NET Core يستقبل HTTP requests ويرسل responses.",
        "Dependency Injection تفصل إنشاء الاعتمادات عن استخدامها.",
        "اختر lifetime للخدمة وفق طبيعة حالتها ومشاركتها."
      ],
      "exercise": "اكتب endpoint يعرض قائمة دورات عبر interface وخدمة مسجلة في حاوية DI.",
      "quiz": {
        "question": "أي lifetime يناسب عادة خدمة تُنشأ لكل request ويب؟",
        "options": [
          "Scoped",
          "Singleton دائمًا",
          "Static فقط"
        ],
        "answer": 0,
        "explanation": "Scoped تنشئ نسخة ضمن نطاق الطلب في تطبيقات الويب، بينما Singleton تشارك نسخة واحدة طوال عمر التطبيق."
      },
      "moduleId": "cs-m7",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "سجّل خدمة عبر interface واستخدمها في endpoint.",
          "acceptance": [
            "يتم تسجيل الخدمة في DI container.",
            "لا يتم إنشاء الخدمة يدويًا داخل endpoint.",
            "يرجع endpoint status code وبيانات مفهومة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف تحققًا من مدخل طلب وتجربة لحالة غير صالحة.",
          "acceptance": [
            "الخادم يتحقق من البيانات قبل تنفيذ العملية.",
            "الاستجابة غير الصالحة تستخدم status مناسبًا.",
            "لا يتم كشف stack trace أو أسرار في الاستجابة."
          ]
        }
      ],
      "commonMistakes": [
        "تسجيل خدمة stateful كـ Singleton دون مراجعة سلامة المشاركة.",
        "وضع منطق العمل كله داخل endpoint.",
        "اعتبار إخفاء زر الواجهة تحققًا من الصلاحيات."
      ]
    },
    {
      "id": "cs-08",
      "title": "Entity Framework Core والمعاملات",
      "duration": "45–60 دقيقة",
      "objective": "فهم DbContext وتتبع التغييرات وحفظ البيانات مع التعامل مع المعاملات وحدود عمر السياق.",
      "explanation": [
        "Entity Framework Core ORM يربط كائنات C# بجداول قاعدة البيانات. DbContext يمثل وحدة عمل وجلسة تتبع للتغييرات، ويُستخدم عادة لفترة محدودة ثم يُتخلص منه. في تطبيقات الويب يسجل غالبًا بعمر Scoped.",
        "عند إضافة أو تعديل كائن، يتتبع السياق التغيير، ثم SaveChanges أو SaveChangesAsync يرسل التعديلات إلى قاعدة البيانات. لا تحتفظ بـ DbContext ككائن Singleton ولا تشاركه عشوائيًا بين عمليات متزامنة.",
        "يمكن استخدام transaction عندما تتكون العملية من عدة تغييرات يجب أن تنجح أو تفشل معًا. افهم أن بعض مزودي قواعد البيانات يحيط SaveChanges بمعاملة تلقائيًا لدفعة واحدة، لكن العمليات متعددة الخطوات قد تحتاج إدارة أوضح للمعاملة."
      ],
      "codeLabel": "CourseRepository.cs",
      "code": "public async Task AddCourseAsync(string title)\n{\n    var course = new Course { Title = title };\n    _db.Courses.Add(course);\n    await _db.SaveChangesAsync();\n}\n\npublic async Task<Course?> FindCourseAsync(int id)\n{\n    return await _db.Courses\n        .AsNoTracking()\n        .FirstOrDefaultAsync(course => course.Id == id);\n}",
      "keyPoints": [
        "DbContext وحدة عمل قصيرة العمر وتتبع التغييرات.",
        "SaveChangesAsync يحفظ التعديلات المتعقبة.",
        "AsNoTracking مناسب غالبًا للقراءة التي لا تحتاج تعديل الكائن."
      ],
      "exercise": "أنشئ خدمة تضيف دورة وتقرأها بالمعرف باستخدام EF Core، مع معالجة عدم وجود السجل.",
      "quiz": {
        "question": "متى يكون AsNoTracking مناسبًا؟",
        "options": [
          "عند القراءة دون نية تعديل الكائن عبر نفس DbContext",
          "عند حذف قاعدة البيانات",
          "عند فرض قفل على كل صف"
        ],
        "answer": 0,
        "explanation": "AsNoTracking يقلل عمل التتبع عندما تحتاج قراءة البيانات فقط ولا تنوي حفظ تغييرات عليها من السياق نفسه."
      },
      "moduleId": "cs-m8",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "نفّذ عملية إضافة وقراءة مع SaveChangesAsync وAsNoTracking.",
          "acceptance": [
            "DbContext قصير العمر ومسجل بصورة مناسبة.",
            "تُعالج حالة السجل غير الموجود.",
            "تُستخدم async APIs دون .Result أو .Wait غير الضروريين."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "صمم عملية متعددة الخطوات تحتاج نجاحًا أو فشلًا موحدًا، وحدد موضع transaction.",
          "acceptance": [
            "توضح العملية ما الذي يجب أن يكون ذريًا.",
            "يتم rollback عند الفشل في المسار المحدد.",
            "لا يتم مشاركة DbContext بين مهام متزامنة."
          ]
        }
      ],
      "commonMistakes": [
        "الاحتفاظ بـ DbContext لفترة طويلة جدًا.",
        "استخدام AsNoTracking ثم توقع حفظ تعديلات لم تُتبع.",
        "تجاهل الحدود الذرية للعمليات متعددة الخطوات."
      ]
    }
  ],
  "sql": [
    {
      "id": "sql-07",
      "title": "Window Functions لتحليل الصفوف",
      "duration": "45–60 دقيقة",
      "objective": "استخدام Window Functions لترتيب الصفوف وحساب المجاميع المتراكمة دون دمجها في صف واحد.",
      "explanation": [
        "GROUP BY يجمع الصفوف في مجموعات ويعيد صفًا لكل مجموعة، بينما Window Functions تحسب قيمة عبر مجموعة من الصفوف المرتبطة مع الاحتفاظ بكل صف في النتيجة. هذا يجعلها مناسبة للترتيب داخل القسم والمجاميع المتراكمة ومقارنة الصف بالقيم المجاورة.",
        "تحدد OVER نطاق النافذة، ويمكن استخدام PARTITION BY لتقسيم البيانات وORDER BY لترتيبها داخل كل قسم. الدوال الشائعة تشمل ROW_NUMBER وRANK وDENSE_RANK وSUM OVER.",
        "انتبه إلى أن ترتيب النتائج النهائي يحتاج ORDER BY خارجيًا إذا كان مطلوبًا. كذلك تختلف بعض تفاصيل frame الافتراضي بين قواعد البيانات؛ حدد ROWS أو RANGE بوضوح عندما تؤثر حدود النافذة على النتيجة."
      ],
      "codeLabel": "ranking.sql",
      "code": "SELECT\n  student_id,\n  course_id,\n  score,\n  ROW_NUMBER() OVER (\n    PARTITION BY course_id\n    ORDER BY score DESC, student_id\n  ) AS course_rank\nFROM exam_results\nORDER BY course_id, course_rank;",
      "keyPoints": [
        "Window Functions تحتفظ بالصفوف الأصلية في النتيجة.",
        "PARTITION BY يقسم الصفوف إلى مجموعات مستقلة.",
        "ROW_NUMBER وRANK وDENSE_RANK تختلف في التعامل مع التعادل."
      ],
      "exercise": "احسب ترتيب الطلاب داخل كل دورة، ثم أضف مجموعًا تراكميًا لعمليات التسجيل حسب التاريخ.",
      "quiz": {
        "question": "ما أثر PARTITION BY داخل OVER؟",
        "options": [
          "يقسم الصفوف إلى مجموعات تطبق النافذة داخل كل منها",
          "يحذف الصفوف المكررة من الجدول",
          "ينشئ جدولًا جديدًا"
        ],
        "answer": 0,
        "explanation": "PARTITION BY يقسم مجموعة النتائج إلى أقسام مستقلة لحساب الدالة النافذية داخل كل قسم."
      },
      "moduleId": "sql-m7",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "استخدم ROW_NUMBER لترتيب النتائج داخل كل دورة.",
          "acceptance": [
            "الترتيب يعاد من البداية لكل قسم.",
            "معيار التعادل واضح وثابت.",
            "يظهر كل صف من المصدر في النتيجة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "اكتب استعلامًا لمجموع تراكمي مرتب بالتاريخ.",
          "acceptance": [
            "ترتيب النافذة يحدد بوضوح.",
            "Frame مناسب للمعنى المطلوب.",
            "تم التحقق من النتيجة ببيانات صغيرة معروفة."
          ]
        }
      ],
      "commonMistakes": [
        "استخدام GROUP BY عندما تريد الإبقاء على كل الصفوف.",
        "نسيان PARTITION BY في ترتيب مستقل لكل مجموعة.",
        "افتراض أن OVER يحدد ترتيب إخراج النتائج النهائي."
      ]
    },
    {
      "id": "sql-08",
      "title": "تصميم مشروع قاعدة بيانات",
      "duration": "45–60 دقيقة",
      "objective": "تحويل متطلبات تطبيق صغير إلى جداول وعلاقات وقيود واستعلامات قابلة للاختبار.",
      "explanation": [
        "ابدأ بقراءة المتطلبات واستخراج الكيانات والصفات والعلاقات. لا تجعل كل شيء عمودًا داخل جدول واحد؛ حدد ما إذا كانت العلاقة one-to-many أو many-to-many، واستخدم جدول ربط عند الحاجة.",
        "اختيار Primary Keys وForeign Keys وUNIQUE وNOT NULL وCHECK يساعد قاعدة البيانات على حماية سلامة البيانات. فكر في قواعد الحذف والتحديث قبل اختيار ON DELETE CASCADE؛ لا تستخدم الحذف المتسلسل لمجرد أنه أسهل.",
        "بعد بناء المخطط، أضف بيانات اختبار تمثل الحالات الطبيعية والحدّية، واكتب استعلامات تغطي أهم احتياجات التطبيق. راجع خطة التنفيذ والفهارس بناءً على أنماط الاستعلام الفعلية، لا بإضافة index لكل عمود."
      ],
      "codeLabel": "schema.sql",
      "code": "CREATE TABLE courses (\n  id INTEGER PRIMARY KEY,\n  title TEXT NOT NULL UNIQUE\n);\n\nCREATE TABLE students (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL\n);\n\nCREATE TABLE enrollments (\n  student_id INTEGER NOT NULL REFERENCES students(id),\n  course_id INTEGER NOT NULL REFERENCES courses(id),\n  enrolled_at DATE NOT NULL,\n  PRIMARY KEY (student_id, course_id)\n);",
      "keyPoints": [
        "استخرج الكيانات والعلاقات قبل كتابة الجداول.",
        "القيود تحمي صحة البيانات عند كل عملية كتابة.",
        "اختبر المخطط باستعلامات وبيانات تمثل الاستخدام الحقيقي."
      ],
      "exercise": "صمم قاعدة بيانات لمنصة دورات تضم الطلاب والدورات والتسجيلات، ثم اكتب استعلامًا يعرض دورات كل طالب.",
      "quiz": {
        "question": "كيف تمثل علاقة many-to-many بين الطلاب والدورات عادة؟",
        "options": [
          "بجدول ربط يحتوي مفاتيح خارجية للطرفين",
          "بعمود نصي واحد يجمع كل المعرفات",
          "بنسخ بيانات الطالب داخل كل دورة"
        ],
        "answer": 0,
        "explanation": "جدول الربط يحول العلاقة many-to-many إلى علاقتين one-to-many ويحافظ على سلامة المراجع."
      },
      "moduleId": "sql-m8",
      "stage": "مشروع",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ الجداول الثلاثة مع المفاتيح والقيود.",
          "acceptance": [
            "كل علاقة ممثلة بمفتاح مناسب.",
            "لا يمكن إنشاء تسجيل لطالب أو دورة غير موجودة.",
            "يمنع المفتاح المركب تكرار التسجيل نفسه."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أدخل بيانات متنوعة واكتب استعلامًا لتقرير التسجيلات.",
          "acceptance": [
            "تشمل البيانات حالة طالب بلا تسجيل.",
            "نتائج الاستعلام لا تكرر الصفوف بلا سبب.",
            "تتضمن تعليمات تشغيل المخطط والاختبار."
          ]
        }
      ],
      "commonMistakes": [
        "تخزين عدة معرفات داخل عمود نصي واحد.",
        "إهمال القيود ثم الاعتماد على التطبيق وحده.",
        "إضافة فهارس بلا قياس أو حاجة استعلامية."
      ]
    }
  ],
  "php": [
    {
      "id": "php-07",
      "title": "REST API والاستجابات المنظمة",
      "duration": "45–60 دقيقة",
      "objective": "بناء endpoint PHP يعيد JSON ويستخدم status codes والتحقق من المدخلات بطريقة قابلة للاختبار.",
      "explanation": [
        "واجهة HTTP API تستقبل طلبًا وتعيد استجابة وفق عقد واضح. حدد المسار والطريقة والحقول المتوقعة، واستخدم GET للقراءة وPOST لإنشاء مورد جديد عندما يناسب معنى العملية.",
        "في PHP اقرأ جسم JSON عبر php://input ثم حلله مع JSON_THROW_ON_ERROR أو افحص نتيجة json_decode. تحقق من نوع كل حقل وطوله ونطاقه قبل تمريره إلى منطق العمل أو قاعدة البيانات.",
        "أعد Content-Type: application/json واستخدم status codes المناسبة مثل 200 و201 و400 و404 و500. لا تعرض رسائل استثناء داخلية أو تفاصيل اتصال قاعدة البيانات للعميل، وسجل التفاصيل اللازمة في جهة الخادم مع تجنب الأسرار."
      ],
      "codeLabel": "api.php",
      "code": "<?php\nheader('Content-Type: application/json; charset=utf-8');\n\ntry {\n    $input = json_decode(\n        file_get_contents('php://input'),\n        true,\n        512,\n        JSON_THROW_ON_ERROR\n    );\n\n    if (!is_array($input) || !isset($input['title']) ||\n        !is_string($input['title']) || trim($input['title']) === '') {\n        http_response_code(400);\n        echo json_encode(['error' => 'A title is required']);\n        exit;\n    }\n\n    http_response_code(201);\n    echo json_encode(['title' => trim($input['title'])]);\n} catch (JsonException $error) {\n    http_response_code(400);\n    echo json_encode(['error' => 'Invalid JSON']);\n}",
      "keyPoints": [
        "حدد عقد JSON وطريقة HTTP لكل endpoint.",
        "تحقق من النوع والنطاق قبل استخدام المدخلات.",
        "استخدم status codes ولا تكشف تفاصيل الخادم الداخلية."
      ],
      "exercise": "أنشئ endpoint يستقبل اسم دورة بصيغة JSON ويرفض الجسم غير الصحيح ويعيد 201 عند النجاح.",
      "quiz": {
        "question": "ما الاستجابة المناسبة غالبًا عند إنشاء مورد بنجاح؟",
        "options": [
          "201 Created",
          "404 Not Found",
          "500 Internal Server Error"
        ],
        "answer": 0,
        "explanation": "201 Created تشير إلى إنشاء مورد بنجاح، وقد تتضمن الاستجابة بيانات المورد أو موقعه."
      },
      "moduleId": "php-m7",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "اقرأ JSON وتحقق من حقل title ثم أعد استجابة منظمة.",
          "acceptance": [
            "يتم ضبط Content-Type إلى application/json.",
            "الجسم غير الصالح يعيد status مناسبًا.",
            "المدخلات تتحقق من النوع والفراغ قبل الاستخدام."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "وثّق عقد endpoint واختبر النجاح والبيانات غير الصالحة.",
          "acceptance": [
            "العقد يحدد الطريقة والحقول والاستجابات.",
            "لا تظهر تفاصيل الاستثناءات للعميل.",
            "توجد أمثلة اختبار لطلب صحيح وطلب مرفوض."
          ]
        }
      ],
      "commonMistakes": [
        "إرجاع JSON دون ضبط Content-Type.",
        "الثقة في محتوى الطلب دون تحقق.",
        "إرجاع status 200 لكل الحالات."
      ]
    },
    {
      "id": "php-08",
      "title": "Composer وPSR-4 وتنظيم التطبيق",
      "duration": "40–55 دقيقة",
      "objective": "فهم إدارة الحزم والتحميل التلقائي للأصناف باستخدام Composer وPSR-4.",
      "explanation": [
        "Composer مدير اعتماديات PHP. يصف composer.json الحزم المطلوبة وأوامر المشروع، بينما يسجل composer.lock الإصدارات المحلولة ليكون تثبيت الاعتماديات قابلًا للتكرار بين الأجهزة.",
        "PSR-4 يربط namespace بمجلد داخل المشروع، ويتيح autoload تحميل ملفات الأصناف عند الحاجة بدل كتابة require لكل ملف. يجب أن يتطابق namespace ومسار الملف واسم الصنف وفق إعدادات autoload.",
        "لا تضف حزمة لمجرد أنها مشهورة؛ راجع الحاجة والإصدار والصيانة والترخيص. لا تعدل مجلد vendor يدويًا، فهو ناتج تثبيت ويمكن إعادة توليده عبر Composer."
      ],
      "codeLabel": "composer.json",
      "code": "{\n  \"name\": \"codeverse/course-api\",\n  \"autoload\": {\n    \"psr-4\": {\n      \"App\\\\\": \"src/\"\n    }\n  },\n  \"require\": {\n    \"php\": \">=8.2\"\n  }\n}\n\n// src/Services/CourseService.php\nnamespace App\\Services;\n\nclass CourseService\n{\n    public function list(): array\n    {\n        return [];\n    }\n}",
      "keyPoints": [
        "composer.json يصف الاعتماديات وإعدادات التحميل التلقائي.",
        "composer.lock يثبت نسخ الاعتماديات المحلولة.",
        "PSR-4 يربط namespace بمسارات الملفات."
      ],
      "exercise": "أنشئ namespace باسم App\\Services واربطه بمجلد src ثم استخدم صنفًا دون require يدوي.",
      "quiz": {
        "question": "ما فائدة composer.lock؟",
        "options": [
          "تثبيت نسخ الاعتماديات المحلولة بصورة قابلة للتكرار",
          "تخزين كلمات مرور المستخدمين",
          "تشغيل خادم HTTP تلقائيًا"
        ],
        "answer": 0,
        "explanation": "ملف lock يسجل الإصدارات المحددة للاعتماديات حتى تتقارب بيئات التطوير والبناء."
      },
      "moduleId": "php-m8",
      "stage": "تطبيق",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أضف إعداد PSR-4 لصنف خدمة داخل src.",
          "acceptance": [
            "namespace يطابق المسار.",
            "يعمل autoload بعد تنفيذ composer dump-autoload.",
            "لا يحتاج التطبيق إلى require يدوي لكل صنف."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف اعتمادًا مناسبًا وراجع أثره في ملفات Composer.",
          "acceptance": [
            "الاعتماد يضاف إلى القسم المناسب.",
            "يتم تحديث lockfile.",
            "توثق سبب اختيار الحزمة ومصدرها."
          ]
        }
      ],
      "commonMistakes": [
        "تعديل vendor يدويًا.",
        "نسيان تحديث autoload بعد تغيير namespace.",
        "حذف lockfile من تطبيق يحتاج تثبيتًا متكررًا."
      ]
    }
  ],
  "go": [
    {
      "id": "go-07",
      "title": "Goroutines وChannels والتزامن",
      "duration": "45–60 دقيقة",
      "objective": "تشغيل مهام متزامنة في Go وتبادل البيانات عبر channels مع فهم إغلاق القنوات وإدارة دورة حياتها.",
      "explanation": [
        "Goroutine مسار تنفيذ خفيف تديره Go runtime. يمكن بدء واحدة باستخدام go، لكن بدءها لا يضمن أن النتيجة ستكتمل قبل خروج main؛ لذلك تحتاج إلى وسيلة تنسيق مثل WaitGroup أو channel.",
        "Channel يسمح بإرسال قيم بين goroutines. القناة غير المخزنة تتطلب تزامن الإرسال والاستقبال، بينما القناة المخزنة تسمح بعدد محدود من القيم قبل انتظار المستهلك. اختر سعة القناة وفق تصميم التدفق وليس كتخمين.",
        "الجهة التي تعرف أن الإرسال انتهى هي التي تغلق القناة عادة. لا ترسل إلى قناة مغلقة، ولا تغلق قناة من مستهلك لا يملك قرار الإنهاء. استخدم context لإلغاء العمل المتفرع عند انتهاء الطلب أو تجاوز المهلة."
      ],
      "codeLabel": "worker.go",
      "code": "package main\n\nimport (\n    \"fmt\"\n    \"sync\"\n)\n\nfunc main() {\n    jobs := make(chan int)\n    var group sync.WaitGroup\n    group.Add(1)\n\n    go func() {\n        defer group.Done()\n        for job := range jobs {\n            fmt.Println(\"Processed:\", job)\n        }\n    }()\n\n    jobs <- 1\n    jobs <- 2\n    close(jobs)\n    group.Wait()\n}",
      "keyPoints": [
        "go يبدأ goroutine لكن لا ينتظر اكتمالها.",
        "القنوات تنسق تبادل البيانات بين goroutines.",
        "المالك المسؤول عن الإرسال هو من يغلق القناة بعد انتهاء الإرسال."
      ],
      "exercise": "أنشئ عاملًا يقرأ أرقامًا من channel ويحسب مجموعها، واستخدم WaitGroup لضمان اكتمال العمل.",
      "quiz": {
        "question": "من يغلق channel عادة؟",
        "options": [
          "المرسل الذي يعرف أن لا مزيد من القيم سترسل",
          "أي مستهلك يقرأ القيمة الأولى",
          "كل goroutine بالتناوب"
        ],
        "answer": 0,
        "explanation": "إغلاق القناة مسؤولية الجهة التي تتحكم في الإرسال وتعرف أن الإرسال انتهى."
      },
      "moduleId": "go-m6",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أرسل عدة مهام عبر channel واجعل عاملًا يقرأ حتى الإغلاق.",
          "acceptance": [
            "المستهلك لا يخرج قبل قراءة القيم المرسلة.",
            "تغلق القناة بعد انتهاء الإرسال.",
            "لا توجد كتابة إلى قناة مغلقة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف إلغاءً باستخدام context لمهمة قد تستغرق وقتًا.",
          "acceptance": [
            "تتوقف goroutines عند الإلغاء.",
            "تنتظر main انتهاء العمل المنظم.",
            "تتعامل مع القيم أو الأخطاء دون سباق غير مقصود."
          ]
        }
      ],
      "commonMistakes": [
        "افتراض أن main ينتظر goroutines تلقائيًا.",
        "إغلاق channel من أكثر من جهة.",
        "إهمال مسارات الإلغاء فتظل goroutines عالقة."
      ]
    },
    {
      "id": "go-08",
      "title": "Graceful Shutdown لخادم Go",
      "duration": "45–60 دقيقة",
      "objective": "إنهاء خادم HTTP بصورة منظمة عند إشارة إيقاف مع منح الطلبات الحالية فرصة للانتهاء.",
      "explanation": [
        "الخادم الذي ينتهي فور تلقي إشارة إيقاف قد يقطع طلبات قيد المعالجة. Graceful shutdown يعني إيقاف قبول الاتصالات الجديدة ثم انتظار الطلبات النشطة حتى تنتهي ضمن مهلة محددة.",
        "في Go يمكن استخدام signal.NotifyContext لمراقبة إشارات النظام، ثم استدعاء http.Server.Shutdown مع context له timeout. إذا انتهت المهلة، يمكن تسجيل الخطأ والتعامل مع الإغلاق القسري وفق سياسة التطبيق.",
        "الإغلاق المنظم يشمل أيضًا الموارد الأخرى مثل اتصالات قاعدة البيانات والعمال الخلفيين. رتب خطوات التوقف حتى لا تغلق موردًا قبل انتهاء المهام التي تستخدمه، واجعل العملية قابلة للتكرار قدر الإمكان."
      ],
      "codeLabel": "server.go",
      "code": "package main\n\nimport (\n    \"context\"\n    \"net/http\"\n    \"os/signal\"\n    \"syscall\"\n    \"time\"\n)\n\nfunc main() {\n    server := &http.Server{Addr: \":8080\"}\n    go server.ListenAndServe()\n\n    ctx, stop := signal.NotifyContext(\n        context.Background(), syscall.SIGINT, syscall.SIGTERM,\n    )\n    defer stop()\n    <-ctx.Done()\n\n    shutdownCtx, cancel := context.WithTimeout(\n        context.Background(), 10*time.Second,\n    )\n    defer cancel()\n    _ = server.Shutdown(shutdownCtx)\n}",
      "keyPoints": [
        "Shutdown يوقف قبول العمل الجديد وينتظر الطلبات النشطة ضمن سياق.",
        "timeout يمنع الانتظار غير المحدود.",
        "نسّق إغلاق قاعدة البيانات والعمال بعد إنهاء المستخدمين لها."
      ],
      "exercise": "أضف إغلاقًا منظمًا لخادم HTTP محلي، وسجل بداية الإغلاق ونهايته.",
      "quiz": {
        "question": "لماذا نستخدم context بمهلة عند استدعاء Shutdown؟",
        "options": [
          "حتى لا يستمر الإغلاق في الانتظار بلا حد",
          "لزيادة عدد الاتصالات تلقائيًا",
          "لإعادة تشغيل الخادم بدل إغلاقه"
        ],
        "answer": 0,
        "explanation": "المهلة تحدد حدًا زمنيًا لانتظار الطلبات الجارية قبل اتخاذ مسار بديل."
      },
      "moduleId": "go-m8",
      "stage": "مشروع",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "راقب SIGINT وSIGTERM واطلب Shutdown بمهلة محددة.",
          "acceptance": [
            "يتوقف الخادم عن قبول الطلبات الجديدة.",
            "يُمنح الطلب الجاري وقتًا للانتهاء ضمن المهلة.",
            "يتم التعامل مع خطأ الإغلاق بدل تجاهله بصمت."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف موردًا مثل قاعدة بيانات وحدد ترتيب تحرير الموارد.",
          "acceptance": [
            "لا يغلق الاتصال قبل انتهاء مستخدميه.",
            "التوقف يعمل عند إشارة النظام.",
            "يوثق سجل التطبيق مراحل الإغلاق."
          ]
        }
      ],
      "commonMistakes": [
        "استخدام Close مباشرة دون محاولة Shutdown منظم.",
        "عدم تحديد مهلة.",
        "إغلاق الموارد المشتركة قبل انتهاء العمال."
      ]
    }
  ],
  "rust": [
    {
      "id": "rust-07",
      "title": "Async Rust ووقت التنفيذ",
      "duration": "45–60 دقيقة",
      "objective": "فهم Future وasync/await واستخدام runtime مناسب لتشغيل عمليات غير متزامنة في Rust.",
      "explanation": [
        "الدالة المعلنة async لا تنفذ كل العمل فور استدعائها؛ إنها تعيد Future يصف العمل الذي يمكن دفعه إلى التقدم بواسطة executor. عامل await يعلق المهمة الحالية حتى تصبح القيمة متاحة دون حجب الخيط بالطريقة التقليدية.",
        "Rust لا توفر runtime غير متزامن داخل المكتبة القياسية بشكل كامل؛ لذلك تستخدم المشاريع runtime مثل Tokio أو async-std بحسب الحاجة. يجب إضافة الاعتماد المناسب وإعداد main بطريقة متوافقة مع runtime.",
        "العمليات غير المتزامنة مفيدة غالبًا لانتظار الشبكة أو الملفات أو مؤشرات الإدخال والإخراج. ليست طريقة سحرية لتسريع الحساب الثقيل على CPU؛ هذا النوع يحتاج تقسيمًا أو خيوطًا مناسبة، مع الانتباه إلى حدود Send وملكية البيانات."
      ],
      "codeLabel": "main.rs",
      "code": "use tokio::time::{sleep, Duration};\n\n#[tokio::main]\nasync fn main() {\n    let task = async {\n        sleep(Duration::from_millis(100)).await;\n        \"course data ready\"\n    };\n\n    let result = task.await;\n    println!(\"{result}\");\n}",
      "keyPoints": [
        "async ينشئ Future ولا ينفذ كل العمل فور الاستدعاء.",
        "await يسمح للمهمة بالتقدم عند توفر النتيجة.",
        "تحتاج عادة إلى runtime مثل Tokio لتشغيل المهام."
      ],
      "exercise": "اكتب دالة async تنتظر مدة قصيرة ثم تعيد نتيجة، وشغّلها باستخدام runtime مناسب.",
      "quiz": {
        "question": "ما الذي تعيده الدالة async في Rust؟",
        "options": [
          "Future يمثل عملية غير متزامنة",
          "Thread جديد دائمًا",
          "قيمة جاهزة فورًا في كل الحالات"
        ],
        "answer": 0,
        "explanation": "الدالة async تنتج Future، ويتولى executor تشغيله حتى يكتمل."
      },
      "moduleId": "rust-m7",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أضف runtime موثقًا واكتب دالة async تعيد Result.",
          "acceptance": [
            "يُستخدم runtime مناسب للمشروع.",
            "يتم await على Future في سياق async.",
            "تُعاد الأخطاء كنوع واضح بدل تجاهلها."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "قارن انتظار I/O غير متزامن بعملية حسابية ثقيلة، وحدد الأداة المناسبة لكل منهما.",
          "acceptance": [
            "تشرح متى يفيد async ومتى لا يفيد.",
            "لا تحجب executor بعمل CPU طويل بلا سبب.",
            "يحتوي المشروع على تعليمات تشغيل واضحة."
          ]
        }
      ],
      "commonMistakes": [
        "اعتبار Future عملية بدأت واكتملت عند إنشائها.",
        "نسيان تشغيل Future بواسطة executor.",
        "استخدام async لعمل CPU ثقيل دون تخطيط."
      ]
    },
    {
      "id": "rust-08",
      "title": "Cargo Workspaces وتنظيم المشاريع",
      "duration": "45–60 دقيقة",
      "objective": "تنظيم مشروع Rust إلى عدة crates داخل workspace ومشاركة الإعدادات والاعتماديات بوضوح.",
      "explanation": [
        "عندما يحتوي المشروع على مكتبة وتطبيق وأدوات اختبار مستقلة، يمكن استخدام Cargo workspace لإدارة عدة packages ضمن مستودع واحد. يحدد Cargo.toml الجذر أعضاء workspace وإعدادات مشتركة.",
        "كل crate يحتفظ بملف Cargo.toml وملفات المصدر الخاصة به. يمكن للتطبيق الاعتماد على المكتبة عبر path dependency، وتساعد إعدادات workspace.dependencies على مشاركة نسخ الاعتماديات بين الأعضاء.",
        "workspace لا يعني أن كل الحزم يجب أن تكون مترابطة بشدة. اجعل واجهة المكتبة محددة، واختبر كل crate، واستخدم cargo fmt وcargo clippy وcargo test كجزء من المراجعة."
      ],
      "codeLabel": "Cargo.toml",
      "code": "[workspace]\nresolver = \"2\"\nmembers = [\"crates/course_core\", \"apps/course_cli\"]\n\n[workspace.dependencies]\nserde = { version = \"1\", features = [\"derive\"] }\n\n# apps/course_cli/Cargo.toml\n[dependencies]\ncourse_core = { path = \"../../crates/course_core\" }\nserde.workspace = true",
      "keyPoints": [
        "Workspace يدير عدة packages في مستودع واحد.",
        "يمكن مشاركة الاعتماديات عبر workspace.dependencies.",
        "افصل الواجهة العامة للمكتبة عن تفاصيل التطبيق."
      ],
      "exercise": "قسّم مشروعًا بسيطًا إلى crate مكتبة وcrate تطبيق CLI يستهلك المكتبة عبر path dependency.",
      "quiz": {
        "question": "ما فائدة workspace.dependencies؟",
        "options": [
          "توحيد تعريف الاعتماديات المشتركة بين أعضاء workspace",
          "تثبيت ملفات التنفيذ داخل Git",
          "استبدال cargo test"
        ],
        "answer": 0,
        "explanation": "يسمح التعريف المركزي بمشاركة نسخ وخيارات الاعتماديات بين الحزم التابعة للمساحة."
      },
      "moduleId": "rust-m8",
      "stage": "مشروع",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ workspace به crate مكتبة وتطبيق صغير.",
          "acceptance": [
            "members تشير إلى المسارات الصحيحة.",
            "التطبيق يعتمد على المكتبة عبر path.",
            "ينجح cargo test من جذر workspace."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "أضف اعتمادًا مشتركًا واستخدمه في الحزمتين عند الحاجة.",
          "acceptance": [
            "تدار النسخة المشتركة من ملف الجذر.",
            "لا يوجد تكرار غير ضروري في نسخ الاعتماديات.",
            "تنجح cargo fmt وcargo clippy دون تحذيرات غير مفسرة."
          ]
        }
      ],
      "commonMistakes": [
        "الخلط بين workspace وcrate واحد.",
        "تكرار نسخ الاعتماديات بلا داعٍ.",
        "جعل كل التفاصيل public بدل تحديد واجهة."
      ]
    }
  ],
  "bash": [
    {
      "id": "bash-07",
      "title": "كتابة سكربتات Bash أكثر أمانًا",
      "duration": "40–55 دقيقة",
      "objective": "بناء سكربت موثوق باستخدام strict mode والتحقق من المدخلات ومعالجة الأخطاء بصورة صريحة.",
      "explanation": [
        "تساعد خيارات مثل set -euo pipefail على كشف بعض حالات الفشل والمتغيرات غير المعرفة وأخطاء pipelines. لكنها ليست بديلًا عن فهم exit status؛ لكل منها سلوكيات واستثناءات يجب اختبارها في سياق السكربت.",
        "اقتبس المتغيرات مثل \"$file\" حتى لا تتحول المسافات أو wildcard characters إلى كلمات متعددة. استخدم arrays لتمثيل قوائم arguments بدل بناء سلسلة أوامر ثم تمريرها إلى eval.",
        "تحقق من المعاملات والمسارات قبل استخدام الأدوات، وأرسل رسائل الخطأ إلى stderr مع كود خروج غير صفري. تجنب حذف أو استبدال ملفات دون مراجعة المسار والهدف، واجعل السكربت واضحًا في ما يغيره."
      ],
      "codeLabel": "safe-check.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nif [[ $# -ne 1 ]]; then\n  printf 'Usage: %s <directory>\\n' \"$0\" >&2\n  exit 2\nfi\n\ntarget_dir=$1\nif [[ ! -d \"$target_dir\" ]]; then\n  printf 'Directory not found: %s\\n' \"$target_dir\" >&2\n  exit 1\nfi\n\nfind \"$target_dir\" -maxdepth 1 -type f -print",
      "keyPoints": [
        "strict mode يساعد على كشف بعض الأخطاء لكنه لا يغني عن الاختبار.",
        "اقتبس المتغيرات واستخدم arrays للوسائط.",
        "تحقق من المدخلات وأرسل الأخطاء إلى stderr مع exit code واضح."
      ],
      "exercise": "اكتب سكربتًا يستقبل مجلدًا واحدًا ويتأكد من وجوده ثم يعرض الملفات المباشرة داخله.",
      "quiz": {
        "question": "لماذا نستخدم \"$target_dir\" بدل $target_dir دون اقتباس؟",
        "options": [
          "لمنع تقسيم القيمة إلى كلمات وتوسيع wildcard غير مقصود",
          "لتشفير المسار",
          "لجعل المتغير عامًا"
        ],
        "answer": 0,
        "explanation": "الاقتباس يحافظ على قيمة المسار كوحدة واحدة حتى لو تضمنت مسافات أو رموزًا لها معنى في shell."
      },
      "moduleId": "bash-m6",
      "stage": "متقدم",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أضف فحص عدد المعاملات والتحقق من نوع المسار.",
          "acceptance": [
            "المدخلات غير الصحيحة تنتهي بكود خروج واضح.",
            "تظهر رسالة الاستخدام على stderr.",
            "المسارات التي تحتوي مسافات تعمل بصورة صحيحة."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "راجع سكربت موجودًا بحثًا عن توسعات غير مقتبسة واستخدامات eval.",
          "acceptance": [
            "تستخدم arrays عند تمرير قوائم arguments.",
            "لا يوجد eval غير مبرر.",
            "تتضمن المراجعة تجربة مسار به مسافات."
          ]
        }
      ],
      "commonMistakes": [
        "الاعتماد على set -e وحده لمعالجة كل الأخطاء.",
        "ترك المتغيرات دون اقتباس.",
        "بناء أوامر ديناميكية باستخدام eval."
      ]
    },
    {
      "id": "bash-08",
      "title": "الأتمتة المجدولة والتقارير",
      "duration": "45–60 دقيقة",
      "objective": "تنظيم مهمة Bash دورية مع تسجيل النتائج والتحقق من كود الخروج ومنع التداخل غير المقصود.",
      "explanation": [
        "يمكن تشغيل سكربتات دورية عبر cron في أنظمة كثيرة، لكن بيئة cron تختلف عن جلسة الطرفية التفاعلية؛ فقد يكون PATH محدودًا ومجلد العمل مختلفًا ولا تُحمّل ملفات إعداد المستخدم المعتادة. استخدم مسارات واضحة وبيئة محددة.",
        "اجعل المهمة قابلة للتكرار دون آثار جانبية غير متوقعة، وحدد مكانًا معروفًا لسجلات التنفيذ. افصل stdout عن stderr عند الحاجة، وسجل وقت بدء المهمة ونهايتها وكود الخروج حتى يمكن تشخيص الفشل.",
        "إذا كانت المهمة لا يجب أن تعمل بالتوازي مع نسخة سابقة، استخدم آلية قفل مناسبة مثل flock عندما تكون متاحة. اختبر السكربت يدويًا ببيئة مشابهة للجدولة قبل تفعيل التشغيل الدوري، ولا تعتمد على مهمة مجدولة لتغيير ملفات حساسة بلا مراجعة."
      ],
      "codeLabel": "daily-report.sh",
      "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nLOG_DIR=\"${HOME}/.local/state/course-report\"\nmkdir -p \"$LOG_DIR\"\nLOG_FILE=\"$LOG_DIR/run.log\"\n\n{\n  printf '[%s] report started\\n' \"$(date -Is)\"\n  printf 'Project files: '\n  find \"$HOME/projects\" -maxdepth 1 -type f | wc -l\n  printf '[%s] report completed\\n' \"$(date -Is)\"\n} >> \"$LOG_FILE\" 2>&1",
      "keyPoints": [
        "cron قد يستخدم PATH ومجلد عمل مختلفين عن الطرفية.",
        "سجل وقت التنفيذ والنتيجة لتسهيل التشخيص.",
        "استخدم قفلًا عندما يمنع التصميم تداخل نسختين من المهمة."
      ],
      "exercise": "أنشئ تقريرًا بسيطًا يسجل عدد ملفات مشروع تدريبي ووقت التنفيذ، ثم اختبره يدويًا.",
      "quiz": {
        "question": "ما أحد أسباب فشل سكربت داخل cron رغم نجاحه يدويًا؟",
        "options": [
          "اختلاف PATH أو مجلد العمل والبيئة",
          "cron يمنع تشغيل Bash",
          "الأوامر لا تقبل مسارات مطلقة"
        ],
        "answer": 0,
        "explanation": "بيئة cron غالبًا أقل من البيئة التفاعلية؛ لذلك يجب تحديد المسارات والبيئة التي يحتاج إليها السكربت."
      },
      "moduleId": "bash-m7",
      "stage": "مشروع",
      "practiceTasks": [
        {
          "title": "تمرين موجّه",
          "brief": "أنشئ تقريرًا يسجل وقت التنفيذ وملخصًا عن مجلد تجريبي.",
          "acceptance": [
            "المسارات معرّفة بوضوح.",
            "تُسجل رسائل stdout وstderr حسب الحاجة.",
            "ينتهي السكربت بكود مناسب عند الفشل."
          ]
        },
        {
          "title": "تطبيق مستقل",
          "brief": "اكتب خطة جدولة توضح البيئة والتوقيت والسجلات ومنع التداخل.",
          "acceptance": [
            "تشرح سبب اختلاف cron عن الطرفية التفاعلية.",
            "تحدد مسارات مطلقة أو PATH مناسبًا.",
            "تصف اختبارًا يدويًا وقفلًا عند الحاجة."
          ]
        }
      ],
      "commonMistakes": [
        "افتراض أن cron يرث PATH التفاعلي.",
        "إهمال تسجيل stderr وكود الخروج.",
        "تشغيل نسخ متداخلة من مهمة غير مصممة لذلك."
      ]
    }
  ]
}
