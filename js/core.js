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
    theme: 'pastel', // 'pastel' | 'victorian'
    atmosphere: 'auto', // 'auto' | 'frost' | 'spring' | 'warm'
    weekMode: 'achievement', // 'achievement' | 'husband'
    energy: 'medium', // 'low' | 'medium' | 'high'
    restDay: false,
    focusMode: false,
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

    // Configurable Supabase Health Sync
    supabaseConfig: {
      url: '',
      anonKey: ''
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

    // Quick Ideas
    ideas: [],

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
      { day: 'الأحد', dayIndex: 0, tasks: [{ id: 'r1', text: 'غرفة النوم', done: false }, { id: 'r2', text: 'ترتيب الملابس', done: false }] },
      { day: 'الإثنين', dayIndex: 1, tasks: [{ id: 'r3', text: 'غرفة القطة والمكياج', done: false }, { id: 'r4', text: 'زاوية الغسيل الخارجية', done: false }] },
      { day: 'الثلاثاء', dayIndex: 2, tasks: [{ id: 'r5', text: 'تنظيف المطبخ', done: false }] },
      { day: 'الأربعاء', dayIndex: 3, tasks: [{ id: 'r6', text: 'صالة الجلوس', done: false }, { id: 'r7', text: 'مجلس الضيوف', done: false }] }
    ],

    // Dual-Apartment Cleaning & Moving Organization System
    home: {
      cleaningMode: 'moving', // 'moving' | 'regular'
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
          { id: 'reg-d1', text: 'ترتيب السرير', duration: '5 دقائق', frequency: 'يومي', done: false },
          { id: 'reg-d2', text: 'غسل المواعين', duration: '15 دقيقة', frequency: 'يومي', done: false },
          { id: 'reg-d3', text: 'لملمة 5 دقائق', duration: '5 دقائق', frequency: 'يومي', done: false },
          { id: 'reg-d4', text: 'تفريغ وعاء غبار مكنسة تيفال (Tefal) وتنظيف فرشاتها', duration: '5 دقائق', frequency: 'يومي', done: false }
        ],
        weekly: [
          { id: 'reg-w1', text: 'مسح الغبار (الأحد)', duration: '20 دقيقة', frequency: 'أسبوعي • الأحد', done: false },
          { id: 'reg-w2', text: 'تعقيم دورات المياه (الإثنين)', duration: '25 دقيقة', frequency: 'أسبوعي • الإثنين', done: false },
          { id: 'reg-w3', text: 'مسح الأرضيات (الثلاثاء)', duration: '25 دقيقة', frequency: 'أسبوعي • الثلاثاء', done: false },
          { id: 'reg-w4', text: 'جرد الثلاجة وتحضير السلطة مسبقاً (الأربعاء)', duration: '30 دقيقة', frequency: 'أسبوعي • الأربعاء', done: false },
          { id: 'reg-w5', text: 'الغسيل والملاءات (الخميس)', duration: '30 دقيقة', frequency: 'أسبوعي • الخميس', done: false },
          { id: 'reg-w6', text: 'يوم راحة الجمعة 🌿', duration: 'راحة كاملة', frequency: 'أسبوعي • الجمعة', done: false, isRestDay: true },
          { id: 'reg-w7', text: 'تنظيف الميكروويف بالبخار وغسل فلتر وقطع مكنسة تيفال (السبت)', duration: '25 دقيقة', frequency: 'أسبوعي • السبت', done: false }
        ],
        periodic: [
          { id: 'reg-p1', text: 'تنظيف الكنب والمراتب بماكينة غسيل المفروشات (ماكينة الماء)', duration: '60 دقيقة', frequency: 'ربع سنوي', done: false },
          { id: 'reg-p2', text: 'تنظيف عميق للفرن', duration: '40 دقيقة', frequency: 'شهري', done: false },
          { id: 'reg-p3', text: 'تنظيف فلاتر المكيفات والشفاط', duration: '30 دقيقة', frequency: 'شهري', done: false }
        ]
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
            { id: 'dr-m1', text: 'كوب ماء', fastingHint: 'كوب ماء كافٍ في السحور قبل الإمساك', done: false },
            { id: 'dr-m2', text: 'تفريش الأسنان 🪥', fastingHint: 'تفريش الأسنان بعد السحور أو بلطف صباحاً', done: false },
            { id: 'dr-m3', text: 'مشي 5 دقائق حول الشقة', fastingHint: 'مشي خفيف 5 دقائق حول الشقة لتنشيط الدورة الدموية', done: false },
            { id: 'dr-m4', text: 'صلاة الفجر', fastingHint: 'صلاة الفجر في وقتها', done: false },
            {
              id: 'dr-m5',
              text: 'أيام الحديد: حبة الحديد على الريق وتأجيل قهوة مايكرو والفطور ساعتين / الأيام العادية: قهوة مايكرو ثم الفطور بعد 30 دقيقة',
              fastingHint: 'في الصيام: حبة الحديد قبل السحور أو بعد الإفطار بساعتين مع فصلها عن القهوة بساعتين',
              isIronRule: true,
              done: false
            },
            { id: 'dr-m6', text: 'فرز شنطة ملابس واحدة', fastingHint: 'فرز شنطة ملابس واحدة (30 دقيقة فقط بهدوء)', done: false }
          ]
        },
        {
          id: 'noon',
          title: '☀️ الظهر',
          fastingTitle: '☀️ الظهر / الإفطار (صيام)',
          tasks: [
            { id: 'dr-n1', text: 'صلاة الظهرين (الظهر والعصر جمعاً)', fastingHint: 'صلاة الظهرين (الظهر والعصر جمعاً)', done: false },
            { id: 'dr-n2', text: 'أناناس بيرفكت قبل الغداء بـ 30 دقيقة', fastingHint: 'أناناس بيرفكت عند الإفطار قبل الوجبة الرئيسية بـ 30 دقيقة', done: false },
            { id: 'dr-n3', text: 'حبة فيتامين د بعد الغداء', fastingHint: 'حبة فيتامين د بعد وجبة الإفطار الرئيسية', done: false },
            { id: 'dr-n4', text: 'مشي 10 دقائق حول الشقة', fastingHint: 'مشي 10 دقائق حول الشقة (قبل الإفطار أو بعده بساعة)', done: false }
          ]
        },
        {
          id: 'evening',
          title: '🌇 العصر / المساء',
          fastingTitle: '🌇 المساء (بعد الإفطار)',
          tasks: [
            { id: 'dr-e1', text: 'تمرين Planfit (نهاراً عند نزول الزوج أو قبل العشاء)', fastingHint: 'تمرين Planfit بعد الإفطار بساعتين أو قبل الإفطار بجهد خفيف', done: false },
            { id: 'dr-e2', text: '5 دقائق تمارين الوجه والرقبة وإطالة الظهر', fastingHint: '5 دقائق تمارين الوجه والرقبة وإطالة الظهر', done: false },
            { id: 'dr-e3', text: 'صلاة العشاءين (المغرب والعشاء جمعاً)', fastingHint: 'صلاة العشاءين (المغرب والعشاء جمعاً)', done: false }
          ]
        },
        {
          id: 'bedtime',
          title: '🌙 قبل النوم',
          fastingTitle: '🌙 قبل النوم (صيام)',
          tasks: [
            { id: 'dr-b1', text: 'الكولاجين', fastingHint: 'الكولاجين قبل النوم مع كوب ماء', done: false },
            {
              id: 'dr-b2',
              text: 'روتين العناية (ترطيب علامات التمدد وآثار الجروح/الحروق والمناطق الداكنة + تدليك فروة الرأس دقيقتين + مرطب الأظافر)',
              fastingHint: 'روتين العناية الكامل قبل النوم (الترطيب + تدليك فروة الرأس + مرطب الأظافر)',
              done: false
            },
            { id: 'dr-b3', text: 'تفريش الأسنان المسائي', fastingHint: 'تفريش الأسنان المسائي قبل النوم', done: false },
            { id: 'dr-b4', text: 'مضاد الهيستامين عند اللزوم', fastingHint: 'مضاد الهيستامين عند اللزوم قبل النوم', done: false }
          ]
        }
      ],
      medicalReminders: [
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
      reverseTamara: []
    },

    // Kitchen, Dessert, Smart Hydration & Groceries
    kitchen: {
      mealPrepMode: 'full', // 'full' | 'split'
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
        disliked: [],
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
          { id: 'cat-spices', name: 'البهارات والأعشاب 🌿', items: [] },
          { id: 'cat-sauces', name: 'الصوصات والزيوت 🫙', items: [] },
          { id: 'cat-baking', name: 'الدقيق، الشوفان، ومنتجات الخبز والساوردو 🌾', items: [] },
          { id: 'cat-protein', name: 'منتجات البروتين، المحليات، ونكهات الحلى 🍫', items: [] }
        ]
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

    // Feminine Health, Supplements, Therapeutic Skincare & Renewals
    health: {
      lastPeriodDate: '',
      cycleLength: 28,
      moodsByDay: {},
      supplements: [],
      renewals: [],
      skincareProtocol: {
        activePlanFilter: 'all',
        plans: [
          { id: 'plan-spots', title: 'تفتيح البقع الداكنة والتصبغات ✨', goal: 'توحيد لون البشرة وتخفيف التصبغات تدريجياً' },
          { id: 'plan-stretch', title: 'علاج علامات التمدد وترطيب الجسم العميق 🧴', goal: 'تعزيز مرونة الجلد وترطيبه بعمق يومياً' },
          { id: 'plan-facehands', title: 'العناية بالبشرة واليدين 🌸', goal: 'نضارة البشرة ونعومة اليدين وحماية حاجز الجلد' }
        ],
        products: []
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
        { id: 'w1', name: 'خطة Planfit اليومية (Shaping Plan — الشد ونحت الجسم) 💪', done: false },
        { id: 'w2', name: 'تعديل القوام: الحوض والأكتاف ورفع الصدر (Glute Bridge & Wall Angels) 🦵', done: false },
        { id: 'w3', name: 'التدرج في البوش أب والبلانك (نسخة الجدار / الركبتين) ✨', done: false },
        { id: 'w4', name: 'روتين شد الوجه والرقبة وتخفيف اللقلوق (5 دقائق يومياً) 🌸', done: false },
        { id: 'w5', name: 'إطالة الكتف والظهر بالمنشفة (تحدي الوصول للظهر) 🧘‍♀️', done: false },
        { id: 'w6', name: 'نسخة الكسل: مشي هادئ 15 دقيقة + تنفس عميق 🐼', done: false }
      ],
      backReachLevel: 'start', // 'start' | 'fingertips' | 'full_palm'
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

    // Wardrobe & Makeup Shopping/Renewal, Closet Audit & Weekend Bag
    wardrobe: {
      outfits: [],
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

    // Triple Calendar (Ja'fari offset defaults to -1 day from Umm al-Qura), Daily Spiritual Tasbih, 5 Daily Prayers & Fiqh
    spiritual: {
      jafariOffset: -1,
      jafariDefaultMigrated: true,
      tasbihDate: '',
      tasbihCount: 0,
      readerFontRem: 1.18,
      prayersDoneByDay: {},
      fiqhFilterEnabled: true,
      fiqhGeminiRuleEnabled: true
    },

    // Smart Task Recurrence & Husband Presence Days (0=Sun..6=Sat; Fri & Sat default)
    husbandDays: [5, 6],
    smartTasks: []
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
      const tempSuffix =
        pref === 'auto' && typeof App.ahsaTempC === 'number' ? ` (${Math.round(App.ahsaTempC)}°C)` : '';
      btn.textContent = `${meta.icon} ${meta.label}${tempSuffix}`;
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
    document.documentElement.setAttribute('data-theme', App.state.theme);
    const isVic = App.state.theme === 'victorian';
    if ($('#themeToggleIcon')) $('#themeToggleIcon').textContent = isVic ? '🌙' : '☀️';
    if ($('#themeToggleLabel')) $('#themeToggleLabel').textContent = isVic ? 'ليلي فيكتوري' : 'نهاري باستيل';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isVic ? '#0F1E2E' : '#FDFBF7');
  };
  App.applyTheme = applyTheme;

  const applyModes = () => {
    const isHusband = App.state.weekMode === 'husband';
    const isFocus = Boolean(App.state.focusMode);
    document.body.classList.toggle('husband-mode', isHusband);
    document.body.classList.toggle('rest-day-mode', App.state.restDay);
    document.body.classList.toggle('focus-mode', isFocus);

    if ($('#modeAchievementBtn')) $('#modeAchievementBtn').classList.toggle('active', !isHusband);
    if ($('#modeHusbandBtn')) $('#modeHusbandBtn').classList.toggle('active', isHusband);
    if ($('#husbandModeBanner')) $('#husbandModeBanner').classList.toggle('visible', isHusband);

    if ($('#restDayBtn')) $('#restDayBtn').classList.toggle('active-state', App.state.restDay);
    if ($('#restDayBanner')) $('#restDayBanner').classList.toggle('visible', App.state.restDay);

    if ($('#focusModeBtn')) $('#focusModeBtn').classList.toggle('active-state', isFocus);
    if ($('#focusModeBanner')) $('#focusModeBanner').classList.toggle('visible', isFocus);

    $$('.energy-btn').forEach((btn) => {
      btn.classList.toggle('active-state', btn.dataset.energy === App.state.energy);
    });

    // If current tab is hidden in husband mode, jump to overview
    if (isHusband && $('#tab-career') && $('#tab-career').classList.contains('active')) {
      switchTab('overview');
    }

    // Update dessert allowance mode text
    if ($('#dessertModeLabel')) {
      $('#dessertModeLabel').textContent = isHusband
        ? '🍰 الويكند: حلى مفتوح وممتع بدون أي تأنيب!'
        : '🌿 أيام الأسبوع: بديل حلى صحي ولذيذ';
    }
  };
  App.applyModes = applyModes;

  const PRIMARY_MOBILE_TABS = new Set(['overview', 'planner', 'kitchen', 'health']);

  const switchTab = (tabName) => {
    $$('.nav-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tabName));
    $$('.section-view').forEach((s) => s.classList.toggle('active', s.id === `tab-${tabName}`));

    // Sync Mobile Bottom Nav active state
    $$('#mobileBottomNav [data-mobile-tab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mobileTab === tabName);
    });
    const moreBtn = $('#mobileMoreBtn');
    if (moreBtn) {
      moreBtn.classList.toggle('active', !PRIMARY_MOBILE_TABS.has(tabName));
    }
    const moreSheet = $('#mobileMoreSheet');
    if (moreSheet) moreSheet.classList.remove('open');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  App.switchTab = switchTab;

  // =========================================================================
  // Shared Grocery Helpers
  // =========================================================================
  const addToGroceries = (text, owner = 'mine') => {
    const clean = String(text || '').trim();
    if (!clean) return;
    App.state.kitchen.groceries = App.state.kitchen.groceries || [];
    App.state.kitchen.groceries.unshift({ id: Date.now() + Math.random(), text: clean, owner, done: false });
    saveState();
    if (App.renderKitchen) App.renderKitchen();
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
      settingsBtn.setAttribute(
        'title',
        shouldShow
          ? `الإعدادات والمزامنة السحابية • ${reason}`
          : 'الإعدادات والمزامنة السحابية وتصفير البيانات'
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
    { key: 'ideas', label: '💡 أفكاري السريعة المحفوظة' },
    { key: 'wardrobe', label: '🛍️💄 مواعيد الملابس والمكياج' }
  ];

  const applyOverviewWidgets = () => {
    const widgets = App.state.overviewWidgets || defaultState().overviewWidgets;
    $$('#tab-overview [data-overview-widget]').forEach((el) => {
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
  const buildSearchIndex = () => {
    const s = App.state;
    const results = [];

    // 1. Quick Ideas
    (s.ideas || []).forEach((idea) => {
      results.push({
        type: 'فكرة سريعة 💡',
        title: idea.text,
        sub: `التصنيف: ${idea.category || 'عام'}`,
        tab: 'overview',
        searchText: `${idea.text} ${idea.category || ''}`.toLowerCase()
      });
    });

    // 2. Core Goals (including Candle Store)
    (s.coreGoals || []).forEach((g) => {
      results.push({
        type: 'هدف يومي 🎯',
        title: g.title,
        sub: g.normalDesc || '',
        tab: 'planner',
        searchText: `${g.title} ${g.normalDesc || ''} ${g.lazyDesc || ''}`.toLowerCase()
      });
    });

    // 3. Smart Tasks & Daily Moved Tasks
    (s.smartTasks || []).forEach((t) => {
      results.push({
        type: 'مهمة متكررة 🔄',
        title: t.title,
        sub: `القسم: ${t.section || 'عام'}`,
        tab: t.section === 'cleaning' ? 'home' : t.section === 'care' ? 'health' : t.section === 'study' ? 'career' : 'planner',
        searchText: `${t.title} ${t.section || ''}`.toLowerCase()
      });
    });
    (s.dailyMovedTasks || []).forEach((t) => {
      results.push({
        type: 'مهمة اليوم ⚡',
        title: t.title,
        sub: t.category || 'المخطط اليومي',
        tab: 'planner',
        searchText: `${t.title} ${t.category || ''}`.toLowerCase()
      });
    });

    // 4. Cat & Home Tasks
    (s.catPrepChecklist || []).forEach((c) => {
      results.push({
        type: 'تجهيز القطة 🐱',
        title: c.text,
        sub: 'البيت والطبيعة',
        tab: 'home',
        searchText: `${c.text} قطة تجهيز`.toLowerCase()
      });
    });

    // 5. Recipes (Favorite Dishes, Sourdough Recipes, Coffee & Tea Recipes)
    ((s.kitchen && s.kitchen.favDishes) || []).forEach((dish) => {
      results.push({
        type: 'طبق مفضل 🍽️',
        title: dish,
        sub: 'المطبخ والماء',
        tab: 'kitchen',
        searchText: `${dish} مطبخ وصفة`.toLowerCase()
      });
    });
    ((s.kitchen && s.kitchen.sourdough && s.kitchen.sourdough.recipes) || []).forEach((r) => {
      results.push({
        type: 'وصفة ساوردو / بروتين 🍞',
        title: r.name,
        sub: r.ingredients || r.notes || 'المطبخ',
        tab: 'kitchen',
        searchText: `${r.name} ${r.ingredients || ''} ${r.notes || ''}`.toLowerCase()
      });
    });
    ((s.coffeeTea && s.coffeeTea.recipes) || []).forEach((r) => {
      results.push({
        type: 'وصفة قهوة / شاي ☕',
        title: r.name,
        sub: `${r.type || ''} ${r.notes || ''}`.trim(),
        tab: 'coffee',
        searchText: `${r.name} ${r.type || ''} ${r.notes || ''}`.toLowerCase()
      });
    });

    // 6. Saved Places & Inspirations
    (s.spots || []).forEach((sp) => {
      results.push({
        type: 'مكان محفوظ 📍',
        title: sp.name,
        sub: `${sp.type || ''} ${sp.favOrder ? '• ' + sp.favOrder : ''}`.trim(),
        tab: 'vault',
        searchText: `${sp.name} ${sp.type || ''} ${sp.favOrder || ''} ${sp.notes || ''}`.toLowerCase()
      });
    });
    (s.inspirations || []).forEach((insp) => {
      results.push({
        type: 'إلهام محفوظ ✨',
        title: insp.title,
        sub: insp.category || 'خزنة الإلهام',
        tab: 'vault',
        searchText: `${insp.title} ${insp.category || ''}`.toLowerCase()
      });
    });

    // 7. Appointments
    ((s.fitness && s.fitness.appointments) || []).forEach((a) => {
      results.push({
        type: 'موعد 📅',
        title: a.title,
        sub: a.date || '',
        tab: 'fitness',
        searchText: `${a.title} ${a.date || ''}`.toLowerCase()
      });
    });

    return results;
  };

  const renderQuickSearchResults = (query = '') => {
    const box = $('#quickSearchResults');
    if (!box) return;
    const q = String(query || '').trim().toLowerCase();
    const index = buildSearchIndex();
    const matches = q ? index.filter((item) => item.searchText.includes(q)).slice(0, 20) : index.slice(0, 10);

    if (!matches.length) {
      box.innerHTML = `<div class="glass-card-inner text-muted" style="text-align:center; padding:18px;">لا توجد نتائج مطابقة لـ "${escapeHtml(query)}" 🔍</div>`;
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
  // Built-in Live Timers (Core Goals + Random 10-Min Step)
  // =========================================================================
  let activeGoalTimer = null;
  App.activeGoalTimer = null;
  App.activeGoalId = null;
  App.activeGoalSeconds = 0;

  const startGoalTimer = (goalId, minutes) => {
    if (activeGoalTimer) clearInterval(activeGoalTimer);
    App.activeGoalId = goalId;
    App.activeGoalSeconds = minutes * 60;

    activeGoalTimer = setInterval(() => {
      App.activeGoalSeconds--;
      const el = document.querySelector(`[data-timer-for="${goalId}"]`);
      if (el) el.textContent = formatTimer(Math.max(0, App.activeGoalSeconds));

      if (App.activeGoalSeconds <= 0) {
        clearInterval(activeGoalTimer);
        activeGoalTimer = null;
        App.activeGoalTimer = null;
        const g = App.state.coreGoals.find((x) => x.id === goalId);
        if (g && !g.done) {
          g.done = true;
          App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 8);
          saveState();
        }
        burstSparkles();
        showToast('✨ أحسنتِ! انتهى المؤقت وتم احتساب إنجازكِ!');
        renderAll();
      }
    }, 1000);
    App.activeGoalTimer = activeGoalTimer;
    if (App.renderPlanner) App.renderPlanner();
    showToast(`⏱️ بدأ مؤقت ${minutes} دقيقة — خطوة رائعة!`);
  };
  App.startGoalTimer = startGoalTimer;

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
  };
  App.renderAll = renderAll;

  // =========================================================================
  // Core Event Bindings
  // =========================================================================
  const bindCoreEvents = () => {
    // Dual Theme Switcher
    if ($('#themeToggleBtn')) {
      $('#themeToggleBtn').addEventListener('click', () => {
        App.state.theme = App.state.theme === 'pastel' ? 'victorian' : 'pastel';
        saveState();
        applyTheme();
        showToast(App.state.theme === 'victorian' ? '🌙 تم تفعيل الوضع الليلي الفيكتوري' : '☀️ تم تفعيل الوضع النهاري الباستيل');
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

    // Weekly Mode Switcher
    $$('[data-weekmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.weekMode = btn.dataset.weekmode;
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

    // Focus Mode
    const toggleFocusMode = () => {
      App.state.focusMode = !App.state.focusMode;
      saveState();
      applyModes();
      showToast(App.state.focusMode ? '🎯 تم تفعيل وضع التركيز — المهام المتبقية لليوم فقط!' : '✨ تم إغلاق وضع التركيز وعرض كل الأقسام.');
    };
    if ($('#focusModeBtn')) $('#focusModeBtn').addEventListener('click', toggleFocusMode);
    if ($('#exitFocusModeBtn')) $('#exitFocusModeBtn').addEventListener('click', toggleFocusMode);

    // Tabs Navigation & Quick Jumps
    $$('.nav-tab').forEach((tab) => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    $$('[data-goto]').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.goto)));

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
        showToast('⏱️ انطلقنا! 10 دقائق فقط وتنتهي الخطوة!');
        randomTimerInterval = setInterval(() => {
          randomSeconds--;
          if ($('#randomTimerDisplay')) $('#randomTimerDisplay').textContent = formatTimer(Math.max(0, randomSeconds));
          if (randomSeconds <= 0) {
            clearInterval(randomTimerInterval);
            burstSparkles();
            showToast('🎉 رائعة! أنجزتِ خطوة الـ 10 دقائق!');
          }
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
    const buildMealsGeminiPrompt = () => {
      const pe = App.state.kitchen.pickyEater || {};
      const isHaramItem = (itemName) =>
        window.AuraSpiritual && typeof window.AuraSpiritual.isFiqhHaramFood === 'function'
          ? window.AuraSpiritual.isFiqhHaramFood(itemName).isHaram
          : false;
      const fiqhRule =
        (window.AuraSpiritual && window.AuraSpiritual.JAFARI_FIQH_GEMINI_RULE) ||
        'الالتزام التام بأحكام الفقه الجعفري في الطعام: يُسمح من البحريات بالأسماك ذات الفلس والروبيان فقط، ويُمنع الحبار والسلطعون والمحار والطحال والكلى والجيلاتين غير النباتي والفانيليا الكحولية';

      const dislikedStr = (pe.disliked || []).join('، ') || 'لا يوجد';
      const sensitiveStr = (pe.sensitive || []).join('، ') || 'لا يوجد';
      const conditionalStr =
        (pe.conditional || [])
          .filter((c) => !isHaramItem(typeof c === 'string' ? c : c.name))
          .map((c) => (typeof c === 'string' ? c : c.condition ? `${c.name} (${c.condition})` : c.name))
          .join('، ') || 'لا يوجد';
      const neutralStr = (pe.neutral || []).filter((x) => !isHaramItem(x)).join('، ') || 'لا يوجد';
      const lovedStr = (pe.loved || []).filter((x) => !isHaramItem(x)).join('، ') || 'لا يوجد';
      const unknownStr = (pe.unknown || []).join('، ');
      const addictedStr = (pe.addicted || []).filter((x) => !isHaramItem(x)).join('، ') || 'لا يوجد';
      const safeFavDishes = (App.state.kitchen.favDishes || []).filter((x) => !isHaramItem(x));
      const unknownExclusionLine = unknownStr
        ? `\nأكلات لم أجربها بعد (استبعدها من اقتراحات الوجبات الأساسية): ${unknownStr}`
        : '';
      return `اقترح لي 5 أطباق عالمية صحية ولذيذة بالصور والخطوات المختصرة بناءً على جدولي وبصمتي الغذائية:\n⚖️ شرط فقهي إلزامي: ${fiqhRule}.\nجدولي: ${App.state.kitchen.myMeals}\nجدول زوجي: ${App.state.kitchen.husbandMeals}\nأكلات تتعبني / أتحسس منها (ممنوعة صحياً — يجب استبعادها تماماً): ${sensitiveStr}\nأكلات ممنوعة / أكرهها (تجنبها تماماً): ${dislikedStr}${unknownExclusionLine}\nأكلات مقبولة بشروط (التزم بالطريقة المحددة): ${conditionalStr}\nأكلات عادية ومقبولة (خيارات إضافية متاحة لتنويع جدول الوجبات): ${neutralStr}\nأكلات أحبها (خيارات أساسية مفضلة لبناء جدول وجباتي): ${lovedStr}\nأكلات أدمن عليها: ${addictedStr}\nأطباقنا المفضلة: ${safeFavDishes.join('، ') || 'لا يوجد'}`;
    };

    if ($('#aiSuggestDishesBtn')) {
      $('#aiSuggestDishesBtn').addEventListener('click', () => {
        triggerGoogleAI(buildMealsGeminiPrompt(), 'اقتراح أطباق عالمية');
      });
    }

    if ($('#sendPlanToGeminiBtn')) {
      $('#sendPlanToGeminiBtn').addEventListener('click', () => {
        triggerGoogleAI(buildMealsGeminiPrompt(), 'إرسال خطة الوجبات وبصمتي إلى Gemini');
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
        const latestStep = App.state.stepScores[App.state.stepScores.length - 1];
        const latestIb = App.state.fitness.inbody[App.state.fitness.inbody.length - 1];
        const prompt = `حلّل تقريري الأسبوعي في تطبيق AuraFlow واعطني نصائح لطيفة وعملية للأسبوع القادم:\n- التقدم الأسبوعي: ${App.state.weeklyPoints}% (السلسلة: ${App.state.streak} أيام)\n- الماء اليوم: ${App.state.kitchen.waterMl || 0} مل من هدف ${App.state.kitchen.waterGoalMl || 2500} مل\n- آخر درجة STEP: ${latestStep ? `استماع ${latestStep.listening}، قراءة ${latestStep.reading}، قواعد ${latestStep.grammar}` : 'غير مسجلة'}\n- الادخار الحالي: ${App.state.finance.savingsBalance} ر.س من هدف ${App.state.finance.savingsGoal} ر.س\n- آخر قياس InBody: ${latestIb ? `الوزن ${latestIb.weight}kg، العضلات ${latestIb.smm}، الدهون ${latestIb.pbf}%` : 'غير مسجل'}\n- ساعات النوم: ${App.state.fitness.sleepHours} ساعة، الخطوات: ${App.state.fitness.dailySteps}`;
        triggerGoogleAI(prompt, 'تقرير الأسبوع الشامل');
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

  App.init = () => {
    // Greeting Date
    try {
      const dateFmt = new Intl.DateTimeFormat('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
      if ($('#todayGreeting')) {
        $('#todayGreeting').textContent = `${dateFmt} — مساحتك اللطيفة للتوازن والإنجاز بهدوء ✨`;
      }
    } catch (err) {
      console.warn('Greeting date error:', err);
    }

    try {
      bindCoreEvents();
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

    // External API fetches wrapped safely so UI never blocks or crashes offline
    try {
      if (App.fetchHealthFromSupabase) {
        Promise.resolve(App.fetchHealthFromSupabase(false)).catch((err) => console.warn('Supabase sync failed:', err));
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
