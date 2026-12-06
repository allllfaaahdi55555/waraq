import type { Locale } from '../i18n/ui';

export type ServiceMediaKey =
  | 'ask-a-librarian'
  | 'feedback'
  | 'courses'
  | 'tools'
  | 'staff'
  | 'announcement-reading'
  | 'announcement-learning';

export type ServiceMediaItem = {
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
  credit: Record<Locale, string>;
  license: string;
  sourceUrl: string;
};

// library-reading-area-*.webp: Leo Okuyama, Unsplash License.
// https://unsplash.com/photos/books-on-shelves-in-a-modern-library-reading-area-kmVR1xWdSxs
const base = import.meta.env.BASE_URL;

export const serviceMedia: Record<ServiceMediaKey, ServiceMediaItem> = {
  'ask-a-librarian': {
    src: `${base}assets/photos/service-ask-librarian.webp`,
    width: 800,
    height: 1200,
    alt: {
      en: 'Sunlit reading room interior at The Portico Library with tiered bookshelves and study tables.',
      ar: 'قاعة مطالعة مضاءة بنور النهار في مكتبة بورتيكو تضم رفوف كتب وطاولات دراسة.',
    },
    caption: {
      en: 'The Portico Library reading room, Manchester — a quiet reference tradition.',
      ar: 'قاعة المطالعة في مكتبة بورتيكو، مانشستر — تقليد عريق في الإرشاد المرجعي.',
    },
    credit: {
      en: 'Wikimedia Commons (CC0 Public Domain)',
      ar: 'ويكيميديا كومنز (ملكية عامة CC0)',
    },
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Portico_Library_Reading_Room.jpg',
  },
  feedback: {
    src: `${base}assets/photos/service-feedback.webp`,
    width: 1200,
    height: 800,
    alt: {
      en: 'Gothic vaulted reading room enclosure with wooden desks and warm lamps at The John Rylands Library.',
      ar: 'مقصورة قراءة مقبّبة بطاولات خشبية ومصابيح دافئة في مكتبة جون رايلاندز.',
    },
    caption: {
      en: 'Reading alcove at The John Rylands Library — shaped by reader care and stewardship.',
      ar: 'مقصورة القراءة في مكتبة جون رايلاندز — صُمّمت بعناية القرّاء وصون المعرفة.',
    },
    credit: {
      en: 'Wikimedia Commons (CC0 Public Domain)',
      ar: 'ويكيميديا كومنز (ملكية عامة CC0)',
    },
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_John_Rylands_Library_Reading_Room_Enclosure.jpg',
  },
  courses: {
    src: `${base}assets/photos/service-courses.webp`,
    width: 1200,
    height: 800,
    alt: {
      en: 'Historic terrestrial globe standing beside wooden library galleries in the Nottebohm Room, Antwerp.',
      ar: 'كرة أرضية تاريخية في قاعة نوتيبوم بمكتبة التراث في أنتويرب محاطة برفوف الكتب الخشبية.',
    },
    caption: {
      en: 'Nottebohm Heritage Library, Antwerp — structured inquiry across geography and history.',
      ar: 'مكتبة نوتيبوم التراثية، أنتويرب — دراسة منهجية عبر الجغرافيا والتاريخ.',
    },
    credit: {
      en: 'Hendrik Conscience Heritage Library via Wikimedia Commons (CC BY-SA 4.0)',
      ar: 'مكتبة هندريك كونشنس عبر ويكيميديا كومنز (CC BY-SA 4.0)',
    },
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Big_globe_notenbohm_library.jpg',
  },
  tools: {
    src: `${base}assets/photos/service-tools.webp`,
    width: 899,
    height: 1200,
    alt: {
      en: 'Engraved brass planispheric astrolabe crafted by Muhammad Zaman al-Munajjim al-Asturlabi, 1654–55.',
      ar: 'أسطرلاب نحاسي منقوش صنعه محمد زمان المنجم الأسطرلابي سنة ١٠٦٥هـ / ١٦٥٤–١٦٥٥م.',
    },
    caption: {
      en: 'Planispheric Astrolabe (1065 AH / 1654–55 CE) — The Metropolitan Museum of Art.',
      ar: 'أسطرلاب مسطّح (١٠٦٥هـ / ١٦٥٤–١٦٥٥م) — متحف المتروبوليتان للفنون.',
    },
    credit: {
      en: 'The Metropolitan Museum of Art Open Access (CC0)',
      ar: 'متحف المتروبوليتان للفنون — وصول مفتوح (CC0)',
    },
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Planispheric_Astrolabe_MET_DP170383.jpg',
  },
  staff: {
    src: `${base}assets/photos/service-staff.webp`,
    width: 900,
    height: 1200,
    alt: {
      en: 'Curved multi-tier bookshelves inside the Stockholm Public Library rotunda.',
      ar: 'رفوف الكتب الدائرية متعددة الطوابق في القاعة المستديرة لمكتبة ستوكهولم العامة.',
    },
    caption: {
      en: 'Stockholm Public Library rotunda — cataloguing, verification, and collection care.',
      ar: 'القاعة الدائرية بمكتبة ستوكهولم العامة — الفهرسة والتحقّق والعناية بالمجموعات.',
    },
    credit: {
      en: 'Wikimedia Commons (CC0 Public Domain)',
      ar: 'ويكيميديا كومنز (ملكية عامة CC0)',
    },
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Stockholm_Public_Library_stacks.jpg',
  },
  'announcement-reading': {
    src: `${base}assets/photos/announcement-reading.webp`,
    width: 1200,
    height: 801,
    alt: {
      en: 'Main Reading Room of the Library of Congress with arched windows and concentric reader desks.',
      ar: 'قاعة المطالعة الرئيسية في مكتبة الكونغرس بنوافذها المقوّسة ومكاتب القرّاء الدائرية.',
    },
    caption: {
      en: 'Main Reading Room, Library of Congress (Carol M. Highsmith Archive).',
      ar: 'قاعة المطالعة الرئيسية، مكتبة الكونغرس (أرشيف كارول إم. هايسميث).',
    },
    credit: {
      en: 'Library of Congress / Wikimedia Commons (Public Domain)',
      ar: 'مكتبة الكونغرس / ويكيميديا كومنز (ملكية عامة)',
    },
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:LOC_Main_Reading_Room_Highsmith.jpg',
  },
  'announcement-learning': {
    src: `${base}assets/photos/announcement-learning.webp`,
    width: 1200,
    height: 836,
    alt: {
      en: 'Bright contemporary reading room with rows of study tables and bookshelves.',
      ar: 'قاعة مطالعة حديثة مضيئة بصفوف من طاولات الدراسة ورفوف الكتب.',
    },
    caption: {
      en: 'Central Library reading room — open shelves for independent study and coursework.',
      ar: 'قاعة المطالعة في المكتبة المركزية — رفوف مفتوحة للدراسة الذاتية والمقررات.',
    },
    credit: {
      en: 'Wikimedia Commons (CC0 Public Domain)',
      ar: 'ويكيميديا كومنز (ملكية عامة CC0)',
    },
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Reading_room_of_Central_library_iitd.jpg',
  },
};
