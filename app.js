/* ==========================================================================
   AuraFlow — Interactive Personal Dashboard Logic
   LocalStorage Persistence • JSON Backup • Dual Themes • Charts • PWA
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'auraflow_state_v2';

  const todayISO = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const defaultState = () => ({
    theme: 'pastel', // 'pastel' | 'victorian'
    weekMode: 'achievement', // 'achievement' | 'husband'
    energy: 'medium', // 'low' | 'medium' | 'high'
    restDay: false,
    focusMode: false,
    streak: 0,
    weeklyPoints: 0, // out of 100 (70% unlocks weekend voucher)

    // 4 Core Goals (2-tier: Normal 15/20m vs Lazy 2m) — clean unchecked template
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

    // Quick Ideas (clean)
    ideas: [],

    // Win Jar (clean)
    wins: [],

    // Career: STEP & Doroob (clean)
    stepScores: [],
    courses: [],
    certificates: [],

    // Home & 6-Month Kitten (Pre-Arrival Prep Mode + Daily Care)
    catArrived: false,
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

    // Finance: Dual Wallet (SAR) & Reverse Tamara (4-Month Pre-Saving) — clean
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

    // Kitchen, Dessert, Smart Hydration & Groceries (clean)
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
      pickyEater: {
        disliked: [],
        addicted: [],
        challenge: [],
        produceChallenge: [],
        bonusPointsEarned: 0
      },
      sourdough: {
        activeSubtab: 'bakery', // 'bakery' | 'pantry'
        location: 'fridge', // 'fridge' | 'counter'
        counterIntervalHours: 12, // 12 | 24
        lastFedAt: '', // ISO string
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
        proteinLogsByDay: {}, // { 'YYYY-MM-DD': [{ id, type, label, time }] }
        recipes: [] // [{ id, name, ingredients, notes }]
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

    // Feminine Health, Supplements, Therapeutic Skincare & Renewals (clean)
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

    // Fitness, InBody & Appointments (clean)
    fitness: {
      workouts: [
        { id: 'w1', name: 'Yoga للمرونة والاسترخاء 🧘‍♀️', done: false },
        { id: 'w2', name: 'Lower Body (متوافق مع Planfit)', done: false },
        { id: 'w3', name: 'تمارين لطيفة للاستعداد للحمل 🌸', done: false },
        { id: 'w4', name: 'مشي هادئ 30 دقيقة 🚶‍♀️', done: false },
        { id: 'w5', name: 'يوم راحة (Off Day) 🐼', done: false }
      ],
      sleepHours: 0,
      dailySteps: 0,
      healthHistory: [],
      weeklyChartMetric: 'steps',
      inbody: [],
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

    // Tasks moved from Inspiration Vault to Today's Schedule (clean)
    dailyMovedTasks: [],

    // Inspiration Vault (clean)
    inspirations: [],

    // My Spots & Reviews (clean)
    spots: [],

    // Triple Calendar (Ja'fari offset), Daily Spiritual Tasbih & 5 Daily Prayers
    spiritual: {
      jafariOffset: 0,
      tasbihDate: '',
      tasbihCount: 0,
      readerFontRem: 1.18,
      prayersDoneByDay: {}
    },

    // Smart Task Recurrence & Husband Presence Days (0=Sun..6=Sat; Fri & Sat default)
    husbandDays: [5, 6],
    smartTasks: []
  });

  // Load & save via Cloud-Ready AuraSync layer
  let state = window.AuraSync ? window.AuraSync.loadLocal(defaultState) : defaultState();

  const saveState = () => {
    if (window.AuraSync) {
      window.AuraSync.saveLocal(state);
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        console.warn('LocalStorage save failed:', e);
      }
    }
  };

  // =========================================================================
  // Helpers: Toast, Sparkles, Modals, Formatting
  // =========================================================================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const showToast = (msg) => {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(() => el.remove(), 260);
    }, 3100);
  };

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

  const openModal = (id) => {
    const m = document.getElementById(id);
    if (m) m.classList.add('open');
  };
  const closeModal = (id) => {
    const m = document.getElementById(id);
    if (m) m.classList.remove('open');
  };

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const daysUntil = (isoDate) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(isoDate + 'T00:00:00');
    return Math.round((target - now) / (1000 * 3600 * 24));
  };

  // =========================================================================
  // Theme, Weekly Mode, Energy, Rest Day & Navigation
  // =========================================================================
  const applyTheme = () => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const isVic = state.theme === 'victorian';
    $('#themeToggleIcon').textContent = isVic ? '🌙' : '☀️';
    $('#themeToggleLabel').textContent = isVic ? 'ليلي فيكتوري' : 'نهاري باستيل';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isVic ? '#0F1E2E' : '#FDFBF7');
  };

  const applyModes = () => {
    const isHusband = state.weekMode === 'husband';
    const isFocus = Boolean(state.focusMode);
    document.body.classList.toggle('husband-mode', isHusband);
    document.body.classList.toggle('rest-day-mode', state.restDay);
    document.body.classList.toggle('focus-mode', isFocus);

    $('#modeAchievementBtn').classList.toggle('active', !isHusband);
    $('#modeHusbandBtn').classList.toggle('active', isHusband);
    $('#husbandModeBanner').classList.toggle('visible', isHusband);

    $('#restDayBtn').classList.toggle('active-state', state.restDay);
    $('#restDayBanner').classList.toggle('visible', state.restDay);

    if ($('#focusModeBtn')) $('#focusModeBtn').classList.toggle('active-state', isFocus);
    if ($('#focusModeBanner')) $('#focusModeBanner').classList.toggle('visible', isFocus);

    $$('.energy-btn').forEach((btn) => {
      btn.classList.toggle('active-state', btn.dataset.energy === state.energy);
    });

    // If current tab is hidden in husband mode, jump to overview
    if (isHusband && $('#tab-career').classList.contains('active')) {
      switchTab('overview');
    }

    // Update dessert allowance mode text
    $('#dessertModeLabel').textContent = isHusband
      ? '🍰 الويكند: حلى مفتوح وممتع بدون أي تأنيب!'
      : '🌿 أيام الأسبوع: بديل حلى صحي ولذيذ';
  };

  const addToGroceries = (text, owner = 'mine') => {
    const clean = String(text || '').trim();
    if (!clean) return;
    state.kitchen.groceries = state.kitchen.groceries || [];
    state.kitchen.groceries.unshift({ id: Date.now() + Math.random(), text: clean, owner, done: false });
    saveState();
    renderKitchen();
    showToast(`🛒 تمت إضافة "${clean}" إلى قائمة المقاضي الذكية!`);
  };

  const switchTab = (tabName) => {
    $$('.nav-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tabName));
    $$('.section-view').forEach((s) => s.classList.toggle('active', s.id === `tab-${tabName}`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // =========================================================================
  // Built-in Live Timers (Core Goals + Random 10-Min Step)
  // =========================================================================
  let activeGoalTimer = null;
  let activeGoalId = null;
  let activeGoalSeconds = 0;

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const startGoalTimer = (goalId, minutes) => {
    if (activeGoalTimer) clearInterval(activeGoalTimer);
    activeGoalId = goalId;
    activeGoalSeconds = minutes * 60;
    renderPlanner();
    showToast(`⏱️ بدأ مؤقت ${minutes} دقيقة — خطوة رائعة!`);

    activeGoalTimer = setInterval(() => {
      activeGoalSeconds--;
      const el = document.querySelector(`[data-timer-for="${goalId}"]`);
      if (el) el.textContent = formatTimer(Math.max(0, activeGoalSeconds));

      if (activeGoalSeconds <= 0) {
        clearInterval(activeGoalTimer);
        activeGoalTimer = null;
        const g = state.coreGoals.find((x) => x.id === goalId);
        if (g && !g.done) {
          g.done = true;
          state.weeklyPoints = Math.min(100, state.weeklyPoints + 8);
          saveState();
        }
        burstSparkles();
        showToast('✨ أحسنتِ! انتهى المؤقت وتم احتساب إنجازكِ!');
        renderAll();
      }
    }, 1000);
  };

  // =========================================================================
  // Date Night & Me-Time Deck
  // =========================================================================
  const decks = {
    solo: [
      'قراءة فصلين من مانهوا مفضلة مع كوب شاي نعناع دافئ 🌙🍵',
      'جلسة ماسك للوجه + موسيقى هادئة وشمعة عطرية 🕯️🌸',
      'تجربة وصفة مشروب بارد جديد وتزيينه بكوب زجاجي 🧋✨',
      'مشي هادئ 15 دقيقة مع بودكاست ملهم 🎧🌿',
      'تلوين أو تخطيط فكرة شمعة جديدة لمتجرك بهدوء 🎨🕯️'
    ],
    couple: [
      'ليلة فيلم مع فشار وحلى الويكند المفضل 🎬🍿',
      'جولة قهوة مسائية هادئة بالسيارة وسوالف لطيفة ☕🚗',
      'طبخ طبق عالمي جديد معاً في المطبخ وتقييمه من 10 🍽️❤️',
      'لعبة ورق أو أسئلة لطيفة بدون جوالات لمدة ساعة 🃏🤍',
      'نزهة خفيفة وقت الغروب + آيس كريم 🍦🌅'
    ]
  };
  let currentDeckMode = 'solo';

  const drawFromDeck = (mode) => {
    const list = decks[mode];
    const pick = list[Math.floor(Math.random() * list.length)];
    $('#deckCardResult').textContent = pick;
    $('#overviewCardDrawBox').textContent = pick;
    burstSparkles();
  };

  // =========================================================================
  // Random 10-Min Step Picker
  // =========================================================================
  let randomTimerInterval = null;
  let randomSeconds = 600;

  const getCandidateSteps = () => {
    const pool = [];
    state.coreGoals.forEach((g) => {
      if (!g.done && !(state.weekMode === 'husband' && g.workOnly)) {
        pool.push(`${g.title}: ${g.normalDesc}`);
      }
    });
    state.dailyCatHome.forEach((c) => {
      if (!c.done) pool.push(`البيت وقطتي: ${c.text}`);
    });
    (state.dailyMovedTasks || []).forEach((t) => {
      if (!t.done) pool.push(`من خزنة الإلهام: ${t.title}`);
    });
    if (pool.length === 0) {
      pool.push('اشربي كوب ماء + رتّبي ركناً صغيراً حولك لمدة 10 دقائق ✨');
      pool.push('اكتبي إنجازاً صغيراً في خزنة الامتنان وتنفّسي بعمق 🐼');
    }
    return pool;
  };

  const rollRandomStep = () => {
    const pool = getCandidateSteps();
    const pick = pool[Math.floor(Math.random() * pool.length)];
    $('#randomStepText').textContent = pick;
    if (randomTimerInterval) clearInterval(randomTimerInterval);
    randomSeconds = 600;
    $('#randomTimerDisplay').textContent = '10:00';
  };

  // =========================================================================
  // RENDER FUNCTIONS
  // =========================================================================
  const renderOverview = () => {
    // Weekly ring & progress
    const pct = Math.min(100, Math.max(0, state.weeklyPoints));
    const dashOffset = 245 - (245 * pct) / 100;
    $('#overviewWeekRing').style.strokeDashoffset = dashOffset;
    $('#overviewWeekPct').textContent = `${pct}%`;
    $('#overviewWeekBar').style.width = `${pct}%`;
    $('#streakBadge').textContent = `🔥 سلسلة ${state.streak} أيام`;

    const visibleGoals = state.coreGoals.filter((g) => !(state.weekMode === 'husband' && g.workOnly));
    const doneCount = visibleGoals.filter((g) => g.done).length;
    $('#overviewTodayCount').textContent = `${doneCount} / ${visibleGoals.length} أهداف`;

    const unlocked = pct >= 70;
    $('#weekendVoucherBox').innerHTML = unlocked
      ? '🎉 <strong class="text-gold">مبروك! قسيمة مكافأة نهاية الأسبوع مفتوحة 🎁</strong> — استمتعي بمكافأتكِ المستحقة!'
      : `🎁 متبقي <strong>${70 - pct}%</strong> فقط للوصول إلى 70% وفتح قسيمة مكافأة نهاية الأسبوع!`;

    // Water overview (Smart Hydration ml / L)
    const wMl = Number(state.kitchen.waterMl) || 0;
    const wGoal = Math.max(200, Number(state.kitchen.waterGoalMl) || 2500);
    const wPct = Math.min(100, Math.round((wMl / wGoal) * 100));
    const goalText = wGoal >= 1000 ? `${(wGoal / 1000).toFixed(2).replace(/\.00$/, '')} لتر` : `${wGoal} مل`;
    if ($('#overviewWaterGoalSub')) $('#overviewWaterGoalSub').textContent = `الهدف: ${goalText}`;
    $('#overviewWaterText').textContent = wMl >= 1000 ? `${(wMl / 1000).toFixed(2)} لتر` : `${wMl} مل`;
    $('#overviewWaterPct').textContent = `${wPct}%`;
    $('#overviewWaterLevel').style.height = `${wPct}%`;
    const firstPreset = (state.kitchen.waterPresets && state.kitchen.waterPresets[0]) || { icon: '🥛', ml: 250 };
    if ($('#quickAddWaterBtn')) $('#quickAddWaterBtn').textContent = `+ ${firstPreset.ml} مل ${firstPreset.icon}`;

    // Cat overview: Pre-Arrival Prep Mode vs Daily Care Mode
    const catArrived = Boolean(state.catArrived);
    if (!Array.isArray(state.catPrepChecklist)) {
      state.catPrepChecklist = defaultState().catPrepChecklist;
    }
    if ($('#overviewCatCardTitle')) {
      $('#overviewCatCardTitle').textContent = catArrived ? 'قطتي الصغيرة (6 شهور) 🐱' : 'بانتظار استلام قطتي 🐱';
    }
    if ($('#overviewCatCardSub')) {
      $('#overviewCatCardSub').textContent = catArrived ? 'العناية اليومية والمنزل' : 'وضع التجهيز والاستعداد';
    }
    if ($('#overviewToggleCatModeBtn')) {
      $('#overviewToggleCatModeBtn').textContent = catArrived
        ? '🐱 قطتي وصلت (تبديل للتجهيز)'
        : '⏳ بانتظار استلام قطتي (تفعيل الوصول)';
    }
    const ovCatCd = $('#overviewCatCountdownBadge');
    if (ovCatCd) {
      if (!catArrived && state.catExpectedDate) {
        const remDays = daysUntil(state.catExpectedDate);
        ovCatCd.classList.remove('hidden');
        ovCatCd.textContent =
          remDays > 0
            ? `باقي ${remDays} يوم على وصول قطتي 🐱`
            : remDays === 0
              ? '🎉 اليوم يوم وصول قطتي!'
              : '🐱 حان وقت استقبال قطتي!';
      } else {
        ovCatCd.classList.add('hidden');
      }
    }

    if (catArrived) {
      $('#overviewCatSummary').innerHTML = state.dailyCatHome
        .map(
          (item) => `
      <div class="check-item ${item.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-cat="${item.id}">
          <span class="custom-check">${item.done ? '✓' : ''}</span>
          <span class="check-text" style="font-size:0.84rem;">${escapeHtml(item.text)}</span>
        </div>
      </div>`
        )
        .join('');
    } else {
      $('#overviewCatSummary').innerHTML = state.catPrepChecklist
        .slice(0, 5)
        .map(
          (item) => `
      <div class="check-item ${item.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-catprep="${item.id}">
          <span class="custom-check">${item.done ? '✓' : ''}</span>
          <span class="check-text" style="font-size:0.84rem;">${escapeHtml(item.text)}</span>
        </div>
      </div>`
        )
        .join('');
    }

    // Automatic Health Summary Card (iPhone & Supabase)
    const stepsVal = Number(state.fitness.dailySteps) || 0;
    const sleepVal = Number(state.fitness.sleepHours) || 0;
    if ($('#overviewHealthStepsVal')) {
      $('#overviewHealthStepsVal').textContent = `${stepsVal.toLocaleString('ar-SA')} خطوة`;
    }
    if ($('#overviewHealthWaterVal')) {
      $('#overviewHealthWaterVal').textContent = wMl >= 1000 ? `${(wMl / 1000).toFixed(2)} لتر` : `${wMl} مل`;
    }
    if ($('#overviewHealthSleepVal')) {
      $('#overviewHealthSleepVal').textContent = `${sleepVal} ساعة`;
    }

    // Smart Evening Summary Card (auto-visible after 6:00 PM)
    const eveningCard = $('#eveningSummaryCard');
    const eveningStats = $('#eveningSummaryStats');
    if (eveningCard && eveningStats) {
      const hour = new Date().getHours();
      const showEvening = hour >= 18;
      eveningCard.classList.toggle('hidden', !showEvening);
      if (showEvening) {
        const tasbihToday = (state.spiritual && state.spiritual.tasbihCount) || 0;
        eveningStats.innerHTML = `
          <span class="badge badge-sky">👟 الخطوات: ${stepsVal.toLocaleString('ar-SA')}</span>
          <span class="badge badge-mint">💧 الماء: ${wMl >= 1000 ? (wMl / 1000).toFixed(2) + ' لتر' : wMl + ' مل'}</span>
          <span class="badge badge-gold">🎯 الأهداف: ${doneCount} / ${visibleGoals.length}</span>
          <span class="badge badge-plum">📿 التسبيحات: ${tasbihToday}</span>
        `;
      }
    }

    // Dynamic Overview: move completed daily cards to bottom "منجزات اليوم" section
    const activeGrid = $('#overviewActiveGrid');
    const completedSection = $('#overviewCompletedSection');
    const completedGrid = $('#overviewCompletedGrid');
    if (activeGrid && completedSection && completedGrid) {
      const goalsDone = visibleGoals.length > 0 && doneCount === visibleGoals.length;
      const waterDone = wMl >= wGoal;
      const catList = catArrived ? state.dailyCatHome : state.catPrepChecklist;
      const catDone = Array.isArray(catList) && catList.length > 0 && catList.every((x) => x.done);

      const dynamicMap = [
        { el: $('#overviewGoalsCard'), badge: $('#overviewGoalsDoneBadge'), done: goalsDone },
        { el: $('#overviewWaterCard'), badge: $('#overviewWaterDoneBadge'), done: waterDone },
        { el: $('#overviewCatCard'), badge: $('#overviewCatDoneBadge'), done: catDone }
      ];

      const anchorCard = activeGrid.querySelector('.focus-secondary') || null;
      let completedCount = 0;

      dynamicMap.forEach(({ el, badge, done }) => {
        if (!el) return;
        if (badge) badge.classList.toggle('hidden', !done);
        el.classList.toggle('overview-card-completed', done);
        if (done) {
          completedCount++;
          if (el.parentElement !== completedGrid) {
            completedGrid.appendChild(el);
          }
        } else if (el.parentElement !== activeGrid) {
          if (anchorCard && anchorCard.parentElement === activeGrid) {
            activeGrid.insertBefore(el, anchorCard);
          } else {
            activeGrid.appendChild(el);
          }
        }
      });

      completedSection.classList.toggle('hidden', completedCount === 0);
      if ($('#overviewCompletedCountText')) {
        $('#overviewCompletedCountText').textContent = `${completedCount} بطاقات مكتملة اليوم ✨`;
      }
    }

    // Dual wallet snapshot
    $('#overviewSavingsVal').textContent = `${state.finance.savingsBalance.toLocaleString('ar-SA')} ر.س`;
    $('#overviewTreatVal').textContent = `${state.finance.treatBalance.toLocaleString('ar-SA')} ر.س`;
    $('#overviewHomeWalletVal').textContent = `${state.finance.homeWalletBalance.toLocaleString('ar-SA')} ر.س`;
    const noSpendDays = Object.values(state.finance.spendingByDay).filter((v) => Number(v) === 0).length;
    $('#overviewNoSpendVal').textContent = `${noSpendDays} يوم`;

    // Upcoming appointments
    const sortedAppts = [...state.fitness.appointments].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
    $('#overviewUpcomingList').innerHTML = sortedAppts.length
      ? sortedAppts
          .map((a) => {
            const d = daysUntil(a.date);
            const badge = d === 0 ? 'اليوم!' : d > 0 ? `بعد ${d} يوم` : `منذ ${Math.abs(d)} يوم`;
            return `<div class="appt-item cat-${a.category}">
              <span style="font-size:0.85rem;font-weight:600;">${escapeHtml(a.title)}</span>
              <span class="badge">${badge}</span>
            </div>`;
          })
          .join('')
      : '<p class="text-muted">لا توجد مواعيد قريبة حالياً.</p>';

    // Ideas preview
    $('#ideasListPreview').innerHTML = state.ideas.length
      ? state.ideas
          .map(
            (idea) => `
        <span class="badge" style="padding:7px 12px; gap:8px;">
          <strong>[${escapeHtml(idea.category)}]</strong> ${escapeHtml(idea.text)}
          <button type="button" data-del-idea="${idea.id}" style="background:none;border:none;color:inherit;cursor:pointer;font-weight:700;">✕</button>
        </span>`
          )
          .join('')
      : '<span class="text-muted">اضغطي (+ فكرة سريعة) لتدوين أفكارك العابرة.</span>';

    // Wardrobe & Makeup Shopping/Renewal summary
    const wardBadge = $('#overviewWardrobeSummary');
    const shopRenewBox = $('#overviewShopRenewBox');
    if (state.wardrobe) {
      const renewals = (state.wardrobe.shoppingRenewals || []).filter((r) => !r.purchased);
      const pendingAudit = (state.wardrobe.closetAudit || []).filter((x) => !x.done).length;
      if (wardBadge) {
        wardBadge.textContent = `${renewals.length} موعد شراء • ${pendingAudit} للجرد`;
      }
      if (shopRenewBox) {
        const sorted = [...renewals].sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31'));
        const next = sorted[0];
        if (next) {
          const d = next.date ? daysUntil(next.date) : null;
          const cd = d === null ? 'قريباً' : d === 0 ? 'اليوم!' : d > 0 ? `بعد ${d} يوم` : `حان وقت التجديد ✨`;
          shopRenewBox.innerHTML = `
            <div class="flex-between">
              <div>
                <strong>🛍️ ${escapeHtml(next.name)}</strong>
                <div class="text-muted" style="font-size:0.8rem;">${escapeHtml(next.category)}${next.note ? ` • ${escapeHtml(next.note)}` : ''}</div>
              </div>
              <span class="badge badge-gold">${cd}</span>
            </div>`;
        } else {
          shopRenewBox.textContent = 'لا توجد مواعيد شراء أو تجديد قريبة بعد — أضيفي أول عنصر من قسم الملابس والمكياج 🛍️';
        }
      }
    }
  };

  const renderPlanner = () => {
    const grid = $('#coreGoalsGrid');
    grid.innerHTML = state.coreGoals
      .map((g) => {
        const isRunning = activeGoalId === g.id && activeGoalTimer;
        return `
      <div class="goal-card ${g.done ? 'done' : ''} ${g.workOnly ? 'work-only rest-deferrable' : ''}">
        <div class="goal-card-top">
          <div>
            <strong>${escapeHtml(g.title)}</strong>
            <p class="text-muted" style="margin-top:3px;">${escapeHtml(g.normalDesc)}</p>
          </div>
          <button type="button" class="btn btn-sm ${g.done ? 'btn-mint' : ''}" data-toggle-goal="${g.id}">
            ${g.done ? '✓ أُنجز' : 'إتمام'}
          </button>
        </div>

        <div class="text-muted" style="font-size:0.78rem; padding:6px 10px; border-radius:10px; background:var(--glass-bg-soft);">
          🐼 ${escapeHtml(g.lazyDesc)}
        </div>

        <div class="goal-tier-row flex-between">
          <div class="flex-gap">
            <button type="button" class="btn btn-sm btn-gold" data-start-timer="${g.id}" data-mins="${g.normalMin}">
              ⏱️ عادي (${g.normalMin} د)
            </button>
            <button type="button" class="btn btn-sm btn-mint" data-start-timer="${g.id}" data-mins="2">
              🐼 نسخة الكسل (2 د)
            </button>
          </div>
          ${isRunning ? `<span class="timer-pill" data-timer-for="${g.id}">${formatTimer(activeGoalSeconds)}</span>` : ''}
        </div>
      </div>`;
      })
      .join('');

    const pct = Math.min(100, state.weeklyPoints);
    $('#plannerWeekPct').textContent = `${pct}%`;
    $('#plannerWeekBar').style.width = `${pct}%`;
    $('#plannerVoucherStatus').textContent =
      pct >= 70
        ? '🎁 مبروك! وصلتِ إلى 70%+ وتم فتح قسيمة مكافأة نهاية الأسبوع!'
        : `تبقى ${70 - pct}% للوصول إلى قسيمة مكافأة نهاية الأسبوع 🎁`;

    // Moved Inspiration Tasks for Today
    const movedList = $('#dailyMovedTasksList');
    if (movedList) {
      const tasks = state.dailyMovedTasks || [];
      movedList.innerHTML = tasks.length
        ? tasks
            .map(
              (t) => `
          <div class="check-item ${t.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-moved="${t.id}">
              <span class="custom-check">${t.done ? '✓' : ''}</span>
              <div>
                <span class="check-text"><strong>${escapeHtml(t.title)}</strong></span>
                <span class="badge badge-plum" style="margin-right:6px;">${escapeHtml(t.category)}</span>
              </div>
            </div>
            <div class="flex-gap">
              ${t.url ? `<a href="${escapeHtml(t.url)}" target="_blank" rel="noopener" class="btn btn-sm btn-sky">فتح الرابط ↗</a>` : ''}
              <button type="button" class="btn btn-sm" data-del-moved="${t.id}">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted">لا توجد مهام منقولة اليوم بعد — يمكنكِ اختيار أي فيديو أو روتين من خزنة الإلهام والضغط على "نقل إلى مهام اليوم ⚡".</p>';
    }

    // Win Jar
    $('#winJarList').innerHTML = state.wins
      .slice()
      .reverse()
      .map(
        (w) => `
      <span class="badge badge-peach" style="padding:6px 12px;">
        ✨ ${escapeHtml(w.text)}
      </span>`
      )
      .join('');

    renderArtStudio();
  };

  // =========================================================================
  // Art & DIY Crafts Studio (5-Min Warmup + Gallery & Skill Tracker)
  // =========================================================================
  const ART_WARMUP_CHALLENGES = [
    {
      category: 'رسم ✏️',
      text: 'تخطيط بسيط (سكتش سريع) لكوب قهوتكِ أو أي غرض قريب منكِ في 5 دقائق',
      tip: 'نصيحة لطيفة: لا تستخدمي المسّاحة، الهدف فقط كسر رهبة الصفحة البيضاء.'
    },
    {
      category: 'رسم ✏️',
      text: 'تظليل دائرة بسيطة بقلم رصاص لإعادة الإحساس بالظل والنور تدريجياً',
      tip: 'ابدئي بضغط خفيف جداً ثم زيدي التظليل في الجهة المعاكسة للضوء.'
    },
    {
      category: 'رسم ✏️',
      text: 'رسم عين واحدة أو ملامح بسيطة بخطوط ناعمة ومسترخية',
      tip: 'لا تبحثي عن المثالية — كل خط ترسمينه يعيد ذاكرة يدكِ الفنية.'
    },
    {
      category: 'رسم ✏️',
      text: 'رسم ورقة شجر أو وردة صغيرة بخط واحد متصل دون رفع القلم',
      tip: 'تمرين ممتاز لمرونة اليد وتخفيف التوتر الإبداعي.'
    },
    {
      category: 'أعمال يدوية 🧶',
      text: 'لمسة يدوية خفيفة: 5 غرز كروشيه، تنسيق خرز، أو طيّ ورقة أوريغامي صغيرة',
      tip: '5 دقائق فقط كافية لتشعري بمتعة الإنجاز اليدوي.'
    },
    {
      category: 'رسم ✏️',
      text: 'خربشة أنماط وزخارف عشوائية (Doodles) داخل مربع صغير في دفتركِ',
      tip: 'دعي القلم يتحرك بحرية بدون تخطيط مسبق.'
    },
    {
      category: 'تلوين 🎨',
      text: 'اختيار لونين مريحين وتجربة دمجهما على ورقة جانبية بهدوء',
      tip: 'استمتعي بتدرج الألوان بدون الحاجة لرسم لوحة كاملة.'
    },
    {
      category: 'رسم ✏️',
      text: 'رسم سكتش لطيف لقطتكِ الصغيرة بـ 5 خطوط بسيطة فقط 🐱',
      tip: 'الأشكال البسيطة (دوائر ومثلثات) تصنع أجمل الرسومات العفوية.'
    },
    {
      category: 'أعمال يدوية 🧶',
      text: 'ترتيب زاوية أدواتكِ الفنية واختيار خامة واحدة للمشروع القادم',
      tip: 'تجهيز الأدوات خطوة ذكية تشجعكِ على البدء لاحقاً.'
    },
    {
      category: 'رسم ✏️',
      text: 'رسم سحابة وهلال بسيط مع تظليل خفيف حولهما 🌙',
      tip: 'تنفسي بعمق واستمتعي بـ 5 دقائق لنفسكِ فقط.'
    }
  ];

  const ART_SKILL_LEVELS = ['بداية هادئة 🌱', 'استعادة الثقة ✨', 'تطور ملحوظ 🖌️', 'مهارة متقدمة 🎨', 'إتقان وشغف 🌟'];
  const ART_STATUS_META = {
    idea: { label: 'فكرة 💡', badge: 'badge-sky', next: 'in_progress' },
    in_progress: { label: 'قيد التنفيذ 🖌️', badge: 'badge-gold', next: 'done' },
    done: { label: 'مكتمل 🖼️', badge: 'badge-mint', next: 'idea' }
  };

  let artTimerInterval = null;
  let artTimerSeconds = 5 * 60;

  const ensureArtStudio = () => {
    if (!state.artStudio || typeof state.artStudio !== 'object') {
      state.artStudio = { warmupsDone: 0, lastChallengeIdx: 0, activeFilter: 'all', projects: [] };
    }
    if (!Array.isArray(state.artStudio.projects)) state.artStudio.projects = [];
    if (typeof state.artStudio.warmupsDone !== 'number') state.artStudio.warmupsDone = 0;
    if (typeof state.artStudio.lastChallengeIdx !== 'number') state.artStudio.lastChallengeIdx = 0;
    if (!state.artStudio.activeFilter) state.artStudio.activeFilter = 'all';
    return state.artStudio;
  };

  const updateArtTimerUI = () => {
    const disp = $('#artTimerDisplay');
    const btn = $('#artStartTimerBtn');
    if (disp) disp.textContent = formatTimer(Math.max(0, artTimerSeconds));
    if (btn) btn.textContent = artTimerInterval ? '⏸️ إيقاف مؤقت' : '⏱️ ابدئي 5 دقائق';
  };

  const renderArtStudio = () => {
    const studio = ensureArtStudio();
    const challenge = ART_WARMUP_CHALLENGES[studio.lastChallengeIdx % ART_WARMUP_CHALLENGES.length];

    if ($('#artWarmupCountBadge')) $('#artWarmupCountBadge').textContent = `✏️ إحماءات مكتملة: ${studio.warmupsDone}`;
    if ($('#artProjectsCountBadge')) $('#artProjectsCountBadge').textContent = `🖼️ مشاريعي: ${studio.projects.length}`;
    if ($('#artWarmupCategoryBadge')) $('#artWarmupCategoryBadge').textContent = challenge.category;
    if ($('#artChallengeText')) $('#artChallengeText').textContent = challenge.text;
    if ($('#artChallengeTip')) $('#artChallengeTip').textContent = challenge.tip;
    updateArtTimerUI();

    $$('#artFilterBar [data-art-filter]').forEach((b) => {
      b.classList.toggle('active-state', b.dataset.artFilter === studio.activeFilter);
    });

    const listEl = $('#artProjectsList');
    if (!listEl) return;

    const filtered = studio.projects.filter((p) => studio.activeFilter === 'all' || p.status === studio.activeFilter);
    if (!filtered.length) {
      listEl.innerHTML =
        '<p class="text-muted" style="padding:10px 4px;">لا توجد مشاريع في هذا التصنيف بعد — سجلي أول رسمة أو عمل يدوي وخاماته لتبدأ رحلة عودة الشغف 🎨✨</p>';
      return;
    }

    listEl.innerHTML = filtered
      .map((p) => {
        const st = ART_STATUS_META[p.status] || ART_STATUS_META.in_progress;
        const skillIdx = Math.max(0, Math.min(ART_SKILL_LEVELS.length - 1, (p.skillLevel || 1) - 1));
        const materials = Array.isArray(p.materials) ? p.materials.filter(Boolean) : [];
        return `
      <div class="art-project-item ${p.status === 'done' ? 'done' : ''}">
        <div class="art-project-top">
          <div>
            <strong>${escapeHtml(p.title)}</strong>
            <div class="flex-gap mt-4">
              <span class="badge badge-plum">${escapeHtml(p.type || 'رسم ✏️')}</span>
              <span class="badge ${st.badge}">${st.label}</span>
              <span class="badge badge-peach">تطور المهارة: ${ART_SKILL_LEVELS[skillIdx]}</span>
            </div>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-sm btn-mint" data-art-cycle-status="${p.id}" title="تغيير حالة المشروع">↻ الحالة</button>
            <button type="button" class="btn btn-sm btn-gold" data-art-skill-up="${p.id}" title="رفع مستوى تطور المهارة">⭐ +تطور</button>
            <button type="button" class="btn btn-sm" data-art-del="${p.id}" title="حذف المشروع">✕</button>
          </div>
        </div>
        ${p.skillNote ? `<div class="text-muted mt-4" style="font-size:0.84rem;">📝 ${escapeHtml(p.skillNote)}</div>` : ''}
        ${
          materials.length
            ? `<div class="art-materials-row mt-8">
                <span class="text-muted" style="font-size:0.8rem;">الخامات المطلوبة:</span>
                ${materials
                  .map(
                    (m) => `
                  <span class="art-material-chip">
                    <span>${escapeHtml(m)}</span>
                    <button type="button" class="btn-chip-grocery" data-art-add-grocery="${escapeHtml(m)}" title="إضافة إلى قائمة المقاضي">أضف للمقاضي 🛒</button>
                  </span>`
                  )
                  .join('')}
                ${
                  materials.length > 1
                    ? `<button type="button" class="btn btn-sm btn-sky" data-art-add-all-groceries="${p.id}">أضف كل الخامات للمقاضي 🛒</button>`
                    : ''
                }
              </div>`
            : ''
        }
      </div>`;
      })
      .join('');
  };

  const renderCareer = () => {
    // STEP avg & ring
    const latest = state.stepScores[state.stepScores.length - 1];
    const avg = latest ? Math.round((latest.listening + latest.reading + latest.grammar) / 3) : 0;
    $('#stepAvgScore').textContent = `${avg}%`;
    $('#stepRing').style.strokeDashoffset = 251 - (251 * avg) / 100;

    $('#stepHistoryList').innerHTML = state.stepScores
      .slice()
      .reverse()
      .map((s) => {
        const a = Math.round((s.listening + s.reading + s.grammar) / 3);
        return `
      <div class="check-item">
        <span>📅 ${s.date} — استماع: <strong>${s.listening}</strong> | قراءة: <strong>${s.reading}</strong> | قواعد: <strong>${s.grammar}</strong></span>
        <span class="badge">${a}%</span>
      </div>`;
      })
      .join('');

    // Active courses
    $('#activeCoursesList').innerHTML = state.courses.length
      ? state.courses
          .map((c) => {
            const p = Math.min(100, Math.round((c.done / c.total) * 100));
            return `
      <div class="glass-card-inner">
        <div class="flex-between mb-8">
          <div>
            <strong>${escapeHtml(c.name)}</strong>
            <span class="badge badge-sky" style="margin-right:6px;">${escapeHtml(c.platform)}</span>
          </div>
          <span class="text-gold">${c.done}/${c.total} (${p}%)</span>
        </div>
        <div class="progress-track mb-8"><div class="progress-fill" style="width:${p}%"></div></div>
        <div class="flex-between">
          <button type="button" class="btn btn-sm btn-mint" data-course-step="${c.id}">🐼 نسخة الكسل (+ فيديو واحد)</button>
          <button type="button" class="btn btn-sm" data-del-course="${c.id}">حذف</button>
        </div>
      </div>`;
          })
          .join('')
      : '<p class="text-muted">أضيفي دورتك القادمة من دروب أو أي منصة!</p>';

    // Certificates Vault
    $('#certCountBadge').textContent = `${state.certificates.length} شهادة`;
    $('#certificatesVault').innerHTML = state.certificates.length
      ? state.certificates
          .map(
            (cert) => `
      <div class="glass-card-inner" style="min-width:210px; border-color:var(--gold);">
        <strong>🎓 ${escapeHtml(cert.name)}</strong>
        <div class="text-muted mt-8">${escapeHtml(cert.platform)} • ${cert.completedDate}</div>
      </div>`
          )
          .join('')
      : '<span class="text-muted">ستظهر شهاداتك المكتملة هنا تلقائياً عند الوصول إلى 100%.</span>';
  };

  const renderHome = () => {
    const catArrived = Boolean(state.catArrived);
    if (!Array.isArray(state.catPrepChecklist)) {
      state.catPrepChecklist = defaultState().catPrepChecklist;
    }

    if ($('#homeCatCardTitle')) {
      $('#homeCatCardTitle').textContent = catArrived
        ? 'القائمة اليومية الثابتة لقطتي والبيت 🐱'
        : 'بانتظار استلام قطتي (وضع التجهيز) 🐱';
    }
    if ($('#homeCatCardSub')) {
      $('#homeCatCardSub').textContent = catArrived
        ? 'قطتي بعمر 6 شهور — عناية آمنة ومستمرة'
        : 'جهّزي مستلزمات قطتكِ بهدوء قبل وصولها بالسلامة ✨';
    }
    if ($('#catModeWaitingBtn')) $('#catModeWaitingBtn').classList.toggle('active', !catArrived);
    if ($('#catModeArrivedBtn')) $('#catModeArrivedBtn').classList.toggle('active', catArrived);
    if ($('#homeCatPrepPanel')) $('#homeCatPrepPanel').classList.toggle('hidden', catArrived);
    if ($('#homeCatDailyPanel')) $('#homeCatDailyPanel').classList.toggle('hidden', !catArrived);

    if ($('#catExpectedDateInput')) {
      $('#catExpectedDateInput').value = state.catExpectedDate || '';
    }
    if ($('#catCountdownBadge')) {
      if (state.catExpectedDate) {
        const remDays = daysUntil(state.catExpectedDate);
        $('#catCountdownBadge').textContent =
          remDays > 0
            ? `باقي ${remDays} يوم على وصول قطتي 🐱`
            : remDays === 0
              ? '🎉 اليوم يوم وصول قطتي بالسلامة!'
              : `مضى ${Math.abs(remDays)} يوم على الموعد — يمكنكِ تفعيل "وصلت بالسلامة" 🐱`;
      } else {
        $('#catCountdownBadge').textContent = 'حدّدي موعد الاستلام للعد التنازلي 🐱';
      }
    }

    if ($('#catPrepChecklistEl')) {
      $('#catPrepChecklistEl').innerHTML = state.catPrepChecklist.length
        ? state.catPrepChecklist
            .map(
              (item) => `
      <div class="check-item ${item.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-catprep="${item.id}">
          <span class="custom-check">${item.done ? '✓' : ''}</span>
          <span class="check-text">${escapeHtml(item.text)}</span>
        </div>
        <button type="button" class="btn btn-sm" data-del-catprep="${item.id}" title="حذف">✕</button>
      </div>`
            )
            .join('')
        : '<p class="text-muted">لا توجد عناصر تجهيز بعد — أضيفي ما تحتاجينه لاستقبال قطتكِ 🐱</p>';
    }

    $('#dailyCatHomeList').innerHTML = state.dailyCatHome
      .map(
        (item) => `
      <div class="check-item ${item.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-cat="${item.id}">
          <span class="custom-check">${item.done ? '✓' : ''}</span>
          <span class="check-text">${escapeHtml(item.text)}</span>
        </div>
      </div>`
      )
      .join('');

    $('#catInventoryList').innerHTML = state.catInventory
      .map(
        (inv) => `
      <div class="check-item">
        <div>
          <strong>${escapeHtml(inv.name)}</strong>
          <div class="text-muted">${inv.date} • ${escapeHtml(inv.note)}</div>
        </div>
        <button type="button" class="btn btn-sm" data-del-catinv="${inv.id}">✕</button>
      </div>`
      )
      .join('');

    const todayDayIdx = new Date().getDay(); // 0=Sun..3=Wed
    $('#roomsScheduleGrid').innerHTML = state.roomsSchedule
      .map(
        (dayObj) => `
      <div class="room-day-card ${dayObj.dayIndex === todayDayIdx ? 'today-highlight' : ''}">
        <div class="flex-between">
          <strong>${dayObj.day}</strong>
          ${dayObj.dayIndex === todayDayIdx ? '<span class="badge">اليوم</span>' : ''}
        </div>
        <div class="check-list">
          ${dayObj.tasks
            .map(
              (t) => `
            <div class="check-item ${t.done ? 'checked' : ''}" style="padding:7px 9px;">
              <div class="check-left" data-toggle-room="${dayObj.dayIndex}:${t.id}">
                <span class="custom-check">${t.done ? '✓' : ''}</span>
                <span class="check-text" style="font-size:0.84rem;">${escapeHtml(t.text)}</span>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>`
      )
      .join('');

    // Plants (Bamboo & Future Plants)
    const nature = state.homeNature || { plants: [], fish: [] };
    const plants = nature.plants || [];
    if ($('#plantsCountBadge')) $('#plantsCountBadge').textContent = `${plants.length} نبتة`;
    if ($('#plantsList')) {
      $('#plantsList').innerHTML = plants.length
        ? plants
            .map(
              (p) => `
          <div class="nature-card">
            <div class="flex-between">
              <strong>🎍 ${escapeHtml(p.name)}</strong>
              <button type="button" class="btn btn-sm" data-del-plant="${p.id}" title="حذف">✕</button>
            </div>
            <div class="flex-gap">
              <span class="badge badge-sky">💧 آخر تغيير ماء: ${p.lastWaterChange || 'لم يُسجّل بعد'}</span>
              <span class="badge badge-mint">🌱 آخر تسميد: ${p.lastFertilized || 'لم يُسجّل بعد'}</span>
            </div>
            ${p.note ? `<p class="text-muted">📝 ${escapeHtml(p.note)}</p>` : ''}
            <div class="flex-gap mt-8">
              <button type="button" class="btn btn-sm btn-sky" data-water-plant="${p.id}">💧 تم تغيير الماء</button>
              <button type="button" class="btn btn-sm btn-mint" data-fert-plant="${p.id}">🌱 تم التسميد</button>
              <button type="button" class="btn btn-sm btn-gold" data-grocery-plant="${p.id}">🛒 أضف سماد للمقاضي</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted">لا توجد نباتات مسجلة حالياً — أضيفي أول نبتة 🎍</p>';
    }

    // Fish & Aquariums (Future-Ready)
    const fish = nature.fish || [];
    if ($('#fishList')) {
      $('#fishList').innerHTML = fish.length
        ? fish
            .map(
              (f) => `
          <div class="nature-card fish-card">
            <div class="flex-between">
              <strong>🐠 ${escapeHtml(f.name)}</strong>
              <div class="flex-gap">
                <button type="button" class="btn btn-sm ${f.fedToday ? 'btn-mint' : 'btn-gold'}" data-feed-fish="${f.id}">
                  ${f.fedToday ? '✓ تم الإطعام اليوم' : '🍽️ تم الإطعام'}
                </button>
                <button type="button" class="btn btn-sm" data-del-fish="${f.id}" title="حذف">✕</button>
              </div>
            </div>
            <div class="flex-gap">
              <span class="badge badge-sky">💧 تغيير جزء من الماء: ${f.lastWaterChange || 'لم يُسجّل'}</span>
              <span class="badge badge-plum">🧽 تنظيف الفلتر: ${f.lastFilterClean || 'لم يُسجّل'}</span>
            </div>
            ${f.note ? `<p class="text-muted">📝 ${escapeHtml(f.note)}</p>` : ''}
            <div class="flex-gap mt-8">
              <button type="button" class="btn btn-sm btn-sky" data-water-fish="${f.id}">💧 تغيير ماء الحوض</button>
              <button type="button" class="btn btn-sm btn-mint" data-filter-fish="${f.id}">🧽 تنظيف الفلتر</button>
              <button type="button" class="btn btn-sm btn-gold" data-grocery-fish="${f.id}">🛒 أضف للمقاضي</button>
            </div>
          </div>`
            )
            .join('')
        : '<div class="glass-card-inner text-muted" style="text-align:center; padding:18px;">🐠 ركن الأسماك جاهز للتفعيل مستقبلاً — اضغطي <strong>"+ إضافة سمكة / حوض 🐠"</strong> عند اقتنائها لتتبع الإطعام وتغيير الماء وتنظيف الفلتر.</div>';
    }
  };

  const getSpendBracketClass = (val) => {
    if (val === undefined || val === null || val === '') return '';
    const n = Number(val);
    if (n === 0) return 'spend-0';
    if (n <= 10) return 'spend-1';
    if (n <= 50) return 'spend-2';
    if (n <= 100) return 'spend-3';
    if (n <= 150) return 'spend-4';
    if (n <= 200) return 'spend-5';
    if (n <= 250) return 'spend-6';
    return 'spend-7';
  };

  const renderFinance = () => {
    const f = state.finance;
    $('#pctEssentials').value = f.pctEssentials;
    $('#pctSavings').value = f.pctSavings;
    $('#pctTreat').value = f.pctTreat;
    $('#savingsGoalInput').value = f.savingsGoal;

    $('#essentialsBalanceText').textContent = f.essentialsBalance.toLocaleString('ar-SA');
    $('#savingsBalanceText').textContent = `${f.savingsBalance.toLocaleString('ar-SA')} ر.س`;
    $('#treatBalanceText').textContent = f.treatBalance.toLocaleString('ar-SA');

    const jarPct = Math.min(100, Math.max(5, Math.round((f.savingsBalance / Math.max(1, f.savingsGoal)) * 100)));
    $('#savingsJarFill').style.height = `${jarPct}%`;

    // Wallet 2
    $('#homeWalletBalance').textContent = `${f.homeWalletBalance.toLocaleString('ar-SA')} ر.س`;
    $('#homeWalletLog').innerHTML = f.homeWalletLog
      .slice()
      .reverse()
      .slice(0, 8)
      .map(
        (item) => `
      <div class="check-item">
        <span>${item.type === 'add' ? '➕' : item.type === 'gift' ? '🎁' : '➖'} ${escapeHtml(item.note)}</span>
        <strong class="${item.type === 'deduct' ? '' : 'text-gold'}">${item.amount} ر.س</strong>
      </div>`
      )
      .join('');

    // Spending Calendar (current month)
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dayNames = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

    let html = dayNames.map((d) => `<div class="cal-day-head">${d}</div>`).join('');
    for (let i = 0; i < firstDay; i++) html += '<div></div>';

    let noSpendCount = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const val = f.spendingByDay[iso];
      if (val === 0) noSpendCount++;
      const cls = getSpendBracketClass(val);
      const isToday = iso === todayISO();
      html += `
        <button type="button" class="cal-cell ${cls} ${isToday ? 'today' : ''}" data-spend-day="${iso}">
          <span>${d}</span>
          ${val !== undefined ? `<span class="cal-sub">${val}</span>` : ''}
        </button>`;
    }
    $('#spendingCalendarGrid').innerHTML = html;
    $('#noSpendCounter').textContent = `🌿 أيام عدم الصرف: ${noSpendCount}`;

    // 72-Hour Impulse Box
    $('#impulseList').innerHTML = f.impulseBox.length
      ? f.impulseBox
          .map((item) => {
            const elapsedH = (Date.now() - item.addedAt) / (1000 * 3600);
            const remainH = Math.max(0, Math.ceil(72 - elapsedH));
            return `
      <div class="check-item">
        <div>
          <strong>${escapeHtml(item.name)} (${item.price} ر.س)</strong>
          <div class="text-muted">${remainH > 0 ? `⏳ متبقي ${remainH} ساعة للتفكير` : '✅ انتهت الـ 72 ساعة! هل ما زلتِ تريدينه؟'}</div>
        </div>
        <button type="button" class="btn btn-sm" data-del-impulse="${item.id}">حذف</button>
      </div>`;
          })
          .join('')
      : '<p class="text-muted">صندوق الـ 72 ساعة فارغ — تحكّم رائع بالمشتريات! ✨</p>';

    // Reverse Tamara (4-Month Pre-Saving)
    const tamaraBox = $('#reverseTamaraList');
    if (tamaraBox) {
      const list = f.reverseTamara || [];
      tamaraBox.innerHTML = list.length
        ? list
            .map((item) => {
              const paidArr = Array.isArray(item.paidMonths) ? item.paidMonths : [false, false, false, false];
              const paidCount = paidArr.filter(Boolean).length;
              const pct = Math.round((paidCount / 4) * 100);
              const perMonth = +(item.totalPrice / 4).toFixed(2);
              const savedAmt = +(perMonth * paidCount).toFixed(2);
              const isReady = paidCount === 4;
              return `
          <div class="tamara-card span-6 ${isReady ? 'completed' : ''}">
            <div class="flex-between">
              <div>
                <strong style="font-size:1rem;">💳 ${escapeHtml(item.name)}</strong>
                <div class="text-muted">الإجمالي: ${Number(item.totalPrice).toLocaleString('ar-SA')} ر.س • الدفعة الشهرية: <strong class="text-gold">${perMonth.toLocaleString('ar-SA')} ر.س</strong></div>
              </div>
              <button type="button" class="btn btn-sm" data-del-tamara="${item.id}" title="حذف">✕</button>
            </div>
            <div>
              <div class="flex-between mb-8">
                <span class="text-muted">تم ادخار ${savedAmt.toLocaleString('ar-SA')} ر.س (${paidCount}/4 دفعات)</span>
                <strong class="text-gold">${pct}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            </div>
            <div class="tamara-months-grid">
              ${[0, 1, 2, 3]
                .map(
                  (mIdx) => `
                <button type="button" class="tamara-month-btn ${paidArr[mIdx] ? 'paid' : ''}" data-toggle-tamara="${item.id}:${mIdx}">
                  <span>${paidArr[mIdx] ? '✓' : '○'} الشهر ${mIdx + 1}</span>
                  <span class="text-muted">${perMonth.toLocaleString('ar-SA')} ر.س</span>
                </button>`
                )
                .join('')}
            </div>
            ${
              isReady
                ? '<div class="tamara-ready-badge">جاهز للشراء كاش بدون ديون 🎉</div>'
                : ''
            }
          </div>`;
            })
            .join('')
        : '<p class="text-muted span-12">أضيفي أي غرض ترغبين بشرائه ليقسّمه التطبيق على 4 دفعات ادخار شهرية مسبقة بدون ديون 💳✨</p>';
    }
  };

  const renderKitchen = () => {
    const k = state.kitchen;
    $$('[data-mealprep]').forEach((b) => b.classList.toggle('active', b.dataset.mealprep === k.mealPrepMode));
    $('#myMealsText').value = k.myMeals || '';
    $('#husbandMealsText').value = k.husbandMeals || '';
    $('#mealsLastUpdated').textContent = `تحديث جدولي: ${k.lastUpdatedMy || 'لم يُحدّث بعد'} | تحديث جدول زوجي: ${k.lastUpdatedHusband || 'لم يُحدّث بعد'}`;

    $('#dessertNoteInput').value = k.dessertNote || '';
    $('#toggleDessertDoneBtn').textContent = k.dessertDone ? '✓ استمتعت بحصتي' : 'لم أتناولها بعد';
    $('#toggleDessertDoneBtn').classList.toggle('active-state', k.dessertDone);
    $('#fastFoodCount').textContent = k.fastFoodCount || 0;

    // Smart Hydration Tracker (ml / L + Editable Quick Presets)
    const waterMl = Number(k.waterMl) || 0;
    const goalMl = Math.max(200, Number(k.waterGoalMl) || 2500);
    const unit = k.waterGoalUnit || 'L';
    const pct = Math.min(100, Math.round((waterMl / goalMl) * 100));

    if ($('#waterGoalUnitSelect')) $('#waterGoalUnitSelect').value = unit;
    if ($('#waterGoalInput')) {
      $('#waterGoalInput').value = unit === 'L' ? +(goalMl / 1000).toFixed(2) : goalMl;
    }
    if ($('#kitchenWaterPct')) $('#kitchenWaterPct').textContent = `${pct}%`;
    if ($('#kitchenWaterText')) $('#kitchenWaterText').textContent = `${waterMl.toLocaleString('ar-SA')} مل`;
    if ($('#kitchenWaterLevel')) $('#kitchenWaterLevel').style.height = `${pct}%`;
    if ($('#kitchenWaterLiters')) {
      $('#kitchenWaterLiters').textContent = `${(waterMl / 1000).toFixed(2)} / ${(goalMl / 1000).toFixed(2)} لتر`;
    }

    const presets = Array.isArray(k.waterPresets) && k.waterPresets.length
      ? k.waterPresets
      : [
          { id: 'p1', label: 'كوب', icon: '🥛', ml: 250 },
          { id: 'p2', label: 'قارورة صغيرة', icon: '🧴', ml: 330 },
          { id: 'p3', label: 'قارورة وسط', icon: '💧', ml: 500 },
          { id: 'p4', label: 'مطارة / كبيرة', icon: '🫗', ml: 1000 }
        ];

    if ($('#hydrationPresetsGrid')) {
      $('#hydrationPresetsGrid').innerHTML = presets
        .map(
          (p) => `
        <button type="button" class="hydration-preset-btn" data-add-water-ml="${p.ml}">
          <span>${p.icon} ${escapeHtml(p.label)}</span>
          <strong class="text-gold">+${p.ml} مل</strong>
        </button>`
        )
        .join('');
    }

    if ($('#editPresetsPanel')) {
      $('#editPresetsPanel').innerHTML = `
        <div class="text-muted mb-8">عدّلي سعة الأزرار السريعة (بالمل) لتناسب قواريركِ اليومية:</div>
        <div class="form-row mb-8">
          ${presets
            .map(
              (p, i) => `
            <div style="flex:1 1 110px;">
              <label class="text-muted">${p.icon} ${escapeHtml(p.label)}</label>
              <input type="number" min="50" max="5000" value="${p.ml}" data-preset-edit-idx="${i}" />
            </div>`
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="savePresetsBtn">حفظ سعات الأزرار ✨</button>
      `;
    }

    // Grocery List
    $('#groceryList').innerHTML = k.groceries.length
      ? k.groceries
          .map(
            (g) => `
      <div class="check-item ${g.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-grocery="${g.id}">
          <span class="custom-check">${g.done ? '✓' : ''}</span>
          <span class="check-text">${escapeHtml(g.text)}</span>
        </div>
        <div class="flex-gap">
          <span class="badge ${g.owner === 'husband' ? 'badge-sky' : 'badge-peach'}">${g.owner === 'husband' ? 'زوجي' : 'لي'}</span>
          <button type="button" class="btn btn-sm" data-del-grocery="${g.id}">✕</button>
        </div>
      </div>`
          )
          .join('')
      : '<p class="text-muted">قائمة المشتريات فارغة وجاهزة ✨</p>';

    // Favorite Dishes
    $('#favDishesList').innerHTML = k.favDishes.length
      ? k.favDishes
          .map(
            (d, idx) => `
      <span class="badge badge-rose" style="padding:7px 12px; gap:8px;">
        ❤️ ${escapeHtml(d)}
        <button type="button" data-del-fav="${idx}" style="background:none;border:none;color:inherit;cursor:pointer;">✕</button>
      </span>`
          )
          .join('')
      : '<span class="text-muted">أضيفي أطباقك المفضلة هنا ❤️</span>';

    // Picky Eater Profile (3 Editable Quick Lists)
    const pe = k.pickyEater || { disliked: [], addicted: [], challenge: [], bonusPointsEarned: 0 };
    const triedTotal = (pe.challenge || []).reduce((acc, c) => acc + (c.triedCount || (c.tried ? 1 : 0)), 0);
    if ($('#pickyBonusBadge')) {
      $('#pickyBonusBadge').textContent = `🌟 تحديات منجزة: ${triedTotal} (+${pe.bonusPointsEarned || 0} نقطة)`;
    }

    const renderPickyChips = (list, key, icon) =>
      list.length
        ? list
            .map(
              (item, idx) => `
        <span class="picky-chip">
          <span>${icon} ${escapeHtml(item)}</span>
          <button type="button" data-del-picky="${key}:${idx}" title="حذف">✕</button>
        </span>`
            )
            .join('')
        : '<span class="text-muted">لا توجد عناصر بعد — أضيفي أول صنف ✨</span>';

    if ($('#pickyDislikedList')) $('#pickyDislikedList').innerHTML = renderPickyChips(pe.disliked || [], 'disliked', '🚫');
    if ($('#pickyAddictedList')) $('#pickyAddictedList').innerHTML = renderPickyChips(pe.addicted || [], 'addicted', '❤️');

    if ($('#pickyChallengeList')) {
      const challenges = pe.challenge || [];
      $('#pickyChallengeList').innerHTML = challenges.length
        ? challenges
            .map(
              (c) => `
          <div class="picky-challenge-item ${c.tried ? 'tried' : ''}">
            <div>
              <strong>✨ ${escapeHtml(c.name)}</strong>
              ${c.triedCount ? `<div class="text-muted">🎉 تمت التجربة ${c.triedCount} مرة</div>` : ''}
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-sky" data-grocery-picky="${escapeHtml(c.name)}" title="أضف للمقاضي">🛒 أضف للمقاضي</button>
              <button type="button" class="btn btn-sm ${c.tried ? 'btn-mint' : 'btn-gold'}" data-try-challenge="${c.id}">
                ${c.tried ? '🎉 جربتها مجدداً! (+10)' : '🎉 جربتها اليوم!'}
              </button>
              <button type="button" class="btn btn-sm" data-del-picky="challenge:${c.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أضيفي أكلة جديدة تودين التشجع لتجربتها 💛</span>';
    }

    // List 4: Veggies, Fruits & Grains Mini Challenge
    const produceList = pe.produceChallenge || [];
    const triedProduceCount = produceList.filter((p) => p.tried).length;
    if ($('#pickyProduceCountBadge')) {
      $('#pickyProduceCountBadge').textContent = `${triedProduceCount} مجرّب بنجاح`;
    }
    if ($('#pickyProduceList')) {
      $('#pickyProduceList').innerHTML = produceList.length
        ? produceList
            .map(
              (item) => `
          <div class="picky-challenge-item ${item.tried ? 'tried' : ''}">
            <div>
              <strong>${escapeHtml(item.kind || '🥦')} — ${escapeHtml(item.name)}</strong>
              ${item.triedCount ? `<div class="text-muted">✅ جُرب بنجاح ${item.triedCount} مرة${item.lastTriedAt ? ` (${item.lastTriedAt})` : ''}</div>` : '<div class="text-muted">عنصر جديد بانتظار التجربة 🌱</div>'}
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-sky" data-grocery-picky="${escapeHtml(item.name)}" title="أضف للمقاضي">🛒</button>
              <button type="button" class="btn btn-sm ${item.tried ? 'btn-mint' : 'btn-gold'}" data-try-produce="${item.id}">
                ${item.tried ? '✅ جربته مجدداً!' : 'جربته بنجاح! ✅'}
              </button>
              <button type="button" class="btn btn-sm" data-del-produce="${item.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أضيفي نوع خضار أو فاكهة أو حبوب جديدة لتجربتها هذا الأسبوع 🥦🍎🌾</span>';
    }

    renderSourdoughPantry();
  };

  // =========================================================================
  // Sourdough Bakery, Dough Stage Timer, Protein Tracker & Pantry Inventory
  // =========================================================================
  const DOUGH_STAGES = [
    { key: 'autolyse', label: 'الخلط والراحة (Autolyse)', short: 'الخلط والراحة', defaultMin: 45 },
    { key: 'bulk', label: 'الطي والتخمير الأول (Bulk)', short: 'الطي والتخمير الأول', defaultMin: 240 },
    { key: 'cold', label: 'التشكيل والتخمير البارد بالثلاجة', short: 'التشكيل والتخمير البارد', defaultMin: 720 },
    { key: 'bake', label: 'الخبز 🔥', short: 'الخبز 🔥', defaultMin: 45 }
  ];

  const PROTEIN_TYPES = {
    shake: { icon: '🥛', label: 'مخفوق بالحليب' },
    dessert: { icon: '🍪', label: 'في حلى منزلي' },
    meal: { icon: '🥣', label: 'في وجبة' }
  };

  let doughTimerInterval = null;

  const ensureSourdoughPantryState = () => {
    if (!state.kitchen.sourdough) {
      state.kitchen.sourdough = defaultState().kitchen.sourdough;
    }
    const sd = state.kitchen.sourdough;
    if (!sd.dough) sd.dough = defaultState().kitchen.sourdough.dough;
    if (!sd.dough.stageDurationsMin) sd.dough.stageDurationsMin = defaultState().kitchen.sourdough.dough.stageDurationsMin;
    if (!Array.isArray(sd.dough.completedStages)) sd.dough.completedStages = [];
    if (!sd.proteinLogsByDay || typeof sd.proteinLogsByDay !== 'object') sd.proteinLogsByDay = {};
    if (!Array.isArray(sd.recipes)) sd.recipes = [];

    if (!state.kitchen.pantry || !Array.isArray(state.kitchen.pantry.categories)) {
      state.kitchen.pantry = defaultState().kitchen.pantry;
    }
    return { sd, pantry: state.kitchen.pantry };
  };

  const formatClockHMS = (totalSeconds) => {
    const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  };

  const formatArabicDateTime = (iso) => {
    if (!iso) return 'لم تُسجّل بعد';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'لم تُسجّل بعد';
    return d.toLocaleString('ar-SA', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const playGentleChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.48);
      });
    } catch {}
  };

  const copyTextToClipboard = async (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const addGroceryUnique = (itemText, silent = false) => {
    const clean = String(itemText || '').trim();
    if (!clean) return false;
    state.kitchen.groceries = state.kitchen.groceries || [];
    const exists = state.kitchen.groceries.some(
      (g) => !g.done && String(g.text || '').trim().toLowerCase() === clean.toLowerCase()
    );
    if (exists) return false;
    state.kitchen.groceries.unshift({ id: Date.now() + Math.random(), text: clean, owner: 'mine', done: false });
    if (!silent) showToast(`🛒 تمت إضافة "${clean}" إلى قائمة المقاضي!`);
    return true;
  };

  const getDoughRemainingSec = (dough) => {
    if (dough.running && dough.endAt) {
      return Math.max(0, Math.ceil((dough.endAt - Date.now()) / 1000));
    }
    const stageInfo = DOUGH_STAGES.find((s) => s.key === dough.activeStage) || DOUGH_STAGES[0];
    const totalSec = Math.max(60, (Number(dough.stageDurationsMin[dough.activeStage]) || stageInfo.defaultMin) * 60);
    return typeof dough.remainingSec === 'number' ? Math.max(0, dough.remainingSec) : totalSec;
  };

  const updateDoughTimerUI = () => {
    const { sd } = ensureSourdoughPantryState();
    const dough = sd.dough;
    const stageInfo = DOUGH_STAGES.find((s) => s.key === dough.activeStage) || DOUGH_STAGES[0];
    const totalSec = Math.max(60, (Number(dough.stageDurationsMin[dough.activeStage]) || stageInfo.defaultMin) * 60);
    const remSec = getDoughRemainingSec(dough);

    const displayEl = $('#doughTimerDisplay');
    if (displayEl) {
      displayEl.textContent = formatClockHMS(remSec);
      displayEl.classList.toggle('running', !!dough.running);
    }

    const fillEl = $('#doughProgressFill');
    if (fillEl) {
      const pct = Math.min(100, Math.max(0, ((totalSec - remSec) / totalSec) * 100));
      fillEl.style.width = `${pct}%`;
    }

    const toggleBtn = $('#toggleDoughTimerBtn');
    if (toggleBtn) {
      toggleBtn.textContent = dough.running ? '⏸️ إيقاف مؤقت' : remSec < totalSec && remSec > 0 ? '▶️ استكمال المؤقت' : '▶️ تشغيل المؤقت';
    }
  };

  const syncDoughTimerLoop = () => {
    const { sd } = ensureSourdoughPantryState();
    const dough = sd.dough;
    if (doughTimerInterval) {
      clearInterval(doughTimerInterval);
      doughTimerInterval = null;
    }
    if (!dough.running || !dough.endAt) return;

    doughTimerInterval = setInterval(() => {
      const rem = getDoughRemainingSec(dough);
      dough.remainingSec = rem;
      updateDoughTimerUI();
      if (rem <= 0) {
        clearInterval(doughTimerInterval);
        doughTimerInterval = null;
        dough.running = false;
        dough.endAt = null;
        dough.remainingSec = 0;
        if (!dough.completedStages.includes(dough.activeStage)) {
          dough.completedStages.push(dough.activeStage);
        }
        saveState();
        playGentleChime();
        const stageInfo = DOUGH_STAGES.find((s) => s.key === dough.activeStage) || DOUGH_STAGES[0];
        renderSourdoughPantry();
        showToast(`⏱️ انتهى مؤقت مرحلة "${stageInfo.short}"! تفقدي العجينة الآن 🍞`);
      }
    }, 1000);
  };

  const renderSourdoughPantry = () => {
    if (!$('#sourdoughPantryCard')) return;
    const { sd, pantry } = ensureSourdoughPantryState();

    // Sub-tabs active state
    const activeTab = sd.activeSubtab === 'pantry' ? 'pantry' : 'bakery';
    $$('[data-kitchen-sp-tab]').forEach((btn) => {
      const isActive = btn.dataset.kitchenSpTab === activeTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    if ($('#sp-panel-bakery')) $('#sp-panel-bakery').classList.toggle('active', activeTab === 'bakery');
    if ($('#sp-panel-pantry')) $('#sp-panel-pantry').classList.toggle('active', activeTab === 'pantry');

    // 1. Sourdough Starter Tracker
    $$('[data-starter-loc]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.starterLoc === sd.location);
    });
    const counterWrap = $('#starterCounterIntervalWrap');
    if (counterWrap) {
      counterWrap.classList.toggle('hidden', sd.location !== 'counter');
    }
    $$('[data-starter-interval]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.starterInterval) === Number(sd.counterIntervalHours || 12));
    });

    if ($('#starterLastFedText')) {
      $('#starterLastFedText').textContent = formatArabicDateTime(sd.lastFedAt);
    }

    const nextFedEl = $('#starterNextFedText');
    const dueBadgeEl = $('#starterDueBadge');
    if (sd.lastFedAt) {
      const lastDate = new Date(sd.lastFedAt);
      const intervalHours = sd.location === 'fridge' ? 7 * 24 : Number(sd.counterIntervalHours || 12);
      const nextDate = new Date(lastDate.getTime() + intervalHours * 3600 * 1000);
      const diffMs = nextDate.getTime() - Date.now();
      if (nextFedEl) nextFedEl.textContent = formatArabicDateTime(nextDate.toISOString());

      if (dueBadgeEl) {
        dueBadgeEl.classList.remove('badge-gold', 'badge-mint', 'badge-rose');
        if (diffMs <= 0) {
          dueBadgeEl.classList.add('badge-rose');
          dueBadgeEl.textContent = '🌾 حان وقت التغذية الآن!';
        } else {
          const totalHrs = Math.ceil(diffMs / (3600 * 1000));
          const days = Math.floor(totalHrs / 24);
          const hrs = totalHrs % 24;
          const remainStr = days > 0 ? `${days} يوم${hrs > 0 ? ` و ${hrs} س` : ''}` : `${totalHrs} ساعة`;
          if (totalHrs <= 3) {
            dueBadgeEl.classList.add('badge-gold');
            dueBadgeEl.textContent = `⏰ قريباً (متبقي ${remainStr})`;
          } else {
            dueBadgeEl.classList.add('badge-mint');
            dueBadgeEl.textContent = `✓ نشطة (متبقي ${remainStr})`;
          }
        }
      }
    } else {
      if (nextFedEl) nextFedEl.textContent = 'اضغطي «تمت التغذية الآن» لحساب الموعد';
      if (dueBadgeEl) {
        dueBadgeEl.className = 'badge badge-gold';
        dueBadgeEl.textContent = 'بانتظار أول تغذية';
      }
    }

    const ratioInput = $('#starterRatioInput');
    if (ratioInput && document.activeElement !== ratioInput) {
      ratioInput.value = sd.feedingRatio || '1:1:1';
    }
    $$('[data-starter-ratio]').forEach((btn) => {
      btn.classList.toggle('active-ratio', btn.dataset.starterRatio === (sd.feedingRatio || '1:1:1'));
    });

    const discardInput = $('#starterDiscardInput');
    const discardGrams = Math.max(0, Number(sd.discardGrams) || 0);
    if (discardInput && document.activeElement !== discardInput) {
      discardInput.value = discardGrams;
    }

    // 2. Dough Stage Tracker
    const dough = sd.dough;
    const activeStageInfo = DOUGH_STAGES.find((s) => s.key === dough.activeStage) || DOUGH_STAGES[0];
    if ($('#doughActiveBadge')) $('#doughActiveBadge').textContent = `المرحلة: ${activeStageInfo.short}`;
    if ($('#doughStageLabel')) $('#doughStageLabel').textContent = activeStageInfo.label;

    $$('[data-dough-stage]').forEach((btn) => {
      const st = btn.dataset.doughStage;
      btn.classList.toggle('active', st === dough.activeStage);
      btn.classList.toggle('completed', dough.completedStages.includes(st) && st !== dough.activeStage);
    });

    const stageMins = Math.max(1, Number(dough.stageDurationsMin[dough.activeStage]) || activeStageInfo.defaultMin);
    const hrsInput = $('#doughDurationHours');
    const minsInput = $('#doughDurationMins');
    if (hrsInput && document.activeElement !== hrsInput) hrsInput.value = Math.floor(stageMins / 60);
    if (minsInput && document.activeElement !== minsInput) minsInput.value = stageMins % 60;

    updateDoughTimerUI();
    if (dough.running && !doughTimerInterval) syncDoughTimerLoop();

    // 3. Protein Scoop Tracker (Today)
    const todayKey = todayISO();
    const todayLogs = Array.isArray(sd.proteinLogsByDay[todayKey]) ? sd.proteinLogsByDay[todayKey] : [];
    if ($('#proteinTodayCountBadge')) {
      $('#proteinTodayCountBadge').textContent = `اليوم: ${todayLogs.length} سكوب`;
    }
    if ($('#proteinTodayLogList')) {
      $('#proteinTodayLogList').innerHTML = todayLogs.length
        ? todayLogs
            .map(
              (log) => `
          <span class="protein-log-chip">
            <span>${escapeHtml(log.icon || '🥤')} ${escapeHtml(log.label)}</span>
            <small class="text-muted">${escapeHtml(log.time || '')}</small>
            <button type="button" data-del-protein-log="${log.id}" title="تراجع">✕</button>
          </span>`
            )
            .join('')
        : '<span class="text-muted">لم تسجلي سكوب بروتين اليوم بعد — اختاري طريقتكِ المفضلة أعلاه ✨</span>';
    }

    // 4. Sourdough & Protein Recipes
    const recipes = sd.recipes || [];
    if ($('#spRecipesCountBadge')) {
      $('#spRecipesCountBadge').textContent = `${recipes.length} وصفات`;
    }
    if ($('#spRecipesList')) {
      $('#spRecipesList').innerHTML = recipes.length
        ? recipes
            .map(
              (r) => `
          <div class="sp-recipe-item">
            <div style="flex:1 1 auto;">
              <div class="flex-gap" style="flex-wrap:wrap;">
                <strong>${escapeHtml(r.name)}</strong>
                <span class="badge badge-gold">${escapeHtml(r.tag || 'ساوردو & بروتين')}</span>
              </div>
              ${r.ingredients ? `<div class="sp-recipe-ingredients">🥣 ${escapeHtml(r.ingredients)}</div>` : ''}
            </div>
            <div class="flex-gap" style="flex-shrink:0;">
              <button type="button" class="btn btn-sm btn-sky" data-grocery-sp-recipe="${r.id}" title="أضف المكونات للمقاضي">🛒 أضف المكونات للمقاضي</button>
              <button type="button" class="btn btn-sm" data-del-sp-recipe="${r.id}" title="حذف الوصفة">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted">لا توجد وصفات محفوظة بعد — أضيفي مثلاً «بروتين بار الساوردو» 🍞🍪</p>';
    }

    // 5. Pantry Inventory (Tab 2)
    let availCount = 0;
    let lowCount = 0;
    let outCount = 0;
    (pantry.categories || []).forEach((cat) => {
      (cat.items || []).forEach((it) => {
        if (it.status === 'available') availCount++;
        else if (it.status === 'low') lowCount++;
        else if (it.status === 'out') outCount++;
      });
    });

    if ($('#pantryAvailableCount')) $('#pantryAvailableCount').textContent = `🟢 متوفر: ${availCount}`;
    if ($('#pantryLowCount')) $('#pantryLowCount').textContent = `🟡 قارب على النفاد: ${lowCount}`;
    if ($('#pantryOutCount')) $('#pantryOutCount').textContent = `🔴 نفد: ${outCount}`;
    if ($('#pantryDiscardPreview')) $('#pantryDiscardPreview').textContent = `🫙 فائض الساوردو: ${discardGrams} جم`;

    const gridEl = $('#pantryCategoriesGrid');
    if (gridEl) {
      gridEl.innerHTML = (pantry.categories || []).length
        ? pantry.categories
            .map((cat) => {
              const items = cat.items || [];
              const itemsHtml = items.length
                ? items
                    .map(
                      (it) => `
                  <div class="pantry-item-row status-${escapeHtml(it.status || 'available')}">
                    <span class="pantry-item-name">${escapeHtml(it.name)}</span>
                    <div class="pantry-status-group">
                      <button type="button" class="pantry-status-btn ${it.status === 'available' ? 'active-available' : ''}" data-pantry-status="${cat.id}|${it.id}|available" title="متوفر">🟢 متوفر</button>
                      <button type="button" class="pantry-status-btn ${it.status === 'low' ? 'active-low' : ''}" data-pantry-status="${cat.id}|${it.id}|low" title="قارب على النفاد">🟡 قارب</button>
                      <button type="button" class="pantry-status-btn ${it.status === 'out' ? 'active-out' : ''}" data-pantry-status="${cat.id}|${it.id}|out" title="نفد - أضف للمقاضي">🔴 نفد</button>
                      <button type="button" class="btn btn-sm" style="padding:3px 7px;" data-edit-pantry-item="${cat.id}|${it.id}" title="تعديل الاسم">✏️</button>
                      <button type="button" class="btn btn-sm" style="padding:3px 7px;" data-del-pantry-item="${cat.id}|${it.id}" title="حذف">✕</button>
                    </div>
                  </div>`
                    )
                    .join('')
                : '<p class="text-muted" style="font-size:0.82rem;">لا توجد منتجات في هذا التصنيف بعد — أضيفي أول منتج أعلاه ✨</p>';

              return `
                <div class="pantry-cat-card" data-pantry-cat-card="${cat.id}">
                  <div class="pantry-cat-head">
                    <div class="flex-gap">
                      <span class="pantry-cat-title">${escapeHtml(cat.name)}</span>
                      <span class="badge">${items.length}</span>
                    </div>
                    <div class="flex-gap">
                      <button type="button" class="btn btn-sm" data-rename-pantry-cat="${cat.id}" title="تعديل اسم التصنيف">✏️</button>
                      <button type="button" class="btn btn-sm" data-del-pantry-cat="${cat.id}" title="حذف التصنيف">🗑️</button>
                    </div>
                  </div>
                  <div class="form-row">
                    <input type="text" data-pantry-add-input="${cat.id}" placeholder="أضيفي منتجاً لهذا التصنيف..." />
                    <button type="button" class="btn btn-sm btn-mint" style="flex:0 0 auto;" data-pantry-add-btn="${cat.id}">+ إضافة</button>
                  </div>
                  <div class="pantry-items-list">${itemsHtml}</div>
                </div>`;
            })
            .join('')
        : '<p class="text-muted">أضيفي تصنيفاً لبدء جرد مطبخكِ 🧂</p>';
    }
  };

  // =========================================================================
  // Pour-Over Coffee & Tea Corner + Mood & Sweet Pairing (15-Min Cozy Break)
  // =========================================================================
  let pourTimerInterval = null;
  let pourSecondsElapsed = 0;
  let selectedRecipeRating = 5;
  let cozyBreakInterval = null;
  let cozyBreakSeconds = 900; // 15 min
  let cozyBreakPaused = false;

  const updatePourStageUI = () => {
    const ct = state.coffeeTea || { method: 'V60', grams: 15, ratio: 15 };
    const grams = Math.max(5, Number(ct.grams) || 15);
    const ratio = Number(ct.ratio) || 15;
    const totalWater = Math.round(grams * ratio);
    const bloomWater = Math.round(grams * 2);
    const pour1Water = Math.round(totalWater * 0.6);

    if ($('#brewTotalWaterText')) $('#brewTotalWaterText').textContent = `${totalWater} مل`;
    if ($('#stageBloomWater')) $('#stageBloomWater').textContent = `${bloomWater} مل`;
    if ($('#stagePour1Water')) $('#stagePour1Water').textContent = `حتى ${pour1Water} مل`;
    if ($('#stagePour2Water')) $('#stagePour2Water').textContent = `حتى ${totalWater} مل`;
    if ($('#pourTimerDisplay')) $('#pourTimerDisplay').textContent = formatTimer(pourSecondsElapsed);

    const s1 = $('#pourStage1');
    const s2 = $('#pourStage2');
    const s3 = $('#pourStage3');
    const lbl = $('#pourStageLiveLabel');
    if (s1 && s2 && s3 && lbl) {
      [s1, s2, s3].forEach((el) => el.classList.remove('active-stage', 'done-stage'));
      if (pourSecondsElapsed === 0 && !pourTimerInterval) {
        lbl.textContent = `جاهزة للترطيب (Bloom: ${bloomWater} مل) ☕`;
      } else if (pourSecondsElapsed < 45) {
        s1.classList.add('active-stage');
        lbl.textContent = `الآن: الترطيب (Bloom) — صبّي ${bloomWater} مل بهدوء 💧`;
      } else if (pourSecondsElapsed < 90) {
        s1.classList.add('done-stage');
        s2.classList.add('active-stage');
        lbl.textContent = `الآن: الصبة الأولى — حتى ${pour1Water} مل ☕`;
      } else if (pourSecondsElapsed < 150) {
        s1.classList.add('done-stage');
        s2.classList.add('done-stage');
        s3.classList.add('active-stage');
        lbl.textContent = `الآن: الصبة الثانية — حتى ${totalWater} مل ✨`;
      } else {
        s1.classList.add('done-stage');
        s2.classList.add('done-stage');
        s3.classList.add('done-stage');
        lbl.textContent = 'اكتمل الاستخلاص — بالعافية قهوتكِ المقطرة ☕✨';
      }
    }
  };

  const renderCoffee = () => {
    const ct = state.coffeeTea || { method: 'V60', grams: 15, ratio: 15, currentDrinkLabel: 'قهوة مقطرة V60 (15g)', recipes: [] };
    $$('[data-brew-method]').forEach((b) => b.classList.toggle('active', b.dataset.brewMethod === ct.method));
    $$('[data-brew-ratio]').forEach((b) => b.classList.toggle('active', Number(b.dataset.brewRatio) === Number(ct.ratio)));
    if ($('#coffeeGramsInput')) $('#coffeeGramsInput').value = ct.grams || 15;
    updatePourStageUI();

    const drinkLabel = ct.currentDrinkLabel || `قهوة مقطرة ${ct.method} (${ct.grams}g)`;
    const dessertLabel = (state.kitchen && state.kitchen.dessertNote && state.kitchen.dessertNote.trim()) || 'حصة الحلى اليومية 🍫';
    if ($('#pairingDrinkLabel')) $('#pairingDrinkLabel').textContent = drinkLabel;
    if ($('#pairingDessertLabel')) $('#pairingDessertLabel').textContent = dessertLabel;

    const listEl = $('#coffeeRecipesList');
    if (listEl) {
      const recipes = ct.recipes || [];
      listEl.innerHTML = recipes.length
        ? recipes
            .map((r) => {
              const stars = '★'.repeat(r.rating || 5) + '☆'.repeat(5 - (r.rating || 5));
              return `
          <div class="vault-card span-4">
            <div>
              <div class="flex-between mb-8">
                <span class="badge badge-peach">${escapeHtml(r.type)}</span>
                <span class="stars-display">${stars}</span>
              </div>
              <strong style="font-size:1rem;">☕ ${escapeHtml(r.name)}</strong>
              <div class="text-muted mt-8">
                ${r.temp ? `🌡️ ${escapeHtml(r.temp)}°C` : ''}
                ${r.notes ? `${r.temp ? ' • ' : ''}✨ ${escapeHtml(r.notes)}` : ''}
              </div>
            </div>
            <div class="flex-gap mt-8">
              <button type="button" class="btn btn-sm btn-gold" data-pair-recipe="${r.id}">☕ اختر للمزاج</button>
              <button type="button" class="btn btn-sm btn-sky" data-grocery-recipe="${r.id}">🛒 للمقاضي</button>
              <button type="button" class="btn btn-sm" data-del-recipe="${r.id}" title="حذف">✕</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted span-12">دفتر وصفاتكِ فارغ ونظيف — احفظي أول وصفة بن أو شاي مفضلة ☕🍵</p>';
    }
  };

  const startMoodSweetSession = (e) => {
    const ct = state.coffeeTea || { method: 'V60', grams: 15, currentDrinkLabel: 'قهوة مقطرة V60 (15g)' };
    const drink = ct.currentDrinkLabel || `قهوة مقطرة ${ct.method} (${ct.grams}g)`;
    const dessert = (state.kitchen && state.kitchen.dessertNote && state.kitchen.dessertNote.trim()) || 'حصة الحلى اليومية';

    // Sync with Meal Planner dessert allowance + award self-care & daily reward points
    state.kitchen.dessertDone = true;
    state.weeklyPoints = Math.min(100, state.weeklyPoints + 8);
    const selfCareGoal = state.coreGoals.find((g) => g.id === 'selfcare');
    if (selfCareGoal) selfCareGoal.done = true;
    state.wins.push({
      id: Date.now(),
      text: `جلسة المزاج والحلى ☕🍫: ${drink} + ${dessert} (استراحة دافئة 15 دقيقة 🐼)`,
      date: todayISO()
    });
    saveState();

    if ($('#cozyBreakPairSummary')) {
      $('#cozyBreakPairSummary').textContent = `☕ ${drink}  +  🍫 ${dessert}`;
    }

    if (cozyBreakInterval) clearInterval(cozyBreakInterval);
    cozyBreakSeconds = 900;
    cozyBreakPaused = false;
    if ($('#cozyBreakTimerDisplay')) $('#cozyBreakTimerDisplay').textContent = '15:00';
    if ($('#pauseCozyBreakBtn')) $('#pauseCozyBreakBtn').textContent = '⏸️ إيقاف مؤقت';

    openModal('cozyBreakModal');
    if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
    else burstSparkles();
    renderAll();
    showToast('☕🍫🐼 بدأت استراحتكِ الدافئة (15 دقيقة) +8 نقاط عناية بالذات!');

    cozyBreakInterval = setInterval(() => {
      if (cozyBreakPaused) return;
      cozyBreakSeconds--;
      if ($('#cozyBreakTimerDisplay')) {
        $('#cozyBreakTimerDisplay').textContent = formatTimer(Math.max(0, cozyBreakSeconds));
      }
      if (cozyBreakSeconds <= 0) {
        clearInterval(cozyBreakInterval);
        cozyBreakInterval = null;
        burstSparkles();
        showToast('🐼✨ انتهت الاستراحة الدافئة — بالهناء والعافية!');
      }
    }, 1000);
  };

  const renderHealth = () => {
    const h = state.health;
    $('#lastPeriodDate').value = h.lastPeriodDate || '';
    $('#cycleLengthInput').value = h.cycleLength || 28;

    const hasPeriod = Boolean(h.lastPeriodDate);
    const start = hasPeriod ? new Date(h.lastPeriodDate + 'T00:00:00') : null;
    const ovulDayOffset = Math.max(10, (h.cycleLength || 28) - 14);
    const fmtDate = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

    if (hasPeriod && start && !isNaN(start.getTime())) {
      const ovulDate = new Date(start);
      ovulDate.setDate(start.getDate() + ovulDayOffset);
      const nextPeriod = new Date(start);
      nextPeriod.setDate(start.getDate() + (h.cycleLength || 28));
      $('#fertilitySummaryBox').innerHTML = `
        <span>🌸 التبويض المتوقع: <strong class="text-gold">${fmtDate(ovulDate)}</strong></span>
        <span>📅 الدورة القادمة: <strong>${fmtDate(nextPeriod)}</strong></span>
      `;
    } else {
      $('#fertilitySummaryBox').innerHTML = '<span>حدّدي تاريخ آخر دورة لحساب أيام التبويض والخصوبة 🌸</span>';
    }

    // Cycle calendar for current month
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dayNames = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

    let html = dayNames.map((d) => `<div class="cal-day-head">${d}</div>`).join('');
    for (let i = 0; i < firstDay; i++) html += '<div></div>';

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      let cls = '';
      if (hasPeriod && start && !isNaN(start.getTime())) {
        const cellDate = new Date(iso + 'T00:00:00');
        const diff = Math.round((cellDate - start) / (1000 * 3600 * 24));
        const len = h.cycleLength || 28;
        const cycleDay = ((diff % len) + len) % len;
        if (cycleDay >= 0 && cycleDay <= 4) cls = 'cycle-period';
        else if (cycleDay === ovulDayOffset) cls = 'cycle-ovulation';
        else if (cycleDay >= ovulDayOffset - 4 && cycleDay <= ovulDayOffset + 1) cls = 'cycle-fertile';
      }

      const mood = (h.moodsByDay && h.moodsByDay[iso]) || '';
      html += `
        <button type="button" class="cal-cell ${cls} ${iso === todayISO() ? 'today' : ''}" data-mood-day="${iso}">
          <span>${d}</span>
          ${mood ? `<span class="cal-sub">${mood}</span>` : ''}
        </button>`;
    }
    $('#cycleCalendarGrid').innerHTML = html;

    // Supplements
    $('#supplementsList').innerHTML = h.supplements
      .map(
        (s) => `
      <div class="check-item ${s.done ? 'checked' : ''}">
        <div>
          <strong>${escapeHtml(s.name)}</strong>
          <div class="text-muted">⏰ ${escapeHtml(s.timing)}</div>
        </div>
        <div class="flex-gap">
          <button type="button" class="btn btn-sm ${s.done ? 'btn-mint' : 'btn-gold'}" data-toggle-supp="${s.id}">
            ${s.done ? '✓ تم الاستخدام' : 'تم الاستخدام'}
          </button>
          <button type="button" class="btn btn-sm" data-del-supp="${s.id}">✕</button>
        </div>
      </div>`
      )
      .join('');

    // Periodic Renewals
    $('#renewalsList').innerHTML = h.renewals
      .map((r) => {
        const last = new Date(r.lastRenewed + 'T00:00:00');
        const next = new Date(last);
        next.setDate(last.getDate() + Number(r.cycleDays));
        const rem = daysUntil(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`);
        return `
      <div class="glass-card-inner span-4">
        <div class="flex-between mb-8">
          <strong>${escapeHtml(r.name)}</strong>
          <span class="badge ${rem <= 5 ? 'badge-peach' : 'badge-mint'}">${rem > 0 ? `متبقي ${rem} يوم` : 'حان وقت التجديد!'}</span>
        </div>
        <div class="text-muted mb-8">كل ${r.cycleDays} يوم • آخر تجديد: ${r.lastRenewed}</div>
        <button type="button" class="btn btn-sm btn-gold" data-renew-item="${r.id}">🔄 تم التجديد</button>
      </div>`;
      })
      .join('');

    renderSkincareProtocol();
  };

  // =========================================================================
  // Therapeutic Skincare & Body Renewal Protocol (Conflict Check + Weekly Tracker)
  // =========================================================================
  const SKINCARE_TIMING_META = {
    morning: { label: '☀️ صباحي', isMorning: true, isEvening: false, weeklyTarget: 7 },
    evening: { label: '🌙 مسائي', isMorning: false, isEvening: true, weeklyTarget: 7 },
    both: { label: '☀️🌙 صباحي ومسائي', isMorning: true, isEvening: true, weeklyTarget: 7 },
    twice_weekly: { label: '📅 مرتين أسبوعياً (مسائي)', isMorning: false, isEvening: true, weeklyTarget: 2 },
    thrice_weekly: { label: '📅 3 مرات أسبوعياً (مسائي)', isMorning: false, isEvening: true, weeklyTarget: 3 },
    weekly: { label: '📅 مرة أسبوعياً', isMorning: false, isEvening: true, weeklyTarget: 1 }
  };

  const SKINCARE_INGREDIENT_LABELS = {
    gentle: '🌿 مرطب / مهدئ',
    retinol: '🌙 ريتينول / ريتينويد',
    vitc: '🍊 فيتامين C',
    acids: '🧪 أحماض تقشير (AHA/BHA)',
    benzoyl: '🛡️ بنزويل بيروكسايد',
    niacinamide: '💎 نياسيناميد / تفتيح لطيف',
    exfoliant: '✨ مقشر / سنفرة'
  };

  const ensureSkincareProtocol = () => {
    if (!state.health) state.health = defaultState().health;
    if (!state.health.skincareProtocol || typeof state.health.skincareProtocol !== 'object') {
      state.health.skincareProtocol = defaultState().health.skincareProtocol;
    }
    const sp = state.health.skincareProtocol;
    if (!Array.isArray(sp.plans) || !sp.plans.length) {
      sp.plans = defaultState().health.skincareProtocol.plans;
    }
    if (!Array.isArray(sp.products)) sp.products = [];
    if (!sp.activePlanFilter) sp.activePlanFilter = 'all';
    return sp;
  };

  const getCurrentWeekDates = () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - now.getDay());
    const labels = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(sunday);
      dt.setDate(sunday.getDate() + i);
      const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      dates.push({ iso, label: labels[i] });
    }
    return dates;
  };

  const detectSkincareIngredient = (prod) => {
    if (prod.ingredient && prod.ingredient !== 'gentle') return prod.ingredient;
    const n = String(prod.name || '').toLowerCase();
    if (/ريتينول|ريتينويد|تريتينوين|ديفرين|أكرتين|ادابالين|retinol|retinoid|tretinoin|adapalene|differin/.test(n)) return 'retinol';
    if (/فيتامين\s*c|فيتامين\s*سي|vitamin\s*c|ascorbic/.test(n)) return 'vitc';
    if (/جليكوليك|ساليسيليك|لاكتيك|أحماض|احماض|aha|bha|pha|glycolic|salicylic|azelaic/.test(n)) return 'acids';
    if (/بنزويل|benzoyl/.test(n)) return 'benzoyl';
    if (/مقشر|سنفرة|سكراب|scrub|exfoliat/.test(n)) return 'exfoliant';
    if (/نياسيناميد|أربوتين|اربوتين|niacinamide|arbutin/.test(n)) return 'niacinamide';
    return prod.ingredient || 'gentle';
  };

  const analyzeSkincareConflicts = (products) => {
    const warnings = [];
    const conflictIds = new Set();
    const enriched = products.map((p) => ({
      ...p,
      detectedIng: detectSkincareIngredient(p),
      meta: SKINCARE_TIMING_META[p.timing] || SKINCARE_TIMING_META.evening
    }));

    const sharesWindow = (a, b) => (a.meta.isMorning && b.meta.isMorning) || (a.meta.isEvening && b.meta.isEvening);

    // 1. Sun sensitivity: Retinol or Acids scheduled in morning
    const sunSensitiveMorning = enriched.filter((p) => (p.detectedIng === 'retinol' || p.detectedIng === 'acids') && p.meta.isMorning);
    if (sunSensitiveMorning.length) {
      sunSensitiveMorning.forEach((p) => conflictIds.add(p.id));
      warnings.push(
        `☀️ تنبيه حساسية الشمس: (${sunSensitiveMorning.map((p) => p.name).join('، ')}) مضاف في التوقيت الصباحي — الريتينول والأحماض يُفضّل استخدامها مساءً فقط مع الالتزام بواقي الشمس صباحاً.`
      );
    }

    // 2. Pairwise ingredient conflicts
    const seenPairs = new Set();
    for (let i = 0; i < enriched.length; i++) {
      for (let j = i + 1; j < enriched.length; j++) {
        const a = enriched[i];
        const b = enriched[j];
        const pair = [a.detectedIng, b.detectedIng].sort().join('+');
        const sameSlot = sharesWindow(a, b);

        if (pair === 'acids+retinol' && sameSlot && !seenPairs.has('acids+retinol')) {
          seenPairs.add('acids+retinol');
          conflictIds.add(a.id);
          conflictIds.add(b.id);
          warnings.push(
            `⚠️ تعارض مكونات (${a.name} + ${b.name}): الجمع بين الريتينول وأحماض التقشير في نفس التوقيت يسبب تهيّجاً وجفافاً — افصلي بينهما بأيام متبادلة (يوم ريتينول ويوم أحماض).`
          );
        } else if (pair === 'retinol+vitc' && sameSlot && !seenPairs.has('retinol+vitc')) {
          seenPairs.add('retinol+vitc');
          conflictIds.add(a.id);
          conflictIds.add(b.id);
          warnings.push(
            `⚠️ تعارض مكونات (${a.name} + ${b.name}): يُفضّل وضع فيتامين C في الروتين الصباحي والريتينول في الروتين المسائي لتعزيز النتائج وتجنب التهيّج.`
          );
        } else if (pair === 'benzoyl+retinol' && sameSlot && !seenPairs.has('benzoyl+retinol')) {
          seenPairs.add('benzoyl+retinol');
          conflictIds.add(a.id);
          conflictIds.add(b.id);
          warnings.push(
            `⚠️ تعارض مكونات (${a.name} + ${b.name}): البنزويل بيروكسايد قد يُضعف فعالية الريتينول — افصلي بينهما (صباحاً / مساءً).`
          );
        } else if (pair === 'acids+vitc' && sameSlot && !seenPairs.has('acids+vitc')) {
          seenPairs.add('acids+vitc');
          conflictIds.add(a.id);
          conflictIds.add(b.id);
          warnings.push(
            `⚠️ تعارض مكونات (${a.name} + ${b.name}): استخدام فيتامين C مع أحماض التقشير في نفس التوقيت قد يرفع حساسية البشرة — اجعلي فيتامين C صباحاً والأحماض مساءً.`
          );
        } else if (
          (a.detectedIng === 'acids' || a.detectedIng === 'exfoliant') &&
          (b.detectedIng === 'acids' || b.detectedIng === 'exfoliant') &&
          sameSlot &&
          !seenPairs.has('double-exfoliant')
        ) {
          seenPairs.add('double-exfoliant');
          conflictIds.add(a.id);
          conflictIds.add(b.id);
          warnings.push(
            `⚠️ تنبيه فرط تقشير (${a.name} + ${b.name}): يوجد أكثر من مقشر في نفس التوقيت — اكتفي بمقشر واحد في الجلسة لحماية حاجز البشرة.`
          );
        }
      }
    }

    return { warnings, conflictIds };
  };

  const renderSkincareProtocol = () => {
    const sp = ensureSkincareProtocol();
    const weekDates = getCurrentWeekDates();
    const weekSet = new Set(weekDates.map((d) => d.iso));
    const today = todayISO();

    // Populate plan select dropdown
    const planSelect = $('#skinProdPlanSelect');
    if (planSelect) {
      const prevVal = planSelect.value;
      planSelect.innerHTML = sp.plans.map((pl) => `<option value="${pl.id}">${escapeHtml(pl.title)}</option>`).join('');
      if (prevVal && sp.plans.some((pl) => pl.id === prevVal)) planSelect.value = prevVal;
    }

    // Render plans filter pills
    const plansBar = $('#skincarePlansBar');
    if (plansBar) {
      plansBar.innerHTML =
        `<button type="button" class="btn btn-sm ${sp.activePlanFilter === 'all' ? 'active-state' : ''}" data-skin-plan-filter="all">✨ كل الخطط (${sp.products.length})</button>` +
        sp.plans
          .map((pl) => {
            const cnt = sp.products.filter((p) => p.planId === pl.id).length;
            const isDefault = ['plan-spots', 'plan-stretch', 'plan-facehands'].includes(pl.id);
            return `
          <span class="skin-plan-pill-wrap">
            <button type="button" class="btn btn-sm ${sp.activePlanFilter === pl.id ? 'active-state' : ''}" data-skin-plan-filter="${pl.id}" title="${escapeHtml(pl.goal || pl.title)}">
              ${escapeHtml(pl.title)} (${cnt})
            </button>
            ${!isDefault ? `<button type="button" class="btn-mini-del" data-skin-plan-del="${pl.id}" title="حذف الخطة">✕</button>` : ''}
          </span>`;
          })
          .join('');
    }

    // Weekly adherence calculation across all products
    let totalDoneWeek = 0;
    let totalTargetWeek = 0;
    sp.products.forEach((p) => {
      const meta = SKINCARE_TIMING_META[p.timing] || SKINCARE_TIMING_META.evening;
      const dates = Array.isArray(p.appliedDates) ? p.appliedDates : [];
      const doneThisWeek = dates.filter((d) => weekSet.has(d)).length;
      totalDoneWeek += Math.min(doneThisWeek, meta.weeklyTarget);
      totalTargetWeek += meta.weeklyTarget;
    });
    const weekPct = totalTargetWeek > 0 ? Math.min(100, Math.round((totalDoneWeek / totalTargetWeek) * 100)) : 0;

    if ($('#skincareWeeklyBadge')) $('#skincareWeeklyBadge').textContent = `✨ التزام الأسبوع: ${weekPct}%`;
    if ($('#skincareWeeklyStatsText')) {
      $('#skincareWeeklyStatsText').textContent = `${totalDoneWeek} / ${totalTargetWeek} تطبيق هذا الأسبوع`;
    }
    if ($('#skincareWeeklyBar')) $('#skincareWeeklyBar').style.width = `${weekPct}%`;

    // Smart Conflict Analysis
    const { warnings, conflictIds } = analyzeSkincareConflicts(sp.products);
    const banner = $('#skincareConflictBanner');
    if (banner) {
      if (warnings.length) {
        banner.classList.remove('hidden', 'safe');
        banner.classList.add('warning');
        banner.innerHTML = `
          <div class="skincare-conflict-title">🧠 تنبيه ذكي لتعارض المكونات (${warnings.length})</div>
          <ul class="skincare-conflict-list">
            ${warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
          </ul>`;
      } else if (sp.products.length >= 2) {
        banner.classList.remove('hidden', 'warning');
        banner.classList.add('safe');
        banner.innerHTML = '✅ الفحص الذكي للمكونات: لا يوجد تعارض بين منتجاتكِ المسجّلة — روتينكِ آمن ومتوازن ✨';
      } else {
        banner.classList.add('hidden');
      }
    }

    // Render products grid
    const listEl = $('#skincareProductsList');
    if (!listEl) return;

    const filtered = sp.products.filter((p) => sp.activePlanFilter === 'all' || p.planId === sp.activePlanFilter);
    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="span-12"><p class="text-muted">لا توجد منتجات علاجية مسجّلة في هذه الخطة بعد — أضيفي كريماتكِ أو سيروماتكِ أو مقشراتكِ لمتابعة الالتزام الأسبوعي وفحص التعارضات تلقائياً ✨🧴</p></div>';
      return;
    }

    listEl.innerHTML = filtered
      .map((p) => {
        const meta = SKINCARE_TIMING_META[p.timing] || SKINCARE_TIMING_META.evening;
        const plan = sp.plans.find((pl) => pl.id === p.planId);
        const ingKey = detectSkincareIngredient(p);
        const ingLabel = SKINCARE_INGREDIENT_LABELS[ingKey] || SKINCARE_INGREDIENT_LABELS.gentle;
        const appliedDates = Array.isArray(p.appliedDates) ? p.appliedDates : [];
        const appliedToday = appliedDates.includes(today);
        const doneThisWeek = appliedDates.filter((d) => weekSet.has(d)).length;
        const hasConflict = conflictIds.has(p.id);

        return `
      <div class="skincare-prod-card span-6 ${appliedToday ? 'applied-today' : ''} ${hasConflict ? 'has-conflict' : ''}">
        <div class="flex-between" style="align-items:flex-start; gap:8px;">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            <div class="flex-gap mt-4">
              <span class="badge badge-sky">${escapeHtml(p.type || 'سيروم 💧')}</span>
              <span class="badge badge-gold">${meta.label}</span>
              <span class="badge badge-plum">${ingLabel}</span>
              ${hasConflict ? '<span class="badge badge-peach">⚠️ راجعي التنبيه</span>' : ''}
            </div>
            ${plan ? `<div class="text-muted mt-4" style="font-size:0.8rem;">🎯 ${escapeHtml(plan.title)}</div>` : ''}
          </div>
          <button type="button" class="btn btn-sm" data-skin-del="${p.id}" title="حذف المنتج">✕</button>
        </div>

        <div class="skincare-week-strip mt-8">
          <div class="flex-between mb-4" style="font-size:0.8rem;">
            <span class="text-muted">الالتزام الأسبوعي:</span>
            <strong class="${doneThisWeek >= meta.weeklyTarget ? 'text-mint' : 'text-gold'}">${doneThisWeek} / ${meta.weeklyTarget}</strong>
          </div>
          <div class="skincare-day-dots">
            ${weekDates
              .map((d) => {
                const hit = appliedDates.includes(d.iso);
                return `<span class="skin-day-dot ${hit ? 'hit' : ''} ${d.iso === today ? 'today' : ''}" title="${d.iso}">${d.label}</span>`;
              })
              .join('')}
          </div>
        </div>

        <div class="flex-between mt-8">
          <button type="button" class="btn btn-sm ${appliedToday ? 'btn-mint' : 'btn-primary'}" style="width:100%;" data-skin-apply="${p.id}">
            ${appliedToday ? '✓ تم التطبيق اليوم ✨' : 'تم التطبيق ✨'}
          </button>
        </div>
      </div>`;
      })
      .join('');
  };

  const renderInbodyChart = () => {
    const metric = $('#inbodyMetricSelect').value;
    const data = state.fitness.inbody;
    const box = $('#inbodyChartBox');

    if (!data.length) {
      box.innerHTML = '<p class="text-muted">أضيفي قياسات InBody لعرض الرسم البياني.</p>';
      return;
    }

    const vals = data.map((d) => Number(d[metric]));
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const pad = (maxVal - minVal) * 0.2 || 2;
    const low = minVal - pad;
    const high = maxVal + pad;

    const W = 520;
    const H = 175;
    const padX = 36;
    const padY = 24;

    const pts = data.map((d, idx) => {
      const x = data.length === 1 ? W / 2 : padX + (idx / (data.length - 1)) * (W - padX * 2);
      const y = H - padY - ((Number(d[metric]) - low) / (high - low)) * (H - padY * 2);
      return { x, y, val: d[metric], date: d.date.slice(5) };
    });

    const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const areaPoints = `${pts[0].x},${H - padY} ${polyPoints} ${pts[pts.length - 1].x},${H - padY}`;

    box.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:175px; overflow:visible;">
        <defs>
          <linearGradient id="inbodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#D4AF37" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points="${areaPoints}" fill="url(#inbodyGrad)" />
        <polyline points="${polyPoints}" fill="none" stroke="#D4AF37" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        ${pts
          .map(
            (p) => `
          <circle cx="${p.x}" cy="${p.y}" r="5" fill="#FDFBF7" stroke="#D4AF37" stroke-width="2.5" />
          <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">${p.val}</text>
          <text x="${p.x}" y="${H - 4}" text-anchor="middle" fill="currentColor" opacity="0.65" font-size="10">${p.date}</text>
        `
          )
          .join('')}
      </svg>`;
  };

  const renderWeeklyHealthChart = () => {
    const box = $('#weeklyHealthSvgBox');
    if (!box) return;

    const metric = (state.fitness && state.fitness.weeklyChartMetric) || 'steps';
    $$('#weeklyHealthMetricBtns [data-health-metric]').forEach((b) => {
      b.classList.toggle('active', b.dataset.healthMetric === metric);
    });

    const metricConfig = {
      steps: { label: 'الخطوات', unit: 'خطوة', color: '#D4AF37', gradId: 'whGradSteps' },
      water_ml: { label: 'شرب الماء', unit: 'مل', color: '#6599C9', gradId: 'whGradWater' },
      sleep_hours: { label: 'ساعات النوم', unit: 'ساعة', color: '#9A77B5', gradId: 'whGradSleep' }
    };
    const cfg = metricConfig[metric] || metricConfig.steps;

    const history = Array.isArray(state.fitness.healthHistory) ? state.fitness.healthHistory : [];
    if (!history.length) {
      if ($('#weeklyHealthAvgLabel')) {
        $('#weeklyHealthAvgLabel').textContent = 'اضغطي "🔄 تحديث" لجلب بيانات آخر 7 أيام من Supabase';
      }
      if ($('#weeklyHealthBestBadge')) $('#weeklyHealthBestBadge').textContent = '--';
      box.innerHTML =
        '<p class="text-muted" style="text-align:center; padding:24px 10px;">لا توجد بيانات تاريخية من السحابة بعد — سيتم عرض الرسم البياني تلقائياً بمجرد مزامنة جدول daily_health 📊</p>';
      return;
    }

    const vals = history.map((row) => Math.max(0, Number(row[metric]) || 0));
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const maxVal = Math.max(...vals, 1);
    const fmtVal = (v) => (metric === 'sleep_hours' ? v.toFixed(1) : Math.round(v).toLocaleString('en-US'));

    if ($('#weeklyHealthAvgLabel')) {
      $('#weeklyHealthAvgLabel').textContent = `متوسط ${cfg.label} (آخر ${history.length} أيام): ${fmtVal(avg)} ${cfg.unit}`;
    }
    if ($('#weeklyHealthBestBadge')) {
      $('#weeklyHealthBestBadge').textContent = `🏆 أعلى يوم: ${fmtVal(maxVal)} ${cfg.unit}`;
    }

    const W = 560;
    const H = 190;
    const padX = 34;
    const padTop = 30;
    const padBottom = 30;
    const plotW = W - padX * 2;
    const plotH = H - padTop - padBottom;
    const n = history.length;

    const pts = history.map((row, idx) => {
      const v = Math.max(0, Number(row[metric]) || 0);
      const x = n === 1 ? W / 2 : padX + (idx / (n - 1)) * plotW;
      const y = padTop + plotH - (v / maxVal) * plotH;
      const shortDate = String(row.date || '').slice(5); // MM-DD
      return { x, y, v, shortDate };
    });

    const barW = Math.min(34, Math.max(16, Math.floor(plotW / Math.max(n * 2, 1))));
    const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const areaPoints = `${pts[0].x},${padTop + plotH} ${polyPoints} ${pts[pts.length - 1].x},${padTop + plotH}`;

    box.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:195px; overflow:visible;" aria-label="رسم بياني أسبوعي لصحتي">
        <defs>
          <linearGradient id="${cfg.gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${cfg.color}" stop-opacity="0.34" />
            <stop offset="100%" stop-color="${cfg.color}" stop-opacity="0.03" />
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${padTop + plotH}" x2="${W - padX}" y2="${padTop + plotH}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
        ${n > 1 ? `<polygon points="${areaPoints}" fill="url(#${cfg.gradId})" />` : ''}
        ${pts
          .map(
            (p) =>
              `<rect x="${p.x - barW / 2}" y="${p.y}" width="${barW}" height="${Math.max(2, padTop + plotH - p.y)}" rx="7" fill="${cfg.color}" fill-opacity="0.22" />`
          )
          .join('')}
        ${n > 1 ? `<polyline points="${polyPoints}" fill="none" stroke="${cfg.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${pts
          .map(
            (p) => `
          <circle cx="${p.x}" cy="${p.y}" r="5" fill="#FDFBF7" stroke="${cfg.color}" stroke-width="2.6" />
          <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">${fmtVal(p.v)}</text>
          <text x="${p.x}" y="${H - 8}" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="10.5">${p.shortDate}</text>
        `
          )
          .join('')}
      </svg>`;
  };

  const renderFitness = () => {
    const f = state.fitness;
    $('#workoutsList').innerHTML = f.workouts
      .map(
        (w) => `
      <div class="check-item ${w.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-workout="${w.id}">
          <span class="custom-check">${w.done ? '✓' : ''}</span>
          <span class="check-text">${escapeHtml(w.name)}</span>
        </div>
      </div>`
      )
      .join('');

    $('#sleepHoursInput').value = f.sleepHours;
    $('#dailyStepsInput').value = f.dailySteps;
    renderInbodyChart();
    renderWeeklyHealthChart();

    // Appointments
    const sorted = [...f.appointments].sort((a, b) => a.date.localeCompare(b.date));
    $('#appointmentsList').innerHTML = sorted
      .map((a) => {
        const d = daysUntil(a.date);
        const cd = d === 0 ? 'اليوم!' : d > 0 ? `متبقي ${d} يوم` : `مضى ${Math.abs(d)} يوم`;
        const prepHtml =
          a.prep && a.prep.length
            ? `<div class="mt-8 flex-gap">${a.prep
                .map(
                  (p, i) => `
                <button type="button" class="btn btn-sm ${a.prepDone[i] ? 'btn-mint' : ''}" data-toggle-prep="${a.id}:${i}">
                  ${a.prepDone[i] ? '✓' : '○'} ${escapeHtml(p)}
                </button>`
                )
                .join('')}</div>`
            : '';
        const hospBadge =
          a.category === 'guests' && a.hospitalityType
            ? `<span class="badge badge-peach">🫖 ضيافة: ${escapeHtml(a.hospitalityType)}</span>`
            : '';
        return `
      <div class="appt-item cat-${a.category} span-4" style="flex-direction:column; align-items:stretch;">
        <div class="flex-between">
          <strong>${a.category === 'guests' ? '🫖 ' : ''}${escapeHtml(a.title)}</strong>
          <span class="badge">${cd}</span>
        </div>
        <div class="flex-between mt-8">
          <div class="flex-gap">
            <span class="text-muted">📅 ${a.date}</span>
            ${hospBadge}
          </div>
          <button type="button" class="btn btn-sm" data-del-appt="${a.id}">حذف</button>
        </div>
        ${prepHtml}
      </div>`;
      })
      .join('');
  };

  let selectedShopRenewFilter = 'all';
  let selectedAuditFilter = 'all';

  const getShopRenewIcon = (cat) => {
    if (cat === 'مكياج وتجميل') return '💄';
    if (cat === 'ملابس وعبايات') return '👗';
    if (cat === 'أحذية وحقائب') return '👠';
    return '🧴';
  };

  const getAuditBadgeClass = (status) => {
    if (status === 'غسيل جاف') return 'badge-sky';
    if (status === 'تعديل') return 'badge-peach';
    return 'badge-mint';
  };

  const renderWardrobe = () => {
    const w = state.wardrobe || { outfits: [], shoppingRenewals: [], closetAudit: [], weekendBag: [] };
    if (!Array.isArray(w.shoppingRenewals)) w.shoppingRenewals = [];

    // 1. Shopping & Renewal Schedule Grid (Clothes & Makeup)
    const shopBox = $('#shopRenewGrid');
    if (shopBox) {
      const pendingCount = w.shoppingRenewals.filter((x) => !x.purchased).length;
      if ($('#shopRenewCountBadge')) {
        $('#shopRenewCountBadge').textContent = `${pendingCount} عنصر قادم`;
      }
      const list = [...w.shoppingRenewals]
        .filter((item) => selectedShopRenewFilter === 'all' || item.category === selectedShopRenewFilter)
        .sort((a, b) => {
          if (Boolean(a.purchased) !== Boolean(b.purchased)) return a.purchased ? 1 : -1;
          return (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31');
        });

      shopBox.innerHTML = list.length
        ? list
            .map((item) => {
              const d = item.date ? daysUntil(item.date) : null;
              const isDueSoon = !item.purchased && d !== null && d <= 7;
              const cdText = item.purchased
                ? '✅ تم الشراء / التجديد'
                : d === null
                  ? 'بدون تاريخ محدد'
                  : d === 0
                    ? 'اليوم! 🛍️'
                    : d > 0
                      ? `متبقي ${d} يوم`
                      : `حان وقت التجديد ✨`;
              return `
          <div class="shop-renew-card ${item.purchased ? 'purchased' : ''} ${isDueSoon ? 'due-soon' : ''} span-6">
            <div class="flex-between">
              <span class="badge badge-plum">${getShopRenewIcon(item.category)} ${escapeHtml(item.category)}</span>
              <span class="badge ${item.purchased ? 'badge-mint' : isDueSoon ? 'badge-gold' : ''}">${cdText}</span>
            </div>
            <strong style="font-size:0.98rem;">${escapeHtml(item.name)}</strong>
            ${item.date ? `<div class="text-muted" style="font-size:0.8rem;">📅 الموعد: ${escapeHtml(item.date)}</div>` : ''}
            ${item.note ? `<div class="text-muted" style="font-size:0.8rem;">📝 ${escapeHtml(item.note)}</div>` : ''}
            <div class="flex-between mt-4">
              <button type="button" class="btn btn-sm ${item.purchased ? 'btn-mint' : 'btn-gold'}" data-toggle-shoprenew="${item.id}">
                ${item.purchased ? '↺ إعادة للقائمة' : '✓ تم الشراء / التجديد'}
              </button>
              <button type="button" class="btn btn-sm" data-del-shoprenew="${item.id}" title="حذف">✕</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted span-12">لا توجد مواعيد شراء أو تجديد في هذا التصنيف بعد — أضيفي أول منتج مكياج أو قطعة ملابس 🛍️💄</p>';
    }

    // 2. Closet Audit List
    const auditBox = $('#closetAuditList');
    if (auditBox) {
      const items = (w.closetAudit || []).filter(
        (i) => selectedAuditFilter === 'all' || i.status === selectedAuditFilter
      );
      auditBox.innerHTML = items.length
        ? items
            .map(
              (item) => `
          <div class="check-item ${item.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-audit="${item.id}">
              <span class="custom-check">${item.done ? '✓' : ''}</span>
              <div>
                <div class="check-text">${escapeHtml(item.name)}</div>
                ${item.note ? `<div class="text-muted" style="font-size:0.75rem;">${escapeHtml(item.note)}</div>` : ''}
              </div>
            </div>
            <div class="flex-gap">
              <span class="badge ${getAuditBadgeClass(item.status)}">${escapeHtml(item.status)}</span>
              <button type="button" class="btn btn-sm" data-del-audit="${item.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted">غرفة الملابس مرتبة تماماً ولا توجد قطع معلّقة هنا ✨</p>';
    }

    // 3. Weekend Bag Checklist
    const bagBox = $('#weekendBagList');
    if (bagBox) {
      const bag = w.weekendBag || [];
      const doneBag = bag.filter((b) => b.done).length;
      if ($('#weekendBagCountBadge')) {
        $('#weekendBagCountBadge').textContent = `${doneBag} / ${bag.length} جاهز`;
      }
      bagBox.innerHTML = bag.length
        ? bag
            .map(
              (item) => `
          <div class="check-item span-6 ${item.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-bag="${item.id}">
              <span class="custom-check">${item.done ? '✓' : ''}</span>
              <span class="check-text">${escapeHtml(item.text)}</span>
            </div>
            <button type="button" class="btn btn-sm" data-del-bag="${item.id}" title="حذف">✕</button>
          </div>`
            )
            .join('')
        : '<p class="text-muted span-12">أضيفي أساسيات حقيبة الويكند هنا 🧳</p>';
    }
  };

  let selectedSpotRating = 5;
  let selectedSpotVerdict = 'return'; // 'return' | 'once'

  const renderVault = () => {
    // 1. Saved Inspiration
    const filterVal = $('#inspFilterSelect') ? $('#inspFilterSelect').value : 'all';
    const items = (state.inspirations || []).filter((i) => filterVal === 'all' || i.category === filterVal);
    const inspBox = $('#inspirationVaultList');
    if (inspBox) {
      inspBox.innerHTML = items.length
        ? items
            .map(
              (item) => `
          <div class="vault-card span-6">
            <div>
              <div class="flex-between mb-8">
                <span class="badge badge-plum">${escapeHtml(item.category)}</span>
                <button type="button" class="btn btn-sm" data-del-insp="${item.id}" title="حذف">✕</button>
              </div>
              <strong>${escapeHtml(item.title)}</strong>
              ${
                item.url
                  ? `<div class="mt-8"><a class="vault-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">🔗 فتح الرابط ↗</a></div>`
                  : ''
              }
            </div>
            <div class="flex-gap mt-8">
              <button type="button" class="btn btn-sm btn-gold" style="flex:1;" data-move-insp="${item.id}">
                ⚡ نقل إلى مهام اليوم
              </button>
              <button type="button" class="btn btn-sm btn-sky" data-grocery-insp="${item.id}">
                🛒 أضف للمقاضي
              </button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted span-12">لا توجد عناصر محفوظة في هذا التصنيف بعد — أضيفي أول فيديو أو روتين ملهم!</p>';
    }

    // 2. My Spots & Reviews
    const spotsBox = $('#spotsReviewsList');
    if (spotsBox) {
      const spots = state.spots || [];
      spotsBox.innerHTML = spots.length
        ? spots
            .map((s) => {
              const stars = '★'.repeat(s.rating) + '☆'.repeat(5 - s.rating);
              return `
          <div class="vault-card span-6">
            <div>
              <div class="flex-between mb-8">
                <span class="badge badge-sky">${escapeHtml(s.category)}</span>
                <span class="stars-display" title="${s.rating} من 5">${stars}</span>
              </div>
              <strong style="font-size:1rem;">${escapeHtml(s.name)}</strong>
              ${s.note ? `<p class="text-muted mt-8">📝 ${escapeHtml(s.note)}</p>` : ''}
            </div>
            <div class="flex-between mt-8">
              <button type="button" class="btn btn-sm ${s.worthReturning ? 'btn-peach' : ''}" data-toggle-spot-verdict="${s.id}">
                ${s.worthReturning ? '❤️ يستحق العودة' : '✨ تجربة لمرة واحدة'}
              </button>
              <button type="button" class="btn btn-sm" data-del-spot="${s.id}">حذف</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted span-12">سجّلي أول مطعم أو مقهى جربتيه مع تقييمك بالنجوم الذهبية ✨</p>';
    }
  };

  const renderSyncModal = () => {
    if (!window.AuraSync) return;
    const st = window.AuraSync.getStatus();
    const cfg = window.AuraSync.getCloudConfig() || {};
    const statusText =
      st.mode === 'connected'
        ? 'متصل بالسحابة ☁️'
        : st.mode === 'configured'
        ? 'تم حفظ إعدادات Firebase (جاهز للتفعيل) ☁️'
        : 'حفظ محلي نشط + بنية مهيأة لـ Firebase ✅';
    $('#syncStatusSummary').innerHTML = `
      <div class="flex-between mb-8"><strong>الحالة:</strong><span class="badge badge-mint">${statusText}</span></div>
      <div class="text-muted">معرّف الجهاز: <code>${escapeHtml(st.deviceId)}</code> • الإصدار: v${st.schemaVersion}</div>
      <div class="text-muted mt-8">آخر حفظ محلي: ${st.lastLocalSave ? new Date(st.lastLocalSave).toLocaleString('ar-SA') : 'الآن'}</div>
    `;
    $('#firebaseProjectIdInput').value = cfg.projectId || '';
    $('#firebaseApiKeyInput').value = cfg.apiKey || '';
  };

  // =========================================================================
  // Triple Date System & Daily Spiritual Card (Mafatih al-Jinan + Ja'fari)
  // =========================================================================
  let currentSpiritualBundle = null;
  let currentSmartTaskFilter = 'today';

  const SECTION_META = {
    cleaning: { label: 'تنظيف', icon: '🏡', badgeClass: 'badge-mint' },
    care: { label: 'عناية', icon: '🌸', badgeClass: 'badge-peach' },
    study: { label: 'دراسة', icon: '📘', badgeClass: 'badge-sky' },
    general: { label: 'مهام عامة', icon: '✨', badgeClass: 'badge-plum' }
  };

  const RECURRENCE_LABELS = {
    once: 'مرة واحدة',
    daily: 'يومي',
    every2days: 'كل يومين',
    weekly: 'أسبوعي',
    monthly: 'شهري',
    smart: 'تلقائي ذكي 🤖'
  };

  const ensureSpiritualState = () => {
    if (!state.spiritual || typeof state.spiritual !== 'object') {
      state.spiritual = { jafariOffset: 0, tasbihDate: '', tasbihCount: 0, readerFontRem: 1.18 };
    }
    const today = todayISO();
    if (state.spiritual.tasbihDate !== today) {
      state.spiritual.tasbihDate = today;
      state.spiritual.tasbihCount = 0;
    }
    if (!Array.isArray(state.husbandDays)) state.husbandDays = [5, 6];
    if (!Array.isArray(state.smartTasks)) state.smartTasks = [];
  };

  const openSpiritualReader = (title, source, fullText) => {
    ensureSpiritualState();
    const titleEl = $('#readerModalTitle');
    const srcEl = $('#readerModalSource');
    const contentEl = $('#readerModalContent');
    if (!titleEl || !contentEl) return;
    titleEl.textContent = title || 'قراءة الدعاء';
    if (srcEl) srcEl.textContent = source || 'مفاتيح الجنان';
    contentEl.textContent = fullText || '';
    contentEl.style.fontSize = `${state.spiritual.readerFontRem || 1.18}rem`;
    openModal('spiritualReaderModal');
  };

  const renderSpiritualAndDates = () => {
    if (!window.AuraSpiritual) return;
    ensureSpiritualState();

    const now = new Date();
    const offset = parseInt(state.spiritual.jafariOffset, 10) || 0;
    const bundle = window.AuraSpiritual.getDailyBundle(now, offset);
    currentSpiritualBundle = bundle;

    // 1. Top Bar Triple Dates
    const gregEl = $('#headerGregDate');
    const uqEl = $('#headerUmmAlQuraDate');
    const jafEl = $('#headerJafariDate');
    const offEl = $('#jafariOffsetBadge');
    if (gregEl) gregEl.textContent = bundle.gregorian.full;
    if (uqEl) uqEl.textContent = `${bundle.ummAlQura.weekday}، ${bundle.ummAlQura.formatted}`;
    if (jafEl) jafEl.textContent = bundle.jafari.formatted;
    if (offEl) offEl.textContent = offset > 0 ? `+${offset}` : String(offset);

    // 2. Occasion Visual State (joy | mourning | special | normal)
    const occ = bundle.occasion || { type: 'normal' };
    document.documentElement.setAttribute('data-occasion-mood', occ.type || 'normal');

    const cardEl = $('#spiritualDailyCard');
    const emblemEl = $('#spiritualEmblem');
    const subEl = $('#spiritualDateSub');
    const badgeEl = $('#spiritualOccasionBadge');
    const bannerEl = $('#spiritualOccasionBanner');
    const bIconEl = $('#occasionBannerIcon');
    const bTitleEl = $('#occasionBannerTitle');
    const bMsgEl = $('#occasionBannerMsg');

    if (cardEl) cardEl.setAttribute('data-occasion', occ.type || 'normal');
    if (subEl) subEl.textContent = `${bundle.weekly.dayName} • ${bundle.jafari.formatted} (التقويم الجعفري الشرعي)`;

    if (occ.type === 'joy') {
      if (emblemEl) emblemEl.textContent = '🎊';
      if (badgeEl) {
        badgeEl.className = 'badge badge-gold spiritual-occasion-pill';
        badgeEl.textContent = '🎊✨ يوم فرح ومناسبة سعيدة';
        badgeEl.classList.remove('hidden');
      }
      if (bannerEl) {
        bIconEl.textContent = '🎊✨';
        bTitleEl.textContent = occ.title;
        bMsgEl.textContent = occ.message;
        bannerEl.classList.remove('hidden');
      }
    } else if (occ.type === 'mourning') {
      if (emblemEl) emblemEl.textContent = '🏴';
      if (badgeEl) {
        badgeEl.className = 'badge spiritual-occasion-pill';
        badgeEl.textContent = '🏴🕊️ يوم عزاء ومواساة (تأثيرات الاحتفال هادئة)';
        badgeEl.classList.remove('hidden');
      }
      if (bannerEl) {
        bIconEl.textContent = '🏴🕊️';
        bTitleEl.textContent = occ.title;
        bMsgEl.textContent = occ.message;
        bannerEl.classList.remove('hidden');
      }
    } else if (occ.type === 'special') {
      if (emblemEl) emblemEl.textContent = '🌿';
      if (badgeEl) {
        badgeEl.className = 'badge badge-mint spiritual-occasion-pill';
        badgeEl.textContent = '🌿 يوم مميز ومستحبات';
        badgeEl.classList.remove('hidden');
      }
      if (bannerEl) {
        bIconEl.textContent = '🌿';
        bTitleEl.textContent = occ.title;
        bMsgEl.textContent = occ.message;
        bannerEl.classList.remove('hidden');
      }
    } else {
      if (emblemEl) emblemEl.textContent = '🕌';
      if (badgeEl) badgeEl.classList.add('hidden');
      if (bannerEl) bannerEl.classList.add('hidden');
    }

    // 3. Daily Dua
    if ($('#dailyDuaTitle')) $('#dailyDuaTitle').textContent = bundle.weekly.dua.title;
    if ($('#dailyDuaSource')) $('#dailyDuaSource').textContent = bundle.weekly.dua.source;
    if ($('#dailyDuaExcerpt')) $('#dailyDuaExcerpt').textContent = bundle.weekly.dua.excerpt;

    // 4. Daily Dhikr & Interactive Tasbih Counter
    const target = bundle.weekly.dhikr.target || 100;
    const count = state.spiritual.tasbihCount || 0;
    const pct = Math.min(100, Math.round((count / target) * 100));
    if ($('#dailyDhikrText')) $('#dailyDhikrText').textContent = bundle.weekly.dhikr.text;
    if ($('#dailyDhikrVirtue')) $('#dailyDhikrVirtue').textContent = bundle.weekly.dhikr.virtue;
    if ($('#tasbihCountBadge')) $('#tasbihCountBadge').textContent = `${count} / ${target}`;
    if ($('#tasbihTapCount')) $('#tasbihTapCount').textContent = String(count);
    if ($('#tasbihProgressBar')) $('#tasbihProgressBar').style.width = `${pct}%`;

    // 5. Daily Ziyarah
    if ($('#dailyZiyarahDay')) $('#dailyZiyarahDay').textContent = `يوم ${bundle.weekly.dayName}`;
    if ($('#dailyZiyarahTitle')) $('#dailyZiyarahTitle').textContent = bundle.weekly.ziyarah.title;
    if ($('#dailyZiyarahExcerpt')) $('#dailyZiyarahExcerpt').textContent = bundle.weekly.ziyarah.excerpt;

    // 6. Extra Recommended Deeds
    const extraEl = $('#extraDeedsList');
    if (extraEl) {
      extraEl.innerHTML = (bundle.extraDeeds || [])
        .map(
          (d) => `
          <div class="extra-deed-item">
            <div class="extra-deed-top">
              <span>${d.icon} ${escapeHtml(d.title)}</span>
              ${
                d.textKey
                  ? `<button type="button" class="btn-mini-adj" data-read-extra="${escapeHtml(d.textKey)}">قراءة 📖</button>`
                  : ''
              }
            </div>
            <div class="extra-deed-desc">${escapeHtml(d.desc)}</div>
          </div>`
        )
        .join('');
    }
  };

  // =========================================================================
  // Smart Task Recurrence & Auto-Scheduler (Sun-Thu, away from Husband Days)
  // =========================================================================
  const pickSmartAutoDay = () => {
    ensureSpiritualState();
    const weekdays = (window.AuraSpiritual && window.AuraSpiritual.ARABIC_WEEKDAYS) || [
      'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
    ];
    const husbandSet = new Set((state.husbandDays || [5, 6]).map(Number));
    let candidates = [0, 1, 2, 3, 4].filter((d) => !husbandSet.has(d));
    if (!candidates.length) candidates = [0, 1, 2, 3, 4];

    const loads = {};
    candidates.forEach((d) => {
      let score = 0;
      // 1. Existing rooms cleaning tasks on day d
      const roomDay = (state.roomsSchedule || []).find((r) => Number(r.dayIndex) === d);
      if (roomDay && Array.isArray(roomDay.tasks)) {
        score += roomDay.tasks.length;
      }
      // 2. Existing weekly / smart tasks scheduled on day d
      (state.smartTasks || []).forEach((t) => {
        if ((t.recurrence === 'weekly' || t.recurrence === 'smart') && Number(t.weekDay) === d) {
          score += 1;
        }
      });
      // 3. Upcoming appointments within next 7 days falling on weekday d
      ((state.fitness && state.fitness.appointments) || []).forEach((a) => {
        if (!a.date) return;
        const diff = daysUntil(a.date);
        if (diff >= 0 && diff <= 7) {
          const dt = new Date(a.date + 'T00:00:00');
          if (dt.getDay() === d) score += 1;
        }
      });
      loads[d] = score;
    });

    let bestDay = candidates[0];
    let bestLoad = loads[bestDay];
    candidates.forEach((d) => {
      if (loads[d] < bestLoad) {
        bestDay = d;
        bestLoad = loads[d];
      }
    });

    const dayName = weekdays[bestDay] || 'الخميس';
    const reason =
      bestLoad === 0
        ? `تم اختيار يوم ${dayName} لأنه فارغ تماماً (0 مهام مزدحمة) وبعيد عن أيام تواجد زوجك 🤍`
        : `تم اختيار يوم ${dayName} لأنه الأقل ازدحاماً (${bestLoad} مهام فقط) بين الأحد والخميس وبعيد عن أيام تواجد زوجك 🤍`;

    return { dayIndex: bestDay, dayName, load: bestLoad, reason };
  };

  const isSmartTaskDueToday = (task, now = new Date()) => {
    const todayStr = todayISO();
    const dow = now.getDay();
    const dom = now.getDate();

    switch (task.recurrence) {
      case 'daily':
        return true;
      case 'every2days': {
        if (!task.startDate) return true;
        const start = new Date(task.startDate + 'T00:00:00');
        const cur = new Date(todayStr + 'T00:00:00');
        const diffDays = Math.round((cur - start) / 86400000);
        return diffDays >= 0 && diffDays % 2 === 0;
      }
      case 'weekly':
      case 'smart':
        return dow === Number(task.weekDay);
      case 'monthly':
        return dom === Number(task.monthDay);
      case 'once':
      default: {
        const doneAny = task.completedDates && Object.keys(task.completedDates).length > 0;
        if (doneAny && !(task.completedDates && task.completedDates[todayStr])) return false;
        return !task.startDate || task.startDate <= todayStr;
      }
    }
  };

  const describeSmartTaskSchedule = (task) => {
    const weekdays = (window.AuraSpiritual && window.AuraSpiritual.ARABIC_WEEKDAYS) || [
      'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
    ];
    if (task.recurrence === 'weekly') return `كل ${weekdays[Number(task.weekDay)] || ''}`;
    if (task.recurrence === 'smart') return `🤖 تلقائي ذكي: كل ${weekdays[Number(task.weekDay)] || ''}`;
    if (task.recurrence === 'monthly') return `يوم ${task.monthDay || 1} من كل شهر`;
    return RECURRENCE_LABELS[task.recurrence] || 'مرة واحدة';
  };

  const renderSmartTaskRow = (task, showSectionBadge = true) => {
    const todayStr = todayISO();
    const isDoneToday = Boolean(task.completedDates && task.completedDates[todayStr]);
    const dueToday = isSmartTaskDueToday(task);
    const sec = SECTION_META[task.section] || SECTION_META.general;
    const schedLabel = describeSmartTaskSchedule(task);

    return `
      <div class="check-item ${isDoneToday ? 'done' : ''}">
        <label>
          <input type="checkbox" data-toggle-st="${escapeHtml(task.id)}" ${isDoneToday ? 'checked' : ''} />
          <div>
            <span>${escapeHtml(task.title)}</span>
            <div class="smart-task-meta">
              ${showSectionBadge ? `<span class="badge ${sec.badgeClass}">${sec.icon} ${sec.label}</span>` : ''}
              <span class="badge badge-gold">🔄 ${escapeHtml(schedLabel)}</span>
              ${dueToday ? `<span class="badge badge-mint">مستحقة اليوم</span>` : `<span class="badge">مجدولة لاحقاً</span>`}
            </div>
            ${task.autoReason ? `<div class="text-muted" style="font-size:0.75rem; margin-top:3px;">${escapeHtml(task.autoReason)}</div>` : ''}
          </div>
        </label>
        <button type="button" class="btn btn-icon btn-sm" data-del-st="${escapeHtml(task.id)}" title="حذف المهمة">✕</button>
      </div>
    `;
  };

  const updateSmartAutoPreviewUI = () => {
    const rec = $('#smartTaskRecurrenceSelect') ? $('#smartTaskRecurrenceSelect').value : 'once';
    const wWrap = $('#smartTaskWeeklyWrap');
    const mWrap = $('#smartTaskMonthlyWrap');
    const aPrev = $('#smartTaskAutoPreview');
    if (wWrap) wWrap.classList.toggle('hidden', rec !== 'weekly');
    if (mWrap) mWrap.classList.toggle('hidden', rec !== 'monthly');
    if (aPrev) {
      if (rec === 'smart') {
        const pick = pickSmartAutoDay();
        if ($('#smartAutoDayBadge')) $('#smartAutoDayBadge').textContent = `يوم ${pick.dayName}`;
        if ($('#smartAutoReasonText')) $('#smartAutoReasonText').textContent = pick.reason;
        aPrev.classList.remove('hidden');
      } else {
        aPrev.classList.add('hidden');
      }
    }
  };

  const renderSmartTasks = () => {
    ensureSpiritualState();
    const weekdays = (window.AuraSpiritual && window.AuraSpiritual.ARABIC_WEEKDAYS) || [
      'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
    ];

    // 1. Render Husband Presence Days picker in Planner
    const hPicker = $('#husbandDaysPicker');
    if (hPicker) {
      const hSet = new Set((state.husbandDays || [5, 6]).map(Number));
      hPicker.innerHTML = weekdays
        .map(
          (name, idx) => `
          <button type="button" class="day-chip-btn ${hSet.has(idx) ? 'active' : ''}" data-toggle-hday="${idx}">
            ${hSet.has(idx) ? '🤍 ' : ''}${name}
          </button>`
        )
        .join('');
    }

    // 2. Render Planner Hub list (with filter)
    const plannerList = $('#plannerSmartTasksList');
    if (plannerList) {
      let tasks = [...(state.smartTasks || [])];
      if (currentSmartTaskFilter === 'today') {
        tasks = tasks.filter((t) => isSmartTaskDueToday(t));
      } else if (currentSmartTaskFilter !== 'all') {
        tasks = tasks.filter((t) => t.section === currentSmartTaskFilter);
      }
      plannerList.innerHTML = tasks.length
        ? tasks.map((t) => renderSmartTaskRow(t, true)).join('')
        : `<div class="glass-card-inner text-muted" style="text-align:center;">
            ${currentSmartTaskFilter === 'today'
              ? 'لا توجد مهام متكررة مستحقة اليوم ✨ اضغطي "+ مهمة جديدة بتكرار مرن 🔄" لإضافة مهامك!'
              : 'لا توجد مهام في هذا القسم بعد — أضيفي أول مهمة متكررة أو ذكية الآن 🔄'}
           </div>`;
    }

    // 3. Render Section-specific lists (cleaning, care, study)
    ['cleaning', 'care', 'study'].forEach((secKey) => {
      const el = $(`#sectionSmartTasks-${secKey}`);
      if (!el) return;
      const list = (state.smartTasks || []).filter((t) => t.section === secKey);
      el.innerHTML = list.length
        ? list.map((t) => renderSmartTaskRow(t, false)).join('')
        : `<div class="glass-card-inner text-muted" style="text-align:center; font-size:0.85rem;">
            لا توجد مهام متكررة في قسم ${SECTION_META[secKey].label} بعد — أضيفي مهمة بتكرار مرن أو تحديد ذكي 🤖
           </div>`;
    });
  };

  const renderAll = () => {
    applyTheme();
    applyModes();
    renderSpiritualAndDates();
    renderPrayerTimes();
    renderSmartTasks();
    renderOverview();
    renderPlanner();
    renderCareer();
    renderHome();
    renderFinance();
    renderKitchen();
    renderCoffee();
    renderHealth();
    renderFitness();
    renderWardrobe();
    renderVault();
  };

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

  // =========================================================================
  // Event Listeners
  // =========================================================================
  const bindEvents = () => {
    // Dual Theme Switcher
    $('#themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'pastel' ? 'victorian' : 'pastel';
      saveState();
      applyTheme();
      showToast(state.theme === 'victorian' ? '🌙 تم تفعيل الوضع الليلي الفيكتوري' : '☀️ تم تفعيل الوضع النهاري الباستيل');
    });

    // Weekly Mode Switcher
    $$('[data-weekmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.weekMode = btn.dataset.weekmode;
        saveState();
        renderAll();
        showToast(state.weekMode === 'husband' ? '🤍 وضع تواجد زوجي / الويكند مفعّل' : '✨ وضع الإنجاز (الأحد - الخميس) مفعّل');
      });
    });

    // Energy Buttons
    $$('.energy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.energy = btn.dataset.energy;
        saveState();
        applyModes();
      });
    });

    // Mandatory Rest Day
    const toggleRest = () => {
      state.restDay = !state.restDay;
      saveState();
      applyModes();
      if (state.restDay) showToast('🐼🌿 يوم راحة إجبارية — استرخي تماماً بدون أي تأنيب!');
    };
    $('#restDayBtn').addEventListener('click', toggleRest);
    $('#endRestDayBtn').addEventListener('click', toggleRest);

    // Focus Mode (Hide completed tasks & secondary sections)
    const toggleFocusMode = () => {
      state.focusMode = !state.focusMode;
      saveState();
      applyModes();
      showToast(state.focusMode ? '🎯 تم تفعيل وضع التركيز — المهام المتبقية لليوم فقط!' : '✨ تم إغلاق وضع التركيز وعرض كل الأقسام.');
    };
    if ($('#focusModeBtn')) $('#focusModeBtn').addEventListener('click', toggleFocusMode);
    if ($('#exitFocusModeBtn')) $('#exitFocusModeBtn').addEventListener('click', toggleFocusMode);

    // Tabs Navigation & Quick Jumps
    $$('.nav-tab').forEach((tab) => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    $$('[data-goto]').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.goto)));

    // Fresh Start Without Resetting Streak
    const handleFreshStart = (e) => {
      state.coreGoals.forEach((g) => (g.done = false));
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderAll();
      showToast(`✨ بداية جديدة من هذه اللحظة! سلسلتك (${state.streak} أيام) محفوظة بالكامل.`);
    };
    $('#freshStartBtn').addEventListener('click', handleFreshStart);
    $('#freshStartOverviewBtn').addEventListener('click', handleFreshStart);

    // Random 10-Min Step Modal
    $('#randomStepBtn').addEventListener('click', () => {
      rollRandomStep();
      openModal('randomStepModal');
    });
    $('#rerollStepBtn').addEventListener('click', rollRandomStep);
    $('#startRandomTimerBtn').addEventListener('click', () => {
      if (randomTimerInterval) clearInterval(randomTimerInterval);
      showToast('⏱️ انطلقنا! 10 دقائق فقط وتنتهي الخطوة!');
      randomTimerInterval = setInterval(() => {
        randomSeconds--;
        $('#randomTimerDisplay').textContent = formatTimer(Math.max(0, randomSeconds));
        if (randomSeconds <= 0) {
          clearInterval(randomTimerInterval);
          burstSparkles();
          showToast('🎉 رائعة! أنجزتِ خطوة الـ 10 دقائق!');
        }
      }, 1000);
    });

    // Quick Idea FAB & Modal
    const openIdea = () => {
      $('#ideaTextInput').value = '';
      openModal('ideaModal');
    };
    $('#fabQuickIdea').addEventListener('click', openIdea);
    $('#openIdeaModalFromCard').addEventListener('click', openIdea);
    $('#saveIdeaBtn').addEventListener('click', () => {
      const text = $('#ideaTextInput').value.trim();
      if (!text) return;
      state.ideas.unshift({ id: Date.now(), category: $('#ideaCategorySelect').value, text });
      saveState();
      closeModal('ideaModal');
      renderOverview();
      burstSparkles();
      showToast('💡 تم حفظ فكرتكِ بنجاح!');
    });

    // Close modals
    $$('[data-close-modal]').forEach((btn) => btn.addEventListener('click', () => closeModal(btn.dataset.closeModal)));
    $$('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.remove('open');
      });
    });

    // Date Night & Me-Time Deck
    $$('[data-deck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentDeckMode = btn.dataset.deck;
        $$('[data-deck]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    $('#drawDeckCardBtn').addEventListener('click', () => drawFromDeck(currentDeckMode));
    $('#quickDrawSoloBtn').addEventListener('click', () => drawFromDeck('solo'));
    $('#quickDrawCoupleBtn').addEventListener('click', () => drawFromDeck('couple'));

    // Win Jar
    $('#addWinBtn').addEventListener('click', (e) => {
      const val = $('#winInput').value.trim();
      if (!val) return;
      state.wins.push({ id: Date.now(), text: val, date: todayISO() });
      $('#winInput').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderPlanner();
      showToast('✨ أُضيف إنجازكِ إلى خزنة الامتنان!');
    });

    const pickRandomWin = () => {
      if (!state.wins.length) return showToast('أضيفي أول انتصار صغير في خزنتك ✨');
      const w = state.wins[Math.floor(Math.random() * state.wins.length)];
      $('#winJarHighlight').classList.remove('hidden');
      $('#winJarHighlight').innerHTML = `🌟 <strong>تذكير بإنجازكِ الجميل:</strong> ${escapeHtml(w.text)}`;
      $('#overviewCardDrawBox').textContent = `✨ انتصار من خزنتك: ${w.text}`;
      burstSparkles();
    };
    $('#drawRandomWinBtn').addEventListener('click', pickRandomWin);
    $('#quickRandomWinBtn').addEventListener('click', pickRandomWin);

    // Career: STEP & Courses
    $('#addStepScoreBtn').addEventListener('click', (e) => {
      const l = Number($('#stepListening').value);
      const r = Number($('#stepReading').value);
      const g = Number($('#stepGrammar').value);
      if (!l && !r && !g) return showToast('أدخلي درجات الاختبار التجريبي أولاً');
      state.stepScores.push({ id: Date.now(), date: todayISO(), listening: l, reading: r, grammar: g });
      $('#stepListening').value = '';
      $('#stepReading').value = '';
      $('#stepGrammar').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderCareer();
      showToast('📘 تم تسجيل درجتك في مقياس STEP!');
    });

    $('#addCourseBtn').addEventListener('click', () => {
      const name = $('#courseNameInput').value.trim();
      const platform = $('#coursePlatformInput').value.trim() || 'دروب';
      const total = Math.max(1, Number($('#courseTotalInput').value) || 10);
      if (!name) return;
      state.courses.push({ id: Date.now(), name, platform, done: 0, total });
      $('#courseNameInput').value = '';
      saveState();
      renderCareer();
    });

    // Home: Cat Inventory
    $('#addCatInvBtn').addEventListener('click', () => {
      const name = $('#catInvName').value.trim();
      const date = $('#catInvDate').value || todayISO();
      const note = $('#catInvNote').value.trim() || 'متابعة 6 شهور';
      if (!name) return;
      state.catInventory.unshift({ id: Date.now(), name, date, note });
      $('#catInvName').value = '';
      $('#catInvNote').value = '';
      saveState();
      renderHome();
      showToast('🐱 تم تحديث مخزون قطتكِ الصغيرة!');
    });

    // Finance: Wallet 1 Splitter
    $('#splitIncomeBtn').addEventListener('click', (e) => {
      const amount = Number($('#incomeAmountInput').value);
      if (!amount || amount <= 0) return showToast('أدخلي مبلغاً صحيحاً بالريال');
      const pE = Number($('#pctEssentials').value) || 0;
      const pS = Number($('#pctSavings').value) || 0;
      const pT = Number($('#pctTreat').value) || 0;
      if (pE + pS + pT !== 100) return showToast('يجب أن يكون مجموع النسب 100%');

      state.finance.pctEssentials = pE;
      state.finance.pctSavings = pS;
      state.finance.pctTreat = pT;
      state.finance.essentialsBalance += Math.round((amount * pE) / 100);
      state.finance.savingsBalance += Math.round((amount * pS) / 100);
      state.finance.treatBalance += Math.round((amount * pT) / 100);
      $('#incomeAmountInput').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderAll();
      showToast(`💰 تم تقسيم ${amount} ر.س على صناديقك الثلاثة!`);
    });

    $('#savingsGoalInput').addEventListener('change', (e) => {
      state.finance.savingsGoal = Math.max(100, Number(e.target.value) || 5000);
      saveState();
      renderFinance();
    });

    // Finance: Wallet 2 (Home & Gift)
    const handleHomeWallet = (type) => {
      const amount = Number($('#homeWalletInput').value);
      if (!amount || amount <= 0) return showToast('أدخلي المبلغ أولاً');
      const note = $('#homeWalletNote').value.trim() || (type === 'add' ? 'مصروف بيت' : type === 'gift' ? 'هدية شخصية' : 'مشتريات بيت');
      if (type === 'add') {
        state.finance.homeWalletBalance += amount;
      } else if (type === 'deduct') {
        state.finance.homeWalletBalance = Math.max(0, state.finance.homeWalletBalance - amount);
      } else if (type === 'gift') {
        state.finance.treatBalance += amount;
      }
      state.finance.homeWalletLog.push({ id: Date.now(), type, amount, note, date: todayISO() });
      $('#homeWalletInput').value = '';
      $('#homeWalletNote').value = '';
      saveState();
      renderAll();
      showToast(type === 'gift' ? `🎁 تم تحويل ${amount} ر.س مباشرة لصندوق الدلع!` : '✅ تم تحديث محفظة مصروف البيت');
    };
    $('#addHomeFundBtn').addEventListener('click', () => handleHomeWallet('add'));
    $('#deductHomeFundBtn').addEventListener('click', () => handleHomeWallet('deduct'));
    $('#giftToTreatBtn').addEventListener('click', () => handleHomeWallet('gift'));

    // Finance: 72-Hour Impulse Box
    $('#addImpulseBtn').addEventListener('click', () => {
      const name = $('#impulseItemInput').value.trim();
      const price = Number($('#impulsePriceInput').value) || 0;
      if (!name) return;
      state.finance.impulseBox.unshift({ id: Date.now(), name, price, addedAt: Date.now() });
      $('#impulseItemInput').value = '';
      $('#impulsePriceInput').value = '';
      saveState();
      renderFinance();
      showToast('⏳ أُضيف لصندوق الـ 72 ساعة — قرار حكيم!');
    });

    // Finance: Reverse Tamara (4-Month Pre-Saving)
    if ($('#tamaraTotalPriceInput')) {
      $('#tamaraTotalPriceInput').addEventListener('input', (e) => {
        const total = Math.max(0, Number(e.target.value) || 0);
        const monthly = +(total / 4).toFixed(2);
        if ($('#tamaraMonthlyPreview')) {
          $('#tamaraMonthlyPreview').textContent = `قيمة الدفعة الشهرية: ${monthly.toLocaleString('ar-SA')} ر.س × 4`;
        }
      });
    }
    if ($('#addTamaraGoalBtn')) {
      $('#addTamaraGoalBtn').addEventListener('click', (e) => {
        const name = $('#tamaraItemNameInput').value.trim();
        const totalPrice = Number($('#tamaraTotalPriceInput').value);
        if (!name || !totalPrice || totalPrice <= 0) {
          return showToast('أدخلي اسم الغرض وسعره الإجمالي بالريال السعودي 💳');
        }
        state.finance.reverseTamara = state.finance.reverseTamara || [];
        state.finance.reverseTamara.unshift({
          id: Date.now(),
          name,
          totalPrice,
          paidMonths: [false, false, false, false]
        });
        $('#tamaraItemNameInput').value = '';
        $('#tamaraTotalPriceInput').value = '';
        if ($('#tamaraMonthlyPreview')) $('#tamaraMonthlyPreview').textContent = 'قيمة الدفعة الشهرية: 0 ر.س × 4';
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderFinance();
        showToast(`💳✨ تمت إضافة "${name}" لخطة تمارا المعكوسة (4 دفعات ادخار)!`);
      });
    }

    // Spending Day Modal Save
    let editingSpendDay = null;
    $('#saveSpendDayBtn').addEventListener('click', () => {
      if (!editingSpendDay) return;
      const val = $('#spendDayAmountInput').value;
      if (val === '') delete state.finance.spendingByDay[editingSpendDay];
      else state.finance.spendingByDay[editingSpendDay] = Math.max(0, Number(val));
      saveState();
      closeModal('spendModal');
      renderAll();
    });

    // Kitchen: Meal Schedules, Prep Mode, Dessert, Water, Groceries, Favorites
    $$('[data-mealprep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.kitchen.mealPrepMode = btn.dataset.mealprep;
        saveState();
        renderKitchen();
      });
    });

    const saveMeals = (who) => {
      state.kitchen.myMeals = $('#myMealsText').value;
      state.kitchen.husbandMeals = $('#husbandMealsText').value;
      if (who === 'my') state.kitchen.lastUpdatedMy = todayISO();
      if (who === 'husband') state.kitchen.lastUpdatedHusband = todayISO();
      saveState();
      renderKitchen();
      showToast('🍽️ تم حفظ وتحديث جدول الوجبات!');
    };
    $('#saveMealsBtn').addEventListener('click', () => saveMeals('both'));
    $('#updateMyMealsBtn').addEventListener('click', () => saveMeals('my'));
    $('#updateHusbandMealsBtn').addEventListener('click', () => saveMeals('husband'));

    $('#toggleDessertDoneBtn').addEventListener('click', (e) => {
      state.kitchen.dessertDone = !state.kitchen.dessertDone;
      saveState();
      if (state.kitchen.dessertDone) burstSparkles(e.clientX, e.clientY);
      renderKitchen();
    });
    $('#dessertNoteInput').addEventListener('change', (e) => {
      state.kitchen.dessertNote = e.target.value;
      saveState();
    });
    $('#sugarEmergencyBtn').addEventListener('click', () => openModal('sugarModal'));

    $('#incFastFoodBtn').addEventListener('click', () => {
      state.kitchen.fastFoodCount++;
      saveState();
      renderKitchen();
    });
    $('#decFastFoodBtn').addEventListener('click', () => {
      state.kitchen.fastFoodCount = Math.max(0, state.kitchen.fastFoodCount - 1);
      saveState();
      renderKitchen();
    });

    // Smart Hydration Tracker (ml / L + Custom Presets)
    const addWaterAmount = (ml, e) => {
      const amount = Math.max(0, Number(ml) || 0);
      if (!amount) return;
      const goal = Math.max(200, Number(state.kitchen.waterGoalMl) || 2500);
      const prev = Number(state.kitchen.waterMl) || 0;
      state.kitchen.waterMl = prev + amount;
      saveState();
      if (prev < goal && state.kitchen.waterMl >= goal) {
        burstSparkles(e && e.clientX, e && e.clientY);
        showToast('🌊🎉 مبروك! وصلتِ لهدفكِ اليومي في شرب الماء!');
      } else {
        showToast(`💧 تمت إضافة ${amount} مل — انتعاش رائع!`);
      }
      renderOverview();
      renderKitchen();
    };

    $('#quickAddWaterBtn').addEventListener('click', (e) => {
      const firstPreset = (state.kitchen.waterPresets && state.kitchen.waterPresets[0]) || { ml: 250 };
      addWaterAmount(firstPreset.ml, e);
    });
    const resetWaterToday = () => {
      state.kitchen.waterMl = 0;
      saveState();
      renderOverview();
      renderKitchen();
      showToast('🔄 تم تصفير عداد الماء لليوم');
    };
    $('#quickResetWaterBtn').addEventListener('click', resetWaterToday);
    if ($('#resetKitchenWaterBtn')) $('#resetKitchenWaterBtn').addEventListener('click', resetWaterToday);

    if ($('#saveWaterGoalBtn')) {
      $('#saveWaterGoalBtn').addEventListener('click', () => {
        const val = Number($('#waterGoalInput').value);
        const unit = $('#waterGoalUnitSelect').value;
        if (!val || val <= 0) return showToast('أدخلي هدفاً صالحاً للماء 💧');
        state.kitchen.waterGoalUnit = unit;
        state.kitchen.waterGoalMl = unit === 'L' ? Math.round(val * 1000) : Math.round(val);
        saveState();
        renderOverview();
        renderKitchen();
        showToast(`💧 تم تحديث هدفك اليومي إلى ${(state.kitchen.waterGoalMl / 1000).toFixed(2)} لتر!`);
      });
    }
    if ($('#waterGoalUnitSelect')) {
      $('#waterGoalUnitSelect').addEventListener('change', (e) => {
        const unit = e.target.value;
        state.kitchen.waterGoalUnit = unit;
        const goalMl = Math.max(200, Number(state.kitchen.waterGoalMl) || 2500);
        if ($('#waterGoalInput')) $('#waterGoalInput').value = unit === 'L' ? +(goalMl / 1000).toFixed(2) : goalMl;
        saveState();
      });
    }
    if ($('#addCustomBottleBtn')) {
      $('#addCustomBottleBtn').addEventListener('click', (e) => {
        const ml = Number($('#customBottleMlInput').value);
        if (!ml || ml <= 0) return showToast('أدخلي سعة قارورتكِ بالمل أولاً 🧴');
        $('#customBottleMlInput').value = '';
        addWaterAmount(ml, e);
      });
    }
    if ($('#toggleEditPresetsBtn')) {
      $('#toggleEditPresetsBtn').addEventListener('click', () => {
        if ($('#editPresetsPanel')) $('#editPresetsPanel').classList.toggle('hidden');
      });
    }

    $('#addGroceryBtn').addEventListener('click', () => {
      const text = $('#groceryItemInput').value.trim();
      if (!text) return;
      state.kitchen.groceries.unshift({ id: Date.now(), text, owner: $('#groceryOwnerSelect').value, done: false });
      $('#groceryItemInput').value = '';
      saveState();
      renderKitchen();
    });

    $('#addFavDishBtn').addEventListener('click', () => {
      const text = $('#favDishInput').value.trim();
      if (!text) return;
      state.kitchen.favDishes.unshift(text);
      $('#favDishInput').value = '';
      saveState();
      renderKitchen();
    });

    // Picky Eater Profile: Add items to the 3 quick lists
    const pickyInputMap = {
      disliked: '#pickyDislikedInput',
      addicted: '#pickyAddictedInput',
      challenge: '#pickyChallengeInput'
    };
    const addPickyItem = (listKey, e) => {
      const inputEl = $(pickyInputMap[listKey]);
      if (!inputEl) return;
      const val = inputEl.value.trim();
      if (!val) return;
      state.kitchen.pickyEater = state.kitchen.pickyEater || {
        disliked: [],
        addicted: [],
        challenge: [],
        bonusPointsEarned: 0
      };
      if (listKey === 'challenge') {
        state.kitchen.pickyEater.challenge.unshift({ id: Date.now(), name: val, tried: false, triedCount: 0 });
      } else {
        state.kitchen.pickyEater[listKey].unshift(val);
      }
      inputEl.value = '';
      saveState();
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      renderKitchen();
      showToast('🍽️ تم التحديث في بصمتكِ الغذائية!');
    };
    $$('[data-add-picky]').forEach((btn) => {
      btn.addEventListener('click', (e) => addPickyItem(btn.dataset.addPicky, e));
    });
    Object.entries(pickyInputMap).forEach(([key, sel]) => {
      const el = $(sel);
      if (el) {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addPickyItem(key);
          }
        });
      }
    });

    // Sourdough Bakery, Dough Timer, Protein & Pantry Inventory Module
    const spCard = $('#sourdoughPantryCard');
    if (spCard) {
      // Sub-tab switcher inside the card
      $$('[data-kitchen-sp-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          sd.activeSubtab = btn.dataset.kitchenSpTab;
          saveState();
          renderSourdoughPantry();
        });
      });

      // Starter location toggle
      $$('[data-starter-loc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          sd.location = btn.dataset.starterLoc;
          saveState();
          renderSourdoughPantry();
          showToast(
            sd.location === 'fridge'
              ? '❄️ تم تحويل الستارتر إلى الثلاجة (تغذية أسبوعية)'
              : `🌡️ تم تحويل الستارتر إلى الرخامة (كل ${sd.counterIntervalHours || 12} ساعة)`
          );
        });
      });

      // Counter feeding interval toggle (12h / 24h)
      $$('[data-starter-interval]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          sd.counterIntervalHours = Number(btn.dataset.starterInterval) || 12;
          saveState();
          renderSourdoughPantry();
        });
      });

      // Feed Now button
      if ($('#starterFeedNowBtn')) {
        $('#starterFeedNowBtn').addEventListener('click', (e) => {
          const { sd } = ensureSourdoughPantryState();
          sd.lastFedAt = new Date().toISOString();
          saveState();
          burstSparkles(e.clientX, e.clientY);
          renderSourdoughPantry();
          showToast('🌾 تم تسجيل تغذية خميرة الساوردو الآن وحساب الموعد القادم!');
        });
      }

      // Feeding ratio input & quick pills
      if ($('#starterRatioInput')) {
        $('#starterRatioInput').addEventListener('input', (e) => {
          const { sd } = ensureSourdoughPantryState();
          sd.feedingRatio = e.target.value.trim();
          saveState();
          $$('[data-starter-ratio]').forEach((b) => b.classList.toggle('active-ratio', b.dataset.starterRatio === sd.feedingRatio));
        });
      }
      $$('[data-starter-ratio]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          sd.feedingRatio = btn.dataset.starterRatio;
          if ($('#starterRatioInput')) $('#starterRatioInput').value = sd.feedingRatio;
          saveState();
          renderSourdoughPantry();
        });
      });

      // Discard amount controls
      const updateDiscardGrams = (val) => {
        const { sd } = ensureSourdoughPantryState();
        sd.discardGrams = Math.max(0, Math.round(Number(val) || 0));
        saveState();
        renderSourdoughPantry();
      };
      if ($('#starterDiscardInput')) {
        $('#starterDiscardInput').addEventListener('change', (e) => updateDiscardGrams(e.target.value));
        $('#starterDiscardInput').addEventListener('input', (e) => {
          const { sd } = ensureSourdoughPantryState();
          sd.discardGrams = Math.max(0, Math.round(Number(e.target.value) || 0));
          saveState();
          if ($('#pantryDiscardPreview')) $('#pantryDiscardPreview').textContent = `🫙 فائض الساوردو: ${sd.discardGrams} جم`;
        });
      }
      if ($('#incDiscardBtn')) {
        $('#incDiscardBtn').addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          updateDiscardGrams((Number(sd.discardGrams) || 0) + 25);
        });
      }
      if ($('#decDiscardBtn')) {
        $('#decDiscardBtn').addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          updateDiscardGrams((Number(sd.discardGrams) || 0) - 25);
        });
      }

      // Dough Stage Selection & Timer Controls
      const selectDoughStage = (stageKey) => {
        const { sd } = ensureSourdoughPantryState();
        const dough = sd.dough;
        const info = DOUGH_STAGES.find((s) => s.key === stageKey);
        if (!info) return;
        if (doughTimerInterval) {
          clearInterval(doughTimerInterval);
          doughTimerInterval = null;
        }
        dough.activeStage = stageKey;
        dough.running = false;
        dough.endAt = null;
        const mins = Math.max(1, Number(dough.stageDurationsMin[stageKey]) || info.defaultMin);
        dough.remainingSec = mins * 60;
        saveState();
        renderSourdoughPantry();
      };

      $$('[data-dough-stage]').forEach((btn) => {
        btn.addEventListener('click', () => selectDoughStage(btn.dataset.doughStage));
      });

      if ($('#applyDoughDurationBtn')) {
        $('#applyDoughDurationBtn').addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          const dough = sd.dough;
          const hrs = Math.max(0, Math.min(72, Number($('#doughDurationHours').value) || 0));
          const mins = Math.max(0, Math.min(59, Number($('#doughDurationMins').value) || 0));
          const totalMin = Math.max(1, hrs * 60 + mins);
          dough.stageDurationsMin[dough.activeStage] = totalMin;
          if (doughTimerInterval) {
            clearInterval(doughTimerInterval);
            doughTimerInterval = null;
          }
          dough.running = false;
          dough.endAt = null;
          dough.remainingSec = totalMin * 60;
          saveState();
          renderSourdoughPantry();
          showToast(`⏱️ تم ضبط مدة المرحلة على ${hrs ? `${hrs} ساعة و ` : ''}${mins} دقيقة`);
        });
      }

      if ($('#toggleDoughTimerBtn')) {
        $('#toggleDoughTimerBtn').addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          const dough = sd.dough;
          const stageInfo = DOUGH_STAGES.find((s) => s.key === dough.activeStage) || DOUGH_STAGES[0];
          const defaultSec = Math.max(60, (Number(dough.stageDurationsMin[dough.activeStage]) || stageInfo.defaultMin) * 60);

          if (dough.running) {
            dough.remainingSec = getDoughRemainingSec(dough);
            dough.running = false;
            dough.endAt = null;
            if (doughTimerInterval) {
              clearInterval(doughTimerInterval);
              doughTimerInterval = null;
            }
          } else {
            const startSec = dough.remainingSec > 0 ? dough.remainingSec : defaultSec;
            dough.remainingSec = startSec;
            dough.endAt = Date.now() + startSec * 1000;
            dough.running = true;
            syncDoughTimerLoop();
          }
          saveState();
          updateDoughTimerUI();
        });
      }

      if ($('#resetDoughTimerBtn')) {
        $('#resetDoughTimerBtn').addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          selectDoughStage(sd.dough.activeStage);
          showToast('🔄 تمت إعادة مؤقت المرحلة الحالية');
        });
      }

      if ($('#nextDoughStageBtn')) {
        $('#nextDoughStageBtn').addEventListener('click', (e) => {
          const { sd } = ensureSourdoughPantryState();
          const dough = sd.dough;
          if (!dough.completedStages.includes(dough.activeStage)) {
            dough.completedStages.push(dough.activeStage);
          }
          const idx = DOUGH_STAGES.findIndex((s) => s.key === dough.activeStage);
          if (idx >= 0 && idx < DOUGH_STAGES.length - 1) {
            selectDoughStage(DOUGH_STAGES[idx + 1].key);
            burstSparkles(e.clientX, e.clientY);
            showToast(`🍞 انتقلتِ إلى مرحلة: ${DOUGH_STAGES[idx + 1].short}`);
          } else {
            if (doughTimerInterval) {
              clearInterval(doughTimerInterval);
              doughTimerInterval = null;
            }
            dough.running = false;
            dough.endAt = null;
            dough.remainingSec = 0;
            saveState();
            burstSparkles(e.clientX, e.clientY);
            renderSourdoughPantry();
            showToast('🔥🎉 بالعافية! اكتملت جميع مراحل خبز الساوردو بنجاح!');
          }
        });
      }

      if ($('#resetAllDoughBtn')) {
        $('#resetAllDoughBtn').addEventListener('click', () => {
          const { sd } = ensureSourdoughPantryState();
          sd.dough.completedStages = [];
          selectDoughStage('autolyse');
          showToast('🍞 جاهزة لعجينة ساوردو جديدة!');
        });
      }

      // Protein Scoop Quick Buttons
      $$('[data-log-protein]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const { sd } = ensureSourdoughPantryState();
          const type = btn.dataset.logProtein;
          const meta = PROTEIN_TYPES[type] || { icon: '🥤', label: 'سكوب بروتين' };
          const key = todayISO();
          sd.proteinLogsByDay[key] = Array.isArray(sd.proteinLogsByDay[key]) ? sd.proteinLogsByDay[key] : [];
          const nowStr = new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
          sd.proteinLogsByDay[key].push({
            id: Date.now() + Math.random(),
            type,
            icon: meta.icon,
            label: meta.label,
            time: nowStr
          });
          saveState();
          burstSparkles(e.clientX, e.clientY);
          renderSourdoughPantry();
          showToast(`${meta.icon} تم تسجيل سكوب البروتين (${meta.label})!`);
        });
      });

      // Add Sourdough & Protein Recipe
      const addSpRecipe = (e) => {
        const nameEl = $('#spRecipeNameInput');
        const ingEl = $('#spRecipeIngredientsInput');
        const tagEl = $('#spRecipeTagSelect');
        const name = nameEl ? nameEl.value.trim() : '';
        if (!name) return;
        const { sd } = ensureSourdoughPantryState();
        sd.recipes.unshift({
          id: Date.now(),
          name,
          ingredients: ingEl ? ingEl.value.trim() : '',
          tag: tagEl ? tagEl.value : 'ساوردو & بروتين'
        });
        if (nameEl) nameEl.value = '';
        if (ingEl) ingEl.value = '';
        saveState();
        if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
        renderSourdoughPantry();
        showToast(`📖 تم حفظ وصفة "${name}" في دفتر الساوردو والبروتين!`);
      };
      if ($('#addSpRecipeBtn')) $('#addSpRecipeBtn').addEventListener('click', addSpRecipe);
      ['#spRecipeNameInput', '#spRecipeIngredientsInput'].forEach((sel) => {
        const el = $(sel);
        if (el) {
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addSpRecipe();
            }
          });
        }
      });

      // Pantry: Add New Category
      const addPantryCategory = (e) => {
        const inp = $('#newPantryCatInput');
        const name = inp ? inp.value.trim() : '';
        if (!name) return;
        const { pantry } = ensureSourdoughPantryState();
        pantry.categories.push({ id: `cat-${Date.now()}`, name, items: [] });
        inp.value = '';
        saveState();
        if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
        renderSourdoughPantry();
        showToast(`🧂 تمت إضافة تصنيف "${name}" لمخزون مطبخكِ!`);
      };
      if ($('#addPantryCatBtn')) $('#addPantryCatBtn').addEventListener('click', addPantryCategory);
      if ($('#newPantryCatInput')) {
        $('#newPantryCatInput').addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addPantryCategory();
          }
        });
      }

      // Pantry: Smart Copy Available Items + Sourdough Discard for Notebook
      if ($('#copyPantryPromptBtn')) {
        $('#copyPantryPromptBtn').addEventListener('click', async (e) => {
          const { sd, pantry } = ensureSourdoughPantryState();
          const discardGrams = Math.max(0, Number(sd.discardGrams) || 0);
          const lines = ['المكونات المتوفرة حالياً في مطبخي:'];
          let totalAvailable = 0;

          (pantry.categories || []).forEach((cat) => {
            const avail = (cat.items || []).filter((it) => it.status === 'available').map((it) => it.name);
            if (avail.length) {
              totalAvailable += avail.length;
              lines.push(`• ${cat.name}: ${avail.join('، ')}`);
            }
          });

          if (totalAvailable === 0) {
            lines.push('• (لا توجد مكونات محددة كـ متوفر 🟢 بعد)');
          }

          lines.push(`• فائض خميرة الساوردو المتاح (Discard): ${discardGrams} جم`);
          lines.push('');
          lines.push('اقترح لي وصفة من هذه المكونات المتوفرة في مطبخي وتناسب جدولي وذوقي');

          const finalText = lines.join('\n');
          const copied = await copyTextToClipboard(finalText);
          if (copied) {
            burstSparkles(e.clientX, e.clientY);
            showToast('📋 تم نسخ المكونات المتوفرة وفائض الساوردو! الصقيها الآن في النوت بوك ✨');
          } else {
            showToast('⚠️ تعذّر النسخ التلقائي — جرّبي السماح بالنسخ في المتصفح.');
          }
        });
      }

      // Scoped Delegated Events inside Sourdough & Pantry Card (dynamic items, recipes, categories)
      const addPantryItemToCat = (catId) => {
        const inp = spCard.querySelector(`[data-pantry-add-input="${catId}"]`);
        if (!inp) return;
        const val = inp.value.trim();
        if (!val) return;
        const { pantry } = ensureSourdoughPantryState();
        const cat = pantry.categories.find((c) => c.id === catId);
        if (!cat) return;
        cat.items = cat.items || [];
        cat.items.unshift({ id: `it-${Date.now()}-${Math.floor(Math.random() * 1000)}`, name: val, status: 'available' });
        inp.value = '';
        saveState();
        renderSourdoughPantry();
      };

      spCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target && e.target.dataset && e.target.dataset.pantryAddInput) {
          e.preventDefault();
          addPantryItemToCat(e.target.dataset.pantryAddInput);
        }
      });

      spCard.addEventListener('click', (e) => {
        const btn = e.target.closest(
          '[data-del-protein-log], [data-grocery-sp-recipe], [data-del-sp-recipe], [data-pantry-add-btn], [data-rename-pantry-cat], [data-del-pantry-cat], [data-pantry-status], [data-edit-pantry-item], [data-del-pantry-item]'
        );
        if (!btn) return;
        const { sd, pantry } = ensureSourdoughPantryState();

        if (btn.dataset.delProteinLog) {
          const key = todayISO();
          sd.proteinLogsByDay[key] = (sd.proteinLogsByDay[key] || []).filter(
            (l) => String(l.id) !== btn.dataset.delProteinLog
          );
          saveState();
          renderSourdoughPantry();
        } else if (btn.dataset.grocerySpRecipe) {
          const rec = (sd.recipes || []).find((r) => String(r.id) === btn.dataset.grocerySpRecipe);
          if (rec) {
            const parts = (rec.ingredients || '')
              .split(/[،,\n]+/)
              .map((s) => s.trim())
              .filter(Boolean);
            let added = 0;
            if (parts.length) {
              parts.forEach((p) => {
                if (addGroceryUnique(p, true)) added++;
              });
            } else if (addGroceryUnique(`مكونات: ${rec.name}`, true)) {
              added = 1;
            }
            saveState();
            renderKitchen();
            burstSparkles(e.clientX, e.clientY);
            showToast(
              added > 0
                ? `🛒 تمت إضافة ${added} مكوّن من وصفة "${rec.name}" إلى قائمة المقاضي!`
                : `✓ مكونات وصفة "${rec.name}" موجودة بالفعل في قائمة المقاضي`
            );
          }
        } else if (btn.dataset.delSpRecipe) {
          sd.recipes = (sd.recipes || []).filter((r) => String(r.id) !== btn.dataset.delSpRecipe);
          saveState();
          renderSourdoughPantry();
        } else if (btn.dataset.pantryAddBtn) {
          addPantryItemToCat(btn.dataset.pantryAddBtn);
        } else if (btn.dataset.renamePantryCat) {
          const cat = pantry.categories.find((c) => c.id === btn.dataset.renamePantryCat);
          if (cat) {
            const nextName = window.prompt('عدّلي اسم التصنيف:', cat.name);
            if (nextName && nextName.trim()) {
              cat.name = nextName.trim();
              saveState();
              renderSourdoughPantry();
              showToast('✏️ تم تحديث اسم التصنيف!');
            }
          }
        } else if (btn.dataset.delPantryCat) {
          const cat = pantry.categories.find((c) => c.id === btn.dataset.delPantryCat);
          if (cat) {
            const ok = !cat.items || !cat.items.length || window.confirm(`حذف تصنيف "${cat.name}" وجميع منتجاته؟`);
            if (ok) {
              pantry.categories = pantry.categories.filter((c) => c.id !== cat.id);
              saveState();
              renderSourdoughPantry();
              showToast(`🗑️ تم حذف التصنيف "${cat.name}"`);
            }
          }
        } else if (btn.dataset.pantryStatus) {
          const [catId, itemId, nextStatus] = btn.dataset.pantryStatus.split('|');
          const cat = pantry.categories.find((c) => c.id === catId);
          const item = cat && (cat.items || []).find((i) => i.id === itemId);
          if (item) {
            item.status = nextStatus;
            if (nextStatus === 'out') {
              const added = addGroceryUnique(item.name, true);
              saveState();
              renderKitchen();
              showToast(
                added
                  ? `🔴 تم تعيين "${item.name}" كـ نفد وإضافته تلقائياً لقائمة المقاضي 🛒`
                  : `🔴 تم تعيين "${item.name}" كـ نفد (موجود بالفعل في قائمة المقاضي 🛒)`
              );
            } else {
              saveState();
              renderSourdoughPantry();
            }
          }
        } else if (btn.dataset.editPantryItem) {
          const [catId, itemId] = btn.dataset.editPantryItem.split('|');
          const cat = pantry.categories.find((c) => c.id === catId);
          const item = cat && (cat.items || []).find((i) => i.id === itemId);
          if (item) {
            const nextName = window.prompt('عدّلي اسم المنتج:', item.name);
            if (nextName && nextName.trim()) {
              item.name = nextName.trim();
              saveState();
              renderSourdoughPantry();
            }
          }
        } else if (btn.dataset.delPantryItem) {
          const [catId, itemId] = btn.dataset.delPantryItem.split('|');
          const cat = pantry.categories.find((c) => c.id === catId);
          if (cat) {
            cat.items = (cat.items || []).filter((i) => i.id !== itemId);
            saveState();
            renderSourdoughPantry();
          }
        }
      });
    }

    // Pour-Over Coffee & Tea Corner + Mood & Sweet Pairing
    $$('[data-brew-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.coffeeTea.method = btn.dataset.brewMethod;
        state.coffeeTea.currentDrinkLabel = `قهوة مقطرة ${state.coffeeTea.method} (${state.coffeeTea.grams}g)`;
        saveState();
        renderCoffee();
      });
    });
    $$('[data-brew-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.coffeeTea.ratio = Number(btn.dataset.brewRatio);
        saveState();
        renderCoffee();
      });
    });
    if ($('#coffeeGramsInput')) {
      $('#coffeeGramsInput').addEventListener('input', (e) => {
        state.coffeeTea.grams = Math.max(5, Number(e.target.value) || 15);
        state.coffeeTea.currentDrinkLabel = `قهوة مقطرة ${state.coffeeTea.method} (${state.coffeeTea.grams}g)`;
        saveState();
        renderCoffee();
      });
    }
    if ($('#startPourTimerBtn')) {
      $('#startPourTimerBtn').addEventListener('click', () => {
        if (pourTimerInterval) return;
        updatePourStageUI();
        showToast('☕ بدأ مؤقت الصبّات — ابدئي بالترطيب (Bloom) بهدوء!');
        pourTimerInterval = setInterval(() => {
          pourSecondsElapsed++;
          updatePourStageUI();
          if (pourSecondsElapsed === 45) showToast('💧 انتهى الترطيب — ابدئي الصبة الأولى الآن!');
          if (pourSecondsElapsed === 90) showToast('☕ ابدئي الصبة الثانية الآن!');
          if (pourSecondsElapsed >= 150) {
            clearInterval(pourTimerInterval);
            pourTimerInterval = null;
            burstSparkles();
            showToast('☕✨ اكتمل التقطير — بالعافية قهوتكِ!');
          }
        }, 1000);
      });
    }
    if ($('#pausePourTimerBtn')) {
      $('#pausePourTimerBtn').addEventListener('click', () => {
        if (pourTimerInterval) {
          clearInterval(pourTimerInterval);
          pourTimerInterval = null;
          showToast('⏸️ تم إيقاف مؤقت التقطير مؤقتاً');
        }
      });
    }
    if ($('#resetPourTimerBtn')) {
      $('#resetPourTimerBtn').addEventListener('click', () => {
        if (pourTimerInterval) {
          clearInterval(pourTimerInterval);
          pourTimerInterval = null;
        }
        pourSecondsElapsed = 0;
        updatePourStageUI();
      });
    }

    // Mood & Sweet Pairing Triggers + Cozy Break Modal Controls
    if ($('#startMoodSweetBtn')) $('#startMoodSweetBtn').addEventListener('click', startMoodSweetSession);
    if ($('#openMoodSweetFromKitchenBtn')) $('#openMoodSweetFromKitchenBtn').addEventListener('click', startMoodSweetSession);
    if ($('#pauseCozyBreakBtn')) {
      $('#pauseCozyBreakBtn').addEventListener('click', () => {
        cozyBreakPaused = !cozyBreakPaused;
        $('#pauseCozyBreakBtn').textContent = cozyBreakPaused ? '▶️ متابعة الاستراحة' : '⏸️ إيقاف مؤقت';
      });
    }
    if ($('#finishCozyBreakBtn')) {
      $('#finishCozyBreakBtn').addEventListener('click', () => {
        if (cozyBreakInterval) {
          clearInterval(cozyBreakInterval);
          cozyBreakInterval = null;
        }
        closeModal('cozyBreakModal');
        burstSparkles();
        showToast('🐼✨ أحسنتِ بالاعتناء بنفسكِ ومزاجكِ اليوم!');
      });
    }

    // Coffee & Tea Recipes Notebook
    const updateRecipeStarsUI = () => {
      $$('#recipeStarPicker .star-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.rstar) <= selectedRecipeRating);
      });
    };
    $$('#recipeStarPicker .star-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRecipeRating = Number(btn.dataset.rstar);
        updateRecipeStarsUI();
      });
    });
    if ($('#addCoffeeRecipeBtn')) {
      $('#addCoffeeRecipeBtn').addEventListener('click', (e) => {
        const name = $('#recipeNameInput').value.trim();
        if (!name) return showToast('أدخلي اسم البن أو الشاي أولاً ☕');
        state.coffeeTea.recipes = state.coffeeTea.recipes || [];
        state.coffeeTea.recipes.unshift({
          id: Date.now(),
          name,
          type: $('#recipeTypeSelect').value,
          temp: $('#recipeTempInput').value.trim(),
          notes: $('#recipeNotesInput').value.trim(),
          rating: selectedRecipeRating
        });
        $('#recipeNameInput').value = '';
        $('#recipeTempInput').value = '';
        $('#recipeNotesInput').value = '';
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderCoffee();
        showToast('☕🍵 تم حفظ الوصفة في دفتركِ!');
      });
    }
    if ($('#whatToDrinkBtn')) {
      $('#whatToDrinkBtn').addEventListener('click', (e) => {
        const recipes = (state.coffeeTea && state.coffeeTea.recipes) || [];
        const box = $('#whatToDrinkResult');
        box.classList.remove('hidden');
        if (!recipes.length) {
          box.innerHTML = '🎲 دفتركِ فارغ حالياً — أضيفي وصفاتكِ المفضلة من الشاي والقهوة أولاً ☕🍵';
          return;
        }
        const pick = recipes[Math.floor(Math.random() * recipes.length)];
        state.coffeeTea.currentDrinkLabel = `${pick.name} (${pick.type})`;
        saveState();
        renderCoffee();
        box.innerHTML = `
          <div class="flex-between">
            <div>
              <div class="text-muted">🎲 اقتراح مشروب اليوم لكِ:</div>
              <strong style="font-size:1.08rem;">☕ ${escapeHtml(pick.name)}</strong>
              <span class="badge badge-peach" style="margin-right:6px;">${escapeHtml(pick.type)}</span>
              ${pick.temp ? `<span class="badge badge-sky">🌡️ ${escapeHtml(pick.temp)}°C</span>` : ''}
              ${pick.notes ? `<div class="text-muted mt-8">✨ ${escapeHtml(pick.notes)}</div>` : ''}
            </div>
            <span class="stars-display">${'★'.repeat(pick.rating || 5)}</span>
          </div>`;
        burstSparkles(e.clientX, e.clientY);
      });
    }

    // Home Nature: Plants (Bamboo) & Fish
    if ($('#addPlantBtn')) {
      $('#addPlantBtn').addEventListener('click', (e) => {
        const name = $('#newPlantNameInput').value.trim();
        if (!name) return showToast('أدخلي اسم النبتة أولاً 🎍');
        state.homeNature = state.homeNature || { plants: [], fish: [] };
        state.homeNature.plants.push({
          id: 'pl-' + Date.now(),
          name,
          lastWaterChange: '',
          lastFertilized: '',
          note: $('#newPlantNoteInput').value.trim()
        });
        $('#newPlantNameInput').value = '';
        $('#newPlantNoteInput').value = '';
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderHome();
        showToast(`🎍 تمت إضافة "${name}" لركن نباتاتكِ!`);
      });
    }
    if ($('#toggleAddFishFormBtn')) {
      $('#toggleAddFishFormBtn').addEventListener('click', () => {
        if ($('#addFishFormWrap')) $('#addFishFormWrap').classList.toggle('hidden');
      });
    }
    if ($('#addFishBtn')) {
      $('#addFishBtn').addEventListener('click', (e) => {
        const name = $('#newFishNameInput').value.trim();
        if (!name) return showToast('أدخلي اسم السمكة أو الحوض أولاً 🐠');
        state.homeNature = state.homeNature || { plants: [], fish: [] };
        state.homeNature.fish.push({
          id: 'fs-' + Date.now(),
          name,
          fedToday: false,
          lastWaterChange: '',
          lastFilterClean: '',
          note: $('#newFishNoteInput').value.trim()
        });
        $('#newFishNameInput').value = '';
        $('#newFishNoteInput').value = '';
        if ($('#addFishFormWrap')) $('#addFishFormWrap').classList.add('hidden');
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderHome();
        showToast(`🐠 تمت إضافة "${name}" لركن أسماككِ!`);
      });
    }

    // Wardrobe: Weekend Bag
    if ($('#addWeekendBagBtn')) {
      $('#addWeekendBagBtn').addEventListener('click', () => {
        const text = $('#weekendBagInput').value.trim();
        if (!text) return;
        state.wardrobe.weekendBag = state.wardrobe.weekendBag || [];
        state.wardrobe.weekendBag.push({ id: 'wb-' + Date.now(), text, done: false });
        $('#weekendBagInput').value = '';
        saveState();
        renderWardrobe();
        showToast('🧳 تمت الإضافة لحقيبة الويكند!');
      });
    }
    if ($('#resetWeekendBagBtn')) {
      $('#resetWeekendBagBtn').addEventListener('click', () => {
        (state.wardrobe.weekendBag || []).forEach((b) => (b.done = false));
        saveState();
        renderWardrobe();
        showToast('🔄 تم تصفير حقيبة الويكند وجاهزة للرحلة القادمة!');
      });
    }

    // Health: Cycle, Mood, Supplements, Renewals
    $('#lastPeriodDate').addEventListener('change', (e) => {
      state.health.lastPeriodDate = e.target.value;
      saveState();
      renderHealth();
    });
    $('#cycleLengthInput').addEventListener('change', (e) => {
      state.health.cycleLength = Math.min(40, Math.max(21, Number(e.target.value) || 28));
      saveState();
      renderHealth();
    });

    let editingMoodDay = null;
    $$('.mood-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!editingMoodDay) return;
        const mood = btn.dataset.mood;
        if (!mood) delete state.health.moodsByDay[editingMoodDay];
        else state.health.moodsByDay[editingMoodDay] = mood;
        saveState();
        closeModal('moodModal');
        renderHealth();
      });
    });

    $('#addSuppBtn').addEventListener('click', () => {
      const name = $('#suppNameInput').value.trim();
      if (!name) return;
      state.health.supplements.push({ id: Date.now(), name, timing: $('#suppTimeSelect').value, done: false });
      $('#suppNameInput').value = '';
      saveState();
      renderHealth();
    });

    $('#addRenewalBtn').addEventListener('click', () => {
      const name = $('#renewalNameInput').value.trim();
      const cycleDays = Math.max(1, Number($('#renewalDaysInput').value) || 30);
      if (!name) return;
      state.health.renewals.push({ id: Date.now(), name, cycleDays, lastRenewed: todayISO() });
      $('#renewalNameInput').value = '';
      saveState();
      renderHealth();
    });

    // Fitness: Sleep, Steps, InBody, Appointments
    $('#sleepHoursInput').addEventListener('change', (e) => {
      state.fitness.sleepHours = Number(e.target.value) || 0;
      saveState();
    });
    $('#dailyStepsInput').addEventListener('change', (e) => {
      state.fitness.dailySteps = Number(e.target.value) || 0;
      saveState();
    });
    $('#inbodyMetricSelect').addEventListener('change', renderInbodyChart);

    $('#addInbodyBtn').addEventListener('click', (e) => {
      const weight = Number($('#ibWeight').value);
      if (!weight) return showToast('أدخلي الوزن على الأقل لتسجيل القياس');
      state.fitness.inbody.push({
        date: todayISO(),
        weight,
        smm: Number($('#ibSmm').value) || 0,
        fatMass: Number($('#ibFat').value) || 0,
        pbf: Number($('#ibPbf').value) || 0,
        vfl: Number($('#ibVfl').value) || 0,
        bmr: Number($('#ibBmr').value) || 0
      });
      ['#ibWeight', '#ibSmm', '#ibFat', '#ibPbf', '#ibVfl', '#ibBmr'].forEach((id) => ($(id).value = ''));
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderFitness();
      showToast('📈 تم تسجيل قياس InBody وتحديث الرسم البياني!');
    });

    // Guest Hosting Hospitality Prep (Majlis quick checklist)
    const GUEST_MAJLIS_BASE = [
      'تهوية وتبخير مجلس الضيوف 🌿',
      'ترتيب الطاولات والمناديل والماء 💧',
      'تجهيز فناجين القهوة وأكواب الشاي 🫖',
      'ترتيب دورة مياه الضيوف ✨'
    ];
    const GUEST_HOSP_EXTRA = {
      'طبخ منزلي': ['تجهيز مقادير الطبخ المسبق 🍲', 'تجهيز أطباق التقديم والسلطة 🥗'],
      'طلب جاهز': ['تأكيد الطلب قبل الموعد بساعة 🛵', 'تجهيز أطباق التقديم السريعة 🍽️'],
      'قهوة وحلى': ['تجهيز القهوة السعودية / الشاي ☕', 'ترتيب صينية الحلى والتمور 🍰']
    };
    let selectedGuestHospitality = 'طبخ منزلي';

    const updateGuestPrepPanel = () => {
      const catEl = $('#apptCatSelect');
      const panel = $('#guestPrepPanel');
      const prev = $('#guestMajlisPreview');
      if (!catEl || !panel) return;
      const isGuests = catEl.value === 'guests';
      panel.classList.toggle('hidden', !isGuests);
      if (isGuests && prev) {
        const items = [...GUEST_MAJLIS_BASE, ...(GUEST_HOSP_EXTRA[selectedGuestHospitality] || [])];
        prev.innerHTML = `<strong>قائمة تجهيز مجلس الضيوف التلقائية (${escapeHtml(selectedGuestHospitality)}):</strong> ${items.map(escapeHtml).join(' • ')}`;
      }
    };

    if ($('#apptCatSelect')) {
      $('#apptCatSelect').addEventListener('change', updateGuestPrepPanel);
    }
    if ($('#quickGuestPrepBtn')) {
      $('#quickGuestPrepBtn').addEventListener('click', () => {
        if ($('#apptCatSelect')) $('#apptCatSelect').value = 'guests';
        updateGuestPrepPanel();
        if ($('#apptTitleInput') && !$('#apptTitleInput').value.trim()) {
          $('#apptTitleInput').value = 'استقبال ضيوف في المجلس 🫖';
        }
        if ($('#apptDateInput') && !$('#apptDateInput').value) {
          $('#apptDateInput').value = todayISO();
        }
        if ($('#apptTitleInput')) $('#apptTitleInput').focus();
      });
    }
    $$('[data-hosp-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedGuestHospitality = btn.dataset.hospType;
        $$('[data-hosp-type]').forEach((b) => b.classList.toggle('active-state', b === btn));
        updateGuestPrepPanel();
      });
    });

    $('#addApptBtn').addEventListener('click', () => {
      const title = $('#apptTitleInput').value.trim();
      const date = $('#apptDateInput').value;
      if (!title || !date) return showToast('أدخلي عنوان الموعد وتاريخه');
      const category = $('#apptCatSelect').value;
      const prepRaw = $('#apptPrepInput').value.trim();
      const customPrep = prepRaw ? prepRaw.split(/[,،]/).map((s) => s.trim()).filter(Boolean) : [];
      let prep = customPrep;
      let hospitalityType = '';
      if (category === 'guests') {
        hospitalityType = selectedGuestHospitality;
        const autoPrep = [...GUEST_MAJLIS_BASE, ...(GUEST_HOSP_EXTRA[selectedGuestHospitality] || [])];
        prep = [...autoPrep, ...customPrep];
      }
      state.fitness.appointments.push({
        id: Date.now(),
        title,
        date,
        category,
        hospitalityType,
        prep,
        prepDone: prep.map(() => false)
      });
      $('#apptTitleInput').value = '';
      $('#apptPrepInput').value = '';
      saveState();
      renderAll();
      showToast(category === 'guests' ? `🫖 تم تجهيز موعد الضيوف وقائمة المجلس (${hospitalityType})!` : '📅 تمت إضافة الموعد بنجاح!');
    });

    // Google AI Mode Smart Buttons
    $('#aiSuggestDishesBtn').addEventListener('click', () => {
      const pe = state.kitchen.pickyEater || {};
      const dislikedStr = (pe.disliked || []).join('، ') || 'لا يوجد';
      const addictedStr = (pe.addicted || []).join('، ') || 'لا يوجد';
      const prompt = `اقترح لي 5 أطباق عالمية صحية ولذيذة بالصور والخطوات المختصرة بناءً على جدولي وبصمتي الغذائية:\nجدولي: ${state.kitchen.myMeals}\nجدول زوجي: ${state.kitchen.husbandMeals}\nأكلات ممنوعة (تجنبها تماماً): ${dislikedStr}\nأكلات أحبها وأدمن عليها: ${addictedStr}\nأطباقنا المفضلة: ${state.kitchen.favDishes.join('، ')}`;
      triggerGoogleAI(prompt, 'اقتراح أطباق عالمية');
    });

    $('#aiMergeGroceriesBtn').addEventListener('click', () => {
      const mine = state.kitchen.groceries.filter((g) => !g.done && g.owner === 'mine').map((g) => g.text);
      const his = state.kitchen.groceries.filter((g) => !g.done && g.owner === 'husband').map((g) => g.text);
      const prompt = `ادمج لي قائمة مشترياتي ومشتريات زوجي ورتبها حسب أقسام السوبرماركت بدون تكرار:\nمشترياتي: ${mine.join('، ') || 'لا يوجد'}\nمشتريات زوجي: ${his.join('، ') || 'لا يوجد'}`;
      triggerGoogleAI(prompt, 'دمج قائمة المشتريات');
    });

    $('#aiWeeklyReportBtn').addEventListener('click', () => {
      const latestStep = state.stepScores[state.stepScores.length - 1];
      const latestIb = state.fitness.inbody[state.fitness.inbody.length - 1];
      const prompt = `حلّل تقريري الأسبوعي في تطبيق AuraFlow واعطني نصائح لطيفة وعملية للأسبوع القادم:\n- التقدم الأسبوعي: ${state.weeklyPoints}% (السلسلة: ${state.streak} أيام)\n- الماء اليوم: ${state.kitchen.waterMl || 0} مل من هدف ${state.kitchen.waterGoalMl || 2500} مل\n- آخر درجة STEP: ${latestStep ? `استماع ${latestStep.listening}، قراءة ${latestStep.reading}، قواعد ${latestStep.grammar}` : 'غير مسجلة'}\n- الادخار الحالي: ${state.finance.savingsBalance} ر.س من هدف ${state.finance.savingsGoal} ر.س\n- آخر قياس InBody: ${latestIb ? `الوزن ${latestIb.weight}kg، العضلات ${latestIb.smm}، الدهون ${latestIb.pbf}%` : 'غير مسجل'}\n- ساعات النوم: ${state.fitness.sleepHours} ساعة، الخطوات: ${state.fitness.dailySteps}`;
      triggerGoogleAI(prompt, 'تقرير الأسبوع الشامل');
    });

    // JSON Export / Import Backup (via AuraSync)
    const triggerExportJson = () => {
      const jsonStr = window.AuraSync ? window.AuraSync.exportBackupJSON(state) : JSON.stringify(state, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AuraFlow-Backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('⬇️ تم تصدير النسخة الاحتياطية JSON لنقلها بين أجهزتك!');
    };
    $('#exportJsonBtn').addEventListener('click', triggerExportJson);
    $('#modalExportJsonBtn').addEventListener('click', triggerExportJson);

    $('#importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          state = window.AuraSync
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

    // Cloud Sync Modal
    $('#openSyncModalBtn').addEventListener('click', () => {
      renderSyncModal();
      openModal('syncModal');
    });
    $('#saveCloudCfgBtn').addEventListener('click', () => {
      const projectId = $('#firebaseProjectIdInput').value.trim();
      const apiKey = $('#firebaseApiKeyInput').value.trim();
      if (window.AuraSync) {
        window.AuraSync.saveCloudConfig(projectId || apiKey ? { projectId, apiKey } : null);
      }
      renderSyncModal();
      showToast('☁️ تم حفظ إعدادات تهيئة السحابة بنجاح!');
    });
    $('#clearCloudCfgBtn').addEventListener('click', () => {
      if (window.AuraSync) window.AuraSync.saveCloudConfig(null);
      renderSyncModal();
      showToast('تم مسح إعدادات السحابة والعودة للحفظ المحلي.');
    });

    // Full Reset All Data Button in Settings
    if ($('#resetAllDataBtn')) {
      $('#resetAllDataBtn').addEventListener('click', () => {
        if (!confirm('هل أنتِ متأكدة من تصفير جميع البيانات؟ 🗑️\nسيتم مسح كل السجلات المحفوظة والبدء بصفحة نظيفة تماماً.\n(يمكنكِ تصدير نسخة احتياطية JSON أولاً للاحتفاظ بها)')) {
          return;
        }
        state = window.AuraSync ? window.AuraSync.resetAllData(defaultState) : defaultState();
        if (!window.AuraSync) saveState();
        closeModal('syncModal');
        renderAll();
        showToast('🗑️ تم تصفير جميع البيانات بنجاح — التطبيق نظيف وجاهز لكِ الآن ✨');
      });
    }

    // Vault Sub-Tabs (Saved Inspiration | My Spots & Reviews)
    $$('[data-vault-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.vaultSubtab;
        $$('[data-vault-subtab]').forEach((b) => b.classList.toggle('active', b === btn));
        $$('.subtab-panel').forEach((p) => p.classList.toggle('active', p.id === `subtab-${target}`));
      });
    });

    // Inspiration Vault Form & Filter
    $('#addInspBtn').addEventListener('click', (e) => {
      const title = $('#inspTitleInput').value.trim();
      if (!title) return showToast('أدخلي عنوان الفيديو أو الروتين أولاً');
      let url = $('#inspUrlInput').value.trim();
      if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      state.inspirations = state.inspirations || [];
      state.inspirations.unshift({
        id: Date.now(),
        title,
        url,
        category: $('#inspCatSelect').value
      });
      $('#inspTitleInput').value = '';
      $('#inspUrlInput').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderVault();
      showToast('✨ تم الحفظ في خزنة الإلهام!');
    });
    $('#inspFilterSelect').addEventListener('change', renderVault);

    // Spots Star Picker & Verdict Toggle
    const updateStarPickerUI = () => {
      $$('#spotStarPicker .star-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.star) <= selectedSpotRating);
      });
    };
    $$('#spotStarPicker .star-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSpotRating = Number(btn.dataset.star);
        updateStarPickerUI();
      });
    });
    $$('[data-spot-verdict]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSpotVerdict = btn.dataset.spotVerdict;
        $$('[data-spot-verdict]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    $('#addSpotBtn').addEventListener('click', (e) => {
      const name = $('#spotNameInput').value.trim();
      if (!name) return showToast('أدخلي اسم المطعم أو المكان أولاً');
      state.spots = state.spots || [];
      state.spots.unshift({
        id: Date.now(),
        name,
        category: $('#spotCatSelect').value,
        rating: selectedSpotRating,
        note: $('#spotNoteInput').value.trim(),
        worthReturning: selectedSpotVerdict === 'return'
      });
      $('#spotNameInput').value = '';
      $('#spotNoteInput').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderVault();
      showToast('📍 تمت إضافة المكان إلى دليلكِ!');
    });

    // "وين نروح اليوم؟ 🎲" (5-Star + Worth Returning Weekend Picker)
    $('#whereToGoBtn').addEventListener('click', (e) => {
      const candidates = (state.spots || []).filter((s) => Number(s.rating) === 5 && s.worthReturning);
      const box = $('#whereToGoResult');
      box.classList.remove('hidden');
      if (!candidates.length) {
        box.innerHTML = '🎲 لا توجد أماكن بتقييم <strong>5 نجوم</strong> و<strong>يستحق العودة ❤️</strong> بعد — أضيفي مكانكِ المفضل أولاً!';
        return;
      }
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      box.innerHTML = `
        <div class="flex-between">
          <div>
            <div class="text-muted">🎲 اقتراح الويكند من مفضلاتكِ (5 نجوم ❤️):</div>
            <strong style="font-size:1.12rem;">📍 ${escapeHtml(pick.name)}</strong>
            <span class="badge badge-sky" style="margin-right:6px;">${escapeHtml(pick.category)}</span>
            ${pick.note ? `<div class="text-muted mt-8">✨ أفضل طلب / ملاحظتك: ${escapeHtml(pick.note)}</div>` : ''}
          </div>
          <span class="stars-display" style="font-size:1.15rem;">★★★★★</span>
        </div>
      `;
      burstSparkles(e.clientX, e.clientY);
    });

    // Wardrobe & Makeup Shopping / Renewal Schedule
    if ($('#addShopRenewBtn')) {
      $('#addShopRenewBtn').addEventListener('click', (e) => {
        const name = ($('#shopRenewNameInput') && $('#shopRenewNameInput').value.trim()) || '';
        if (!name) return showToast('أدخلي اسم القطعة أو منتج المكياج أولاً 🛍️💄');
        state.wardrobe = state.wardrobe || { outfits: [], shoppingRenewals: [], closetAudit: [], weekendBag: [] };
        if (!Array.isArray(state.wardrobe.shoppingRenewals)) state.wardrobe.shoppingRenewals = [];
        state.wardrobe.shoppingRenewals.unshift({
          id: Date.now(),
          name,
          category: ($('#shopRenewCatSelect') && $('#shopRenewCatSelect').value) || 'مكياج وتجميل',
          date: ($('#shopRenewDateInput') && $('#shopRenewDateInput').value) || '',
          note: ($('#shopRenewNoteInput') && $('#shopRenewNoteInput').value.trim()) || '',
          purchased: false
        });
        $('#shopRenewNameInput').value = '';
        if ($('#shopRenewDateInput')) $('#shopRenewDateInput').value = '';
        if ($('#shopRenewNoteInput')) $('#shopRenewNoteInput').value = '';
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderOverview();
        renderWardrobe();
        showToast('🛍️ تمت إضافة موعد الشراء / التجديد بنجاح!');
      });
    }

    $$('[data-shoprenew-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedShopRenewFilter = btn.dataset.shoprenewFilter;
        $$('[data-shoprenew-filter]').forEach((b) => b.classList.toggle('active-state', b === btn));
        renderWardrobe();
      });
    });

    // Picky Eater: Veggies, Fruits & Grains Mini Challenge
    const addPickyProduceItem = (e) => {
      const inp = $('#pickyProduceInput');
      const val = inp ? inp.value.trim() : '';
      if (!val) return showToast('أدخلي اسم الخضار أو الفاكهة أو الحبوب أولاً 🥦🍎🌾');
      state.kitchen.pickyEater = state.kitchen.pickyEater || {
        disliked: [],
        addicted: [],
        challenge: [],
        produceChallenge: [],
        bonusPointsEarned: 0
      };
      if (!Array.isArray(state.kitchen.pickyEater.produceChallenge)) {
        state.kitchen.pickyEater.produceChallenge = [];
      }
      const kind = ($('#pickyProduceKindSelect') && $('#pickyProduceKindSelect').value) || '🥦 خضار';
      state.kitchen.pickyEater.produceChallenge.unshift({
        id: Date.now(),
        name: val,
        kind,
        tried: false,
        triedCount: 0,
        lastTriedAt: ''
      });
      inp.value = '';
      saveState();
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      renderKitchen();
      showToast(`🌱 تمت إضافة "${val}" إلى تحدي الخضار والفواكه والحبوب!`);
    };
    if ($('#addPickyProduceBtn')) $('#addPickyProduceBtn').addEventListener('click', addPickyProduceItem);
    if ($('#pickyProduceInput')) {
      $('#pickyProduceInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addPickyProduceItem(e);
      });
    }

    $('#addAuditBtn').addEventListener('click', (e) => {
      const name = $('#auditItemInput').value.trim();
      if (!name) return showToast('أدخلي اسم القطعة أولاً');
      state.wardrobe = state.wardrobe || { outfits: [], closetAudit: [] };
      state.wardrobe.closetAudit.unshift({
        id: Date.now(),
        name,
        status: $('#auditStatusSelect').value,
        note: $('#auditNoteInput').value.trim(),
        done: false
      });
      $('#auditItemInput').value = '';
      $('#auditNoteInput').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderOverview();
      renderWardrobe();
      showToast('🧺 تمت إضافة القطعة لمتتبع جرد غرفة الملابس!');
    });

    $$('[data-audit-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedAuditFilter = btn.dataset.auditFilter;
        $$('[data-audit-filter]').forEach((b) => b.classList.toggle('active-state', b === btn));
        renderWardrobe();
      });
    });

    // Global Delegated Clicks (Dynamic Lists)
    document.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'savePresetsBtn') {
        const inputs = $$('[data-preset-edit-idx]');
        inputs.forEach((inp) => {
          const idx = Number(inp.dataset.presetEditIdx);
          const val = Math.max(50, Math.min(5000, Number(inp.value) || 250));
          if (state.kitchen.waterPresets && state.kitchen.waterPresets[idx]) {
            state.kitchen.waterPresets[idx].ml = val;
          }
        });
        saveState();
        if ($('#editPresetsPanel')) $('#editPresetsPanel').classList.add('hidden');
        renderOverview();
        renderKitchen();
        showToast('💧 تم حفظ سعات الأزرار السريعة بنجاح!');
        return;
      }

      const t = e.target.closest('[data-toggle-goal], [data-start-timer], [data-toggle-cat], [data-toggle-room], [data-course-step], [data-del-course], [data-del-catinv], [data-spend-day], [data-del-impulse], [data-toggle-tamara], [data-del-tamara], [data-add-water-ml], [data-toggle-grocery], [data-del-grocery], [data-del-fav], [data-del-picky], [data-grocery-picky], [data-try-challenge], [data-try-produce], [data-del-produce], [data-pair-recipe], [data-grocery-recipe], [data-del-recipe], [data-water-plant], [data-fert-plant], [data-grocery-plant], [data-del-plant], [data-feed-fish], [data-water-fish], [data-filter-fish], [data-grocery-fish], [data-del-fish], [data-toggle-bag], [data-del-bag], [data-del-outfit], [data-toggle-shoprenew], [data-del-shoprenew], [data-toggle-audit], [data-del-audit], [data-mood-day], [data-toggle-supp], [data-del-supp], [data-renew-item], [data-toggle-workout], [data-toggle-prep], [data-del-appt], [data-del-idea], [data-move-insp], [data-grocery-insp], [data-del-insp], [data-toggle-moved], [data-del-moved], [data-toggle-spot-verdict], [data-del-spot], [data-read-extra], [data-open-smart-task], [data-toggle-st], [data-del-st], [data-toggle-hday], [data-st-filter]');
      if (!t) return;

      if (t.dataset.toggleGoal) {
        const g = state.coreGoals.find((x) => x.id === t.dataset.toggleGoal);
        if (g) {
          g.done = !g.done;
          state.weeklyPoints = Math.min(100, Math.max(0, state.weeklyPoints + (g.done ? 8 : -8)));
          if (g.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderAll();
        }
      } else if (t.dataset.startTimer) {
        startGoalTimer(t.dataset.startTimer, Number(t.dataset.mins));
      } else if (t.dataset.toggleCat) {
        const item = state.dailyCatHome.find((x) => x.id === t.dataset.toggleCat);
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderOverview();
          renderHome();
        }
      } else if (t.dataset.toggleRoom) {
        const [dIdx, rId] = t.dataset.toggleRoom.split(':');
        const dayObj = state.roomsSchedule.find((d) => String(d.dayIndex) === dIdx);
        const task = dayObj && dayObj.tasks.find((x) => x.id === rId);
        if (task) {
          task.done = !task.done;
          if (task.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
        }
      } else if (t.dataset.courseStep) {
        const idx = state.courses.findIndex((c) => String(c.id) === t.dataset.courseStep);
        if (idx > -1) {
          const c = state.courses[idx];
          c.done = Math.min(c.total, c.done + 1);
          burstSparkles(e.clientX, e.clientY);
          if (c.done >= c.total) {
            state.certificates.unshift({ id: Date.now(), name: c.name, platform: c.platform, completedDate: todayISO() });
            state.courses.splice(idx, 1);
            showToast(`🎓 مبروك! انتقلت "${c.name}" تلقائياً إلى خزنة الشهادات المهنية!`);
          }
          saveState();
          renderCareer();
        }
      } else if (t.dataset.delCourse) {
        state.courses = state.courses.filter((c) => String(c.id) !== t.dataset.delCourse);
        saveState();
        renderCareer();
      } else if (t.dataset.delCatinv) {
        state.catInventory = state.catInventory.filter((i) => String(i.id) !== t.dataset.delCatinv);
        saveState();
        renderHome();
      } else if (t.dataset.spendDay) {
        editingSpendDay = t.dataset.spendDay;
        $('#spendModalTitle').textContent = `تسجيل صرف يوم ${editingSpendDay}`;
        const existing = state.finance.spendingByDay[editingSpendDay];
        $('#spendDayAmountInput').value = existing !== undefined ? existing : '';
        openModal('spendModal');
      } else if (t.dataset.delImpulse) {
        state.finance.impulseBox = state.finance.impulseBox.filter((i) => String(i.id) !== t.dataset.delImpulse);
        saveState();
        renderFinance();
      } else if (t.dataset.toggleTamara) {
        const [itemId, mIdxStr] = t.dataset.toggleTamara.split(':');
        const mIdx = Number(mIdxStr);
        const item = (state.finance.reverseTamara || []).find((x) => String(x.id) === itemId);
        if (item && Array.isArray(item.paidMonths)) {
          item.paidMonths[mIdx] = !item.paidMonths[mIdx];
          const allPaid = item.paidMonths.every(Boolean);
          if (item.paidMonths[mIdx]) burstSparkles(e.clientX, e.clientY);
          if (allPaid) showToast(`🎉 مبروك! "${item.name}" جاهز للشراء كاش بدون ديون!`);
          saveState();
          renderFinance();
        }
      } else if (t.dataset.delTamara) {
        state.finance.reverseTamara = (state.finance.reverseTamara || []).filter((x) => String(x.id) !== t.dataset.delTamara);
        saveState();
        renderFinance();
      } else if (t.dataset.addWaterMl) {
        addWaterAmount(Number(t.dataset.addWaterMl), e);
      } else if (t.dataset.toggleGrocery) {
        const g = state.kitchen.groceries.find((x) => String(x.id) === t.dataset.toggleGrocery);
        if (g) {
          g.done = !g.done;
          saveState();
          renderKitchen();
        }
      } else if (t.dataset.delGrocery) {
        state.kitchen.groceries = state.kitchen.groceries.filter((x) => String(x.id) !== t.dataset.delGrocery);
        saveState();
        renderKitchen();
      } else if (t.dataset.delFav !== undefined) {
        state.kitchen.favDishes.splice(Number(t.dataset.delFav), 1);
        saveState();
        renderKitchen();
      } else if (t.dataset.moodDay) {
        editingMoodDay = t.dataset.moodDay;
        $('#moodModalTitle').textContent = `مزاج يوم ${editingMoodDay}`;
        openModal('moodModal');
      } else if (t.dataset.toggleSupp) {
        const s = state.health.supplements.find((x) => String(x.id) === t.dataset.toggleSupp);
        if (s) {
          s.done = !s.done;
          if (s.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHealth();
        }
      } else if (t.dataset.delSupp) {
        state.health.supplements = state.health.supplements.filter((x) => String(x.id) !== t.dataset.delSupp);
        saveState();
        renderHealth();
      } else if (t.dataset.renewItem) {
        const r = state.health.renewals.find((x) => String(x.id) === t.dataset.renewItem);
        if (r) {
          r.lastRenewed = todayISO();
          burstSparkles(e.clientX, e.clientY);
          if (confirm(`تم إعادة ضبط عداد "${r.name}" 🔄\nهل ترغبين بإضافته لقائمة المشتريات الذكية للمرة القادمة؟`)) {
            state.kitchen.groceries.unshift({ id: Date.now(), text: r.name, owner: 'mine', done: false });
          }
          saveState();
          renderHealth();
          renderKitchen();
        }
      } else if (t.dataset.toggleWorkout) {
        const w = state.fitness.workouts.find((x) => x.id === t.dataset.toggleWorkout);
        if (w) {
          w.done = !w.done;
          if (w.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderFitness();
        }
      } else if (t.dataset.togglePrep) {
        const [aId, pIdx] = t.dataset.togglePrep.split(':');
        const appt = state.fitness.appointments.find((x) => String(x.id) === aId);
        if (appt) {
          appt.prepDone[Number(pIdx)] = !appt.prepDone[Number(pIdx)];
          saveState();
          renderFitness();
        }
      } else if (t.dataset.delAppt) {
        state.fitness.appointments = state.fitness.appointments.filter((x) => String(x.id) !== t.dataset.delAppt);
        saveState();
        renderAll();
      } else if (t.dataset.delIdea) {
        state.ideas = state.ideas.filter((x) => String(x.id) !== t.dataset.delIdea);
        saveState();
        renderOverview();
      } else if (t.dataset.moveInsp) {
        const item = (state.inspirations || []).find((x) => String(x.id) === t.dataset.moveInsp);
        if (item) {
          state.dailyMovedTasks = state.dailyMovedTasks || [];
          state.dailyMovedTasks.unshift({
            id: Date.now(),
            title: item.title,
            category: item.category,
            url: item.url || '',
            done: false
          });
          saveState();
          burstSparkles(e.clientX, e.clientY);
          renderPlanner();
          showToast(`⚡ تم نقل "${item.title}" إلى مهام اليوم في المخطط اليومي!`);
        }
      } else if (t.dataset.delInsp) {
        state.inspirations = (state.inspirations || []).filter((x) => String(x.id) !== t.dataset.delInsp);
        saveState();
        renderVault();
      } else if (t.dataset.toggleMoved) {
        const task = (state.dailyMovedTasks || []).find((x) => String(x.id) === t.dataset.toggleMoved);
        if (task) {
          task.done = !task.done;
          state.weeklyPoints = Math.min(100, Math.max(0, state.weeklyPoints + (task.done ? 5 : -5)));
          if (task.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderOverview();
          renderPlanner();
        }
      } else if (t.dataset.delMoved) {
        state.dailyMovedTasks = (state.dailyMovedTasks || []).filter((x) => String(x.id) !== t.dataset.delMoved);
        saveState();
        renderPlanner();
      } else if (t.dataset.toggleSpotVerdict) {
        const spot = (state.spots || []).find((x) => String(x.id) === t.dataset.toggleSpotVerdict);
        if (spot) {
          spot.worthReturning = !spot.worthReturning;
          saveState();
          renderVault();
        }
      } else if (t.dataset.delSpot) {
        state.spots = (state.spots || []).filter((x) => String(x.id) !== t.dataset.delSpot);
        saveState();
        renderVault();
      } else if (t.dataset.delPicky) {
        const [key, idOrIdx] = t.dataset.delPicky.split(':');
        const pe = state.kitchen.pickyEater;
        if (pe && Array.isArray(pe[key])) {
          if (key === 'challenge') {
            pe.challenge = pe.challenge.filter((c) => String(c.id) !== idOrIdx);
          } else {
            pe[key].splice(Number(idOrIdx), 1);
          }
          saveState();
          renderKitchen();
        }
      } else if (t.dataset.tryChallenge) {
        const pe = state.kitchen.pickyEater;
        const item = pe && (pe.challenge || []).find((c) => String(c.id) === t.dataset.tryChallenge);
        if (item) {
          item.tried = true;
          item.triedCount = (item.triedCount || 0) + 1;
          pe.bonusPointsEarned = (pe.bonusPointsEarned || 0) + 10;
          state.weeklyPoints = Math.min(100, state.weeklyPoints + 10);
          state.wins.push({
            id: Date.now(),
            text: `تحدي الأكل اللطيف: جرّبت "${item.name}" اليوم وحصلت على +10 نقاط مكافأة! 🎉`,
            date: todayISO()
          });
          saveState();
          burstSparkles(e.clientX, e.clientY);
          renderOverview();
          renderPlanner();
          renderKitchen();
          showToast(`🎉 برافو! جربتِ "${item.name}" وحصلتِ على +10 نقاط مكافأة إضافية!`);
        }
      } else if (t.dataset.delOutfit) {
        state.wardrobe.outfits = (state.wardrobe.outfits || []).filter((o) => String(o.id) !== t.dataset.delOutfit);
        saveState();
        renderOverview();
        renderWardrobe();
      } else if (t.dataset.toggleAudit) {
        const item = (state.wardrobe.closetAudit || []).find((i) => String(i.id) === t.dataset.toggleAudit);
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderOverview();
          renderWardrobe();
        }
      } else if (t.dataset.delAudit) {
        state.wardrobe.closetAudit = (state.wardrobe.closetAudit || []).filter((i) => String(i.id) !== t.dataset.delAudit);
        saveState();
        renderOverview();
        renderWardrobe();
      } else if (t.dataset.groceryPicky) {
        addToGroceries(t.dataset.groceryPicky, 'mine');
      } else if (t.dataset.pairRecipe) {
        const r = (state.coffeeTea.recipes || []).find((x) => String(x.id) === t.dataset.pairRecipe);
        if (r) {
          state.coffeeTea.currentDrinkLabel = `${r.name} (${r.type})`;
          saveState();
          renderCoffee();
          showToast(`☕ تم اختيار "${r.name}" لجلسة المزاج والحلى!`);
        }
      } else if (t.dataset.groceryRecipe) {
        const r = (state.coffeeTea.recipes || []).find((x) => String(x.id) === t.dataset.groceryRecipe);
        if (r) addToGroceries(`${r.name}${r.notes ? ' (' + r.notes + ')' : ''}`, 'mine');
      } else if (t.dataset.delRecipe) {
        state.coffeeTea.recipes = (state.coffeeTea.recipes || []).filter((x) => String(x.id) !== t.dataset.delRecipe);
        saveState();
        renderCoffee();
      } else if (t.dataset.waterPlant) {
        const p = (state.homeNature.plants || []).find((x) => String(x.id) === t.dataset.waterPlant);
        if (p) {
          p.lastWaterChange = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`💧 تم تسجيل تغيير ماء "${p.name}" اليوم!`);
        }
      } else if (t.dataset.fertPlant) {
        const p = (state.homeNature.plants || []).find((x) => String(x.id) === t.dataset.fertPlant);
        if (p) {
          p.lastFertilized = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`🌱 تم تسجيل تسميد "${p.name}" اليوم!`);
        }
      } else if (t.dataset.groceryPlant) {
        const p = (state.homeNature.plants || []).find((x) => String(x.id) === t.dataset.groceryPlant);
        if (p) addToGroceries(`سماد / مستلزمات ${p.name}`, 'mine');
      } else if (t.dataset.delPlant) {
        state.homeNature.plants = (state.homeNature.plants || []).filter((x) => String(x.id) !== t.dataset.delPlant);
        saveState();
        renderHome();
      } else if (t.dataset.feedFish) {
        const f = (state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.feedFish);
        if (f) {
          f.fedToday = !f.fedToday;
          if (f.fedToday) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
        }
      } else if (t.dataset.waterFish) {
        const f = (state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.waterFish);
        if (f) {
          f.lastWaterChange = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`💧 تم تسجيل تغيير جزء من ماء حوض "${f.name}"!`);
        }
      } else if (t.dataset.filterFish) {
        const f = (state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.filterFish);
        if (f) {
          f.lastFilterClean = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`🧽 تم تسجيل تنظيف فلتر "${f.name}"!`);
        }
      } else if (t.dataset.groceryFish) {
        const f = (state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.groceryFish);
        if (f) addToGroceries(`أكل ومستلزمات ${f.name}`, 'mine');
      } else if (t.dataset.delFish) {
        state.homeNature.fish = (state.homeNature.fish || []).filter((x) => String(x.id) !== t.dataset.delFish);
        saveState();
        renderHome();
      } else if (t.dataset.toggleBag) {
        const item = (state.wardrobe.weekendBag || []).find((b) => String(b.id) === t.dataset.toggleBag);
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderWardrobe();
        }
      } else if (t.dataset.delBag) {
        state.wardrobe.weekendBag = (state.wardrobe.weekendBag || []).filter((b) => String(b.id) !== t.dataset.delBag);
        saveState();
        renderWardrobe();
      } else if (t.dataset.groceryInsp) {
        const item = (state.inspirations || []).find((x) => String(x.id) === t.dataset.groceryInsp);
        if (item) addToGroceries(`مستلزمات: ${item.title}`, 'mine');
      } else if (t.dataset.readExtra) {
        const extra = window.AuraSpiritual && window.AuraSpiritual.EXTRA_TEXTS && window.AuraSpiritual.EXTRA_TEXTS[t.dataset.readExtra];
        if (extra) openSpiritualReader(extra.title, extra.source, extra.fullText);
      } else if (t.dataset.openSmartTask) {
        const sec = t.dataset.openSmartTask;
        if ($('#smartTaskSectionSelect')) $('#smartTaskSectionSelect').value = sec;
        if ($('#smartTaskTitleInput')) $('#smartTaskTitleInput').value = '';
        if ($('#smartTaskRecurrenceSelect')) $('#smartTaskRecurrenceSelect').value = 'once';
        updateSmartAutoPreviewUI();
        openModal('smartTaskModal');
        setTimeout(() => { if ($('#smartTaskTitleInput')) $('#smartTaskTitleInput').focus(); }, 60);
      } else if (t.dataset.toggleSt) {
        ensureSpiritualState();
        const task = (state.smartTasks || []).find((x) => String(x.id) === t.dataset.toggleSt);
        if (task) {
          const todayStr = todayISO();
          if (!task.completedDates) task.completedDates = {};
          if (task.completedDates[todayStr]) {
            delete task.completedDates[todayStr];
          } else {
            task.completedDates[todayStr] = true;
            burstSparkles(e.clientX, e.clientY);
          }
          saveState();
          renderSmartTasks();
        }
      } else if (t.dataset.delSt) {
        ensureSpiritualState();
        state.smartTasks = (state.smartTasks || []).filter((x) => String(x.id) !== t.dataset.delSt);
        saveState();
        renderSmartTasks();
        showToast('🗑️ تم حذف المهمة المتكررة');
      } else if (t.dataset.toggleHday !== undefined) {
        ensureSpiritualState();
        const dIdx = Number(t.dataset.toggleHday);
        const set = new Set((state.husbandDays || [5, 6]).map(Number));
        if (set.has(dIdx)) set.delete(dIdx);
        else set.add(dIdx);
        state.husbandDays = Array.from(set).sort((a, b) => a - b);
        saveState();
        renderSmartTasks();
        updateSmartAutoPreviewUI();
        showToast('🤍 تم تحديث أيام تواجد زوجك للجدولة الذكية');
      } else if (t.dataset.stFilter) {
        currentSmartTaskFilter = t.dataset.stFilter;
        $$('#smartTasksFilterBar [data-st-filter]').forEach((b) =>
          b.classList.toggle('active-state', b.dataset.stFilter === currentSmartTaskFilter)
        );
        renderSmartTasks();
      } else if (t.dataset.tryProduce) {
        const pe = state.kitchen && state.kitchen.pickyEater;
        const item = pe && (pe.produceChallenge || []).find((x) => String(x.id) === t.dataset.tryProduce);
        if (item) {
          item.tried = true;
          item.triedCount = (item.triedCount || 0) + 1;
          item.lastTriedAt = todayISO();
          pe.bonusPointsEarned = (pe.bonusPointsEarned || 0) + 10;
          state.weeklyPoints = Math.min(100, (state.weeklyPoints || 0) + 10);
          saveState();
          burstSparkles(e.clientX, e.clientY);
          renderAll();
          showToast(`🥦🎉 رائع! جربتِ "${item.name}" بنجاح (+10 نقاط مكافأة)!`);
        }
      } else if (t.dataset.delProduce) {
        const pe = state.kitchen && state.kitchen.pickyEater;
        if (pe && Array.isArray(pe.produceChallenge)) {
          pe.produceChallenge = pe.produceChallenge.filter((x) => String(x.id) !== t.dataset.delProduce);
          saveState();
          renderKitchen();
        }
      } else if (t.dataset.toggleShoprenew) {
        const list = (state.wardrobe && state.wardrobe.shoppingRenewals) || [];
        const item = list.find((x) => String(x.id) === t.dataset.toggleShoprenew);
        if (item) {
          item.purchased = !item.purchased;
          if (item.purchased) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderOverview();
          renderWardrobe();
          showToast(item.purchased ? `✅ تم شراء / تجديد "${item.name}" بنجاح!` : `↺ أُعيد "${item.name}" إلى قائمة الانتظار`);
        }
      } else if (t.dataset.delShoprenew) {
        if (state.wardrobe && Array.isArray(state.wardrobe.shoppingRenewals)) {
          state.wardrobe.shoppingRenewals = state.wardrobe.shoppingRenewals.filter((x) => String(x.id) !== t.dataset.delShoprenew);
          saveState();
          renderOverview();
          renderWardrobe();
        }
      }
    });

    // Ja'fari Hijri Manual Sighting Adjustment (-1 / +1 day)
    const adjustJafari = (delta) => {
      ensureSpiritualState();
      const next = Math.max(-3, Math.min(3, (parseInt(state.spiritual.jafariOffset, 10) || 0) + delta));
      state.spiritual.jafariOffset = next;
      saveState();
      renderSpiritualAndDates();
      showToast(`🌙 تم ضبط التاريخ الهجري الشرعي (${next > 0 ? '+' : ''}${next} يوم)`);
    };
    if ($('#jafariMinusBtn')) $('#jafariMinusBtn').addEventListener('click', () => adjustJafari(-1));
    if ($('#jafariPlusBtn')) $('#jafariPlusBtn').addEventListener('click', () => adjustJafari(1));

    // Spiritual Full Text Reader (Daily Dua & Daily Ziyarah)
    if ($('#openDailyDuaBtn')) {
      $('#openDailyDuaBtn').addEventListener('click', () => {
        if (!currentSpiritualBundle) return;
        const d = currentSpiritualBundle.weekly.dua;
        openSpiritualReader(`📖 ${d.title}`, d.source, d.fullText);
      });
    }
    if ($('#openDailyZiyarahBtn')) {
      $('#openDailyZiyarahBtn').addEventListener('click', () => {
        if (!currentSpiritualBundle) return;
        const z = currentSpiritualBundle.weekly.ziyarah;
        openSpiritualReader(`🕌 ${z.title}`, `مفاتيح الجنان — ${z.imam}`, z.fullText);
      });
    }

    // Calm Reader Font Size Controls
    const adjustReaderFont = (delta) => {
      ensureSpiritualState();
      const next = Math.max(0.95, Math.min(1.75, +(Number(state.spiritual.readerFontRem || 1.18) + delta).toFixed(2)));
      state.spiritual.readerFontRem = next;
      saveState();
      if ($('#readerModalContent')) $('#readerModalContent').style.fontSize = `${next}rem`;
    };
    if ($('#readerFontMinusBtn')) $('#readerFontMinusBtn').addEventListener('click', () => adjustReaderFont(-0.1));
    if ($('#readerFontPlusBtn')) $('#readerFontPlusBtn').addEventListener('click', () => adjustReaderFont(0.1));

    // Interactive Daily Tasbih Counter
    const incrementTasbih = (step, ev) => {
      ensureSpiritualState();
      const target = (currentSpiritualBundle && currentSpiritualBundle.weekly.dhikr.target) || 100;
      const prev = state.spiritual.tasbihCount || 0;
      state.spiritual.tasbihCount = prev + step;
      saveState();
      renderSpiritualAndDates();
      if (prev < target && state.spiritual.tasbihCount >= target) {
        if (ev && ev.clientX) burstSparkles(ev.clientX, ev.clientY);
        showToast('📿 ما شاء الله! أتممتِ 100 تسبيحة لهذا اليوم — تقبّل الله ذكركِ ✨');
      }
    };
    if ($('#tasbihTapBtn')) $('#tasbihTapBtn').addEventListener('click', (e) => incrementTasbih(1, e));
    if ($('#tasbihPlus10Btn')) $('#tasbihPlus10Btn').addEventListener('click', (e) => incrementTasbih(10, e));
    if ($('#tasbihResetBtn')) {
      $('#tasbihResetBtn').addEventListener('click', () => {
        ensureSpiritualState();
        state.spiritual.tasbihCount = 0;
        saveState();
        renderSpiritualAndDates();
        showToast('↺ تم تصفير عداد التسبيح');
      });
    }

    // Smart Task Recurrence Modal Controls
    if ($('#smartTaskRecurrenceSelect')) {
      $('#smartTaskRecurrenceSelect').addEventListener('change', updateSmartAutoPreviewUI);
    }
    if ($('#saveSmartTaskBtn')) {
      $('#saveSmartTaskBtn').addEventListener('click', (e) => {
        ensureSpiritualState();
        const title = ($('#smartTaskTitleInput') && $('#smartTaskTitleInput').value.trim()) || '';
        if (!title) {
          showToast('✍️ اكتبي عنوان المهمة أولاً');
          return;
        }
        const section = ($('#smartTaskSectionSelect') && $('#smartTaskSectionSelect').value) || 'general';
        const recurrence = ($('#smartTaskRecurrenceSelect') && $('#smartTaskRecurrenceSelect').value) || 'once';
        let weekDay = Number(($('#smartTaskWeekDaySelect') && $('#smartTaskWeekDaySelect').value) || 0);
        let monthDay = Math.max(1, Math.min(31, parseInt(($('#smartTaskMonthDayInput') && $('#smartTaskMonthDayInput').value) || '1', 10) || 1));
        let autoReason = '';

        if (recurrence === 'smart') {
          const pick = pickSmartAutoDay();
          weekDay = pick.dayIndex;
          autoReason = pick.reason;
        }

        const newTask = {
          id: 'st-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          title,
          section,
          recurrence,
          weekDay,
          monthDay,
          startDate: todayISO(),
          autoReason,
          completedDates: {}
        };

        state.smartTasks.unshift(newTask);
        saveState();
        closeModal('smartTaskModal');
        renderSmartTasks();
        burstSparkles(e.clientX, e.clientY);

        if (recurrence === 'smart') {
          showToast(`🤖 تمت الجدولة الذكية: "${title}" — ${describeSmartTaskSchedule(newTask)}`);
        } else {
          showToast(`🔄 تمت إضافة المهمة: "${title}" (${describeSmartTaskSchedule(newTask)})`);
        }
      });
    }

    // ---- Art & DIY Crafts Studio Events ----
    if ($('#artStartTimerBtn')) {
      $('#artStartTimerBtn').addEventListener('click', () => {
        if (artTimerInterval) {
          clearInterval(artTimerInterval);
          artTimerInterval = null;
          updateArtTimerUI();
          showToast('⏸️ تم إيقاف مؤقت الإحماء مؤقتاً');
          return;
        }
        if (artTimerSeconds <= 0) artTimerSeconds = 5 * 60;
        artTimerInterval = setInterval(() => {
          artTimerSeconds--;
          updateArtTimerUI();
          if (artTimerSeconds <= 0) {
            clearInterval(artTimerInterval);
            artTimerInterval = null;
            artTimerSeconds = 5 * 60;
            const studio = ensureArtStudio();
            studio.warmupsDone = (studio.warmupsDone || 0) + 1;
            state.weeklyPoints = Math.min(100, state.weeklyPoints + 5);
            saveState();
            renderPlanner();
            renderOverview();
            burstSparkles();
            showToast('🎨 رائع! أتممتِ إحماء الـ 5 دقائق الإبداعي (+5 نقاط) ✨');
          }
        }, 1000);
        updateArtTimerUI();
        showToast('✏️ بدأ مؤقت إحماء الـ 5 دقائق — استمتعي بدون أي ضغط!');
      });
    }

    if ($('#artResetTimerBtn')) {
      $('#artResetTimerBtn').addEventListener('click', () => {
        if (artTimerInterval) {
          clearInterval(artTimerInterval);
          artTimerInterval = null;
        }
        artTimerSeconds = 5 * 60;
        updateArtTimerUI();
      });
    }

    if ($('#artNextChallengeBtn')) {
      $('#artNextChallengeBtn').addEventListener('click', () => {
        const studio = ensureArtStudio();
        studio.lastChallengeIdx = (studio.lastChallengeIdx + 1) % ART_WARMUP_CHALLENGES.length;
        saveState();
        renderArtStudio();
      });
    }

    if ($('#artCompleteWarmupBtn')) {
      $('#artCompleteWarmupBtn').addEventListener('click', (e) => {
        if (artTimerInterval) {
          clearInterval(artTimerInterval);
          artTimerInterval = null;
          artTimerSeconds = 5 * 60;
        }
        const studio = ensureArtStudio();
        studio.warmupsDone = (studio.warmupsDone || 0) + 1;
        studio.lastChallengeIdx = (studio.lastChallengeIdx + 1) % ART_WARMUP_CHALLENGES.length;
        state.weeklyPoints = Math.min(100, state.weeklyPoints + 5);
        saveState();
        renderPlanner();
        renderOverview();
        burstSparkles(e.clientX, e.clientY);
        showToast('✨ بطلة! تم تسجيل إحماء الـ 5 دقائق (+5 نقاط) — شغفكِ يعود خطوة بخطوة 🎨');
      });
    }

    if ($('#artFilterBar')) {
      $('#artFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-art-filter]');
        if (!btn) return;
        const studio = ensureArtStudio();
        studio.activeFilter = btn.dataset.artFilter;
        saveState();
        renderArtStudio();
      });
    }

    if ($('#addArtProjectBtn')) {
      $('#addArtProjectBtn').addEventListener('click', (e) => {
        const title = ($('#artProjectTitleInput') && $('#artProjectTitleInput').value.trim()) || '';
        if (!title) {
          showToast('🎨 اكتبي اسم الرسمة أو العمل اليدوي أولاً');
          return;
        }
        const type = ($('#artProjectTypeSelect') && $('#artProjectTypeSelect').value) || 'رسم ✏️';
        const status = ($('#artProjectStatusSelect') && $('#artProjectStatusSelect').value) || 'in_progress';
        const rawMats = ($('#artProjectMaterialsInput') && $('#artProjectMaterialsInput').value.trim()) || '';
        const materials = rawMats
          ? rawMats
              .split(/[,،]+/)
              .map((s) => s.trim())
              .filter(Boolean)
          : [];
        const skillNote = ($('#artProjectSkillInput') && $('#artProjectSkillInput').value.trim()) || '';

        const studio = ensureArtStudio();
        studio.projects.unshift({
          id: 'art-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          title,
          type,
          status,
          materials,
          skillNote,
          skillLevel: 1,
          createdAt: todayISO()
        });
        if ($('#artProjectTitleInput')) $('#artProjectTitleInput').value = '';
        if ($('#artProjectMaterialsInput')) $('#artProjectMaterialsInput').value = '';
        if ($('#artProjectSkillInput')) $('#artProjectSkillInput').value = '';
        saveState();
        renderArtStudio();
        burstSparkles(e.clientX, e.clientY);
        showToast(`🖼️ تمت إضافة "${title}" إلى معرض أعمالكِ الفنية!`);
      });
    }

    if ($('#artProjectsList')) {
      $('#artProjectsList').addEventListener('click', (e) => {
        const studio = ensureArtStudio();
        const cycleBtn = e.target.closest('[data-art-cycle-status]');
        if (cycleBtn) {
          const proj = studio.projects.find((p) => p.id === cycleBtn.dataset.artCycleStatus);
          if (!proj) return;
          const cur = ART_STATUS_META[proj.status] || ART_STATUS_META.in_progress;
          proj.status = cur.next;
          if (proj.status === 'done') {
            state.weeklyPoints = Math.min(100, state.weeklyPoints + 5);
            burstSparkles(e.clientX, e.clientY);
            showToast(`🎉 مبروك! تم إكمال "${proj.title}" (+5 نقاط) 🖼️✨`);
          }
          saveState();
          renderPlanner();
          renderOverview();
          return;
        }

        const skillBtn = e.target.closest('[data-art-skill-up]');
        if (skillBtn) {
          const proj = studio.projects.find((p) => p.id === skillBtn.dataset.artSkillUp);
          if (!proj) return;
          proj.skillLevel = ((proj.skillLevel || 1) % ART_SKILL_LEVELS.length) + 1;
          saveState();
          renderArtStudio();
          burstSparkles(e.clientX, e.clientY);
          showToast(`⭐ تطور رائع! مستوى "${proj.title}": ${ART_SKILL_LEVELS[proj.skillLevel - 1]}`);
          return;
        }

        const addMatBtn = e.target.closest('[data-art-add-grocery]');
        if (addMatBtn) {
          addToGroceries(`🎨 خامة فنية: ${addMatBtn.dataset.artAddGrocery}`, 'mine');
          return;
        }

        const addAllBtn = e.target.closest('[data-art-add-all-groceries]');
        if (addAllBtn) {
          const proj = studio.projects.find((p) => p.id === addAllBtn.dataset.artAddAllGroceries);
          if (!proj || !Array.isArray(proj.materials)) return;
          proj.materials.forEach((m) => {
            if (m) {
              state.kitchen.groceries = state.kitchen.groceries || [];
              state.kitchen.groceries.unshift({
                id: Date.now() + Math.random(),
                text: `🎨 خامة فنية: ${m}`,
                owner: 'mine',
                done: false
              });
            }
          });
          saveState();
          renderKitchen();
          showToast(`🛒 تمت إضافة ${proj.materials.length} خامات إلى قائمة المقاضي الذكية!`);
          return;
        }

        const delBtn = e.target.closest('[data-art-del]');
        if (delBtn) {
          studio.projects = studio.projects.filter((p) => p.id !== delBtn.dataset.artDel);
          saveState();
          renderArtStudio();
        }
      });
    }

    // ---- Therapeutic Skincare & Body Renewal Protocol Events ----
    if ($('#addSkincarePlanBtn')) {
      $('#addSkincarePlanBtn').addEventListener('click', (e) => {
        const title = ($('#newSkincarePlanTitleInput') && $('#newSkincarePlanTitleInput').value.trim()) || '';
        if (!title) {
          showToast('🎯 اكتبي اسم خطة العناية الجديدة أولاً');
          return;
        }
        const goal = ($('#newSkincarePlanGoalInput') && $('#newSkincarePlanGoalInput').value.trim()) || '';
        const sp = ensureSkincareProtocol();
        const newPlan = {
          id: 'plan-' + Date.now(),
          title,
          goal
        };
        sp.plans.push(newPlan);
        sp.activePlanFilter = newPlan.id;
        if ($('#newSkincarePlanTitleInput')) $('#newSkincarePlanTitleInput').value = '';
        if ($('#newSkincarePlanGoalInput')) $('#newSkincarePlanGoalInput').value = '';
        saveState();
        renderSkincareProtocol();
        burstSparkles(e.clientX, e.clientY);
        showToast(`✨ تمت إضافة خطة العناية: "${title}"`);
      });
    }

    if ($('#skincarePlansBar')) {
      $('#skincarePlansBar').addEventListener('click', (e) => {
        const sp = ensureSkincareProtocol();
        const delPlan = e.target.closest('[data-skin-plan-del]');
        if (delPlan) {
          const id = delPlan.dataset.skinPlanDel;
          sp.plans = sp.plans.filter((pl) => pl.id !== id);
          if (sp.activePlanFilter === id) sp.activePlanFilter = 'all';
          saveState();
          renderSkincareProtocol();
          showToast('🗑️ تم حذف الخطة');
          return;
        }
        const filterBtn = e.target.closest('[data-skin-plan-filter]');
        if (filterBtn) {
          sp.activePlanFilter = filterBtn.dataset.skinPlanFilter;
          saveState();
          renderSkincareProtocol();
        }
      });
    }

    if ($('#addSkinProdBtn')) {
      $('#addSkinProdBtn').addEventListener('click', (e) => {
        const name = ($('#skinProdNameInput') && $('#skinProdNameInput').value.trim()) || '';
        if (!name) {
          showToast('🧴 اكتبي اسم المنتج العلاجي أو الجمالي أولاً');
          return;
        }
        const sp = ensureSkincareProtocol();
        const type = ($('#skinProdTypeSelect') && $('#skinProdTypeSelect').value) || 'سيروم 💧';
        const planId = ($('#skinProdPlanSelect') && $('#skinProdPlanSelect').value) || (sp.plans[0] && sp.plans[0].id) || 'plan-spots';
        const ingredient = ($('#skinProdIngredientSelect') && $('#skinProdIngredientSelect').value) || 'gentle';
        const timing = ($('#skinProdTimingSelect') && $('#skinProdTimingSelect').value) || 'evening';

        sp.products.unshift({
          id: 'sp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          name,
          type,
          planId,
          ingredient,
          timing,
          appliedDates: []
        });
        if ($('#skinProdNameInput')) $('#skinProdNameInput').value = '';
        saveState();
        renderSkincareProtocol();
        burstSparkles(e.clientX, e.clientY);
        showToast(`✨ تمت إضافة "${name}" إلى بروتوكول العناية!`);
      });
    }

    if ($('#skincareProductsList')) {
      $('#skincareProductsList').addEventListener('click', (e) => {
        const sp = ensureSkincareProtocol();
        const applyBtn = e.target.closest('[data-skin-apply]');
        if (applyBtn) {
          const prod = sp.products.find((p) => p.id === applyBtn.dataset.skinApply);
          if (!prod) return;
          prod.appliedDates = Array.isArray(prod.appliedDates) ? prod.appliedDates : [];
          const today = todayISO();
          const idx = prod.appliedDates.indexOf(today);
          if (idx === -1) {
            prod.appliedDates.push(today);
            state.weeklyPoints = Math.min(100, state.weeklyPoints + 3);
            burstSparkles(e.clientX, e.clientY);
            showToast(`✨ تم تسجيل تطبيق "${prod.name}" اليوم (+3 نقاط) — استمري للنتائج الرائعة!`);
          } else {
            prod.appliedDates.splice(idx, 1);
            showToast(`↺ تم إلغاء تسجيل "${prod.name}" لليوم`);
          }
          saveState();
          renderSkincareProtocol();
          renderOverview();
          renderPlanner();
          return;
        }

        const delBtn = e.target.closest('[data-skin-del]');
        if (delBtn) {
          sp.products = sp.products.filter((p) => p.id !== delBtn.dataset.skinDel);
          saveState();
          renderSkincareProtocol();
        }
      });
    }

    // ---- Supabase Daily Health Sync Buttons ----
    if ($('#syncHealthSupabaseBtn')) {
      $('#syncHealthSupabaseBtn').addEventListener('click', () => fetchHealthFromSupabase(true));
    }
    if ($('#qaSyncHealthBtn')) {
      $('#qaSyncHealthBtn').addEventListener('click', () => fetchHealthFromSupabase(true));
    }
    if ($('#overviewSyncHealthBtn')) {
      $('#overviewSyncHealthBtn').addEventListener('click', () => fetchHealthFromSupabase(true));
    }
    if ($('#refreshWeeklyChartBtn')) {
      $('#refreshWeeklyChartBtn').addEventListener('click', () => fetchHealthFromSupabase(true));
    }

    // ---- Weekly 7-Day Health Chart Metric Toggle ----
    if ($('#weeklyHealthMetricBtns')) {
      $('#weeklyHealthMetricBtns').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-health-metric]');
        if (!btn) return;
        state.fitness.weeklyChartMetric = btn.dataset.healthMetric;
        saveState();
        renderWeeklyHealthChart();
      });
    }

    // ---- Quick Action Bar (Overview) ----
    if ($('#qaAddWaterBtn')) {
      $('#qaAddWaterBtn').addEventListener('click', (e) => {
        state.kitchen.waterMl = (Number(state.kitchen.waterMl) || 0) + 250;
        saveState();
        renderAll();
        burstSparkles(e.clientX, e.clientY);
        showToast(`💧 +250 مل ماء! مجموعكِ اليوم: ${state.kitchen.waterMl} مل`);
      });
    }
    if ($('#qaQuickIdeaBtn')) {
      $('#qaQuickIdeaBtn').addEventListener('click', () => openModal('ideaModal'));
    }
    if ($('#qaRandomStepBtn')) {
      $('#qaRandomStepBtn').addEventListener('click', () => {
        if ($('#randomStepBtn')) $('#randomStepBtn').click();
      });
    }

    // ---- Dynamic Completed Section Toggle ----
    if ($('#toggleCompletedSectionBtn')) {
      $('#toggleCompletedSectionBtn').addEventListener('click', () => {
        const grid = $('#overviewCompletedGrid');
        if (grid) grid.classList.toggle('hidden');
      });
    }

    // ---- Smart Evening Summary -> Save to Win Jar ----
    if ($('#saveEveningSummaryBtn')) {
      $('#saveEveningSummaryBtn').addEventListener('click', (e) => {
        const visibleGoals = state.coreGoals.filter((g) => !(state.weekMode === 'husband' && g.workOnly));
        const doneCount = visibleGoals.filter((g) => g.done).length;
        const steps = Number(state.fitness.dailySteps) || 0;
        const wMl = Number(state.kitchen.waterMl) || 0;
        const tasbih = (state.spiritual && state.spiritual.tasbihCount) || 0;
        const summaryText = `خلاصة يوم ${todayISO()}: ${doneCount}/${visibleGoals.length} أهداف • ${steps} خطوة • ${wMl} مل ماء • ${tasbih} تسبيحة 🌆✨`;
        state.wins.push({ id: Date.now(), text: summaryText });
        saveState();
        renderPlanner();
        burstSparkles(e.clientX, e.clientY);
        showToast('✨ تم حفظ خلاصة يومكِ في خزنة الامتنان (Win Jar) بنجاح!');
      });
    }

    // ---- Cat Pre-Arrival Prep Mode Events (Home & Overview) ----
    const setCatArrivedMode = (arrived, ev) => {
      state.catArrived = Boolean(arrived);
      saveState();
      renderHome();
      renderOverview();
      if (arrived && ev && ev.clientX) burstSparkles(ev.clientX, ev.clientY);
      showToast(
        arrived
          ? '🎉 مبروك! تم تفعيل وضع العناية اليومية بقطتكِ الصغيرة 🐱✨'
          : '⏳ تم تفعيل وضع التجهيز والاستعداد لاستلام قطتكِ 🐱'
      );
    };

    if ($('#catModeWaitingBtn')) {
      $('#catModeWaitingBtn').addEventListener('click', (e) => setCatArrivedMode(false, e));
    }
    if ($('#catModeArrivedBtn')) {
      $('#catModeArrivedBtn').addEventListener('click', (e) => setCatArrivedMode(true, e));
    }
    if ($('#overviewToggleCatModeBtn')) {
      $('#overviewToggleCatModeBtn').addEventListener('click', (e) => setCatArrivedMode(!state.catArrived, e));
    }
    if ($('#catExpectedDateInput')) {
      $('#catExpectedDateInput').addEventListener('change', (e) => {
        state.catExpectedDate = e.target.value || '';
        saveState();
        renderHome();
        renderOverview();
        if (state.catExpectedDate) {
          showToast('📅 تم حفظ موعد استلام قطتكِ المتوقع وتحديث العدّ التنازلي 🐱');
        }
      });
    }
    if ($('#addCatPrepBtn')) {
      $('#addCatPrepBtn').addEventListener('click', () => {
        const txt = ($('#newCatPrepInput') && $('#newCatPrepInput').value.trim()) || '';
        if (!txt) return;
        if (!Array.isArray(state.catPrepChecklist)) state.catPrepChecklist = [];
        state.catPrepChecklist.push({ id: 'cp-' + Date.now(), text: txt, done: false });
        if ($('#newCatPrepInput')) $('#newCatPrepInput').value = '';
        saveState();
        renderHome();
        renderOverview();
        showToast(`🐱 تمت إضافة "${txt}" إلى قائمة تجهيز القطة`);
      });
    }

    // Delegated toggle & delete for Cat Prep Checklist (works in both Overview & Home)
    document.addEventListener('click', (e) => {
      const togglePrep = e.target.closest('[data-toggle-catprep]');
      if (togglePrep) {
        if (!Array.isArray(state.catPrepChecklist)) return;
        const item = state.catPrepChecklist.find((x) => x.id === togglePrep.dataset.toggleCatprep);
        if (!item) return;
        item.done = !item.done;
        if (item.done) burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHome();
        renderOverview();
        return;
      }
      const delPrep = e.target.closest('[data-del-catprep]');
      if (delPrep) {
        if (!Array.isArray(state.catPrepChecklist)) return;
        state.catPrepChecklist = state.catPrepChecklist.filter((x) => x.id !== delPrep.dataset.delCatprep);
        saveState();
        renderHome();
        renderOverview();
      }
    });

    // ---- Al-Ahsa Prayer Times & 5 Daily Prayers Events ----
    if ($('#refreshPrayerTimesBtn')) {
      $('#refreshPrayerTimesBtn').addEventListener('click', () => fetchAhsaPrayerTimes(true));
    }
    if ($('#closePrayerTaqibBtn')) {
      $('#closePrayerTaqibBtn').addEventListener('click', () => {
        if ($('#prayerTaqibBox')) $('#prayerTaqibBox').classList.add('hidden');
      });
    }
    if ($('#prayerTimesGrid')) {
      $('#prayerTimesGrid').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-toggle-prayer]');
        if (!btn) return;
        const pKey = btn.dataset.togglePrayer;
        const prayerObj = PRAYER_LIST.find((p) => p.key === pKey);
        if (!prayerObj) return;

        if (!state.spiritual) state.spiritual = defaultState().spiritual;
        if (!state.spiritual.prayersDoneByDay || typeof state.spiritual.prayersDoneByDay !== 'object') {
          state.spiritual.prayersDoneByDay = {};
        }
        const today = todayISO();
        if (!state.spiritual.prayersDoneByDay[today]) state.spiritual.prayersDoneByDay[today] = {};
        const nextVal = !state.spiritual.prayersDoneByDay[today][pKey];
        state.spiritual.prayersDoneByDay[today][pKey] = nextVal;

        saveState();
        renderPrayerTimes();

        // Always display the short post-prayer Ta'qib when clicked
        if ($('#prayerTaqibBox') && $('#prayerTaqibTitle') && $('#prayerTaqibText')) {
          $('#prayerTaqibTitle').textContent = `📿 تعقيب صلاة ${prayerObj.name} القصير`;
          $('#prayerTaqibText').textContent = prayerObj.taqib;
          $('#prayerTaqibBox').classList.remove('hidden');
        }

        if (nextVal) {
          burstSparkles(e.clientX, e.clientY);
          showToast(`🤲 تقبّل الله صلاة ${prayerObj.name} — ظهر تعقيب الصلاة القصير أسفل البطاقة ✨`);
        }
      });
    }
  };

  // =========================================================================
  // Supabase Daily Health Sync (7-Day History + Today's Steps, Sleep & Water)
  // =========================================================================
  const SUPABASE_HEALTH_URL = 'https://znpkpounwlsitjhrwfgm.supabase.co/rest/v1/daily_health';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_vmJdcvWGrl8hGdD-tkdRQA_vZHqIYCN';

  const fetchHealthFromSupabase = async (manual = false) => {
    const syncBtns = [$('#syncHealthSupabaseBtn'), $('#qaSyncHealthBtn'), $('#overviewSyncHealthBtn'), $('#refreshWeeklyChartBtn')].filter(Boolean);
    if (manual) {
      syncBtns.forEach((b) => {
        b.disabled = true;
      });
    }
    try {
      const url = `${SUPABASE_HEALTH_URL}?select=date,steps,sleep_hours,water_ml&order=date.desc&limit=7`;
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Accept: 'application/json'
        }
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        // Store chronological (oldest -> newest) 7-day history
        state.fitness.healthHistory = [...rows]
          .filter((r) => r && r.date)
          .sort((a, b) => String(a.date).localeCompare(String(b.date)))
          .map((r) => ({
            date: String(r.date),
            steps: Number(r.steps) || 0,
            sleep_hours: Number(r.sleep_hours) || 0,
            water_ml: Number(r.water_ml) || 0
          }));

        const todayRow = rows.find((r) => r && String(r.date) === todayISO());
        let updatedToday = false;

        if (todayRow) {
          const steps = Number(todayRow.steps);
          const sleepHours = Number(todayRow.sleep_hours);
          const waterMl = Number(todayRow.water_ml);

          if (!Number.isNaN(steps) && steps > 0) {
            state.fitness.dailySteps = steps;
            updatedToday = true;
          }
          if (!Number.isNaN(sleepHours) && sleepHours > 0) {
            state.fitness.sleepHours = sleepHours;
            updatedToday = true;
          }
          if (!Number.isNaN(waterMl) && waterMl > 0) {
            state.kitchen.waterMl = waterMl;
            updatedToday = true;
          }
        }

        saveState();
        renderAll();

        if (manual) {
          if (updatedToday) {
            showToast(
              `✅ تمت مزامنة صحتكِ (آخر ${state.fitness.healthHistory.length} أيام) — الخطوات: ${state.fitness.dailySteps} 👟 | النوم: ${state.fitness.sleepHours} س 🌙 | الماء: ${state.kitchen.waterMl} مل 💧`
            );
          } else {
            showToast(`✅ تم تحديث الرسم البياني لآخر ${state.fitness.healthHistory.length} أيام (لا توجد أرقام لليوم بعد).`);
          }
        }
      } else if (manual) {
        showToast('ℹ️ لا توجد بيانات مسجّلة في السحابة بعد.');
      }
    } catch (err) {
      console.warn('Supabase health sync error:', err);
      if (manual) {
        showToast('⚠️ تعذّر الاتصال بسحابة الصحة حالياً — تأكدي من الاتصال بالإنترنت وحاولي مجدداً.');
      }
    } finally {
      if (manual) {
        syncBtns.forEach((b) => {
          b.disabled = false;
        });
      }
    }
  };

  // =========================================================================
  // Al-Ahsa Prayer Times (Ja'fari Method 0) & 5 Daily Prayers Tracker
  // =========================================================================
  const PRAYER_CACHE_KEY = 'auraflow_prayers_ahsa_v1';
  const ALADHAN_AHSA_URL = 'https://api.aladhan.com/v1/timingsByCity?city=Al-Ahsa&country=Saudi%20Arabia&method=0';

  const PRAYER_LIST = [
    {
      key: 'fajr',
      apiKey: 'Fajr',
      name: 'الفجر',
      icon: '🌅',
      taqib: 'تسبيح الزهراء (ع): 34 الله أكبر، 33 الحمد لله، 33 سبحان الله • ثم: «اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَاهْدِنِي لِمَا اخْتُلِفَ فِيهِ مِنَ الْحَقِّ بِإِذْنِكَ إِنَّكَ تَهْدِي مَنْ تَشاءُ إِلى صِراطٍ مُسْتَقِيمٍ».'
    },
    {
      key: 'dhuhr',
      apiKey: 'Dhuhr',
      name: 'الظهر',
      icon: '☀️',
      taqib: 'تسبيح الزهراء (ع) • ثم: «لا إِلهَ إِلاَّ اللَّهُ الْعَظِيمُ الْحَلِيمُ، لا إِلهَ إِلاَّ اللَّهُ رَبُّ الْعَرْشِ الْكَرِيمُ، الْحَمْدُ لِلَّهِ رَبِّ الْعالَمِينَ، اللّهُمَّ إِنِّي أَسْأَلُكَ مُوجِباتِ رَحْمَتِكَ وَعَزائِمَ مَغْفِرَتِكَ».'
    },
    {
      key: 'asr',
      apiKey: 'Asr',
      name: 'العصر',
      icon: '🌤️',
      taqib: 'تسبيح الزهراء (ع) • ثم: «أَسْتَغْفِرُ اللَّهَ الَّذِي لا إِلهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ الرَّحْمنُ الرَّحِيمُ ذُو الْجَلالِ وَالإِكْرامِ، وَأَسْأَلُهُ أَنْ يَتُوبَ عَلَيَّ تَوْبَةَ عَبْدٍ ذَلِيلٍ خاضِعٍ فَقِيرٍ».'
    },
    {
      key: 'maghrib',
      apiKey: 'Maghrib',
      name: 'المغرب',
      icon: '🌇',
      taqib: 'تسبيح الزهراء (ع) • ثم: «إِنَّ اللَّهَ وَمَلائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيماً — اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ النَّبِيِّ وَعَلى ذُرِّيَّتِهِ وَعَلى أَهْلِ بَيْتِهِ».'
    },
    {
      key: 'isha',
      apiKey: 'Isha',
      name: 'العشاء',
      icon: '🌙',
      taqib: 'تسبيح الزهراء (ع) • ثم: «اللّهُمَّ إِنَّهُ لَيْسَ لِي عِلْمٌ بِمَوْضِعِ رِزْقِي وَإِنَّما أَطْلُبُهُ بِخَطَراتٍ تَخْطُرُ عَلى قَلْبِي... فَصَلِّ عَلى مُحَمَّدٍ وَآلِهِ وَاجْعَلْ رِزْقِي واسِعاً ومَطْلَبَهُ سَهْلاً».'
    }
  ];

  let cachedAhsaTimings = null;
  let prayerCountdownTimer = null;

  const cleanTimeStr = (t) => String(t || '').replace(/\s*\(.*?\)\s*/g, '').trim();

  const formatArabic12h = (hhmm) => {
    const clean = cleanTimeStr(hhmm);
    const [hStr, mStr] = clean.split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (Number.isNaN(h) || Number.isNaN(m)) return '--:--';
    const period = h >= 12 ? 'م' : 'ص';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  };

  const getNextPrayerInfo = (timings) => {
    if (!timings) return null;
    const now = new Date();
    const candidates = PRAYER_LIST.map((p) => {
      const clean = cleanTimeStr(timings[p.apiKey]);
      const [h, m] = clean.split(':').map((x) => parseInt(x, 10));
      if (Number.isNaN(h) || Number.isNaN(m)) return null;
      const dt = new Date(now);
      dt.setHours(h, m, 0, 0);
      return { ...p, dt };
    }).filter(Boolean);

    let next = candidates.find((c) => c.dt > now);
    if (!next && candidates.length) {
      // Next is tomorrow's Fajr
      const tomorrowFajr = new Date(candidates[0].dt.getTime() + 86400000);
      next = { ...candidates[0], dt: tomorrowFajr };
    }
    if (!next) return null;

    const diffSec = Math.max(0, Math.floor((next.dt - now) / 1000));
    const hrs = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    return {
      key: next.key,
      name: next.name,
      countdown: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    };
  };

  const updatePrayerCountdownUI = () => {
    const el = $('#nextPrayerCountdown');
    if (!el) return;
    const info = getNextPrayerInfo(cachedAhsaTimings);
    if (!info) {
      el.textContent = '⏳ مواقيت الأحساء غير متوفرة حالياً';
      return;
    }
    el.textContent = `⏳ الصلاة القادمة: ${info.name} خلال ${info.countdown}`;
  };

  const renderPrayerTimes = () => {
    const grid = $('#prayerTimesGrid');
    if (!grid) return;
    if (!state.spiritual) state.spiritual = defaultState().spiritual;
    if (!state.spiritual.prayersDoneByDay || typeof state.spiritual.prayersDoneByDay !== 'object') {
      state.spiritual.prayersDoneByDay = {};
    }
    const today = todayISO();
    const doneMap = state.spiritual.prayersDoneByDay[today] || {};
    const doneCount = PRAYER_LIST.filter((p) => Boolean(doneMap[p.key])).length;

    if ($('#prayersDoneBadge')) {
      $('#prayersDoneBadge').textContent = `${doneCount} / 5 فرائض`;
    }

    const nextInfo = getNextPrayerInfo(cachedAhsaTimings);

    grid.innerHTML = PRAYER_LIST.map((p) => {
      const rawTime = cachedAhsaTimings ? cleanTimeStr(cachedAhsaTimings[p.apiKey]) : '';
      const timeDisplay = rawTime ? formatArabic12h(rawTime) : '--:--';
      const isDone = Boolean(doneMap[p.key]);
      const isNext = nextInfo && nextInfo.key === p.key;

      return `
      <div class="prayer-tile glass-card-inner ${isDone ? 'done' : ''} ${isNext ? 'is-next' : ''}">
        <div class="flex-between mb-4">
          <span class="prayer-name">${p.icon} ${p.name}</span>
          ${isNext ? '<span class="badge badge-gold">القادمة</span>' : ''}
        </div>
        <div class="prayer-time-val">${timeDisplay}</div>
        <button type="button" class="btn btn-sm ${isDone ? 'btn-mint' : 'btn-gold'}" style="width:100%;" data-toggle-prayer="${p.key}">
          ${isDone ? '✓ تمّت الصلاة' : 'تسجيل الصلاة 🤲'}
        </button>
      </div>`;
    }).join('');

    updatePrayerCountdownUI();
    if (prayerCountdownTimer) clearInterval(prayerCountdownTimer);
    if (cachedAhsaTimings) {
      prayerCountdownTimer = setInterval(updatePrayerCountdownUI, 1000);
    }
  };

  const fetchAhsaPrayerTimes = async (force = false) => {
    const today = todayISO();
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem(PRAYER_CACHE_KEY) || 'null');
    } catch {
      stored = null;
    }

    if (!force && stored && stored.date === today && stored.timings) {
      cachedAhsaTimings = stored.timings;
      renderPrayerTimes();
      return;
    }

    try {
      const res = await fetch(ALADHAN_AHSA_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const timings = json && json.data && json.data.timings;
      if (timings) {
        cachedAhsaTimings = {
          Fajr: cleanTimeStr(timings.Fajr),
          Dhuhr: cleanTimeStr(timings.Dhuhr),
          Asr: cleanTimeStr(timings.Asr),
          Maghrib: cleanTimeStr(timings.Maghrib),
          Isha: cleanTimeStr(timings.Isha)
        };
        try {
          localStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify({ date: today, timings: cachedAhsaTimings }));
        } catch {}
        renderPrayerTimes();
        if (force) showToast('🕌 تم تحديث مواقيت الصلاة لمدينة الأحساء بنجاح ✨');
        return;
      }
    } catch (err) {
      console.warn('Aladhan prayer times fetch error:', err);
    }

    // Fallback to last cached timings if offline
    if (stored && stored.timings) {
      cachedAhsaTimings = stored.timings;
      renderPrayerTimes();
      if (force) showToast('ℹ️ تم عرض آخر مواقيت محفوظة لمدينة الأحساء (وضع عدم الاتصال).');
    } else {
      renderPrayerTimes();
      if (force) showToast('⚠️ تعذّر جلب مواقيت الصلاة حالياً — تحققي من الاتصال بالإنترنت.');
    }
  };

  // =========================================================================
  // PWA Registration & Install Prompt
  // =========================================================================
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    $('#installPwaBtn').classList.remove('hidden');
  });

  $('#installPwaBtn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    $('#installPwaBtn').classList.add('hidden');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Greeting Date
  const dateFmt = new Intl.DateTimeFormat('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  $('#todayGreeting').textContent = `${dateFmt} — مساحتك اللطيفة للتوازن والإنجاز بهدوء ✨`;

  bindEvents();
  renderAll();
  fetchHealthFromSupabase(false);
  fetchAhsaPrayerTimes(false);
})();
