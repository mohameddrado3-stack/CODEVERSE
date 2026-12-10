export type LessonBankQuestion = { id: string; question: string; options: string[]; answer: number; explanation: string }

export const lessonQuestionBanks: Record<string, LessonBankQuestion[]> = {
  'py-01': [
    {
      "id": "py-01-q001",
      "question": "ما هو نوع المتغير x بعد تنفيذ الكود التالي؟ x = 5.0",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 1,
      "explanation": "النقطة تشير إلى رقم عشري"
    },
    {
      "id": "py-01-q002",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print(type(3))",
      "options": [
        "<class 'int'>",
        "<class 'float'>",
        "<class 'str'>",
        "<class 'bool'>"
      ],
      "answer": 0,
      "explanation": "3 هو عدد صحيح"
    },
    {
      "id": "py-01-q003",
      "question": "ما هو القيمة النهائية للمتغير y بعد تنفيذ الكود التالي؟ y = 10; y += 5",
      "options": [
        "5",
        "10",
        "15",
        "20"
      ],
      "answer": 2,
      "explanation": "يتم إضافة 5 إلى 10"
    },
    {
      "id": "py-01-q004",
      "question": "ما هو نوع المتغير z بعد تنفيذ الكود التالي؟ z = 'hello'",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 2,
      "explanation": "النص مغلق بأقواس"
    },
    {
      "id": "py-01-q005",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print('Hello' + 'World')",
      "options": [
        "Hello World",
        "HelloWorld",
        "Hello+World",
        "خطأ"
      ],
      "answer": 1,
      "explanation": "النصوص مدمجة"
    },
    {
      "id": "py-01-q006",
      "question": "ما هو القيمة النهائية للمتغير a بعد تنفيذ الكود التالي؟ a = 7; a *= 2",
      "options": [
        "7",
        "14",
        "21",
        "28"
      ],
      "answer": 1,
      "explanation": "يتم ضرب 7 في 2"
    },
    {
      "id": "py-01-q007",
      "question": "ما هو نوع المتغير b بعد تنفيذ الكود التالي؟ b = True",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 3,
      "explanation": "True هو قيمة منطقية"
    },
    {
      "id": "py-01-q008",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print(str(5) + '0')",
      "options": [
        "5",
        "50",
        "5 0",
        "خطأ"
      ],
      "answer": 1,
      "explanation": "العدد تحويل إلى نص"
    },
    {
      "id": "py-01-q009",
      "question": "ما هو القيمة النهائية للمتغير c بعد تنفيذ الكود التالي؟ c = 20; c -= 5",
      "options": [
        "15",
        "20",
        "25",
        "30"
      ],
      "answer": 0,
      "explanation": "يتم طرح 5 من 20"
    },
    {
      "id": "py-01-q010",
      "question": "ما هو نوع المتغير d بعد تنفيذ الكود التالي؟ d = 3.14",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 1,
      "explanation": "النقطة تشير إلى عشري"
    },
    {
      "id": "py-01-q011",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print(int('100'))",
      "options": [
        "10",
        "100",
        "1000",
        "خطأ"
      ],
      "answer": 1,
      "explanation": "النص تحويل إلى عدد صحيح"
    },
    {
      "id": "py-01-q012",
      "question": "ما هو القيمة النهائية للمتغير e بعد تنفيذ الكود التالي؟ e = 15; e //= 3",
      "options": [
        "3",
        "5",
        "10",
        "15"
      ],
      "answer": 1,
      "explanation": "يتم قسمة 15 على 3"
    },
    {
      "id": "py-01-q013",
      "question": "ما هو نوع المتغير f بعد تنفيذ الكود التالي؟ f = False",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 3,
      "explanation": "False هو قيمة منطقية"
    },
    {
      "id": "py-01-q014",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print(float('3.5'))",
      "options": [
        "3",
        "3.5",
        "3.50",
        "خطأ"
      ],
      "answer": 1,
      "explanation": "النص تحويل إلى عشري"
    },
    {
      "id": "py-01-q015",
      "question": "ما هو القيمة النهائية للمتغير g بعد تنفيذ الكود التالي؟ g = 8; g %= 3",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": 1,
      "explanation": "باقي القسمة 8 على 3"
    },
    {
      "id": "py-01-q016",
      "question": "ما هو نوع المتغير h بعد تنفيذ الكود التالي؟ h = 'Python'",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 2,
      "explanation": "النص مغلق بأقواس"
    },
    {
      "id": "py-01-q017",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print('Hello'[0])",
      "options": [
        "H",
        "e",
        "l",
        "o"
      ],
      "answer": 0,
      "explanation": "الحرف الأول في النص"
    },
    {
      "id": "py-01-q018",
      "question": "ما هو القيمة النهائية للمتغير i بعد تنفيذ الكود التالي؟ i = 6; i **= 2",
      "options": [
        "6",
        "12",
        "36",
        "72"
      ],
      "answer": 2,
      "explanation": "تربيع العدد"
    },
    {
      "id": "py-01-q019",
      "question": "ما هو نوع المتغير j بعد تنفيذ الكود التالي؟ j = 0",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 0,
      "explanation": "الصفر هو عدد صحيح"
    },
    {
      "id": "py-01-q020",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print(bool(1))",
      "options": [
        "True",
        "False",
        "1",
        "0"
      ],
      "answer": 0,
      "explanation": "الرقم غير الصفر صحيح"
    },
    {
      "id": "py-01-q021",
      "question": "ما هو القيمة النهائية للمتغير k بعد تنفيذ الكود التالي؟ k = 9; k /= 3",
      "options": [
        "1",
        "3",
        "6",
        "9"
      ],
      "answer": 1,
      "explanation": "تقسيم العدد"
    },
    {
      "id": "py-01-q022",
      "question": "ما هو نوع المتغير l بعد تنفيذ الكود التالي؟ l = '123'",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 2,
      "explanation": "النص مغلق بأقواس"
    },
    {
      "id": "py-01-q023",
      "question": "ما النتيجة التي سيطبعها الكود التالي؟ print(len('Python'))",
      "options": [
        "4",
        "5",
        "6",
        "7"
      ],
      "answer": 2,
      "explanation": "عدد حروف النص"
    },
    {
      "id": "py-01-q024",
      "question": "ما هو القيمة النهائية للمتغير m بعد تنفيذ الكود التالي؟ m = 10; m %= 4",
      "options": [
        "0",
        "1",
        "2",
        "3"
      ],
      "answer": 2,
      "explanation": "باقي القسمة 10 على 4"
    },
    {
      "id": "py-01-q025",
      "question": "ما هو نوع المتغير n بعد تنفيذ الكود التالي؟ n = 2.718",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 1,
      "explanation": "النقطة تشير إلى عشري"
    },
    {
      "id": "py-01-q026",
      "question": "ما هو اسم المتغير الصحيح في Python؟",
      "options": [
        "1variable",
        "variable_1",
        "variable-1",
        "Variable!"
      ],
      "answer": 1,
      "explanation": "يجب أن يبدأ بالأحرف أو السفينة"
    },
    {
      "id": "py-01-q027",
      "question": "ما الذي يجعل Python حساسًا لحالة الأحرف؟",
      "options": [
        "النقطة",
        "الفرع",
        "المسافة",
        "الحروف الكبيرة والأصغر"
      ],
      "answer": 3,
      "explanation": "الحروف الكبيرة والأصغر مختلفة"
    },
    {
      "id": "py-01-q028",
      "question": "ما هو الخطأ الذي يحدث عند استخدام اسم غير معرف؟",
      "options": [
        "IndentationError",
        "SyntaxError",
        "NameError",
        "TypeError"
      ],
      "answer": 2,
      "explanation": "اسم غير معرف"
    },
    {
      "id": "py-01-q029",
      "question": "ما هو الاختلاف بين = و== في Python؟",
      "options": [
        "لا يوجد اختلاف",
        "= هو تعيين، == هو مقارنة",
        "= هو مقارنة، == هو تعيين",
        "لا يمكن استخدامهما معًا"
      ],
      "answer": 1,
      "explanation": "= تعيين، == مقارنة"
    },
    {
      "id": "py-01-q030",
      "question": "ما هو نوع المتغير بعد تنفيذ الكود التالي؟ x = 'text'",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 2,
      "explanation": "نص يعني سلسلة"
    },
    {
      "id": "py-01-q031",
      "question": "ما هو نوع المتغير بعد تنفيذ الكود التالي؟ y = 100",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 0,
      "explanation": "رقم صحيح"
    },
    {
      "id": "py-01-q032",
      "question": "ما هو نوع المتغير بعد تنفيذ الكود التالي؟ z = 3.14",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 1,
      "explanation": "رقم عشري"
    },
    {
      "id": "py-01-q033",
      "question": "ما هو نوع المتغير بعد تنفيذ الكود التالي؟ w = True",
      "options": [
        "int",
        "float",
        "str",
        "bool"
      ],
      "answer": 3,
      "explanation": "قيمة منطقية"
    },
    {
      "id": "py-01-q034",
      "question": "ما هو الخطأ الذي يحدث عند جمع رقم صحيح مع نص؟",
      "options": [
        "IndentationError",
        "SyntaxError",
        "NameError",
        "TypeError"
      ],
      "answer": 3,
      "explanation": "أنواع غير متطابقة"
    },
    {
      "id": "py-01-q035",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(5 == 5)",
      "options": [
        "5",
        "10",
        "True",
        "False"
      ],
      "answer": 2,
      "explanation": "القيم متساوية"
    },
    {
      "id": "py-01-q036",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(5 != 5)",
      "options": [
        "5",
        "10",
        "True",
        "False"
      ],
      "answer": 3,
      "explanation": "القيم متساوية"
    },
    {
      "id": "py-01-q037",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(5 > 3)",
      "options": [
        "5",
        "3",
        "True",
        "False"
      ],
      "answer": 2,
      "explanation": "5 أكبر من 3"
    },
    {
      "id": "py-01-q038",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(5 < 3)",
      "options": [
        "5",
        "3",
        "True",
        "False"
      ],
      "answer": 3,
      "explanation": "5 ليس أقل من 3"
    },
    {
      "id": "py-01-q039",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(5 >= 5)",
      "options": [
        "5",
        "10",
        "True",
        "False"
      ],
      "answer": 2,
      "explanation": "القيم متساوية"
    },
    {
      "id": "py-01-q040",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(5 <= 3)",
      "options": [
        "5",
        "3",
        "True",
        "False"
      ],
      "answer": 3,
      "explanation": "5 ليس أقل أو مساوٍ لـ 3"
    },
    {
      "id": "py-01-q041",
      "question": "ما هو الخطأ الذي يحدث عند استخدام فاصلة بدلاً من النقطة العشرية؟",
      "options": [
        "IndentationError",
        "SyntaxError",
        "NameError",
        "TypeError"
      ],
      "answer": 1,
      "explanation": "بناء جملة خاطئ"
    },
    {
      "id": "py-01-q042",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(len('Python'))",
      "options": [
        "5",
        "6",
        "7",
        "8"
      ],
      "answer": 1,
      "explanation": "ستة أحرف"
    },
    {
      "id": "py-01-q043",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print('Hello'[1])",
      "options": [
        "H",
        "e",
        "l",
        "o"
      ],
      "answer": 1,
      "explanation": "الحرف الثاني"
    },
    {
      "id": "py-01-q044",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print('Hello' + 'World')",
      "options": [
        "HelloWorld",
        "Hello World",
        "Hello+World",
        "HelloWorld!"
      ],
      "answer": 0,
      "explanation": "слиط النصوص"
    },
    {
      "id": "py-01-q045",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(str(5) + '0')",
      "options": [
        "5",
        "50",
        "5 0",
        "5+0"
      ],
      "answer": 1,
      "explanation": "تحويل إلى نص"
    },
    {
      "id": "py-01-q046",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(int('100'))",
      "options": [
        "10",
        "100",
        "1000",
        "10000"
      ],
      "answer": 1,
      "explanation": "تحويل إلى عدد صحيح"
    },
    {
      "id": "py-01-q047",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(float('3.5'))",
      "options": [
        "3",
        "3.5",
        "3,5",
        "35"
      ],
      "answer": 1,
      "explanation": "تحويل إلى عشري"
    },
    {
      "id": "py-01-q048",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(bool(1))",
      "options": [
        "0",
        "1",
        "True",
        "False"
      ],
      "answer": 2,
      "explanation": "القيمة الحقيقية"
    },
    {
      "id": "py-01-q049",
      "question": "ما هو النتيجة التي سيطبعها الكود التالي؟ print(bool(0))",
      "options": [
        "0",
        "1",
        "True",
        "False"
      ],
      "answer": 3,
      "explanation": "القيمة الخاطئة"
    },
    {
      "id": "py-01-q050",
      "question": "ما هو الخطأ الذي يحدث عند عدم توافق المسافات في الكود؟",
      "options": [
        "IndentationError",
        "SyntaxError",
        "NameError",
        "TypeError"
      ],
      "answer": 0,
      "explanation": "تنسيق خاطئ"
    }
  ]
}
