window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
 "id": "react",
 "title": "React",
 "subtitle": "بناء واجهات حديثة",
 "ico": "⚛️",
 "color": "#22e1ff",
 "desc": "أشهر مكتبة واجهات في العالم. هتفهم المكوّنات والخصائص والحالة — بنفس المنطق اللي React بيشتغل بيه جوه.",
 "lessons": [
  {
   "id": "react-01",
   "title": "المكوّن (Component)",
   "minutes": 7,
   "mode": "js",
   "goal": "تفهم إن المكوّن دالة بترجع واجهة.",
   "blocks": [],
   "task": "اكتب <code>Welcome()</code> بترجع عنصر <code>{ type: \"h1\", props: { children: \"Hello World\" } }</code>.",
   "starter": "function Welcome() {\n\n}\n",
   "solution": "function Welcome() {\n  return { type: \"h1\", props: { children: \"Hello World\" } };\n}",
   "hints": [
    "الدالة بترجع كائن فيه type و props، وجوه props فيه children."
   ],
   "checks": [
    {
     "label": "النوع h1",
     "expr": "Welcome().type",
     "expect": "h1"
    },
    {
     "label": "النص صح",
     "expr": "Welcome().props.children",
     "expect": "Hello World"
    }
   ]
  },
  {
   "id": "react-02",
   "title": "الخصائص (Props)",
   "minutes": 8,
   "mode": "js",
   "goal": "تمرر بيانات لمكوّن."
  },
  {
   "id": "react-03",
   "title": "الحالة (State)",
   "minutes": 9,
   "mode": "js",
   "goal": "تغيّر الحالة من غير ما تعدّل الأصل."
  },
  {
   "id": "react-04",
   "title": "القوائم والمفاتيح",
   "minutes": 8,
   "mode": "js",
   "goal": "ترسم مصفوفة عناصر بمفاتيح صح."
  },
  {
   "id": "react-05",
   "title": "الأحداث",
   "minutes": 7,
   "mode": "js",
   "goal": "تربط دالة بزر."
  },
  {
   "id": "react-06",
   "title": "مشروع: منطق تطبيق React",
   "minutes": 15,
   "mode": "js",
   "goal": "تبني reducer كامل لتطبيق مهام."
  }
 ]
});
