/* capstone lessons (titles only — content is server-side) */
(function () {
  var CAP = [
 {
  "id": "cpp-cap",
  "title": "مشروع نهاية المسار: آلة حاسبة سطر أوامر",
  "minutes": 25,
  "mode": "cpp",
  "goal": "تجمع كل اللي اتعلمته في برنامج C++ واحد بيشتغل فعلًا.",
  "capstone": true,
  "track": "cpp"
 },
 {
  "id": "mb-cap",
  "title": "مشروع نهاية المسار: شاشة قائمة وتفاصيل",
  "minutes": 25,
  "mode": "js",
  "goal": "تبني تدفق تطبيق موبايل كامل: تحميل قائمة، اختيار عنصر، شاشة تفاصيل، ومعالجة الخطأ.",
  "capstone": true,
  "track": "mobile"
 }
];
  CAP.forEach(function (l) {
    var t = (window.CURRICULUM || []).filter(function (x) { return x.id === l.track; })[0];
    if (t && !(t.lessons || []).some(function (y) { return y.id === l.id; })) (t.lessons = t.lessons || []).push(l);
  });
})();
