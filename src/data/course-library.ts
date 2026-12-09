export type CourseModule = {
  id: string
  title: string
  objective: string
  topics: string[]
}

export type CourseReference = {
  title: string
  publisher: string
  url: string
  role: string
}

export type CourseLibraryEntry = {
  courseId: string
  references: CourseReference[]
  modules: CourseModule[]
}

export const courseLibrary: CourseLibraryEntry[] = [
  {
    courseId: 'html',
    references: [
      { title: 'Structuring content with HTML', publisher: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content', role: 'المصدر التعليمي الأساسي لبنية المستند والعناصر الدلالية.' },
      { title: 'HTML Living Standard', publisher: 'WHATWG', url: 'https://html.spec.whatwg.org/', role: 'مرجع معياري لسلوك HTML والعناصر والسمات.' }
    ],
    modules: [
      { id: 'html-m1', title: 'أساسيات الويب وبنية المستند', objective: 'فهم دور HTML وكيف يحلل المتصفح المستند.', topics: ['كيف يعمل المتصفح ويحوّل HTML إلى DOM', 'DOCTYPE وhtml وhead وbody', 'UTF-8 وlang وdir وviewport', 'العناصر والسمات والقيم', 'العناصر الدلالية Semantic HTML'] },
      { id: 'html-m2', title: 'النصوص والروابط والوسائط', objective: 'إنشاء محتوى منظم وروابط وصور ووسائط يمكن الوصول إليها.', topics: ['العناوين والفقرات والتأكيد والاقتباسات', 'الروابط النسبية والمطلقة وأهدافها', 'الصور وalt وأحجام الصور', 'الصوت والفيديو ووسائل التضمين', 'المسارات والموارد وأخطاء التحميل'] },
      { id: 'html-m3', title: 'القوائم والجداول', objective: 'تمثيل البيانات والعلاقات بصورة دلالية صحيحة.', topics: ['القوائم المرتبة وغير المرتبة وقوائم الوصف', 'بناء الجداول والصفوف والخلايا', 'caption وthead وtbody وtfoot', 'ربط رؤوس الجدول بالخلايا', 'متى نستخدم جدولًا ومتى نستخدم قائمة'] },
      { id: 'html-m4', title: 'النماذج وإدخال البيانات', objective: 'بناء نماذج قابلة للاستخدام والتحقق الأساسي من البيانات.', topics: ['form وaction وmethod', 'label وinput وربط التسمية بالحقل', 'أنواع input وخصائص required وpattern', 'select وtextarea وbutton', 'التحقق الأصلي ورسائل الخطأ وتجربة لوحة المفاتيح'] },
      { id: 'html-m5', title: 'إتاحة الوصول ومحركات البحث', objective: 'تحسين قابلية الاستخدام والفهم الآلي للمحتوى.', topics: ['ترتيب العناوين ومعنى landmarks', 'Accessible names وalt والنصوص البديلة', 'التركيز والتنقل بلوحة المفاتيح', 'العناوين والوصف والبيانات الوصفية', 'فحص HTML واكتشاف أخطاء الدلالات'] },
      { id: 'html-m6', title: 'مشروع HTML متكامل', objective: 'بناء موقع متعدد الأقسام مع نموذج ومحتوى دلالي.', topics: ['تحليل المتطلبات ورسم هيكل الصفحات', 'إنشاء صفحة رئيسية وصفحة تفاصيل', 'إضافة نموذج تواصل يمكن الوصول إليه', 'فحص الروابط والصور والبنية', 'مراجعة نهائية وقائمة تحقق للنشر'] }
    ]
  },
  {
    courseId: 'css',
    references: [
      { title: 'CSS Styling Basics', publisher: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics', role: 'شرح أساسي للتنسيق والمحددات والقيم.' },
      { title: 'CSS Layout', publisher: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout', role: 'مرجع التخطيط المتجاوب وFlexbox وGrid.' }
    ],
    modules: [
      { id: 'css-m1', title: 'قواعد CSS والـ Cascade', objective: 'فهم كيفية اختيار القواعد وحسم التعارض بينها.', topics: ['ربط CSS داخلية وخارجية وinline', 'Selectors للعناصر وclass وid', 'Specificity وترتيب المصدر والوراثة', 'Cascade layers و!important', 'Pseudo-classes وPseudo-elements'] },
      { id: 'css-m2', title: 'القيم والألوان والطباعة', objective: 'اختيار قيم مرنة وبناء نظام بصري متناسق.', topics: ['الألوان بصيغ HEX وRGB وHSL', 'الوحدات px وrem وem و% وvw', 'الخطوط وfont loading وline-height', 'الخلفيات والحدود والظلال', 'Custom Properties ومتغيرات التصميم'] },
      { id: 'css-m3', title: 'Box Model وتدفق الصفحة', objective: 'التحكم في المساحات والأبعاد وسلوك العناصر.', topics: ['content وpadding وborder وmargin', 'box-sizing وقياس العرض والارتفاع', 'display وnormal flow', 'overflow وvisibility', 'position وz-index وسياقات التكديس'] },
      { id: 'css-m4', title: 'Flexbox وGrid', objective: 'بناء تخطيطات مرنة من عمود واحد إلى شبكات معقدة.', topics: ['محاور Flexbox والمحاذاة والتوزيع', 'flex-basis وgrow وshrink وwrap', 'Grid tracks وrepeat وfr', 'grid-template-areas وplacement', 'اختيار Flexbox أو Grid حسب المشكلة'] },
      { id: 'css-m5', title: 'التصميم المتجاوب والحركة', objective: 'إنشاء واجهات تعمل على أحجام شاشات مختلفة دون كسر المحتوى.', topics: ['Mobile-first وmedia queries', 'min/max/clamp والتخطيط السائل', 'Container queries ومتى تفيد', 'Transitions وTransforms وAnimations', 'prefers-reduced-motion والأداء'] },
      { id: 'css-m6', title: 'هندسة CSS ومشروع واجهة', objective: 'تنظيم الأنماط وبناء واجهة قابلة للصيانة.', topics: ['تسمية الأصناف ومنهجيات التنظيم', 'تقسيم المكونات وتجنب التكرار', 'حالات hover وfocus وdisabled', 'دعم RTL وإتاحة الوصول', 'مشروع لوحة تحكم متجاوبة وفحصها'] }
    ]
  },
  {
    courseId: 'javascript',
    references: [
      { title: 'JavaScript Guide', publisher: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', role: 'الدليل التعليمي الأساسي للغة من القواعد إلى الموضوعات المتقدمة.' },
      { title: 'Eloquent JavaScript', publisher: 'Marijn Haverbeke', url: 'https://eloquentjavascript.net/', role: 'كتاب مجاني مفتوح للتفكير البرمجي وبناء البرامج.' }
    ],
    modules: [
      { id: 'js-m1', title: 'القواعد والأنواع والمتغيرات', objective: 'فهم تنفيذ JavaScript والقيم والتحويلات.', topics: ['كيف يعمل JavaScript داخل بيئة المتصفح', 'let وconst وscope وhoisting', 'Primitive values وObjects', 'التحويل الصريح والضمني والمقارنة', 'truthy وfalsy وnull وundefined'] },
      { id: 'js-m2', title: 'التحكم والتكرار', objective: 'كتابة منطق متفرع وحلقات يمكن التنبؤ بها.', topics: ['if وelse وswitch', 'for وwhile وdo while', 'break وcontinue', 'عامل المقارنة الصارمة', 'تصميم شروط واضحة وتجنب التعقيد'] },
      { id: 'js-m3', title: 'الدوال والنطاق والإغلاق', objective: 'تقسيم المنطق إلى وحدات قابلة لإعادة الاستخدام.', topics: ['Function declarations وexpressions', 'Parameters وreturn وdefault values', 'Arrow functions وthis', 'Lexical scope وclosures', 'Higher-order functions وcallbacks'] },
      { id: 'js-m4', title: 'المصفوفات والكائنات', objective: 'تمثيل البيانات وتحويلها بطرق آمنة وواضحة.', topics: ['Array methods map وfilter وreduce', 'Objects وproperty access وdestructuring', 'Spread وrest وoptional chaining', 'Map وSet وطرق اختيار البنية', 'نسخ البيانات والفرق بين shallow وdeep'] },
      { id: 'js-m5', title: 'DOM والأحداث والمتصفح', objective: 'ربط البرنامج بواجهة الويب والتعامل مع المستخدم.', topics: ['DOM tree والبحث عن العناصر', 'إنشاء وتعديل وحذف العناصر', 'Event listeners وevent bubbling', 'Forms وvalidation وpreventDefault', 'التخزين المحلي وواجهات المتصفح'] },
      { id: 'js-m6', title: 'البرمجة غير المتزامنة', objective: 'فهم المهام غير المتزامنة والتعامل مع الشبكة.', topics: ['Call stack وevent loop بصورة مفاهيمية', 'Promises وحالاتها', 'async وawait ومعالجة الأخطاء', 'Fetch وHTTP وJSON', 'AbortController والمهلات وإدارة التحميل'] },
      { id: 'js-m7', title: 'الوحدات والاختبار والجودة', objective: 'تنظيم مشروع حقيقي والتحقق من سلوكه.', topics: ['ES Modules وimport وexport', 'npm وpackage.json', 'الأخطاء وtry/catch وأدوات المطور', 'اختبارات الوحدات ومبادئ test cases', 'الأمان: DOM injection وقيود الثقة بالمدخلات'] },
      { id: 'js-m8', title: 'مشروع JavaScript متكامل', objective: 'بناء تطبيق تفاعلي منظم مع تخزين واختبارات.', topics: ['تحويل المتطلبات إلى وحدات', 'إدارة الحالة والواجهة', 'التعامل مع البيانات والأخطاء', 'إضافة اختبارات للحالات الأساسية والحدية', 'مراجعة الأداء وإتاحة الوصول'] }
    ]
  },
  {
    courseId: 'typescript',
    references: [
      { title: 'The TypeScript Handbook', publisher: 'TypeScript Team', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', role: 'المرجع الأساسي لنظام الأنواع وأدوات اللغة.' },
      { title: 'TypeScript for JavaScript Programmers', publisher: 'TypeScript Team', url: 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html', role: 'جسر من JavaScript إلى TypeScript.' }
    ],
    modules: [
      { id: 'ts-m1', title: 'التهيئة ونظام الأنواع', objective: 'فهم دور TypeScript قبل التشغيل وإعداد مشروع صحيح.', topics: ['TypeScript كفاحص ساكن وليس runtime validator', 'tsconfig وstrict mode', 'Type inference وannotations', 'Primitive وarray وtuple types', 'any وunknown وnever وvoid'] },
      { id: 'ts-m2', title: 'Union وNarrowing', objective: 'تمثيل الاحتمالات وتضييق النوع بناءً على الفحص.', topics: ['Union وintersection types', 'Literal types وdiscriminated unions', 'typeof وin وinstanceof guards', 'Control-flow analysis', 'Exhaustiveness checking باستخدام never'] },
      { id: 'ts-m3', title: 'الكائنات والواجهات والدوال', objective: 'تصميم عقود بيانات ودوال واضحة.', topics: ['Object types وoptional properties', 'type aliases وinterfaces', 'Function types وoverloads', 'readonly وindex signatures', 'Structural typing وcompatibility'] },
      { id: 'ts-m4', title: 'Generics ومعالجة الأنواع', objective: 'كتابة مكونات ودوال قابلة لإعادة الاستخدام دون فقدان الدقة.', topics: ['Generic functions وconstraints', 'Generic interfaces وclasses', 'keyof وtypeof وindexed access', 'Conditional وmapped types', 'Utility types الشائعة'] },
      { id: 'ts-m5', title: 'Classes وModules', objective: 'تنظيم التطبيقات متعددة الملفات وتحديد واجهاتها.', topics: ['Classes وaccess modifiers', 'implements وabstract classes', 'ES Modules وmodule resolution', 'Declaration files وtype packages', 'Interop مع JavaScript libraries'] },
      { id: 'ts-m6', title: 'تطبيق عملي وجودة الأنواع', objective: 'تطبيق strict typing في مشروع قابل للصيانة.', topics: ['Typing للبيانات القادمة من API', 'Runtime validation باستخدام schema patterns', 'أخطاء الأنواع الشائعة', 'اختبار الدوال والواجهات', 'مشروع TypeScript متكامل وإعداد build'] }
    ]
  },
  {
    courseId: 'python',
    references: [
      { title: 'The Python Tutorial', publisher: 'Python Software Foundation', url: 'https://docs.python.org/3/tutorial/', role: 'الدليل الرسمي للتراكيب الأساسية والوحدات والاستثناءات والكائنات.' },
      { title: 'Think Python', publisher: 'Allen B. Downey', url: 'https://allendowney.github.io/ThinkPython/', role: 'كتاب مفتوح لتعلم التفكير الحاسوبي وبناء البرامج تدريجيًا.' }
    ],
    modules: [
      { id: 'py-m1', title: 'اللغة والبيئة والأنواع', objective: 'فهم تشغيل Python والقيم والمتغيرات.', topics: ['المفسر وملفات .py وREPL', 'المتغيرات وقواعد الأسماء', 'int وfloat وstr وbool وNone', 'العمليات والتحويلات والتنسيق', 'indentation وPEP 8'] },
      { id: 'py-m2', title: 'الشروط والحلقات', objective: 'بناء منطق القرار والتكرار.', topics: ['if وelif وelse', 'for وwhile وrange', 'break وcontinue وpass', 'Membership وidentity comparisons', 'Comprehensions للمبتدئين'] },
      { id: 'py-m3', title: 'الدوال وتصميم البرامج', objective: 'تقسيم البرنامج إلى وحدات واضحة.', topics: ['def وreturn وdocstrings', 'Parameters وkeyword arguments', 'Default arguments ومخاطر mutable defaults', 'Scope وLEGB', 'Lambda وfunctions as values'] },
      { id: 'py-m4', title: 'هياكل البيانات', objective: 'اختيار البنية المناسبة للبيانات.', topics: ['Strings وslicing', 'Lists وtuples', 'Dictionaries وsets', 'Comprehensions', 'النسخ والمراجع وقابلية التغيير'] },
      { id: 'py-m5', title: 'الوحدات والملفات والاستثناءات', objective: 'تنظيم المشروع والتعامل مع المدخلات والملفات.', topics: ['import وmodules وpackages', 'قراءة وكتابة الملفات باستخدام with', 'Paths وpathlib', 'Exceptions وtry/except/finally', 'إنشاء استثناءات ورسائل خطأ مفيدة'] },
      { id: 'py-m6', title: 'البرمجة الكائنية', objective: 'تمثيل البيانات والسلوك داخل أصناف.', topics: ['Classes وinstances وself', 'Attributes وmethods وconstructors', 'Inheritance وcomposition', 'Properties وdataclasses', 'مبادئ تصميم OOP'] },
      { id: 'py-m7', title: 'الأدوات والاختبار والبيئات', objective: 'إنشاء بيئة مشروع قابلة للتكرار والاختبار.', topics: ['venv وpip', 'requirements وdependency management', 'unittest وpytest concepts', 'Logging وdebugging', 'Type hints وmypy concepts'] },
      { id: 'py-m8', title: 'مشاريع Python', objective: 'بناء تطبيقات صغيرة منظمة من المتطلبات حتى الاختبار.', topics: ['تطبيق سطر أوامر', 'معالجة ملفات CSV وJSON', 'استهلاك API مع مهلات ومعالجة أخطاء', 'تقسيم المشروع إلى packages', 'اختبار الحالات الطبيعية والحدية'] }
    ]
  },
  {
    courseId: 'java',
    references: [
      { title: 'Learn Java', publisher: 'Dev.java', url: 'https://dev.java/learn/', role: 'المسار الحديث لتعلم Java وJDK واللغة وواجهات البرمجة.' },
      { title: 'The Java Tutorials', publisher: 'Oracle', url: 'https://docs.oracle.com/javase/tutorial/', role: 'مرجع تعليمي منظم للمفاهيم الأساسية وOOP وCollections؛ بعض مواده تستهدف JDK 8.' }
    ],
    modules: [
      { id: 'java-m1', title: 'JDK وJVM وبنية البرنامج', objective: 'فهم دورة ترجمة وتشغيل تطبيق Java.', topics: ['JDK وJRE وJVM والفرق بينها', 'ملف المصدر وbytecode', 'class وmain وpackage', 'javac وjava وJShell', 'أخطاء الترجمة والتشغيل'] },
      { id: 'java-m2', title: 'الأنواع والتحكم', objective: 'استخدام الأنواع والعوامل وتدفق التنفيذ.', topics: ['Primitive types وString', 'Variables وconstants وcasting', 'Operators وexpressions', 'if وswitch expressions', 'for وwhile وenhanced for'] },
      { id: 'java-m3', title: 'الدوال والمصفوفات والنصوص', objective: 'تقسيم المنطق والتعامل مع مجموعات البيانات.', topics: ['Methods وparameters وreturn', 'Overloading وvarargs', 'Arrays متعددة الأبعاد', 'String وStringBuilder', 'نطاق المتغيرات وstack frames مفاهيميًا'] },
      { id: 'java-m4', title: 'OOP بعمق', objective: 'تصميم أصناف وعلاقاتها بطريقة صحيحة.', topics: ['Classes وobjects وconstructors', 'Encapsulation وaccess modifiers', 'Inheritance وpolymorphism', 'Abstract classes وinterfaces', 'Composition وrecords وenums'] },
      { id: 'java-m5', title: 'Collections وGenerics', objective: 'اختيار مجموعات مناسبة مع ضمان نوعي.', topics: ['List وSet وMap', 'ArrayList وHashSet وHashMap', 'Iterators وenhanced for', 'Generics وwildcards basics', 'equals وhashCode وComparable'] },
      { id: 'java-m6', title: 'الاستثناءات وI/O والملفات', objective: 'بناء برامج تتعامل مع الفشل والملفات.', topics: ['Exception hierarchy', 'checked وunchecked exceptions', 'try-with-resources', 'Files وPath وstreams', 'Serialization concepts وتحذيراتها'] },
      { id: 'java-m7', title: 'Lambdas وStreams والتزامن', objective: 'كتابة معالجة بيانات حديثة وفهم التزامن.', topics: ['Functional interfaces وlambdas', 'Stream pipeline وcollectors', 'Optional ومتى يستخدم', 'Threads وExecutors basics', 'Race conditions وsynchronization'] },
      { id: 'java-m8', title: 'مشروع Java وجودة الكود', objective: 'تنظيم مشروع JDK حديث واختباره.', topics: ['هيكل مشروع وbuild tool concepts', 'JUnit concepts واختبارات الوحدات', 'Logging وdebugging', 'API design وimmutability', 'مشروع تطبيقي ومراجعة الجودة'] }
    ]
  },
  {
    courseId: 'kotlin',
    references: [
      { title: 'Kotlin Documentation', publisher: 'JetBrains', url: 'https://kotlinlang.org/docs/home.html', role: 'المرجع الرسمي للغة والأساسيات وOOP والـ coroutines.' },
      { title: 'Kotlin Tour', publisher: 'JetBrains', url: 'https://kotlinlang.org/docs/kotlin-tour-welcome.html', role: 'مسار تفاعلي للأساسيات مع تمارين.' }
    ],
    modules: [
      { id: 'kt-m1', title: 'الأساسيات وبنية البرنامج', objective: 'فهم صياغة Kotlin وأنواعها وطريقة تشغيلها.', topics: ['val وvar وtype inference', 'Primitive-like types وString templates', 'التعبيرات والعبارات', 'if وwhen وloops', 'Ranges وcollections basics'] },
      { id: 'kt-m2', title: 'Null Safety', objective: 'تمثيل القيم الاختيارية والتعامل معها بأمان.', topics: ['Nullable وnon-nullable types', 'Safe call وElvis operator', 'Not-null assertion ومخاطره', 'Smart casts', 'let وscope functions دون إفراط'] },
      { id: 'kt-m3', title: 'الدوال والبرمجة الوظيفية', objective: 'كتابة دوال مرنة والتعامل مع lambdas.', topics: ['Named وdefault arguments', 'Single-expression functions', 'Extension functions', 'Lambdas وhigher-order functions', 'Inline وreified concepts'] },
      { id: 'kt-m4', title: 'Classes وواجهات البيانات', objective: 'تصميم أنواع وواجهات idiomatic.', topics: ['Classes وconstructors', 'Data وsealed وenum classes', 'Objects وcompanion objects', 'Interfaces وdelegation', 'Generics وvariance'] },
      { id: 'kt-m5', title: 'Collections وSequences', objective: 'معالجة البيانات والتحكم في التقييم.', topics: ['List وSet وMap', 'map وfilter وfold وgroupBy', 'Mutable مقابل immutable interfaces', 'Sequences والتقييم الكسول', 'Equality وcopy semantics'] },
      { id: 'kt-m6', title: 'Coroutines والتزامن', objective: 'فهم العمل غير المتزامن وإدارة الإلغاء.', topics: ['Suspend functions', 'Coroutine builders وscopes', 'Dispatchers وstructured concurrency', 'Cancellation وtimeouts', 'Flow وStateFlow concepts'] },
      { id: 'kt-m7', title: 'المشاريع والاختبارات', objective: 'تنظيم Kotlin عبر Gradle واختبار الكود.', topics: ['Packages وimports', 'Gradle project structure', 'Unit testing concepts', 'Exceptions وResult patterns', 'مشروع Kotlin console أو library'] },
      { id: 'kt-m8', title: 'Kotlin على Android', objective: 'ربط اللغة بمفاهيم تطبيقات Android دون خلط اللغة بالإطار.', topics: ['دور Kotlin داخل Android', 'التعامل مع lifecycle concepts', 'State وUI state basics', 'Data layer وrepository patterns', 'مشروع Android تمهيدي'] }
    ]
  },
  {
    courseId: 'cpp',
    references: [
      { title: 'Learn C++', publisher: 'LearnCpp.com', url: 'https://www.learncpp.com/', role: 'كتاب/دورة مجانية مفصلة من الإعداد إلى اللغة الحديثة وSTL.' },
      { title: 'C++ Reference', publisher: 'cppreference', url: 'https://en.cppreference.com/w/cpp', role: 'مرجع تفصيلي للغة والمكتبة القياسية.' }
    ],
    modules: [
      { id: 'cpp-m1', title: 'بيئة البناء وبنية البرنامج', objective: 'فهم compiler وlinker وبناء أول برنامج.', topics: ['Source code وcompiler وlinker', 'main وheaders وiostream', 'Build configurations وC++ standards', 'Warnings وerrors', 'Undefined behavior ومفهومه'] },
      { id: 'cpp-m2', title: 'المتغيرات والأنواع والتعبيرات', objective: 'اختيار أنواع مناسبة وفهم التحويلات.', topics: ['Initialization وassignment', 'Integer وfloating وbool وchar', 'const وconstexpr وauto', 'Operators وprecedence', 'Narrowing وstatic_cast'] },
      { id: 'cpp-m3', title: 'التحكم والدوال والملفات', objective: 'تقسيم البرنامج وتنظيم تنفيذه.', topics: ['if وswitch وloops', 'Functions وparameters وreturn', 'Pass by value وreference', 'Header/source files وODR', 'Namespaces وscope'] },
      { id: 'cpp-m4', title: 'المراجع والمؤشرات والذاكرة', objective: 'فهم الوصول إلى الذاكرة وتجنب أخطاء العمر.', topics: ['References وconst references', 'Pointers وnullptr', 'Stack وheap concepts', 'Dynamic allocation ولماذا نتجنب new اليدوي', 'RAII وsmart pointers'] },
      { id: 'cpp-m5', title: 'Classes وOOP', objective: 'تصميم أنواع تحافظ على invariants.', topics: ['Classes وaccess control', 'Constructors وdestructors', 'Copy وmove semantics', 'Inheritance وvirtual functions', 'Operator overloading وfriend'] },
      { id: 'cpp-m6', title: 'STL وTemplates', objective: 'الاستفادة من المكتبة القياسية والبرمجة العامة.', topics: ['vector وarray وstring', 'map وunordered_map وset', 'Iterators وalgorithms', 'Function templates وclass templates', 'Concepts basics'] },
      { id: 'cpp-m7', title: 'الاستثناءات والاختبار والأداء', objective: 'كتابة كود يمكن تشخيصه وقياسه.', topics: ['Exceptions وexception safety', 'Assertions وstatic_assert', 'Debugging وsanitizers concepts', 'Complexity وprofiling', 'Concurrency basics'] },
      { id: 'cpp-m8', title: 'مشروع C++ حديث', objective: 'بناء تطبيق متعدد الملفات باستخدام C++ حديثة.', topics: ['CMake وproject layout concepts', 'تقسيم الواجهات والتنفيذ', 'إدارة الموارد باستخدام RAII', 'اختبارات وحدات', 'مراجعة الأداء والسلامة'] }
    ]
  },
  {
    courseId: 'csharp',
    references: [
      { title: 'C# Guide', publisher: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/', role: 'المصدر الرسمي للغة وموضوعاتها ومراجعها.' },
      { title: 'C# fundamentals', publisher: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/', role: 'مدخل منظم إلى أساسيات C#.' }
    ],
    modules: [
      { id: 'cs-m1', title: 'بيئة .NET وبنية C#', objective: 'فهم SDK وruntime وبنية المشروع.', topics: ['.NET SDK وruntime وCLR', 'dotnet new وdotnet run', 'Top-level statements وMain', 'Namespaces وusing', 'Compilation وassemblies basics'] },
      { id: 'cs-m2', title: 'الأنواع والتحكم', objective: 'استخدام نظام الأنواع وتدفق التنفيذ.', topics: ['Value types وreference types', 'var وconst وreadonly', 'Operators وconversions', 'if وswitch expressions', 'Loops وpattern matching basics'] },
      { id: 'cs-m3', title: 'Methods وCollections', objective: 'بناء دوال والتعامل مع مجموعات بيانات.', topics: ['Methods وparameters وoverloads', 'ref وout وin concepts', 'Arrays وList وDictionary', 'Generics basics', 'Strings وinterpolation'] },
      { id: 'cs-m4', title: 'OOP وRecords', objective: 'تصميم أنواع قابلة للصيانة.', topics: ['Classes وconstructors', 'Encapsulation وproperties', 'Inheritance وinterfaces', 'Records وimmutability', 'Structs وenums'] },
      { id: 'cs-m5', title: 'LINQ وDelegates', objective: 'معالجة البيانات باستخدام abstractions حديثة.', topics: ['Delegates وevents', 'Lambda expressions', 'LINQ query وmethod syntax', 'Deferred execution', 'Nullable reference types'] },
      { id: 'cs-m6', title: 'الاستثناءات والملفات والبيانات', objective: 'التعامل مع I/O والأخطاء ومصادر البيانات.', topics: ['Exception handling', 'File وStream APIs', 'JSON serialization', 'Configuration وenvironment', 'Dependency management'] },
      { id: 'cs-m7', title: 'Async وTesting', objective: 'كتابة تطبيقات مستجيبة وقابلة للاختبار.', topics: ['Task وasync وawait', 'CancellationToken', 'Concurrency versus parallelism', 'Unit testing concepts', 'Logging وdebugging'] },
      { id: 'cs-m8', title: 'مشروع .NET متكامل', objective: 'إنشاء تطبيق منظم باستخدام .NET.', topics: ['Project structure وdependency injection', 'Separation of concerns', 'Validation وerror handling', 'Tests وconfiguration', 'مشروع تطبيقي ومراجعة'] }
    ]
  },
  {
    courseId: 'sql',
    references: [
      { title: 'PostgreSQL Tutorial', publisher: 'PostgreSQL Global Development Group', url: 'https://www.postgresql.org/docs/current/tutorial.html', role: 'تطبيق عملي للمفاهيم العلائقية وSQL وJOIN والتجميع والمعاملات.' },
      { title: 'The SQL Language', publisher: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/current/sql.html', role: 'مرجع أوسع للأوامر والأنواع والدوال.' }
    ],
    modules: [
      { id: 'sql-m1', title: 'قواعد البيانات والاستعلامات', objective: 'فهم الجداول والصفوف والأعمدة والاستعلام.', topics: ['Relational model وtables', 'SELECT وFROM وaliases', 'WHERE وcomparison operators', 'NULL وIS NULL وthree-valued logic', 'ORDER BY وLIMIT'] },
      { id: 'sql-m2', title: 'التصفية والتحويل والتجميع', objective: 'استخراج مؤشرات من البيانات.', topics: ['AND وOR وNOT وLIKE', 'IN وBETWEEN وCASE', 'Aggregate functions', 'GROUP BY وHAVING', 'التعامل مع التواريخ والنصوص'] },
      { id: 'sql-m3', title: 'تعديل البيانات وبنية الجداول', objective: 'إنشاء الجداول وتعديل البيانات بأمان.', topics: ['CREATE TABLE وأنواع البيانات', 'INSERT وUPDATE وDELETE', 'Constraints وNOT NULL وUNIQUE', 'Primary keys وForeign keys', 'Defaults وidentity columns'] },
      { id: 'sql-m4', title: 'العلاقات وJOIN', objective: 'ربط البيانات من جداول متعددة.', topics: ['One-to-one وone-to-many وmany-to-many', 'INNER JOIN وLEFT JOIN', 'Self joins وaliases', 'Subqueries وEXISTS', 'Set operations UNION وINTERSECT'] },
      { id: 'sql-m5', title: 'التصميم والتطبيع', objective: 'تصميم مخطط يقلل التكرار ويحافظ على الاتساق.', topics: ['Functional dependencies concepts', '1NF و2NF و3NF', 'Junction tables', 'Referential integrity', 'اختيار أنواع البيانات والمفاتيح'] },
      { id: 'sql-m6', title: 'المعاملات والفهارس', objective: 'فهم الاتساق والأداء.', topics: ['Transactions وCOMMIT وROLLBACK', 'ACID properties', 'Isolation levels concepts', 'Indexes وquery plans', 'متى يضر الفهرس بدل أن يفيد'] },
      { id: 'sql-m7', title: 'Views وCTEs وWindow Functions', objective: 'كتابة استعلامات متقدمة قابلة للقراءة.', topics: ['Views', 'Common Table Expressions', 'Recursive CTE concepts', 'Window functions وPARTITION BY', 'Ranking وrunning totals'] },
      { id: 'sql-m8', title: 'مشروع قاعدة بيانات', objective: 'تصميم قاعدة بيانات صغيرة وتحليل بياناتها.', topics: ['تحليل المتطلبات والعلاقات', 'رسم ERD وتحويله لجداول', 'كتابة القيود والاستعلامات', 'اختبار integrity وحالات NULL', 'مراجعة الأداء وشرح خطة التنفيذ'] }
    ]
  },
  {
    courseId: 'php',
    references: [
      { title: 'PHP Manual', publisher: 'PHP Documentation Group', url: 'https://www.php.net/manual/en/', role: 'المرجع الرسمي للغة وبيئة التشغيل والدوال والأمان.' },
      { title: 'PHP: A simple tutorial', publisher: 'PHP Manual', url: 'https://www.php.net/manual/en/tutorial.php', role: 'مسار تأسيسي لبنية PHP ودمجها مع HTML.' }
    ],
    modules: [
      { id: 'php-m1', title: 'بيئة PHP وبنية السكربت', objective: 'فهم تشغيل PHP داخل خادم الويب.', topics: ['PHP وserver-side execution', 'وسوم PHP وoutput', 'Variables وtypes وconstants', 'Strings وinterpolation', 'Strict typing basics'] },
      { id: 'php-m2', title: 'التحكم والدوال والمصفوفات', objective: 'بناء منطق قابل لإعادة الاستخدام.', topics: ['if وswitch وloops', 'Functions وtype declarations', 'Indexed وassociative arrays', 'Array functions', 'Scope وinclude وrequire'] },
      { id: 'php-m3', title: 'HTTP والنماذج', objective: 'استقبال مدخلات الويب والتحقق منها.', topics: ['Request وresponse lifecycle', 'GET وPOST وsuperglobals', 'Form validation وfilter_input', 'Headers وstatus codes', 'Redirects وoutput buffering basics'] },
      { id: 'php-m4', title: 'OOP وComposer', objective: 'تنظيم التطبيق باستخدام الأصناف والحزم.', topics: ['Classes وobjects وvisibility', 'Inheritance وinterfaces وtraits', 'Namespaces وautoloading', 'Composer وdependencies', 'Exceptions وtyped properties'] },
      { id: 'php-m5', title: 'قواعد البيانات وPDO', objective: 'التعامل مع قاعدة بيانات دون بناء استعلامات غير آمنة.', topics: ['PDO connections', 'Prepared statements', 'Transactions', 'Mapping rows to application data', 'Connection errors and configuration'] },
      { id: 'php-m6', title: 'الجلسات والأمان', objective: 'حماية بيانات المستخدم وتدفق الجلسات.', topics: ['Sessions وcookies', 'Password hashing وverification', 'Output escaping وXSS prevention', 'CSRF concepts and tokens', 'Authorization وsecure configuration'] },
      { id: 'php-m7', title: 'واجهات API والاختبارات', objective: 'بناء endpoint واضح واختبار سلوكه.', topics: ['JSON request وresponse', 'HTTP methods وstatus codes', 'Input validation and error format', 'Unit testing concepts', 'Logging and error handling'] },
      { id: 'php-m8', title: 'مشروع PHP متكامل', objective: 'إنشاء تطبيق CRUD صغير مع قاعدة بيانات.', topics: ['Project structure', 'Routing and separation of concerns', 'Forms and validation', 'PDO repository layer', 'Security review and tests'] }
    ]
  },
  {
    courseId: 'go',
    references: [
      { title: 'A Tour of Go', publisher: 'The Go Team', url: 'https://go.dev/tour/', role: 'دورة تفاعلية للأساسيات والأنواع والدوال والواجهات والتزامن.' },
      { title: 'Go Documentation and Tutorials', publisher: 'The Go Team', url: 'https://go.dev/doc/', role: 'المراجع الرسمية والوحدات والاختبار وأدوات اللغة.' }
    ],
    modules: [
      { id: 'go-m1', title: 'الحزم والأدوات والأنواع', objective: 'فهم بنية Go وتشغيل البرامج والوحدات.', topics: ['package main وfunc main', 'go run وgo build', 'go.mod وmodules', 'Variables وconstants وshort declarations', 'Basic types وzero values'] },
      { id: 'go-m2', title: 'التحكم والدوال', objective: 'كتابة منطق واضح ودوال ذات قيم متعددة.', topics: ['if وswitch وfor', 'Functions and multiple return values', 'Named results and variadic functions', 'Defer', 'Pointers basics'] },
      { id: 'go-m3', title: 'Structs وMethods وInterfaces', objective: 'تركيب أنواع وسلوكيات idiomatic.', topics: ['Structs and composite literals', 'Methods and pointer receivers', 'Interfaces and implicit implementation', 'Embedding and composition', 'Type assertions and switches'] },
      { id: 'go-m4', title: 'Collections وGenerics', objective: 'التعامل مع البيانات والمجموعات.', topics: ['Arrays وslices', 'Maps', 'append وcopy وslice internals', 'Generics and constraints', 'Sorting and standard library patterns'] },
      { id: 'go-m5', title: 'الأخطاء والملفات والشبكات', objective: 'بناء برامج تتعامل مع الفشل وعمليات I/O.', topics: ['error values and wrapping', 'errors.Is and errors.As', 'Files and io interfaces', 'JSON encoding and decoding', 'HTTP client and server basics'] },
      { id: 'go-m6', title: 'Goroutines وChannels', objective: 'فهم التزامن المنظم في Go.', topics: ['Goroutines', 'Channels and select', 'Buffered and unbuffered channels', 'Context and cancellation', 'Race conditions and synchronization'] },
      { id: 'go-m7', title: 'الاختبار والأدوات', objective: 'كتابة كود قابل للاختبار والتحليل.', topics: ['go test and table-driven tests', 'Benchmarks and profiling', 'Fuzzing basics', 'go vet and formatting', 'Modules and dependency hygiene'] },
      { id: 'go-m8', title: 'مشروع Go متكامل', objective: 'بناء خدمة أو أداة CLI منظمة.', topics: ['Project layout', 'Configuration and structured logging', 'HTTP handlers and validation', 'Graceful shutdown', 'Tests and documentation'] }
    ]
  },
  {
    courseId: 'rust',
    references: [
      { title: 'The Rust Programming Language', publisher: 'Rust Project', url: 'https://doc.rust-lang.org/book/', role: 'الكتاب الرسمي لتعلم اللغة والملكية والأنواع والتزامن.' },
      { title: 'Rust by Example', publisher: 'Rust Project', url: 'https://doc.rust-lang.org/rust-by-example/', role: 'أمثلة عملية قابلة للتجربة لمفاهيم اللغة.' }
    ],
    modules: [
      { id: 'rust-m1', title: 'Cargo وبنية Rust', objective: 'إنشاء مشروع وفهم دورة البناء.', topics: ['rustc وCargo', 'cargo new وcargo run', 'Crates وmodules', 'Variables وmutability', 'Scalar and compound types'] },
      { id: 'rust-m2', title: 'Ownership وBorrowing', objective: 'فهم قواعد الذاكرة التي يفرضها المترجم.', topics: ['Ownership rules', 'Move semantics and Copy', 'References and borrowing', 'Mutable references and aliasing rules', 'Slices and string slices'] },
      { id: 'rust-m3', title: 'Structs وEnums وPattern Matching', objective: 'نمذجة البيانات والتفرع الآمن.', topics: ['Structs and methods', 'Enums and Option', 'match and exhaustive patterns', 'if let and let else', 'Destructuring'] },
      { id: 'rust-m4', title: 'Collections وStrings', objective: 'التعامل مع بيانات ديناميكية وUTF-8.', topics: ['Vec<T>', 'String and &str', 'HashMap', 'Iterators and ownership', 'Common collection transformations'] },
      { id: 'rust-m5', title: 'الأخطاء والأنواع العامة', objective: 'تصميم نتائج وأخطاء قابلة للتركيب.', topics: ['Result and ? operator', 'panic! versus recoverable errors', 'Generics and trait bounds', 'Traits and implementations', 'Lifetimes and annotations'] },
      { id: 'rust-m6', title: 'Modules وTesting وSmart Pointers', objective: 'تنظيم المشاريع وفهم إدارة الموارد المشتركة.', topics: ['Module system and visibility', 'Unit and integration tests', 'Box and heap allocation', 'Rc and Arc', 'RefCell and interior mutability'] },
      { id: 'rust-m7', title: 'Concurrency وAsync', objective: 'فهم مشاركة البيانات والتزامن.', topics: ['Send and Sync concepts', 'Threads and message passing', 'Mutex and Arc patterns', 'Async and await basics', 'Tasks and runtime concepts'] },
      { id: 'rust-m8', title: 'مشروع Rust', objective: 'بناء أداة CLI مع اختبارات ومعالجة أخطاء.', topics: ['Project structure and modules', 'Command-line arguments', 'File I/O and parsing', 'Error design and tests', 'Formatting, linting and documentation'] }
    ]
  },
  {
    courseId: 'bash',
    references: [
      { title: 'GNU Bash Reference Manual', publisher: 'GNU Project', url: 'https://www.gnu.org/software/bash/manual/bash.html', role: 'المرجع الرسمي لقواعد Bash والأوامر والتوسعات والتحكم.' },
      { title: 'The Linux Command Line', publisher: 'William Shotts', url: 'https://linuxcommand.org/tlcl.php', role: 'كتاب مجاني لفهم الطرفية والملفات والسكربتات.' }
    ],
    modules: [
      { id: 'bash-m1', title: 'الطرفية والأوامر والمسارات', objective: 'فهم shell وطريقة تشغيل الأوامر.', topics: ['Shell versus terminal', 'Commands and arguments', 'Absolute and relative paths', 'Quoting and escaping', 'Exit status and help pages'] },
      { id: 'bash-m2', title: 'المتغيرات والتوسعات', objective: 'إدارة القيم النصية والتوسعات بأمان.', topics: ['Variable assignment and expansion', 'Single versus double quotes', 'Command substitution', 'Parameter expansion', 'Arrays and positional parameters'] },
      { id: 'bash-m3', title: 'التحكم والتكرار', objective: 'بناء تدفق تنفيذ للمهام المتكررة.', topics: ['if and test expressions', 'case statements', 'for and while loops', 'break and continue', 'Functions and return status'] },
      { id: 'bash-m4', title: 'Streams وPipes', objective: 'ربط الأدوات ومعالجة المخرجات.', topics: ['stdin stdout stderr', 'Redirection and file descriptors', 'Pipelines and exit status', 'Here documents and here strings', 'grep sed awk concepts'] },
      { id: 'bash-m5', title: 'الملفات والعمليات والمهام', objective: 'أتمتة أعمال النظام بطريقة متوقعة.', topics: ['Globbing and find patterns', 'Process basics and signals', 'Temporary files and cleanup traps', 'Environment variables and PATH', 'Scheduling concepts and logs'] },
      { id: 'bash-m6', title: 'كتابة سكربتات أكثر أمانًا', objective: 'تقليل الأخطاء وحماية البيانات أثناء الأتمتة.', topics: ['Shebang and executable permissions', 'set -euo pipefail and its limits', 'Input validation and quoting', 'ShellCheck and linting', 'Safe handling of paths and temporary data'] },
      { id: 'bash-m7', title: 'مشروع أتمتة', objective: 'بناء سكربت موثق مع اختبارات بسيطة.', topics: ['Define inputs and outputs', 'Argument parsing', 'Logging and error messages', 'Dry-run and confirmation patterns', 'Testing in a temporary directory'] }
    ]
  }
]

export const courseLibraryById = Object.fromEntries(courseLibrary.map(entry => [entry.courseId, entry])) as Record<string, CourseLibraryEntry>
