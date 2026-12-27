window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
 "id": "js",
 "title": "JavaScript",
 "subtitle": "المنطق والتفاعل",
 "ico": "⚙️",
 "color": "#ffc94d",
 "desc": "اللغة اللي بتخلي الصفحة تتفاعل: متغيرات، شروط، حلقات، دوال، DOM، وأحداث. هنا بتبدأ تفكر كمبرمج.",
 "lessons": [
  {
   "id": "js-01",
   "title": "أول كود JavaScript",
   "minutes": 5,
   "mode": "js",
   "goal": "تطبع أول رسالة في الكونسول.",
   "blocks": [],
   "task": "اطبع في الكونسول: <b>I am learning JavaScript</b>",
   "starter": "// اكتب الكود هنا\n",
   "solution": "console.log(\"I am learning JavaScript\");",
   "hints": [
    "console.log(\"النص\") — النص بين علامات تنصيص."
   ],
   "checks": [
    {
     "label": "الرسالة ظهرت في الكونسول",
     "stdout": "I am learning JavaScript",
     "mode": "contains"
    }
   ]
  },
  {
   "id": "js-02",
   "title": "المتغيرات",
   "minutes": 7,
   "mode": "js",
   "goal": "تخزن قيم في متغيرات وتستخدمها."
  },
  {
   "id": "js-03",
   "title": "الأنواع والنصوص",
   "minutes": 8,
   "mode": "js",
   "goal": "تتعامل مع النصوص والأرقام ودمجهم."
  },
  {
   "id": "js-04",
   "title": "الحساب والمقارنة",
   "minutes": 7,
   "mode": "js",
   "goal": "تعمل عمليات حسابية ومقارنات."
  },
  {
   "id": "js-05",
   "title": "الشروط if / else",
   "minutes": 8,
   "mode": "js",
   "goal": "تخلي الكود ياخد قرار."
  },
  {
   "id": "js-06",
   "title": "الحلقات for",
   "minutes": 8,
   "mode": "js",
   "goal": "تكرر كود على مجموعة أرقام."
  },
  {
   "id": "js-07",
   "title": "الدوال",
   "minutes": 9,
   "mode": "js",
   "goal": "تكتب دالة بتاخد مدخلات وترجع نتيجة."
  },
  {
   "id": "js-08",
   "title": "المصفوفات",
   "minutes": 9,
   "mode": "js",
   "goal": "تخزن مجموعة قيم وتلف عليها."
  },
  {
   "id": "js-09",
   "title": "الكائنات (Objects)",
   "minutes": 8,
   "mode": "js",
   "goal": "تمثل بيانات حقيقية بمفتاح وقيمة."
  },
  {
   "id": "js-10",
   "title": "التعامل مع DOM",
   "minutes": 10,
   "mode": "js",
   "goal": "تغيّر محتوى الصفحة بالكود."
  },
  {
   "id": "js-11",
   "title": "الأحداث (Events)",
   "minutes": 9,
   "mode": "js",
   "goal": "تخلي زر يعمل حاجة لما تدوس عليه."
  },
  {
   "id": "js-12",
   "title": "الأخطاء والتصحيح",
   "minutes": 8,
   "mode": "js",
   "goal": "تقرا رسالة الخطأ وتتعامل معاه."
  },
  {
   "id": "js-13",
   "title": "غير المتزامن (async)",
   "minutes": 10,
   "mode": "js",
   "goal": "تفهم ليه الكود بيستنى البيانات من النت."
  },
  {
   "id": "js-14",
   "title": "مشروع: قائمة مهام",
   "minutes": 16,
   "mode": "js",
   "goal": "تبني منطق تطبيق مهام كامل."
  }
 ]
});
