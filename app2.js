/* MAHMOUD CODE — extra pages: playground, challenges, debug lab, review, interview, mentor, verify */
window.TRACK_CATALOG = [
  { id: 'fundamentals', n: 1, level: 'مبتدئ', title: 'أساسيات البرمجة', ico: '🧠', desc: 'التفكير المنطقي والخوارزميات قبل أي لغة.' },
  { id: 'html', n: 2, level: 'مبتدئ', title: 'HTML', ico: '🧱', desc: 'هيكل صفحات الويب.' },
  { id: 'css', n: 3, level: 'مبتدئ', title: 'CSS', ico: '🎨', desc: 'التصميم والتجاوب.' },
  { id: 'js', n: 4, level: 'متوسط', title: 'JavaScript', ico: '⚙️', desc: 'المنطق والتفاعل.' },
  { id: 'react', n: 5, level: 'متوسط', title: 'React', ico: '⚛️', desc: 'واجهات حديثة بمكوّنات.' },
  { id: 'python', n: 6, level: 'متوسط', title: 'Python', ico: '🐍', desc: 'الباك اند والبيانات والذكاء الاصطناعي.' },
  { id: 'backend', n: 7, level: 'متقدم', title: 'تطوير الباك اند', ico: '🖥️', desc: 'سيرفرات و APIs وأمان.' },
  { id: 'databases', n: 8, level: 'متقدم', title: 'قواعد البيانات', ico: '🧮', desc: 'SQL وتصميم الجداول.' },
  { id: 'git', n: 9, level: 'مبتدئ', title: 'Git و GitHub', ico: '🌿', desc: 'حفظ الشغل والعمل الجماعي.' },
  { id: 'projects', n: 10, level: 'احترافي', title: 'مختبر المشاريع', ico: '🛠️', desc: 'مشاريع حقيقية بتقييم.' },
  { id: 'cpp', n: 11, level: 'متقدم', title: 'C++', ico: '➕', desc: 'الأداء والأنظمة: المتغيرات، الدوال، vector، والمؤشرات.' },
  { id: 'fullstack', n: 12, level: 'احترافي', title: 'فول ستاك', ico: '🧩', desc: 'دورة البيانات وحالات الواجهة.' },
  { id: 'apis', n: 13, level: 'متقدم', title: 'APIs والتكامل', ico: '🔌', desc: 'fetch وأخطاء وتصميم endpoints.' },
  { id: 'security', n: 14, level: 'احترافي', title: 'الأمان السيبراني', ico: '🛡️', desc: 'الثغرات الأشهر وإزاي تسدها.' },
  { id: 'ai', n: 15, level: 'احترافي', title: 'الذكاء الاصطناعي', ico: '🤖', desc: 'ابنِ موديل من الصفر: خطأ، تدريب، تصنيف، وتقييم.' },
  { id: 'algorithms', n: 16, level: 'متقدم', title: 'الخوارزميات وهياكل البيانات', ico: '🧩', desc: 'التفكير الخوارزمي للمقابلات: تكلفة، بحث، وترتيب.' },
  { id: 'uiux', n: 17, level: 'متوسط', title: 'UI/UX', ico: '✏️', desc: 'تباين، مسافات، رحلة المستخدم، واختبار قابلية الاستخدام.' }
];

