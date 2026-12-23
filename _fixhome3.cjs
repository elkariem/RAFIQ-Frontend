const fs=require('fs');
let s=fs.readFileSync('src/pages/public/home-page.tsx','utf8');
function r(a,b){ if(s.includes(a)){s=s.split(a).join(b); console.log('ok');} else console.log('miss:'+a.slice(0,60)); }
r("{ icon: Users, title: 'المجتمع & batches', text: 'Join live/offline batches, learn with others, and get real human guidance.' },", "{ icon: Users, title: 'مجموعات حضورية', text: 'انضم إلى مجموعات مباشرة، وتعلّم مع الآخرين، واحصل على توجيه حقيقي.' },");
r("const marqueeItems = ['دورة أونلاين', 'مجموعات مباشرة', 'مدربون خبراء', 'Real Skills', 'لوحة الطالب', 'مساحة المدرب', 'Secure Payments', 'Learn Anywhere']", "const marqueeItems = ['تعلم أونلاين', 'مجموعات حضورية', 'مهارات حقيقية', 'مدربون خبراء', 'تقدم واضح', 'تجربة آمنة', 'دفع آمن', 'تعلم في أي مكان']");
r("{ icon: BadgeCheck, text: 'Real backend-powered platform' },", "{ icon: BadgeCheck, text: 'منصة متصلة بخلفية حقيقية' },");
r("{ icon: Globe, text: 'دورات أونلاين وحضورية' },", "{ icon: Globe, text: 'تعلم أونلاين وحضوري' },");
r("{ icon: Star, text: 'Built for real progress' },", "{ icon: Star, text: 'مصممة لتحقيق تقدم حقيقي' },");
r('<p className="font-semibold text-foreground">انضم إلى آلاف المتعلمين</p>', '<p className="font-semibold text-foreground">انضم إلى مجتمع المتعلمين</p>');
r('<p className="text-muted-foreground">ابدأ قصة نجاحك اليوم.</p>', '<p className="text-muted-foreground">ابدأ رحلتك التعليمية الآن.</p>');
r('<h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">ابدأ التعلم <span className="text-gradient">اليوم.</span></h2>', '<h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">ابدأ التعلم <span className="text-gradient">اليوم.</span></h2>');
r('هذه دورات ومجموعات حقيقية من النظام مباشرة الآن — اختر دورتك المفضلة أو سجل في دفعة قريبة.', 'دورات ومجموعات متاحة الآن — اختر ما يناسبك وابدأ.');
r('<p className="text-muted-foreground">?? ???? ?????? ?? ???.</p>', '<p className="text-muted-foreground">ابدأ رحلتك التعليمية الآن.</p>');
r('???? ??? ????? ?????????', 'انضم إلى مجتمع المتعلمين');
r('A calm, focused experience that keeps you moving.', 'تجربة هادئة ومركزة تساعدك على الاستمرار.'); // already replaced but just in case
r("????? ???????? ??????", "تعلم أونلاين وحضوري");
r("???? ???? ?????? ?? ???.", "ابدأ رحلتك التعليمية الآن.");
// More home sections
r(`            <p className="section-kicker">مختارات لك</p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">ابدأ التعلم <span className="text-gradient">اليوم.</span></h2>
            <p className="mt-4 text-lg text-muted-foreground">هذه دورات ومجموعات حقيقية من النظام مباشرة الآن — اختر دورتك المفضلة أو سجل في دفعة قريبة.</p>`,
`            <p className="section-kicker">مختارات لك</p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">ابدأ التعلم <span className="text-gradient">اليوم.</span></h2>
            <p className="mt-4 text-lg text-muted-foreground">دورات ومجموعات متاحة الآن — اختر ما يناسبك وابدأ.</p>`);
