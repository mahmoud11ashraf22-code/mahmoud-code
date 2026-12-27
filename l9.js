window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
 "id": "uiux",
 "title": "UI/UX",
 "subtitle": "تصميم بيخلي المستخدم يوصل لحاجته",
 "ico": "✏️",
 "color": "#ff7ac6",
 "desc": "الفرق بين شاشة حلوة وشاشة بتشتغل: تباين مقروء، مسافات منطقية، رحلة واضحة، ونماذج بتقول للمستخدم إيه الغلط. هتكتب القواعد كود وتقيسها.",
 "lessons": [
  {
   "id": "ux-01",
   "title": "إيه اللي يخلي الشاشة مفهومة",
   "minutes": 8,
   "mode": "js",
   "goal": "تفحص أي شاشة بالعناصر اللي لازم تكون موجودة.",
   "blocks": [],
   "task": "اكتب <code>audit(screen)</code> بترجع مصفوفة المشاكل: <code>\"missing title\"</code> لو nothing title، <code>\"primary button missing\"</code> لو nothing primaryAction، <code>\"no way out\"</code> لو nothing errorHelp ولا back.",
   "starter": "function audit(screen) {\n\n}\n",
   "solution": "function audit(screen) {\n  const out = [];\n  if (!screen.title) out.push(\"missing title\");\n  if (!screen.primaryAction) out.push(\"primary button missing\");\n  if (!screen.errorHelp && !screen.back) out.push(\"no way out\");\n  return out;\n}",
   "hints": [
    "اجمع المشاكل في مصفوفة.",
    "اختبر كل شرط لوحده."
   ],
   "checks": [
    {
     "label": "شاشة كاملة = nothing مشاكل",
     "expr": "JSON.stringify(audit({title:\"دخول\",primaryAction:\"دخول\",errorHelp:\"مساعدة\"}))",
     "expect": "[]"
    },
    {
     "label": "بيكتشف العنوان الناقص",
     "expr": "audit({primaryAction:\"دخول\",errorHelp:\"مساعدة\"})[0]",
     "expect": "missing title"
    },
    {
     "label": "بيكتشف إن no way out",
     "expr": "audit({title:\"x\",primaryAction:\"y\"}).length",
     "expect": 1
    }
   ]
  },
  {
   "id": "ux-02",
   "title": "التباين والقراءة",
   "minutes": 9,
   "mode": "js",
   "goal": "تحسب تباين لونين وتعرف مقروء ولا لأ."
  },
  {
   "id": "ux-03",
   "title": "المسافات والخطوط",
   "minutes": 8,
   "mode": "js",
   "goal": "تبني مقياس مسافات ومقياس خطوط ثابتين."
  },
  {
   "id": "ux-04",
   "title": "رحلة المستخدم",
   "minutes": 9,
   "mode": "js",
   "goal": "تتأكد إن كل خطوة في الرحلة ليها رجوع ومخرج."
  },
  {
   "id": "ux-05",
   "title": "النماذج والأخطاء",
   "minutes": 9,
   "mode": "js",
   "goal": "تكتب رسائل خطأ بتقول للمستخدم يعمل إيه."
  },
  {
   "id": "ux-06",
   "title": "اختبار قابلية الاستخدام",
   "minutes": 9,
   "mode": "js",
   "goal": "تقيس إذا كان التصميم شغال ولا لأ بأرقام."
  }
 ]
});
