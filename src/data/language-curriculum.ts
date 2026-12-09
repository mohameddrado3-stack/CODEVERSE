export type LanguageLesson = {
  id: string
  title: string
  duration: string
  objective: string
  explanation: string[]
  code: string
  codeLabel: string
  keyPoints: string[]
  exercise: string
  quiz: { question: string; options: string[]; answer: number; explanation: string }
  moduleId?: string
  stage?: 'تأسيس' | 'تطبيق' | 'متقدم' | 'مشروع'
  practiceTasks?: { title: string; brief: string; acceptance: string[] }[]
  commonMistakes?: string[]
}

export type LanguageCourse = {
  id: string
  name: string
  category: string
  level: string
  description: string
  prerequisites: string
  roadmap: string[]
  lessons: LanguageLesson[]
}

export const languageCourses: LanguageCourse[] = [
  {
    id: 'html', name: 'HTML', category: 'Web', level: 'مبتدئ',
    description: 'لغة توصيف لبناء هيكل صفحات الويب ومحتواها الدلالي.',
    prerequisites: 'لا تحتاج إلى خبرة سابقة. تحتاج فقط إلى متصفح ومحرر نصوص.',
    roadmap: ['هيكل المستند والعناصر الدلالية', 'النصوص والروابط والصور', 'القوائم والجداول', 'النماذج وإتاحة الوصول', 'مشروع صفحة متكاملة'],
    lessons: [{
      id: 'html-01', title: 'هيكل مستند HTML الصحيح', duration: '20 دقيقة',
      objective: 'إنشاء صفحة HTML5 صحيحة وفهم وظيفة العناصر الأساسية.',
      explanation: [
        'HTML اختصار لـ HyperText Markup Language. هي لغة توصيف تصف بنية المحتوى، وليست لغة برمجة عامة لتنفيذ الخوارزميات.',
        'يحدد DOCTYPE أن المستند يستخدم معيار HTML الحديث. عنصر html هو الجذر، وhead للبيانات الوصفية، وbody للمحتوى الذي يظهر داخل الصفحة.',
        'وسم meta charset يحدد ترميز UTF-8 حتى تظهر العربية والرموز بصورة صحيحة. ووسم viewport يساعد الصفحة على التكيّف مع عرض الهاتف.'
      ],
      codeLabel: 'index.html',
      code: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>صفحتي الأولى</title>\n</head>\n<body>\n  <header>\n    <h1>مرحباً بك</h1>\n  </header>\n  <main>\n    <p>هذه أول صفحة HTML.</p>\n    <a href="https://example.com">رابط تجريبي</a>\n  </main>\n</body>\n</html>',
      keyPoints: ['استخدم عنوان h1 رئيسيًا واضحًا، ولا تختَر العناصر لمجرد شكلها.', 'ضع المحتوى المرئي داخل body.', 'استخدم عناصر دلالية مثل header وmain وfooter عندما تناسب معنى المحتوى.'],
      exercise: 'أنشئ صفحة بعنوان "ملفي الشخصي" تحتوي على h1 وفقرة تعريفية ورابط إلى موقع تجريبي. أضف lang="ar" وdir="rtl".',
      quiz: { question: 'أين نضع النص والعناصر التي تظهر للمستخدم؟', options: ['داخل head', 'داخل body', 'قبل DOCTYPE'], answer: 1, explanation: 'عنصر body يحتوي على محتوى المستند الذي يعرضه المتصفح.' }
    }]
  },
  {
    id: 'css', name: 'CSS', category: 'Web', level: 'مبتدئ',
    description: 'تنسيق صفحات الويب والتحكم في الألوان والتخطيط والاستجابة للشاشات.',
    prerequisites: 'معرفة بسيطة بعناصر HTML مفيدة.',
    roadmap: ['Selectors وCascade', 'الألوان والخطوط والوحدات', 'Box Model', 'Flexbox وGrid', 'Responsive Design والحركات'],
    lessons: [{
      id: 'css-01', title: 'ربط CSS وفهم المحددات', duration: '22 دقيقة',
      objective: 'تطبيق قواعد CSS على عناصر HTML وفهم بنية القاعدة.',
      explanation: [
        'CSS اختصار لـ Cascading Style Sheets، وتتحكم في طريقة عرض عناصر HTML مثل اللون والخط والمسافات والتخطيط.',
        'تتكون قاعدة CSS من محدد selector ثم كتلة declarations. كل تصريح يحتوي على خاصية وقيمة، وينتهي بفاصلة منقوطة.',
        'يمكن ربط ملف خارجي باستخدام link داخل head. الفصل بين المحتوى والتنسيق يجعل المشروع أسهل في الصيانة.'
      ],
      codeLabel: 'style.css',
      code: 'body {\n  font-family: Arial, sans-serif;\n  background: #f4f7fb;\n  color: #172033;\n  margin: 0;\n}\n\nh1 {\n  color: #087f8c;\n  font-size: 2rem;\n}\n\n.card {\n  padding: 1rem;\n  border-radius: 12px;\n  background: white;\n}',
      keyPoints: ['النقطة في .card تعني أن المحدد يستهدف class باسم card.', 'الخاصية تصف ما نريد تغييره، والقيمة تحدد كيف.', 'يمكن استخدام وحدات نسبية مثل rem لبناء واجهات أكثر مرونة.'],
      exercise: 'أنشئ class باسم .profile-card واجعل له padding وخلفية بيضاء وحدودًا دائرية، ثم طبّقه على عنصر HTML.',
      quiz: { question: 'ما الذي يستهدفه المحدد .notice؟', options: ['عنصر HTML اسمه notice', 'كل العناصر ذات class="notice"', 'العنصر ذو id="notice" فقط'], answer: 1, explanation: 'النقطة في CSS تختار class، بينما # تختار id.' }
    }]
  },
  {
    id: 'javascript', name: 'JavaScript', category: 'Web', level: 'مبتدئ',
    description: 'إضافة المنطق والتفاعل إلى صفحات الويب وبناء تطبيقات تعمل في المتصفح والخادم.',
    prerequisites: 'أساسيات استخدام المتصفح ومحرر النصوص.',
    roadmap: ['المتغيرات والأنواع والتحويل', 'الشروط والحلقات', 'الدوال والنطاق', 'المصفوفات والكائنات', 'DOM والأحداث', 'Promises وFetch وModules'],
    lessons: [{
      id: 'js-01', title: 'المتغيرات وأنواع القيم', duration: '25 دقيقة',
      objective: 'تعريف المتغيرات باستخدام const وlet والتمييز بين الأنواع الأساسية.',
      explanation: [
        'JavaScript لغة متعددة الاستخدامات، تعمل في المتصفحات ويمكن تشغيلها أيضًا في بيئات خادم مثل Node.js.',
        'استخدم const عندما لن تعيد إسناد قيمة المتغير، واستخدم let عندما تحتاج إلى إعادة إسنادها. تجنب var في الكود الحديث غالبًا بسبب قواعد النطاق القديمة.',
        'الأنواع البدائية تشمل string وnumber وboolean وnull وundefined وbigint وsymbol. الكائنات والمصفوفات قيم مرجعية.'
      ],
      codeLabel: 'main.js',
      code: 'const learnerName = "Mona";\nlet completedLessons = 0;\nconst isActive = true;\n\ncompletedLessons += 1;\n\nconsole.log(learnerName);\nconsole.log(completedLessons);\nconsole.log(typeof isActive);',
      keyPoints: ['const يمنع إعادة إسناد المتغير، لكنه لا يجعل الكائن نفسه غير قابل للتعديل.', 'JavaScript حساسة لحالة الأحرف: user وUser اسمان مختلفان.', 'typeof يعيد وصفًا نصيًا لنوع القيمة، مع سلوك خاص معروف لـ null.'],
      exercise: 'أنشئ const باسم course واجعل قيمته "JavaScript"، وأنشئ let باسم score بقيمة 0 ثم زدها بمقدار 10 واطبع القيمتين.',
      quiz: { question: 'أي كلمة نستخدمها لمتغير ستُعاد إسناد قيمته لاحقًا؟', options: ['let', 'const', 'static'], answer: 0, explanation: 'let يسمح بإعادة إسناد المتغير ضمن نطاقه.' }
    }]
  },
  {
    id: 'typescript', name: 'TypeScript', category: 'Web', level: 'متوسط',
    description: 'JavaScript مع نظام أنواع ساكن يساعد على اكتشاف أخطاء كثيرة أثناء التطوير.',
    prerequisites: 'يفضل فهم المتغيرات والدوال والكائنات في JavaScript.',
    roadmap: ['الأنواع الأساسية والاستدلال', 'Union وLiteral Types', 'الواجهات وType Aliases', 'Generics', 'Narrowing وUtility Types', 'إعداد مشروع TypeScript'],
    lessons: [{
      id: 'ts-01', title: 'الأنواع والاستدلال النوعي', duration: '24 دقيقة',
      objective: 'كتابة متغيرات ودوال بأنواع واضحة وفهم فائدة فحص الأنواع.',
      explanation: [
        'TypeScript تضيف نظام أنواع إلى JavaScript، ثم تُحوّل الشيفرة إلى JavaScript ليشغلها المتصفح أو Node.js.',
        'يمكنك تحديد النوع صراحة بعد النقطتين، أو ترك TypeScript يستنتجه من القيمة الأولية. فحص الأنواع يحدث أثناء التطوير ولا يضيف تحققًا تلقائيًا من بيانات وقت التشغيل.',
        'تحديد نوع معاملات الدالة ونوع القيمة المعادة يجعل العقد المتوقع للدالة أوضح ويساعد المحرر على اكتشاف الاستخدامات غير الصحيحة.'
      ],
      codeLabel: 'main.ts',
      code: 'const courseName: string = "TypeScript";\nlet lessonCount: number = 1;\n\nfunction describeCourse(name: string, lessons: number): string {\n  return name + " contains " + lessons + " lessons.";\n}\n\nlessonCount += 1;\nconsole.log(describeCourse(courseName, lessonCount));',
      keyPoints: ['string وnumber نوعان أساسيان.', 'نوع الدالة هنا يحدد نوع المدخلات ونوع القيمة المعادة.', 'الأنواع لا تغني عن التحقق من البيانات القادمة من الشبكة أو المستخدم.'],
      exercise: 'اكتب دالة add تستقبل رقمين وتعيد number، ثم جرّب تمرير نص ولاحظ رسالة TypeScript.',
      quiz: { question: 'هل TypeScript تتحقق تلقائيًا من صحة بيانات API أثناء التشغيل؟', options: ['نعم دائمًا', 'لا، الأنواع وحدها فحص وقت التطوير', 'تحول كل البيانات إلى strings'], answer: 1, explanation: 'الأنواع الساكنة لا تتحقق وحدها من البيانات عند runtime؛ استخدم validation عند حدود النظام.' }
    }]
  },
  {
    id: 'python', name: 'Python', category: 'General', level: 'مبتدئ',
    description: 'لغة واضحة الاستخدام في الأتمتة وتحليل البيانات والويب والذكاء الاصطناعي.',
    prerequisites: 'لا تحتاج إلى خبرة برمجية سابقة.',
    roadmap: ['المتغيرات وأنواع البيانات', 'الشروط والحلقات', 'الدوال والوحدات', 'القوائم والقواميس والمجموعات', 'الملفات والاستثناءات', 'البرمجة الكائنية ومشاريع تطبيقية'],
    lessons: [{
      id: 'py-01', title: 'المتغيرات والطباعة والأنواع', duration: '25 دقيقة',
      objective: 'تخزين القيم في متغيرات واستخدام print وفهم الأنواع الشائعة.',
      explanation: [
        'Python لغة عالية المستوى، وتستخدم المسافات البادئة لتحديد كتل التعليمات بدل الأقواس المعقوفة.',
        'لا تحتاج عادة إلى كتابة نوع المتغير عند تعريفه؛ المفسر يتعامل مع نوع القيمة المسندة. هذا لا يعني أن الأنواع غير مهمة.',
        'الدالة print تعرض قيمة على المخرجات. ويمكن استخدام type لمعرفة نوع كائن أثناء التعلم وتصحيح الأخطاء.'
      ],
      codeLabel: 'main.py',
      code: 'learner_name = "Ali"\ncompleted_lessons = 3\nis_active = True\n\nprint(learner_name)\nprint(completed_lessons)\nprint(type(is_active))',
      keyPoints: ['النصوص تكتب بين علامات اقتباس.', 'القيمة المنطقية True تبدأ بحرف كبير في Python.', 'المسافات البادئة جزء من بناء الجملة ويجب الالتزام باتساقها.'],
      exercise: 'أنشئ متغيرًا للاسم وآخر لعدد الدروس، ثم اطبع جملة تجمع القيم باستخدام f-string.',
      quiz: { question: 'ما القيمة المنطقية الصحيحة في Python؟', options: ['true', 'TRUE', 'True'], answer: 2, explanation: 'الكلمتان المحجوزتان للقيم المنطقية هما True وFalse بحرف أول كبير.' }
    }]
  },
  {
    id: 'java', name: 'Java', category: 'General', level: 'مبتدئ',
    description: 'لغة قوية واسعة الاستخدام في الأنظمة المؤسسية وتطبيقات Android التقليدية.',
    prerequisites: 'لا تحتاج إلى خبرة سابقة؛ معرفة أساسيات البرمجة تساعد.',
    roadmap: ['بنية البرنامج وJVM', 'الأنواع والمتغيرات والعوامل', 'الشروط والحلقات', 'الدوال والمصفوفات', 'Classes وObjects', 'Collections والاستثناءات'],
    lessons: [{
      id: 'java-01', title: 'بنية برنامج Java والمتغيرات', duration: '28 دقيقة',
      objective: 'فهم نقطة بداية البرنامج وتعريف متغيرات بأنواع محددة.',
      explanation: [
        'Java لغة ذات أنواع ساكنة؛ لذلك يحدد نوع المتغير عند تعريفه. تُترجم الشيفرة إلى bytecode يعمل على Java Virtual Machine.',
        'في المثال، public class Main يعرّف صنفًا، وmain هي نقطة الدخول التقليدية لتشغيل البرنامج.',
        'System.out.println تطبع قيمة ثم تنتقل إلى سطر جديد. يجب أن تتطابق أسماء الملفات مع الصنف public في الاستخدام المعتاد.'
      ],
      codeLabel: 'Main.java',
      code: 'public class Main {\n    public static void main(String[] args) {\n        String learnerName = "Sara";\n        int completedLessons = 2;\n        boolean active = true;\n\n        System.out.println(learnerName);\n        System.out.println(completedLessons);\n        System.out.println(active);\n    }\n}',
      keyPoints: ['String نوع مرجعي، بينما int وboolean من الأنواع البدائية.', 'الفاصلة المنقوطة تنهي معظم التعليمات.', 'Java تفرق بين الأحرف الكبيرة والصغيرة في الأسماء.'],
      exercise: 'أضف متغيرًا من نوع double باسم progress بقيمة 75.5 واطبعه.',
      quiz: { question: 'ما نقطة الدخول المعتادة في برنامج Java بسيط؟', options: ['start()', 'public static void main(String[] args)', 'init()'], answer: 1, explanation: 'تبدأ JVM تشغيل التطبيق التقليدي عبر الدالة main المطابقة للتوقيع.' }
    }]
  },
  {
    id: 'kotlin', name: 'Kotlin', category: 'Mobile', level: 'مبتدئ',
    description: 'لغة حديثة موجزة وآمنة الأنواع، معتمدة لتطوير Android.',
    prerequisites: 'لا تحتاج إلى خبرة سابقة. فهم بسيط للمتغيرات مفيد.',
    roadmap: ['val وvar والأنواع', 'Null Safety', 'الشروط والتكرار', 'الدوال وLambdas', 'Classes وData Classes', 'Coroutines وأساسيات Android'],
    lessons: [{
      id: 'kt-01', title: 'val وvar والأنواع الأساسية', duration: '24 دقيقة',
      objective: 'تعريف قيم ثابتة ومتغيرات قابلة للتغيير في Kotlin.',
      explanation: [
        'Kotlin لغة ذات أنواع ساكنة، وتستخدم كثيرًا في تطوير Android. يمكن للمترجم استنتاج النوع من القيمة الأولية.',
        'استخدم val للمرجع الذي لا يعاد إسناده، وvar عندما تحتاج إلى إسناد قيمة جديدة. val لا يجعل الكائنات القابلة للتغيير immutable تلقائيًا.',
        'تدعم Kotlin أنواعًا مثل String وInt وDouble وBoolean، وتوفر نظام Null Safety للحد من أخطاء null.'
      ],
      codeLabel: 'Main.kt',
      code: 'fun main() {\n    val learnerName = "Omar"\n    var completedLessons = 1\n    val isActive: Boolean = true\n\n    completedLessons += 1\n    println(learnerName)\n    println(completedLessons)\n    println(isActive)\n}',
      keyPoints: ['fun تعرّف دالة.', 'val لا يسمح بإعادة إسناد المتغير، وvar يسمح.', 'يمكن كتابة النوع صراحة أو ترك المترجم يستنتجه.'],
      exercise: 'أنشئ val باسم appName وvar باسم version، ثم زد version واحدًا واطبع القيمتين.',
      quiz: { question: 'أي كلمة تناسب قيمة لن تعيد إسنادها؟', options: ['var', 'val', 'mut'], answer: 1, explanation: 'val يعرّف مرجعًا لا يمكن إعادة إسناده.' }
    }]
  },
  {
    id: 'cpp', name: 'C++', category: 'Systems', level: 'متوسط',
    description: 'لغة عالية الأداء تستخدم في الأنظمة والألعاب والبرمجيات القريبة من العتاد.',
    prerequisites: 'معرفة أساسيات المنطق البرمجي مفيدة.',
    roadmap: ['بنية البرنامج وأنواع البيانات', 'الشروط والحلقات', 'الدوال والمراجع', 'Pointers وMemory', 'Classes وOOP', 'STL وTemplates'],
    lessons: [{
      id: 'cpp-01', title: 'أول برنامج وأنواع البيانات', duration: '28 دقيقة',
      objective: 'فهم include وmain وتعريف المتغيرات والطباعة.',
      explanation: [
        'C++ لغة مترجمة متعددة الاستخدامات. يمنحك ذلك تحكمًا كبيرًا في الأداء والموارد، لكنه يتطلب عناية أكبر بالذاكرة والأنواع.',
        'يوفر iostream أدوات الإدخال والإخراج القياسية. وتبدأ نقطة تنفيذ البرنامج من main.',
        'تحدد الأنواع مثل int وdouble وbool طبيعة القيم. استخدم أسماء واضحة، وفضّل التهيئة المباشرة للمتغيرات.'
      ],
      codeLabel: 'main.cpp',
      code: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string learnerName = "Nour";\n    int completedLessons = 4;\n    bool isActive = true;\n\n    std::cout << learnerName << "\\n";\n    std::cout << completedLessons << "\\n";\n    std::cout << std::boolalpha << isActive << "\\n";\n    return 0;\n}',
      keyPoints: ['كل برنامج تنفيذي يحتاج نقطة دخول مناسبة مثل main.', 'std::cout يرسل المخرجات إلى الطرفية.', 'تضمين string مطلوب لاستخدام std::string بصورة صحيحة.'],
      exercise: 'أضف متغير double باسم completionRate بقيمة 82.5 واطبعه.',
      quiz: { question: 'أي ترويسة توفر std::cout؟', options: ['<iostream>', '<string>', '<vector>'], answer: 0, explanation: 'ترويسة iostream توفر تدفقات الإدخال والإخراج القياسية.' }
    }]
  },
  {
    id: 'csharp', name: 'C#', category: 'General', level: 'مبتدئ',
    description: 'لغة حديثة ضمن منصة .NET لتطبيقات سطح المكتب والويب والألعاب والخدمات.',
    prerequisites: 'لا تحتاج إلى خبرة سابقة.',
    roadmap: ['الأنواع والمتغيرات', 'الشروط والحلقات', 'الدوال وMethods', 'Classes وRecords', 'Collections وLINQ', 'Async و.NET'],
    lessons: [{
      id: 'cs-01', title: 'المتغيرات والطباعة في C#', duration: '25 دقيقة',
      objective: 'تعريف متغيرات أساسية وفهم استدعاء Console.WriteLine.',
      explanation: [
        'C# لغة ذات أنواع ساكنة تعمل غالبًا ضمن منصة .NET. يترجم المشروع إلى وسيط تنفيذي تديره بيئة .NET.',
        'تحدد نوع المتغير مثل string أو int أو bool. وتدعم اللغة الاستدلال باستخدام var عندما يمكن استنتاج النوع من التعبير.',
        'Console.WriteLine تطبع النص أو القيمة وتنتقل إلى سطر جديد.'
      ],
      codeLabel: 'Program.cs',
      code: 'string learnerName = "Mariam";\nint completedLessons = 5;\nbool isActive = true;\n\nConsole.WriteLine(learnerName);\nConsole.WriteLine(completedLessons);\nConsole.WriteLine(isActive);',
      keyPoints: ['var لا يعني أن المتغير بلا نوع؛ النوع يُستنتج وقت الترجمة.', 'C# حساسة لحالة الأحرف.', 'يمكن استخدام string interpolation مثل $"Hello {learnerName}".'],
      exercise: 'أنشئ متغير decimal باسم price بقيمة 19.95m واطبعه.',
      quiz: { question: 'ما وظيفة var في C#؟', options: ['إلغاء نظام الأنواع', 'استنتاج النوع من التعبير وقت الترجمة', 'تحويل المتغير إلى نص'], answer: 1, explanation: 'var يطلب من المترجم استنتاج النوع، ويظل المتغير ذا نوع محدد.' }
    }]
  },
  {
    id: 'sql', name: 'SQL', category: 'Data', level: 'مبتدئ',
    description: 'لغة للاستعلام عن البيانات وإضافتها وتعديلها وإدارة بنيتها في قواعد البيانات العلائقية.',
    prerequisites: 'لا تحتاج إلى خبرة سابقة؛ فهم الجداول والصفوف مفيد.',
    roadmap: ['SELECT وWHERE', 'ORDER BY وLIMIT', 'INSERT وUPDATE وDELETE', 'JOIN والعلاقات', 'GROUP BY والدوال التجميعية', 'الفهارس والمعاملات'],
    lessons: [{
      id: 'sql-01', title: 'قراءة البيانات باستخدام SELECT', duration: '22 دقيقة',
      objective: 'كتابة استعلام يحدد الأعمدة والصفوف المطلوبة.',
      explanation: [
        'SQL اختصار لـ Structured Query Language، وتستخدم للتعامل مع قواعد البيانات العلائقية.',
        'SELECT يحدد الأعمدة المراد إرجاعها، وFROM يحدد الجدول. WHERE يرشح الصفوف وفق شرط.',
        'الاستعلام التالي يقرأ بيانات فقط ولا يغير محتوى الجدول. تختلف بعض التفاصيل بين أنظمة قواعد البيانات.'
      ],
      codeLabel: 'query.sql',
      code: 'SELECT name, email\nFROM users\nWHERE is_active = TRUE\nORDER BY name ASC;',
      keyPoints: ['تجنب SELECT * في الاستعلامات الإنتاجية عندما تعرف الأعمدة المطلوبة.', 'WHERE يرشح الصفوف قبل إرجاع النتيجة.', 'ASC ترتيب تصاعدي، وDESC ترتيب تنازلي.'],
      exercise: 'اكتب استعلامًا يعرض title وcreated_at من جدول posts للصفوف التي status فيها تساوي "published".',
      quiz: { question: 'أي جزء يحدد الجدول الذي نقرأ منه؟', options: ['SELECT', 'FROM', 'ORDER BY'], answer: 1, explanation: 'FROM يحدد مصدر الصفوف، مثل جدول أو تعبير جدولي.' }
    }]
  },
  {
    id: 'php', name: 'PHP', category: 'Web', level: 'مبتدئ',
    description: 'لغة خادم شائعة لتطوير الويب ومعالجة الطلبات والتعامل مع قواعد البيانات.',
    prerequisites: 'معرفة أساسية بـ HTML مفيدة.',
    roadmap: ['بنية PHP والمتغيرات', 'الشروط والحلقات', 'الدوال والمصفوفات', 'HTTP والنماذج', 'PDO وقواعد البيانات', 'الأمان والجلسات'],
    lessons: [{
      id: 'php-01', title: 'المتغيرات والإخراج', duration: '23 دقيقة',
      objective: 'إنشاء متغيرات PHP وطباعة القيم وفهم بداية ونهاية كتلة PHP.',
      explanation: [
        'PHP لغة تعمل غالبًا على الخادم لتوليد المحتوى ومعالجة طلبات الويب. لا تُنفذ PHP داخل المتصفح مثل JavaScript.',
        'تبدأ كتلة PHP بالوسم <?php. أسماء المتغيرات تبدأ بعلامة الدولار، وتنتهي معظم التعليمات بفاصلة منقوطة.',
        'echo يرسل مخرجات إلى الاستجابة. عند عرض بيانات المستخدم داخل HTML يجب ترميزها بطريقة مناسبة لتجنب حقن HTML أو JavaScript.'
      ],
      codeLabel: 'index.php',
      code: '<?php\n$learnerName = "Salma";\n$completedLessons = 2;\n$isActive = true;\n\necho "Learner: " . $learnerName . PHP_EOL;\necho "Lessons: " . $completedLessons . PHP_EOL;\n?>',
      keyPoints: ['المتغير يبدأ بعلامة $.', 'عامل النقطة . يستخدم لدمج النصوص.', 'لا تطبع مدخلات المستخدم داخل HTML دون escaping مناسب مثل htmlspecialchars.'],
      exercise: 'أنشئ متغيرًا باسم $courseName واطبع اسمه مع رسالة ترحيب.',
      quiz: { question: 'بماذا تبدأ أسماء المتغيرات في PHP؟', options: ['#', '$', '@'], answer: 1, explanation: 'تبدأ أسماء المتغيرات في PHP بعلامة الدولار.' }
    }]
  },
  {
    id: 'go', name: 'Go', category: 'Systems', level: 'متوسط',
    description: 'لغة بسيطة نسبيًا لبناء الخدمات والشبكات والبرامج المتزامنة.',
    prerequisites: 'معرفة أساسيات المتغيرات والدوال تساعد.',
    roadmap: ['الحزم وmain والمتغيرات', 'الدوال والقيم المتعددة', 'Structs وMethods', 'Interfaces', 'Goroutines وChannels', 'الأخطاء والاختبارات'],
    lessons: [{
      id: 'go-01', title: 'الحزم والمتغيرات في Go', duration: '25 دقيقة',
      objective: 'فهم package main ونقطة الدخول وتعريف المتغيرات.',
      explanation: [
        'Go لغة مترجمة صممت لتكون واضحة وسريعة في بناء الأدوات والخدمات. تنظيم الملفات يعتمد على packages.',
        'package main يحدد برنامجًا تنفيذيًا، والدالة main داخلها هي نقطة البداية.',
        'يمكن تعريف متغير باستخدام var أو باستخدام := داخل دالة. لا تسمح Go بترك متغير محلي غير مستخدم.'
      ],
      codeLabel: 'main.go',
      code: 'package main\n\nimport "fmt"\n\nfunc main() {\n    learnerName := "Youssef"\n    completedLessons := 3\n    isActive := true\n\n    fmt.Println(learnerName)\n    fmt.Println(completedLessons)\n    fmt.Println(isActive)\n}',
      keyPoints: [':= اختصار لتعريف متغير واستنتاج نوعه داخل الدوال.', 'Go ترفض المتغيرات المحلية غير المستخدمة.', 'fmt.Println تطبع القيم مع فواصل ومسافة سطر جديدة.'],
      exercise: 'أضف متغيرًا باسم course باستخدام := واطبع قيمته.',
      quiz: { question: 'أين يمكن استخدام := لتعريف متغير؟', options: ['داخل الدوال', 'في مستوى package كتعريف عام', 'داخل تعليق فقط'], answer: 0, explanation: 'التعريف المختصر := يستخدم داخل الدوال، أما على مستوى package فتستخدم var.' }
    }]
  },
  {
    id: 'rust', name: 'Rust', category: 'Systems', level: 'متوسط',
    description: 'لغة أنظمة تركز على سلامة الذاكرة والأداء من خلال نظام الملكية والاستعارة.',
    prerequisites: 'يفضل فهم المتغيرات والدوال، لكن يمكن البدء من الصفر.',
    roadmap: ['المتغيرات وMutability', 'Ownership وBorrowing', 'References وSlices', 'Enums وPattern Matching', 'Structs وTraits', 'Result وOption وCargo'],
    lessons: [{
      id: 'rust-01', title: 'المتغيرات وقابلية التغيير', duration: '28 دقيقة',
      objective: 'فهم let والفرق بين المتغير الثابت الإسناد والمتغير mutable.',
      explanation: [
        'Rust لغة مترجمة تركز على الأداء وسلامة الذاكرة دون جامع قمامة تقليدي. يفرض المترجم قواعد الملكية والاستعارة.',
        'المتغيرات غير قابلة للتغيير افتراضيًا. أضف mut عندما تحتاج إلى تغيير القيمة بعد تعريفها.',
        'تستنتج Rust الأنواع غالبًا من القيم، لكن يمكن كتابة النوع صراحة. macro الطباعة println! تنتهي بعلامة تعجب.'
      ],
      codeLabel: 'main.rs',
      code: 'fn main() {\n    let learner_name = "Hana";\n    let mut completed_lessons = 1;\n\n    completed_lessons += 1;\n\n    println!("Learner: {learner_name}");\n    println!("Lessons: {completed_lessons}");\n}',
      keyPoints: ['let ينشئ binding غير قابل للتغيير افتراضيًا.', 'mut يسمح بتغيير قيمة المتغير.', 'قواعد ownership تمنع فئات من أخطاء الذاكرة وقت الترجمة.'],
      exercise: 'أنشئ متغيرًا mutable باسم score بقيمة 10، زد قيمته 5، ثم اطبعه.',
      quiz: { question: 'كيف تسمح بتغيير قيمة متغير في Rust؟', options: ['let change', 'let mut', 'var'], answer: 1, explanation: 'تستخدم mut مع let للإعلان عن binding قابل للتغيير.' }
    }]
  },
  {
    id: 'bash', name: 'Bash', category: 'Systems', level: 'مبتدئ',
    description: 'لغة أوامر وسكربتات لأتمتة المهام وإدارة بيئات Linux وUnix.',
    prerequisites: 'معرفة بسيطة بالطرفية والملفات مفيدة.',
    roadmap: ['الأوامر والمسارات', 'المتغيرات والاقتباس', 'الشروط والحلقات', 'الدوال والوسائط', 'Streams وPipes', 'كتابة سكربتات آمنة'],
    lessons: [{
      id: 'bash-01', title: 'أول سكربت ومتغيرات Bash', duration: '20 دقيقة',
      objective: 'كتابة سكربت بسيط وفهم shebang والمتغيرات والطباعة.',
      explanation: [
        'Bash هي shell وتوفر لغة أوامر وسكربتات لأتمتة العمل في الأنظمة المتوافقة معها.',
        'السطر #!/usr/bin/env bash يطلب تشغيل السكربت باستخدام Bash عبر env. وقد يختلف المسار حسب البيئة.',
        'تعريف المتغير لا يستخدم مسافات حول علامة =، وعند قراءة قيمته نستخدم $. استخدم الاقتباس المزدوج غالبًا للحفاظ على المسافات وتوسيع المتغيرات.'
      ],
      codeLabel: 'hello.sh',
      code: '#!/usr/bin/env bash\nset -euo pipefail\n\nlearner_name="Kareem"\ncompleted_lessons=2\n\nprintf "Hello, %s!\\n" "$learner_name"\nprintf "Lessons: %s\\n" "$completed_lessons"',
      keyPoints: ['لا تضع مسافات حول = عند إسناد قيمة لمتغير.', 'استخدم "$variable" بدل $variable لتجنب تقسيم الكلمات وتوسيع الأنماط غير المقصود.', 'set -euo pipefail يساعد في كشف بعض الأخطاء، لكنه لا يغني عن فهم سلوك الأوامر.'],
      exercise: 'أنشئ متغيرًا باسم project واستخدم printf لطباعة اسم المشروع.',
      quiz: { question: 'أي صيغة تطبع قيمة المتغير بأمان أكبر عند وجود مسافات؟', options: ['$project', '"$project"', '{project}'], answer: 1, explanation: 'الاقتباس المزدوج يحافظ على القيمة كوسيط واحد ويمنع word splitting وpathname expansion.' }
    }]
  }
]
