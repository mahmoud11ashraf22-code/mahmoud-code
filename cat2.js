/* MAHMOUD CODE — catalog entries for the new tracks + label fixes (loaded after app2.js) */
(function () {
  const cat = (window.TRACK_CATALOG = window.TRACK_CATALOG || []);
  const extras = [
    { id: 'gamedev', n: 18, level: 'متوسط', title: 'تطوير الألعاب', ico: '🎮', desc: 'حلقة اللعبة، فيزياء، تصادم، ونقاط.' },
    { id: 'data', n: 19, level: 'متقدم', title: 'علم البيانات', ico: '📊', desc: 'تنظيف، تلخيص، شذوذ، وتجميع وارتباط.' },
    { id: 'mobile', n: 20, level: 'متوسط', title: 'تطوير الموبايل', ico: '📱', desc: 'React Native: شاشات، حالة، تخزين، وAPI.' },
    { id: 'career', n: 21, level: 'مبتدئ', title: 'المسار الوظيفي', ico: '💼', desc: 'CV، لينكدإن، مقابلات، وتفاوض على العرض.' },
    { id: 'debuglab', n: 22, level: 'متوسط', title: 'معمل تصحيح الأخطاء', ico: '🐞', desc: '٥ أخطاء حقيقية: حلقة، دالة، مقارنة، عنصر مش موجود، ونسخ مصفوفة.' },
    { id: 'challenges', n: 24, level: 'مبتدئ', title: 'تمارين ومسائل', ico: '🧩', desc: 'تمارين قصيرة على الأساسيات: مسألة، حل، وتصحيح خطوة بخطوة.' },
    { id: 'webdesign', n: 23, level: 'مبتدئ', title: 'تصميم المواقع وقواعد البيانات', ico: '🎨', desc: 'مشروع واحد من الأول للآخر: موقع مطعم — هيكل، تنسيق، شبكات، فورمز، وقاعدة بيانات.' }
  ];
  extras.forEach(function (e) { if (!cat.some(function (x) { return x.id === e.id; })) cat.push(e); });
  cat.forEach(function (x) {
    if (x.id === 'algorithms') x.desc = 'التفكير الخوارزمي للمقابلات: تكلفة، بحث، وترتيب.';
    if (x.id === 'uiux') { x.desc = 'تباين، مسافات، رحلة المستخدم، واختبار قابلية الاستخدام.'; x.level = 'متوسط'; }
  });
})();
