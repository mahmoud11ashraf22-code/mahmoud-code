/* MAHMOUD CODE — catalog entries added with the new tracks (loaded after app2.js) */
window.TRACK_CATALOG = (window.TRACK_CATALOG || []).concat([
  { id: 'gamedev', n: 18, level: 'متوسط', title: 'تطوير الألعاب', ico: '🎮', desc: 'حلقة اللعبة، فيزياء، تصادم، ونقاط.' },
  { id: 'datasci', n: 19, level: 'متقدم', title: 'علم البيانات', ico: '📊', desc: 'تنظيف، تلخيص، شذوذ، وتجميع وارتباط.' },
  { id: 'mobile', n: 20, level: 'متوسط', title: 'تطوير الموبايل', ico: '📱', desc: 'React Native: شاشات، حالة، تخزين، وAPI.' },
  { id: 'career', n: 21, level: 'مبتدئ', title: 'المسار الوظيفي', ico: '💼', desc: 'CV، لينكدإن، مقابلات، وتفاوض على العرض.' }
]);

// fix stale labels and hide tracks without content
window.TRACK_CATALOG.forEach(function (x) {
  if (x.id === 'algorithms') x.desc = 'التفكير الخوارزمي للمقابلات: تكلفة، بحث، وترتيب.';
});
window.TRACK_CATALOG = window.TRACK_CATALOG.filter(function (x) { return x.id !== 'uiux'; });