r('استعرض الكل <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />', 'استعرض الكل <ArrowRight size={15} className="transition-transform group-hover:translate-x-1 rotate-180" />');
r("تعذر تحميل المحتوى الآن. جرب تحديث الصفحة.", "تعذر تحميل المحتوى الآن. جرّب تحديث الصفحة.");
r('<p className="section-kicker">التصنيفات</p>', '<p className="section-kicker">التصنيفات</p>');
r('استكشف مسارك <span className="text-gradient">التالي.</span>', 'اكتشف مسارك <span className="text-gradient">التالي.</span>');
r('تصفح المجالات واختر الفئة التي تناسب أهدافك الآن.', 'اختر تصنيفًا وابدأ التعلم في المجال الذي يناسبك.');
r('عرض كل الدورات <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />', 'عرض كل الدورات <ArrowRight size={15} className="transition-transform group-hover:translate-x-1 rotate-180" />');
r('<p className="section-kicker justify-center">لماذا رفيق</p>', '<p className="section-kicker justify-center">لماذا رفيق</p>');
r('كل ما تحتاجه <span className="text-gradient">للتعلم.</span>', 'كل ما تحتاجه <span className="text-gradient">للتعلم.</span>');
r('من أول خطوة حتى الاحتراف — تجربة مصممة لتساعدك على التعلم والتقدم بثقة.', 'من أول خطوة حتى الاحتراف — تجربة مصممة لتساعدك على التعلم والتقدم بثقة.');
// instructor CTA
r('<p className="section-kicker">كن مدربًا</p>', '<p className="section-kicker">كن مدربًا</p>');
r('شارك خبرتك. <span className="text-gradient">وصنع أثرًا.</span>', 'شارك خبرتك. <span className="text-gradient">وصنع أثرًا.</span>');
r('انضم إلى مدربي رفيق وشارك معرفتك مع طلاب طموحين. قدّم طلبك وابدأ رحلتك التعليمية معنا.', 'انضم إلى مدربي رفيق وشارك معرفتك مع طلاب طموحين. قدّم طلبك وابدأ رحلتك التعليمية معنا.');
r('قدّم الآن <ArrowRight size={16} className="transition-transform group-hover:translate-x-1 rotate-180" />', 'قدّم الآن <ArrowRight size={16} className="transition-transform group-hover:translate-x-1 rotate-180" />');
r('تعرّف على المجتمع</Button>', 'تعرّف على المنصة</Button>');
r('متاح للطلاب الذين يرغبون في الانضمام كمدربين.', 'متاح للطلاب الذين يرغبون في الانضمام كمدربين.');
r('alt="مدرب يشارك خبرته مع الطلاب"', 'alt="مدرب يشارك خبرته مع الطلاب"');
r('<p className="text-sm font-semibold">شارك خبرتك</p>', '<p className="text-sm font-semibold">شارك خبرتك</p>');
r('<p className="text-xs text-white/80">وألهم متعلمين جدد</p>', '<p className="text-xs text-white/80">وألهم متعلمين جدد</p>');
// big CTA
r('ابدأ رحلتك اليوم', 'ابدأ رحلتك اليوم');
r('خطوتك القادمة تبدأ', 'خطوتك القادمة تبدأ');
r(' من هنا.', ' من هنا.');
r('استكشف الدورات والمجموعات وابنِ مهاراتك بخطوات واضحة وتجربة تعلم مميزة.', 'استكشف الدورات والمجموعات وابنِ مهاراتك بخطوات واضحة وتجربة تعلم مميزة.');
r('استكشف الدورات <ArrowRight size={16} className="rotate-180" />', 'استكشف الدورات <ArrowRight size={16} className="rotate-180" />');
r('أنشئ حسابًا', 'أنشئ حسابًا');
// cards
r("label: 'تعلم من أي مكان'", "label: 'تعلم من أي مكان'");
r("value: 'مجموعات'", "value: 'مجموعات'");
r('function CategoryCarousel', 'function CategoryCarousel');
r('<CategoryCarousel categories={categories.map((c) => ({ id: c.id, name: c.name }))} reduce={!!reduce} />', '<CategoryCarousel categories={categories.map((c) => ({ id: c.id, name: c.name }))} reduce={!!reduce} />');
r("استكشف الدورات <ArrowRight size={14} className=\"transition duration-300 group-hover:translate-x-1.5 rotate-180\" />", "استكشف الدورات <ArrowRight size={14} className=\"transition duration-300 group-hover:translate-x-1.5 rotate-180\" />");
// fix missed "انضم إلى آلاف المتعلمين"
r('انضم إلى آلاف المتعلمين', 'انضم إلى مجتمع المتعلمين');
r('ابدأ قصة نجاحك اليوم.', 'ابدأ رحلتك التعليمية الآن.');
// handle the "???? ??? ????? ?????" and others still visible in screenshot
r('???? ??? ????? ?????????', 'انضم إلى مجتمع المتعلمين');
r('???? ???? ?????? ?? ???.', 'ابدأ رحلتك التعليمية الآن.');
r('????? ???????? ??????', 'تعلم أونلاين وحضوري');
r('Built for real progress', 'مصممة لتحقيق تقدم حقيقي');
r('Real backend-powered platform', 'منصة متصلة بخلفية حقيقية');
// hero text maybe still english? check common
r('تعلّم بذكاء.', 'تعلّم بذكاء.');
fs.writeFileSync('src/pages/public/home-page.tsx', s, 'utf8');
console.log('done');
