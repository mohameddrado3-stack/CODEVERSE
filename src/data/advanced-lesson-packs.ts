import type { LanguageLesson } from './language-curriculum'

const lesson = (
  id: string, title: string, duration: string, objective: string,
  explanation: string[], codeLabel: string, code: string,
  keyPoints: string[], exercise: string, quiz: LanguageLesson['quiz'],
): LanguageLesson => ({ id, title, duration, objective, explanation, codeLabel, code, keyPoints, exercise, quiz })

export const advancedLessons: Record<string, LanguageLesson[]> = {
  html: [lesson('html-03','النماذج والتحقق من المدخلات','40 دقيقة','بناء نموذج دلالي والتحقق الأولي من البيانات قبل إرسالها.',[
    'النموذج form يجمع مدخلات المستخدم. تحدد action وجهة الإرسال، وتحدد method طريقة الطلب مثل GET أو POST. يجب أن يكون لكل حقل تسمية واضحة مرتبطة به باستخدام label وid.',
    'اختيار type المناسب يحسن لوحة المفاتيح والتحقق المبدئي. مثلًا email يطلب تنسيق بريد إلكتروني، وnumber للمدخلات العددية. خصائص required وmin وmax وmaxlength وpattern تضيف قيودًا أصلية.',
    'التحقق داخل المتصفح يحسن تجربة المستخدم لكنه ليس حدًا أمنيًا. يمكن تعديل الطلب خارج المتصفح، لذلك يجب على الخادم إعادة التحقق من كل قيمة قبل استخدامها أو تخزينها.'
  ],'contact.html','<form action="/contact" method="post">\n  <label for="name">الاسم</label>\n  <input id="name" name="name" type="text" required maxlength="60">\n\n  <label for="email">البريد الإلكتروني</label>\n  <input id="email" name="email" type="email" required>\n\n  <label for="message">الرسالة</label>\n  <textarea id="message" name="message" required minlength="10"></textarea>\n  <button type="submit">إرسال</button>\n</form>',[
    'name هو المفتاح الذي يرسل ضمن بيانات النموذج، وid يربط label بالحقل.','اختيار input type الصحيح يحسن التحقق ولوحة المفاتيح.','تحقق الخادم إلزامي حتى عند استخدام قيود HTML.'
  ],'أنشئ نموذج تسجيل يحتوي على الاسم والبريد وكلمة المرور وتاريخ الميلاد، واربط كل حقل بتسمية وأضف قيودًا مناسبة.',
  {question:'هل يكفي required في HTML لضمان أن البيانات المرسلة آمنة وصحيحة؟',options:['نعم، لا يمكن تجاوز التحقق','لا، يجب إعادة التحقق على الخادم','نعم بشرط استخدام POST'],answer:1,explanation:'يمكن تجاوز تحقق المتصفح؛ يجب أن يطبق الخادم قواعد التحقق والصلاحيات على كل طلب.'})],
  css: [lesson('css-03','Flexbox وGrid لبناء التخطيطات','45 دقيقة','اختيار نظام التخطيط المناسب وإنشاء واجهة مرنة ومتجاوبة.',[
    'Flexbox مناسب لتوزيع العناصر على محور رئيسي واحد: صف أو عمود. تحدد flex-direction اتجاه المحور، ويضبط justify-content التوزيع على المحور الرئيسي، بينما يضبط align-items المحاذاة على المحور المتعامد.',
    'CSS Grid مناسب لتخطيط ثنائي الأبعاد يضبط الصفوف والأعمدة معًا. يمكن تعريف الأعمدة باستخدام repeat وminmax، وتسمح وحدة fr بتوزيع المساحة المتبقية. استخدم Grid عندما تكون العلاقة بين الصفوف والأعمدة جزءًا من التصميم.',
    'لا تختَر Flexbox أو Grid بناءً على الموضة. اسأل: هل أوزع عناصر في اتجاه واحد أم أبني شبكة ثنائية الأبعاد؟ ثم اختبر التخطيط عند عرض ضيق، ولا تثبت أبعادًا تمنع المحتوى من الالتفاف.'
  ],'layout.css','.toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n\n.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}',[
    'Flexbox تخطيط أحادي البعد، وGrid تخطيط ثنائي الأبعاد.','gap ينشئ مسافة بين العناصر دون إضافة هوامش لكل عنصر.','minmax وauto-fit يساعدان في بناء شبكات مرنة.'
  ],'أنشئ شريط أدوات باستخدام Flexbox وشبكة بطاقات باستخدام Grid، ثم اختبرهما على عرض 360px.',
  {question:'أي اختيار يناسب شبكة بطاقات تتحكم في الصفوف والأعمدة معًا؟',options:['CSS Grid','text-align','font-weight'],answer:0,explanation:'Grid مصمم للتخطيط ثنائي الأبعاد، ويمكن تحديد مسارات الصفوف والأعمدة.'})],
  javascript: [lesson('javascript-03','الدوال والنطاق والـ Closures','42 دقيقة','إنشاء دوال قابلة لإعادة الاستخدام وفهم نطاق المتغيرات وعمرها.',[
    'الدالة وحدة تنفذ مهمة محددة. تستقبل parameters، وتعيد قيمة باستخدام return. إذا لم تنفذ return صريحة، تكون النتيجة undefined. يفضل أن تكون الدالة مركزة، وأن تستخدم أسماء توضح المدخلات والنتيجة.',
    'النطاق scope يحدد أين يمكن الوصول إلى المتغير. let وconst لهما نطاق كتلي، أما var فنطاقه دالة وقد يؤدي إلى سلوك مربك. المتغير المحلي أفضل من المتغير العام لأنه يقلل التداخل غير المقصود.',
    'الـ closure يحدث عندما تحتفظ دالة داخلية بإمكانية الوصول إلى متغيرات النطاق الخارجي حتى بعد انتهاء تنفيذ الدالة الخارجية. هذه الخاصية مفيدة لبناء حالة خاصة، لكنها تعني أيضًا أن المراجع المحتفظ بها قد تبقي بيانات في الذاكرة.'
  ],'functions.js','function createCounter(start = 0) {\n  let value = start;\n  return function increment() {\n    value += 1;\n    return value;\n  };\n}\n\nconst counter = createCounter(3);\nconsole.log(counter());\nconsole.log(counter());',[
    'return يحدد نتيجة استدعاء الدالة.','let وconst لهما block scope.','closure يحتفظ ببيئة النطاق الخارجي التي احتاجتها الدالة الداخلية.'
  ],'اكتب createMultiplier(factor) تعيد دالة تضرب أي رقم تستقبله في factor، ثم اختبرها بقيمتين.',
  {question:'لماذا تستمر دالة increment في الوصول إلى value؟',options:['بسبب closure الذي يحتفظ ببيئة الدالة الخارجية','لأن value متغير عالمي تلقائيًا','لأن JavaScript تمنع انتهاء الدوال'],answer:0,explanation:'الدالة الداخلية تحتفظ بمرجع إلى lexical environment الذي أُنشئت فيه.'})],
  typescript: [lesson('typescript-03','Interfaces وGenerics','45 دقيقة','وصف عقود الكائنات وكتابة دوال عامة تحافظ على معلومات النوع.',[
    'interface تصف شكل كائن: أسماء الخصائص وأنواعها وما إذا كانت اختيارية أو للقراءة فقط. Type alias يمكنه أيضًا وصف object type، لكنه يدعم unions وأنواعًا مركبة أخرى. الاختيار بينهما يعتمد على شكل التصميم وليس قاعدة أن أحدهما أفضل دائمًا.',
    'Generic يضيف معامل نوع إلى دالة أو واجهة أو صنف. بدل استخدام any وفقدان معلومات النوع، يمكنك أن تقول إن نوع المدخل هو T وإن الناتج يرتبط بـ T. هكذا يحافظ المترجم على العلاقة بين القيم.',
    'يمكن تقييد generic باستخدام extends عندما تحتاج إلى خصائص محددة. لا تضف generics لمجرد التعقيد؛ استخدمها عندما تجعل العلاقة النوعية أوضح وأكثر قابلية لإعادة الاستخدام.'
  ],'generics.ts','interface Box<T> {\n  value: T;\n}\n\nfunction first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconst nameBox: Box<string> = { value: "Mona" };\nconst firstScore = first<number>([90, 85]);',[
    'interface تصف عقدًا لبنية كائن.','Generics تحفظ نوع المدخل والمخرج بدل فقدانه إلى any.','extends يضع قيدًا على الأنواع المقبولة.'
  ],'اكتب دالة identity<T> تعيد القيمة نفسها، ثم اختبرها مع string وnumber وكائن.',
  {question:'ما الذي تكسبه عند استخدام T بدل any في دالة عامة؟',options:['الحفاظ على نوع المدخل في نوع المخرج','تحويل كل القيم إلى نصوص','تعطيل فحص المترجم'],answer:0,explanation:'Generic type parameter يحافظ على العلاقة النوعية بين المدخلات والمخرجات.'})],
  python: [lesson('python-03','القوائم والقواميس وComprehensions','45 دقيقة','اختيار بنية البيانات المناسبة وتحويل المجموعات بوضوح.',[
    'list مجموعة مرتبة قابلة للتغيير، وتناسب تخزين عناصر يمكن أن تتكرر. tuple تشبهها لكنها غير قابلة للتغيير بعد إنشائها. set تخزن عناصر فريدة وتناسب اختبار العضوية وإزالة التكرار.',
    'dict تربط مفتاحًا بقيمة. المفاتيح يجب أن تكون قابلة للتجزئة، والقاموس مناسب عندما تريد الوصول إلى البيانات باسم أو معرف بدل الاعتماد على موضع العنصر.',
    'Comprehensions طريقة موجزة لإنشاء قائمة أو مجموعة أو قاموس من iterable مع تحويل أو شرط. لا تجعلها معقدة؛ إذا احتوت تعبيرات متداخلة كثيرة فاستخدم حلقة عادية لتكون القراءة أسهل.'
  ],'collections.py','learners = [\n    {"name": "Ali", "score": 88},\n    {"name": "Mona", "score": 95},\n    {"name": "Omar", "score": 58},\n]\n\npassed_names = [\n    learner["name"] for learner in learners\n    if learner["score"] >= 60\n]\n\nscores_by_name = {\n    learner["name"]: learner["score"]\n    for learner in learners\n}\n\nprint(passed_names)\nprint(scores_by_name)',[
    'list مرتبة وقابلة للتغيير وتسمح بالتكرار.','set تضمن فرادة العناصر وفق قواعد التجزئة والمساواة.','dict تربط مفتاحًا بقيمة، وcomprehension تنشئ مجموعة جديدة.'
  ],'أنشئ قاموسًا يمثل منتجات وأسعارها، ثم أنشئ قائمة بأسماء المنتجات التي سعرها أقل من حد تختاره.',
  {question:'أي بنية تناسب تخزين اسم كل طالب وربطه بدرجته؟',options:['dict','set فقط','tuple فارغة'],answer:0,explanation:'القاموس يربط مفتاحًا مثل اسم الطالب بقيمة مثل الدرجة.'})],
  java: [lesson('java-03','Classes وObjects وEncapsulation','45 دقيقة','تصميم صنف يحمي حالته ويقدم عمليات واضحة للتعامل معها.',[
    'class قالب يصف حالة وسلوكًا، وobject نسخة فعلية من هذا القالب. الحقول تمثل الحالة، والطرق methods تمثل السلوك. constructor يهيئ الكائن عند إنشائه باستخدام new.',
    'Encapsulation تعني حماية تفاصيل الحالة الداخلية وتقديم واجهة واضحة. اجعل الحقول private عادة، ثم وفر methods مناسبة للتحقق من القيم قبل تعديلها. لا تجعل كل الحقول public لمجرد سهولة الوصول.',
    'كل كائن يملك حالته الخاصة. المتغير المحلي داخل method يختلف عن field، وstatic member يرتبط بالصنف نفسه لا بنسخة بعينها. افهم هذا الفرق قبل بناء علاقات بين الأصناف.'
  ],'BankAccount.java','public class BankAccount {\n    private int balance;\n\n    public BankAccount(int openingBalance) {\n        if (openingBalance < 0) {\n            throw new IllegalArgumentException("Invalid balance");\n        }\n        balance = openingBalance;\n    }\n\n    public void deposit(int amount) {\n        if (amount <= 0) throw new IllegalArgumentException();\n        balance += amount;\n    }\n\n    public int getBalance() {\n        return balance;\n    }\n}',[
    'constructor يهيئ الحالة عند إنشاء الكائن.','private يمنع الوصول المباشر من خارج الصنف.','تحقق من المدخلات داخل العمليات التي تغير الحالة.'
  ],'صمم class باسم Book يحتوي عنوانًا ومؤلفًا وعدد صفحات، واجعل عدد الصفحات لا يقبل قيمة سالبة.',
  {question:'ما الفائدة الأساسية من جعل field خاصًا private؟',options:['حماية الحالة والتحكم في طرق الوصول والتعديل','جعل البرنامج أسرع دائمًا','منع إنشاء كائنات من الصنف'],answer:0,explanation:'private يحد الوصول المباشر، فتستطيع الصنف فرض قواعد صحيحة على حالته.'})],
  kotlin: [lesson('kotlin-03','الدوال وData Classes','42 دقيقة','كتابة دوال واضحة واستخدام data class لتمثيل البيانات.',[
    'الدالة في Kotlin تعرف باستخدام fun، ويمكن تحديد أنواع المعاملات ونوع الإرجاع. يمكن استخدام named arguments لتوضيح معنى القيم عند الاستدعاء، وdefault arguments لتوفير قيم افتراضية دون overloads كثيرة.',
    'data class مناسبة لتمثيل بيانات تحمل قيمًا. تنشئ Kotlin تلقائيًا وظائف مثل toString وequals وhashCode وcopy اعتمادًا على خصائص primary constructor. هذا لا يعني أن كل class يجب أن تكون data class؛ اخترها عندما يكون الغرض الأساسي حمل البيانات.',
    'يمكن استخدام destructuring مع component functions التي توفرها data class، كما يمكن استخدام copy لإنشاء نسخة بتعديل بعض الحقول. إذا احتوت الكائنات على مراجع إلى قوائم قابلة للتغيير، فنسخ data class لا يجعل تلك القوائم deep copy.'
  ],'Learner.kt','data class Learner(\n    val name: String,\n    val completedLessons: Int = 0\n)\n\nfun progressLabel(learner: Learner): String {\n    return learner.name + ": " + learner.completedLessons + " lessons"\n}\n\nfun main() {\n    val learner = Learner("Mona", 4)\n    val updated = learner.copy(completedLessons = 5)\n    println(progressLabel(updated))\n}',[
    'fun تعرّف الدوال مع أنواع واضحة.','data class تولد وظائف مرتبطة بقيم خصائصها.','copy تنشئ نسخة سطحية مع إمكانية تغيير حقول محددة.'
  ],'أنشئ data class باسم Task لها title وisDone، واكتب دالة تعيد نسخة مكتملة باستخدام copy.',
  {question:'ما الذي تفعله copy في data class؟',options:['تنشئ نسخة من الكائن مع إمكانية تعديل خصائص محددة','تحول الكائن إلى JSON تلقائيًا','تحذف الكائن الأصلي'],answer:0,explanation:'copy تنشئ نسخة سطحية من كائن البيانات، ويمكن تمرير قيم جديدة لبعض خصائصه.'})],
  cpp: [lesson('cpp-03','الدوال والمراجع وتقسيم الملفات','45 دقيقة','إنشاء دوال واضحة وفهم تمرير القيم والمراجع.',[
    'الدالة تجمع مهمة في وحدة قابلة لإعادة الاستخدام. يحدد return type نوع النتيجة، وتحدد parameters المدخلات. إذا لم تعد الدالة قيمة فاستخدم void. اجعل أسماء الدوال تصف الفعل الذي تنفذه.',
    'التمرير بالقيمة ينشئ نسخة من المعامل. التمرير بالمرجع يسمح للدالة بالتعامل مع الكائن الأصلي. استخدم const reference عندما تحتاج قراءة كائن كبير دون نسخه ودون السماح بتعديله.',
    'في المشاريع متعددة الملفات، توضع التصريحات عادة في header وتوضع التعريفات في source file. تجنب تعريف المتغيرات العامة في headers دون قواعد صحيحة؛ واستخدم include guards أو pragma once لمنع تضمين الملف أكثر من مرة.'
  ],'functions.cpp','#include <iostream>\n#include <string>\n\nvoid printName(const std::string& name) {\n    std::cout << "Learner: " << name << "\\n";\n}\n\nint add(int left, int right) {\n    return left + right;\n}\n\nint main() {\n    const std::string name{"Mona"};\n    printName(name);\n    std::cout << add(4, 6) << "\\n";\n}',[
    'التمرير بالقيمة ينسخ المعامل.','const reference مناسب لقراءة كائن دون نسخه أو تعديله.','قسّم التصريحات والتعريفات بين headers وsource files.'
  ],'اكتب دالة تستقبل const vector<int>& وتعيد مجموع عناصرها دون تعديل المتجه الأصلي.',
  {question:'متى يكون const reference اختيارًا مناسبًا؟',options:['عند قراءة كائن كبير دون نسخه أو تعديله','عند الرغبة في حذف الكائن','عند تمرير قيمة منطقية فقط'],answer:0,explanation:'const reference تتجنب النسخ وتحمي الكائن من التعديل داخل الدالة.'})],
  csharp: [lesson('csharp-03','Methods وClasses وProperties','45 دقيقة','تقسيم المنطق إلى methods وتصميم class مع حالة محمية.',[
    'Method هي وظيفة مرتبطة بصنف أو كائن. يمكنها استقبال parameters وإرجاع قيمة. Overloading يسمح بأكثر من method بالاسم نفسه إذا اختلفت قائمة المعاملات، لكنه لا يعتمد على نوع الإرجاع وحده.',
    'Class تجمع البيانات والسلوك. Properties تقدم واجهة للوصول إلى الحالة باستخدام get وset أو init. يمكن وضع تحقق داخل setter أو استخدام constructor لضمان أن الكائن يبدأ بحالة صالحة.',
    'Encapsulation تمنع بقية البرنامج من تعديل الحالة بطريقة تكسر قواعدها. اجعل تفاصيل التنفيذ خاصة، وقدم عمليات صغيرة واضحة بدل إتاحة كل الحقول للجميع.'
  ],'Course.cs','public class Course\n{\n    public string Name { get; }\n    public int LessonCount { get; private set; }\n\n    public Course(string name)\n    {\n        Name = string.IsNullOrWhiteSpace(name)\n            ? throw new ArgumentException("Name is required")\n            : name;\n    }\n\n    public void AddLesson()\n    {\n        LessonCount++;\n    }\n}',[
    'Overloading يعتمد على اختلاف المعاملات.','Properties تضبط طريقة قراءة وتعديل الحالة.','Encapsulation تحمي invariants داخل الصنف.'
  ],'أنشئ class باسم Project يحتوي اسمًا وحالة، واجعل تغيير الحالة يتم عبر method تتحقق من القيمة الجديدة.',
  {question:'لماذا نجعل setter خاصًا أحيانًا؟',options:['حتى لا تتغير الحالة إلا عبر عمليات يضبطها الصنف','لإلغاء إمكانية قراءة الخاصية','لمنع إنشاء الصنف'],answer:0,explanation:'private set يسمح للصنف نفسه بتعديل القيمة بينما يمنع التعديل المباشر من الخارج.'})],
  sql: [lesson('sql-03','إنشاء الجداول وتعديل البيانات والعلاقات','45 دقيقة','إنشاء جدول بقيود صحيحة وإضافة البيانات وتعديلها.',[
    'CREATE TABLE يحدد الأعمدة وأنواعها والقيود. Primary key يميز كل صف، وNOT NULL يمنع غياب قيمة عمود، وUNIQUE يمنع تكرار القيمة وفق قواعد النظام. اختر أنواع البيانات بناءً على طبيعة القيم وليس على التخمين.',
    'INSERT يضيف صفوفًا، وUPDATE يعدل الصفوف المطابقة لشرط، وDELETE يحذف الصفوف المطابقة. نسيان WHERE في UPDATE أو DELETE قد يؤثر على كل الصفوف، لذلك راجع الشرط قبل التنفيذ واستخدم transaction عندما يكون ذلك مناسبًا.',
    'Foreign key يربط جدولًا بجدول آخر ويحافظ على referential integrity. العلاقة one-to-many تمثل غالبًا بمفتاح خارجي في جهة many. العلاقات many-to-many تحتاج عادة جدول ربط يحتوي مفتاحين خارجيين.'
  ],'schema.sql','CREATE TABLE courses (\n  id INTEGER PRIMARY KEY,\n  title TEXT NOT NULL UNIQUE\n);\n\nCREATE TABLE lessons (\n  id INTEGER PRIMARY KEY,\n  course_id INTEGER NOT NULL REFERENCES courses(id),\n  title TEXT NOT NULL\n);\n\nINSERT INTO courses (id, title)\nVALUES (1, \'Python Basics\');',[
    'القيود تحمي اتساق البيانات في قاعدة البيانات.','UPDATE وDELETE دون WHERE قد يؤثران على جميع الصفوف.','Foreign key يفرض صحة العلاقة بين الجداول.'
  ],'صمم جدولي departments وstudents بحيث ينتمي كل طالب إلى قسم واحد، ثم أضف بيانات تجريبية.',
  {question:'أين يوضع Foreign Key في علاقة one-to-many غالبًا؟',options:['في جدول جهة many','في جدول جهة one دائمًا','في كل قاعدة البيانات كقيمة عامة'],answer:0,explanation:'كل صف في جهة many يحمل عادة مفتاحًا خارجيًا يشير إلى صف الجهة one.'})],
  php: [lesson('php-03','الجلسات والأمان الأساسي','45 دقيقة','فهم الجلسات وحماية كلمات المرور ومخرجات HTML.',[
    'HTTP لا يحتفظ بحالة المستخدم تلقائيًا بين الطلبات. تستخدم PHP sessions لربط طلبات متعددة بمعرف جلسة، وتخزن بيانات الجلسة على الخادم. يجب تفعيل إعدادات cookies الآمنة واستخدام HTTPS في التطبيقات المنشورة.',
    'لا تخزن كلمة المرور كنص صريح ولا تستخدم hash سريعًا عامًا مثل MD5. استخدم password_hash لإنشاء hash مناسب لتخزين كلمات المرور، وpassword_verify للتحقق عند تسجيل الدخول. لا تخترع خوارزمية تخزين خاصة.',
    'الأمان يعتمد على السياق: ترميز المخرجات عند عرض نص داخل HTML، واستعلامات مجهزة لقاعدة البيانات، ورموز CSRF للطلبات الحساسة، والتحقق من صلاحيات المستخدم في الخادم. لا يكفي إخفاء زر أو صفحة في الواجهة.'
  ],'session-security.php','<?php\nsession_start();\n\nif (!isset($_SESSION["user_id"])) {\n    http_response_code(401);\n    exit("Authentication required");\n}\n\n$storedHash = password_hash("example-password", PASSWORD_DEFAULT);\n$isValid = password_verify("example-password", $storedHash);\n\necho $isValid ? "Verified" : "Invalid";',[
    'Session تربط طلبات المستخدم بسياق محفوظ على الخادم.','password_hash وpassword_verify هما الواجهتان المخصصتان لكلمات المرور.','التحقق من الصلاحيات يجب أن يحدث على الخادم في كل عملية حساسة.'
  ],'اكتب تدفقًا تعليميًا لتسجيل الدخول يتحقق من كلمة المرور باستخدام password_verify ولا يطبع كلمة المرور أو يخزنها كنص.',
  {question:'ما الدالة المستخدمة للتحقق من كلمة مرور مقابل hash محفوظ؟',options:['password_verify','md5','htmlspecialchars'],answer:0,explanation:'password_verify تقارن كلمة المرور المدخلة بالـ hash الذي أنشأته password_hash.'})],
  go: [lesson('go-03','Structs وMethods وInterfaces','45 دقيقة','نمذجة البيانات والسلوك باستخدام الأنواع المركبة والواجهات.',[
    'struct يجمع حقولًا مترابطة في نوع واحد. يمكن إنشاء قيمة باستخدام composite literal. اختر أسماء حقول واضحة، وحدد ما إذا كنت تحتاج إلى pointer أو value semantics عند تمرير القيمة.',
    'method هي دالة لها receiver. receiver بالقيمة يعمل على نسخة، أما pointer receiver فيستطيع تعديل الكائن الأصلي ويتجنب نسخ بعض القيم. يجب أن يكون اختيارك متسقًا مع حجم النوع وسلوكه.',
    'interface تصف مجموعة methods. النوع يحقق الواجهة ضمنيًا بمجرد امتلاكه تلك methods، دون كتابة implements. صمم الواجهات صغيرة قدر الإمكان، وغالبًا تكون الواجهة التي يحتاجها المستهلك أفضل من واجهة ضخمة يفرضها المنتج.'
  ],'learner.go','package main\n\nimport "fmt"\n\ntype Learner struct {\n    Name string\n    Completed int\n}\n\nfunc (l Learner) Summary() string {\n    return fmt.Sprintf("%s completed %d lessons", l.Name, l.Completed)\n}\n\ntype Summarizer interface {\n    Summary() string\n}\n\nfunc printSummary(item Summarizer) {\n    fmt.Println(item.Summary())\n}\n\nfunc main() {\n    learner := Learner{Name: "Mona", Completed: 4}\n    printSummary(learner)\n}',[
    'struct يجمع حقولًا مترابطة.','pointer receiver مناسب عندما تحتاج تعديل الأصل أو تجنب نسخ قيمة كبيرة.','الواجهات في Go تتحقق ضمنيًا عبر مجموعة methods.'
  ],'أنشئ struct باسم Task وmethod تكمل المهمة، ثم عرف interface صغيرة تسمح بطباعة ملخص أي عنصر.',
  {question:'كيف يحقق نوع في Go interface؟',options:['بامتلاك methods المطلوبة دون تصريح implements','بنسخ اسم الواجهة إلى struct','بتعريف متغير عالمي'],answer:0,explanation:'تطبيق الواجهة ضمني؛ تطابق مجموعة methods يكفي.'})],
  rust: [lesson('rust-03','Enums وOption وResult','45 دقيقة','تمثيل الحالات والغياب والأخطاء باستخدام أنواع Rust.',[
    'enum تنشئ نوعًا له عدة variants محددة. يمكن أن يحمل كل variant بيانات مختلفة، وهذا يسمح بتمثيل حالات البرنامج بوضوح بدل استخدام أرقام أو نصوص سحرية.',
    'Option<T> يمثل وجود قيمة Some(T) أو غيابها None. هذا يجعل احتمال غياب القيمة جزءًا من النوع، ويجبر الكود على التعامل مع الاحتمال بدل الاعتماد على null.',
    'Result<T, E> يمثل نجاحًا Ok(T) أو فشلًا Err(E). يمكن استخدام ? لإرجاع الخطأ إلى المستدعي عندما يكون نوع الخطأ متوافقًا. استخدم match عندما تحتاج إلى التعامل مع كل حالة بشكل صريح.'
  ],'result.rs','fn parse_score(input: &str) -> Result<u8, String> {\n    let value: u8 = input.parse()\n        .map_err(|_| "Score must be a number".to_string())?;\n\n    if value > 100 {\n        return Err("Score must be between 0 and 100".to_string());\n    }\n    Ok(value)\n}\n\nfn main() {\n    match parse_score("85") {\n        Ok(score) => println!("Score: {score}"),\n        Err(message) => println!("Error: {message}"),\n    }\n}',[
    'enum تمثل مجموعة حالات مغلقة.','Option تعبر عن وجود أو غياب قيمة.','Result تعبر عن نجاح أو فشل، و? تمرر الخطأ للأعلى.'
  ],'اكتب دالة تقسم رقمين وتعيد Result، مع Err واضح عند القسمة على صفر.',
  {question:'متى يكون Result<T, E> مناسبًا؟',options:['عندما قد تنجح العملية أو تفشل بسبب خطأ متوقع','عندما نريد تخزين لون فقط','عندما لا توجد أي قيمة'],answer:0,explanation:'Result يضع النجاح والفشل في نوع صريح يمكن التعامل معه باستخدام match أو ?.'})],
  bash: [lesson('bash-03','الشروط والحلقات والدوال','42 دقيقة','كتابة سكربتات تتحقق من الحالات وتكرر العمل بصورة منظمة.',[
    'تستخدم if مع أوامر الاختبار أو [[ expression ]] لفحص الملفات والنصوص والأرقام. في Bash، نتيجة الأمر هي exit status؛ الصفر يعني نجاحًا، وغير الصفر يعني فشلًا. لذلك يمكن استخدام أمر مباشرة كشرط.',
    'for تمر على قائمة قيم، وwhile تكرر ما دام الأمر أو الشرط ناجحًا. لا تخلط بين اختبار الأرقام واختبار النصوص؛ استخدم -eq و-lt للأعداد داخل test، واستخدم == لمقارنة النصوص داخل [[ ]].',
    'الدوال تجمع مجموعة أوامر باسم واحد. المتغيرات داخل Bash قد تكون عامة افتراضيًا؛ استخدم local داخل الدالة لتقليل التسرب إلى بقية السكربت. استخدم return لحالة خروج رقمية، واطبع البيانات المطلوبة عبر stdout.'
  ],'checks.sh','#!/usr/bin/env bash\nset -euo pipefail\n\ncheck_file() {\n  local file_path="$1"\n  if [[ -f "$file_path" ]]; then\n    printf "Found: %s\\n" "$file_path"\n    return 0\n  fi\n  printf "Missing: %s\\n" "$file_path" >&2\n  return 1\n}\n\nfor file_path in "$@"; do\n  if check_file "$file_path"; then\n    printf "Check passed\\n"\n  fi\ndone',[
    'exit status صفر يعني نجاح الأمر.','استخدم [[ ]] لفحوصات Bash النصية والمنطقية.','local يقلل تأثير متغيرات الدوال على بقية السكربت.'
  ],'اكتب دالة تستقبل رقمًا وتتحقق أنه موجب، ثم استخدم for لفحص مجموعة أرقام تجريبية.',
  {question:'ماذا تعني حالة خروج 0 في Bash غالبًا؟',options:['نجاح الأمر','فشل الأمر دائمًا','إعادة تشغيل الطرفية'],answer:0,explanation:'اتفاقية Unix تجعل 0 نجاحًا، وأي قيمة غير صفرية تشير عادة إلى فشل أو حالة خاصة.'})]
}
