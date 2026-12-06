import type { Locale } from './ui';
export type InfoPageName = 'about' | 'policies';
interface InfoCopy {
  title: string; description: string; heading: string; lead: string;
  sections: { id: string; title: string; paragraphs: string[] }[];
}
// Trusted editorial HTML only; resource metadata is never rendered as HTML.
const en: Record<InfoPageName, InfoCopy> = {
  about: {
    title: 'About the library', description: 'Waraq is a bilingual digital library serving students, teachers, library staff, and public readers.',
    heading: 'About Waraq Library', lead: 'Waraq is a bilingual digital library for students, teachers, library staff, and public readers.',
    sections: [
      { id: 'mission-title', title: 'Our purpose', paragraphs: [
        'The library helps students and independent readers find trustworthy sources for coursework, personal inquiry, and reading for enjoyment. It encourages every reader to compare editions, check provenance, and understand where information comes from.',
      ] },
      { id: 'readers-title', title: 'Students, teachers, staff, and public readers', paragraphs: [
        'Students and public readers can search the catalogue, build personal bookshelves, and listen to pages with built-in reading tools. Teachers and library staff can browse by subject and grade level, review bibliographic metadata, and prepare local catalogue drafts.',
      ] },
      { id: 'scope-title', title: 'The collection', paragraphs: [
        'The collection includes literature, mathematics, science, the arts, and the humanities. It brings together books, articles, primary sources, and interactive activities.',
      ] },
      { id: 'today-title', title: 'Using the library', paragraphs: [
        'Most resources open on the provider’s site. Check the resource page for access requirements, suggested grades, and reuse terms.',
        'You can browse the library in English or Arabic. Titles stay in their original language; descriptions and rights notes are in English.',
      ] },
    ],
  },
  policies: {
    title: 'Library policies', description: 'Policies on resource selection, copyright, preservation, privacy, and responsible AI use.',
    heading: 'Library policies', lead: 'How Waraq selects, describes, and cares for its collection.',
    sections: [
      { id: 'collection', title: 'Collection development', paragraphs: [
        'Waraq selects resources for educational value, relevance to the school curriculum, accuracy, and ease of use. Selection takes into account reading level, accessibility, historical context, sensitive content, and rights. Suggested grades are guidance, not endorsements or official curriculum approval. Resource notes identify materials intended for teachers or older readers, as well as archived materials.',
        'Waraq subjects are browsing categories. They are separate from recorded subject headings and Dewey Decimal Classification (DDC). A Dewey number is included only with a source and may refer to another edition. Selected catalogue fields align with MARC21; the exports are not complete MARC21 records.',
      ] },
      { id: 'copyright', title: 'Copyright & licensing', paragraphs: [
        'Free access does not mean free reuse. Check the rights statement and the provider’s terms before copying or sharing material. Credit the creators and keep any required notices. Project Gutenberg’s public-domain statements apply in the United States, not necessarily elsewhere. Check artwork rights separately from text rights.',
        'Most resources remain on their providers’ sites. Waraq offers NASA’s original <i>Earth As Art</i> PDF with its credits intact, under NASA’s media-use guidance. That does not clear all NASA or third-party material for reuse. Resource pages flag unresolved rights, including conflicting licenses for OpenStax’s <i>Physics</i> and <i>Elementary Algebra</i>, and different rights within Library of Congress collections.',
      ] },
      { id: 'preservation', title: 'Digital preservation', paragraphs: [
        'Waraq keeps catalogue records with their sources, edition details, and rights notes. NASA’s <i>Earth As Art</i> is the only full text kept by the library. Linked resources and cover images are not archived here and may become unavailable.',
        'JSON and CSV downloads include the entire catalogue, not just search results. They contain records, not books or artwork, and do not replace a full backup. When opening CSV in a spreadsheet, import ISBN, other identifiers, and Dewey numbers as text so the spreadsheet does not change them.',
        'The maintenance plan calls for independent backups, recovery practice, and a link review each term and after reports. These are planned procedures, not a record of completed maintenance.',
      ] },
      { id: 'governance', title: 'Governance & privacy', paragraphs: [
        'The school should appoint a librarian or maintainer to oversee the collection and review reports. Only authorized maintainers should publish changes. Before publishing, check the source for accuracy, suitability, rights, and bias. Verify corrections and replacement links, record the reasons for changes, and keep warnings that still apply. Archived CDC material is not current medical guidance.',
        'Waraq does not require student accounts. Search terms appear in the page address and may stay in browser history. Staff changes apply in the browser profile where they were made. They do not change what other visitors see. Keep personal information and passwords out of searches and drafts. External sites have their own privacy policies and may require sign-in.',
        'My Library keeps saved resources, bookshelves and recent visits in this browser profile. On a shared computer, you can turn off visit recording or clear My Library before you leave. This does not clear the browser’s own history. Shared reading-list links contain only public catalogue identifiers. Keep JSON backups private because they can include bookshelf names, descriptions and visits.',
        '<a href="https://formspree.io/legal/privacy-policy/">Formspree</a> receives and stores messages sent through the library forms and forwards them to the library contact. We use the messages to review suggestions and reports or answer questions. We do not publish them. Only Ask a librarian requires an email address, so we can reply. Do not send student names, IDs, school records, or passwords.',
      ] },
      { id: 'ai', title: 'Responsible AI', paragraphs: [
        'AI can help suggest keywords, draft descriptions, extract text when permitted, or explain a topic alongside reliable sources. Do not send student information or restricted material to an AI service.',
        'Check AI-assisted material against original sources before publishing or sharing it. Cite the evidence, record significant AI assistance in the verification notes, and leave unverified facts blank. People decide what to publish and which grades to suggest. For example, check whether a resource is a single handout or a full course before describing it.',
      ] },
      { id: 'report', title: 'Contact & support', paragraphs: [
        'Use Feedback or reports to suggest a resource, report a broken link, or point out an error. Use Ask a librarian for help finding resources, researching a topic, or citing a source. If you cannot use the forms, ask your teacher or school librarian.',
      ] },
    ],
  },
};
const ar: Record<InfoPageName, InfoCopy> = {
  about: {
    title: 'عن المكتبة', description: 'مكتبة ورق مكتبة رقمية ثنائية اللغة تخدم الطلبة والمعلمين وأمناء المكتبات وعموم القرّاء.',
    heading: 'عن مكتبة ورق', lead: 'مكتبة ورق مكتبة رقمية ثنائية اللغة للطلبة والمعلمين وأمناء المكتبات وعموم القرّاء.',
    sections: [
      { id: 'mission-title', title: 'هدف المكتبة', paragraphs: [
        'تساعد المكتبة الطلبة والقرّاء المستقلين على إيجاد مصادر موثوقة للدراسة والبحث والقراءة الحرّة، وتشجّعهم على مقارنة الطبعات والتحقّق من أصل المعلومات وموثوقيتها.',
      ] },
      { id: 'readers-title', title: 'للطلبة والمعلمين وأمناء المكتبات وعموم القرّاء', paragraphs: [
        'يمكن للطلبة وعموم القرّاء البحث في الفهرس وبناء رفوفهم الخاصة والاستماع إلى النصوص عبر أدوات القراءة المدمجة. كما يمكن للمعلمين وأمناء المكتبات التصفّح حسب الموضوع والصف ومراجعة البيانات الببليوغرافية وإعداد مسودّات الفهرسة المحلية.',
      ] },
      { id: 'scope-title', title: 'مجموعة المكتبة', paragraphs: [
        'تضم المجموعة كتبًا ومقالات ومصادر أولية وأنشطة تفاعلية في الأدب والرياضيات والعلوم والفنون والعلوم الإنسانية.',
      ] },
      { id: 'today-title', title: 'استخدام المكتبة', paragraphs: [
        'تفتح معظم المصادر على مواقع الجهات التي تقدّمها. وتبيّن صفحة كل مصدر شروط الوصول إليه والصفوف المقترحة وشروط إعادة استخدامه.',
        'يمكنك تصفّح المكتبة بالعربية أو الإنجليزية. تبقى العناوين بلغتها الأصلية، وتظهر الأوصاف وملاحظات الحقوق بالإنجليزية.',
      ] },
    ],
  },
  policies: {
    title: 'سياسات المكتبة', description: 'سياسات مكتبة ورق لاختيار المصادر وحقوق النشر والحفظ الرقمي والخصوصية والاستخدام المسؤول للذكاء الاصطناعي.',
    heading: 'سياسات المكتبة', lead: 'كيف تختار مكتبة ورق مصادرها وتصفها وتحافظ على مجموعتها.',
    sections: [
      { id: 'collection', title: 'تنمية المجموعة', paragraphs: [
        'تختار مكتبة ورق المصادر بحسب فائدتها التعليمية وصلتها بالمنهج ودقة معلوماتها وسهولة استخدامها. وتراعي مستوى القراءة وإمكانات الوصول والسياق التاريخي والمحتوى الحساس وحقوق الاستخدام. الصفوف المقترحة للإرشاد، ولا تعني اعتماد المصدر رسميًا. وتبيّن الملاحظات ما إذا كان المصدر مؤرشفًا أو مخصّصًا للمعلمين أو للطلاب الأكبر سنًا.',
        '«موضوعات ورق» فئات للتصفّح تختلف عن رؤوس الموضوعات المسجّلة وأرقام تصنيف ديوي العشري. لا يُذكر رقم ديوي إلا مع مرجعه، وقد يكون الرقم لطبعة أخرى. تتوافق بعض حقول الفهرس مع معيار MARC21، لكن ملفات التصدير لا تتضمن سجلات كاملة وفق هذا المعيار.',
      ] },
      { id: 'copyright', title: 'حقوق النشر والتراخيص', paragraphs: [
        'قد يكون المصدر متاحًا للقراءة مجانًا من دون أن يُسمح بنسخه أو نشره. قبل إعادة استخدامه، راجع بيان الحقوق وشروط الجهة التي تقدّمه. انسب المواد إلى أصحابها وأبقِ على إشعارات الترخيص المطلوبة. بيانات الملكية العامة في مشروع غوتنبرغ تخص الولايات المتحدة، وقد لا تسري في بلدان أخرى. ولا يشمل إذن استخدام النص بالضرورة الصور المصاحبة له.',
        'تبقى معظم المصادر على مواقع الجهات التي تقدّمها. وتتيح مكتبة ورق ملف ناسا الأصلي لكتاب <bdi lang="en" dir="ltr"><i>Earth As Art</i></bdi> من دون تعديل، مع إبقاء أسماء أصحاب المواد وفق إرشادات ناسا لاستخدام الوسائط. ولا يعني ذلك أن جميع مواد ناسا أو الجهات الأخرى متاحة لإعادة الاستخدام. توضّح صفحات المصادر حالات عدم اليقين، مثل تعارض تراخيص كتابَي <bdi lang="en" dir="ltr"><i>Physics</i></bdi> و<bdi lang="en" dir="ltr"><i>Elementary Algebra</i></bdi> من OpenStax، واختلاف الحقوق بين مواد مكتبة الكونغرس.',
      ] },
      { id: 'preservation', title: 'الحفظ الرقمي', paragraphs: [
        'تحتفظ مكتبة ورق بسجلات الفهرس مع مراجعها وبيانات الطبعات والحقوق. وكتاب ناسا <bdi lang="en" dir="ltr"><i>Earth As Art</i></bdi> هو النص الكامل الوحيد المحفوظ لدى المكتبة. لا تؤرشف المكتبة المصادر الخارجية أو صور الأغلفة، وقد تتوقف الجهات التي تستضيفها عن إتاحتها.',
        'تشمل ملفات JSON وCSV الفهرس كاملًا، لا نتائج البحث فقط. وهي تحتوي على سجلات الفهرس لا الكتب أو الصور، ولا تُغني عن نسخة احتياطية كاملة. عند فتح ملف CSV في برنامج جداول، استورد أعمدة المعرّفات وأرقام ديوي كنص كي لا يغيّرها البرنامج.',
        'تشمل خطة الصيانة حفظ نسخ احتياطية مستقلة، وتجربة استعادة الموقع، ومراجعة الروابط كل فصل دراسي وعند ورود بلاغ. هذه إجراءات مخطّط لها، وليست سجلًا لأعمال أُنجزت.',
      ] },
      { id: 'governance', title: 'إدارة المكتبة والخصوصية', paragraphs: [
        'على المدرسة تعيين أمين مكتبة أو مسؤول للإشراف على المجموعة ومراجعة البلاغات. ويقتصر نشر التعديلات على الأشخاص المخوّلين. قبل النشر، راجع دقة المصدر وملاءمته وحقوق استخدامه وأي تحيّز في محتواه. تحقّق من التصحيحات والروابط البديلة، وسجّل سبب كل تعديل وأبقِ على التحذيرات التي لا تزال سارية. ولا تُعدّ مواد مراكز مكافحة الأمراض والوقاية منها (CDC) المؤرشفة إرشادات طبية حديثة.',
        'لا تطلب مكتبة ورق من الطلاب إنشاء حساب. تظهر كلمات البحث في عنوان الصفحة وقد تبقى في سجل المتصفح. تسري تغييرات الموظفين في ملف المتصفح الذي أُجريت فيه، ولا تغيّر ما يراه الزوّار الآخرون. لا تكتب معلومات شخصية أو كلمات مرور في البحث أو المسودّات. للمواقع الخارجية سياسات خصوصية خاصة بها، وقد تطلب تسجيل الدخول.',
        'تحتفظ «مكتبتي» بالمصادر المحفوظة والرفوف والزيارات الأخيرة في ملف المتصفح الحالي. على جهاز مشترك، يمكنك إيقاف تسجيل الزيارات أو مسح بيانات «مكتبتي» قبل المغادرة. لا يؤدي ذلك إلى مسح سجل المتصفح نفسه. لا تتضمن روابط قوائم القراءة المشتركة سوى معرّفات المصادر في الفهرس العام. احتفظ بنسخ JSON في مكان خاص، فقد تتضمن أسماء الرفوف وأوصافها وسجل الزيارات.',
        'تستقبل خدمة <a href="https://formspree.io/legal/privacy-policy/" lang="en" dir="ltr">Formspree</a> الرسائل التي ترسلها عبر نماذج المكتبة وتحفظها وتحيلها إلى مسؤول التواصل. نستخدم الرسائل لمراجعة الملاحظات والبلاغات أو للإجابة عن الأسئلة، ولا ننشرها. لا نطلب بريدك الإلكتروني إلا في نموذج «اسأل أمين المكتبة» حتى نتمكن من الرد عليك. لا ترسل أسماء الطلاب أو أرقامهم أو سجلاتهم المدرسية أو كلمات المرور.',
      ] },
      { id: 'ai', title: 'الاستخدام المسؤول للذكاء الاصطناعي', paragraphs: [
        'يمكن استخدام الذكاء الاصطناعي لاقتراح كلمات مفتاحية وصياغة أوصاف أولية واستخراج النصوص عند السماح بذلك، أو لشرح موضوع إلى جانب الرجوع إلى مصادر موثوقة. لا ترسل بيانات الطلاب أو مواد لا يُسمح بمشاركتها إلى أي خدمة ذكاء اصطناعي.',
        'راجع المواد التي ساعد الذكاء الاصطناعي في إعدادها بالرجوع إلى المصادر الأصلية قبل نشرها أو مشاركتها. اذكر المراجع، ووضّح أي دور مهم للأداة في ملاحظات التحقّق، واترك البيانات غير المؤكدة فارغة. يقرّر المسؤولون عن المكتبة ما يُنشر والصفوف التي يُقترح لها كل مصدر. فعند وصف مصدر تعليمي، مثلًا، تأكّد مما إذا كان ورقة نشاط أم مقررًا كاملًا.',
      ] },
      { id: 'report', title: 'التواصل والدعم', paragraphs: [
        'يمكنك اقتراح مصدر أو الإبلاغ عن رابط لا يعمل أو معلومة خاطئة عبر نموذج «ملاحظات أو بلاغات». وإذا احتجت إلى مساعدة في العثور على مصدر أو البحث في موضوع أو توثيق مرجع، فاستخدم نموذج «اسأل أمين المكتبة». إذا لم تتمكن من استخدام النماذج، اسأل معلّمك أو أمين مكتبة مدرستك.',
      ] },
    ],
  },
};
export function infoCopy(page: InfoPageName, locale: Locale) { return (locale === 'ar' ? ar : en)[page]; }
