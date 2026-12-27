window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
 "id": "basics",
 "title": "أساسيات البرمجة",
 "subtitle": "التفكير المنطقي قبل اللغة",
 "ico": "🧠",
 "color": "#6C2BD9",
 "desc": "قبل أي لغة: إزاي تحوّل مشكلة لخطوات، وتخزن بيانات، وتاخد قرارات، وتكرر شغل. دي المهارة اللي بتفضل معاك بعد ما تنسى أي لغة.",
 "lessons": [
  {
   "id": "fun-01",
   "title": "الخوارزمية: من المشكلة للخطوات",
   "minutes": 6,
   "mode": "js",
   "goal": "تحوّل مشكلة مكتوبة لكلام عادي لخطوات ينفذها الكمبيوتر.",
   "blocks": [],
   "task": "اكتب دالة <code>average3(a, b, c)</code> بترجع متوسط 3 درجات.",
   "starter": "function average3(a, b, c) {\n\n}\n",
   "solution": "function average3(a, b, c) {\n  const sum = a + b + c;\n  return sum / 3;\n}\nconsole.log(average3(60, 70, 80));",
   "hints": [
    "اجمع التلاتة الأول في متغير، وبعدين اقسم على 3."
   ],
   "checks": [
    {
     "label": "average3(60,70,80) = 70",
     "expr": "average3(60,70,80)",
     "expect": 70
    },
    {
     "label": "بتشتغل مع أرقام عشرية",
     "expr": "average3(1,2,2)",
     "expect": 1.6666666666666667
    }
   ]
  },
  {
   "id": "fun-02",
   "title": "المتغيرات: ذاكرة البرنامج",
   "minutes": 6,
   "mode": "js",
   "goal": "تعرف إمتى تحتاج متغير وإزاي تسميه."
  },
  {
   "id": "fun-03",
   "title": "القرارات: if بالتفكير",
   "minutes": 7,
   "mode": "js",
   "goal": "تكتب كل الاحتمالات قبل ما تكتب كود."
  },
  {
   "id": "fun-04",
   "title": "التكرار: أتمتة الشغل المتكرر",
   "minutes": 7,
   "mode": "js",
   "goal": "تلاقي النمط المتكرر وتحوّله حلقة."
  },
  {
   "id": "fun-05",
   "title": "تفكيك المشكلة",
   "minutes": 8,
   "mode": "js",
   "goal": "تقسم مشكلة كبيرة لدوال صغيرة."
  },
  {
   "id": "fun-06",
   "title": "تصحيح الأخطاء",
   "minutes": 8,
   "mode": "js",
   "goal": "تلاقي الغلطة في كود مكتوب وتصلّحها."
  }
 ]
});
