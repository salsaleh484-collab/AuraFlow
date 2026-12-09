/* ==========================================================================
   AuraFlow — Core Module (js/core.js)
   State Management • Navigation • Undo Toast • Modals • Quick Search (Ctrl+K)
   Mobile Bottom Nav • Weekly Backup Reminder • Atmosphere & Al-Ahsa Weather
   ========================================================================== */

window.AuraApp = (() => {
  'use strict';

  const STORAGE_KEY = 'auraflow_state_v2';
  const WEATHER_CACHE_KEY = 'auraflow_ahsa_weather_v1';
  const OPEN_METEO_AHSA_URL =
    'https://api.open-meteo.com/v1/forecast?latitude=25.3833&longitude=49.5833&current_weather=true';

  const todayISO = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const defaultState = () => ({
    theme: 'pastel', // 'pastel' | 'dark-pastel'
    atmosphere: 'auto', // 'auto' | 'frost' | 'spring' | 'warm'
    weekMode: 'achievement', // 'achievement' | 'husband'
    energy: 'medium', // 'low' | 'medium' | 'high'
    restDay: false,
    familyVisitMode: false,
    lateWakeupDate: '', // todayISO() when active for today
    focusMode: false,
    privacyPin: '', // Optional 4-digit PIN for shared iPad privacy
    masterPasswordHash: '', // SHA-256 hash of Master Password for dual lock recovery
    lastActiveDate: todayISO(),
    dailyArchive: [],
    streak: 0,
    weeklyPoints: 0, // out of 100 (70% unlocks weekend voucher)
    lastBackupDate: '',

    // Personal Biometrics & Profile
    profile: {
      birthDate: '',
      age: 26,
      heightCm: 153,
      targetWeight: 55.4
    },

    // Configurable Supabase Health & INCI Sync
    supabaseConfig: {
      url: '',
      anonKey: '',
      secret: ''
    },

    // Dynamic Overview Widget Visibility
    overviewWidgets: {
      spiritualStrip: true,
      quickAction: true,
      healthSummary: true,
      goals: true,
      water: true,
      cat: true,
      finance: true,
      cards: true,
      upcoming: true,
      aiBar: true,
      ideas: true,
      wardrobe: true
    },

    // 4 Core Goals (2-tier: Normal 15/20m vs Lazy 2m) — Candle Store preserved
    coreGoals: [
      {
        id: 'candles',
        title: 'تطوير متجر الشموع 🕯️',
        normalDesc: 'تصوير منتج، تجربة رائحة جديدة، أو تصميم بوست للمتجر',
        normalMin: 20,
        lazyDesc: 'نسخة الكسل: تدوين فكرة رائحة واحدة أو الرد على رسالة (دقيقتان)',
        done: false,
        workOnly: true
      },
      {
        id: 'step',
        title: 'مذاكرة STEP ودورات دروب 📘',
        normalDesc: 'حل تدريب استماع/قراءة أو درس كامل من دروب',
        normalMin: 20,
        lazyDesc: 'نسخة الكسل: مراجعة 5 كلمات أو مشاهدة فيديو قصير (دقيقتان)',
        done: false,
        workOnly: true
      },
      {
        id: 'finance',
        title: 'خطوة مالية ذكية 💰',
        normalDesc: 'تسجيل مصروف اليوم ومراجعة برطمان الادخار',
        normalMin: 15,
        lazyDesc: 'نسخة الكسل: تسجيل رقم الصرف في التقويم فقط (دقيقتان)',
        done: false,
        workOnly: false
      },
      {
        id: 'selfcare',
        title: 'العناية بالذات، القراءة/المانهوا، والرسم والأعمال اليدوية 🌸🎨',
        normalDesc: 'روتين البشرة الكامل، قراءة فصل مانهوا أو كتاب، أو جلسة رسم وأعمال يدوية هادئة',
        normalMin: 15,
        lazyDesc: 'نسخة الكسل: مرطب الشفاه، صفحة مانهوا، أو إحماء رسم 5 دقائق فقط (دقيقتان)',
        done: false,
        workOnly: false
      }
    ],

    // Quick Ideas & Shopping Wishlist
    ideas: [],
    shoppingWishlist: [],

    // Win Jar
    wins: [],

    // Career: STEP & Doroob
    stepScores: [],
    courses: [],
    certificates: [],

    // Home & 6-Month Kitten (Pre-Arrival Prep Mode + Daily Care)
    catArrived: false,
    catPrepMode: true,
    catExpectedDate: '',
    catPrepChecklist: [
      { id: 'cp1', text: 'اختيار وتجهيز الليتر بوكس والرمل المناسب 🪣', done: false },
      { id: 'cp2', text: 'تجهيز أكل القطط المناسب لعمر 6 شهور (جاف ورطب) 🍗', done: false },
      { id: 'cp3', text: 'صحون الماء والطعام (ستانلس أو سيراميك) 🥣', done: false },
      { id: 'cp4', text: 'حقيبة النقل الآمنة (Carrier) لزيارات البيطري 👜', done: false },
      { id: 'cp5', text: 'أدوات التمشيط وقص الأظافر والعناية بالقطة 🪮', done: false },
      { id: 'cp6', text: 'سرير مريح وألعاب وخدّاشة لطيفة للقطة 🧶', done: false }
    ],
    dailyCatHome: [
      { id: 'litter', text: 'تنظيف الليتر بوكس بحذر وقفازات (أو تسليمها لزوجي عند تواجده)', done: false },
      { id: 'catfood', text: 'تجديد ماء وأكل قطتي الصغيرة بما يناسب مرحلة نموها (6 شهور)', done: false },
      { id: 'quicktidy', text: 'ترتيب سريع للصالة والمطبخ لمدة 5 دقائق', done: false }
    ],
    roomsSchedule: [
      { day: 'الأحد', dayIndex: 0, tasks: [{ id: 'r1', text: 'غرفة النوم', done: false, lastCleaned: '' }, { id: 'r2', text: 'ترتيب الملابس', done: false, lastCleaned: '' }] },
      { day: 'الإثنين', dayIndex: 1, tasks: [{ id: 'r3', text: 'غرفة القطة والمكياج', done: false, lastCleaned: '' }, { id: 'r4', text: 'زاوية الغسيل الخارجية', done: false, lastCleaned: '' }] },
      { day: 'الثلاثاء', dayIndex: 2, tasks: [{ id: 'r5', text: 'تنظيف المطبخ', done: false, lastCleaned: '' }] },
      { day: 'الأربعاء', dayIndex: 3, tasks: [{ id: 'r6', text: 'صالة الجلوس', done: false, lastCleaned: '' }, { id: 'r7', text: 'مجلس الضيوف', done: false, lastCleaned: '' }] }
    ],

    // Dual-Apartment Cleaning & Moving Organization System
    home: {
      cleaningMode: 'moving', // 'moving' | 'regular'
      movingGraduated: false,
      movingGraduatedDate: '',
      movingArchivedSnapshot: null,
      movingPhases: [
        {
          id: 'phase-1',
          title: 'المرحلة 1 (الآن - الشقة فارغة والمكيفات راكبة)',
          subtitle: 'التأسيس والتنظيف العميق قبل دخول أي أثاث',
          tasks: [
            { id: 'mv1-1', text: 'تنظيف النوافذ والزجاج', duration: '45 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv1-2', text: 'مسح الجدران والأبواب ومفاتيح الكهرباء', duration: '40 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv1-3', text: 'تعقيم دورات المياه', duration: '35 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv1-4', text: 'جلي الأرضيات', duration: '60 دقيقة', frequency: 'مرة واحدة', done: false }
          ]
        },
        {
          id: 'phase-2',
          title: 'المرحلة 2 (بعد تركيب المطبخ)',
          subtitle: 'إزالة غبار التركيب وتجهيز الدواليب للاستخدام',
          tasks: [
            { id: 'mv2-1', text: 'شفط نشارة الخشب', duration: '25 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv2-2', text: 'مسح وتعقيم الدواليب من الداخل وفرشها', duration: '45 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv2-3', text: 'تنظيف الرخام والحوض', duration: '20 دقيقة', frequency: 'مرة واحدة', done: false }
          ]
        },
        {
          id: 'phase-3',
          title: 'المرحلة 3 (بعد تركيب غرفة النوم وقبل السكن بيوم)',
          subtitle: 'اللمسات الأخيرة لاستقبال السكن الجديد بهدوء',
          tasks: [
            { id: 'mv3-1', text: 'مسح الأثاث من غبار التركيب', duration: '30 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv3-2', text: 'مسح الأرضية وتعطيرها', duration: '25 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv3-3', text: 'فرش السرير', duration: '15 دقيقة', frequency: 'مرة واحدة', done: false },
            { id: 'mv3-4', text: 'تجهيز زاوية القطة', duration: '20 دقيقة', frequency: 'مرة واحدة', done: false }
          ]
        }
      ],
      movingPacking: [
        { id: 'pk-1', text: 'تجهيز سلة الأساسيات لأسبوعين في الصالة', duration: '30 دقيقة', frequency: 'مرة واحدة', done: false },
        { id: 'pk-2', text: 'فرز شنطة ملابس واحدة يومياً (30 دقيقة فقط)', duration: '30 دقيقة', frequency: 'يومي', done: false },
        { id: 'pk-3', text: 'إبقاء أدوات المطبخ الأساسية وأدوات الرياضة خارج الكراتين حتى يوم النقل', duration: '15 دقيقة', frequency: 'قاعدة ثابتة', done: false }
      ],
      regularSchedule: {
        daily: [
          { id: 'reg-d1', text: 'غسيل المواعين فور الانتهاء وعدم تركها في الحوض + مسح طاولات الطعام ورخام المطبخ ✨', duration: '10 دقائق', frequency: 'يومي', done: false },
          { id: 'reg-d2', text: 'تفريغ وعاء غبار مكنسة تيفال (Tefal) وإزالة الشعر العالق من الفرشاة الدوارة.', duration: '3 دقائق', frequency: 'يومي', done: false },
          { id: 'reg-d3', text: 'ترتيب السرير ولملمة 5 دقائق', duration: '5 دقائق', frequency: 'يومي', done: false }
        ],
        weekly: [
          { id: 'reg-w1', text: 'مسح الغبار عن الطاولات والأرفف والشاشات والتحف بقطعة مايكروفايبر.', duration: '20 دقيقة', frequency: 'أسبوعي • الأحد', done: false },
          { id: 'reg-w2', text: 'تنظيف وتعقيم دورات المياه والمغاسل والمرايا.', duration: '25 دقيقة', frequency: 'أسبوعي • الإثنين', done: false },
          { id: 'reg-w3', text: 'كنس ومسح الأرضيات في كامل الشقة.', duration: '25 دقيقة', frequency: 'أسبوعي • الثلاثاء', done: false },
          { id: 'reg-w4', text: 'مسح مفاتيح الكهرباء والأفياش ومقابض الأبواب + جرد الثلاجة وتحضير السلطة مسبقاً.', duration: '20 دقيقة', frequency: 'أسبوعي • الأربعاء', done: false },
          { id: 'reg-w5', text: 'غسيل الملابس وتغيير ملاءات السرير والمناشف.', duration: '30 دقيقة', frequency: 'أسبوعي • الخميس', done: false },
          { id: 'reg-w6', text: 'يوم راحة إجبارية من التنظيف الثقيل 🌿', duration: 'راحة كاملة', frequency: 'أسبوعي • الجمعة', done: false, isRestDay: true },
          { id: 'reg-w7', text: 'تنظيف الميكروويف من الداخل والخارج بقطعة قماش مبللة بالماء الدافئ والليمون وتجفيفه ✨ + غسل فلتر ووعاء مكنسة تيفال بالماء الفاتر وتركهما يجفان 24 ساعة.', duration: '15 دقيقة', frequency: 'أسبوعي • السبت', done: false }
        ],
        periodic: [
          { id: 'reg-p1', text: 'غسيل الكنب والمراتب بماكينة غسيل المفروشات (ماكينة الماء) مع تهوية الغرفة للتجفيف التام.', duration: '60 دقيقة', frequency: 'دوري', done: false },
          { id: 'reg-p2', text: 'تنظيف عميق للفرن', duration: '40 دقيقة', frequency: 'شهري', done: false },
          { id: 'reg-p3', text: 'تنظيف فلاتر المكيفات والشفاط', duration: '30 دقيقة', frequency: 'شهري', done: false }
        ]
      },
      cleaningSupplies: [
        { id: 'csup-1', name: 'مطهر ومعقم أرضيات', status: 'available' },
        { id: 'csup-2', name: 'ملمع زجاج ومرايا', status: 'available' },
        { id: 'csup-3', name: 'بخاخ متعدد الاستخدامات للأسطح والرخام', status: 'available' },
        { id: 'csup-4', name: 'صابون مواعين + إسفنجات ومناشف مايكروفايبر', status: 'available' },
        { id: 'csup-5', name: 'مذيب دهون للفرن', status: 'available' },
        { id: 'csup-6', name: 'شامبو تنظيف المفروشات (لماكينة الماء)', status: 'available' },
        { id: 'csup-7', name: 'معقم دورات المياه', status: 'available' },
        { id: 'csup-8', name: 'صابون غسيل ملابس + منعم أقمشة', status: 'available' },
        { id: 'csup-9', name: 'أكياس قمامة', status: 'available' },
        { id: 'csup-10', name: 'قفازات تنظيف 🧤', status: 'available' },
        { id: 'csup-11', name: 'رول مناديل مطبخ', status: 'available' }
      ],
      goBag: [
        { id: 'gb-1', text: 'مضاد الهيستامين 💊', done: false },
        { id: 'gb-2', text: 'شاحن الآيباد والسلك 🔌', done: false },
        { id: 'gb-3', text: 'مرطب اليدين والشفاه 🧴', done: false },
        { id: 'gb-4', text: 'مغلفات منتجات الرشاقة السعيدة 🌿', done: false }
      ],
      warrantiesData: {
        acLastCleaned: '',
        acNextDue: '',
        warranties: [],
        technicians: []
      }
    },

    // Flexible Daily Routine, Supplements & Pinned Medical Reminders
    dailyRoutine: {
      mode: 'normal', // 'normal' | 'fasting'
      ironDay: false,
      lastDate: '',
      phases: [
        {
          id: 'morning',
          title: '🌅 الصباح',
          fastingTitle: '🌙 السحور / بداية اليوم (صيام)',
          tasks: [
            { id: 'dr-m4', text: 'صلاة الفجر', time: '05:00 ص', priority: 'essential', fastingHint: 'صلاة الفجر في وقتها', done: false },
            { id: 'dr-m1', text: 'كوب ماء كبير على الريق', time: '07:30 ص', priority: 'essential', fastingHint: 'كوب ماء كافٍ في السحور قبل الإمساك', done: false },
            { id: 'dr-m2', text: 'تفريش الأسنان الصباحي 🪥', time: '07:40 ص', priority: 'essential', fastingHint: 'تفريش الأسنان بعد السحور أو بلطف صباحاً', done: false },
            {
              id: 'dr-m5',
              text: 'أيام الحديد: حبة الحديد على الريق وتأجيل قهوة مايكرو والفطور ساعتين / الأيام العادية: قهوة مايكرو ثم الفطور بعد 30 دقيقة',
              time: '08:00 ص',
              priority: 'essential',
              fastingHint: 'في الصيام: حبة الحديد قبل السحور أو بعد الإفطار بساعتين مع فصلها عن القهوة بساعتين',
              isIronRule: true,
              done: false
            },
            { id: 'dr-m7', text: 'إخراج البروتين من الفريزر لتجهيز الغداء/العشاء (للشوي في الفرن أو المقلاة) 🍗', time: '09:00 ص', priority: 'essential', fastingHint: 'إخراج البروتين من الفريزر قبل وقت كافٍ من تجهيز الإفطار', familyVisitHide: true, done: false },
            { id: 'dr-m3', text: 'مشي 5 دقائق حول الشقة', time: '09:30 ص', priority: 'flexible', fastingHint: 'مشي خفيف 5 دقائق حول الشقة لتنشيط الدورة الدموية', done: false },
            { id: 'dr-m6', text: 'فرز شنطة ملابس واحدة', time: '10:30 ص', priority: 'flexible', fastingHint: 'فرز شنطة ملابس واحدة (30 دقيقة فقط بهدوء)', familyVisitHide: true, done: false }
          ]
        },
        {
          id: 'noon',
          title: '☀️ الظهر',
          fastingTitle: '☀️ الظهر / الإفطار (صيام)',
          tasks: [
            { id: 'dr-n1', text: 'صلاة الظهرين (الظهر والعصر جمعاً)', time: '12:15 م', priority: 'essential', fastingHint: 'صلاة الظهرين (الظهر والعصر جمعاً)', done: false },
            { id: 'dr-n2', text: 'أناناس بيرفكت قبل الغداء بـ 30 دقيقة', time: '01:00 م', priority: 'essential', fastingHint: 'أناناس بيرفكت عند الإفطار قبل الوجبة الرئيسية بـ 30 دقيقة', done: false },
            { id: 'dr-n3', text: 'حبة فيتامين د بعد الغداء + حمض الفوليك', time: '02:00 م', priority: 'essential', fastingHint: 'حبة فيتامين د وحمض الفوليك بعد وجبة الإفطار الرئيسية', done: false },
            { id: 'dr-n4', text: 'مشي 10 دقائق حول الشقة', time: '03:00 م', priority: 'flexible', fastingHint: 'مشي 10 دقائق حول الشقة (قبل الإفطار أو بعده بساعة)', done: false }
          ]
        },
        {
          id: 'evening',
          title: '🌇 العصر / المساء',
          fastingTitle: '🌇 المساء (بعد الإفطار)',
          tasks: [
            { id: 'dr-e4', text: 'شاي فيدا أو عصير كيرفي حسب الخطة 🍵', time: '04:30 م', priority: 'flexible', fastingHint: 'شاي فيدا بعد وجبة الإفطار بساعة لتخفيف الانتفاخ', done: false },
            { id: 'dr-e1', text: 'تمرين Planfit (نهاراً عند نزول الزوج أو قبل العشاء)', time: '05:00 م', priority: 'flexible', fastingHint: 'تمرين Planfit بعد الإفطار بساعتين أو قبل الإفطار بجهد خفيف', done: false },
            { id: 'dr-e2', text: '5 دقائق تمارين الوجه والرقبة وإطالة الظهر', time: '05:45 م', priority: 'flexible', fastingHint: '5 دقائق تمارين الوجه والرقبة وإطالة الظهر', done: false },
            { id: 'dr-e3', text: 'صلاة العشاءين (المغرب والعشاء جمعاً)', time: '06:15 م', priority: 'essential', fastingHint: 'صلاة العشاءين (المغرب والعشاء جمعاً)', done: false }
          ]
        },
        {
          id: 'bedtime',
          title: '🌙 قبل النوم',
          fastingTitle: '🌙 قبل النوم (صيام)',
          tasks: [
            { id: 'dr-b1', text: 'الكولاجين قبل النوم يومياً ✨', time: '10:00 م', priority: 'essential', fastingHint: 'الكولاجين قبل النوم مع كوب ماء', done: false },
            {
              id: 'dr-b2',
              text: 'روتين العناية (ترطيب علامات التمدد وآثار الجروح/الحروق والمناطق الداكنة + تدليك فروة الرأس دقيقتين + مرطب الأظافر)',
              time: '10:15 م',
              priority: 'flexible',
              fastingHint: 'روتين العناية الكامل قبل النوم (الترطيب + تدليك فروة الرأس + مرطب الأظافر)',
              done: false
            },
            { id: 'dr-b3', text: 'تفريش الأسنان المسائي 🪥', time: '10:45 م', priority: 'essential', fastingHint: 'تفريش الأسنان المسائي قبل النوم', done: false },
            { id: 'dr-b4', text: 'مضاد الهيستامين عند اللزوم', time: '11:00 م', priority: 'flexible', fastingHint: 'مضاد الهيستامين عند اللزوم قبل النوم', done: false },
            { id: 'dr-b5', text: '🔌🔒 جولة الأمان قبل النوم (3 دقائق): التأكد من إطفاء الكهرباء والأجهزة غير الضرورية، إغلاق الغاز، ضبط المكيفات، والتأكد من قفل باب الشقة.', time: '11:15 م', priority: 'essential', fastingHint: '🔌🔒 جولة الأمان قبل النوم (3 دقائق): إطفاء الكهرباء والأجهزة غير الضرورية، إغلاق الغاز، ضبط المكيفات، وقفل باب الشقة.', done: false }
          ]
        }
      ],
      medicalReminders: [
        { id: 'med-4', icon: '💊', text: 'البدء بحمض الفوليك يومياً (الاستعداد للحمل)', note: 'يومياً بانتظام بعد استلام الوصفة', done: false },
        { id: 'med-1', icon: '🦷', text: 'حجز موعد طبيب الأسنان', note: 'تذكير طبي ثابت', done: false },
        { id: 'med-2', icon: '🏥', text: 'التوجه لمستشفى الولادة (يوم 2 أو 3 أو 4 من الدورة) لتحليل وحجز أشعة الصبغة', note: 'مرتبط ببداية الدورة الشهرية', done: false },
        { id: 'med-3', icon: '💊', text: 'تذكير أخذ 4 حبات مضاد حيوي يوم فحص الصبغة', note: 'تنبيه هام يوم الأشعة', done: false }
      ]
    },
    catInventory: [],

    // Plants (Bamboo enabled) & Fish (future-ready)
    homeNature: {
      plants: [
        {
          id: 'bamboo-1',
          name: 'نبتة البامبو 🎍',
          lastWaterChange: '',
          lastFertilized: '',
          note: 'تغيير الماء بماء مفلتر كل 7-10 أيام + قطرات سماد شهرياً في إضاءة غير مباشرة'
        }
      ],
      fish: []
    },

    // Finance: Dual Wallet (SAR) & Reverse Tamara (4-Month Pre-Saving)
    finance: {
      showHouseholdBudget: false, // مخفية افتراضياً لإظهار محفظتي الخاصة فقط مع زر تبديل سريع
      pctEssentials: 50,
      pctSavings: 30,
      pctTreat: 20,
      essentialsBalance: 0,
      savingsBalance: 0,
      savingsGoal: 5000,
      treatBalance: 0,
      homeWalletBalance: 0,
      homeWalletLog: [],
      spendingByDay: {},
      impulseBox: [],
      reverseTamara: [],
      householdBudget: {
        husbandBaseSalary: 0, // راتب زوجي الأساسي الثابت (ر.س)
        husbandSideIncome: 0, // إضافات جانبية متغيرة مثل التوصيل 🚗 (ر.س)
        sideIncomeLog: [], // سجل سريع للإضافات الجانبية خلال الشهر [{ id, amount, note, date }]
        wifeAllowance: 500, // مصروفي الشخصي الشهري المخصص لي من ميزانية البيت (ر.س)
        lastResetMonth: '', // YYYY-MM للتصفير الشهري الذكي
        fixedGroups: [
          {
            id: 'fg-telecom',
            icon: '📱',
            title: 'مجموعة الاتصالات والإنترنت',
            items: [
              { id: 'fgi-my-sim', name: 'شريحتي (لي)', amount: 0, paid: false },
              { id: 'fgi-husband-sim', name: 'شريحة زوجي (له)', amount: 0, paid: false },
              { id: 'fgi-home-net', name: 'إنترنت البيت', amount: 0, paid: false }
            ]
          },
          {
            id: 'fg-home-bills',
            icon: '🏠',
            title: 'مجموعة التزامات وفواتير البيت الثابتة',
            items: [
              { id: 'fgi-rent', name: 'الإيجار / القسط السكني', amount: 0, paid: false },
              { id: 'fgi-utilities', name: 'الكهرباء والماء', amount: 0, paid: false },
              { id: 'fgi-charity', name: 'الصدقة الشهرية', amount: 0, paid: false },
              { id: 'fgi-emergency', name: 'صندوق طوارئ البيت', amount: 0, paid: false }
            ]
          }
        ],
        sinkingFunds: [
          {
            id: 'sf-cat4m',
            name: '🐱 طلبية القطة الكبرى (كل 4 أشهر)',
            cycleMonths: 4, // كل 4 أشهر
            targetAmount: 600, // إجمالي تكلفة الطلبية بالريال
            savedAmount: 0 // المبلغ المجمّع حالياً للطلبية القادمة
          }
        ],
        envelopes: [
          { id: 'env-groceries', name: '🥗 المقاضي', limit: 1500, spent: 0 },
          { id: 'env-outing', name: '☕🍽️ المطاعم والترفيه المشترك', limit: 800, spent: 0 },
          { id: 'env-cleaning', name: '🧴🫖 المنظفات والضيافة', limit: 500, spent: 0 },
          { id: 'env-savings', name: '🛡️ الادخار والطوارئ', limit: 500, spent: 0 }
        ],
        installments: [],
        jameyaList: []
      },
      personalWallet: {
        allowanceBalance: 0,
        allowanceReceivedMonth: '',
        personalIncomeBalance: 0,
        personalIncomeLog: [],
        cashVaultBalance: 0,
        cashVaultLog: [],
        wardrobeFund: {
          balance: 0,
          reserved: 0,
          log: []
        },
        socialEventsFund: {
          balance: 0,
          spent: 0,
          log: []
        }
      }
    },

    // Kitchen, Dessert, Smart Hydration & Groceries
    kitchen: {
      mealPrepMode: 'full', // 'full' | 'split'
      mealStyleMode: 'healthy', // 'healthy' | 'flexible'
      myMeals: '',
      husbandMeals: '',
      lastUpdatedMy: '',
      lastUpdatedHusband: '',
      dessertDone: false,
      dessertNote: '',
      fastFoodCount: 0,
      waterMl: 0,
      waterGoalMl: 2500,
      waterGoalUnit: 'L', // 'ml' | 'L'
      waterPresets: [
        { id: 'p1', label: 'كوب', icon: '🥛', ml: 250 },
        { id: 'p2', label: 'قارورة صغيرة', icon: '🧴', ml: 330 },
        { id: 'p3', label: 'قارورة وسط', icon: '💧', ml: 500 },
        { id: 'p4', label: 'مطارة / كبيرة', icon: '🫗', ml: 1000 }
      ],
      favDishes: [],
      groceries: [],
      pickyCollapsed: true,
      pickyEater: {
        disliked: ['الكبدة', 'الشبنت', 'البازلاء'],
        sensitive: [],
        conditional: [],
        neutral: [],
        loved: [],
        unknown: [],
        addicted: [],
        challenge: [],
        produceChallenge: [],
        bonusPointsEarned: 0
      },
      prepStorageGuide: {
        sections: [
          {
            id: 'ps-veggies',
            title: '🥗 حفظ وتجهيز الخضار والسلطة (يدوم 5 أيام)',
            tips: [
              'غسل وتجفيف الخيار والجزر والفلفل وتقطيعها بعلبة زجاجية مبطنة بمنديل ورقي',
              'لف الورقيات المجففة بورق مطبخ داخل كيس محكم الإغلاق',
              'حفظ الثوم والزنجبيل المفروم ببرطمان زجاجي مع زيت زيتون'
            ]
          },
          {
            id: 'ps-protein',
            title: '🍗 تجهيز البروتين (من الفريزر للفرن أو المقلاة)',
            tips: [
              'تتبيل صدور الدجاج وتقسيمها لحصص فردية في الفريزر لتكون جاهزة للشوي في الفرن أو المقلاة خلال 15 دقيقة + غرف السلطة المقطعة مسبقاً 🥗',
              'تعصيج نصف كمية اللحم المفروم وتقسيمه بعلب صغيرة بالفريزر'
            ]
          },
          {
            id: 'ps-carbs',
            title: '🍞 حفظ النشويات والساوردو',
            tips: [
              'تقطيع الساوردو شرائح وحفظه بالفريزر للمحمصة أو الفرن مباشرة',
              'طبخ الأرز أو الكينوا لـ 3 أيام وحفظها بعلب زجاجية محكمة'
            ]
          }
        ],
        quickSavers: [
          'ساندويتش ساوردو محمص + لبنة أو جبن قريش + خيار مقطع 🥪',
          'تتبيل صدور الدجاج وتقسيمها لحصص فردية في الفريزر لتكون جاهزة للشوي في الفرن أو المقلاة خلال 15 دقيقة + غرف السلطة المقطعة مسبقاً 🥗',
          'بيض أومليت سريع + شريحة ساوردو محمصة 🍳🍞'
        ],
        customTips: [],
        freezerStock: [
          { id: 'frz-1', name: 'صدور دجاج متبلة ومبططة (150-200 جم)', qty: '4 حصص', date: todayISO() },
          { id: 'frz-2', name: 'شرائح خبز ساوردو مقطعة', qty: '10 شرائح', date: todayISO() },
          { id: 'frz-3', name: 'لحم مفروم معصج جاهز بعلب صغيرة', qty: '2 علبة', date: todayISO() }
        ]
      },
      sourdough: {
        activeSubtab: 'bakery', // 'bakery' | 'pantry'
        location: 'fridge', // 'fridge' | 'counter'
        counterIntervalHours: 12, // 12 | 24
        lastFedAt: '',
        feedingRatio: '1:1:1',
        discardGrams: 0,
        dough: {
          activeStage: 'autolyse', // 'autolyse' | 'bulk' | 'cold' | 'bake'
          completedStages: [],
          stageDurationsMin: {
            autolyse: 45,
            bulk: 240,
            cold: 720,
            bake: 45
          },
          running: false,
          remainingSec: 45 * 60,
          endAt: null
        },
        proteinLogsByDay: {},
        recipes: []
      },
      pantry: {
        categories: [
          { id: 'cat-grains', name: '🌾 الحبوب والأرز والمعكرونة', items: [] },
          { id: 'cat-dairy', name: '🥛 الألبان والبدائل', items: [] },
          { id: 'cat-proteins', name: '🍗 البروتينات', items: [] },
          { id: 'cat-spices', name: '🌿 البهارات المطحونة والأعشاب', items: [] },
          { id: 'cat-veggies', name: '🥦 الخضار', items: [] },
          { id: 'cat-fruits', name: '🍎 الفواكه', items: [] },
          { id: 'cat-sauces', name: '🫙 الزيوت والصوصات', items: [] },
          { id: 'cat-baking', name: 'الدقيق، الشوفان، ومنتجات الخبز والساوردو 🌾', items: [] },
          { id: 'cat-protein', name: 'منتجات البروتين، المحليات، ونكهات الحلى 🍫', items: [] }
        ]
      },
      dailyCalories: {
        calorieGoal: 1450,
        proteinGoal: 95,
        lastDate: '',
        collapsed: false,
        meals: [],
        historyByDay: {}
      },
      recipeBooks: {
        migrated: false,
        diyMigrated: false,
        meals: [],
        desserts: [],
        drinks: [],
        diyCare: []
      },
      mealPrepPlanner: {
        activePerson: 'husband', // 'mine' | 'husband'
        cadence: 'full', // 'full' | 'split'
        prepLevel: 'half', // 'full_cook' | 'half' | 'season_only'
        mySpecs: {
          proteinGrams: 120,
          carbGrams: 100,
          veggiesNote: 'سلطة خضراء مقطعة + خضار مشوية',
          soupExtras: 'شوربة عدس / شوربة خضار',
          notes: ''
        },
        husbandSpecs: {
          proteinGrams: 180,
          carbGrams: 150,
          veggiesNote: 'سلطة خضراء مقطعة بعلبة منفصلة',
          soupExtras: 'شوربة دجاج وخضار / شوربة عدس',
          notes: ''
        },
        husbandFoodFingerprint: {
          loved: ['صدور دجاج مشوية', 'رز بسمتي', 'سلمون مشوي'],
          disliked: [],
          conditional: []
        },
        weeklyPrepPlan: {
          mine: [
            { id: 'mp-m-1', kind: 'protein', item: 'صدور دجاج', marinade: 'ليمون وأعشاب', count: 3, gramsPerBox: 120 },
            { id: 'mp-m-2', kind: 'protein', item: 'سمك سلمون/فيليه', marinade: 'ثوم وزيت زيتون', count: 2, gramsPerBox: 120 },
            { id: 'mp-m-3', kind: 'soup', item: 'شوربة عدس', marinade: 'كمون وليمون', count: 3, gramsPerBox: 250 },
            { id: 'mp-m-4', kind: 'carb', item: 'أرز بسمتي', marinade: 'بالهيل', count: 3, gramsPerBox: 100 }
          ],
          husband: [
            { id: 'mp-h-1', kind: 'protein', item: 'صدور دجاج', marinade: 'بابريكا مدخنة وأعشاب', count: 3, gramsPerBox: 180 },
            { id: 'mp-h-2', kind: 'protein', item: 'لحم مفروم/ستيك', marinade: 'بهارات مشاوي وفلفل أسود', count: 2, gramsPerBox: 180 },
            { id: 'mp-h-3', kind: 'soup', item: 'شوربة دجاج وخضار', marinade: 'أعشاب خفيفة', count: 3, gramsPerBox: 300 },
            { id: 'mp-h-4', kind: 'carb', item: 'أرز بسمتي', marinade: 'مطبوخ بالبخار', count: 5, gramsPerBox: 150 }
          ]
        },
        prepStepsChecklist: []
      }
    },

    // Pour-Over Coffee & Tea Corner
    coffeeTea: {
      method: 'V60', // 'V60' | 'Chemex'
      grams: 15,
      ratio: 15, // 15 | 16
      currentDrinkLabel: 'قهوة مقطرة V60 (15g)',
      recipes: []
    },

    // Feminine Health, Supplements, Specialist Stock, Therapeutic Skincare & Renewals
    health: {
      cycleMode: 'cycle', // 'cycle' | 'planning' | 'pregnant'
      lastPeriodDate: '',
      cycleLength: 28,
      moodsByDay: {},
      babyFoundBox: {
        forceShowBox: false, // مخفي افتراضياً حتى تفعيل وضع الحمل (pregnant)
        savingsGoal: 3000, // هدف صندوق البيبي المالي (ر.س)
        savedAmount: 0, // المبلغ المجمّع حالياً
        suggestedNames: {
          boys: [],
          girls: [],
          notes: ''
        },
        keepsakeNotes: [], // كبسولة الخواطر والدعوات والذكريات للطفل القادم
        items: [
          { id: 'bf-1', title: 'طقم ملابس قطني ناعم بألوان محايدة (أوف وايت / بيج)', stage: 'neutral_box', purchased: false, cost: 0, note: 'قطن 100% خالٍ من المهيجات' },
          { id: 'bf-2', title: 'بطانية كروشيه أو قطن خفيف للصندوق', stage: 'neutral_box', purchased: false, cost: 0, note: '' },
          { id: 'bf-3', title: 'مستلزمات عناية للطفل خالية من العطور والبارابين', stage: 'baby_essentials', purchased: false, cost: 0, note: 'متوافقة مع حساسية البشرة' },
          { id: 'bf-4', title: 'تجهيز شنطة المستشفى للأم والمولود', stage: 'hospital_bag', purchased: false, cost: 0, note: '' },
          { id: 'bf-5', title: 'تصميم توزيعات استقبال المولود من أوراد البنفسج 🕯️', stage: 'hospital_bag', purchased: false, cost: 0, note: '' }
        ]
      },
      supplements: [
        {
          id: 'supp-folic-acid',
          name: 'حمض الفوليك (الاستعداد للحمل) 💊',
          timing: 'يومياً بعد الغداء مع فيتامين د',
          done: false
        }
      ],
      renewals: [],
      periodicLabs: [
        {
          id: 'lab-ferritin',
          name: 'تحليل مخزون الحديد Ferritin وصورة الدم CBC',
          freqLabel: 'كل 3 أشهر',
          freqMonths: 3,
          nextDate: '',
          done: false
        },
        {
          id: 'lab-vitd',
          name: 'تحليل فيتامين D',
          freqLabel: 'كل 3 أشهر',
          freqMonths: 3,
          nextDate: '',
          done: false
        },
        {
          id: 'lab-prepreg',
          name: 'فحوصات ما قبل الحمل',
          freqLabel: 'حسب توصية الطبيبة',
          freqMonths: 0,
          nextDate: '',
          done: false
        },
        {
          id: 'lab-hsg',
          name: 'أشعة الصبغة للرحم والمضاد الحيوي',
          freqLabel: 'تذكير طبي خاص',
          freqMonths: 0,
          nextDate: '',
          done: false
        }
      ],
      periodicCareList: [
        {
          id: 'care-nails',
          name: '💅 عناية الأظافر',
          freqKey: 'biweekly',
          freqLabel: 'كل أسبوعين',
          monthlyFactor: 2,
          price: 120,
          nextDate: ''
        },
        {
          id: 'care-pedicure',
          name: '🦶 عناية الأقدام / بديكير',
          freqKey: 'monthly',
          freqLabel: 'مرة بالشهر',
          monthlyFactor: 1,
          price: 150,
          nextDate: ''
        },
        {
          id: 'care-scalp',
          name: '💆‍♀️ تنظيف وعلاج فروة الرأس',
          freqKey: 'monthly',
          freqLabel: 'مرة بالشهر',
          monthlyFactor: 1,
          price: 180,
          nextDate: ''
        },
        {
          id: 'care-massage',
          name: '🧖‍♀️ مساج استرخاء',
          freqKey: 'bimonthly',
          freqLabel: 'كل شهرين - حسب الحاجة',
          monthlyFactor: 0.5,
          price: 220,
          nextDate: ''
        },
        {
          id: 'care-dental',
          name: '🦷 تنظيف الأسنان الدوري',
          freqKey: 'semiannual',
          freqLabel: 'كل 6 أشهر',
          monthlyFactor: 0.17,
          price: 300,
          nextDate: ''
        }
      ],
      specialistStock: [
        {
          id: 'ss-collagen',
          name: 'كولاجين',
          qty: '6 كراتين - 1 مفتوح والبقية مغلقة',
          count: 60,
          unit: 'مغلف',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          status: 'abundant', // 'abundant' | 'available' | 'half' | 'low' | 'out'
          timing: 'قبل النوم يومياً',
          routinePhase: 'bedtime'
        },
        {
          id: 'ss-curvy-coffee',
          name: 'قهوة كيرفي',
          qty: 'كرتونان مغلقان - 40 مغلف',
          count: 40,
          unit: 'مغلف',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          status: 'abundant',
          timing: 'حسب الخطة الأسبوعية',
          routinePhase: 'morning'
        },
        {
          id: 'ss-vida-tea',
          name: 'شاي فيدا',
          qty: 'كرتونان - 1 مغلق + 1 مفتوح',
          count: 30,
          unit: 'مغلف',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          status: 'available',
          timing: 'بعد الوجبات / العصر',
          routinePhase: 'evening'
        },
        {
          id: 'ss-curvy-juice',
          name: 'عصير كيرفي نكهات',
          qty: '33 مغلف متبقي',
          count: 33,
          unit: 'مغلف',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          status: 'available',
          timing: 'قبل الوجبات / سناك',
          routinePhase: 'evening'
        },
        {
          id: 'ss-pineapple',
          name: 'أناناس بيرفكت',
          qty: 'كرتونان مفتوحان - تفقدي العدد',
          count: 10,
          unit: 'مغلف',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          status: 'low',
          timing: 'قبل الغداء بـ 30 دقيقة',
          routinePhase: 'noon'
        },
        {
          id: 'ss-micro-coffee',
          name: 'قهوة مايكرو',
          qty: '14 مغلف متبقي',
          count: 14,
          unit: 'مغلف',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          status: 'available',
          timing: 'قبل الفطور بنصف ساعة (يُفصل عن الحديد ساعتين)',
          routinePhase: 'morning'
        },
        {
          id: 'ss-manicure-shot',
          name: 'ماني كيور شوت',
          qty: '7 شوت متبقية من 14',
          count: 7,
          unit: 'شوت',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          status: 'half',
          timing: 'يومياً حسب الخطة',
          routinePhase: 'noon'
        }
      ],
      skincareProtocol: {
        activePlanFilter: 'all',
        activeStatusFilter: 'all',
        activeAreaFilter: 'all',
        customTargetAreas: [],
        inciInboxPending: [],
        urticariaTriggers: [
          'العطور القوية (Fragrance/Parfum)',
          'الكحول المجفف',
          'المقشرات القاسية'
        ],
        eczemaTriggers: [
          'العطور الصناعية',
          'الصابون القلوي / السلفات (SLS)',
          'الكحول المجفف',
          'الجفاف الشديد',
          'الأحماض القوية'
        ],
        avoidedProducts: [],
        plans: [
          { id: 'plan-spots', title: 'تفتيح البقع الداكنة والتصبغات ✨', goal: 'توحيد لون البشرة وتخفيف التصبغات تدريجياً' },
          { id: 'plan-stretch', title: 'علاج علامات التمدد وترطيب الجسم العميق 🧴', goal: 'تعزيز مرونة الجلد وترطيبه بعمق يومياً' },
          { id: 'plan-facehands', title: 'العناية بالبشرة واليدين 🌸', goal: 'نضارة البشرة ونعومة اليدين وحماية حاجز الجلد' }
        ],
        products: [
          {
            id: 'sp-cleanser-spf',
            name: 'غسول لطيف + واقي شمس يومي ☀️',
            type: 'كريم 🧴',
            planId: 'plan-facehands',
            ingredient: 'gentle',
            timing: 'morning',
            appliedDates: []
          },
          {
            id: 'sp-brightening-serum',
            name: 'سيروم تفتيح للمناطق الداكنة والتصبغات ✨',
            type: 'سيروم 💧',
            planId: 'plan-spots',
            ingredient: 'niacinamide',
            timing: 'evening',
            appliedDates: []
          },
          {
            id: 'sp-body-stretch',
            name: 'ترطيب الجسم العميق وعلامات التمدد 🧴',
            type: 'مرطب / لوشن 🫧',
            planId: 'plan-stretch',
            ingredient: 'gentle',
            timing: 'both',
            appliedDates: []
          },
          {
            id: 'sp-silicone-gel',
            name: 'جل سيليكون لآثار الجروح والحروق 🩹',
            type: 'كريم 🧴',
            planId: 'plan-stretch',
            ingredient: 'gentle',
            timing: 'both',
            appliedDates: []
          },
          {
            id: 'sp-scalp-nails',
            name: 'تدليك فروة الرأس دقيقتين + مرطب الأظافر 💅',
            type: 'زيت 🌿',
            planId: 'plan-facehands',
            ingredient: 'gentle',
            timing: 'evening',
            appliedDates: []
          },
          {
            id: 'sp-body-scrub',
            name: 'مقشر الجسم اللطيف (مرتين أسبوعياً) ✨',
            type: 'مقشر ✨',
            planId: 'plan-stretch',
            ingredient: 'exfoliant',
            timing: 'twice_weekly',
            appliedDates: []
          }
        ]
      },
      herbalPharmacy: [
        {
          id: 'herb-chamomile',
          name: 'البابونج 🌼',
          benefits: 'يهدّئ الأعصاب ويساعد على النوم العميق، يخفف تقلصات الدورة والانتفاخ، ولطيف جداً على البشرة.',
          conditions: ['sleep', 'digestion', 'period'],
          safety: 'safe',
          available: true
        },
        {
          id: 'herb-mint',
          name: 'النعناع 🌿',
          benefits: 'يريح القولون ويخفف الغازات والانتفاخ، وينعش التنفس والتركيز بهدوء.',
          conditions: ['digestion', 'focus', 'cold'],
          safety: 'safe',
          available: true
        },
        {
          id: 'herb-anise',
          name: 'اليانسون ⭐',
          benefits: 'يهدّئ المغص والغازات وآلام الدورة الشهرية، ويساعد على الاسترخاء قبل النوم.',
          conditions: ['digestion', 'period', 'sleep'],
          safety: 'safe',
          available: true
        },
        {
          id: 'herb-ginger',
          name: 'الزنجبيل 🫚',
          benefits: 'يدعم المناعة ويدفئ الجسم وقت الزكام ويخفف الغثيان — يُستخدم بكمية معتدلة.',
          conditions: ['cold', 'digestion', 'period', 'focus'],
          safety: 'caution',
          available: true
        },
        {
          id: 'herb-cinnamon',
          name: 'القرفة 🪵',
          benefits: 'تدفئ الجسم وتخفف تقلصات الدورة وتدعم توازن السكر — يُنصح بتجنبها وقت تهيّج الأرتيكاريا.',
          conditions: ['period', 'focus', 'cold'],
          safety: 'avoid',
          available: true
        },
        {
          id: 'herb-sage',
          name: 'الميرمية 🍃',
          benefits: 'تدعم التوازن الهرموني وتخفف تقلصات الدورة وتهدّئ اضطراب المعدة.',
          conditions: ['period', 'digestion', 'focus'],
          safety: 'safe',
          available: true
        },
        {
          id: 'herb-vida',
          name: 'شاي فيدا 🍵',
          benefits: 'من مستودع الرشاقة السعيدة — يخفف الانتفاخ ويدعم الهضم المريح بعد الوجبات.',
          conditions: ['digestion', 'focus'],
          safety: 'safe',
          available: true
        },
        {
          id: 'herb-cardamom',
          name: 'الهيل 🌱',
          benefits: 'يحسّن الهضم وينعش المزاج والتركيز مع القهوة أو الشاي — يُستخدم باعتدال وقت الحساسية.',
          conditions: ['digestion', 'focus', 'cold'],
          safety: 'caution',
          available: true
        }
      ],
      specialistPlansArchive: [],
      emergencyMedical: {
        bloodType: '',
        urticariaMeds: 'مضاد الهيستامين المعتمد عند اللزوم',
        eczemaMeds: 'مرطب حاجز البشرة الطبي الخالي من العطور',
        avoidances: 'العطور القوية (Fragrance/Parfum)، الكحول المجفف، الصابون القلوي (SLS)',
        emergencyContactName: '',
        emergencyContactPhone: '',
        notes: ''
      }
    },

    // Art & DIY Crafts Studio (Passion Revival)
    artStudio: {
      warmupsDone: 0,
      lastChallengeIdx: 0,
      activeFilter: 'all',
      projects: []
    },

    // Fitness, InBody & Appointments
    fitness: {
      workouts: [
        { id: 'w1', name: 'تمارين Planfit (Shaping Plan 30-40 دقيقة بأوزان خفيفة 15-20 تكراراً) 💪', done: false },
        { id: 'w-hip', name: 'تصحيح الحوض (Glute Bridge 3×15 + Dead Bug 3×12 + إطالة الورك 30 ثانية) 🦵', done: false },
        { id: 'w-shoulders', name: 'تعديل الأكتاف والصدر (Wall Angels 3×12 + Y-T-W 3×10 + إطالة الصدر عند الباب) ✨', done: false },
        { id: 'w-pushplank', name: 'التدرج في البوش أب والبلانك (جدار/ركبتين) 🏋️‍♀️', done: false },
        { id: 'w4', name: 'روتين شد الوجه والرقبة (5 دقائق) 🌸', done: false },
        { id: 'w5', name: 'تحدي الوصول للظهر بالمنشفة 🧘‍♀️', done: false },
        { id: 'w6', name: 'نسخة الكسل (15 دقيقة مشي) 🐼', done: false }
      ],
      backReachLevel: 'start', // 'start' | 'fingertips' | 'full_palm'
      eventCountdown: { name: '', date: '' },
      homeEquipment: [
        { id: 'mat', name: 'فرشة تمارين (Yoga/Pilates Mat)', icon: '🧘‍♀️', enabled: true },
        { id: 'dumbbells', name: 'أثقال يد 1.5 كجم (Dumbbells)', icon: '🏋️‍♀️', enabled: true },
        { id: 'fabric_band', name: 'حزام مقاومة قماشي عريض (Fabric Booty Band)', icon: '🎀', enabled: true },
        { id: 'elastic_band', name: 'حزام مقاومة مطاطي مرن (Resistance Band)', icon: '🎗️', enabled: true },
        { id: 'thigh_master', name: 'أداة تمرين الفخذين والحوض (Thigh Master / Pelvic Floor)', icon: '🦋', enabled: true },
        { id: 'yoga_block', name: 'طوبة يوجا (Yoga Block)', icon: '🟣', enabled: true },
        { id: 'stick', name: 'عصا تمارين (Pilates/Posture Stick)', icon: '🦯', enabled: true },
        { id: 'grippers', name: 'مقابض تقوية اليد (Hand Grippers)', icon: '✊', enabled: true }
      ],
      selectedWorkoutDay: 'auto',
      completedExercises: {},
      funCardioVideos: [
        { id: 'fc-1', title: 'مشي منزلي ممتع 15 دقيقة (Walk at Home)', category: 'مشي منزلي', durationMin: 15, url: 'https://www.youtube.com/results?search_query=walk+at+home+15+min+workout' },
        { id: 'fc-2', title: 'حصة زومبا منزلية لحرق السعرات (20 دقيقة)', category: 'زومبا', durationMin: 20, url: 'https://www.youtube.com/results?search_query=zumba+home+workout+20+min' },
        { id: 'fc-3', title: 'رقص كارديو لطيف وممتع (15 دقيقة)', category: 'رقص', durationMin: 15, url: 'https://www.youtube.com/results?search_query=dance+cardio+fun+workout+15+min' }
      ],
      fatBurnHabits: [
        { id: 'fbh-pre-1', phase: 'pre', text: 'شرب كوب ماء كبير (300–400 مل) لتنشيط الدورة الدموية ومنع انقطاع النفس 💧', doneDate: '' },
        { id: 'fbh-pre-2', phase: 'pre', text: 'خلع المشدين (العلوي والسفلي) قبل التمرين لتفعيل عضلات البطن العميقة والسماح بالتنفس الكامل (ويمكن لبسهما بعد التمرين) 🌬️', doneDate: '' },
        { id: 'fbh-pre-3', phase: 'pre', text: 'إحماء مفاصل الرقبة والأكتاف والحوض 3 دقائق بالعصا 🦯', doneDate: '' },
        { id: 'fbh-dur-1', phase: 'during', text: 'رشفات صغيرة من الماء أو مشروب الإلكتروليتات (النعناع والحبق الجبلي والملح الخشن) عند التعرق 🥤', doneDate: '' },
        { id: 'fbh-dur-2', phase: 'during', text: 'الالتزام بالزفير الطويل أثناء الشد وعدم حبس النفس 🕯️', doneDate: '' },
        { id: 'fbh-post-1', phase: 'post', text: 'تناول سكوب البروتين (Whey / Isolate) لترميم العضلات المشدودة، رفع الأيض، وزيادة الشبع 🥛', doneDate: '' },
        { id: 'fbh-post-2', phase: 'post', text: '5 دقائق إطالة وتهدئة (Cool-down) باستخدام طوبة اليوجا 🟣', doneDate: '' }
      ],
      electrolyteBottleMl: 500,
      electrolyteIncludeHoney: false,
      pushupLevel: 1,
      plankLevel: 1,
      watchLogs: [],
      sleepHours: 0,
      dailySteps: 0,
      healthHistory: [],
      weeklyChartMetric: 'steps',
      inbody: [
        {
          id: 'ib-baseline-2026-08-01',
          date: '2026-08-01',
          weight: 83.4,
          smm: 23.2,
          fatMass: 41.9,
          pbf: 50.2,
          bmi: 35.6,
          vfl: 16,
          vfa: 255,
          whr: 1.04,
          waistCm: 105.2,
          bodyWater: 30.5,
          protein: 8.1,
          minerals: 2.9,
          ecwRatio: 0.386,
          bmr: 1267,
          tdee: 1951,
          bioAge: 31,
          totalScore: 54,
          smi: 6.9,
          ffmi: 17.75,
          specialistNote: 'بداية خطة النحت والشد — التركيز على البروتين وشرب الماء'
        }
      ],
      appointments: []
    },

    // Wardrobe & Makeup Shopping/Renewal, Outfit Events Planner, Closet Audit & Weekend Bag
    wardrobe: {
      outfits: [],
      outfitEvents: [],
      shoppingRenewals: [],
      closetAudit: [],
      weekendBag: [
        { id: 'wb1', text: 'مكملاتي وأدويتي 💊', done: false },
        { id: 'wb2', text: 'روتين البشرة 🌸', done: false },
        { id: 'wb3', text: 'شاحن الجوال 🔌', done: false },
        { id: 'wb4', text: 'ملابس مريحة 👗', done: false }
      ]
    },

    // Tasks moved from Inspiration Vault to Today's Schedule
    dailyMovedTasks: [],

    // Inspiration Vault
    inspirations: [],

    // My Spots & Reviews
    spots: [],

    // Triple Calendar (Ja'fari offset defaults to -1 day from Umm al-Qura), Daily Spiritual Tasbih, 5 Daily Prayers, Fiqh & Religious Library
    spiritual: {
      jafariOffset: -1,
      jafariDefaultMigrated: true,
      tasbihDate: '',
      tasbihCount: 0,
      readerFontRem: 1.18,
      prayersDoneByDay: {},
      fiqhFilterEnabled: true,
      fiqhGeminiRuleEnabled: true,
      religiousFontPct: 100,
      readingBookmark: null,
      customBooks: []
    },

    // Smart Task Recurrence & Husband Presence Days (0=Sun..6=Sat; Fri & Sat default)
    husbandDays: [5, 6],
    smartTasks: [],

    // Career Path & Job Preparation
    careerPath: {
      targetRole: '📊 محللة بيانات (Data Analyst) + تطوير اللغات',
      skills: [
        { id: 'cs-excel', text: 'إتقان Excel و Google Sheets (Pivot Tables & Formulas) 📊', done: false },
        { id: 'cs-sql', text: 'أساسيات SQL واستعلامات قواعد البيانات 🗄️', done: false },
        { id: 'cs-bi', text: 'بناء لوحات بيانات تفاعلية (Power BI) 📈', done: false },
        { id: 'cs-python', text: 'تحليل البيانات بـ Python (Pandas & Visualization) 🐍', done: false },
        { id: 'cs-step', text: 'تطوير اللغة الإنجليزية واجتياز اختبار STEP بدرجة عالية 📘', done: false },
        { id: 'cs-lang', text: 'ممارسة اللغات 20 دقيقة يومياً وتطوير مهارات العرض المهني 🌍', done: false }
      ],
      learningStepsCount: 0,
      lastLearningDate: ''
    },

    // Mom's Store Assistance Schedule (legacy array preserved for backward compatibility; synced with study.momStoreTasks)
    momStoreTasks: [
      { id: 'mom-1', text: 'تأسيس المتجر الإلكتروني وترتيب الأقسام والواجهة 🛍️', category: 'تأسيس المتجر', dayOrTime: 'الأحد / الثلاثاء', done: false },
      { id: 'mom-2', text: 'حصر المنتجات وتسعيرها وجرد الكميات المتوفرة 📦', category: 'حصر وتسعير', dayOrTime: 'الإثنين', done: false },
      { id: 'mom-3', text: 'تصوير المنتجات بإضاءة طبيعية جميلة وزوايا واضحة 📸', category: 'تصوير', dayOrTime: 'نهاراً (ساعة واحدة)', done: false },
      { id: 'mom-4', text: 'الرفع على المتجر وكتابة وصف جذاب لكل منتج ✍️', category: 'رفع ومحتوى', dayOrTime: 'الأربعاء', done: false },
      { id: 'mom-5', text: 'تجهيز التغليف وخيارات الشحن والتوصيل 🎀', category: 'تغليف وشحن', dayOrTime: 'مرن', done: false }
    ],

    // Academy & Development Tracks Hub (v56)
    study: {
      activeTrack: 'all', // 'all' | 'languages' | 'momStore' | 'certificates' | 'general'
      weeklyFocusTrack: 'languages', // 'languages' | 'momStore' | 'certificates' | 'general'
      coursesTrackFilter: 'all',
      coursesStageFilter: 'all',
      momStoreCategoryFilter: 'all',
      tracks: {
        languages: {
          id: 'languages',
          icon: '🌍',
          title: 'اللغات وتفعيل الممارسة',
          subtitle: 'STEP + الإنجليزية + التركية + لغات أخرى'
        },
        momStore: {
          id: 'momStore',
          icon: '🛍️🕯️',
          title: 'متجر أوراد البنفسج — متجر أمي',
          subtitle: 'إدراج البيانات والتصوير والإطلاق (AWRAD VIOLET)'
        },
        certificates: {
          id: 'certificates',
          icon: '📊🏆',
          title: 'الاختبارات المهنية والشهادات',
          subtitle: 'القدرات المعرفية / PMP / Power BI / Python / هدف / Coursera'
        },
        general: {
          id: 'general',
          icon: '✨',
          title: 'دوراتي الحرة واهتمامات متجددة',
          subtitle: 'مساحة مرنة لأي دورة حرة تعجبكِ في أي وقت بدون قيود'
        }
      },
      languageSkills: [
        {
          id: 'lang-en',
          code: 'en',
          flag: '🇬🇧',
          name: 'الإنجليزية',
          focus: 'Speaking & Writing + STEP',
          skills: { listening: 82, reading: 85, speaking: 45, writing: 50 },
          tasks: [
            { id: 'lang-en-t1', text: 'تحدث صوتي 5 دقائق مع AI حول موضوع يومي لتفعيل طلاقة اللسان', minutes: 5, done: false },
            { id: 'lang-en-t2', text: 'كتابة فقرة يومية قصيرة بالإنجليزية ومراجعتها وتصحيحها', minutes: 10, done: false },
            { id: 'lang-en-t3', text: 'محاكاة أسئلة STEP (استماع، قراءة، أو قواعد)', minutes: 15, done: false }
          ]
        },
        {
          id: 'lang-tr',
          code: 'tr',
          flag: '🇹🇷',
          name: 'التركية',
          focus: 'القراءة، النطق، والكتابة',
          skills: { listening: 72, reading: 48, speaking: 40, writing: 35 },
          tasks: [
            { id: 'lang-tr-t1', text: 'قراءة نص تركي قصير بصوت عالٍ لتحسين النطق والمخارج', minutes: 10, done: false },
            { id: 'lang-tr-t2', text: 'كتابة 3 جمل تركية يومية وتصحيحها', minutes: 10, done: false }
          ]
        }
      ],
      momStoreTasks: [
        { id: 'mom-v56-1', text: '📸 تصوير 5 منتجات أساسية بإضاءة طبيعية ورفع صورها في لوحة الإدارة (30 د)', category: '📸 التصوير والمحتوى البصري', axis: 'photo', dayOrTime: '30 د', minutes: 30, done: false },
        { id: 'mom-v56-2', text: '🕯️ إدراج بقية المنتجات في الكتالوج وضبط أسعار التوزيعات والتكلفة الفعلية (25 د)', category: '🕯️ الكتالوج والمنتجات', axis: 'catalog', dayOrTime: '25 د', minutes: 25, done: false },
        { id: 'mom-v56-3', text: '🧪 تسجيل قوالب السيليكون والمواد الخام وكمياتها في مخزون الورشة (20 د)', category: '🧪 القوالب والخامات والوصفات', axis: 'molds', dayOrTime: '20 د', minutes: 20, done: false },
        { id: 'mom-v56-4', text: '📱 تنسيق البايو والهايلايت في إنستقرام وتيك توك وربط روابطها بإعدادات المتجر (20 د)', category: '📱 السوشيال ميديا والهوية الرقمية', axis: 'social', dayOrTime: '20 د', minutes: 20, done: false },
        { id: 'mom-v56-5', text: '🎬 تصوير ريلز قصير لكواليس صب الشموع أو التغليف الفاخر (25 د)', category: '📸 التصوير والمحتوى البصري', axis: 'photo', dayOrTime: '25 د', minutes: 25, done: false },
        { id: 'mom-v56-6', text: '🎨 تصميم كرت العناية وكرت الإهداء وبوستر الإطلاق في مصمم الإعلانات (20 د)', category: '📸 التصوير والمحتوى البصري', axis: 'photo', dayOrTime: '20 د', minutes: 20, done: false },
        { id: 'mom-v56-7', text: '🧪 إجراء اختبار طلب تجريبي كامل (سلة ← إدارة ← ورشة) قبل الإطلاق الرسمي (15 د)', category: '🚀 المراجعة النهائية والإطلاق', axis: 'launch', dayOrTime: '15 د', minutes: 15, done: false }
      ],
      coursesList: [
        {
          id: 'cr-1-reels-canva',
          title: 'التصوير والمونتاج التجاري للمنتجات (Reels & Canva)',
          track: 'momStore',
          platform: 'YouTube / منصات حرة',
          url: '',
          duration: 'المرحلة 1 • أثر فوري للمتجر',
          strategyStage: 'free_flow',
          trialStartDate: '',
          progress: 0,
          createdAt: ''
        },
        {
          id: 'cr-2-excel-cogs',
          title: 'تحليل التكاليف والمبيعات بـ Excel المتقدم',
          track: 'momStore',
          platform: 'Coursera',
          url: '',
          duration: 'المرحلة 1 • حساب COGS وهوامش الربح',
          strategyStage: 'audit',
          trialStartDate: '',
          progress: 0,
          createdAt: ''
        },
        {
          id: 'cr-3-powerbi-sql',
          title: 'تحليل البيانات وبناء لوحات المؤشرات (Power BI & SQL)',
          track: 'certificates',
          platform: 'Coursera',
          url: '',
          duration: 'المرحلة 2 • التحليل والبيانات',
          strategyStage: 'audit',
          trialStartDate: '',
          progress: 0,
          createdAt: ''
        },
        {
          id: 'cr-4-python-data',
          title: 'أساسيات Python لتحليل البيانات',
          track: 'certificates',
          platform: 'DataCamp / W3Schools / MDN',
          url: '',
          duration: 'المرحلة 2 • أتمتة التقارير والتحليل',
          strategyStage: 'audit',
          trialStartDate: '',
          progress: 0,
          createdAt: ''
        },
        {
          id: 'cr-5-pmp-hadaf',
          title: 'شهادة إدارة المشاريع الاحترافية (PMP — مدعومة من هدف)',
          track: 'certificates',
          platform: 'هدف / طاقات',
          url: '',
          duration: 'المرحلة 3 • 35 ساعة تدريبية',
          strategyStage: 'hadaf_exam',
          trialStartDate: '',
          progress: 0,
          createdAt: ''
        },
        {
          id: 'cr-6-cognitive-qiyas',
          title: 'الاستعداد لاختبار القدرات المعرفية (كمي ولفظي واستدلالي)',
          track: 'certificates',
          platform: 'قياس / تجميعات القدرات',
          url: '',
          duration: 'المرحلة 3 • رفع نقاط جدارات',
          strategyStage: 'exam_prep',
          trialStartDate: '',
          progress: 0,
          createdAt: ''
        },
        {
          id: 'cr-7-english-step',
          title: 'تطوير التحدث والكتابة بالإنجليزية + اختبار STEP',
          track: 'languages',
          platform: 'قياس / تجميعات القدرات',
          url: '',
          duration: 'المرحلة 3 • اللغات والممارسة',
          strategyStage: 'free_flow',
          trialStartDate: '',
          progress: 0,
          createdAt: ''
        }
      ]
    },

    // Husband Corner & Weekly Touches of Care
    husbandCorner: {
      preferences: {
        drink: 'قهوة مقطرة / شاي دافئ حسب مزاجه ☕',
        food: 'أطباق منزلية متوازنة (دجاج بالأعشاب، رز بسمتي، سلطات طازجة) 🍽️',
        sizes: 'سجّلي المقاسات المفضلة هنا للتسوق السريع 👔',
        loves: 'الهدوء في الويكند، التقدير بالكلمات اللطيفة، والاهتمام بالتفاصيل 🤍'
      },
      weeklyTouches: [
        { id: 'ht-1', text: 'تحضير قهوته أو مشروبه المفضل ☕', done: false },
        { id: 'ht-2', text: 'عشاء مميز أو طبق يحبه 🍽️', done: false },
        { id: 'ht-3', text: 'رسالة تقدير لطيفة تسعد قلبه 💌', done: false },
        { id: 'ht-4', text: 'سهرة هادئة معاً بدون جوالات 🌙', done: false },
        { id: 'ht-5', text: 'تجهيز وجبات الغداء والسلطات له بحب (السبت) 🥗', done: false }
      ],
      occasions: []
    },

    // Pregnancy Preparation & Medical Follow-up
    pregnancyPrep: {
      checklist: [
        { id: 'pp-1', text: '💊 البدء بحمض الفوليك يومياً (فور استلام الوصفة)', done: false },
        { id: 'pp-2', text: '🏥 زيارة مستشفى الولادة (ثاني أو ثالث أو رابع يوم من الدورة) للتحليل وحجز أشعة الصبغة للرحم', done: false },
        { id: 'pp-3', text: '🩺 تذكير يوم أشعة الصبغة: أخذ 4 حبات المضاد الحيوي الموصوف', done: false },
        { id: 'pp-4', text: '🦷 مراجعة طبيب الأسنان وإتمام الفحص', done: false }
      ],
      medicalNotes: '',
      notesUpdatedAt: ''
    },

    // End-of-Day Reflection Reviews
    endOfDayReviews: [],

    // Milestones & Achievements Archive (v62)
    milestonesArchive: [],

    // Smart Collapsible Cards State
    collapsedCards: {},

    // Smart Periodic Wardrobe Declutter Reminder (v64-A)
    wardrobeDeclutterDismissedDate: '',

    // My Devices & Appliances Manager (v64-A)
    devices: [
      {
        id: 'dev-tefal-vac',
        name: 'مكنسة تيفال',
        category: 'تنظيف',
        purchaseDate: '',
        warrantyMonths: 24,
        maintenanceIntervalDays: 14,
        maintenanceTask: 'تفريغ الحاوية وتنظيف الفلتر والفرشاة',
        lastMaintDate: '',
        technician: '',
        notes: 'استخدامها في التنظيف الأسبوعي للأرضيات والزوايا'
      },
      {
        id: 'dev-upholstery-washer',
        name: 'ماكينة غسيل المفروشات بالماء',
        category: 'تنظيف',
        purchaseDate: '',
        warrantyMonths: 24,
        maintenanceIntervalDays: 30,
        maintenanceTask: 'شطف خزانات الماء وتنظيف فوهة الشفط وتجفيفها تماماً',
        lastMaintDate: '',
        technician: '',
        notes: 'لغسيل الكنب والسجاد والمراتب بالماء'
      },
      {
        id: 'dev-oven',
        name: 'الفرن',
        category: 'مطبخ وقهوة',
        purchaseDate: '',
        warrantyMonths: 24,
        maintenanceIntervalDays: 30,
        maintenanceTask: 'تنظيف داخلي عميق، الزجاج، والرفوف من الدهون',
        lastMaintDate: '',
        technician: '',
        notes: ''
      },
      {
        id: 'dev-microwave',
        name: 'الميكروويف',
        category: 'مطبخ وقهوة',
        purchaseDate: '',
        warrantyMonths: 24,
        maintenanceIntervalDays: 14,
        maintenanceTask: 'تبخير بكوب ماء وليمون ومسح الداخل والصحن الدوار',
        lastMaintDate: '',
        technician: '',
        notes: ''
      },
      {
        id: 'dev-ac',
        name: 'المكيفات',
        category: 'تبريد وتكييف',
        purchaseDate: '',
        warrantyMonths: 60,
        maintenanceIntervalDays: 90,
        maintenanceTask: 'تنظيف الفلاتر الداخلية وفحص التبريد/غسيل موسمي',
        lastMaintDate: '',
        technician: '',
        notes: 'تنظيف الفلاتر كل 3 أشهر وغسيل شامل قبل الصيف'
      },
      {
        id: 'dev-coffee-machine',
        name: 'ماكينة القهوة',
        category: 'مطبخ وقهوة',
        purchaseDate: '',
        warrantyMonths: 24,
        maintenanceIntervalDays: 30,
        maintenanceTask: 'إزالة التكلس (Descaling) وتنظيف خزان الماء والفلتر',
        lastMaintDate: '',
        technician: '',
        notes: ''
      }
    ],

    // Comprehensive Cleaning Schedule (v64-A)
    cleaningSchedule: {
      activeView: 'daily_weekly',
      daily: [
        { id: 'cl-d1', text: 'تهوية الشقة وفتح الستائر 10 دقائق', done: false },
        { id: 'cl-d2', text: 'ترتيب السرير وتجميع الملابس في السلة', done: false },
        { id: 'cl-d3', text: 'مسح أسطح المطبخ وتفريغ الحوض قبل النوم', done: false },
        { id: 'cl-d4', text: 'تنظيف الليتر بوكس وجولة سريعة على الأرضية', done: false }
      ],
      weekly: {
        sun: [
          { id: 'cl-w-sun1', text: 'كنس الصالة والممرات', deviceId: 'dev-tefal-vac', done: false },
          { id: 'cl-w-sun2', text: 'مسح الطاولات والأسطح المكشوفة', deviceId: '', done: false }
        ],
        mon: [
          { id: 'cl-w-mon1', text: 'تنظيف وتغيير مفارش غرفة النوم', deviceId: '', done: false },
          { id: 'cl-w-mon2', text: 'كنس أرضية غرفة النوم والزوايا', deviceId: 'dev-tefal-vac', done: false }
        ],
        tue: [
          { id: 'cl-w-tue1', text: 'تنظيف المطبخ والميكروويف والأسطح', deviceId: 'dev-microwave', done: false },
          { id: 'cl-w-tue2', text: 'ترتيب الثلاجة والتخلص من المنتهي', deviceId: '', done: false }
        ],
        wed: [
          { id: 'cl-w-wed1', text: 'غسيل وتطهير دورات المياه والمرايا', deviceId: '', done: false },
          { id: 'cl-w-wed2', text: 'مسح أرضيات الشقة كاملة', deviceId: '', done: false }
        ],
        thu: [
          { id: 'cl-w-thu1', text: 'ترتيب خفيف وتبخير وتعطير الشقة للويكند', deviceId: '', done: false }
        ],
        fri: [
          { id: 'cl-w-fri1', text: 'استراحة ويكند — ترتيب سطحي لطيف فقط', deviceId: '', done: false }
        ],
        sat: [
          { id: 'cl-w-sat1', text: 'دورة غسيل الملابس وتجهيز الأسبوع القادم', deviceId: '', done: false }
        ]
      },
      monthly: [
        { id: 'cl-m1', text: 'تنظيف الفرن بعمق ومسح الشفاط', checks: {} },
        { id: 'cl-m2', text: 'غسيل فلاتر مكنسة تيفال وإزالة تكلس ماكينة القهوة', checks: {} },
        { id: 'cl-m3', text: 'مسح الأبواب والمقابض ومفاتيح الإضاءة', checks: {} },
        { id: 'cl-m4', text: 'تنظيف غسالة الملابس بدورة الخل/التعقيم', checks: {} }
      ],
      quarterly: [
        { id: 'cl-q1', text: 'غسيل الكنب أو السجاد بماكينة غسيل المفروشات بالماء', checks: {} },
        { id: 'cl-q2', text: 'تنظيف فلاتر المكيفات والنوافذ والشبابيك', checks: {} },
        { id: 'cl-q3', text: 'جرد وتنظيف أدراج المطبخ والبهارات', checks: {} }
      ],
      semiannual: [
        { id: 'cl-s1', text: 'غسيل الستائر وتنظيف المراتب وتقليبها', checks: {} },
        { id: 'cl-s2', text: 'تنظيف عميق خلف الأجهزة الكبيرة والفريزر', checks: {} }
      ],
      annual: [
        { id: 'cl-a1', text: 'صيانة وغسيل شامل للمكيفات قبل الصيف', checks: {} },
        { id: 'cl-a2', text: 'جرد سنوي شامل للخزائن والتبرع بالفائض', checks: {} }
      ],
      notes: ''
    }
  });

  // Load & save via Cloud-Ready AuraSync layer
  const initialState = window.AuraSync ? window.AuraSync.loadLocal(defaultState) : defaultState();

  const App = {
    state: initialState,
    defaultState,
    todayISO,
    renderers: [],
    binders: [],
    ahsaTempC: null
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  App.$ = $;
  App.$$ = $$;

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  App.escapeHtml = escapeHtml;

  const daysUntil = (isoDate) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(isoDate + 'T00:00:00');
    return Math.round((target - now) / (1000 * 3600 * 24));
  };
  App.daysUntil = daysUntil;

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };
  App.formatTimer = formatTimer;

  const saveState = () => {
    if (window.AuraSync) {
      window.AuraSync.saveLocal(App.state);
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(App.state));
      } catch (e) {
        console.warn('LocalStorage save failed:', e);
      }
    }
    if (typeof App.scheduleCollapsedSummaryRefresh === 'function') {
      App.scheduleCollapsedSummaryRefresh();
    }
  };
  App.saveState = saveState;

  // =========================================================================
  // Toast (with 4-second Undo Action Support) & Sparkles & Modals
  // =========================================================================
  const showToast = (msg, options = null) => {
    const stack = $('#toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast';

    const hasUndo = options && typeof options.onUndo === 'function';
    const duration = (options && options.duration) || (hasUndo ? 4000 : 3100);

    const textSpan = document.createElement('span');
    textSpan.textContent = msg;
    el.appendChild(textSpan);

    let undone = false;
    let dismissTimer = null;

    const removeToast = () => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(() => el.remove(), 260);
    };

    if (hasUndo) {
      el.classList.add('toast-with-undo');
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'btn btn-sm btn-gold toast-undo-btn';
      undoBtn.textContent = options.undoLabel || 'تراجع ↩️';
      undoBtn.addEventListener('click', () => {
        if (undone) return;
        undone = true;
        if (dismissTimer) clearTimeout(dismissTimer);
        try {
          options.onUndo();
        } catch (err) {
          console.warn('Undo callback error:', err);
        }
        removeToast();
      });
      el.appendChild(undoBtn);
    }

    stack.appendChild(el);
    dismissTimer = setTimeout(removeToast, duration);
  };
  App.showToast = showToast;

  const burstSparkles = (x, y) => {
    // Respect mourning occasions: automatically calm down celebratory star/sparkle effects
    if (document.documentElement.getAttribute('data-occasion-mood') === 'mourning') return;
    const icons = ['✦', '✨', '⭐', '🌟'];
    const cx = x || window.innerWidth / 2;
    const cy = y || window.innerHeight / 2;
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('span');
      p.className = 'sparkle-particle';
      p.textContent = icons[i % icons.length];
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
      const dist = 38 + Math.random() * 52;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      p.style.color = i % 2 === 0 ? '#D4AF37' : '#E89A87';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 980);
    }
  };
  App.burstSparkles = burstSparkles;

  const openModal = (id) => {
    const m = document.getElementById(id);
    if (m) m.classList.add('open');
  };
  const closeModal = (id) => {
    const m = document.getElementById(id);
    if (m) m.classList.remove('open');
  };
  App.openModal = openModal;
  App.closeModal = closeModal;

  // =========================================================================
  // Theme, Atmosphere (Al-Ahsa Weather + Frost Snow), Modes & Navigation
  // =========================================================================
  const ATMOSPHERE_META = {
    auto: { icon: '🌤️', label: 'تلقائي (الأحساء)' },
    frost: { icon: '❄️', label: 'صقيع شتوي' },
    spring: { icon: '🌸', label: 'ربيع ناعم' },
    warm: { icon: '☀️', label: 'دفء ذهبي' }
  };

  const resolveEffectiveAtmosphere = () => {
    const pref = App.state.atmosphere || 'auto';
    if (pref !== 'auto') return pref;
    const month = new Date().getMonth(); // 0=Jan, 1=Feb, 11=Dec
    const isWinterMonth = month === 11 || month === 0 || month === 1;
    if ((typeof App.ahsaTempC === 'number' && App.ahsaTempC <= 16) || isWinterMonth) {
      return 'frost';
    }
    if (month >= 2 && month <= 4) return 'spring';
    return 'warm';
  };

  const renderSnowParticles = (enable) => {
    const orbs = $('.ambient-orbs');
    if (!orbs) return;
    let layer = orbs.querySelector('.frost-snow-layer');
    if (!enable) {
      if (layer) layer.remove();
      return;
    }
    if (layer) return; // already rendered
    layer = document.createElement('div');
    layer.className = 'frost-snow-layer';
    layer.setAttribute('aria-hidden', 'true');
    const glyphs = ['❄', '❅', '·', '✦'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 24; i++) {
      const flake = document.createElement('span');
      flake.className = 'snow-flake';
      flake.textContent = glyphs[i % glyphs.length];
      flake.style.left = `${(i * 4.3 + (i % 5) * 3.1) % 98}%`;
      flake.style.fontSize = `${0.55 + (i % 4) * 0.24}rem`;
      flake.style.opacity = `${0.26 + (i % 4) * 0.14}`;
      flake.style.animationDuration = `${9 + (i % 7) * 2.2}s`;
      flake.style.animationDelay = `-${(i * 1.3) % 12}s`;
      frag.appendChild(flake);
    }
    layer.appendChild(frag);
    orbs.appendChild(layer);
  };

  const applyAtmosphere = () => {
    const pref = App.state.atmosphere || 'auto';
    const isMourning = document.documentElement.getAttribute('data-occasion-mood') === 'mourning';
    const effective = resolveEffectiveAtmosphere();

    document.documentElement.setAttribute('data-atmosphere', isMourning ? 'calm' : effective);

    const btn = $('#atmosphereToggleBtn');
    if (btn) {
      const meta = ATMOSPHERE_META[pref] || ATMOSPHERE_META.auto;
      const hasTemp = typeof App.ahsaTempC === 'number' && !Number.isNaN(App.ahsaTempC);
      const tempVal = hasTemp ? `${Math.round(App.ahsaTempC)}°` : '';
      const badgeEl = $('#weatherBadge');
      const compactText = pref === 'auto' ? `${meta.icon} ${tempVal || 'الأحساء'}` : `${meta.icon}${tempVal ? ` ${tempVal}` : ''}`;
      if (badgeEl) badgeEl.textContent = compactText;
      else btn.textContent = compactText;
      const tipText =
        pref === 'auto'
          ? `طقس الأحساء التلقائي${hasTemp ? ` (${Math.round(App.ahsaTempC)}°C)` : ''}`
          : `أجواء ${meta.label}${hasTemp ? ` • الأحساء ${Math.round(App.ahsaTempC)}°C` : ''}`;
      btn.setAttribute('data-tooltip', tipText);
    }

    renderSnowParticles(!isMourning && effective === 'frost');
  };
  App.applyAtmosphere = applyAtmosphere;

  const fetchAhsaWeather = async (force = false) => {
    let cached = null;
    try {
      cached = JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY) || 'null');
    } catch {
      cached = null;
    }

    const oneHourMs = 60 * 60 * 1000;
    if (!force && cached && typeof cached.temp === 'number' && Date.now() - (cached.ts || 0) < oneHourMs) {
      App.ahsaTempC = cached.temp;
      applyAtmosphere();
      return;
    }

    try {
      const res = await fetch(OPEN_METEO_AHSA_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const temp = json && json.current_weather && Number(json.current_weather.temperature);
      if (typeof temp === 'number' && !Number.isNaN(temp)) {
        App.ahsaTempC = temp;
        try {
          localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ temp, ts: Date.now() }));
        } catch {}
        applyAtmosphere();
        return;
      }
    } catch (err) {
      console.warn('Open-Meteo Al-Ahsa weather fetch error:', err);
    }

    if (cached && typeof cached.temp === 'number') {
      App.ahsaTempC = cached.temp;
    }
    applyAtmosphere();
  };
  App.fetchAhsaWeather = fetchAhsaWeather;

  const applyTheme = () => {
    if (App.state.theme === 'victorian') {
      App.state.theme = 'dark-pastel';
    }
    const isDark = App.state.theme === 'dark-pastel';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark-pastel' : 'pastel');
    if ($('#themeToggleIcon')) $('#themeToggleIcon').textContent = isDark ? '🌒' : '☀️';
    if ($('#themeToggleBtn')) {
      $('#themeToggleBtn').setAttribute(
        'data-tooltip',
        isDark ? 'تبديل المظهر (الحالي: دارك باستيل)' : 'تبديل المظهر (الحالي: باستيل نهاري)'
      );
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#161522' : '#FDFBF7');
    const brandIcon = document.querySelector('.brand-icon');
    if (brandIcon) brandIcon.setAttribute('src', isDark ? './icon-192.png' : './icon-light.png');
  };
  App.applyTheme = applyTheme;

  const applyModes = () => {
    const isHusband = App.state.weekMode === 'husband';
    const isFocus = Boolean(App.state.focusMode);
    const isFamilyVisit = Boolean(App.state.familyVisitMode);
    const isLateWakeup = App.state.lateWakeupDate === todayISO();
    document.body.classList.toggle('husband-mode', isHusband);
    document.body.classList.toggle('rest-day-mode', App.state.restDay);
    document.body.classList.toggle('family-visit-mode', isFamilyVisit);
    document.body.classList.toggle('late-wakeup-mode', isLateWakeup);
    document.body.classList.toggle('focus-mode', isFocus);

    // Sync v64-A Header Dropdowns
    if ($('#weekModeSelect')) {
      $('#weekModeSelect').value = isFamilyVisit ? 'family_visit' : (isHusband ? 'husband' : 'achieve');
    }
    if ($('#dailyStatusSelect')) {
      $('#dailyStatusSelect').value = App.state.restDay ? 'rest' : (isLateWakeup ? 'late_wake' : 'normal');
    }

    if ($('#modeAchievementBtn')) $('#modeAchievementBtn').classList.toggle('active', !isHusband);
    if ($('#modeHusbandBtn')) $('#modeHusbandBtn').classList.toggle('active', isHusband);
    if ($('#husbandModeBanner')) $('#husbandModeBanner').classList.toggle('visible', isHusband);

    if ($('#restDayBtn')) $('#restDayBtn').classList.toggle('active-state', App.state.restDay);
    if ($('#restDayBanner')) $('#restDayBanner').classList.toggle('visible', App.state.restDay);

    if ($('#familyVisitBtn')) $('#familyVisitBtn').classList.toggle('active-state', isFamilyVisit);
    if ($('#familyVisitBanner')) $('#familyVisitBanner').classList.toggle('visible', isFamilyVisit);

    if ($('#lateWakeupBtn')) $('#lateWakeupBtn').classList.toggle('active-state', isLateWakeup);
    if ($('#lateWakeupBanner')) $('#lateWakeupBanner').classList.toggle('visible', isLateWakeup);

    if ($('#focusModeBtn')) $('#focusModeBtn').classList.toggle('active-state', isFocus);
    if ($('#focusModeBanner')) $('#focusModeBanner').classList.toggle('visible', isFocus);

    $$('.energy-btn').forEach((btn) => {
      btn.classList.toggle('active-state', btn.dataset.energy === App.state.energy);
    });

    // If current tab is hidden in husband mode, jump to dashboard
    if (isHusband && $('#tab-academy') && $('#tab-academy').classList.contains('active')) {
      switchTab('dashboard');
    }

    // Update dessert allowance mode text
    if ($('#dessertModeLabel')) {
      $('#dessertModeLabel').textContent = isHusband
        ? '🍰 الويكند: حلى مفتوح وممتع بدون أي تأنيب!'
        : '🌿 أيام الأسبوع: بديل حلى صحي ولذيذ';
    }

    // Auto-show 5-Minute Savers Banner when energy === 'low'
    const lowBanner = $('#lowEnergySaversBanner');
    if (lowBanner) {
      const isLow = App.state.energy === 'low';
      lowBanner.classList.toggle('visible', isLow);
      if (isLow) {
        const chipsEl = $('#lowEnergySaversChips');
        const savers =
          (App.state.kitchen &&
            App.state.kitchen.prepStorageGuide &&
            Array.isArray(App.state.kitchen.prepStorageGuide.quickSavers) &&
            App.state.kitchen.prepStorageGuide.quickSavers) || [
            'ساندويتش ساوردو محمص + لبنة أو جبن قريش + خيار مقطع 🥪',
            'تتبيل صدور الدجاج وتقسيمها لحصص فردية في الفريزر لتكون جاهزة للشوي في الفرن أو المقلاة خلال 15 دقيقة + غرف السلطة المقطعة مسبقاً 🥗',
            'بيض أومليت سريع + شريحة ساوردو محمصة 🍳🍞'
          ];
        if (chipsEl) {
          chipsEl.innerHTML = savers.map((s) => `<span class="saver-chip">⚡ ${escapeHtml(s)}</span>`).join('');
        }
      }
    }

    // v65: Sync Day-Mode Workout & Meal Schedule Strips across Dashboard, Kitchen & Fitness
    if (App.renderDayModeSchedules) {
      App.renderDayModeSchedules();
    }
  };
  App.applyModes = applyModes;

  const NAV_STORAGE_KEY = 'auraflow_nav_state_v64';
  const PRIMARY_MOBILE_TABS = new Set(['dashboard', 'daily', 'kitchen', 'health']);
  const DEFAULT_SUBTABS = {
    daily: 'routine',
    kitchen: 'meals',
    health: 'supplements',
    home: 'kitten',
    finance: 'personal',
    academy: 'roadmap'
  };
  const TAB_ALIASES = {
    overview: 'dashboard',
    planner: 'daily',
    spiritual: 'daily',
    coffee: 'kitchen',
    shopping: 'kitchen',
    fitness: 'health',
    career: 'academy',
    vault: 'daily',
    wardrobe: 'kitchen',
    devices: 'home'
  };
  const ALIAS_DEFAULT_SUBTAB = {
    spiritual: 'worship',
    coffee: 'coffee',
    shopping: 'groceries',
    fitness: 'fitness',
    vault: 'goals',
    wardrobe: 'groceries',
    devices: 'devices'
  };

  let navStateCache = { activeTab: 'dashboard', activeSubTabs: { ...DEFAULT_SUBTABS } };
  const loadNavState = () => {
    try {
      const raw = localStorage.getItem(NAV_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          navStateCache = {
            activeTab: parsed.activeTab || 'dashboard',
            activeSubTabs: { ...DEFAULT_SUBTABS, ...(parsed.activeSubTabs || {}) }
          };
        }
      }
    } catch {}
    return navStateCache;
  };
  const saveNavState = () => {
    try {
      localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(navStateCache));
    } catch {}
  };

  const switchSubTab = (tabName, subTabName, persist = true) => {
    const targetTab = TAB_ALIASES[tabName] || tabName;
    const section = $(`#tab-${targetTab}`);
    if (!section) return;
    const validBtns = $$(`#tab-${targetTab} .sub-tabs-bar .sub-tab-btn`);
    if (!validBtns.length) return;
    const validNames = validBtns.map((b) => b.dataset.subtabTarget);
    const chosen = validNames.includes(subTabName) ? subTabName : (navStateCache.activeSubTabs[targetTab] || DEFAULT_SUBTABS[targetTab] || validNames[0]);

    validBtns.forEach((btn) => {
      const isAct = btn.dataset.subtabTarget === chosen;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    // v65: Isolated <div class="subtab-view" data-subtab-panel="..."> containers (zero bleed/duplication)
    const panels = $$(`#tab-${targetTab} > .subtab-view[data-subtab-panel]`);
    if (panels.length) {
      panels.forEach((panel) => {
        const isAct = panel.dataset.subtabPanel === chosen;
        panel.classList.toggle('active', isAct);
        panel.setAttribute('aria-hidden', isAct ? 'false' : 'true');
      });
      // Ensure no stale subtab-hidden class hides cards inside active panel
      $$(`#tab-${targetTab} .subtab-view [data-subtab]`).forEach((el) => {
        el.classList.remove('subtab-hidden');
      });
    } else {
      $$(`#tab-${targetTab} [data-subtab]`).forEach((el) => {
        el.classList.toggle('subtab-hidden', el.dataset.subtab !== chosen);
      });
    }

    navStateCache.activeSubTabs[targetTab] = chosen;
    if (persist) saveNavState();
  };
  App.switchSubTab = switchSubTab;

  const switchTab = (tabName, subTabName = null, persist = true) => {
    const targetTab = TAB_ALIASES[tabName] || tabName || 'dashboard';
    const resolvedSub = subTabName || ALIAS_DEFAULT_SUBTAB[tabName] || navStateCache.activeSubTabs[targetTab] || DEFAULT_SUBTABS[targetTab] || null;
    $$('.nav-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === targetTab));
    $$('.section-view').forEach((s) => s.classList.toggle('active', s.id === `tab-${targetTab}`));
    document.body.classList.toggle('on-overview-tab', targetTab === 'dashboard');

    if (resolvedSub) {
      switchSubTab(targetTab, resolvedSub, false);
    }

    navStateCache.activeTab = targetTab;
    if (persist) saveNavState();

    // Sync Mobile Bottom Nav active state
    $$('#mobileBottomNav [data-mobile-tab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mobileTab === targetTab);
    });
    const moreBtn = $('#mobileMoreBtn');
    if (moreBtn) {
      moreBtn.classList.toggle('active', !PRIMARY_MOBILE_TABS.has(targetTab));
    }
    const moreSheet = $('#mobileMoreSheet');
    if (moreSheet) moreSheet.classList.remove('open');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  App.switchTab = switchTab;

  // =========================================================================
  // Shared Grocery Helpers
  // =========================================================================
  const addToGroceries = (text, owner = 'mine', category = '') => {
    const clean = String(text || '').trim();
    if (!clean) return;
    App.state.kitchen.groceries = App.state.kitchen.groceries || [];
    const entry = { id: Date.now() + Math.random(), text: clean, owner, done: false };
    if (category) entry.category = category;
    App.state.kitchen.groceries.unshift(entry);
    saveState();
    if (App.renderKitchen) App.renderKitchen();
    if (App.renderShopping) App.renderShopping();
    showToast(`🛒 تمت إضافة "${clean}" إلى قائمة المقاضي الذكية!`);
  };
  App.addToGroceries = addToGroceries;

  const addGroceryUnique = (itemText, silent = false) => {
    const clean = String(itemText || '').trim();
    if (!clean) return false;
    App.state.kitchen.groceries = App.state.kitchen.groceries || [];
    const exists = App.state.kitchen.groceries.some(
      (g) => !g.done && String(g.text || '').trim().toLowerCase() === clean.toLowerCase()
    );
    if (exists) return false;
    App.state.kitchen.groceries.unshift({ id: Date.now() + Math.random(), text: clean, owner: 'mine', done: false });
    if (!silent) showToast(`🛒 تمت إضافة "${clean}" إلى قائمة المقاضي!`);
    return true;
  };
  App.addGroceryUnique = addGroceryUnique;

  // =========================================================================
  // Weekly Backup Reminder Dot (on Settings Button) & JSON Export
  // =========================================================================
  const renderBackupReminder = () => {
    const dot = $('#backupAlertDot');
    const settingsBtn = $('#openSyncModalBtn');
    if (!dot) return;
    const last = App.state.lastBackupDate;
    let shouldShow = false;
    let reason = 'لم تقومي بتصدير نسخة احتياطية بعد — يُنصح بحفظ نسخة JSON';
    if (!last) {
      shouldShow = true;
    } else {
      const diffMs = Date.now() - new Date(last).getTime();
      const diffDays = Math.floor(diffMs / (1000 * 3600 * 24));
      if (Number.isNaN(diffDays) || diffDays >= 7) {
        shouldShow = true;
        reason = `مرّ ${Math.max(7, diffDays)} يوماً على آخر نسخة احتياطية — يُنصح بحفظ نسخة JSON`;
      }
    }
    dot.classList.toggle('hidden', !shouldShow);
    dot.setAttribute('title', reason);
    if (settingsBtn) {
      settingsBtn.removeAttribute('title');
      settingsBtn.setAttribute(
        'data-tooltip',
        shouldShow
          ? `الإعدادات والمزامنة السحابية • ${reason}`
          : 'الإعدادات والمزامنة السحابية'
      );
    }
  };
  App.renderBackupReminder = renderBackupReminder;

  const triggerExportJson = () => {
    App.state.lastBackupDate = new Date().toISOString();
    saveState();
    const jsonStr = window.AuraSync ? window.AuraSync.exportBackupJSON(App.state) : JSON.stringify(App.state, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AuraFlow-Backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    renderBackupReminder();
    showToast('⬇️ تم تصدير النسخة الاحتياطية JSON وتحديث تاريخ آخر حفظ! 💾✨');
  };
  App.triggerExportJson = triggerExportJson;

  // =========================================================================
  // Dynamic Overview Customization (Show / Hide Widgets)
  // =========================================================================
  const OVERVIEW_WIDGET_META = [
    { key: 'spiritualStrip', label: '🕌 شريط الصلاة القادمة والمناسبة الدينية' },
    { key: 'quickAction', label: '⚡ شريط الإجراءات السريعة' },
    { key: 'healthSummary', label: '⌚ ملخص صحتي التلقائي والرسم الأسبوعي' },
    { key: 'goals', label: '🎯 تقدّم الأسبوع ومكافأة الويكند' },
    { key: 'water', label: '💧 أمواج الماء' },
    { key: 'cat', label: '🐱 بطاقة قطتي (تجهيز / عناية)' },
    { key: 'finance', label: '💰 المحفظة المزدوجة (SAR)' },
    { key: 'cards', label: '🃏 بطاقة اليوم وخزنة الامتنان' },
    { key: 'upcoming', label: '📅 المواعيد القادمة وSTEP' },
    { key: 'aiBar', label: '✨🤖 شريط Google AI Mode' },
    { key: 'ideas', label: '💡 أفكاري السريعة المحفوظة' }
  ];

  const applyOverviewWidgets = () => {
    const widgets = App.state.overviewWidgets || defaultState().overviewWidgets;
    $$('#tab-dashboard [data-overview-widget]').forEach((el) => {
      const key = el.dataset.overviewWidget;
      const visible = widgets[key] !== false;
      el.classList.toggle('overview-widget-hidden', !visible);
    });
  };
  App.applyOverviewWidgets = applyOverviewWidgets;

  const renderOverviewCustomizeModal = () => {
    const list = $('#overviewCustomizeList');
    if (!list) return;
    if (!App.state.overviewWidgets || typeof App.state.overviewWidgets !== 'object') {
      App.state.overviewWidgets = { ...defaultState().overviewWidgets };
    }
    list.innerHTML = OVERVIEW_WIDGET_META.map((w) => {
      const isOn = App.state.overviewWidgets[w.key] !== false;
      return `
        <div class="check-item ${isOn ? 'checked' : ''}" data-toggle-ov-widget="${w.key}" style="cursor:pointer;">
          <div class="check-left">
            <span class="custom-check">${isOn ? '✓' : ''}</span>
            <span class="check-text" style="text-decoration:none;">${w.label}</span>
          </div>
          <span class="badge ${isOn ? 'badge-mint' : ''}">${isOn ? 'ظاهر' : 'مخفي'}</span>
        </div>`;
    }).join('');
  };

  // =========================================================================
  // Global Quick Search (Ctrl+K / Top Bar Search Button)
  // =========================================================================
  let currentQuickSearchFilter = 'all';

  const buildSearchIndex = () => {
    const s = App.state;
    const results = [];
    const statusLabel = (st) => {
      if (st === 'out') return '🔴 نفد';
      if (st === 'low' || st === 'half') return '🟡 قارب';
      return '🟢 متوفر';
    };

    // ---- GROUP 1: TASKS & ROUTINE (مهام وروتين) ----
    // Daily Routine Tasks with times
    ((s.dailyRoutine && s.dailyRoutine.phases) || []).forEach((ph) => {
      (ph.tasks || []).forEach((t) => {
        results.push({
          group: 'tasks',
          type: 'روتين يومي 🌸',
          title: t.text,
          sub: `${ph.title || 'الروتين'}${t.time ? ' • ⏰ ' + t.time : ''}`,
          tab: 'planner',
          searchText: `${t.text} ${t.time || ''} ${ph.title || ''} روتين يومي`.toLowerCase()
        });
      });
    });

    // Pinned Medical Reminders
    ((s.dailyRoutine && s.dailyRoutine.medicalReminders) || []).forEach((mr) => {
      results.push({
        group: 'tasks',
        type: 'تذكير طبي 🩺',
        title: mr.text,
        sub: mr.note || 'تذكير طبي مثبت',
        tab: 'planner',
        searchText: `${mr.text} ${mr.note || ''} طبي تذكير`.toLowerCase()
      });
    });

    // Core Goals (including Candle Store)
    (s.coreGoals || []).forEach((g) => {
      results.push({
        group: 'tasks',
        type: 'هدف يومي 🎯',
        title: g.title,
        sub: g.normalDesc || '',
        tab: 'planner',
        searchText: `${g.title} ${g.normalDesc || ''} ${g.lazyDesc || ''}`.toLowerCase()
      });
    });

    // Smart Tasks & Daily Moved Tasks
    (s.smartTasks || []).forEach((t) => {
      results.push({
        group: 'tasks',
        type: 'مهمة متكررة 🔄',
        title: t.title,
        sub: `القسم: ${t.section || 'عام'}`,
        tab: t.section === 'cleaning' ? 'home' : t.section === 'care' ? 'health' : t.section === 'study' ? 'career' : 'planner',
        searchText: `${t.title} ${t.section || ''}`.toLowerCase()
      });
    });
    (s.dailyMovedTasks || []).forEach((t) => {
      results.push({
        group: 'tasks',
        type: 'مهمة اليوم ⚡',
        title: t.title,
        sub: t.category || 'المخطط اليومي',
        tab: 'planner',
        searchText: `${t.title} ${t.category || ''}`.toLowerCase()
      });
    });

    // Quick Ideas
    (s.ideas || []).forEach((idea) => {
      results.push({
        group: 'tasks',
        type: 'فكرة سريعة 💡',
        title: idea.text,
        sub: `التصنيف: ${idea.category || 'عام'}`,
        tab: 'overview',
        searchText: `${idea.text} ${idea.category || ''}`.toLowerCase()
      });
    });

    // Cat Prep & Daily Cat Tasks
    (s.catPrepChecklist || []).forEach((c) => {
      results.push({
        group: 'tasks',
        type: 'تجهيز القطة 🐱',
        title: c.text,
        sub: 'البيت والطبيعة',
        tab: 'home',
        searchText: `${c.text} قطة تجهيز`.toLowerCase()
      });
    });
    (s.dailyCatHome || []).forEach((c) => {
      results.push({
        group: 'tasks',
        type: 'عناية القطة والبيت 🐱',
        title: c.text,
        sub: 'البيت والطبيعة',
        tab: 'home',
        searchText: `${c.text} قطة بيت يومي`.toLowerCase()
      });
    });

    // Cleaning Supplies & Status
    ((s.home && s.home.cleaningSupplies) || []).forEach((sup) => {
      const stTxt = statusLabel(sup.status);
      results.push({
        group: 'tasks',
        type: 'منظفات الشقة 🧴',
        title: sup.name,
        sub: `الحالة: ${stTxt}`,
        tab: 'home',
        searchText: `${sup.name} ${stTxt} منظفات تنظيف شقة`.toLowerCase()
      });
    });

    // Appointments
    ((s.fitness && s.fitness.appointments) || []).forEach((a) => {
      results.push({
        group: 'tasks',
        type: 'موعد 📅',
        title: a.title,
        sub: a.date || '',
        tab: 'health',
        searchText: `${a.title} ${a.date || ''} موعد`.toLowerCase()
      });
    });

    // ---- GROUP 2: KITCHEN & PANTRY (مطبخ ومخزون) ----
    // Pantry Categories & Items with Status
    ((s.kitchen && s.kitchen.pantry && s.kitchen.pantry.categories) || []).forEach((cat) => {
      (cat.items || []).forEach((it) => {
        const stTxt = statusLabel(it.status);
        results.push({
          group: 'kitchen',
          type: 'مخزون المطبخ 🫙',
          title: it.name,
          sub: `${cat.name || 'المطبخ'} • ${stTxt}`,
          tab: 'kitchen',
          searchText: `${it.name} ${cat.name || ''} ${stTxt} مخزون مطبخ`.toLowerCase()
        });
      });
    });

    // Freezer Stock
    ((s.kitchen && s.kitchen.prepStorageGuide && s.kitchen.prepStorageGuide.freezerStock) || []).forEach((frz) => {
      results.push({
        group: 'kitchen',
        type: 'الفريزر 🧊',
        title: frz.name,
        sub: `${frz.qty || ''}${frz.date ? ' • ' + frz.date : ''}`.trim() || 'ملصق الفريزر',
        tab: 'kitchen',
        searchText: `${frz.name} ${frz.qty || ''} فريزر مخزون`.toLowerCase()
      });
    });

    // Groceries List
    ((s.kitchen && s.kitchen.groceries) || []).forEach((g) => {
      results.push({
        group: 'kitchen',
        type: 'مقاضي 🛒',
        title: g.text,
        sub: g.done ? '✓ تم الشراء' : g.owner === 'husband' ? 'قائمة زوجي' : 'قائمة مقاضيي',
        tab: 'shopping',
        searchText: `${g.text} مقاضي مشتريات`.toLowerCase()
      });
    });

    // Favorite Dishes
    ((s.kitchen && s.kitchen.favDishes) || []).forEach((dish) => {
      results.push({
        group: 'kitchen',
        type: 'طبق مفضل 🍽️',
        title: dish,
        sub: 'المطبخ والماء',
        tab: 'kitchen',
        searchText: `${dish} مطبخ طبق وصفة`.toLowerCase()
      });
    });

    // ---- GROUP 3: HEALTH & FITNESS (صحة وأعشاب) ----
    // Daily Workouts
    ((s.fitness && s.fitness.workouts) || []).forEach((w) => {
      results.push({
        group: 'health',
        type: 'تمرين يومي 💪',
        title: w.name,
        sub: w.done ? '✓ منجز اليوم' : 'اللياقة والتمارين',
        tab: 'health',
        searchText: `${w.name} تمرين لياقة رياضة`.toLowerCase()
      });
    });

    // Specialist Stock (7 Happy Slimming Products)
    ((s.health && s.health.specialistStock) || []).forEach((sp) => {
      results.push({
        group: 'health',
        type: 'الرشاقة السعيدة 🌿',
        title: sp.name,
        sub: `${sp.qty || ''}${sp.timing ? ' • ' + sp.timing : ''}`.trim(),
        tab: 'health',
        searchText: `${sp.name} ${sp.qty || ''} ${sp.timing || ''} اعشاب رشاقة أخصائية`.toLowerCase()
      });
    });

    // Supplements
    ((s.health && s.health.supplements) || []).forEach((sup) => {
      results.push({
        group: 'health',
        type: 'مكمل غذائي 💊',
        title: sup.name,
        sub: sup.timing || 'الصحة والمكملات',
        tab: 'health',
        searchText: `${sup.name} ${sup.timing || ''} مكمل فيتامين صحة`.toLowerCase()
      });
    });

    // Skincare Protocol Products
    ((s.health && s.health.skincareProtocol && s.health.skincareProtocol.products) || []).forEach((p) => {
      results.push({
        group: 'health',
        type: 'عناية بالبشرة 🧴',
        title: p.name,
        sub: `${p.type || 'منتج عناية'}${p.timing ? ' • ' + p.timing : ''}`,
        tab: 'health',
        searchText: `${p.name} ${p.type || ''} ${p.timing || ''} بشرة عناية`.toLowerCase()
      });
    });

    // Herbal Pharmacy (صيدلية الشاي والأعشاب)
    const safetyLabels = {
      safe: '🟢 آمن للأرتيكاريا',
      caution: '🟡 يُستخدم باعتدال',
      avoid: '🔴 يُتجنب وقت تهيّج الأرتيكاريا'
    };
    ((s.health && s.health.herbalPharmacy) || []).forEach((h) => {
      const sLabel = safetyLabels[h.safety] || safetyLabels.safe;
      const availLabel = h.available ? '🟢 متوفر' : '⚪ غير متوفر';
      results.push({
        group: 'health',
        type: 'صيدلية الأعشاب 🍵',
        title: h.name,
        sub: `${sLabel} • ${availLabel}${h.benefits ? ' • ' + h.benefits : ''}`,
        tab: 'kitchen',
        searchText: `${h.name} ${h.benefits || ''} ${(h.conditions || []).join(' ')} ${sLabel} ${availLabel} شاي عشبة اعشاب أرتيكاريا`.toLowerCase()
      });
    });

    // ---- GROUP 4: RECIPES & PLACES (وصفات وأماكن) ----
    // Interactive 4 Recipe & DIY Books (كتبي التفاعلية)
    const bookMeta = [
      { key: 'meals', label: 'وجباتي 📖' },
      { key: 'desserts', label: 'حلاي 🍰' },
      { key: 'drinks', label: 'مشروباتي ☕' },
      { key: 'diyCare', label: 'خلطاتي وعطوري 🧴' }
    ];
    if (s.kitchen && s.kitchen.recipeBooks) {
      bookMeta.forEach(({ key, label }) => {
        (s.kitchen.recipeBooks[key] || []).forEach((r) => {
          results.push({
            group: 'vault',
            type: label,
            title: r.title || r.name || 'وصفة',
            sub: `${r.category || ''}${r.ingredients ? ' • ' + r.ingredients : ''}`.trim(),
            tab: 'library',
            searchText: `${r.title || ''} ${r.category || ''} ${r.ingredients || ''} ${r.steps || ''} ${r.notes || ''} كتاب وصفة خلطات عطور`.toLowerCase()
          });
        });
      });
    }
    // Sourdough & Protein Recipes
    ((s.kitchen && s.kitchen.sourdough && s.kitchen.sourdough.recipes) || []).forEach((r) => {
      results.push({
        group: 'vault',
        type: 'وصفة ساوردو / بروتين 🍞',
        title: r.name,
        sub: r.ingredients || r.notes || 'المطبخ',
        tab: 'kitchen',
        searchText: `${r.name} ${r.ingredients || ''} ${r.notes || ''} ساوردو بروتين وصفة`.toLowerCase()
      });
    });

    // Coffee & Tea Recipes
    ((s.coffeeTea && s.coffeeTea.recipes) || []).forEach((r) => {
      results.push({
        group: 'vault',
        type: 'وصفة قهوة / شاي ☕',
        title: r.name,
        sub: `${r.type || ''} ${r.notes || ''}`.trim(),
        tab: 'kitchen',
        searchText: `${r.name} ${r.type || ''} ${r.notes || ''} قهوة شاي وصفة`.toLowerCase()
      });
    });

    // Saved Places & Inspirations
    (s.spots || []).forEach((sp) => {
      results.push({
        group: 'vault',
        type: 'مكان محفوظ 📍',
        title: sp.name,
        sub: `${sp.type || ''} ${sp.favOrder ? '• ' + sp.favOrder : ''}`.trim(),
        tab: 'vault',
        searchText: `${sp.name} ${sp.type || ''} ${sp.favOrder || ''} ${sp.notes || ''} مكان`.toLowerCase()
      });
    });
    (s.inspirations || []).forEach((insp) => {
      results.push({
        group: 'vault',
        type: 'إلهام محفوظ ✨',
        title: insp.title,
        sub: insp.category || 'خزنة الإلهام',
        tab: 'vault',
        searchText: `${insp.title} ${insp.category || ''} إلهام`.toLowerCase()
      });
    });

    return results;
  };

  const renderQuickSearchResults = (query = '') => {
    const box = $('#quickSearchResults');
    if (!box) return;
    const q = String(query || '').trim().toLowerCase();
    const index = buildSearchIndex();
    const filteredByGroup =
      currentQuickSearchFilter === 'all'
        ? index
        : index.filter((item) => item.group === currentQuickSearchFilter);
    const matches = q
      ? filteredByGroup.filter((item) => item.searchText.includes(q)).slice(0, 30)
      : filteredByGroup.slice(0, 15);

    if (!matches.length) {
      box.innerHTML = `<div class="glass-card-inner text-muted" style="text-align:center; padding:18px;">لا توجد نتائج مطابقة ${q ? `لـ "${escapeHtml(query)}"` : 'في هذا القسم حالياً'} 🔍</div>`;
      return;
    }

    box.innerHTML = matches
      .map(
        (m) => `
      <button type="button" class="quick-search-item" data-qs-tab="${m.tab}">
        <div class="quick-search-item-main">
          <strong>${escapeHtml(m.title)}</strong>
          ${m.sub ? `<span class="text-muted" style="font-size:0.8rem;">${escapeHtml(m.sub)}</span>` : ''}
        </div>
        <span class="badge badge-gold">${m.type}</span>
      </button>`
      )
      .join('');
  };

  const openQuickSearch = () => {
    currentQuickSearchFilter = 'all';
    $$('#quickSearchFilterBar [data-qs-filter]').forEach((b) =>
      b.classList.toggle('active-state', b.dataset.qsFilter === 'all')
    );
    openModal('quickSearchModal');
    const inp = $('#quickSearchInput');
    if (inp) {
      inp.value = '';
      renderQuickSearchResults('');
      setTimeout(() => inp.focus(), 60);
    }
  };
  App.openQuickSearch = openQuickSearch;

  // =========================================================================
  // Floating Live Timer & Fullscreen Focus Timer + Built-in Timers
  // =========================================================================
  let floatingTimerInterval = null;
  let floatingTimerState = {
    active: false,
    paused: false,
    label: '',
    seconds: 0,
    totalSeconds: 0,
    category: 'focus',
    onComplete: null
  };

  const TIMER_CATEGORY_META = {
    workout: { badge: '🧘‍♀️ وضع التمرين — ملء الشاشة', hint: 'تنفّسي بانتظام وركّزي على حركتكِ بلطف ✨' },
    cooking: { badge: '🍽️ مؤقت المطبخ والقهوة — ملء الشاشة', hint: 'مؤقت هادئ يرافقكِ أثناء الطبخ أو تحضير القهوة ☕' },
    routine: { badge: '🌸 مؤقت الروتين — ملء الشاشة', hint: 'البداية الصغيرة تكسر التأجيل — خطوة واحدة تكفي ✨' },
    focus: { badge: '⏱️ وضع التركيز الهادئ — ملء الشاشة', hint: 'تنفّسي بهدوء — خطوة واحدة صغيرة تكفي الآن ✨' }
  };

  const updateFloatingTimerUI = () => {
    const pill = $('#floatingLiveTimerBar');
    const overlay = $('#fullscreenTimerOverlay');
    const clockStr = formatTimer(Math.max(0, floatingTimerState.seconds));
    if (!floatingTimerState.active) {
      if (pill) pill.classList.add('hidden');
      if (overlay) overlay.classList.add('hidden');
      return;
    }
    if (pill) pill.classList.remove('hidden');
    if ($('#floatingTimerLabel')) $('#floatingTimerLabel').textContent = floatingTimerState.label || 'مؤقت التركيز';
    if ($('#floatingTimerClock')) $('#floatingTimerClock').textContent = clockStr;
    if ($('#floatingTimerPauseBtn')) $('#floatingTimerPauseBtn').textContent = floatingTimerState.paused ? '▶️' : '⏸️';
    if ($('#fullscreenTimerTitle')) $('#fullscreenTimerTitle').textContent = floatingTimerState.label || 'مؤقت التركيز';
    if ($('#fullscreenTimerClock')) $('#fullscreenTimerClock').textContent = clockStr;
    if ($('#fullscreenTimerPauseBtn')) {
      $('#fullscreenTimerPauseBtn').textContent = floatingTimerState.paused ? '▶️ استئناف' : '⏸️ إيقاف مؤقت';
    }
    const meta = TIMER_CATEGORY_META[floatingTimerState.category] || TIMER_CATEGORY_META.focus;
    if ($('#fullscreenTimerBadge')) $('#fullscreenTimerBadge').textContent = meta.badge;
    if ($('#fullscreenTimerHint')) $('#fullscreenTimerHint').textContent = meta.hint;
    if ($('#fullscreenTimerProgressBar')) {
      const total = Math.max(1, floatingTimerState.totalSeconds || 1);
      const pct = Math.min(100, Math.max(0, Math.round((floatingTimerState.seconds / total) * 100)));
      $('#fullscreenTimerProgressBar').style.width = `${pct}%`;
    }
  };

  const stopFloatingTimer = () => {
    if (floatingTimerInterval) clearInterval(floatingTimerInterval);
    floatingTimerInterval = null;
    floatingTimerState = { active: false, paused: false, label: '', seconds: 0, totalSeconds: 0, category: 'focus', onComplete: null };
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    updateFloatingTimerUI();
  };
  App.stopFloatingTimer = stopFloatingTimer;

  const startFloatingTimer = (label, seconds, onComplete = null, options = {}) => {
    if (floatingTimerInterval) clearInterval(floatingTimerInterval);
    const secs = Math.max(1, Number(seconds) || 300);
    floatingTimerState = {
      active: true,
      paused: false,
      label: label || 'مؤقت التركيز',
      seconds: secs,
      totalSeconds: secs,
      category: (options && options.category) || 'focus',
      onComplete
    };
    updateFloatingTimerUI();
    floatingTimerInterval = setInterval(() => {
      if (floatingTimerState.paused) return;
      floatingTimerState.seconds -= 1;
      updateFloatingTimerUI();
      if (floatingTimerState.seconds <= 0) {
        const cb = floatingTimerState.onComplete;
        stopFloatingTimer();
        burstSparkles();
        if (typeof cb === 'function') cb();
        else showToast(`✨ أحسنتِ! انتهى مؤقت "${label}" بنجاح!`);
      }
    }, 1000);
  };
  App.startFloatingTimer = startFloatingTimer;

  let activeGoalTimer = null;
  App.activeGoalTimer = null;
  App.activeGoalId = null;
  App.activeGoalSeconds = 0;

  const startGoalTimer = (goalId, minutes) => {
    if (activeGoalTimer) clearInterval(activeGoalTimer);
    App.activeGoalId = goalId;
    App.activeGoalSeconds = minutes * 60;
    const gObj = App.state.coreGoals.find((x) => x.id === goalId);

    startFloatingTimer(gObj ? gObj.title : 'هدف يومي', minutes * 60, () => {
      const g = App.state.coreGoals.find((x) => x.id === goalId);
      if (g && !g.done) {
        g.done = true;
        App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 8);
        saveState();
      }
      showToast('✨ أحسنتِ! انتهى المؤقت وتم احتساب إنجازكِ!');
      renderAll();
    });

    activeGoalTimer = setInterval(() => {
      if (!floatingTimerState.active) {
        clearInterval(activeGoalTimer);
        activeGoalTimer = null;
        App.activeGoalTimer = null;
        return;
      }
      App.activeGoalSeconds = floatingTimerState.seconds;
      const el = document.querySelector(`[data-timer-for="${goalId}"]`);
      if (el) el.textContent = formatTimer(Math.max(0, App.activeGoalSeconds));
    }, 1000);
    App.activeGoalTimer = activeGoalTimer;
    if (App.renderPlanner) App.renderPlanner();
    showToast(`⏱️ بدأ مؤقت ${minutes} دقيقة — خطوة رائعة!`);
  };
  App.startGoalTimer = startGoalTimer;

  // =========================================================================
  // Top Bar: Next Step Now (⚡ الخطوة القادمة الآن) + Time Parser
  // =========================================================================
  const parseArabicTimeToMinutes = (timeStr) => {
    if (!timeStr || typeof timeStr !== 'string') return null;
    const cleaned = timeStr
      .trim()
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
    const m = cleaned.match(/(\d{1,2})\s*:\s*(\d{2})\s*(ص|م|am|pm)?/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const meridiem = (m[3] || '').toLowerCase();
    if (Number.isNaN(h) || Number.isNaN(min) || h > 23 || min > 59) return null;
    if (meridiem === 'م' || meridiem === 'pm') {
      if (h < 12) h += 12;
    } else if (meridiem === 'ص' || meridiem === 'am') {
      if (h === 12) h = 0;
    }
    return h * 60 + min;
  };
  App.parseArabicTimeToMinutes = parseArabicTimeToMinutes;

  App.currentNextStepRef = null;

  const renderNextStepNow = () => {
    const bar = $('#nextStepNowBar');
    if (!bar) return;
    const dr = App.state.dailyRoutine || { mode: 'normal', phases: [] };
    const isFasting = dr.mode === 'fasting';
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();

    const isFamilyVisit = Boolean(App.state.familyVisitMode);
    const candidates = [];
    (dr.phases || []).forEach((ph) => {
      const phTitle = isFasting && ph.fastingTitle ? ph.fastingTitle : ph.title;
      (ph.tasks || []).forEach((t, idx) => {
        if (t.done) return;
        if (isFamilyVisit && (t.familyVisitHide || t.id === 'dr-m6' || t.id === 'dr-m7')) return;
        const mins = parseArabicTimeToMinutes(t.time);
        candidates.push({
          phaseId: ph.id,
          phaseTitle: phTitle,
          task: t,
          mins,
          orderIdx: idx
        });
      });
    });

    const titleEl = $('#nextStepNowTitle');
    const metaEl = $('#nextStepNowMeta');
    const doneBtn = $('#nextStepDoneBtn');
    const timerBtn = $('#nextStepTimerBtn');

    if (!candidates.length) {
      App.currentNextStepRef = null;
      if (titleEl) titleEl.textContent = '🎉 أحسنتِ! أنجزتِ جميع خطوات روتينكِ اليومي بنجاح ✨';
      if (metaEl) metaEl.innerHTML = '<span class="badge badge-mint">يوم مكتمل 100%</span>';
      if (doneBtn) doneBtn.classList.add('hidden');
      if (timerBtn) timerBtn.classList.add('hidden');
      return;
    }

    // Pick closest due/upcoming timed task (within -90 min past to future), else earliest pending essential, else first pending
    const timed = candidates.filter((c) => c.mins !== null);
    let chosen = null;
    if (timed.length) {
      const upcomingOrRecent = timed
        .map((c) => ({ ...c, diff: c.mins - nowMin }))
        .filter((c) => c.diff >= -90)
        .sort((a, b) => a.diff - b.diff);
      if (upcomingOrRecent.length) {
        chosen = upcomingOrRecent[0];
      } else {
        // All timed tasks are earlier than 90m ago -> pick the earliest overdue essential or earliest overdue
        chosen =
          timed.find((c) => c.task.priority === 'essential') ||
          timed.sort((a, b) => a.mins - b.mins)[0];
      }
    } else {
      chosen = candidates.find((c) => c.task.priority === 'essential') || candidates[0];
    }

    App.currentNextStepRef = chosen;
    const t = chosen.task;
    const displayText = isFasting && t.fastingHint ? t.fastingHint : t.text;
    const isEssential = t.priority === 'essential';

    if (titleEl) titleEl.textContent = displayText;
    if (metaEl) {
      metaEl.innerHTML = `
        <span class="badge badge-sky">${escapeHtml(chosen.phaseTitle)}</span>
        ${t.time ? `<span class="badge badge-gold">🕒 ${escapeHtml(t.time)}</span>` : ''}
        <span class="badge ${isEssential ? 'badge-peach' : 'badge-mint'}">${isEssential ? '⭐ أساسي لا يُؤجّل' : '🌿 مرن حسب الطاقة'}</span>
      `;
    }
    if (doneBtn) doneBtn.classList.remove('hidden');
    if (timerBtn) timerBtn.classList.remove('hidden');
  };
  App.renderNextStepNow = renderNextStepNow;

  // =========================================================================
  // End-of-Day Reflection Review Modal (`state.endOfDayReviews`)
  // =========================================================================
  let selectedEodRating = 4;

  const renderEodReviewModal = () => {
    const strip = $('#eodTodaySummaryStrip');
    const histEl = $('#eodHistoryList');
    const dr = App.state.dailyRoutine || { phases: [] };
    let rDone = 0;
    let rTotal = 0;
    (dr.phases || []).forEach((ph) => {
      (ph.tasks || []).forEach((t) => {
        rTotal += 1;
        if (t.done) rDone += 1;
      });
    });
    const waterMl = (App.state.kitchen && App.state.kitchen.waterMl) || 0;
    const wDone = ((App.state.fitness && App.state.fitness.workouts) || []).filter((w) => w.done).length;

    if (strip) {
      strip.innerHTML = `
        <div class="flex-gap" style="justify-content:space-between; flex-wrap:wrap;">
          <span class="badge badge-mint">🌸 الروتين: ${rDone}/${rTotal}</span>
          <span class="badge badge-sky">💧 الماء: ${waterMl} مل</span>
          <span class="badge badge-gold">💪 التمارين: ${wDone}</span>
        </div>`;
    }

    $$('.eod-rate-btn').forEach((b) => {
      b.classList.toggle('active-state', Number(b.dataset.eodRating) === selectedEodRating);
    });

    const reviews = Array.isArray(App.state.endOfDayReviews) ? App.state.endOfDayReviews : [];
    const todayRec = reviews.find((r) => r.date === todayISO());
    if (todayRec) {
      if ($('#eodWinInput') && !$('#eodWinInput').value) $('#eodWinInput').value = todayRec.win || '';
      if ($('#eodTomorrowInput') && !$('#eodTomorrowInput').value) $('#eodTomorrowInput').value = todayRec.tomorrowFocus || '';
    }

    if (histEl) {
      histEl.innerHTML = reviews.length
        ? reviews
            .slice(0, 5)
            .map(
              (r) => `
            <div class="check-item">
              <div>
                <strong>📅 ${escapeHtml(r.date)} — ${'⭐'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 4)))}</strong>
                ${r.win ? `<div class="text-muted" style="font-size:0.8rem;">🏆 ${escapeHtml(r.win)}</div>` : ''}
                ${r.tomorrowFocus ? `<div class="text-muted" style="font-size:0.78rem;">🌅 أولوية الغد: ${escapeHtml(r.tomorrowFocus)}</div>` : ''}
              </div>
            </div>`
            )
            .join('')
        : '<p class="text-muted" style="font-size:0.82rem;">لم تسجلي تقييمات سابقة بعد — ابدئي بتقييم لطيف لليوم 🌙</p>';
    }
  };

  const RANDOM_STEPS = [
    'اشربي كوب ماء بارد + تمدد خفيف للكتفين (10 دقائق) 💧',
    'تدوين 3 أفكار روائح أو أسماء منتجات لمتجر الشموع 🕯️',
    'مراجعة 10 كلمات إنجليزية جديدة لاختبار STEP 📘',
    'ترتيب زاوية واحدة فقط من الغرفة أو التسريحة ✨',
    'تحديث ماء وأكل قطتي الصغيرة وتفقد مخزونها 🐱',
    'الاستماع لنصف درس من دورة دروب أثناء الجلوس باسترخاء 🎓',
    'تسجيل مصروف اليوم في التقويم المالي ومراجعة برطمان الادخار 💰',
    'العناية بالبشرة + قراءة فصل مانهوا مريح 🌸'
  ];

  let randomTimerInterval = null;
  let randomSeconds = 600;

  const rollRandomStep = () => {
    const pick = RANDOM_STEPS[Math.floor(Math.random() * RANDOM_STEPS.length)];
    if ($('#randomStepText')) $('#randomStepText').textContent = pick;
    if (randomTimerInterval) clearInterval(randomTimerInterval);
    randomSeconds = 600;
    if ($('#randomTimerDisplay')) $('#randomTimerDisplay').textContent = '10:00';
  };
  App.rollRandomStep = rollRandomStep;

  // =========================================================================
  // Google AI Mode Smart Integration (Copy + Open)
  // =========================================================================
  const triggerGoogleAI = async (promptText, label) => {
    try {
      await navigator.clipboard.writeText(promptText);
      showToast(`✅ تم نسخ "${label}" وفتح Google AI Mode!`);
    } catch {
      showToast(`✨ جاري فتح Google AI Mode — ${label}`);
    }
    const url = `https://www.google.com/search?udm=50&q=${encodeURIComponent(promptText)}`;
    window.open(url, '_blank', 'noopener');
  };
  App.triggerGoogleAI = triggerGoogleAI;

  // =========================================================================
  // Smart Card Folding with Live Summary Strips (`state.collapsedCards`)
  // =========================================================================
  const COLLAPSIBLE_CARD_IDS = [
    'dailyRoutineCard',
    'dualAptCleaningCard',
    'cleaningSuppliesCard',
    'artStudioCard',
    'skincareProtocolCard',
    'inbodyCard',
    'jafariFiqhCard',
    'sourdoughPantryCard',
    'smartTasksPlannerCard',
    'healthSpecialistStockCard',
    'kitchenSpecialistStockCard',
    'prepStorageGuideCard',
    'pregnancyPrepCard',
    'babyFoundBoxCard',
    'husbandCornerCard',
    'goBagCard',
    'householdBudgetCard',
    'personalWalletCard',
    'outfitEventsCard',
    'emergencyMedicalCard',
    'homeWarrantiesCard',
    'milestonesArchiveCard',
    'careerRoadmapCard'
  ];

  const ensureCollapsedCardsState = () => {
    if (!App.state.collapsedCards || typeof App.state.collapsedCards !== 'object' || Array.isArray(App.state.collapsedCards)) {
      App.state.collapsedCards = {};
    }
    return App.state.collapsedCards;
  };

  const buildCollapsedSummaryHtml = (cardId) => {
    const today = todayISO();

    if (cardId === 'dailyRoutineCard') {
      const dr = App.state.dailyRoutine || { mode: 'normal', phases: [] };
      const phases = Array.isArray(dr.phases) ? dr.phases : [];
      const isFamilyVisit = Boolean(App.state.familyVisitMode);
      let total = 0;
      let done = 0;
      let nextItem = null;
      phases.forEach((ph) => {
        (ph.tasks || []).forEach((t) => {
          if (isFamilyVisit && (t.familyVisitHide || t.id === 'dr-m6' || t.id === 'dr-m7')) return;
          total += 1;
          if (t.done) done += 1;
          else if (!nextItem) nextItem = { phaseId: ph.id, phaseTitle: dr.mode === 'fasting' && ph.fastingTitle ? ph.fastingTitle : ph.title, task: t };
        });
      });
      const modePill = dr.mode === 'fasting' ? '🌙 صيام' : '☀️ عادي';
      if (nextItem) {
        const txt = dr.mode === 'fasting' && nextItem.task.fastingHint ? nextItem.task.fastingHint : nextItem.task.text;
        return `
          <div class="fold-summary-main">
            <span class="badge badge-mint">${done} / ${total} منجز</span>
            <span class="badge badge-sky">${modePill}</span>
            <span class="fold-summary-text"><strong>القادمة:</strong> ${escapeHtml(txt)}</span>
          </div>
          <button type="button" class="btn btn-sm btn-mint fold-quick-btn" data-fold-quick="routine-done" data-phase-id="${escapeHtml(nextItem.phaseId)}" data-task-id="${escapeHtml(nextItem.task.id)}">✓ إتمام سريع</button>`;
      }
      return `
        <div class="fold-summary-main">
          <span class="badge badge-mint">${done} / ${total} منجز</span>
          <span class="badge badge-sky">${modePill}</span>
          <span class="fold-summary-text">🎉 أنجزتِ جميع مهام روتينكِ اليومي بنجاح!</span>
        </div>`;
    }

    if (cardId === 'dualAptCleaningCard') {
      const h = App.state.home || {};
      const isMoving = h.cleaningMode !== 'regular';
      const groups = isMoving
        ? [
            ...(Array.isArray(h.movingPhases) ? h.movingPhases.map((p) => ({ key: `phase:${p.id}`, tasks: p.tasks || [] })) : []),
            { key: 'packing', tasks: Array.isArray(h.movingPacking) ? h.movingPacking : [] }
          ]
        : [
            { key: 'reg:daily', tasks: (h.regularSchedule && h.regularSchedule.daily) || [] },
            { key: 'reg:weekly', tasks: (h.regularSchedule && h.regularSchedule.weekly) || [] },
            { key: 'reg:periodic', tasks: (h.regularSchedule && h.regularSchedule.periodic) || [] }
          ];
      let total = 0;
      let done = 0;
      let nextClean = null;
      groups.forEach((g) => {
        g.tasks.forEach((t) => {
          total += 1;
          if (t.done) done += 1;
          else if (!nextClean) nextClean = { groupKey: g.key, task: t };
        });
      });
      const modeLabel = isMoving ? '📦 وضع الانتقال' : '🏡 الوضع الدائم';
      if (nextClean) {
        return `
          <div class="fold-summary-main">
            <span class="badge badge-gold">${modeLabel}</span>
            <span class="badge badge-mint">${done} / ${total} منجز</span>
            <span class="fold-summary-text"><strong>التالية:</strong> ${escapeHtml(nextClean.task.text)}</span>
          </div>
          <button type="button" class="btn btn-sm btn-mint fold-quick-btn" data-fold-quick="cleaning-done" data-group-key="${escapeHtml(nextClean.groupKey)}" data-task-id="${escapeHtml(nextClean.task.id)}">✓ إتمام سريع</button>`;
      }
      return `
        <div class="fold-summary-main">
          <span class="badge badge-gold">${modeLabel}</span>
          <span class="badge badge-mint">${done} / ${total} منجز</span>
          <span class="fold-summary-text">✨ جميع مهام التنظيف في هذا الوضع منجزة!</span>
        </div>`;
    }

    if (cardId === 'cleaningSuppliesCard') {
      const supplies = (App.state.home && Array.isArray(App.state.home.cleaningSupplies) ? App.state.home.cleaningSupplies : []);
      const avail = supplies.filter((x) => x.status === 'available').length;
      const low = supplies.filter((x) => x.status === 'low').length;
      const out = supplies.filter((x) => x.status === 'out').length;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-mint">🟢 متوفر: ${avail}</span>
          ${low > 0 ? `<span class="badge badge-gold">🟡 قارب: ${low}</span>` : ''}
          ${out > 0 ? `<span class="badge badge-rose">🔴 نفد: ${out}</span>` : ''}
          <span class="fold-summary-text">🧴 إجمالي أدوات ومنظفات الشقة: <strong>${supplies.length}</strong> أصناف</span>
        </div>`;
    }

    if (cardId === 'artStudioCard') {
      const art = App.state.artStudio || { warmupsDone: 0, projects: [] };
      const projects = Array.isArray(art.projects) ? art.projects : [];
      const activeProj = projects.find((p) => p.status !== 'done') || projects[0];
      return `
        <div class="fold-summary-main">
          <span class="badge badge-plum">✏️ إحماءات: ${Number(art.warmupsDone) || 0}</span>
          <span class="badge badge-mint">🖼️ مشاريعي: ${projects.length}</span>
          <span class="fold-summary-text">${activeProj ? `<strong>المشروع الحالي:</strong> ${escapeHtml(activeProj.title || activeProj.name || 'مشروع فني')}` : 'استعيدي شغفكِ بخطوة إحماء 5 دقائق بدون ضغط 🎨'}</span>
        </div>
        <button type="button" class="btn btn-sm btn-gold fold-quick-btn" data-fold-quick="art-warmup">✏️ +1 إحماء 5 دقائق</button>`;
    }

    if (cardId === 'skincareProtocolCard') {
      const sp = (App.state.health && App.state.health.skincareProtocol) || { plans: [], products: [] };
      const products = Array.isArray(sp.products) ? sp.products : [];
      const targets = { morning: 7, evening: 7, both: 7, twice_weekly: 2, thrice_weekly: 3, weekly: 1 };
      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      const weekSet = new Set();
      for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        weekSet.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
      }
      let doneWeek = 0;
      let targetWeek = 0;
      let todayApplied = 0;
      products.forEach((p) => {
        const tgt = targets[p.timing] || 7;
        const dates = Array.isArray(p.appliedDates) ? p.appliedDates : [];
        doneWeek += Math.min(dates.filter((d) => weekSet.has(d)).length, tgt);
        targetWeek += tgt;
        if (dates.includes(today)) todayApplied += 1;
      });
      const pct = targetWeek > 0 ? Math.min(100, Math.round((doneWeek / targetWeek) * 100)) : 0;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-mint">✨ التزام الأسبوع: ${pct}%</span>
          <span class="badge badge-sky">🧴 ${products.length} منتج</span>
          <span class="fold-summary-text">تطبيقات اليوم: <strong>${todayApplied}</strong> • خطط العناية النشطة: <strong>${(sp.plans || []).length}</strong></span>
        </div>`;
    }

    if (cardId === 'inbodyCard') {
      const list = (App.state.fitness && Array.isArray(App.state.fitness.inbody) ? App.state.fitness.inbody : [])
        .slice()
        .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      const latest = list[list.length - 1];
      if (!latest) {
        return `
          <div class="fold-summary-main">
            <span class="badge badge-sky">📈 لا توجد قياسات بعد</span>
            <span class="fold-summary-text">افتحي البطاقة لتسجيل أول قياس InBody</span>
          </div>`;
      }
      return `
        <div class="fold-summary-main">
          <span class="badge badge-gold">⚖️ آخر وزن: ${latest.weight ?? '—'} كجم</span>
          ${latest.pbf != null ? `<span class="badge badge-peach">دهون: ${latest.pbf}%</span>` : ''}
          ${latest.smm != null ? `<span class="badge badge-mint">عضلات: ${latest.smm} كجم</span>` : ''}
          <span class="fold-summary-text">${latest.specialistNote ? `🩺 <strong>تعليق الأخصائية:</strong> ${escapeHtml(latest.specialistNote)}` : `📅 تاريخ القياس: ${escapeHtml(latest.date || '—')}`}</span>
        </div>`;
    }

    if (cardId === 'jafariFiqhCard') {
      const sp = App.state.spiritual || {};
      const active = sp.fiqhFilterEnabled !== false;
      return `
        <div class="fold-summary-main">
          <span class="badge ${active ? 'badge-mint' : 'badge-peach'}">${active ? '✅ مفعّل تلقائياً في الأكل و Gemini' : '⏸️ الفلتر متوقف مؤقتاً'}</span>
          <span class="fold-summary-text">⚖️ ضوابط المحرمات والمكروهات وفق الفقه الجعفري محفوظة كمرجع دائم</span>
        </div>`;
    }

    if (cardId === 'sourdoughPantryCard') {
      const sd = (App.state.kitchen && App.state.kitchen.sourdough) || {};
      const pantryCats = (App.state.kitchen && App.state.kitchen.pantry && App.state.kitchen.pantry.categories) || [];
      const pantryCount = pantryCats.reduce((sum, c) => sum + ((c.items && c.items.length) || 0), 0);
      const locLabel = sd.location === 'counter' ? '🌡️ على الرخامة' : '❄️ في الثلاجة';
      let statusBadge = '<span class="badge badge-gold">بانتظار أول تغذية</span>';
      if (sd.lastFedAt) {
        const lastDate = new Date(sd.lastFedAt);
        const hrsInterval = sd.location === 'fridge' ? 7 * 24 : Number(sd.counterIntervalHours || 12);
        const diffMs = lastDate.getTime() + hrsInterval * 3600 * 1000 - Date.now();
        if (diffMs <= 0) {
          statusBadge = '<span class="badge badge-rose">🌾 حان وقت التغذية الآن!</span>';
        } else {
          const totalHrs = Math.ceil(diffMs / (3600 * 1000));
          const days = Math.floor(totalHrs / 24);
          const hrs = totalHrs % 24;
          const remain = days > 0 ? `${days} يوم${hrs > 0 ? ` و ${hrs} س` : ''}` : `${totalHrs} ساعة`;
          statusBadge = `<span class="badge ${totalHrs <= 3 ? 'badge-gold' : 'badge-mint'}">${totalHrs <= 3 ? '⏰ قريباً' : '✓ نشطة'} (${remain})</span>`;
        }
      }
      const discard = Number(sd.discardGrams) || 0;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-sky">${locLabel}</span>
          ${statusBadge}
          <span class="badge badge-peach">🫙 الفائض: ${discard} غرام</span>
          <span class="fold-summary-text">🧂 مخزون المطبخ: <strong>${pantryCount}</strong> صنف</span>
        </div>
        <button type="button" class="btn btn-sm btn-mint fold-quick-btn" data-fold-quick="sourdough-feed">🌾 تمت التغذية</button>`;
    }

    if (cardId === 'smartTasksPlannerCard') {
      const tasks = Array.isArray(App.state.smartTasks) ? App.state.smartTasks : [];
      const dueTasks = tasks.filter((t) => !t.done && (!t.nextDue || t.nextDue <= today));
      const nextTask = dueTasks[0];
      if (nextTask) {
        return `
          <div class="fold-summary-main">
            <span class="badge badge-peach">📅 مستحقة اليوم: ${dueTasks.length}</span>
            <span class="badge badge-sky">📋 الكل: ${tasks.length}</span>
            <span class="fold-summary-text"><strong>التالية:</strong> ${escapeHtml(nextTask.title || '')}</span>
          </div>
          <button type="button" class="btn btn-sm btn-mint fold-quick-btn" data-fold-quick="smarttask-done" data-task-id="${escapeHtml(nextTask.id)}">✓ إتمام سريع</button>`;
      }
      return `
        <div class="fold-summary-main">
          <span class="badge badge-mint">📅 مستحقة اليوم: 0</span>
          <span class="badge badge-sky">📋 الكل: ${tasks.length}</span>
          <span class="fold-summary-text">✨ لا توجد مهام ذكية متأخرة لليوم!</span>
        </div>`;
    }

    if (cardId === 'healthSpecialistStockCard' || cardId === 'kitchenSpecialistStockCard') {
      const items = (App.state.health && Array.isArray(App.state.health.specialistStock) ? App.state.health.specialistStock : []);
      const lowCount = items.filter((i) => i.status === 'low' || i.status === 'out' || i.status === 'half').length;
      const abundantCount = items.filter((i) => i.status === 'abundant' || i.status === 'available').length;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-mint">🟢 متوفر: ${abundantCount}</span>
          <span class="badge ${lowCount > 0 ? 'badge-peach' : 'badge-sky'}">🟡 متابعة/قارب: ${lowCount}</span>
          <span class="fold-summary-text">🌿 إجمالي منتجات الأخصائية: <strong>${items.length}</strong> منتجات جاهزة للإدراج في الروتين</span>
        </div>`;
    }

    if (cardId === 'prepStorageGuideCard') {
      const guide = (App.state.kitchen && App.state.kitchen.prepStorageGuide) || {};
      const frz = Array.isArray(guide.freezerStock) ? guide.freezerStock : [];
      return `
        <div class="fold-summary-main">
          <span class="badge badge-sky">❄️ بالفريزر: ${frz.length} أصناف</span>
          <span class="badge badge-peach">⚡ منقذات 5 دقائق جاهزة</span>
          <span class="fold-summary-text">${frz[0] ? `<strong>أحدث صنف مفرز:</strong> ${escapeHtml(frz[0].name)} (${escapeHtml(frz[0].qty || '')})` : 'افتحي الدليل لتسجيل أصناف الفريزر وحفظ الخضار والبروتين'}</span>
        </div>`;
    }

    if (cardId === 'pregnancyPrepCard') {
      const pp = App.state.pregnancyPrep || { checklist: [] };
      const list = Array.isArray(pp.checklist) ? pp.checklist : [];
      const done = list.filter((x) => x.done).length;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-mint">${done} / ${list.length} خطوات</span>
          <span class="fold-summary-text">🤰 خطة الاستعداد للحمل وحمض الفوليك وأشعة الصبغة</span>
        </div>`;
    }

    if (cardId === 'babyFoundBoxCard') {
      const box = (App.state.health && App.state.health.babyFoundBox) || defaultState().health.babyFoundBox;
      const items = Array.isArray(box.items) ? box.items : [];
      const packed = items.filter((it) => it && it.purchased).length;
      const pct = items.length ? Math.round((packed / items.length) * 100) : 0;
      const saved = Math.max(0, Number(box.savedAmount) || 0);
      const goal = Math.max(0, Number(box.savingsGoal) || 3000);
      return `
        <div class="fold-summary-main">
          <span class="badge badge-peach">🍼 الجاهزية: ${pct}% (${packed}/${items.length})</span>
          <span class="badge badge-gold">💰 الحصالة: ${saved.toLocaleString('ar-SA')} / ${goal.toLocaleString('ar-SA')} ر.س</span>
          <span class="fold-summary-text">صندوق البيبي وتجهيزات المولود (Baby Found Box)</span>
        </div>`;
    }

    if (cardId === 'husbandCornerCard') {
      const hc = App.state.husbandCorner || { weeklyTouches: [], occasions: [] };
      const touches = Array.isArray(hc.weeklyTouches) ? hc.weeklyTouches : [];
      const done = touches.filter((t) => t.done).length;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-peach">🤍 لمسات الأسبوع: ${done} / ${touches.length}</span>
          <span class="badge badge-gold">🎉 مناسبات: ${(hc.occasions || []).length}</span>
          <span class="fold-summary-text">تفضيلات زوجي ولمسات الاهتمام الأسبوعية</span>
        </div>`;
    }

    if (cardId === 'goBagCard') {
      const bag = (App.state.home && Array.isArray(App.state.home.goBag)) ? App.state.home.goBag : [];
      const done = bag.filter((x) => x.done).length;
      return `
        <div class="fold-summary-main">
          <span class="badge ${done === bag.length && bag.length > 0 ? 'badge-mint' : 'badge-gold'}">👜 جاهز: ${done} / ${bag.length}</span>
          <span class="fold-summary-text">حقيبة الطوارئ / شنطة الخروج (مضاد الهيستامين، شاحن الآيباد، مرطب اليدين، مغلفات الرشاقة)</span>
        </div>`;
    }

    if (cardId === 'householdBudgetCard') {
      const hb = (App.state.finance && App.state.finance.householdBudget) || defaultState().finance.householdBudget;
      const baseSalary = Math.max(0, Number(hb.husbandBaseSalary) || 0);
      const sideIncome = Math.max(0, Number(hb.husbandSideIncome) || 0);
      const totalIncome = baseSalary + sideIncome;
      const groups = Array.isArray(hb.fixedGroups) ? hb.fixedGroups : [];
      let fixedTotal = 0;
      let fixedItemsCount = 0;
      let fixedPaidCount = 0;
      groups.forEach((g) => {
        (Array.isArray(g && g.items) ? g.items : []).forEach((it) => {
          fixedItemsCount += 1;
          fixedTotal += Math.max(0, Number(it && it.amount) || 0);
          if (it && it.paid) fixedPaidCount += 1;
        });
      });
      const funds = Array.isArray(hb.sinkingFunds) ? hb.sinkingFunds : [];
      const sinkingMonthly = funds.reduce(
        (s, sf) => s + Math.round(Math.max(0, Number(sf && sf.targetAmount) || 0) / Math.max(1, Number(sf && sf.cycleMonths) || 1)),
        0
      );
      const careList = (App.state.health && Array.isArray(App.state.health.periodicCareList)) ? App.state.health.periodicCareList : [];
      const careMonthly = Math.round(
        careList.reduce((s, c) => s + Math.max(0, Number(c && c.price) || 0) * (Number(c && c.monthlyFactor) || 1), 0)
      );
      const envs = Array.isArray(hb.envelopes) ? hb.envelopes : [];
      const envLimit = envs.reduce((s, e) => s + Math.max(0, Number(e && e.limit) || 0), 0);
      const envSpent = envs.reduce((s, e) => s + Math.max(0, Number(e && e.spent) || 0), 0);
      const wifeAllowance = Math.max(0, Number(hb.wifeAllowance) || 0);
      const surplus = Math.round(totalIncome - fixedTotal - (sinkingMonthly + careMonthly) - envLimit - wifeAllowance);
      const catFund = funds.find((sf) => sf && (sf.id === 'sf-cat4m' || String(sf.name || '').includes('القطة'))) || funds[0];
      const catTxt = catFund ? `🐱 القطة: ${Number(catFund.savedAmount || 0).toLocaleString('ar-SA')}/${Number(catFund.targetAmount || 0).toLocaleString('ar-SA')} ر.س` : '';
      const surplusHtml =
        baseSalary === 0
          ? '<span class="badge badge-sky">✨ أدخلي راتب زوجكِ الأساسي لحساب المتبقي</span>'
          : `<span class="badge ${surplus >= 0 ? 'badge-mint' : 'badge-rose'}">${surplus >= 0 ? '✨ المتبقي' : '⚠️ العجز'}: ${surplus.toLocaleString('ar-SA')} ر.س</span>`;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-gold">💼 دخل زوجي: ${totalIncome.toLocaleString('ar-SA')} ر.س${sideIncome > 0 ? ` (+${sideIncome.toLocaleString('ar-SA')} توصيل)` : ''}</span>
          <span class="badge badge-sky">🗂️ التزامات: ${fixedPaidCount}/${fixedItemsCount}</span>
          ${catTxt ? `<span class="badge badge-plum">${catTxt}</span>` : ''}
          ${surplusHtml}
          <span class="fold-summary-text">صرف الأظرف: ${envSpent.toLocaleString('ar-SA')} / ${envLimit.toLocaleString('ar-SA')} ر.س</span>
        </div>`;
    }

    if (cardId === 'personalWalletCard') {
      const pw = (App.state.finance && App.state.finance.personalWallet) || {};
      const allow = Math.max(0, Number(pw.allowanceBalance) || 0);
      const pers = Math.max(0, Number(pw.personalIncomeBalance) || 0);
      const cash = Math.max(0, Number(pw.cashVaultBalance) || 0);
      const ward = Math.max(0, Number(pw.wardrobeFund && pw.wardrobeFund.balance) || 0);
      return `
        <div class="fold-summary-main">
          <span class="badge badge-peach">🌸 مصروفي: ${allow.toLocaleString('ar-SA')} ر.س</span>
          <span class="badge badge-plum">💎 دخلي الخاص: ${pers.toLocaleString('ar-SA')} ر.س</span>
          <span class="badge badge-mint">💵 الكاش الورقي: ${cash.toLocaleString('ar-SA')} ر.س</span>
          <span class="badge badge-gold">👗 صندوق الملابس: ${ward.toLocaleString('ar-SA')} ر.س</span>
        </div>`;
    }

    if (cardId === 'outfitEventsCard') {
      const evs = (App.state.wardrobe && Array.isArray(App.state.wardrobe.outfitEvents)) ? App.state.wardrobe.outfitEvents : [];
      const upcoming = evs.filter((e) => e && e.date).sort((a, b) => a.date.localeCompare(b.date));
      const next = upcoming[0] || evs[0];
      if (!next) {
        return `<div class="fold-summary-main"><span class="badge badge-plum">👗✨ 0 مناسبات قادمة</span><span class="fold-summary-text">أضيفي مناسبتكِ القادمة لتنسيق الأوتفيت وحساب القطع الناقصة</span></div>`;
      }
      const missingPieces = (next.pieces || []).filter((p) => p && p.status === 'buy');
      const missingCost = missingPieces.reduce((s, p) => s + Math.max(0, Number(p.price) || 0), 0);
      return `
        <div class="fold-summary-main">
          <span class="badge badge-plum">${evs.length} مناسبات</span>
          <span class="fold-summary-text"><strong>القادمة:</strong> ${escapeHtml(next.title)} (${escapeHtml(next.date || 'قريباً')})</span>
          <span class="badge ${missingPieces.length ? 'badge-gold' : 'badge-mint'}">${missingPieces.length ? `${missingPieces.length} قطع ناقصة (${missingCost.toLocaleString('ar-SA')} ر.س)` : '✅ الأوتفيت مكتمل'}</span>
        </div>`;
    }

    if (cardId === 'emergencyMedicalCard') {
      const em = (App.state.health && App.state.health.emergencyMedical) || {};
      return `
        <div class="fold-summary-main">
          <span class="badge badge-rose">🩸 الفصيلة: ${escapeHtml(em.bloodType || 'غير محددة')}</span>
          <span class="fold-summary-text">${escapeHtml(em.urticariaMeds || 'أدوية الأرتيكاريا والإكزيما المعتمدة')}</span>
          ${em.emergencyContactPhone ? `<span class="badge badge-sky">📞 ${escapeHtml(em.emergencyContactPhone)}</span>` : ''}
        </div>`;
    }

    if (cardId === 'homeWarrantiesCard') {
      const wd = (App.state.home && App.state.home.warrantiesData) || {};
      const wCount = Array.isArray(wd.warranties) ? wd.warranties.length : 0;
      const tCount = Array.isArray(wd.technicians) ? wd.technicians.length : 0;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-sky">🛡️ ${wCount} ضمانات</span>
          <span class="badge badge-mint">🔧 ${tCount} فنيون موثوقون</span>
          ${wd.acLastCleaned ? `<span class="fold-summary-text">❄️ آخر تنظيف مكيفات: ${escapeHtml(wd.acLastCleaned)}</span>` : '<span class="fold-summary-text">مرجع صامت للضمانات وصيانة البيت</span>'}
        </div>`;
    }

    if (cardId === 'milestonesArchiveCard') {
      const ms = Array.isArray(App.state.milestonesArchive) ? App.state.milestonesArchive : [];
      const latest = ms[0];
      return `
        <div class="fold-summary-main">
          <span class="badge badge-gold">🏆 ${ms.length} محطة وإنجاز</span>
          ${latest ? `<span class="fold-summary-text"><strong>آخر محطة:</strong> ${escapeHtml(latest.title)}</span>` : '<span class="fold-summary-text">أرشيف دافئ لمحطاتكِ الجميلة وإنجازات العام ✨</span>'}
        </div>`;
    }

    if (cardId === 'careerRoadmapCard') {
      const courses = (App.state.study && Array.isArray(App.state.study.coursesList)) ? App.state.study.coursesList : [];
      const completed = courses.filter((c) => c && (c.strategyStage === 'completed' || Number(c.progress) >= 100)).length;
      return `
        <div class="fold-summary-main">
          <span class="badge badge-gold">🗺️ 3 مراحل متدرجة</span>
          <span class="fold-summary-text">المتجر (Reels & Excel) ← البيانات (Power BI & Python) ← الشهادات (PMP، القدرات، STEP)</span>
          <span class="badge badge-mint">${completed} / ${courses.length} دورة مكتملة</span>
        </div>`;
    }

    return '';
  };

  const renderCollapsedCards = () => {
    const map = ensureCollapsedCardsState();
    COLLAPSIBLE_CARD_IDS.forEach((cardId) => {
      const card = document.getElementById(cardId);
      if (!card) return;
      const head = card.querySelector(':scope > .card-head');
      if (!head) return;

      // Ensure fold toggle button exists in .card-head
      let btn = head.querySelector(`.card-fold-btn[data-fold-card="${cardId}"]`);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm card-fold-btn';
        btn.dataset.foldCard = cardId;
        const actionsWrap = head.querySelector(':scope > .flex-gap');
        if (actionsWrap) {
          actionsWrap.appendChild(btn);
        } else {
          head.appendChild(btn);
        }
      }

      // Ensure live summary strip exists directly after .card-head
      let summaryBar = card.querySelector(':scope > .card-collapsed-summary');
      if (!summaryBar) {
        summaryBar = document.createElement('div');
        summaryBar.className = 'card-collapsed-summary';
        summaryBar.dataset.foldSummaryFor = cardId;
        head.insertAdjacentElement('afterend', summaryBar);
      }

      const isCollapsed = Boolean(map[cardId]);
      card.classList.toggle('is-collapsed', isCollapsed);
      btn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
      btn.textContent = isCollapsed ? '▾' : '▴';
      btn.title = isCollapsed ? 'عرض التفاصيل' : 'طيّ البطاقة';
      btn.setAttribute('aria-label', isCollapsed ? 'عرض التفاصيل' : 'طيّ البطاقة');

      if (isCollapsed) {
        summaryBar.innerHTML = buildCollapsedSummaryHtml(cardId);
      }
    });
  };
  App.renderCollapsedCards = renderCollapsedCards;

  let _foldRefreshQueued = false;
  App.scheduleCollapsedSummaryRefresh = () => {
    if (_foldRefreshQueued) return;
    _foldRefreshQueued = true;
    const run = () => {
      _foldRefreshQueued = false;
      try {
        renderCollapsedCards();
      } catch (err) {
        console.warn('Collapsed summary refresh error:', err);
      }
    };
    if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(run);
    else setTimeout(run, 0);
  };

  // =========================================================================
  // Module Registration & Lifecycle
  // =========================================================================
  App.registerRenderer = (fn) => {
    if (typeof fn === 'function') App.renderers.push(fn);
  };
  App.registerBinder = (fn) => {
    if (typeof fn === 'function') App.binders.push(fn);
  };

  const renderAll = () => {
    applyTheme();
    applyModes();
    App.renderers.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.warn('Renderer error:', err);
      }
    });
    applyAtmosphere();
    applyOverviewWidgets();
    renderBackupReminder();
    renderNextStepNow();
    renderCollapsedCards();
  };
  App.renderAll = renderAll;

  // =========================================================================
  // Core Event Bindings
  // =========================================================================
  const bindCoreEvents = () => {
    // Smart Card Folding & Quick Actions from Live Collapsed Summaries
    document.addEventListener('click', (e) => {
      const foldBtn = e.target.closest('[data-fold-card]');
      if (foldBtn) {
        const cardId = foldBtn.dataset.foldCard;
        const map = ensureCollapsedCardsState();
        map[cardId] = !map[cardId];
        saveState();
        renderCollapsedCards();
        return;
      }

      const quickBtn = e.target.closest('[data-fold-quick]');
      if (!quickBtn) return;
      const action = quickBtn.dataset.foldQuick;

      if (action === 'routine-done') {
        const phaseId = quickBtn.dataset.phaseId;
        const taskId = quickBtn.dataset.taskId;
        const ph = (App.state.dailyRoutine && App.state.dailyRoutine.phases || []).find((p) => p.id === phaseId);
        const task = ph && (ph.tasks || []).find((t) => String(t.id) === String(taskId));
        if (task) {
          task.done = true;
          burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderDailyRoutine) App.renderDailyRoutine();
          if (App.renderOverview) App.renderOverview();
          if (App.renderNextStepBar) App.renderNextStepBar();
          showToast(`✓ تم إتمام "${task.text}" سريعاً ✨`);
        }
      } else if (action === 'cleaning-done') {
        const groupKey = quickBtn.dataset.groupKey || '';
        const taskId = quickBtn.dataset.taskId;
        const h = App.state.home || {};
        let arr = null;
        if (groupKey === 'packing') arr = h.movingPacking;
        else if (groupKey.startsWith('phase:')) {
          const ph = (h.movingPhases || []).find((p) => p.id === groupKey.slice(6));
          arr = ph ? ph.tasks : null;
        } else if (groupKey.startsWith('reg:')) {
          arr = h.regularSchedule ? h.regularSchedule[groupKey.slice(4)] : null;
        }
        const task = Array.isArray(arr) ? arr.find((t) => String(t.id) === String(taskId)) : null;
        if (task) {
          task.done = true;
          burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderHome) App.renderHome();
          if (App.renderOverview) App.renderOverview();
          showToast(`✨ تم إتمام مهمة التنظيف "${task.text}"!`);
        }
      } else if (action === 'art-warmup') {
        if (!App.state.artStudio) App.state.artStudio = defaultState().artStudio;
        App.state.artStudio.warmupsDone = (Number(App.state.artStudio.warmupsDone) || 0) + 1;
        App.state.weeklyPoints = Math.min(100, (Number(App.state.weeklyPoints) || 0) + 5);
        burstSparkles(e.clientX, e.clientY);
        saveState();
        if (App.renderArtStudio) App.renderArtStudio();
        if (App.renderOverview) App.renderOverview();
        showToast('🎨 رائع! تم تسجيل إحماء إبداعي جديد (+5%) ✨');
      } else if (action === 'sourdough-feed') {
        if (App.state.kitchen && App.state.kitchen.sourdough) {
          App.state.kitchen.sourdough.lastFedAt = new Date().toISOString();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderKitchen) App.renderKitchen();
          showToast('🌾 تم تسجيل تغذية خميرة الساوردو الآن!');
        }
      } else if (action === 'smarttask-done') {
        const taskId = quickBtn.dataset.taskId;
        const task = (App.state.smartTasks || []).find((t) => String(t.id) === String(taskId));
        if (task) {
          task.done = true;
          task.lastDone = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderPlanner) App.renderPlanner();
          if (App.renderOverview) App.renderOverview();
          showToast(`✓ تم إتمام "${task.title}" سريعاً ✨`);
        }
      }
    });

    // Next Step Now Bar Actions
    if ($('#nextStepDoneBtn')) {
      $('#nextStepDoneBtn').addEventListener('click', (e) => {
        const ref = App.currentNextStepRef;
        if (!ref) return;
        const ph = ((App.state.dailyRoutine && App.state.dailyRoutine.phases) || []).find(
          (p) => p.id === ref.phaseId
        );
        const task = ph && (ph.tasks || []).find((t) => String(t.id) === String(ref.task.id));
        if (task) {
          task.done = true;
          App.state.weeklyPoints = Math.min(100, (Number(App.state.weeklyPoints) || 0) + 3);
          if (App.recordHabitCompletion) App.recordHabitCompletion(task.id, task.text, true);
          if (task.isIronRule && App.state.dailyRoutine && App.state.dailyRoutine.ironDay && App.triggerIronTakenCountdown) {
            App.triggerIronTakenCountdown();
          }
          burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderDailyRoutine) App.renderDailyRoutine();
          if (App.renderOverview) App.renderOverview();
          if (App.renderNextStepBar) App.renderNextStepBar();
          showToast(`⚡✓ أحسنتِ! تم إنجاز "${task.text}" الآن!`);
        }
      });
    }
    if ($('#nextStepTimerBtn')) {
      $('#nextStepTimerBtn').addEventListener('click', () => {
        const ref = App.currentNextStepRef;
        if (!ref) return;
        const taskRef = ref;
        startFloatingTimer(taskRef.task.text, 5 * 60, () => {
          showToast(`✨ انتهى مؤقت الـ 5 دقائق لـ "${taskRef.task.text}"!`);
        });
        showToast('⏱️ بدأ مؤقت التركيز 5 دقائق للخطوة القادمة!');
      });
    }

    // Floating & Fullscreen Live Timer Controls
    if ($('#floatingTimerExpandBtn')) {
      $('#floatingTimerExpandBtn').addEventListener('click', () => {
        const ov = $('#fullscreenTimerOverlay');
        if (ov) {
          ov.classList.remove('hidden');
          if (ov.requestFullscreen) {
            ov.requestFullscreen().catch(() => {});
          }
        }
      });
    }
    if ($('#fullscreenTimerCloseBtn')) {
      $('#fullscreenTimerCloseBtn').addEventListener('click', () => {
        if ($('#fullscreenTimerOverlay')) $('#fullscreenTimerOverlay').classList.add('hidden');
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      });
    }
    if ($('#fullscreenTimerAddMinBtn')) {
      $('#fullscreenTimerAddMinBtn').addEventListener('click', () => {
        if (!floatingTimerState.active) return;
        floatingTimerState.seconds += 60;
        floatingTimerState.totalSeconds += 60;
        updateFloatingTimerUI();
        showToast('⏱️ تمت إضافة دقيقة إضافية (+1 د)');
      });
    }
    const toggleFloatingPause = () => {
      if (!floatingTimerState.active) return;
      floatingTimerState.paused = !floatingTimerState.paused;
      updateFloatingTimerUI();
    };
    if ($('#floatingTimerPauseBtn')) $('#floatingTimerPauseBtn').addEventListener('click', toggleFloatingPause);
    if ($('#fullscreenTimerPauseBtn')) $('#fullscreenTimerPauseBtn').addEventListener('click', toggleFloatingPause);
    if ($('#floatingTimerStopBtn')) $('#floatingTimerStopBtn').addEventListener('click', stopFloatingTimer);
    if ($('#fullscreenTimerDoneBtn')) {
      $('#fullscreenTimerDoneBtn').addEventListener('click', () => {
        const cb = floatingTimerState.onComplete;
        const lbl = floatingTimerState.label;
        stopFloatingTimer();
        burstSparkles();
        if (typeof cb === 'function') cb();
        else showToast(`🎉 رائعة! تم إنجاز "${lbl}"!`);
      });
    }

    // End-of-Day Reflection Modal
    if ($('#openEodReviewBtn')) {
      $('#openEodReviewBtn').addEventListener('click', () => {
        renderEodReviewModal();
        openModal('eodReviewModal');
      });
    }
    if ($('#eodRatingBtns')) {
      $('#eodRatingBtns').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-eod-rating]');
        if (!btn) return;
        selectedEodRating = Number(btn.dataset.eodRating) || 4;
        $$('.eod-rate-btn').forEach((b) => {
          b.classList.toggle('active-state', Number(b.dataset.eodRating) === selectedEodRating);
        });
      });
    }
    if ($('#saveEodReviewBtn')) {
      $('#saveEodReviewBtn').addEventListener('click', () => {
        const win = ($('#eodWinInput') && $('#eodWinInput').value.trim()) || '';
        const tomorrowFocus = ($('#eodTomorrowInput') && $('#eodTomorrowInput').value.trim()) || '';
        if (!Array.isArray(App.state.endOfDayReviews)) App.state.endOfDayReviews = [];
        const today = todayISO();
        const existingIdx = App.state.endOfDayReviews.findIndex((r) => r.date === today);
        const rec = { date: today, rating: selectedEodRating, win, tomorrowFocus };
        if (existingIdx >= 0) App.state.endOfDayReviews[existingIdx] = rec;
        else App.state.endOfDayReviews.unshift(rec);
        if (win) {
          App.state.wins = App.state.wins || [];
          App.state.wins.unshift({ id: Date.now(), text: `🌙 ${win}`, date: today });
        }
        saveState();
        renderAll();
        renderEodReviewModal();
        burstSparkles();
        showToast('🌙✨ تم حفظ تقييم يومكِ بكل لطف — ليلة هادئة ومريحة!');
      });
    }

    // Dual Theme Switcher (Pastel / Dark Pastel)
    if ($('#themeToggleBtn')) {
      $('#themeToggleBtn').addEventListener('click', () => {
        const isDark = App.state.theme === 'dark-pastel' || App.state.theme === 'victorian';
        App.state.theme = isDark ? 'pastel' : 'dark-pastel';
        saveState();
        applyTheme();
        showToast(App.state.theme === 'dark-pastel' ? '🌙 تم تفعيل مظهر دارك باستيل' : '☀️ تم تفعيل المظهر النهاري الباستيل');
      });
    }

    // Atmosphere Switcher (auto -> frost -> spring -> warm)
    if ($('#atmosphereToggleBtn')) {
      $('#atmosphereToggleBtn').addEventListener('click', () => {
        const order = ['auto', 'frost', 'spring', 'warm'];
        const cur = App.state.atmosphere || 'auto';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        App.state.atmosphere = next;
        saveState();
        applyAtmosphere();
        if (next === 'auto') fetchAhsaWeather(false);
        const meta = ATMOSPHERE_META[next];
        showToast(`${meta.icon} تم تبديل الأجواء إلى: ${meta.label}`);
      });
    }

    // Quick Search (Button + Ctrl+K / Cmd+K)
    if ($('#openQuickSearchBtn')) {
      $('#openQuickSearchBtn').addEventListener('click', openQuickSearch);
    }
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openQuickSearch();
      } else if (e.key === 'Escape') {
        $$('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
        if ($('#mobileMoreSheet')) $('#mobileMoreSheet').classList.remove('open');
      }
    });
    if ($('#quickSearchFilterBar')) {
      $('#quickSearchFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-qs-filter]');
        if (!btn) return;
        currentQuickSearchFilter = btn.dataset.qsFilter || 'all';
        $$('#quickSearchFilterBar [data-qs-filter]').forEach((b) =>
          b.classList.toggle('active-state', b.dataset.qsFilter === currentQuickSearchFilter)
        );
        renderQuickSearchResults($('#quickSearchInput') ? $('#quickSearchInput').value : '');
      });
    }
    if ($('#quickSearchInput')) {
      $('#quickSearchInput').addEventListener('input', (e) => {
        renderQuickSearchResults(e.target.value);
      });
    }
    if ($('#quickSearchResults')) {
      $('#quickSearchResults').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-qs-tab]');
        if (!btn) return;
        closeModal('quickSearchModal');
        switchTab(btn.dataset.qsTab);
      });
    }

    // Overview Customize Modal
    if ($('#openOverviewCustomizeBtn')) {
      $('#openOverviewCustomizeBtn').addEventListener('click', () => {
        renderOverviewCustomizeModal();
        openModal('overviewCustomizeModal');
      });
    }
    if ($('#overviewCustomizeList')) {
      $('#overviewCustomizeList').addEventListener('click', (e) => {
        const row = e.target.closest('[data-toggle-ov-widget]');
        if (!row) return;
        const key = row.dataset.toggleOvWidget;
        if (!App.state.overviewWidgets) App.state.overviewWidgets = { ...defaultState().overviewWidgets };
        App.state.overviewWidgets[key] = App.state.overviewWidgets[key] === false;
        saveState();
        applyOverviewWidgets();
        renderOverviewCustomizeModal();
      });
    }
    if ($('#resetOverviewWidgetsBtn')) {
      $('#resetOverviewWidgetsBtn').addEventListener('click', () => {
        App.state.overviewWidgets = { ...defaultState().overviewWidgets };
        saveState();
        applyOverviewWidgets();
        renderOverviewCustomizeModal();
        showToast('✨ تم إظهار جميع بطاقات لوحتي');
      });
    }

    // Mobile Bottom Navigation & More Sheet
    $$('#mobileBottomNav [data-mobile-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.mobileTab));
    });
    if ($('#mobileMoreBtn')) {
      $('#mobileMoreBtn').addEventListener('click', () => {
        if ($('#mobileMoreSheet')) $('#mobileMoreSheet').classList.toggle('open');
      });
    }
    if ($('#closeMobileMoreBtn')) {
      $('#closeMobileMoreBtn').addEventListener('click', () => {
        if ($('#mobileMoreSheet')) $('#mobileMoreSheet').classList.remove('open');
      });
    }
    if ($('#mobileMoreSheet')) {
      $('#mobileMoreSheet').addEventListener('click', (e) => {
        if (e.target === $('#mobileMoreSheet')) {
          $('#mobileMoreSheet').classList.remove('open');
          return;
        }
        const item = e.target.closest('[data-more-tab]');
        if (item) switchTab(item.dataset.moreTab);
      });
    }

    // Quick More Menu Dropdown (⋯ — v64-A)
    const moreMenuBtn = $('#headerMoreMenuBtn');
    const moreDropdown = $('#headerMoreDropdown');
    if (moreMenuBtn && moreDropdown) {
      const closeMoreMenu = () => {
        moreDropdown.classList.add('hidden');
        moreMenuBtn.setAttribute('aria-expanded', 'false');
      };
      moreMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = moreDropdown.classList.contains('hidden');
        moreDropdown.classList.toggle('hidden', !willOpen);
        moreMenuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
      moreDropdown.addEventListener('click', (e) => {
        if (e.target.closest('.header-more-item')) {
          closeMoreMenu();
        }
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('#headerMoreMenuWrap')) closeMoreMenu();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMoreMenu();
      });
    }

    // Weekly Mode Select Dropdown (✨ إنجاز / 🤍 تواجد زوجي / 🏡 زيارة أهلي — v64-A)
    if ($('#weekModeSelect')) {
      $('#weekModeSelect').addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'family_visit') {
          App.state.familyVisitMode = true;
          App.state.weekMode = 'achievement';
          saveState();
          renderAll();
          showToast('🏡🤍 وضع زيارة أهلي مفعّل — أخفينا تنظيف الشقة والطبخ الثقيل وأبرزنا أولوياتكِ مع أهلكِ!');
        } else if (val === 'husband') {
          App.state.familyVisitMode = false;
          App.state.weekMode = 'husband';
          saveState();
          renderAll();
          showToast('🤍 وضع تواجد زوجي / الويكند مفعّل');
        } else {
          App.state.familyVisitMode = false;
          App.state.weekMode = 'achievement';
          saveState();
          renderAll();
          showToast('✨ وضع الإنجاز (الأحد - الخميس) مفعّل');
        }
      });
    }

    // Daily Status Select Dropdown (⚡ يوم عادي / 🐼 راحة / 😴 استيقاظ متأخر — v64-A)
    if ($('#dailyStatusSelect')) {
      $('#dailyStatusSelect').addEventListener('change', (e) => {
        const val = e.target.value;
        const today = todayISO();
        const wasLate = App.state.lateWakeupDate === today;
        if (val === 'rest') {
          App.state.restDay = true;
          if (wasLate) {
            App.state.lateWakeupDate = '';
            applyLateWakeupReschedule(false);
          }
          saveState();
          renderAll();
          showToast('🐼🌿 يوم راحة إجبارية — استرخي تماماً بدون أي تأنيب!');
        } else if (val === 'late_wake') {
          App.state.restDay = false;
          App.state.lateWakeupDate = today;
          applyLateWakeupReschedule(true);
          saveState();
          renderAll();
          showToast('😴✨ تم تفعيل وضع الاستيقاظ المتأخر وإعادة جدولة مهامكِ المتبقية بهدوء!');
        } else {
          App.state.restDay = false;
          if (wasLate) {
            App.state.lateWakeupDate = '';
            applyLateWakeupReschedule(false);
          }
          saveState();
          renderAll();
          showToast('⚡ تم التبديل إلى اليوم العادي بنجاح ✨');
        }
      });
    }

    // Weekly Mode Switcher (Legacy fallback)
    $$('[data-weekmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.weekMode = btn.dataset.weekmode;
        App.state.familyVisitMode = false;
        saveState();
        renderAll();
        showToast(App.state.weekMode === 'husband' ? '🤍 وضع تواجد زوجي / الويكند مفعّل' : '✨ وضع الإنجاز (الأحد - الخميس) مفعّل');
      });
    });

    // Energy Buttons
    $$('.energy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.energy = btn.dataset.energy;
        saveState();
        applyModes();
        if (App.renderKitchen) App.renderKitchen();
        if (App.state.energy === 'low') {
          showToast('🔋 طاقتكِ منخفضة اليوم — أظهرنا لكِ منقذات الـ 5 دقائق في الأعلى والمطبخ ✨');
        }
      });
    });

    // Mandatory Rest Day
    const toggleRest = () => {
      App.state.restDay = !App.state.restDay;
      saveState();
      applyModes();
      if (App.state.restDay) showToast('🐼🌿 يوم راحة إجبارية — استرخي تماماً بدون أي تأنيب!');
    };
    if ($('#restDayBtn')) $('#restDayBtn').addEventListener('click', toggleRest);
    if ($('#endRestDayBtn')) $('#endRestDayBtn').addEventListener('click', toggleRest);

    // Family Visit Mode (🏡 زيارة بيت أهلي)
    const toggleFamilyVisit = () => {
      App.state.familyVisitMode = !App.state.familyVisitMode;
      saveState();
      renderAll();
      showToast(
        App.state.familyVisitMode
          ? '🏡🤍 وضع زيارة بيت أهلي مفعّل — استمتعي بوقتكِ مع أهلكِ!'
          : '✨ تم إنهاء وضع زيارة بيت أهلي وإعادة عرض مهام الشقة.'
      );
    };
    if ($('#familyVisitBtn')) $('#familyVisitBtn').addEventListener('click', toggleFamilyVisit);
    if ($('#endFamilyVisitBtn')) $('#endFamilyVisitBtn').addEventListener('click', toggleFamilyVisit);

    // Late Wakeup Mode (😴 وضع الاستيقاظ المتأخر)
    const toggleLateWakeup = () => {
      const today = todayISO();
      const willEnable = App.state.lateWakeupDate !== today;
      App.state.lateWakeupDate = willEnable ? today : '';
      applyLateWakeupReschedule(willEnable);
      saveState();
      renderAll();
      showToast(
        willEnable
          ? '😴✨ تم تفعيل وضع الاستيقاظ المتأخر وإعادة جدولة مهامكِ المتبقية بهدوء دون أي تأنيب!'
          : '☀️ تم إنهاء وضع الاستيقاظ المتأخر واستعادة أوقات روتينكِ المعتادة.'
      );
    };
    if ($('#lateWakeupBtn')) $('#lateWakeupBtn').addEventListener('click', toggleLateWakeup);
    if ($('#endLateWakeupBtn')) $('#endLateWakeupBtn').addEventListener('click', toggleLateWakeup);

    // Focus Mode 2.0 + Quick Fullscreen Focus Timer Buttons
    const toggleFocusMode = () => {
      App.state.focusMode = !App.state.focusMode;
      saveState();
      applyModes();
      showToast(
        App.state.focusMode
          ? '🎯 تم تفعيل وضع التركيز العميق 2.0 — أخفينا التبويبات والتاريخ والمهام المكتملة!'
          : '✨ تم إغلاق وضع التركيز وعرض كل الأقسام.'
      );
    };
    if ($('#focusModeBtn')) $('#focusModeBtn').addEventListener('click', toggleFocusMode);
    if ($('#exitFocusModeBtn')) $('#exitFocusModeBtn').addEventListener('click', toggleFocusMode);

    $$('.focus-quick-timer-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mins = Math.max(1, Number(btn.dataset.focusMins) || 25);
        const label = btn.dataset.focusLabel || `جلسة تركيز (${mins} دقيقة)`;
        startFloatingTimer(label, mins * 60, () => {
          showToast(`🎉 أحسنتِ! أنهيتِ ${label} بنجاح ✨`);
        });
        const ov = $('#fullscreenTimerOverlay');
        if (ov) {
          ov.classList.remove('hidden');
          if (ov.requestFullscreen) {
            ov.requestFullscreen().catch(() => {});
          }
        }
        showToast(`⏱️ بدأتِ ${label} بملء الشاشة — بالتوفيق! 🎯`);
      });
    });

    // Overview Shortcuts to Monthly Progress & Diagnostics Card
    const openMonthlyProgressCard = () => {
      switchTab('finance', 'analytics');
      setTimeout(() => {
        const card = $('#monthlyInsightsCard');
        if (card && typeof card.scrollIntoView === 'function') {
          card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
    };
    if ($('#overviewMonthlyReportBtn')) $('#overviewMonthlyReportBtn').addEventListener('click', openMonthlyProgressCard);
    if ($('#qaMonthlyReportBtn')) $('#qaMonthlyReportBtn').addEventListener('click', openMonthlyProgressCard);

    // Tabs Navigation, Sub-Tabs & Quick Jumps
    $$('.nav-tab').forEach((tab) => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    $$('.sub-tabs-bar').forEach((bar) => {
      const parentTab = bar.dataset.subtabsFor;
      bar.addEventListener('click', (e) => {
        const btn = e.target.closest('.sub-tab-btn');
        if (!btn) return;
        switchSubTab(parentTab, btn.dataset.subtabTarget, true);
      });
    });
    $$('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto, btn.dataset.gotoSubtab || null));
    });

    // Fresh Start Without Resetting Streak
    const handleFreshStart = (e) => {
      App.state.coreGoals.forEach((g) => (g.done = false));
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderAll();
      showToast(`✨ بداية جديدة من هذه اللحظة! سلسلتك (${App.state.streak} أيام) محفوظة بالكامل.`);
    };
    if ($('#freshStartBtn')) $('#freshStartBtn').addEventListener('click', handleFreshStart);
    if ($('#freshStartOverviewBtn')) $('#freshStartOverviewBtn').addEventListener('click', handleFreshStart);

    // Random 10-Min Step Modal
    if ($('#randomStepBtn')) {
      $('#randomStepBtn').addEventListener('click', () => {
        rollRandomStep();
        openModal('randomStepModal');
      });
    }
    if ($('#rerollStepBtn')) $('#rerollStepBtn').addEventListener('click', rollRandomStep);
    if ($('#startRandomTimerBtn')) {
      $('#startRandomTimerBtn').addEventListener('click', () => {
        if (randomTimerInterval) clearInterval(randomTimerInterval);
        const stepLabel = ($('#randomStepText') && $('#randomStepText').textContent) || 'خطوة 10 دقائق';
        startFloatingTimer(stepLabel, randomSeconds, () => {
          showToast('🎉 رائعة! أنجزتِ خطوة الـ 10 دقائق!');
        });
        showToast('⏱️ انطلقنا! 10 دقائق فقط وتنتهي الخطوة!');
        randomTimerInterval = setInterval(() => {
          if (!floatingTimerState.active) {
            clearInterval(randomTimerInterval);
            return;
          }
          randomSeconds = floatingTimerState.seconds;
          if ($('#randomTimerDisplay')) $('#randomTimerDisplay').textContent = formatTimer(Math.max(0, randomSeconds));
        }, 1000);
      });
    }

    // Quick Idea FAB & Modal
    const openIdea = () => {
      if ($('#ideaTextInput')) $('#ideaTextInput').value = '';
      openModal('ideaModal');
    };
    App.openIdeaModal = openIdea;
    if ($('#fabQuickIdea')) $('#fabQuickIdea').addEventListener('click', openIdea);
    if ($('#openIdeaModalFromCard')) $('#openIdeaModalFromCard').addEventListener('click', openIdea);
    if ($('#saveIdeaBtn')) {
      $('#saveIdeaBtn').addEventListener('click', () => {
        const text = $('#ideaTextInput').value.trim();
        if (!text) return;
        App.state.ideas.unshift({ id: Date.now(), category: $('#ideaCategorySelect').value, text });
        saveState();
        closeModal('ideaModal');
        if (App.renderOverview) App.renderOverview();
        burstSparkles();
        showToast('💡 تم حفظ فكرتكِ بنجاح!');
      });
    }

    // Close modals
    $$('[data-close-modal]').forEach((btn) => btn.addEventListener('click', () => closeModal(btn.dataset.closeModal)));
    $$('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.remove('open');
      });
    });

    // Google AI Mode / Gemini Smart Buttons
    // Centralized Dynamic Context Builder for Google AI Mode (always reads live state on click)
    const buildDynamicContextForAI = (options = {}) => {
      const purpose = options.purpose || 'meals'; // 'meals' | 'plan' | 'bookRecipe' | 'weeklyReport'
      const s = App.state;
      const k = s.kitchen || {};
      const pe = k.pickyEater || {};
      const isHaramItem = (itemName) =>
        window.AuraSpiritual && typeof window.AuraSpiritual.isFiqhHaramFood === 'function'
          ? window.AuraSpiritual.isFiqhHaramFood(itemName).isHaram
          : false;
      const fiqhRule =
        (window.AuraSpiritual && window.AuraSpiritual.JAFARI_FIQH_GEMINI_RULE) ||
        'الالتزام التام بأحكام الفقه الجعفري في الطعام: يُسمح من البحريات بالأسماك ذات الفلس والروبيان فقط، ويُمنع الحبار والسلطعون والمحار والطحال والكلى والجيلاتين غير النباتي والفانيليا الكحولية';

      // 1. Active Mode(s)
      const activeModes = [];
      if (s.restDay) activeModes.push('يوم راحة إجبارية 🐼🌿');
      if (s.familyVisitMode) activeModes.push('زيارة بيت أهلي 🏡🤍');
      if (s.lateWakeupDate && s.lateWakeupDate === todayISO()) activeModes.push('استيقاظ متأخر 😴✨');
      if (s.weekMode === 'husband') activeModes.push('تواجد زوجي / الويكند 🤍');
      if (!activeModes.length) activeModes.push('وضع الإنجاز (الأحد - الخميس) ✨');
      const activeModeStr = activeModes.join(' + ');

      // 2. Available Pantry Items (🟢 متوفر) + Sourdough Discard (g)
      const pantryCats = (k.pantry && Array.isArray(k.pantry.categories)) ? k.pantry.categories : [];
      const availableByCat = [];
      const availableHerbs = [];
      pantryCats.forEach((cat) => {
        const availItems = (cat.items || [])
          .filter((it) => it && it.status === 'available' && it.name && !isHaramItem(it.name))
          .map((it) => it.name);
        if (availItems.length) {
          availableByCat.push(`• ${cat.name}: ${availItems.join('، ')}`);
          if (/أعشاب|بهارات|شاي|صيدلية/i.test(cat.name || '') || cat.id === 'cat-spices') {
            availableHerbs.push(...availItems);
          }
        }
      });
      const pantryStr = availableByCat.length
        ? availableByCat.join('\n')
        : '• لا توجد أصناف محددة كـ متوفر 🟢 حالياً في مخزون المطبخ';
      const discardGrams = Math.max(0, Number(k.sourdough && k.sourdough.discardGrams) || 0);

      // 3. Updated Food Fingerprint (بصمتي في الأكل)
      const dislikedStr = (pe.disliked || []).join('، ') || 'لا يوجد';
      const sensitiveStr = (pe.sensitive || []).join('، ') || 'لا يوجد';
      const conditionalStr =
        (pe.conditional || [])
          .filter((c) => !isHaramItem(typeof c === 'string' ? c : c.name))
          .map((c) => (typeof c === 'string' ? c : c.condition ? `${c.name} (${c.condition})` : c.name))
          .join('، ') || 'لا يوجد';
      const neutralStr = (pe.neutral || []).filter((x) => !isHaramItem(x)).join('، ') || 'لا يوجد';
      const lovedStr = (pe.loved || []).filter((x) => !isHaramItem(x)).join('، ') || 'لا يوجد';
      const addictedStr = (pe.addicted || []).filter((x) => !isHaramItem(x)).join('، ') || 'لا يوجد';
      const unknownStr = (pe.unknown || []).join('، ');
      const safeFavDishes = (k.favDishes || []).filter((x) => !isHaramItem(x));
      const unknownLine = unknownStr
        ? `\n- أكلات لم أجربها بعد (استبعدها من الوجبات الأساسية): ${unknownStr}`
        : '';

      // 4. Happy Slimming Specialist Stock + Herbal Pharmacy
      const statusLabels = {
        abundant: 'وفير',
        available: 'متوفر',
        half: 'النصف',
        low: 'قارب على النفاد',
        out: 'نفد'
      };
      const specialistItems = (s.health && Array.isArray(s.health.specialistStock)) ? s.health.specialistStock : [];
      const specialistStr = specialistItems.length
        ? specialistItems
            .map((item) => `${item.name} (${statusLabels[item.status] || item.status}${item.qty ? ` — ${item.qty}` : ''})`)
            .join('، ')
        : 'لا يوجد';

      const herbalItems = (s.health && Array.isArray(s.health.herbalPharmacy))
        ? s.health.herbalPharmacy.filter((h) => h && h.status !== 'out').map((h) => h.name || h)
        : [];
      const teaRecipes = (s.coffeeTea && Array.isArray(s.coffeeTea.recipes))
        ? s.coffeeTea.recipes.map((r) => r.name).filter(Boolean)
        : [];
      const allHerbs = Array.from(new Set([...herbalItems, ...availableHerbs, ...teaRecipes]));
      const herbsStr = allHerbs.length ? allHerbs.join('، ') : 'شاي فيدا، الأعشاب المتوفرة في المطبخ';

      // Meal preparation style preference (Healthy vs Flexible)
      const mealStyleMode = k.mealStyleMode === 'flexible' ? 'flexible' : 'healthy';
      const mealStyleDirective =
        mealStyleMode === 'flexible'
          ? '😋 أسلوب تحضير الوجبات المختار لليوم: مرن / على راحتي — اقترح أطباقاً لذيذة ومريحة بالطريقة المعتادة بدون تقييد صارم مع الالتزام ببصمتي الغذائية والضوابط الفقهية.'
          : '🥗 أسلوب تحضير الوجبات المختار لليوم: بأكثر طريقة صحية — التزم بالتحضير الخفيف بالفرن أو الشوي أو المقلاة الصحية مع تقليل الدهون والزيوت والسكريات المضافة.';

      // Shared dynamic context block (strictly excludes InBody & daily calories for meal/plan prompts)
      const dynamicContextBlock = [
        `🧭 الوضع النشط حالياً: ${activeModeStr}`,
        mealStyleDirective,
        `⚖️ الضوابط الفقهية الجعفرية الإلزامية: ${fiqhRule}.`,
        `🫙 المكونات المتوفرة حالياً في مخزون مطبخي (🟢 متوفر):\n${pantryStr}`,
        `🍞 فائض خميرة الساوردو المتاح (Discard): ${discardGrams} جم`,
        `🍽️ بصمتي في الأكل (محدّثة):`,
        `- أكلات أكرهها (تجنبها تماماً): ${dislikedStr}`,
        `- أكلات تتعبني / أتحسس منها (ممنوعة صحياً): ${sensitiveStr}${unknownLine}`,
        `- أكلات مقبولة بشروط (التزم بالشرط): ${conditionalStr}`,
        `- أكلات عادية ومقبولة: ${neutralStr}`,
        `- أكلات أحبها (مفضلة): ${lovedStr}`,
        `- أكلات أدمن عليها: ${addictedStr}`,
        `🌿 مستودع منتجات الرشاقة السعيدة: ${specialistStr}`,
        `🍵 صيدلية الأعشاب والبهارات المتوفرة: ${herbsStr}`
      ].join('\n');

      const foodWisdomRule =
        '📜🌿 توجيه إضافي إلزامي لكل طبق مقترح: اذكر في سطرين مختصرين مع كل وصفة (1) فائدة مكوناتها وآدابها في روايات أهل البيت (ع) إن وُجدت، و(2) الفائدة العلمية والصحية لها (على الهضم أو البشرة أو الشعر أو الهرمونات).';

      if (purpose === 'bookRecipe') {
        const savedBookRecipes = ((k.sourdough && k.sourdough.recipes) || []).map((r) => r.name).filter(Boolean);
        return [
          'اقترح لي وصفة جديدة ومبتكرة لإضافتها إلى دفتر وصفاتي (ساوردو / بروتين / طبق منزلي صحي) بالاعتماد على المكونات المتوفرة حالياً في مخزون مطبخي وفائض الساوردو، مع خطوات مختصرة وواضحة (بدون ذكر أرقام سعرات حرارية أو قياسات InBody):',
          foodWisdomRule,
          '',
          dynamicContextBlock,
          `📖 وصفات محفوظة حالياً في دفتري (لعدم التكرار): ${savedBookRecipes.join('، ') || 'لا يوجد'}`
        ].join('\n');
      }

      if (purpose === 'weeklyReport') {
        const latestStep = s.stepScores && s.stepScores[s.stepScores.length - 1];
        return [
          'حلّل تقريري الأسبوعي في تطبيق AuraFlow واعطني نصائح لطيفة وعملية للأسبوع القادم تتناسب مع وضعي النشط ومخزوني الحالي:',
          '',
          `📊 ملخص الأسبوع:`,
          `- التقدم الأسبوعي: ${s.weeklyPoints}% (السلسلة: ${s.streak} أيام)`,
          `- الماء اليوم: ${k.waterMl || 0} مل من هدف ${k.waterGoalMl || 2500} مل`,
          `- آخر درجة STEP: ${latestStep ? `استماع ${latestStep.listening}، قراءة ${latestStep.reading}، قواعد ${latestStep.grammar}` : 'غير مسجلة'}`,
          `- الادخار الحالي: ${s.finance.savingsBalance} ر.س من هدف ${s.finance.savingsGoal} ر.س`,
          `- ساعات النوم: ${s.fitness.sleepHours} ساعة، الخطوات: ${s.fitness.dailySteps}`,
          '',
          dynamicContextBlock
        ].join('\n');
      }

      // Default: 'meals' or 'plan' (strictly excludes InBody & daily calories)
      const intro =
        purpose === 'plan'
          ? 'راجع جدول وجباتي وبصمتي الغذائية واقترح لي خطة وجبات متوازنة وعملية للأسبوع بناءً على مخزوني المتوفر ووضعي النشط حالياً (بدون ذكر أرقام سعرات حرارية أو قياسات InBody):'
          : 'اقترح لي 5 أطباق عالمية صحية ولذيذة بالصور والخطوات المختصرة بناءً على جدولي ومخزوني المتوفر وبصمتي الغذائية (بدون ذكر أرقام سعرات حرارية أو قياسات InBody):';

      return [
        intro,
        foodWisdomRule,
        '',
        `📅 جدولي الحالي: ${k.myMeals || 'غير محدد'}`,
        `📅 جدول زوجي: ${k.husbandMeals || 'غير محدد'}`,
        `❤️ أطباقنا المفضلة: ${safeFavDishes.join('، ') || 'لا يوجد'}`,
        '',
        dynamicContextBlock
      ].join('\n');
    };

    App.buildDynamicContextForAI = buildDynamicContextForAI;
    App.triggerGoogleAI = triggerGoogleAI;

    if ($('#aiSuggestDishesBtn')) {
      $('#aiSuggestDishesBtn').addEventListener('click', () => {
        triggerGoogleAI(buildDynamicContextForAI({ purpose: 'meals' }), 'اقتراح أطباق عالمية');
      });
    }

    if ($('#sendPlanToGeminiBtn')) {
      $('#sendPlanToGeminiBtn').addEventListener('click', () => {
        triggerGoogleAI(buildDynamicContextForAI({ purpose: 'plan' }), 'إرسال خطة الوجبات وبصمتي إلى Gemini');
      });
    }

    if ($('#aiMergeGroceriesBtn')) {
      $('#aiMergeGroceriesBtn').addEventListener('click', () => {
        const mine = App.state.kitchen.groceries.filter((g) => !g.done && g.owner === 'mine').map((g) => g.text);
        const his = App.state.kitchen.groceries.filter((g) => !g.done && g.owner === 'husband').map((g) => g.text);
        const prompt = `ادمج لي قائمة مشترياتي ومشتريات زوجي ورتبها حسب أقسام السوبرماركت بدون تكرار:\nمشترياتي: ${mine.join('، ') || 'لا يوجد'}\nمشتريات زوجي: ${his.join('، ') || 'لا يوجد'}`;
        triggerGoogleAI(prompt, 'دمج قائمة المشتريات');
      });
    }

    if ($('#aiWeeklyReportBtn')) {
      $('#aiWeeklyReportBtn').addEventListener('click', () => {
        triggerGoogleAI(buildDynamicContextForAI({ purpose: 'weeklyReport' }), 'تقرير الأسبوع الشامل');
      });
    }

    // JSON Export / Import Backup
    if ($('#exportJsonBtn')) $('#exportJsonBtn').addEventListener('click', triggerExportJson);
    if ($('#modalExportJsonBtn')) $('#modalExportJsonBtn').addEventListener('click', triggerExportJson);

    if ($('#importJsonInput')) {
      $('#importJsonInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            App.state = window.AuraSync
              ? window.AuraSync.importBackupJSON(reader.result, defaultState)
              : Object.assign(defaultState(), JSON.parse(reader.result));
            saveState();
            renderAll();
            showToast('⬆️ تم استيراد النسخة الاحتياطية بنجاح!');
          } catch {
            showToast('⚠️ ملف JSON غير صالح');
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    // Full Reset All Data Button in Settings
    if ($('#resetAllDataBtn')) {
      $('#resetAllDataBtn').addEventListener('click', () => {
        if (
          !confirm(
            'هل أنتِ متأكدة من تصفير جميع البيانات؟ 🗑️\nسيتم مسح كل السجلات المحفوظة والبدء بصفحة نظيفة تماماً.\n(يمكنكِ تصدير نسخة احتياطية JSON أولاً للاحتفاظ بها)'
          )
        ) {
          return;
        }
        App.state = window.AuraSync ? window.AuraSync.resetAllData(defaultState) : defaultState();
        if (!window.AuraSync) saveState();
        closeModal('syncModal');
        renderAll();
        showToast('🗑️ تم تصفير جميع البيانات بنجاح — التطبيق نظيف وجاهز لكِ الآن ✨');
      });
    }

    // PWA Registration & Install Prompt
    let deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if ($('#installPwaBtn')) $('#installPwaBtn').classList.remove('hidden');
    });

    if ($('#installPwaBtn')) {
      $('#installPwaBtn').addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        $('#installPwaBtn').classList.add('hidden');
      });
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  };

  // =========================================================================
  // Late Wakeup Rescheduler, Auto Daily Reset & Privacy PIN Lock
  // =========================================================================
  const formatMinutesToArabicTime = (totalMins) => {
    const clamped = Math.max(0, Math.min(23 * 60 + 55, Math.round(totalMins)));
    const h24 = Math.floor(clamped / 60);
    const mins = clamped % 60;
    const suffix = h24 >= 12 ? 'م' : 'ص';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${suffix}`;
  };

  const applyLateWakeupReschedule = (enable) => {
    const phases = (App.state.dailyRoutine && App.state.dailyRoutine.phases) || [];
    if (!enable) {
      phases.forEach((ph) => {
        (ph.tasks || []).forEach((t) => {
          if (typeof t.origTime === 'string') {
            t.time = t.origTime;
            delete t.origTime;
          }
        });
      });
      return;
    }

    const now = new Date();
    const startMin = Math.min(22 * 60, now.getHours() * 60 + now.getMinutes() + 15);
    const endMin = 23 * 60 + 30;
    const isFamilyVisit = Boolean(App.state.familyVisitMode);
    const pendingTasks = [];

    phases.forEach((ph) => {
      (ph.tasks || []).forEach((t) => {
        if (t.done) return;
        if (isFamilyVisit && (t.familyVisitHide || t.id === 'dr-m6' || t.id === 'dr-m7')) return;
        pendingTasks.push(t);
      });
    });

    if (!pendingTasks.length) return;
    const availableSpan = Math.max(30, endMin - startMin);
    const step = pendingTasks.length > 1
      ? Math.max(15, Math.min(45, Math.floor(availableSpan / (pendingTasks.length - 1))))
      : 0;

    pendingTasks.forEach((t, idx) => {
      if (typeof t.origTime !== 'string') {
        t.origTime = typeof t.time === 'string' ? t.time : '';
      }
      t.time = formatMinutesToArabicTime(Math.min(endMin, startMin + idx * step));
    });
  };
  App.applyLateWakeupReschedule = applyLateWakeupReschedule;

  const runAutoDailyReset = () => {
    const today = todayISO();
    const lastDate = App.state.lastActiveDate || '';
    if (!lastDate) {
      App.state.lastActiveDate = today;
      saveState();
      return false;
    }
    if (lastDate === today) return false;

    // 1. Archive yesterday's (lastActiveDate's) comprehensive summary before resetting daily checkboxes
    //    (Never resets permanent records: inbody, appointments, recipeBooks, pantry, finance, skincareProtocol, supabaseConfig, privacyPin)
    const coreGoals = Array.isArray(App.state.coreGoals) ? App.state.coreGoals : [];
    const catTasks = Array.isArray(App.state.dailyCatHome) ? App.state.dailyCatHome : [];
    const phases = (App.state.dailyRoutine && Array.isArray(App.state.dailyRoutine.phases)) ? App.state.dailyRoutine.phases : [];
    const workouts = (App.state.fitness && Array.isArray(App.state.fitness.workouts)) ? App.state.fitness.workouts : [];

    let routineDone = 0;
    let routineTotal = 0;
    const incompleteTasks = [];
    phases.forEach((ph) => {
      (ph.tasks || []).forEach((t) => {
        routineTotal += 1;
        if (t.done) {
          routineDone += 1;
        } else if (t.text && String(t.text).trim()) {
          incompleteTasks.push(String(t.text).trim());
        }
      });
    });

    const dc = (App.state.kitchen && App.state.kitchen.dailyCalories) || {};
    const prevMeals = Array.isArray(dc.meals) ? dc.meals : [];
    const histCal = dc.historyByDay && dc.historyByDay[lastDate];
    const calories = prevMeals.length
      ? prevMeals.reduce((s, m) => s + (Number(m.calories) || 0), 0)
      : (histCal && Number(histCal.calories)) || 0;
    const protein = prevMeals.length
      ? prevMeals.reduce((s, m) => s + (Number(m.protein) || 0), 0)
      : (histCal && Number(histCal.protein)) || 0;

    const healthHist = (App.state.fitness && Array.isArray(App.state.fitness.healthHistory)) ? App.state.fitness.healthHistory : [];
    const histDay = healthHist.find((h) => h && h.date === lastDate);
    const steps = (histDay && Number(histDay.steps)) || Number(App.state.fitness && App.state.fitness.dailySteps) || 0;
    const sleepHours = (histDay && Number(histDay.sleepHours)) || Number(App.state.fitness && App.state.fitness.sleepHours) || 0;

    const prayersDay = (App.state.spiritual && App.state.spiritual.prayersDoneByDay && App.state.spiritual.prayersDoneByDay[lastDate]) || {};
    const prayersDone = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter((k) => Boolean(prayersDay[k])).length;

    const spendingMap = (App.state.finance && App.state.finance.spendingByDay) || {};
    const rawSpend = spendingMap[lastDate];
    const hasLoggedSpend = rawSpend !== undefined && rawSpend !== null && rawSpend !== '' && !Number.isNaN(Number(rawSpend));
    const spendAmount = hasLoggedSpend ? Number(rawSpend) : 0;

    const summary = {
      date: lastDate,
      energy: App.state.energy || 'medium',
      weekMode: App.state.weekMode || 'achievement',
      waterMl: Number(App.state.kitchen && App.state.kitchen.waterMl) || 0,
      waterGoalMl: Number(App.state.kitchen && App.state.kitchen.waterGoalMl) || 2500,
      calories: Math.round(calories),
      protein: Math.round(protein),
      steps: Math.round(steps),
      sleepHours: Math.round(sleepHours * 10) / 10,
      routineDone,
      routineTotal,
      incompleteTasks,
      prayersDone,
      workoutsDone: workouts.filter((w) => w.done).length,
      spendAmount,
      spendLogged: hasLoggedSpend,
      coreGoalsDone: coreGoals.filter((g) => g.done).length,
      coreGoalsTotal: coreGoals.length,
      catDone: catTasks.filter((c) => c.done).length,
      catTotal: catTasks.length
    };

    if (!Array.isArray(App.state.dailyArchive)) App.state.dailyArchive = [];
    App.state.dailyArchive = App.state.dailyArchive.filter((a) => a && a.date !== lastDate);
    App.state.dailyArchive.unshift(summary);
    if (App.state.dailyArchive.length > 365) {
      App.state.dailyArchive = App.state.dailyArchive.slice(0, 365);
    }

    // 2. Reset daily counters & checklists (keeping pinned medicalReminders intact!)
    if (App.state.kitchen) {
      App.state.kitchen.waterMl = 0;
      if (App.state.kitchen.dailyCalories && typeof App.state.kitchen.dailyCalories === 'object') {
        const dc = App.state.kitchen.dailyCalories;
        const prevMeals = Array.isArray(dc.meals) ? dc.meals : [];
        if (prevMeals.length) {
          if (!dc.historyByDay || typeof dc.historyByDay !== 'object') dc.historyByDay = {};
          const prevDate = dc.lastDate || lastDate;
          if (prevDate) {
            dc.historyByDay[prevDate] = {
              calories: prevMeals.reduce((s, m) => s + (Number(m.calories) || 0), 0),
              protein: prevMeals.reduce((s, m) => s + (Number(m.protein) || 0), 0),
              calorieGoal: Number(dc.calorieGoal) || 1450,
              proteinGoal: Number(dc.proteinGoal) || 95,
              mealsCount: prevMeals.length
            };
          }
        }
        dc.meals = [];
        dc.lastDate = today;
      }
    }
    coreGoals.forEach((g) => { g.done = false; });
    catTasks.forEach((c) => { c.done = false; });
    workouts.forEach((w) => { w.done = false; });
    phases.forEach((ph) => {
      (ph.tasks || []).forEach((t) => {
        t.done = false;
        if (typeof t.origTime === 'string') {
          t.time = t.origTime;
          delete t.origTime;
        }
      });
    });
    if (App.state.dailyRoutine) {
      App.state.dailyRoutine.lastDate = today;
    }
    App.state.lateWakeupDate = '';
    App.state.lastActiveDate = today;

    saveState();
    return true;
  };
  App.runAutoDailyReset = runAutoDailyReset;

  // Optional 4-Digit Privacy PIN Lock Screen
  const PIN_SESSION_KEY = 'auraflow_pin_unlocked_v1';
  let enteredPinBuffer = '';

  const updatePinDotsUI = () => {
    const dots = $$('#pinDotsRow .pin-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < enteredPinBuffer.length);
    });
  };

  const isPrivacyPinConfigured = (storedPin = App.state.privacyPin) => {
    const p = String(storedPin || '');
    return /^\d{4}$/.test(p) || /^sha256:[a-f0-9]{64}$/i.test(p) || /^h1:[a-z0-9]+$/i.test(p);
  };
  App.isPrivacyPinConfigured = isPrivacyPinConfigured;

  const fallbackHashPin = (rawPin) => {
    const salted = `AuraFlow::PIN::${rawPin}::v46`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < salted.length; i++) {
      const ch = salted.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 0x01000193);
      h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
    }
    return 'h1:' + (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  };

  const hashPrivacyPin = async (rawPin) => {
    const clean = String(rawPin || '').trim();
    if (!/^\d{4}$/.test(clean)) return '';
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const data = new TextEncoder().encode(`AuraFlow::PIN::${clean}::v46`);
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        return `sha256:${hex}`;
      }
    } catch {}
    return fallbackHashPin(clean);
  };
  App.hashPrivacyPin = hashPrivacyPin;

  const verifyPrivacyPin = async (entered4Digits, storedPin = App.state.privacyPin) => {
    const target = String(storedPin || '');
    if (!target) return true;
    // Backward compatibility with legacy plain-text 4-digit PINs (auto-upgrade to hash on match)
    if (/^\d{4}$/.test(target)) {
      if (entered4Digits === target) {
        try {
          App.state.privacyPin = await hashPrivacyPin(entered4Digits);
          saveState();
        } catch {}
        return true;
      }
      return false;
    }
    if (/^sha256:/i.test(target)) {
      const hashed = await hashPrivacyPin(entered4Digits);
      return hashed.toLowerCase() === target.toLowerCase();
    }
    if (/^h1:/i.test(target)) {
      return fallbackHashPin(entered4Digits) === target;
    }
    return false;
  };
  App.verifyPrivacyPin = verifyPrivacyPin;

  const PIN_FAIL_COUNT_KEY = 'auraflow_pin_fail_count_v1';
  const MAX_PIN_ATTEMPTS = 3;

  const getPinFailCount = () => {
    try {
      const n = parseInt(localStorage.getItem(PIN_FAIL_COUNT_KEY) || '0', 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  };

  const setPinFailCount = (count) => {
    try {
      const safe = Math.max(0, Number(count) || 0);
      if (safe === 0) localStorage.removeItem(PIN_FAIL_COUNT_KEY);
      else localStorage.setItem(PIN_FAIL_COUNT_KEY, String(safe));
    } catch {}
  };
  App.resetPinFailCount = () => setPinFailCount(0);

  const isMasterPasswordConfigured = (storedHash = App.state.masterPasswordHash) => {
    const h = String(storedHash || '');
    return /^sha256:[a-f0-9]{64}$/i.test(h) || /^h1:[a-z0-9]+$/i.test(h);
  };
  App.isMasterPasswordConfigured = isMasterPasswordConfigured;

  const fallbackHashMaster = (rawPassword) => {
    const salted = `AuraFlow::MASTER::${rawPassword}::v48`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < salted.length; i++) {
      const ch = salted.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 0x01000193);
      h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
    }
    return 'h1:' + (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  };

  const hashMasterPassword = async (rawPassword) => {
    const clean = String(rawPassword || '').trim();
    if (clean.length < 6) return '';
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const data = new TextEncoder().encode(`AuraFlow::MASTER::${clean}::v48`);
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        return `sha256:${hex}`;
      }
    } catch {}
    return fallbackHashMaster(clean);
  };
  App.hashMasterPassword = hashMasterPassword;

  const verifyMasterPassword = async (enteredPassword, storedHash = App.state.masterPasswordHash) => {
    const target = String(storedHash || '');
    const clean = String(enteredPassword || '').trim();
    if (!target || !clean) return false;
    if (/^sha256:/i.test(target)) {
      const hashed = await hashMasterPassword(clean);
      return hashed.toLowerCase() === target.toLowerCase();
    }
    if (/^h1:/i.test(target)) {
      return fallbackHashMaster(clean) === target;
    }
    return false;
  };
  App.verifyMasterPassword = verifyMasterPassword;

  const switchLockView = (mode, reasonText = '') => {
    const pinSec = $('#pinLockSection');
    const masterSec = $('#masterPasswordLockSection');
    const backBtn = $('#backToPinKeypadBtn');
    const forgotBtn = $('#forgotPinShowMasterBtn');
    const reasonEl = $('#masterLockReasonMsg');
    const errEl = $('#masterLockErrorMsg');
    const masterInput = $('#masterPasswordUnlockInput');
    const lockedOut = getPinFailCount() >= MAX_PIN_ATTEMPTS;

    if (mode === 'master') {
      if (pinSec) pinSec.classList.add('hidden');
      if (masterSec) masterSec.classList.remove('hidden');
      if (backBtn) backBtn.classList.toggle('hidden', lockedOut);
      if (reasonEl) {
        reasonEl.textContent =
          reasonText ||
          (lockedOut
            ? '🔒 تم قفل لوحة الأرقام بعد 3 محاولات خاطئة — أدخلي كلمة المرور الرئيسية لفتح التطبيق وتصفير المحاولات'
            : '🔑 أدخلي كلمة المرور الرئيسية لفتح التطبيق وتصفير محاولات الـ PIN');
      }
      if (errEl) {
        errEl.textContent = isMasterPasswordConfigured()
          ? ''
          : '⚠️ لم يتم تعيين كلمة مرور رئيسية في الإعدادات بعد.';
      }
      if (masterInput) {
        masterInput.value = '';
        setTimeout(() => masterInput.focus(), 80);
      }
    } else {
      if (pinSec) pinSec.classList.remove('hidden');
      if (masterSec) masterSec.classList.add('hidden');
      if (forgotBtn) forgotBtn.classList.toggle('hidden', !isMasterPasswordConfigured());
      if (errEl) errEl.textContent = '';
    }
  };

  const showPrivacyLock = (forceLock = false) => {
    const overlay = $('#privacyLockOverlay');
    if (!overlay || !isPrivacyPinConfigured(App.state.privacyPin)) return;
    if (!forceLock) {
      try {
        if (sessionStorage.getItem(PIN_SESSION_KEY) === '1') return;
      } catch {}
    } else {
      try {
        sessionStorage.removeItem(PIN_SESSION_KEY);
      } catch {}
    }
    enteredPinBuffer = '';
    updatePinDotsUI();
    if ($('#pinErrorMsg')) $('#pinErrorMsg').textContent = '';
    if (getPinFailCount() >= MAX_PIN_ATTEMPTS) {
      switchLockView('master');
    } else {
      switchLockView('pin');
    }
    overlay.classList.remove('hidden');
  };
  App.showPrivacyLock = showPrivacyLock;

  const handlePinDigitInput = async (digit) => {
    const overlay = $('#privacyLockOverlay');
    if (!overlay || overlay.classList.contains('hidden')) return;
    if (getPinFailCount() >= MAX_PIN_ATTEMPTS) {
      switchLockView('master');
      return;
    }
    if (!/^\d$/.test(digit) || enteredPinBuffer.length >= 4) return;
    enteredPinBuffer += digit;
    updatePinDotsUI();
    if ($('#pinErrorMsg')) $('#pinErrorMsg').textContent = '';

    if (enteredPinBuffer.length === 4) {
      const attempt = enteredPinBuffer;
      const ok = await verifyPrivacyPin(attempt, App.state.privacyPin);
      if (ok) {
        setPinFailCount(0);
        try {
          sessionStorage.setItem(PIN_SESSION_KEY, '1');
        } catch {}
        overlay.classList.add('hidden');
        enteredPinBuffer = '';
        updatePinDotsUI();
        showToast('🔓 أهلاً بكِ في AuraFlow ✨');
      } else {
        const nextFails = getPinFailCount() + 1;
        setPinFailCount(nextFails);
        const dotsRow = $('#pinDotsRow');
        if (dotsRow) {
          dotsRow.classList.remove('shake');
          void dotsRow.offsetWidth;
          dotsRow.classList.add('shake');
        }
        if (nextFails >= MAX_PIN_ATTEMPTS) {
          enteredPinBuffer = '';
          updatePinDotsUI();
          switchLockView('master');
        } else {
          const remaining = MAX_PIN_ATTEMPTS - nextFails;
          if ($('#pinErrorMsg')) {
            $('#pinErrorMsg').textContent = `الرمز غير صحيح — متبقي ${remaining} ${remaining === 1 ? 'محاولة' : 'محاولات'}`;
          }
          setTimeout(() => {
            enteredPinBuffer = '';
            updatePinDotsUI();
          }, 320);
        }
      }
    }
  };

  const handleMasterPasswordUnlock = async () => {
    const overlay = $('#privacyLockOverlay');
    const input = $('#masterPasswordUnlockInput');
    const errEl = $('#masterLockErrorMsg');
    if (!overlay || !input) return;
    if (!isMasterPasswordConfigured()) {
      if (errEl) errEl.textContent = '⚠️ لم يتم تعيين كلمة مرور رئيسية بعد.';
      return;
    }
    const raw = input.value.trim();
    if (!raw) {
      if (errEl) errEl.textContent = 'يرجى إدخال كلمة المرور الرئيسية.';
      return;
    }
    const ok = await verifyMasterPassword(raw, App.state.masterPasswordHash);
    if (ok) {
      setPinFailCount(0);
      try {
        sessionStorage.setItem(PIN_SESSION_KEY, '1');
      } catch {}
      input.value = '';
      if (errEl) errEl.textContent = '';
      enteredPinBuffer = '';
      updatePinDotsUI();
      switchLockView('pin');
      overlay.classList.add('hidden');
      showToast('🔓✨ تم فتح التطبيق بكلمة المرور الرئيسية وتصفير المحاولات');
    } else {
      if (errEl) errEl.textContent = '❌ كلمة المرور الرئيسية غير صحيحة — حاولي مجدداً';
      input.select();
    }
  };

  const bindPrivacyLockEvents = () => {
    const keypad = $('#pinKeypad');
    if (keypad) {
      keypad.addEventListener('click', (e) => {
        const keyBtn = e.target.closest('.pin-key');
        if (!keyBtn) return;
        if (keyBtn.dataset.pinDigit !== undefined) {
          handlePinDigitInput(keyBtn.dataset.pinDigit);
        } else if (keyBtn.dataset.pinAction === 'clear') {
          enteredPinBuffer = '';
          updatePinDotsUI();
          if ($('#pinErrorMsg')) $('#pinErrorMsg').textContent = '';
        } else if (keyBtn.dataset.pinAction === 'back') {
          enteredPinBuffer = enteredPinBuffer.slice(0, -1);
          updatePinDotsUI();
        }
      });
    }
    if ($('#forgotPinShowMasterBtn')) {
      $('#forgotPinShowMasterBtn').addEventListener('click', () => {
        switchLockView('master');
      });
    }
    if ($('#backToPinKeypadBtn')) {
      $('#backToPinKeypadBtn').addEventListener('click', () => {
        if (getPinFailCount() < MAX_PIN_ATTEMPTS) {
          switchLockView('pin');
        }
      });
    }
    if ($('#unlockWithMasterPasswordBtn')) {
      $('#unlockWithMasterPasswordBtn').addEventListener('click', () => {
        handleMasterPasswordUnlock();
      });
    }
    if ($('#masterPasswordUnlockInput')) {
      $('#masterPasswordUnlockInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleMasterPasswordUnlock();
        }
      });
    }
    document.addEventListener('keydown', (e) => {
      const overlay = $('#privacyLockOverlay');
      if (!overlay || overlay.classList.contains('hidden')) return;
      const masterSec = $('#masterPasswordLockSection');
      if (masterSec && !masterSec.classList.contains('hidden')) return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handlePinDigitInput(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        enteredPinBuffer = enteredPinBuffer.slice(0, -1);
        updatePinDotsUI();
      }
    });
  };

  App.init = () => {
    // Auto Daily Reset if opened on a new Gregorian day
    let didMorningReset = false;
    try {
      didMorningReset = runAutoDailyReset();
    } catch (err) {
      console.warn('Auto daily reset error:', err);
    }

    // Clean Welcome Subtitle (Gregorian date is shown exclusively in the unified date strip)
    if ($('#todayGreeting')) {
      $('#todayGreeting').textContent = 'مساحتكِ اللطيفة للتوازن والإنجاز بهدوء ✨';
    }

    try {
      bindCoreEvents();
      bindPrivacyLockEvents();
    } catch (err) {
      console.warn('Core binder error:', err);
    }

    App.binders.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.warn('Binder error:', err);
      }
    });

    try {
      renderAll();
    } catch (err) {
      console.warn('Initial renderAll error:', err);
    }

    // Restore last active main tab & sub-tabs (v64-A)
    const savedNav = loadNavState();
    Object.keys(DEFAULT_SUBTABS).forEach((t) => {
      switchSubTab(t, savedNav.activeSubTabs[t] || DEFAULT_SUBTABS[t], false);
    });
    const initTab = savedNav.activeTab || 'dashboard';
    switchTab(initTab, savedNav.activeSubTabs[initTab] || null, false);

    // Show optional 4-digit Privacy PIN Lock Screen if enabled
    try {
      showPrivacyLock(false);
    } catch (err) {
      console.warn('Privacy lock init error:', err);
    }

    if (didMorningReset) {
      showToast('🌅 صباح الخير! تم حفظ إنجاز الأمس في الأرشيف وتجهيز مهام يومكِ الجديد ✨');
    }

    // Pull latest full-state snapshot from Supabase `auraflow_backup` on app open
    try {
      if (window.AuraSync && typeof window.AuraSync.pullFromSupabaseBackup === 'function') {
        Promise.resolve(window.AuraSync.pullFromSupabaseBackup(defaultState, App.state))
          .then((res) => {
            if (res && res.ok && res.direction === 'pulled' && res.state) {
              App.state = res.state;
              runAutoDailyReset();
              renderAll();
              showPrivacyLock(false);
              showToast('☁️ تم جلب أحدث نسخة محفوظة من السحابة تلقائياً ✨');
            }
          })
          .catch((err) => console.warn('Supabase cloud backup pull failed:', err));
      }
    } catch (err) {
      console.warn('Supabase backup init error:', err);
    }

    // External API fetches wrapped safely so UI never blocks or crashes offline
    try {
      if (App.fetchHealthFromSupabase) {
        Promise.resolve(App.fetchHealthFromSupabase(false)).catch((err) => console.warn('Supabase sync failed:', err));
      }
      if (App.fetchInciInboxFromSupabase) {
        Promise.resolve(App.fetchInciInboxFromSupabase(false)).catch((err) => console.warn('INCI inbox sync failed:', err));
      }
    } catch (err) {
      console.warn('Supabase init error:', err);
    }

    try {
      if (App.fetchAhsaPrayerTimes) {
        Promise.resolve(App.fetchAhsaPrayerTimes(false)).catch((err) => console.warn('Aladhan prayer fetch failed:', err));
      }
    } catch (err) {
      console.warn('Prayer times init error:', err);
    }

    try {
      Promise.resolve(fetchAhsaWeather(false)).catch((err) => console.warn('Open-Meteo weather fetch failed:', err));
    } catch (err) {
      console.warn('Weather init error:', err);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  } else {
    setTimeout(() => App.init(), 0);
  }

  return App;
})();
