window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
 "id": "mobile",
 "title": "تطوير الموبايل",
 "subtitle": "تطبيق واحد لآيفون وأندرويد",
 "ico": "📱",
 "color": "#22e1ff",
 "desc": "React Native بيكتب تطبيقات موبايل بجافاسكريبت. هنا هتفهم الفرق عن الويب، الشاشات والتنقل، التخزين، والاتصال بالـ API — بكود حقيقي ومتحقق.",
 "lessons": [
  {
   "id": "mb-01",
   "title": "إزاي تطبيق الموبايل شغال",
   "minutes": 8,
   "mode": "js",
   "goal": "تفهم الفرق بين تطبيق ويب وتطبيق موبايل أصلي.",
   "blocks": [],
   "task": "اكتب <code>layoutFor(width)</code> بترجع <code>\"mobile\"</code> لو العرض أقل من 600، و<code>\"tablet\"</code> لو أقل من 1024، و<code>\"desktop\"</code> غير كده.",
   "starter": "function layoutFor(width) {\n\n}\n",
   "solution": "function layoutFor(width) {\n  if (width < 600) return \"mobile\";\n  if (width < 1024) return \"tablet\";\n  return \"desktop\";\n}",
   "hints": [
    "قارن بالترتيب من الأصغر للأكبر."
   ],
   "checks": [
    {
     "label": "موبايل 390",
     "expr": "layoutFor(390)",
     "expect": "mobile"
    },
    {
     "label": "تابلت 820",
     "expr": "layoutFor(820)",
     "expect": "tablet"
    },
    {
     "label": "لابتوب 1280",
     "expr": "layoutFor(1280)",
     "expect": "desktop"
    }
   ]
  },
  {
   "id": "mb-02",
   "title": "الشاشات والتنقل",
   "minutes": 9,
   "mode": "js",
   "goal": "تنظّم التطبيق كشاشات وتمرّر بيانات بينها."
  },
  {
   "id": "mb-03",
   "title": "الحالة في الموبايل",
   "minutes": 9,
   "mode": "js",
   "goal": "تحدّث الشاشة لما البيانات تتغير من غير ما تعيد تحميل."
  },
  {
   "id": "mb-04",
   "title": "التخزين على الجهاز",
   "minutes": 9,
   "mode": "js",
   "goal": "تحفظ بيانات المستخدم تفضل بعد ما يقفل التطبيق."
  },
  {
   "id": "mb-05",
   "title": "الاتصال بالـ API",
   "minutes": 10,
   "mode": "js",
   "goal": "تجيب بيانات من السيرفر وتتعامل مع الأخطاء."
  },
  {
   "id": "mb-06",
   "title": "الأداء والبناء",
   "minutes": 9,
   "mode": "js",
   "goal": "تعرف إيه اللي بيبطّأ التطبيق وإزاي تنشره."
  }
 ]
});
