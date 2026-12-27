window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
 "id": "algorithms",
 "title": "الخوارزميات",
 "subtitle": "التفكير اللي بيسألوا عليه في المقابلات",
 "ico": "🧩",
 "color": "#a78bfa",
 "desc": "إزاي تحل مسألة بكفاءة: قياس التكلفة، البحث، الترتيب، والتكرار. ده الفرق بين كود بيشتغل وكود بيشتغل صح.",
 "lessons": [
  {
   "id": "alg-01",
   "title": "تكلفة الكود (Big O)",
   "minutes": 8,
   "mode": "js",
   "goal": "تعرف إمتى الكود بيبقى بطيء مع البيانات الكبيرة.",
   "blocks": [],
   "task": "اكتب <code>hasDuplicate(arr)</code> بترجع true لو فيه تكرار. لازم تكون <code>O(n)</code> — يعني من غير حلقتين متداخلتين.",
   "starter": "function hasDuplicate(arr) {\n\n}\n",
   "solution": "function hasDuplicate(arr) {\n  const seen = new Set();\n  for (const x of arr) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}",
   "hints": [
    "استخدم Set لللي شفته قبل كده.",
    "مرة واحدة على المصفوفة بس."
   ],
   "checks": [
    {
     "label": "بيكتشف التكرار",
     "expr": "hasDuplicate([1,2,3,2])",
     "expect": true
    },
    {
     "label": "nothing تكرار",
     "expr": "hasDuplicate([1,2,3])",
     "expect": false
    }
   ]
  },
  {
   "id": "alg-02",
   "title": "البحث الثنائي",
   "minutes": 9,
   "mode": "js",
   "goal": "تبحث في مصفوفة مرتبة بسرعة لوغاريتمية."
  },
  {
   "id": "alg-03",
   "title": "الترتيب",
   "minutes": 9,
   "mode": "js",
   "goal": "تفهم إزاي الترتيب بيشتغل من جوه."
  },
  {
   "id": "alg-04",
   "title": "التكرار (Recursion)",
   "minutes": 9,
   "mode": "js",
   "goal": "تكتب دالة بتنادي نفسها."
  },
  {
   "id": "alg-05",
   "title": "مشكلة حقيقية: تكرار الحروف",
   "minutes": 10,
   "mode": "js",
   "goal": "تحل مسألة مقابلة كاملة بخطوات."
  }
 ]
});
