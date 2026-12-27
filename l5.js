window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
 "id": "cpp",
 "title": "C++",
 "subtitle": "الأداء والأنظمة من تحت",
 "ico": "➕",
 "color": "#5b8cff",
 "desc": "اللغة اللي الأنظمة ومحركات الألعاب مبنية بيها. هتتعلم الشكل الصحيح للكود، إدارة الذاكرة، وإزاي تكتب برنامج سريع من غير ما يقع.",
 "lessons": [
  {
   "id": "cpp-01",
   "title": "أول برنامج C++",
   "minutes": 7,
   "mode": "cpp",
   "goal": "تعرف هيكل أي برنامج C++ وتكتب أول واحد.",
   "blocks": [],
   "task": "اكتب برنامج كامل يطبع <b>Hello Mahmoud</b> باستخدام <code>std::cout</code>، وجوّه <code>main</code>، وبيرجع 0.",
   "starter": "// اكتب البرنامج كامل\n",
   "solution": "#include <iostream>\n\nint main() {\n    std::cout << \"Hello Mahmoud\" << std::endl;\n    return 0;\n}",
   "hints": [
    "ابدأ بـ #include <iostream>",
    "الدالة int main() { } وبعدين cout."
   ],
   "checks": [
    {
     "label": "جبت مكتبة الإدخال والإخراج",
     "must": [
      "#include\\s*<iostream>"
     ]
    },
    {
     "label": "في دالة main",
     "must": [
      "int\\s+main\\s*\\("
     ]
    },
    {
     "label": "بتطبع بـ std::cout",
     "must": [
      "std::cout|using\\s+namespace\\s+std"
     ]
    },
    {
     "label": "البرنامج بيرجع 0",
     "must": [
      "return\\s+0\\s*;"
     ]
    }
   ]
  },
  {
   "id": "cpp-02",
   "title": "المتغيرات والأنواع",
   "minutes": 8,
   "mode": "cpp",
   "goal": "تخزن قيم بأنواعها الصح في C++."
  },
  {
   "id": "cpp-03",
   "title": "الشروط والحلقات",
   "minutes": 9,
   "mode": "cpp",
   "goal": "تتحكم في مسار البرنامج وتلف على القيم."
  },
  {
   "id": "cpp-04",
   "title": "الدوال",
   "minutes": 9,
   "mode": "cpp",
   "goal": "تقسّم البرنامج لدوال بنوع رجوع واضح."
  },
  {
   "id": "cpp-05",
   "title": "المصفوفات و vector",
   "minutes": 9,
   "mode": "cpp",
   "goal": "تحفظ مجموعة قيم وتلف عليها بأمان."
  },
  {
   "id": "cpp-06",
   "title": "المؤشرات والمراجع",
   "minutes": 10,
   "mode": "cpp",
   "goal": "تفهم مكان القيمة في الذاكرة، وتعدّل متغير من جوه دالة."
  }
 ]
});