window.INTERVIEW = [
  { q: 'عرّف نفسك في 30 ثانية كمطوّر.', a: 'اسمك + آخر مشروع عملته + التقنيات اللي استخدمتها + إيه اللي بتتعلمه دلوقتي. مفيش حياة شخصية، ومفيش مبالغة.', tag: 'عام' },
  { q: 'إيه الفرق بين let و const و var؟', a: 'let متغير بيتغير في نطاق البلوك، const ثابت الإسناد (بس محتوى الكائن ممكن يتغير)، var قديمة ونطاقها الدالة وبترفع للأعلى (hoisting).', tag: 'JavaScript' },
  { q: 'إيه الفرق بين == و ===؟', a: '== بتقارن بعد تحويل النوع، === بتقارن النوع والقيمة. استخدم === دايمًا.', tag: 'JavaScript' },
  { q: 'إيه الـ DOM؟', a: 'تمثيل الصفحة كشجرة عناصر في الذاكرة، وJS بتقرا وتعدّل فيها.', tag: 'JavaScript' },
  { q: 'إيه الفرق بين margin و padding؟', a: 'padding مسافة جوه العنصر بين المحتوى والإطار، margin مسافة بره العنصر.', tag: 'CSS' },
  { q: 'إزاي تعمل تصميم متجاوب؟', a: 'viewport meta + وحدات مرنة + flexbox/grid + media queries، وابدأ من الموبايل.', tag: 'CSS' },
  { q: 'إيه اللي بيحصل لما تكتب URL وتدوس Enter؟', a: 'DNS بيحوّل الدومين لـ IP، اتصال TCP/TLS، request HTTP، السيرفر بيرد، المتصفح بيرسم. (بالترتيب ده).', tag: 'عام' },
  { q: 'إيه كود الحالة 200 و 404 و 500؟', a: '200 نجاح، 404 المورد مش موجود، 500 خطأ في السيرفر.', tag: 'Backend' },
  { q: 'إيه الفرق بين GET و POST؟', a: 'GET بيقرا بيانات ومفيش body، POST بيبعت بيانات في الـ body وبيعمل تغيير.', tag: 'Backend' },
  { q: 'إيه وظيفة git branch؟', a: 'بتعمل خط تطوير مستقل عشان تجرب من غير ما تأثر على الفرع الأساسي.', tag: 'Git' },
  { q: 'إيه هو الـ closure في JS؟', a: 'دالة بتتذكر المتغيرات اللي في النطاق اللي اتولدت فيه حتى بعد ما الدالة الأم تخلص.', tag: 'JavaScript' },
  { q: 'لو عندك مشروع كبير، إزاي تبدأ فيه؟', a: 'تفكيك لمهام صغيرة، تصميم البيانات، بناء أصغر نسخة شغالة (MVP)، اختبار، بعدين توسيع.', tag: 'عام' }
];

window.REVIEW = [
  { code: 'for (let i = 0; i <= arr.length; i++) {\n  sum += arr[i];\n}', q: 'إيه المشكلة في الكود ده؟', opts: ['مفيش مشكلة', 'الشرط <= بيعدي حدود المصفوفة فبيجمع undefined', 'لازم var بدل let', 'sum لازم تكون const'], a: 1, why: 'آخر فهرس هو length-1، فـ <= بيوصل لعنصر مش موجود.' },
  { code: 'const user = null;\nconsole.log(user.name);', q: 'إيه اللي هيحصل؟', opts: ['هيطبع null', 'هيطبع undefined', 'TypeError: cannot read property of null', 'هيشتغل عادي'], a: 2, why: 'قراءة خاصية من null بترمي TypeError.' },
  { code: 'function add(a, b) {\n  a + b;\n}', q: 'إيه الغلط؟', opts: ['المعاملات غلط', 'نسينا return فالدالة بترجع undefined', 'لازم console.log', 'مفيش غلط'], a: 1, why: 'بدون return الدالة بترجع undefined.' },
  { code: 'document.querySelector(".btn").addEventListener("click", doThing());', q: 'إيه المشكلة؟', opts: ['مفيش مشكلة', 'بنستدعي doThing فورًا بدل ما نمررها', 'addEventListener غلط', 'لازم onclick'], a: 1, why: 'الأقواس بتنفّذ الدالة وقت التعريف — المطلوب تمرير الدالة نفسها.' },
  { code: 'const arr = [1,2,3];\nconst copy = arr;\ncopy.push(4);', q: 'إيه النتيجة على arr؟', opts: ['arr فضلت [1,2,3]', 'arr بقت [1,2,3,4] لأن copy مرجع لنفس المصفوفة', 'خطأ', 'arr بقت [4]'], a: 1, why: 'الإسناد بينسخ المرجع مش القيمة.' },
  { code: 'if (score = 90) {\n  pass();\n}', q: 'إيه الغلط؟', opts: ['مفيش غلط', 'استخدمنا = بدل === فده إسناد مش مقارنة', 'لازم else', 'score لازم تكون let'], a: 1, why: '= إسناد، والمقارنة ===.' },
  { code: 'body { color: #fff }\n/* الخلفية بيضاء والنص مش ظاهر */', q: 'إيه الحل الصح؟', opts: ['نكبر الخط', 'نحدد خلفية غامقة أو نص غامق — لازم تباين كافي', 'نشيل color', 'مفيش مشكلة'], a: 1, why: 'نص أبيض على خلفية بيضاء = تباين صفر، لازم تباين كافي للقراءة.' },
  { code: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}', q: 'إيه اللي هيطبع؟', opts: ['0 1 2', '3 3 3', '0 0 0', 'خطأ'], a: 1, why: 'var مش بلوكية، فكل الدوال بتشوف نفس i بعد ما الحلقة خلصت.' }
];
