# الكود المصدري الكامل لمشروع AuraFlow

يحتوي هذا الملف المرجعي على جميع الأكواد المصدرية الحالية لمشروع **AuraFlow** بشكل كامل ومنظم ومفهرس لتسهيل التتبع والمراجعة والتعديلات المستقبلية.

- **عدد ملفات الكود المضمّنة:** 7 ملفات
- **إجمالي عدد الأسطر:** 12010 سطر
- **الحجم الإجمالي للأكواد:** 537.1 كيلوبايت
- **ملاحظة:** الملفات الرسومية الثنائية (`icon-192.png`، `icon-512.png`) وملفات إعدادات Git (`.gitattributes`) غير مضمّنة كنص برمجي.

## فهرس المحتويات

| # | اسم الملف | الوصف | عدد الأسطر | الحجم |
|---:|---|---|---:|---:|
| 1 | [`index.html`](#1-indexhtml) | الهيكل الرئيسي وواجهات التطبيق | 2463 | 136.79 KB |
| 2 | [`styles.css`](#2-stylescss) | ملف التنسيقات والتصميم العام | 2999 | 70.28 KB |
| 3 | [`app.js`](#3-appjs) | منطق التطبيق الرئيسي والوظائف البرمجية | 5468 | 241.67 KB |
| 4 | [`spiritual-data.js`](#4-spiritual-datajs) | بيانات المحتوى الروحاني والأذكار | 698 | 75.49 KB |
| 5 | [`sync.js`](#5-syncjs) | منطق المزامنة والنسخ الاحتياطي | 306 | 10.92 KB |
| 6 | [`sw.js`](#6-swjs) | ملف Service Worker لدعم العمل دون اتصال (PWA) | 49 | 1.18 KB |
| 7 | [`manifest.json`](#7-manifestjson) | إعدادات تطبيق الويب التقدمي (PWA Manifest) | 27 | 0.76 KB |

---

## 1. index.html

- **المسار:** `index.html`
- **الوصف:** الهيكل الرئيسي وواجهات التطبيق
- **عدد الأسطر:** 2463 سطر | **الحجم:** 136.79 KB

```html
<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="pastel">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#0F1E2E" />
  <meta name="description" content="AuraFlow — لوحة التحكم الشخصية التفاعلية بنظام الزجاج السائل لإدارة اليوم، الأهداف، القطة، المالية، المطبخ، الصحة، واللياقة." />
  <title>AuraFlow | لوحتي الشخصية</title>

  <!-- PWA Manifest & Icons -->
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png" />
  <link rel="apple-touch-icon" href="./icon-192.png" />

  <!-- Arabic & Victorian Serif Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />

  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <!-- Background Visual Layers -->
  <div class="ambient-orbs" aria-hidden="true">
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
    <div class="orb orb-3"></div>
  </div>
  <div class="victorian-filigree" aria-hidden="true"></div>

  <!-- Hidden Reusable Cute Companion SVG Symbols -->
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <!-- 6-Month Creamy Fluffy Kitten with Soft Grey Markings & Clear Blue Eyes -->
      <symbol id="svg-kitten" viewBox="0 0 80 80">
        <!-- Fluffy creamy head & cheeks -->
        <path d="M18 32 L14 12 L31 21 C36 19 44 19 49 21 L66 12 L62 32 C68 39 69 51 62 60 C55 68 25 68 18 60 C11 51 12 39 18 32 Z" fill="#FAF4E8" stroke="#C8B9A6" stroke-width="2" stroke-linejoin="round"/>
        <!-- Soft grey ear tips & forehead markings -->
        <path d="M16 15 L26 21 L19 29 Z" fill="#B6BDC6" opacity="0.72"/>
        <path d="M64 15 L54 21 L61 29 Z" fill="#B6BDC6" opacity="0.72"/>
        <path d="M35 20 Q40 28 45 20" fill="none" stroke="#A8B0BC" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M26 24 Q31 29 34 23" fill="none" stroke="#B6BDC6" stroke-width="2" stroke-linecap="round"/>
        <path d="M54 24 Q49 29 46 23" fill="none" stroke="#B6BDC6" stroke-width="2" stroke-linecap="round"/>
        <!-- Soft grey face blush/mask shading -->
        <ellipse cx="26" cy="44" rx="8" ry="5" fill="#C9CFD8" opacity="0.35"/>
        <ellipse cx="54" cy="44" rx="8" ry="5" fill="#C9CFD8" opacity="0.35"/>
        <!-- Clear luminous sky-blue eyes -->
        <circle cx="29" cy="40" r="6.2" fill="#6BB6E8"/>
        <circle cx="51" cy="40" r="6.2" fill="#6BB6E8"/>
        <circle cx="29" cy="40" r="3.4" fill="#1C3D5A"/>
        <circle cx="51" cy="40" r="3.4" fill="#1C3D5A"/>
        <circle cx="27" cy="37.8" r="1.8" fill="#FFFFFF"/>
        <circle cx="49" cy="37.8" r="1.8" fill="#FFFFFF"/>
        <circle cx="31" cy="42.2" r="0.9" fill="#E3F5FF"/>
        <circle cx="53" cy="42.2" r="0.9" fill="#E3F5FF"/>
        <!-- Cute pink nose & smile -->
        <polygon points="37.5,47 42.5,47 40,50.2" fill="#EBA4A8"/>
        <path d="M35 52 Q37.5 55 40 52 Q42.5 55 45 52" fill="none" stroke="#8C7B75" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Whiskers -->
        <path d="M12 45 L21 46 M11 50 L20 50 M68 45 L59 46 M69 50 L60 50" stroke="#B6A89A" stroke-width="1.3" stroke-linecap="round"/>
      </symbol>

      <!-- Cute Relaxed Panda Companion -->
      <symbol id="svg-panda" viewBox="0 0 80 80">
        <!-- Ears -->
        <circle cx="20" cy="22" r="10" fill="#2E2C36"/>
        <circle cx="60" cy="22" r="10" fill="#2E2C36"/>
        <!-- Round head -->
        <ellipse cx="40" cy="44" rx="26" ry="23" fill="#FFFDF9" stroke="#D5CFC4" stroke-width="2"/>
        <!-- Eye patches -->
        <ellipse cx="29" cy="42" rx="8.2" ry="6.5" transform="rotate(-18 29 42)" fill="#2E2C36"/>
        <ellipse cx="51" cy="42" rx="8.2" ry="6.5" transform="rotate(18 51 42)" fill="#2E2C36"/>
        <!-- Relaxed happy eyes -->
        <path d="M25.5 41.5 Q29 38.5 32.5 41.5" fill="none" stroke="#FFFDF9" stroke-width="2" stroke-linecap="round"/>
        <path d="M47.5 41.5 Q51 38.5 54.5 41.5" fill="none" stroke="#FFFDF9" stroke-width="2" stroke-linecap="round"/>
        <!-- Soft peach cheeks -->
        <ellipse cx="21" cy="50" rx="4.5" ry="2.6" fill="#F2ACA0" opacity="0.65"/>
        <ellipse cx="59" cy="50" rx="4.5" ry="2.6" fill="#F2ACA0" opacity="0.65"/>
        <!-- Nose & gentle smile -->
        <ellipse cx="40" cy="48" rx="4" ry="2.6" fill="#2E2C36"/>
        <path d="M35.5 53 Q40 56.5 44.5 53" fill="none" stroke="#2E2C36" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Tiny bamboo leaf -->
        <path d="M56 17 Q66 10 68 20 Q60 22 56 17 Z" fill="#6BB89C"/>
      </symbol>
    </defs>
  </svg>

  <div class="toast-stack" id="toastStack" aria-live="polite"></div>

  <div class="app-shell">
    <!-- ==================== 1. SMART HEADER ==================== -->
    <header class="glass-card featured smart-header">
      <div class="header-top-row">
        <div class="brand-wrap">
          <img src="./icon-192.png" alt="AuraFlow" class="brand-icon" />
          <div>
            <h1 class="brand-title">AuraFlow</h1>
            <p class="brand-subtitle" id="todayGreeting">مساحتك اللطيفة للتوازن والإنجاز بهدوء ✨</p>
          </div>
        </div>

        <div class="header-actions">
          <!-- Focus Mode Toggle -->
          <button type="button" class="btn btn-sm btn-sky" id="focusModeBtn" title="إخفاء المهام المكتملة والأقسام الثانوية لتقليل التشتت">
            🎯 وضع التركيز
          </button>

          <!-- Dual Theme Switcher -->
          <button type="button" class="btn btn-gold" id="themeToggleBtn" title="تبديل المظهر">
            <span id="themeToggleIcon">☀️</span>
            <span id="themeToggleLabel">نهاري باستيل</span>
          </button>

          <!-- Random 10-Min Step Picker -->
          <button type="button" class="btn btn-plum" id="randomStepBtn">
            🎲 محتارة؟ اختر لي خطوة
          </button>

          <!-- Prominent JSON Export / Import + Cloud Sync & Settings -->
          <div class="backup-group" title="نقل البيانات بين الجوال والكمبيوتر بضغطة واحدة">
            <button type="button" class="btn btn-sm btn-gold" id="exportJsonBtn" title="تصدير نسخة احتياطية JSON">⬇️ تصدير JSON</button>
            <label class="btn btn-sm btn-mint" style="cursor:pointer" title="استيراد نسخة احتياطية JSON">
              ⬆️ استيراد JSON
              <input type="file" id="importJsonInput" accept="application/json" style="display:none" />
            </label>
            <button type="button" class="btn btn-sm" id="openSyncModalBtn" title="الإعدادات والمزامنة السحابية وتصفير البيانات">
              <span class="sync-dot" id="syncStatusDot"></span>
              <span>⚙️ الإعدادات والمزامنة</span>
            </button>
          </div>
          <button type="button" class="btn btn-sm btn-mint hidden" id="installPwaBtn">📲 تثبيت التطبيق</button>
        </div>
      </div>

      <!-- Triple Date System: Gregorian + Umm al-Qura + Ja'fari -->
      <div class="triple-date-strip" id="tripleDateStrip" aria-label="نظام التواريخ الثلاثي">
        <div class="date-pill date-pill-greg">
          <div class="date-pill-head">
            <span class="date-pill-icon">📅</span>
            <span class="date-pill-label">الميلادي (للحسابات وInBody)</span>
          </div>
          <strong class="date-pill-val" id="headerGregDate">--</strong>
        </div>

        <div class="date-pill date-pill-umalqura">
          <div class="date-pill-head">
            <span class="date-pill-icon">🇸🇦</span>
            <span class="date-pill-label">هجري أم القرى (المواعيد، المستشفى، وSTEP)</span>
          </div>
          <strong class="date-pill-val" id="headerUmmAlQuraDate">--</strong>
        </div>

        <div class="date-pill date-pill-jafari">
          <div class="date-pill-head">
            <span class="date-pill-icon">🌙</span>
            <span class="date-pill-label">هجري شرعي جعفري (المناسبات والأيام البيض)</span>
          </div>
          <div class="date-pill-jafari-row">
            <strong class="date-pill-val" id="headerJafariDate">--</strong>
            <div class="jafari-adjust-group" role="group" aria-label="تعديل بداية الشهر الهجري الشرعي">
              <button type="button" class="btn-mini-adj" id="jafariMinusBtn" title="تأخير يوم واحد (-1 يوم)">−1 يوم</button>
              <span class="jafari-offset-badge" id="jafariOffsetBadge" title="مقدار التعديل اليدوي">0</span>
              <button type="button" class="btn-mini-adj" id="jafariPlusBtn" title="تقديم يوم واحد (+1 يوم)">+1 يوم</button>
            </div>
          </div>
        </div>
      </div>

      <div class="header-controls-row">
        <!-- Weekly Mode Toggle -->
        <div class="control-group">
          <div class="segmented-control" role="group" aria-label="الوضع الأسبوعي">
            <button type="button" class="seg-btn active" id="modeAchievementBtn" data-weekmode="achievement">
              ✨ وضع الإنجاز (الأحد - الخميس)
            </button>
            <button type="button" class="seg-btn" id="modeHusbandBtn" data-weekmode="husband">
              🤍 وضع تواجد زوجي / الويكند
            </button>
          </div>
        </div>

        <!-- Daily Energy + Mandatory Rest Day -->
        <div class="control-group">
          <span class="text-muted">طاقتي اليوم:</span>
          <button type="button" class="btn btn-sm energy-btn" data-energy="low">🔋 منخفضة</button>
          <button type="button" class="btn btn-sm energy-btn active-state" data-energy="medium">⚡ متوسطة</button>
          <button type="button" class="btn btn-sm energy-btn" data-energy="high">🔥 عالية</button>
          <button type="button" class="btn btn-sm btn-mint" id="restDayBtn">🐼🌿 يوم راحة إجبارية</button>
        </div>
      </div>
    </header>

    <!-- Active Mode Soft Banners (Zero Guilt / No Red Alerts) -->
    <div class="mode-banner" id="husbandModeBanner">
      <div class="mode-banner-text">
        <span>🤍</span>
        <span>وضع تواجد زوجي / عطلة نهاية الأسبوع مفعّل — أخفينا مهام العمل والدراسة والتنظيف الثقيل لتستمتعي بوقتك بهدوء وحب.</span>
      </div>
      <span class="badge badge-peach">تذكير لطيف: الليتر بوكس اليوم مسؤولية زوجك 🐱</span>
    </div>

    <div class="mode-banner" id="restDayBanner">
      <div class="mode-banner-text">
        <svg width="28" height="28"><use href="#svg-panda"></use></svg>
        <span>يوم راحة إجبارية مفعّل 🐼🌿 — تم تأجيل مهام العمل والتنظيف بكل لطف وبدون أي تأنيب أو تصفير لسلسلتك!</span>
      </div>
      <button type="button" class="btn btn-sm" id="endRestDayBtn">إنهاء وضع الراحة</button>
    </div>

    <div class="mode-banner" id="focusModeBanner">
      <div class="mode-banner-text">
        <span>🎯</span>
        <span>وضع التركيز مفعّل — تم إخفاء المهام المكتملة والأقسام الثانوية ليبقى أمامكِ ما تبقّى لليوم فقط بهدوء.</span>
      </div>
      <button type="button" class="btn btn-sm btn-sky" id="exitFocusModeBtn">إغلاق وضع التركيز</button>
    </div>

    <!-- ==================== NAVIGATION TABS ==================== -->
    <nav class="nav-tabs" id="mainNav" aria-label="أقسام التطبيق">
      <button type="button" class="nav-tab active" data-tab="overview">✨ لوحتي</button>
      <button type="button" class="nav-tab" data-tab="planner">🗓️ المخطط اليومي</button>
      <button type="button" class="nav-tab work-only" data-tab="career">🎓 المسار وSTEP</button>
      <button type="button" class="nav-tab" data-tab="home">🐱 البيت والطبيعة</button>
      <button type="button" class="nav-tab" data-tab="finance">💰 المستشار المالي</button>
      <button type="button" class="nav-tab" data-tab="kitchen">🍽️ المطبخ والماء</button>
      <button type="button" class="nav-tab" data-tab="coffee">☕ الشاي والقهوة</button>
      <button type="button" class="nav-tab" data-tab="health">🌸 الصحة والمكملات</button>
      <button type="button" class="nav-tab" data-tab="fitness">🧘‍♀️ اللياقة والمواعيد</button>
      <button type="button" class="nav-tab" data-tab="wardrobe">🛍️💄 الملابس والمكياج</button>
      <button type="button" class="nav-tab" data-tab="vault">✨📍 الإلهام والأماكن</button>
    </nav>

    <!-- ==================== TAB 0: BENTO OVERVIEW ==================== -->
    <section class="section-view active" id="tab-overview">
      <div class="bento-grid">
        <!-- Spiritual Daily Card: النفحات اليومية والأدعية والمناسبات الدينية (مرتبطة بالتقويم الجعفري) -->
        <article class="glass-card featured span-12 spiritual-card" id="spiritualDailyCard" data-occasion="normal">
          <div class="card-head spiritual-card-head">
            <div class="card-title-wrap">
              <div class="spiritual-emblem" id="spiritualEmblem">🕌</div>
              <div>
                <h2 class="card-title">نفحات اليوم، الأدعية، والمناسبات الدينية 🕌📿</h2>
                <p class="card-sub" id="spiritualDateSub">مرتبطة بالتقويم الهجري الجعفري ومفاتيح الجنان</p>
              </div>
            </div>
            <div class="flex-gap">
              <span class="badge spiritual-occasion-pill hidden" id="spiritualOccasionBadge"></span>
            </div>
          </div>

          <!-- Dynamic Religious Occasion Banner (Joy / Mourning / Special) -->
          <div class="spiritual-occasion-banner hidden" id="spiritualOccasionBanner">
            <div class="occasion-banner-icon" id="occasionBannerIcon">✨</div>
            <div class="occasion-banner-body">
              <strong id="occasionBannerTitle"></strong>
              <p id="occasionBannerMsg"></p>
            </div>
          </div>

          <!-- 4 Bento Sub-tiles: Dua, Tasbih Counter, Ziyarah, Extra Deeds -->
          <div class="spiritual-bento-grid">
            <!-- 1. Daily Dua -->
            <div class="glass-card-inner spiritual-tile">
              <div class="spiritual-tile-head">
                <span class="spiritual-tile-tag">📖 دعاء اليوم</span>
                <span class="text-muted" id="dailyDuaSource">مفاتيح الجنان</span>
              </div>
              <h3 class="spiritual-tile-title" id="dailyDuaTitle">دعاء اليوم</h3>
              <p class="spiritual-excerpt" id="dailyDuaExcerpt">...</p>
              <button type="button" class="btn btn-sm btn-gold spiritual-read-btn" id="openDailyDuaBtn">
                📖 قراءة الدعاء كاملاً بهدوء
              </button>
            </div>

            <!-- 2. Daily Dhikr & Interactive Tasbih Counter -->
            <div class="glass-card-inner spiritual-tile spiritual-tasbih-tile">
              <div class="spiritual-tile-head">
                <span class="spiritual-tile-tag">📿 التسبيحة والذكر اليومي</span>
                <span class="badge badge-mint" id="tasbihCountBadge">0 / 100</span>
              </div>
              <div class="tasbih-dhikr-text" id="dailyDhikrText">...</div>
              <p class="text-muted" style="font-size:0.78rem;" id="dailyDhikrVirtue"></p>
              <div class="progress-track mt-8 mb-8">
                <div class="progress-fill" id="tasbihProgressBar" style="width:0%"></div>
              </div>
              <div class="tasbih-actions">
                <button type="button" class="btn btn-primary tasbih-tap-btn" id="tasbihTapBtn">
                  <span>📿 تسبيح</span>
                  <strong id="tasbihTapCount">0</strong>
                </button>
                <button type="button" class="btn btn-sm" id="tasbihPlus10Btn" title="إضافة 10">+10</button>
                <button type="button" class="btn btn-sm" id="tasbihResetBtn" title="تصفير العداد">↺</button>
              </div>
            </div>

            <!-- 3. Daily Ziyarah -->
            <div class="glass-card-inner spiritual-tile">
              <div class="spiritual-tile-head">
                <span class="spiritual-tile-tag">🕌 زيارة اليوم</span>
                <span class="text-muted" id="dailyZiyarahDay"></span>
              </div>
              <h3 class="spiritual-tile-title" id="dailyZiyarahTitle">زيارة اليوم</h3>
              <p class="spiritual-excerpt" id="dailyZiyarahExcerpt">...</p>
              <button type="button" class="btn btn-sm btn-mint spiritual-read-btn" id="openDailyZiyarahBtn">
                🕌 قراءة الزيارة كاملة
              </button>
            </div>

            <!-- 4. Extra Deeds & Timed Supplications -->
            <div class="glass-card-inner spiritual-tile">
              <div class="spiritual-tile-head">
                <span class="spiritual-tile-tag">🌿 أعمال ومستحبات إضافية</span>
              </div>
              <div class="extra-deeds-list" id="extraDeedsList"></div>
            </div>
          </div>
        </article>

        <!-- Weekly Progress & Weekend Reward Card -->
        <article class="glass-card featured span-5">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="companion-avatar">
                <svg width="38" height="38"><use href="#svg-panda"></use></svg>
              </div>
              <div>
                <h2 class="card-title">تقدّم الأسبوع ومكافأة الويكند</h2>
                <p class="card-sub">الوصول إلى 70% يفتح قسيمة المكافأة 🎁</p>
              </div>
            </div>
            <span class="badge" id="streakBadge">🔥 سلسلة 1 يوم</span>
          </div>

          <div class="flex-between">
            <div class="ring-wrap">
              <svg class="ring-svg" width="96" height="96" viewBox="0 0 96 96">
                <circle class="ring-bg" cx="48" cy="48" r="39"></circle>
                <circle class="ring-fg" id="overviewWeekRing" cx="48" cy="48" r="39" stroke-dasharray="245" stroke-dashoffset="245"></circle>
              </svg>
              <div class="ring-label" id="overviewWeekPct">0%</div>
            </div>

            <div style="flex:1; min-width: 170px;">
              <div class="flex-between mb-8">
                <span class="text-muted">إنجاز اليوم</span>
                <strong id="overviewTodayCount">0 / 4 أهداف</strong>
              </div>
              <div class="progress-track mb-12">
                <div class="progress-fill" id="overviewWeekBar" style="width:0%"></div>
              </div>
              <div id="weekendVoucherBox" class="glass-card-inner text-muted" style="font-size:0.82rem;">
                🎁 تابعي بخطوات صغيرة للوصول إلى 70% وفتح قسيمة مكافأة نهاية الأسبوع!
              </div>
            </div>
          </div>

          <div class="flex-between mt-12">
            <button type="button" class="btn btn-sm btn-gold" id="freshStartOverviewBtn">✨ بداية جديدة من هذه اللحظة</button>
            <button type="button" class="btn btn-sm" data-goto="planner">فتح المخطط ←</button>
          </div>
        </article>

        <!-- Quick Glass Water Tracker Widget -->
        <article class="glass-card span-3">
          <div class="card-head">
            <div>
              <h2 class="card-title">💧 أمواج الماء</h2>
              <p class="card-sub" id="overviewWaterGoalSub">الهدف: 2.5 لتر</p>
            </div>
            <strong class="text-gold" id="overviewWaterText">0 مل</strong>
          </div>
          <div class="water-vessel" style="height:125px;">
            <div class="water-level" id="overviewWaterLevel"></div>
            <div class="water-overlay-info">
              <strong style="font-size:1.25rem;" id="overviewWaterPct">0%</strong>
              <span class="text-muted" style="font-size:0.76rem;">انتعاش البحر الزجاجي 🌊</span>
            </div>
          </div>
          <div class="flex-between mt-12">
            <button type="button" class="btn btn-sm btn-sky" id="quickAddWaterBtn">+ 250 مل 🥛</button>
            <button type="button" class="btn btn-sm" id="quickResetWaterBtn">تصفير</button>
          </div>
        </article>

        <!-- Kitten Quick Status & Reminders -->
        <article class="glass-card span-4">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="companion-avatar">
                <svg width="38" height="38"><use href="#svg-kitten"></use></svg>
              </div>
              <div>
                <h2 class="card-title">قطتي الصغيرة (6 شهور) 🐱</h2>
                <p class="card-sub">العناية اليومية والمنزل</p>
              </div>
            </div>
            <button type="button" class="btn btn-sm" data-goto="home">التفاصيل ←</button>
          </div>
          <div id="overviewCatSummary" class="check-list"></div>
        </article>

        <!-- Dual Wallet Quick Snapshot -->
        <article class="glass-card span-4 focus-secondary">
          <div class="card-head">
            <div>
              <h2 class="card-title">💰 المحفظة المزدوجة (SAR)</h2>
              <p class="card-sub">ملخص مالي سريع بدون قلق</p>
            </div>
            <button type="button" class="btn btn-sm" data-goto="finance">المالية ←</button>
          </div>
          <div class="form-row">
            <div class="glass-card-inner">
              <div class="text-muted">برطمان الادخار</div>
              <strong class="text-gold" id="overviewSavingsVal">0 ر.س</strong>
            </div>
            <div class="glass-card-inner">
              <div class="text-muted">صندوق الدلع</div>
              <strong id="overviewTreatVal">0 ر.س</strong>
            </div>
            <div class="glass-card-inner">
              <div class="text-muted">مصروف البيت</div>
              <strong id="overviewHomeWalletVal">0 ر.س</strong>
            </div>
            <div class="glass-card-inner">
              <div class="text-muted">أيام عدم الصرف</div>
              <strong id="overviewNoSpendVal">0 يوم</strong>
            </div>
          </div>
        </article>

        <!-- Date Night & Me-Time + Win Jar Snapshot -->
        <article class="glass-card span-4 focus-secondary">
          <div class="card-head">
            <div>
              <h2 class="card-title">🃏 بطاقة اليوم وخزنة الامتنان</h2>
              <p class="card-sub">رفع المعنويات والترفيه اللطيف</p>
            </div>
          </div>
          <div class="glass-card-inner mb-8" id="overviewCardDrawBox">
            اسحبي بطاقة لطيفة لوقتكِ وحدكِ أو مع زوجكِ ✨
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-sm btn-peach" id="quickDrawSoloBtn">🃏 وقتي وحدي</button>
            <button type="button" class="btn btn-sm btn-plum" id="quickDrawCoupleBtn">🤍 مع زوجي</button>
            <button type="button" class="btn btn-sm btn-gold" id="quickRandomWinBtn">✨ اسحبي انتصاراً</button>
          </div>
        </article>

        <!-- Upcoming Appointments & STEP Snapshot -->
        <article class="glass-card span-4">
          <div class="card-head">
            <div>
              <h2 class="card-title">📅 المواعيد القادمة وSTEP</h2>
              <p class="card-sub">عدّ تنازلي واضح</p>
            </div>
            <button type="button" class="btn btn-sm" data-goto="fitness">الكل ←</button>
          </div>
          <div id="overviewUpcomingList" class="check-list"></div>
        </article>

        <!-- 9. SMART GOOGLE AI MODE INTEGRATION BAR -->
        <article class="glass-card featured span-12 ai-bar focus-secondary">
          <div class="card-title-wrap">
            <span style="font-size:1.55rem;">✨🤖</span>
            <div>
              <h2 class="card-title">الربط الذكي مع Google AI Mode</h2>
              <p class="card-sub">ينسخ بياناتك الحالية تلقائياً ويفتح Google AI Mode بضغطة واحدة</p>
            </div>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-peach" id="aiSuggestDishesBtn">🍽️ اقتراح أطباق عالمية بالصور من جدولي</button>
            <button type="button" class="btn btn-mint" id="aiMergeGroceriesBtn">🛒 دمج قائمة مشترياتي ومشتريات زوجي</button>
            <button type="button" class="btn btn-gold" id="aiWeeklyReportBtn">📊 نسخ تقرير الأسبوع الشامل لتحليله</button>
          </div>
        </article>

        <!-- Recent Quick Ideas Preview -->
        <article class="glass-card span-7 focus-secondary">
          <div class="card-head">
            <div>
              <h2 class="card-title">💡 أفكاري السريعة المحفوظة</h2>
              <p class="card-sub">مصنّفة (متجر / بيت / صحة / دراسة / مانهوا)</p>
            </div>
            <button type="button" class="btn btn-sm btn-gold" id="openIdeaModalFromCard">+ فكرة جديدة</button>
          </div>
          <div id="ideasListPreview" class="flex-gap"></div>
        </article>

        <!-- Wardrobe & Makeup Shopping/Renewal Quick Snapshot -->
        <article class="glass-card span-5 focus-secondary">
          <div class="card-head">
            <div>
              <h2 class="card-title">🛍️💄 مواعيد الملابس والمكياج</h2>
              <p class="card-sub">متابعة مواعيد الشراء والتجديد بدون تشتت</p>
            </div>
            <button type="button" class="btn btn-sm" data-goto="wardrobe">التفاصيل ←</button>
          </div>
          <div class="glass-card-inner mb-8" id="overviewShopRenewBox">
            لا توجد مواعيد شراء أو تجديد قريبة بعد — أضيفي أول عنصر من قسم الملابس والمكياج 🛍️
          </div>
          <div class="flex-between">
            <button type="button" class="btn btn-sm btn-gold" data-goto="wardrobe">+ إضافة موعد شراء / تجديد</button>
            <span class="badge badge-plum" id="overviewWardrobeSummary">0 موعد شراء • 0 للجرد</span>
          </div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 1: DAILY & WEEKLY PLANNER ==================== -->
    <section class="section-view" id="tab-planner">
      <div class="bento-grid">
        <!-- 4 Core Goal Cards (2-Tier Anti-Laziness) -->
        <article class="glass-card featured span-8">
          <div class="card-head">
            <div>
              <h2 class="card-title">🎯 الأهداف الأربعة الرئيسية (نظام المستويين)</h2>
              <p class="card-sub">الوضع العادي (مؤقت 15-20 دقيقة) أو نسخة الكسل (دقيقتان فقط للاستمرار)</p>
            </div>
            <button type="button" class="btn btn-sm btn-gold" id="freshStartBtn">✨ بداية جديدة من هذه اللحظة</button>
          </div>

          <div class="goal-grid" id="coreGoalsGrid"></div>

          <!-- Weekly Reward Bar -->
          <div class="glass-card-inner mt-16">
            <div class="flex-between mb-8">
              <strong>🎁 شريط مكافأة نهاية الأسبوع (الهدف: 70%)</strong>
              <span class="text-gold" id="plannerWeekPct">0%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" id="plannerWeekBar" style="width:0%"></div>
            </div>
            <p class="text-muted mt-8" id="plannerVoucherStatus">أكملي المهام (حتى بنسخة الكسل!) لجمع نقاط الأسبوع.</p>
          </div>
        </article>

        <!-- Date Night & Me-Time Deck -->
        <article class="glass-card span-4 focus-secondary">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="companion-avatar">
                <svg width="38" height="38"><use href="#svg-panda"></use></svg>
              </div>
              <div>
                <h2 class="card-title">🃏 بطاقات المواعيد والترفيه</h2>
                <p class="card-sub">Date Night & Me-Time Deck</p>
              </div>
            </div>
          </div>

          <div class="segmented-control mb-12" style="width:100%;">
            <button type="button" class="seg-btn active" style="flex:1;justify-content:center;" data-deck="solo">🌸 لي وحدي</button>
            <button type="button" class="seg-btn" style="flex:1;justify-content:center;" data-deck="couple">🤍 مع زوجي</button>
          </div>

          <div class="glass-card-inner" id="deckCardResult" style="min-height:92px; display:flex; align-items:center; justify-content:center; text-align:center; font-weight:600;">
            اضغطي "اسحب بطاقة" لاقتراح نشاط لطيف الآن ✨
          </div>

          <button type="button" class="btn btn-primary mt-12" style="width:100%;" id="drawDeckCardBtn">🃏 اسحب بطاقة</button>
        </article>

        <!-- Art & DIY Crafts Studio (Passion Revival) -->
        <article class="glass-card featured span-12 art-studio-card" id="artStudioCard">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="studio-emblem">🎨</div>
              <div>
                <h2 class="card-title">استوديو الرسم والأعمال اليدوية 🎨🧶</h2>
                <p class="card-sub">عودة الشغف بعد انقطاع بهدوء وبدون أي ضغط — خطوة صغيرة كل يوم تعيد لكِ المتعة والمهارة ✨</p>
              </div>
            </div>
            <div class="flex-gap">
              <span class="badge badge-plum" id="artWarmupCountBadge">✏️ إحماءات مكتملة: 0</span>
              <span class="badge badge-mint" id="artProjectsCountBadge">🖼️ مشاريعي: 0</span>
            </div>
          </div>

          <div class="bento-grid art-studio-grid">
            <!-- 5-Min Warmup Mode (Creative Lazy Version) -->
            <div class="glass-card-inner span-5 art-warmup-panel">
              <div class="flex-between mb-8">
                <strong>✏️ وضع "إحماء الـ 5 دقائق" (نسخة الكسل الإبداعية)</strong>
                <span class="badge badge-gold" id="artWarmupCategoryBadge">رسم ✏️</span>
              </div>
              <p class="text-muted mb-12" style="font-size:0.84rem;">
                لكسر رهبة الصفحة البيضاء بدون أي توقعات مثالية — فقط 5 دقائق ممتعة!
              </p>

              <div class="art-challenge-box mb-12" id="artChallengeBox">
                <div class="art-challenge-text" id="artChallengeText">تظليل دائرة بسيطة بقلم رصاص لاستعادة الإحساس بالظل والنور ✏️</div>
                <div class="art-challenge-tip text-muted" id="artChallengeTip">نصيحة لطيفة: لا تستخدمي المسّاحة، الهدف فقط تحريك اليد بمتعة.</div>
              </div>

              <div class="art-timer-bar mb-12">
                <div class="flex-gap">
                  <button type="button" class="btn btn-sm btn-gold" id="artStartTimerBtn">⏱️ ابدئي 5 دقائق</button>
                  <button type="button" class="btn btn-sm" id="artResetTimerBtn" title="إعادة المؤقت">↺</button>
                </div>
                <span class="timer-pill" id="artTimerDisplay">05:00</span>
              </div>

              <div class="flex-gap">
                <button type="button" class="btn btn-sm btn-plum" style="flex:1;" id="artNextChallengeBtn">🎲 تحدي سريع آخر</button>
                <button type="button" class="btn btn-sm btn-mint" style="flex:1;" id="artCompleteWarmupBtn">✨ تم الإحماء (+5 نقاط)</button>
              </div>
            </div>

            <!-- My Art Gallery & DIY Projects -->
            <div class="glass-card-inner span-7 art-gallery-panel">
              <div class="flex-between mb-8">
                <strong>🖼️ معرض أعمالي ومشاريعي الفنية</strong>
                <div class="flex-gap" id="artFilterBar">
                  <button type="button" class="btn btn-sm active-state" data-art-filter="all">الكل</button>
                  <button type="button" class="btn btn-sm" data-art-filter="in_progress">قيد التنفيذ 🖌️</button>
                  <button type="button" class="btn btn-sm" data-art-filter="done">مكتمل 🖼️</button>
                  <button type="button" class="btn btn-sm" data-art-filter="idea">أفكار 💡</button>
                </div>
              </div>

              <div class="form-row mb-8">
                <input type="text" id="artProjectTitleInput" placeholder="اسم الرسمة أو العمل اليدوي (مثلاً: رسم بورتريه، كوستر كروشيه)..." />
                <select id="artProjectTypeSelect" style="flex:0.55 1 130px;">
                  <option value="رسم ✏️">رسم ✏️ </option>
                  <option value="أعمال يدوية 🧶">أعمال يدوية 🧶</option>
                  <option value="تلوين 🎨">تلوين 🎨</option>
                  <option value="تطريز وكروشيه 🧵">تطريز وكروشيه 🧵</option>
                </select>
                <select id="artProjectStatusSelect" style="flex:0.5 1 120px;">
                  <option value="in_progress">قيد التنفيذ 🖌️</option>
                  <option value="idea">فكرة 💡</option>
                  <option value="done">مكتمل 🖼️</option>
                </select>
              </div>

              <div class="form-row mb-8">
                <input type="text" id="artProjectMaterialsInput" placeholder="الخامات التي أحتاجها (افصلي بفاصلة، مثلاً: ورق مائي، قلم 2B، خيط قطن)..." />
                <input type="text" id="artProjectSkillInput" placeholder="ملاحظة تطور مهارتي (اختياري)..." />
                <button type="button" class="btn btn-primary" style="flex:0 0 auto;" id="addArtProjectBtn">+ إضافة 🖼️</button>
              </div>

              <div id="artProjectsList" class="art-projects-list"></div>
            </div>
          </div>
        </article>

        <!-- Smart Recurring Tasks Hub (General + All Sections) -->
        <article class="glass-card featured span-12" id="smartTasksPlannerCard">
          <div class="card-head">
            <div>
              <h2 class="card-title">🔄 المهام الذكية والتكرار المرن (Smart Task Recurrence)</h2>
              <p class="card-sub">أضيفي مهام لأي قسم (تنظيف، عناية، دراسة، عامة) مع تكرار مرن أو جدولة تلقائية ذكية بين الأحد والخميس 🤖</p>
            </div>
            <button type="button" class="btn btn-primary" data-open-smart-task="general">+ مهمة جديدة بتكرار مرن 🔄</button>
          </div>

          <!-- Husband Presence Days Selector (used by Smart Auto-Schedule) -->
          <div class="glass-card-inner mb-12 husband-days-bar">
            <div class="husband-days-label">
              <span>🤍 أيام تواجد زوجي (يتجنبها التحديد التلقائي الذكي):</span>
            </div>
            <div class="flex-gap" id="husbandDaysPicker"></div>
          </div>

          <!-- Filter Bar -->
          <div class="flex-gap mb-12" id="smartTasksFilterBar">
            <button type="button" class="btn btn-sm active-state" data-st-filter="today">📅 مستحقة اليوم</button>
            <button type="button" class="btn btn-sm" data-st-filter="all">الكل</button>
            <button type="button" class="btn btn-sm" data-st-filter="cleaning">🏡 تنظيف</button>
            <button type="button" class="btn btn-sm" data-st-filter="care">🌸 عناية</button>
            <button type="button" class="btn btn-sm" data-st-filter="study">📘 دراسة</button>
            <button type="button" class="btn btn-sm" data-st-filter="general">✨ مهام عامة</button>
          </div>

          <div id="plannerSmartTasksList" class="check-list"></div>
        </article>

        <!-- Moved Inspiration Tasks for Today -->
        <article class="glass-card span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">⚡ مهام اليوم المنقولة من خزنة الإلهام</h2>
              <p class="card-sub">أي روتين أو فيديو تضغطين عليه "نقل إلى مهام اليوم" يظهر هنا فوراً للتطبيق</p>
            </div>
            <button type="button" class="btn btn-sm btn-gold" data-goto="vault">فتح خزنة الإلهام ✨ ←</button>
          </div>
          <div id="dailyMovedTasksList" class="check-list"></div>
        </article>

        <!-- Win Jar (Gratitude & Small Wins) -->
        <article class="glass-card span-12 focus-secondary">
          <div class="card-head">
            <div>
              <h2 class="card-title">✨ خزنة الامتنان والانتصارات الصغيرة (Win Jar)</h2>
              <p class="card-sub">سجّلي أي إنجاز بسيط اليوم واسحبي منه كلما احتجتِ دفعة معنوية</p>
            </div>
            <button type="button" class="btn btn-sm btn-plum" id="drawRandomWinBtn">🎲 اسحب انتصاراً عشوائياً</button>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="winInput" placeholder="مثلاً: شربت كوب ماء فور الاستيقاظ، أو ذاكرت 5 دقائق..." />
            <button type="button" class="btn btn-gold" style="flex:0 0 auto;" id="addWinBtn">+ حفظ في الخزنة ✨</button>
          </div>

          <div id="winJarHighlight" class="glass-card-inner mb-12 hidden"></div>
          <div id="winJarList" class="flex-gap"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 2: CAREER, STEP & DOROOB ==================== -->
    <section class="section-view" id="tab-career">
      <div class="bento-grid">
        <!-- STEP Readiness Gauge & Mock Scores -->
        <article class="glass-card featured span-6 rest-deferrable">
          <div class="card-head">
            <div>
              <h2 class="card-title">📘 مقياس الاستعداد لاختبار STEP</h2>
              <p class="card-sub">سجّلي درجات الاختبارات التجريبية وتابعي التطور</p>
            </div>
            <div class="flex-gap">
              <a href="https://etec.gov.sa/" target="_blank" rel="noopener" class="btn btn-sm btn-sky">منصة قياس ↗</a>
              <a href="https://www.youtube.com/results?search_query=STEP+exam+preparation" target="_blank" rel="noopener" class="btn btn-sm">شروحات STEP ↗</a>
            </div>
          </div>

          <div class="flex-between mb-12">
            <div class="ring-wrap">
              <svg class="ring-svg" width="98" height="98" viewBox="0 0 98 98">
                <circle class="ring-bg" cx="49" cy="49" r="40"></circle>
                <circle class="ring-fg" id="stepRing" cx="49" cy="49" r="40" stroke-dasharray="251" stroke-dashoffset="251"></circle>
              </svg>
              <div class="ring-label" id="stepAvgScore">0%</div>
            </div>

            <div style="flex:1; min-width:190px;">
              <div class="form-row">
                <div>
                  <label class="text-muted">الاستماع (Listening)</label>
                  <input type="number" id="stepListening" min="0" max="100" placeholder="0-100" />
                </div>
                <div>
                  <label class="text-muted">القراءة (Reading)</label>
                  <input type="number" id="stepReading" min="0" max="100" placeholder="0-100" />
                </div>
                <div>
                  <label class="text-muted">القواعد (Grammar)</label>
                  <input type="number" id="stepGrammar" min="0" max="100" placeholder="0-100" />
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm mt-8" id="addStepScoreBtn">+ تسجيل اختبار تجريبي</button>
            </div>
          </div>

          <div id="stepHistoryList" class="check-list"></div>
        </article>

        <!-- Doroob & Pro Courses Tracker -->
        <article class="glass-card span-6 rest-deferrable">
          <div class="card-head">
            <div>
              <h2 class="card-title">💻 دورات دروب والمنصات الاحترافية</h2>
              <p class="card-sub">يدعم نسخة الكسل (+ فيديو واحد) وينقلها للشهادات عند 100%</p>
            </div>
            <a href="https://doroob.sa/" target="_blank" rel="noopener" class="btn btn-sm btn-mint">منصة دروب ↗</a>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="courseNameInput" placeholder="اسم الدورة..." />
            <input type="text" id="coursePlatformInput" placeholder="المنصة (دروب، كورسيرا...)" style="flex:0.6 1 110px;" />
            <input type="number" id="courseTotalInput" min="1" value="10" placeholder="عدد الفيديوهات" style="flex:0.4 1 85px;" />
            <button type="button" class="btn btn-gold" style="flex:0 0 auto;" id="addCourseBtn">+ إضافة</button>
          </div>

          <div id="activeCoursesList" class="check-list"></div>
        </article>

        <!-- Smart Recurring Study Tasks -->
        <article class="glass-card span-12 rest-deferrable">
          <div class="card-head">
            <div>
              <h2 class="card-title">🔄 مهام الدراسة المتكررة والذكية 📘</h2>
              <p class="card-sub">جدولي مراجعات STEP أو الدورات بتكرار مرن أو تحديد تلقائي ذكي 🤖</p>
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-open-smart-task="study">+ مهمة دراسة متكررة 🔄</button>
          </div>
          <div id="sectionSmartTasks-study" class="check-list"></div>
        </article>

        <!-- Certificates Vault -->
        <article class="glass-card span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">🎓 خزنة الشهادات المهنية المكتملة</h2>
              <p class="card-sub">كل دورة تصل إلى 100% تنتقل هنا تلقائياً لتفخري بإنجازك!</p>
            </div>
            <span class="badge" id="certCountBadge">0 شهادة</span>
          </div>
          <div id="certificatesVault" class="flex-gap"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 3: HOME CLEANING & 6-MONTH KITTEN ==================== -->
    <section class="section-view" id="tab-home">
      <div class="bento-grid">
        <!-- Daily Fixed Kitten & Home Checklist -->
        <article class="glass-card featured span-6">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="companion-avatar lg">
                <svg width="54" height="54"><use href="#svg-kitten"></use></svg>
              </div>
              <div>
                <h2 class="card-title">القائمة اليومية الثابتة لقطتي والبيت 🐱</h2>
                <p class="card-sub">قطتي بعمر 6 شهور — عناية آمنة ومستمرة</p>
              </div>
            </div>
          </div>

          <div class="glass-card-inner mb-12 husband-only" style="border-color: var(--accent-peach);">
            🤍 <strong>تذكير تواجد زوجك:</strong> اليوم دور زوجك في تنظيف الليتر بوكس لحمايتكِ وراحتكِ!
          </div>

          <div id="dailyCatHomeList" class="check-list"></div>
        </article>

        <!-- Kitten 6-Month Inventory & Health Tracker -->
        <article class="glass-card span-6">
          <div class="card-head">
            <div>
              <h2 class="card-title">📦 متتبع مخزون وصحة قطتي (6 شهور)</h2>
              <p class="card-sub">تاريخ فتح الرمل والأكل، جرعات الوقاية والتطعيمات</p>
            </div>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="catInvName" placeholder="الصنف (رمل، أكل جاف، تطعيم...)" />
            <input type="date" id="catInvDate" />
            <input type="text" id="catInvNote" placeholder="ملاحظة (مثلاً: جرعة الديدان)" />
            <button type="button" class="btn btn-peach" style="flex:0 0 auto;" id="addCatInvBtn">+ حفظ</button>
          </div>

          <div id="catInventoryList" class="check-list"></div>
        </article>

        <!-- 7 Rooms Distributed Strictly Sun-Wed -->
        <article class="glass-card span-12 work-only rest-deferrable">
          <div class="card-head">
            <div>
              <h2 class="card-title">🏡 جدول تنظيف الغرف الـ 7 (الأحد إلى الأربعاء فقط)</h2>
              <p class="card-sub">الخميس والجمعة والسبت إجازة كاملة من التنظيف الثقيل ✨</p>
            </div>
            <span class="badge badge-mint">7 غرف موزعة بذكاء</span>
          </div>
          <div class="room-days-grid" id="roomsScheduleGrid"></div>
        </article>

        <!-- Smart Recurring Cleaning Tasks -->
        <article class="glass-card span-12 work-only rest-deferrable">
          <div class="card-head">
            <div>
              <h2 class="card-title">🔄 مهام التنظيف المتكررة والذكية 🏡</h2>
              <p class="card-sub">أضيفي أي مهمة تنظيف بتكرار (مرة واحدة، يومي، كل يومين، أسبوعي، شهري، أو تلقائي ذكي 🤖)</p>
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-open-smart-task="cleaning">+ مهمة تنظيف متكررة 🔄</button>
          </div>
          <div id="sectionSmartTasks-cleaning" class="check-list"></div>
        </article>

        <!-- My Plants Corner (Bamboo Activated by Default) -->
        <article class="glass-card featured span-6">
          <div class="card-head">
            <div>
              <h2 class="card-title">🎍 نباتاتي (نبتة البامبو)</h2>
              <p class="card-sub">تتبع تغيير الماء، السماد، وملاحظات العناية — مع إمكانية إضافة نباتات جديدة</p>
            </div>
            <span class="badge badge-mint" id="plantsCountBadge">1 نبتة</span>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="newPlantNameInput" placeholder="اسم نبتة جديدة (مثلاً: بوتس، مونستيرا...)" />
            <input type="text" id="newPlantNoteInput" placeholder="ملاحظة العناية (اختياري)" />
            <button type="button" class="btn btn-mint" style="flex:0 0 auto;" id="addPlantBtn">+ إضافة نبتة</button>
          </div>

          <div id="plantsList" class="check-list"></div>
        </article>

        <!-- My Fish & Aquarium Corner (Activatable / Future-Ready) -->
        <article class="glass-card span-6">
          <div class="card-head">
            <div>
              <h2 class="card-title">🐠 أسماكي وأحواضي</h2>
              <p class="card-sub">تتبع الإطعام، تغيير جزء من ماء الحوض، وتنظيف الفلتر عند اقتنائها</p>
            </div>
            <button type="button" class="btn btn-sm btn-sky" id="toggleAddFishFormBtn">+ إضافة سمكة / حوض 🐠</button>
          </div>

          <div id="addFishFormWrap" class="glass-card-inner mb-12 hidden">
            <div class="form-row mb-8">
              <input type="text" id="newFishNameInput" placeholder="اسم السمكة أو الحوض (مثلاً: سمكة فايتر، حوض الصالة...)" />
              <input type="text" id="newFishNoteInput" placeholder="ملاحظات الإطعام أو الفلتر..." />
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="addFishBtn">+ حفظ في ركن الأسماك 🐠</button>
          </div>

          <div id="fishList" class="check-list"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 4: FINANCIAL ADVISOR & DUAL WALLET ==================== -->
    <section class="section-view" id="tab-finance">
      <div class="bento-grid">
        <!-- Wallet 1: Personal Income & 3-Bucket Splitter + Savings Jar -->
        <article class="glass-card featured span-6">
          <div class="card-head">
            <div>
              <h2 class="card-title">💳 المحفظة الأولى: دخلي الحر ومكافأتي (SAR)</h2>
              <p class="card-sub">تقسيم فوري لأي مبلغ جديد إلى 3 صناديق قابلة للتعديل</p>
            </div>
          </div>

          <div class="form-row mb-8">
            <input type="number" id="incomeAmountInput" placeholder="أدخلي مبلغ الدخل الجديد (ر.س)" />
            <button type="button" class="btn btn-primary" style="flex:0 0 auto;" id="splitIncomeBtn">تقسيم وحفظ ✨</button>
          </div>

          <div class="form-row mb-12">
            <div>
              <label class="text-muted">الأساسيات والقطة %</label>
              <input type="number" id="pctEssentials" value="50" min="0" max="100" />
            </div>
            <div>
              <label class="text-muted">الادخار والاستثمار %</label>
              <input type="number" id="pctSavings" value="30" min="0" max="100" />
            </div>
            <div>
              <label class="text-muted">مكافأة نفسي %</label>
              <input type="number" id="pctTreat" value="20" min="0" max="100" />
            </div>
          </div>

          <div class="savings-jar-wrap glass-card-inner mb-12">
            <div class="savings-jar" title="برطمان الادخار البصري">
              <div class="savings-jar-fill" id="savingsJarFill" style="height:20%"></div>
            </div>
            <div style="flex:1;">
              <div class="flex-between mb-8">
                <strong>🏺 برطمان الادخار والاستثمار</strong>
                <strong class="text-gold" id="savingsBalanceText">0 ر.س</strong>
              </div>
              <div class="flex-between mb-8">
                <span class="text-muted">الهدف الادخاري:</span>
                <div class="flex-gap">
                  <input type="number" id="savingsGoalInput" style="width:110px; padding:4px 8px;" value="5000" />
                  <span class="text-muted">ر.س</span>
                </div>
              </div>
              <div class="form-row">
                <div class="badge badge-sky">أساسيات وقطة: <span id="essentialsBalanceText">0</span> ر.س</div>
                <div class="badge badge-peach">صندوق الدلع: <span id="treatBalanceText">0</span> ر.س</div>
              </div>
            </div>
          </div>
        </article>

        <!-- Wallet 2: Home & Groceries Allowance from Husband -->
        <article class="glass-card span-6">
          <div class="card-head">
            <div>
              <h2 class="card-title">🏠 المحفظة الثانية: مصروف البيت والمقاضي</h2>
              <p class="card-sub">منفصلة تماماً عن أموالكِ الخاصة مع خيار تحويل الهدية لصندوق الدلع</p>
            </div>
            <strong class="text-gold" style="font-size:1.2rem;" id="homeWalletBalance">0 ر.س</strong>
          </div>

          <div class="form-row mb-8">
            <input type="number" id="homeWalletInput" placeholder="المبلغ (ر.س)" />
            <input type="text" id="homeWalletNote" placeholder="الوصف (مقاضي، هدية، سوبرماركت...)" />
          </div>
          <div class="flex-gap mb-12">
            <button type="button" class="btn btn-sm btn-mint" id="addHomeFundBtn">+ إضافة لمصروف البيت</button>
            <button type="button" class="btn btn-sm btn-peach" id="deductHomeFundBtn">- خصم مشتريات بيت</button>
            <button type="button" class="btn btn-sm btn-gold" id="giftToTreatBtn">🎁 تحويل هدية لصندوق الدلع</button>
          </div>

          <div id="homeWalletLog" class="check-list" style="max-height:175px; overflow-y:auto;"></div>
        </article>

        <!-- Reverse Tamara (4-Month Pre-Saving Calculator & Tracker) -->
        <article class="glass-card featured span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">💳✨ تمارا المعكوسة (ادخار مسبق 4 أشهر)</h2>
              <p class="card-sub">قسّمي سعر الغرض على 4 دفعات ادخار شهرية مسبقة — واشتريه كاش بدون أي ديون 🎉</p>
            </div>
            <span class="badge badge-gold" id="tamaraMonthlyPreview">قيمة الدفعة الشهرية: 0 ر.س × 4</span>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="tamaraItemNameInput" placeholder="اسم الغرض (مثلاً: حقيبة، آيباد، ماكينة قهوة...)" />
            <input type="number" id="tamaraTotalPriceInput" min="1" placeholder="السعر الإجمالي بالريال السعودي (SAR)" style="flex:0.65 1 160px;" />
            <button type="button" class="btn btn-primary" style="flex:0 0 auto;" id="addTamaraGoalBtn">+ إضافة خطة ادخار 4 أشهر ✨</button>
          </div>

          <div id="reverseTamaraList" class="bento-grid" style="gap:12px;"></div>
        </article>

        <!-- Daily Spending Tracker Calendar (SAR Brackets) -->
        <article class="glass-card span-7">
          <div class="card-head">
            <div>
              <h2 class="card-title">🗓️ تقويم الصرف اليومي (Spending Tracker)</h2>
              <p class="card-sub">اضغطي على أي يوم لتسجيل مصروفه وتلوينه حسب الشريحة</p>
            </div>
            <span class="badge badge-mint" id="noSpendCounter">🌿 أيام عدم الصرف: 0</span>
          </div>

          <div class="calendar-grid" id="spendingCalendarGrid"></div>

          <div class="legend-row">
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-0)"></span>0 SR</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-1)"></span>1-10</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-2)"></span>11-50</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-3)"></span>51-100</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-4)"></span>101-150</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-5)"></span>151-200</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-6)"></span>201-250</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--spend-7)"></span>+250 SR</span>
          </div>
        </article>

        <!-- 72-Hour Impulse Box -->
        <article class="glass-card span-5">
          <div class="card-head">
            <div>
              <h2 class="card-title">⏳ صندوق الـ 72 ساعة</h2>
              <p class="card-sub">عدّ تنازلي 3 أيام لأي رغبة شراء عشوائية</p>
            </div>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="impulseItemInput" placeholder="الشيء الذي أرغب بشرائه..." />
            <input type="number" id="impulsePriceInput" placeholder="السعر (ر.س)" style="flex:0.5 1 90px;" />
            <button type="button" class="btn btn-plum" style="flex:0 0 auto;" id="addImpulseBtn">+ إضافة</button>
          </div>

          <div id="impulseList" class="check-list"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 5: SHARED KITCHEN, DESSERT & WATER ==================== -->
    <section class="section-view" id="tab-kitchen">
      <div class="bento-grid">
        <!-- Meal Schedules & Husband Meal Prep -->
        <article class="glass-card featured span-7">
          <div class="card-head">
            <div>
              <h2 class="card-title">🍽️ المطبخ المشترك وتجهيز الوجبات</h2>
              <p class="card-sub">تحديث منفصل لجدولي (الأحد) وجدول زوجي (الخميس)</p>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-peach" id="updateMyMealsBtn">تحديث جدولي: الأحد</button>
              <button type="button" class="btn btn-sm btn-sky" id="updateHusbandMealsBtn">تحديث جدول زوجي: الخميس</button>
            </div>
          </div>

          <!-- Husband Meal Prep Mode -->
          <div class="glass-card-inner mb-12">
            <div class="flex-between">
              <strong>🥗 نظام تجهيز وجبات زوجي (غداء وسلطات):</strong>
              <div class="segmented-control">
                <button type="button" class="seg-btn active" data-mealprep="full">السبت للأسبوع كامل</button>
                <button type="button" class="seg-btn" data-mealprep="split">دفعتين (السبت + وسط الأسبوع)</button>
              </div>
            </div>
          </div>

          <div class="form-row mb-12">
            <div>
              <label class="text-muted">جدول وجباتي (يُحدّث الأحد)</label>
              <textarea id="myMealsText" rows="3" placeholder="مثال: سلمون مشوي، باستا بالخضار، شوربة عدس..."></textarea>
            </div>
            <div>
              <label class="text-muted">جدول وجبات زوجي (يُحدّث الخميس)</label>
              <textarea id="husbandMealsText" rows="3" placeholder="مثال: صدور دجاج بالأعشاب + سلطة كينوا، رز بسمتي..."></textarea>
            </div>
          </div>
          <div class="flex-between">
            <span class="text-muted" id="mealsLastUpdated">آخر تحديث: اليوم</span>
            <button type="button" class="btn btn-sm btn-gold" id="saveMealsBtn">حفظ الجداول</button>
          </div>
        </article>

        <!-- Smart Dessert Allowance + Sugar Craving Emergency + Fast Food -->
        <article class="glass-card span-5">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="companion-avatar">
                <svg width="38" height="38"><use href="#svg-panda"></use></svg>
              </div>
              <div>
                <h2 class="card-title">🍫 حصة الحلى اليومية الذكية</h2>
                <p class="card-sub">بديل صحي أيام الأسبوع / حلى مفتوح بالويكند</p>
              </div>
            </div>
          </div>

          <div class="glass-card-inner mb-12">
            <div class="flex-between mb-8">
              <span id="dessertModeLabel">🌿 بديل صحي لذيذ اليوم</span>
              <button type="button" class="btn btn-sm btn-mint" id="toggleDessertDoneBtn">لم أتناولها بعد</button>
            </div>
            <input type="text" id="dessertNoteInput" placeholder="حلاي اليوم (تمر باللوز، دارك تشوكلت، أو حلى الويكند...)" />
          </div>

          <button type="button" class="btn btn-gold mb-8" style="width:100%;" id="openMoodSweetFromKitchenBtn">
            ☕🍫 جلسة المزاج والحلى (استراحة دافئة 15 دقيقة)
          </button>

          <button type="button" class="btn btn-peach mb-12" style="width:100%;" id="sugarEmergencyBtn">
            🍫🐼 طوارئ شهوة السكر (خطة تهدئة 3 خطوات)
          </button>

          <div class="glass-card-inner flex-between">
            <div>
              <strong>🍔 الوجبات السريعة هذا الأسبوع</strong>
              <div class="text-muted">بمرونة لطيفة في الويكند</div>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm" id="decFastFoodBtn">-</button>
              <strong class="text-gold" id="fastFoodCount">0</strong>
              <button type="button" class="btn btn-sm" id="incFastFoodBtn">+</button>
            </div>
          </div>
        </article>

        <!-- Smart Hydration Tracker (ml / L + Custom Presets) -->
        <article class="glass-card span-5">
          <div class="card-head">
            <div>
              <h2 class="card-title">🌊 متتبع شرب الماء الذكي</h2>
              <p class="card-sub">حدّدي هدفك بالمل أو اللتر مع أزرار إضافة سريعة قابلة للتعديل</p>
            </div>
            <strong class="text-gold" id="kitchenWaterPct">0%</strong>
          </div>

          <div class="form-row mb-8">
            <input type="number" id="waterGoalInput" min="200" step="any" placeholder="الهدف اليومي" style="flex:1 1 90px;" />
            <select id="waterGoalUnitSelect" style="flex:0 0 85px;">
              <option value="ml">مل</option>
              <option value="L">لتر</option>
            </select>
            <button type="button" class="btn btn-sm btn-sky" style="flex:0 0 auto;" id="saveWaterGoalBtn">حفظ الهدف</button>
          </div>

          <div class="water-vessel" style="height:155px;">
            <div class="water-level" id="kitchenWaterLevel"></div>
            <div class="water-overlay-info">
              <strong style="font-size:1.35rem;" id="kitchenWaterText">0 مل</strong>
              <span class="text-muted" id="kitchenWaterLiters">0.00 / 2.50 لتر</span>
            </div>
          </div>

          <div class="hydration-presets-grid" id="hydrationPresetsGrid"></div>

          <div class="form-row mt-8">
            <input type="number" id="customBottleMlInput" min="10" placeholder="سعة قارورتي الخاصة (مل)..." />
            <button type="button" class="btn btn-sm btn-sky" style="flex:0 0 auto;" id="addCustomBottleBtn">+ إضافة</button>
            <button type="button" class="btn btn-sm" style="flex:0 0 auto;" id="toggleEditPresetsBtn" title="تعديل سعة الأزرار السريعة">✏️ تعديل الأزرار</button>
            <button type="button" class="btn btn-sm" style="flex:0 0 auto;" id="resetKitchenWaterBtn" title="تصفير ماء اليوم">🔄</button>
          </div>

          <div id="editPresetsPanel" class="glass-card-inner mt-8 hidden"></div>
        </article>

        <!-- Smart Checkable Grocery List (Mine & Husband's) -->
        <article class="glass-card span-4">
          <div class="card-head">
            <div>
              <h2 class="card-title">🛒 قائمة المشتريات الذكية</h2>
              <p class="card-sub">مشترياتي + مشتريات زوجي</p>
            </div>
          </div>

          <div class="form-row mb-8">
            <input type="text" id="groceryItemInput" placeholder="أضيفي غرضاً..." />
            <select id="groceryOwnerSelect" style="flex:0.55 1 95px;">
              <option value="mine">مشترياتي</option>
              <option value="husband">مشتريات زوجي</option>
            </select>
            <button type="button" class="btn btn-mint" style="flex:0 0 auto;" id="addGroceryBtn">+</button>
          </div>

          <div id="groceryList" class="check-list" style="max-height:260px; overflow-y:auto;"></div>
        </article>

        <!-- Favorite Dishes Archive -->
        <article class="glass-card span-3">
          <div class="card-head">
            <div>
              <h2 class="card-title">❤️ أرشيف أطباقنا المفضلة</h2>
              <p class="card-sub">وصفات نحب تكرارها</p>
            </div>
          </div>
          <div class="form-row mb-8">
            <input type="text" id="favDishInput" placeholder="اسم الطبق..." />
            <button type="button" class="btn btn-peach" style="flex:0 0 auto;" id="addFavDishBtn">+</button>
          </div>
          <div id="favDishesList" class="flex-gap"></div>
        </article>

        <!-- Picky Eater Profile Panel (3 Editable Quick Lists) -->
        <article class="glass-card featured span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">🍽️ بصمتي في الأكل (Picky Eater)</h2>
              <p class="card-sub">3 قوائم سريعة قابلة للتعديل — تجنّبي الممنوعات، اختاري سريعاً أيام الكسل، واحصلي على نقاط مكافأة عند تجربة تحدٍ لطيف ✨</p>
            </div>
            <span class="badge badge-mint" id="pickyBonusBadge">🌟 تحديات منجزة: 0</span>
          </div>

          <div class="picky-grid">
            <!-- List 1: Disliked / Forbidden -->
            <div class="picky-box picky-disliked">
              <div class="flex-between mb-8">
                <strong>🚫 أكلات ممنوعة / أكرهها</strong>
                <span class="text-muted">لتجنبها تماماً</span>
              </div>
              <div class="form-row mb-8">
                <input type="text" id="pickyDislikedInput" placeholder="مثلاً: كزبرة، باذنجان..." />
                <button type="button" class="btn btn-sm" style="flex:0 0 auto;" data-add-picky="disliked">+ إضافة</button>
              </div>
              <div id="pickyDislikedList" class="flex-gap"></div>
            </div>

            <!-- List 2: Addicted / Cravings -->
            <div class="picky-box picky-addicted">
              <div class="flex-between mb-8">
                <strong>❤️ أكلات أدمن عليها</strong>
                <span class="text-muted">للاختيار السريع أيام الكسل</span>
              </div>
              <div class="form-row mb-8">
                <input type="text" id="pickyAddictedInput" placeholder="مثلاً: باستا بالجبن، بطاطس..." />
                <button type="button" class="btn btn-sm btn-peach" style="flex:0 0 auto;" data-add-picky="addicted">+ إضافة</button>
              </div>
              <div id="pickyAddictedList" class="flex-gap"></div>
            </div>

            <!-- List 3: Gentle Challenge with Grocery + Bonus Points -->
            <div class="picky-box picky-challenge">
              <div class="flex-between mb-8">
                <strong>✨ قائمة التحدي اللطيف</strong>
                <span class="badge badge-mint">+10 نقاط مكافأة 🎁</span>
              </div>
              <div class="form-row mb-8">
                <input type="text" id="pickyChallengeInput" placeholder="أكلة أود التشجع لتجربتها..." />
                <button type="button" class="btn btn-sm btn-gold" style="flex:0 0 auto;" data-add-picky="challenge">+ إضافة</button>
              </div>
              <div id="pickyChallengeList" class="check-list"></div>
            </div>
          </div>

          <!-- List 4: Veggies, Fruits & Grains Mini Challenge -->
          <div class="picky-box picky-produce mt-12">
            <div class="flex-between mb-8">
              <div>
                <strong>🥦🍎🌾 تحدي الخضار، الفواكه، والحبوب</strong>
                <span class="text-muted" style="margin-right:8px; font-size:0.8rem;">أضيفي عنصراً جديداً كل فترة واضغطي «جربته بنجاح!» عند تجربته</span>
              </div>
              <span class="badge badge-mint" id="pickyProduceCountBadge">0 مجرّب بنجاح</span>
            </div>
            <div class="form-row mb-8">
              <input type="text" id="pickyProduceInput" placeholder="مثلاً: بروكلي، كيوي، شوفان، كينوا، أفوكادو..." />
              <select id="pickyProduceKindSelect" style="flex:0.55 1 130px;">
                <option value="🥦 خضار">🥦 خضار</option>
                <option value="🍎 فواكه">🍎 فواكه</option>
                <option value="🌾 حبوب">🌾 حبوب</option>
              </select>
              <button type="button" class="btn btn-sm btn-mint" style="flex:0 0 auto;" id="addPickyProduceBtn">+ إضافة للتحدي</button>
            </div>
            <div id="pickyProduceList" class="check-list"></div>
          </div>
        </article>

        <!-- Sourdough Bakery, Dough Timer, Protein & Pantry Inventory (2 Sleek Tabs) -->
        <article class="glass-card featured span-12" id="sourdoughPantryCard">
          <div class="card-head sp-card-head">
            <div>
              <h2 class="card-title">🍞🫙 مخبز الساوردو، البروتين، ومخزون المطبخ</h2>
              <p class="card-sub">متتبع خميرة الساوردو ومراحل العجينة، سكوبات البروتين، وجرد المطبخ الذكي المرتبط بالمقاضي والنوت بوك</p>
            </div>
            <div class="subtabs-bar" role="tablist" aria-label="تبويبات مخبز الساوردو ومخزون المطبخ">
              <button type="button" class="seg-btn active" data-kitchen-sp-tab="bakery" role="tab" aria-selected="true">🍞🥤 مخبز الساوردو، العجينة، والبروتين</button>
              <button type="button" class="seg-btn" data-kitchen-sp-tab="pantry" role="tab" aria-selected="false">🧂🫙 مخزون مطبخي (Pantry)</button>
            </div>
          </div>

          <!-- ========== SUB-TAB 1: SOURDOUGH BAKERY, DOUGH & PROTEIN ========== -->
          <div class="sp-tab-panel active" id="sp-panel-bakery">
            <div class="sp-bento-grid">
              <!-- 1. Sourdough Starter Tracker -->
              <div class="glass-card-inner sp-box sp-starter-box">
                <div class="flex-between mb-8">
                  <div>
                    <strong class="sp-box-title">🫙 متتبع حالة خميرة الساوردو (Sourdough Starter)</strong>
                    <div class="text-muted">حدّدي مكان الخميرة وسجّلي التغذية والفائض بضغطة زر</div>
                  </div>
                  <span class="badge badge-gold" id="starterDueBadge">بانتظار أول تغذية</span>
                </div>

                <!-- Location Toggle -->
                <div class="sp-location-toggle mb-12">
                  <button type="button" class="sp-loc-btn active" data-starter-loc="fridge">
                    <span>❄️ في الثلاجة</span>
                    <small>تغذية أسبوعية (كل 7 أيام)</small>
                  </button>
                  <button type="button" class="sp-loc-btn" data-starter-loc="counter">
                    <span>🌡️ على الرخامة</span>
                    <small>تغذية كل 12 / 24 ساعة</small>
                  </button>
                </div>

                <!-- Counter Interval Selector (shown when on counter) -->
                <div class="sp-counter-interval hidden mb-12" id="starterCounterIntervalWrap">
                  <span class="text-muted">وتيرة التغذية على الرخامة:</span>
                  <div class="segmented-control">
                    <button type="button" class="seg-btn active" data-starter-interval="12">كل 12 ساعة</button>
                    <button type="button" class="seg-btn" data-starter-interval="24">كل 24 ساعة</button>
                  </div>
                </div>

                <!-- Feed Now Action & Timestamps -->
                <div class="sp-feed-hero mb-12">
                  <div class="sp-feed-times">
                    <div>
                      <span class="text-muted">آخر تغذية:</span>
                      <strong id="starterLastFedText">لم تُسجّل بعد</strong>
                    </div>
                    <div>
                      <span class="text-muted">موعد التغذية القادم:</span>
                      <strong class="text-gold" id="starterNextFedText">—</strong>
                    </div>
                  </div>
                  <button type="button" class="btn btn-gold sp-feed-now-btn" id="starterFeedNowBtn">
                    تمت التغذية الآن 🌾
                  </button>
                </div>

                <!-- Ratio & Discard Inputs -->
                <div class="sp-meta-grid">
                  <div class="sp-meta-field">
                    <label class="text-muted" for="starterRatioInput">نسبة التغذية (Ratio)</label>
                    <div class="form-row">
                      <input type="text" id="starterRatioInput" placeholder="مثلاً: 1:1:1 أو 1:2:2" dir="ltr" />
                    </div>
                    <div class="sp-ratio-pills mt-8">
                      <button type="button" class="btn btn-sm" data-starter-ratio="1:1:1">1:1:1</button>
                      <button type="button" class="btn btn-sm" data-starter-ratio="1:2:2">1:2:2</button>
                      <button type="button" class="btn btn-sm" data-starter-ratio="1:3:3">1:3:3</button>
                      <button type="button" class="btn btn-sm" data-starter-ratio="1:5:5">1:5:5</button>
                    </div>
                  </div>

                  <div class="sp-meta-field">
                    <label class="text-muted" for="starterDiscardInput">كمية الفائض المتاح (Discard)</label>
                    <div class="sp-discard-row">
                      <button type="button" class="btn btn-sm" id="decDiscardBtn" title="نقص 25 جم">-25</button>
                      <input type="number" id="starterDiscardInput" min="0" step="5" placeholder="0" dir="ltr" />
                      <span class="text-muted">جم</span>
                      <button type="button" class="btn btn-sm btn-mint" id="incDiscardBtn" title="زيادة 25 جم">+25</button>
                    </div>
                    <div class="text-muted mt-8" style="font-size:0.78rem;">يُنسخ تلقائياً مع مكونات المطبخ للوصفات ✨</div>
                  </div>
                </div>
              </div>

              <!-- 2. Dough Stage Tracker & Timer -->
              <div class="glass-card-inner sp-box sp-dough-box">
                <div class="flex-between mb-8">
                  <div>
                    <strong class="sp-box-title">⏱️ مؤقت مراحل العجينة (Dough Stage Tracker)</strong>
                    <div class="text-muted">اختاري المرحلة عند البدء بالعجن وشغّلي المؤقت حتى لا تنسي العجينة</div>
                  </div>
                  <span class="badge badge-peach" id="doughActiveBadge">المرحلة: الخلط والراحة</span>
                </div>

                <!-- Interactive 4-Stage Pipeline -->
                <div class="dough-stages-bar mb-12" id="doughStagesBar">
                  <button type="button" class="dough-stage-step active" data-dough-stage="autolyse">
                    <span class="dough-step-icon">🥣</span>
                    <strong>الخلط والراحة</strong>
                    <small>Autolyse</small>
                  </button>
                  <span class="dough-arrow" aria-hidden="true">←</span>
                  <button type="button" class="dough-stage-step" data-dough-stage="bulk">
                    <span class="dough-step-icon">👐</span>
                    <strong>الطي والتخمير الأول</strong>
                    <small>Bulk Ferment</small>
                  </button>
                  <span class="dough-arrow" aria-hidden="true">←</span>
                  <button type="button" class="dough-stage-step" data-dough-stage="cold">
                    <span class="dough-step-icon">❄️</span>
                    <strong>التشكيل والتخمير البارد</strong>
                    <small>بالثلاجة</small>
                  </button>
                  <span class="dough-arrow" aria-hidden="true">←</span>
                  <button type="button" class="dough-stage-step" data-dough-stage="bake">
                    <span class="dough-step-icon">🔥</span>
                    <strong>الخبز</strong>
                    <small>Baking</small>
                  </button>
                </div>

                <!-- Stage Timer Display & Controls -->
                <div class="dough-timer-panel">
                  <div class="dough-timer-top">
                    <div>
                      <div class="text-muted" id="doughStageLabel">الخلط والراحة (Autolyse)</div>
                      <div class="dough-timer-clock" id="doughTimerDisplay" dir="ltr">00:45:00</div>
                    </div>
                    <div class="dough-duration-edit">
                      <label class="text-muted" for="doughDurationHours">مدة المرحلة:</label>
                      <div class="flex-gap">
                        <input type="number" id="doughDurationHours" min="0" max="72" value="0" style="width:62px;" dir="ltr" title="ساعات" />
                        <span class="text-muted">س</span>
                        <input type="number" id="doughDurationMins" min="0" max="59" value="45" style="width:62px;" dir="ltr" title="دقائق" />
                        <span class="text-muted">د</span>
                        <button type="button" class="btn btn-sm" id="applyDoughDurationBtn">ضبط</button>
                      </div>
                    </div>
                  </div>

                  <div class="dough-progress-track mb-12">
                    <div class="dough-progress-fill" id="doughProgressFill" style="width:0%;"></div>
                  </div>

                  <div class="flex-gap" style="flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary" id="toggleDoughTimerBtn">▶️ تشغيل المؤقت</button>
                    <button type="button" class="btn btn-sm" id="resetDoughTimerBtn">🔄 إعادة المرحلة</button>
                    <button type="button" class="btn btn-sm btn-mint" id="nextDoughStageBtn">✓ إنهاء والانتقال للتالية</button>
                    <button type="button" class="btn btn-sm" id="resetAllDoughBtn" title="بدء عجينة جديدة">🍞 عجينة جديدة</button>
                  </div>
                </div>
              </div>

              <!-- 3. Protein Scoop Tracker & Sourdough/Protein Recipe Book -->
              <div class="glass-card-inner sp-box sp-protein-box">
                <div class="flex-between mb-8">
                  <div>
                    <strong class="sp-box-title">🥤 متتبع سكوب البروتين اليومي</strong>
                    <div class="text-muted">سجّلي سكوب البروتين بضغطة زر واحدة</div>
                  </div>
                  <span class="badge badge-mint" id="proteinTodayCountBadge">اليوم: 0 سكوب</span>
                </div>

                <div class="protein-quick-grid mb-12">
                  <button type="button" class="protein-quick-btn" data-log-protein="shake">
                    <span>🥛</span>
                    <strong>مخفوق بالحليب</strong>
                    <small>+1 سكوب</small>
                  </button>
                  <button type="button" class="protein-quick-btn" data-log-protein="dessert">
                    <span>🍪</span>
                    <strong>في حلى منزلي</strong>
                    <small>+1 سكوب</small>
                  </button>
                  <button type="button" class="protein-quick-btn" data-log-protein="meal">
                    <span>🥣</span>
                    <strong>في وجبة</strong>
                    <small>+1 سكوب</small>
                  </button>
                </div>

                <div id="proteinTodayLogList" class="flex-gap"></div>
              </div>

              <!-- 4. Sourdough & Protein Recipe Book -->
              <div class="glass-card-inner sp-box sp-recipes-box">
                <div class="flex-between mb-8">
                  <div>
                    <strong class="sp-box-title">📖 دفتر وصفات «ساوردو & بروتين» المفضلة</strong>
                    <div class="text-muted">احفظي وصفاتكِ المفضلة وأرسلي مكوناتها للمقاضي بضغطة زر</div>
                  </div>
                  <span class="badge badge-peach" id="spRecipesCountBadge">0 وصفات</span>
                </div>

                <div class="sp-recipe-form mb-12">
                  <div class="form-row mb-8">
                    <input type="text" id="spRecipeNameInput" placeholder="اسم الوصفة (مثلاً: بروتين بار الساوردو، بانكيك فائض الساوردو...)" />
                    <select id="spRecipeTagSelect" style="flex:0 0 155px;">
                      <option value="ساوردو & بروتين">🍞🥤 ساوردو & بروتين</option>
                      <option value="فائض الساوردو">🫙 فائض الساوردو</option>
                      <option value="حلى بروتين">🍪 حلى بروتين</option>
                      <option value="خبز ساوردو">🥖 خبز ساوردو</option>
                    </select>
                  </div>
                  <div class="form-row">
                    <input type="text" id="spRecipeIngredientsInput" placeholder="المكونات (افصليها بفاصلة: شوفان، سكوب بروتين فانيلا، فائض ساوردو، عسل...)" />
                    <button type="button" class="btn btn-gold" style="flex:0 0 auto;" id="addSpRecipeBtn">+ حفظ الوصفة</button>
                  </div>
                </div>

                <div id="spRecipesList" class="sp-recipes-list"></div>
              </div>
            </div>
          </div>

          <!-- ========== SUB-TAB 2: PANTRY INVENTORY ========== -->
          <div class="sp-tab-panel" id="sp-panel-pantry">
            <!-- Top Actions Bar: Smart Copy for Notebook + Add Category -->
            <div class="pantry-toolbar glass-card-inner mb-12">
              <div class="pantry-toolbar-info">
                <div class="flex-gap" style="flex-wrap:wrap;">
                  <span class="badge badge-mint" id="pantryAvailableCount">🟢 متوفر: 0</span>
                  <span class="badge badge-gold" id="pantryLowCount">🟡 قارب على النفاد: 0</span>
                  <span class="badge badge-rose" id="pantryOutCount">🔴 نفد: 0</span>
                  <span class="badge badge-sky" id="pantryDiscardPreview">🫙 فائض الساوردو: 0 جم</span>
                </div>
                <button type="button" class="btn btn-gold" id="copyPantryPromptBtn">
                  📋 انسخ المتوفر للوصفات
                </button>
              </div>

              <div class="form-row mt-8">
                <input type="text" id="newPantryCatInput" placeholder="أضيفي تصنيفاً جديداً (مثلاً: مكسرات وبذور 🥜، مشروبات صحية 🍵...)" />
                <button type="button" class="btn btn-sm btn-primary" style="flex:0 0 auto;" id="addPantryCatBtn">+ تصنيف جديد</button>
              </div>
            </div>

            <!-- Pantry Categories Grid -->
            <div class="pantry-grid" id="pantryCategoriesGrid"></div>
          </div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 5B: POUR-OVER COFFEE & TEA CORNER ==================== -->
    <section class="section-view" id="tab-coffee">
      <div class="bento-grid">
        <!-- Pour-Over Calculator (V60 / Chemex) & Interactive Pour Timer -->
        <article class="glass-card featured span-7">
          <div class="card-head">
            <div>
              <h2 class="card-title">☕ حاسبة القهوة المقطرة ومؤقت الصبّات</h2>
              <p class="card-sub">V60 / Chemex — أدخلي وزن البن والريشيو لحساب الماء وتشغيل مؤقت التقطير التفاعلي</p>
            </div>
            <div class="segmented-control">
              <button type="button" class="seg-btn active" data-brew-method="V60">V60</button>
              <button type="button" class="seg-btn" data-brew-method="Chemex">Chemex</button>
            </div>
          </div>

          <div class="form-row mb-12">
            <div>
              <label class="text-muted">وزن البن (جرام)</label>
              <input type="number" id="coffeeGramsInput" min="5" max="100" value="15" />
            </div>
            <div>
              <label class="text-muted">الريشيو (Ratio)</label>
              <div class="segmented-control" style="width:100%;">
                <button type="button" class="seg-btn active" style="flex:1;justify-content:center;" data-brew-ratio="15">1:15</button>
                <button type="button" class="seg-btn" style="flex:1;justify-content:center;" data-brew-ratio="16">1:16</button>
              </div>
            </div>
            <div class="glass-card-inner" style="text-align:center;">
              <div class="text-muted">كمية الماء المطلوبة</div>
              <strong class="text-gold" style="font-size:1.25rem;" id="brewTotalWaterText">225 مل</strong>
            </div>
          </div>

          <div class="pour-stages-grid mb-12" id="pourStagesGrid">
            <div class="pour-stage" id="pourStage1">
              <div class="text-muted">1. الترطيب (Bloom)</div>
              <strong id="stageBloomWater">30 مل</strong>
              <div class="text-muted">0:00 – 0:45</div>
            </div>
            <div class="pour-stage" id="pourStage2">
              <div class="text-muted">2. الصبة الأولى</div>
              <strong id="stagePour1Water">حتى 135 مل</strong>
              <div class="text-muted">0:45 – 1:30</div>
            </div>
            <div class="pour-stage" id="pourStage3">
              <div class="text-muted">3. الصبة الثانية</div>
              <strong id="stagePour2Water">حتى 225 مل</strong>
              <div class="text-muted">1:30 – 2:30</div>
            </div>
          </div>

          <div class="glass-card-inner flex-between">
            <div class="flex-gap">
              <span class="timer-pill" id="pourTimerDisplay" style="font-size:1.15rem; padding:6px 16px;">00:00</span>
              <strong id="pourStageLiveLabel" class="text-muted">جاهزة للترطيب (Bloom) ☕</strong>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-primary" id="startPourTimerBtn">▶️ ابدأ التقطير</button>
              <button type="button" class="btn btn-sm" id="pausePourTimerBtn">⏸️ إيقاف</button>
              <button type="button" class="btn btn-sm" id="resetPourTimerBtn">🔄 إعادة</button>
            </div>
          </div>
        </article>

        <!-- Mood & Sweet Pairing Card -->
        <article class="glass-card span-5">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="companion-avatar">
                <svg width="40" height="40"><use href="#svg-panda"></use></svg>
              </div>
              <div>
                <h2 class="card-title">☕🍫 جلسة المزاج والحلى</h2>
                <p class="card-sub">Mood & Sweet Pairing • استراحة دافئة 15 دقيقة</p>
              </div>
            </div>
          </div>

          <div class="glass-card-inner mb-12">
            <div class="flex-between mb-8">
              <span class="text-muted">مشروبي الحالي:</span>
              <strong id="pairingDrinkLabel">قهوة مقطرة V60 (15g)</strong>
            </div>
            <div class="flex-between">
              <span class="text-muted">حصة الحلى من مخطط الوجبات:</span>
              <strong class="text-gold" id="pairingDessertLabel">حصة الحلى اليومية 🍫</strong>
            </div>
          </div>

          <button type="button" class="btn btn-primary mb-12" style="width:100%;" id="startMoodSweetBtn">
            ☕🍫 ابدأ جلسة المزاج والحلى (استراحة دافئة 15 دقيقة)
          </button>

          <p class="text-muted" style="text-align:center;">
            تُحتسب تلقائياً ضمن نقاط العناية بالذات والمكافأة اليومية (+8 نقاط ✨) مع الباندا المسترخية 🐼
          </p>
        </article>

        <!-- Tea & Coffee Recipes Notebook -->
        <article class="glass-card span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">🍵📖 دفتر وصفات الشاي والقهوة</h2>
              <p class="card-sub">احفظي نوع البن أو الشاي، درجة الحرارة، الإضافات، وتقييمك للطعم — مع الإضافة السريعة للمقاضي</p>
            </div>
            <button type="button" class="btn btn-gold" id="whatToDrinkBtn">🎲 ماذا أحتسي اليوم؟</button>
          </div>

          <div id="whatToDrinkResult" class="spot-random-banner mb-12 hidden"></div>

          <div class="glass-card-inner mb-12">
            <div class="form-row mb-8">
              <input type="text" id="recipeNameInput" placeholder="اسم البن أو الشاي (مثلاً: إثيوبي مغسول، شاي ياسمين...)" />
              <select id="recipeTypeSelect" style="flex:0.55 1 130px;">
                <option value="قهوة مقطرة">☕ قهوة مقطرة</option>
                <option value="شاي">🍵 شاي</option>
                <option value="إسبريسو">🤎 إسبريسو / لاتيه</option>
                <option value="مشروب بارد">🧊 مشروب بارد</option>
              </select>
              <input type="number" id="recipeTempInput" min="4" max="100" placeholder="الحرارة °C (مثلاً 92)" style="flex:0.45 1 115px;" />
            </div>
            <div class="form-row">
              <input type="text" id="recipeNotesInput" placeholder="الإضافات والملاحظات (مثلاً: حليب شوفان، هيل، عسل...)" />
              <div class="star-picker" id="recipeStarPicker" aria-label="تقييم الطعم">
                <button type="button" class="star-btn active" data-rstar="1">★</button>
                <button type="button" class="star-btn active" data-rstar="2">★</button>
                <button type="button" class="star-btn active" data-rstar="3">★</button>
                <button type="button" class="star-btn active" data-rstar="4">★</button>
                <button type="button" class="star-btn active" data-rstar="5">★</button>
              </div>
              <button type="button" class="btn btn-primary" style="flex:0 0 auto;" id="addCoffeeRecipeBtn">+ حفظ الوصفة ☕</button>
            </div>
          </div>

          <div id="coffeeRecipesList" class="bento-grid" style="gap:12px;"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 6: FEMININE HEALTH, SUPPLEMENTS & EXPIRY ==================== -->
    <section class="section-view" id="tab-health">
      <div class="bento-grid">
        <!-- Cycle, Ovulation & Mood Calendar -->
        <article class="glass-card featured span-6">
          <div class="card-head">
            <div>
              <h2 class="card-title">🌸 متتبع الدورة والخصوبة والمزاج</h2>
              <p class="card-sub">تحديد أيام الدورة والتبويض (للتخطيط للحمل) وأنماط المزاج</p>
            </div>
          </div>

          <div class="form-row mb-12">
            <div>
              <label class="text-muted">تاريخ بداية آخر دورة</label>
              <input type="date" id="lastPeriodDate" />
            </div>
            <div>
              <label class="text-muted">طول الدورة (أيام)</label>
              <input type="number" id="cycleLengthInput" value="28" min="21" max="40" />
            </div>
          </div>

          <div class="glass-card-inner mb-12 flex-between" id="fertilitySummaryBox">
            <span>حدّدي تاريخ آخر دورة لحساب أيام التبويض والخصوبة 🌸</span>
          </div>

          <div class="calendar-grid" id="cycleCalendarGrid"></div>

          <div class="legend-row">
            <span class="legend-chip"><span class="legend-dot" style="background:var(--accent-rose)"></span>أيام الدورة</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--accent-mint)"></span>نافذة الخصوبة</span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--gold)"></span>يوم التبويض</span>
          </div>
        </article>

        <!-- Time-Slotted Supplements & Products -->
        <article class="glass-card span-6">
          <div class="card-head">
            <div>
              <h2 class="card-title">💊 المكملات والمنتجات حسب الوقت</h2>
              <p class="card-sub">على الريق / مع الوجبات / قبل التمرين / قبل النوم / أيام محددة</p>
            </div>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="suppNameInput" placeholder="اسم المكمل أو المنتج..." />
            <select id="suppTimeSelect">
              <option value="على الريق">🌅 على الريق</option>
              <option value="مع الوجبات">🍽️ مع الوجبات</option>
              <option value="قبل التمرين">⚡ قبل التمرين</option>
              <option value="قبل النوم">🌙 قبل النوم</option>
              <option value="أيام محددة">📅 أيام محددة في الأسبوع</option>
            </select>
            <button type="button" class="btn btn-mint" style="flex:0 0 auto;" id="addSuppBtn">+ إضافة</button>
          </div>

          <div id="supplementsList" class="check-list"></div>
        </article>

        <!-- Smart Recurring Self-Care Tasks -->
        <article class="glass-card span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">🔄 مهام العناية المتكررة والذكية 🌸</h2>
              <p class="card-sub">روتينات البشرة، الشعر، والماسكات بتكرار مرن (يومي، كل يومين، أسبوعي، شهري، أو تلقائي ذكي 🤖)</p>
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-open-smart-task="care">+ مهمة عناية متكررة 🔄</button>
          </div>
          <div id="sectionSmartTasks-care" class="check-list"></div>
        </article>

        <!-- Therapeutic Skincare & Body Renewal Protocol -->
        <article class="glass-card featured span-12 skincare-protocol-card" id="skincareProtocolCard">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="skincare-emblem">🧴</div>
              <div>
                <h2 class="card-title">بروتوكول العناية العلاجية والتجديد ✨🧴</h2>
                <p class="card-sub">خطط عناية محددة الأهداف للبشرة والجسم مع تنبيه ذكي لتعارض المكونات وعدّاد التزام أسبوعي</p>
              </div>
            </div>
            <div class="flex-gap">
              <span class="badge badge-mint" id="skincareWeeklyBadge">✨ التزام الأسبوع: 0%</span>
            </div>
          </div>

          <!-- Weekly Consistency Progress Bar -->
          <div class="glass-card-inner mb-12">
            <div class="flex-between mb-8">
              <strong>📊 عداد الالتزام الأسبوعي بالبروتوكول العلاجي</strong>
              <span class="text-gold" id="skincareWeeklyStatsText">0 / 0 تطبيق هذا الأسبوع</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" id="skincareWeeklyBar" style="width:0%"></div>
            </div>
          </div>

          <!-- Smart Ingredient Conflict Alert Banner -->
          <div class="skincare-conflict-banner hidden mb-12" id="skincareConflictBanner" role="alert"></div>

          <!-- Care Plans Tabs + Add Custom Plan -->
          <div class="glass-card-inner mb-12">
            <div class="flex-between mb-8" style="flex-wrap:wrap; gap:8px;">
              <strong>🎯 خطط العناية العلاجية والجمالية</strong>
              <span class="text-muted" style="font-size:0.82rem;">اختاري خطة للتصفية أو أضيفي هدف عناية جديد</span>
            </div>
            <div class="flex-gap mb-12" id="skincarePlansBar"></div>
            <div class="form-row">
              <input type="text" id="newSkincarePlanTitleInput" placeholder="خطة جديدة (مثلاً: نضارة تحت العين، العناية بالشعر...)" />
              <input type="text" id="newSkincarePlanGoalInput" placeholder="الهدف المتوقع من الخطة (اختياري)..." />
              <button type="button" class="btn btn-sm btn-gold" style="flex:0 0 auto;" id="addSkincarePlanBtn">+ خطة جديدة 🎯</button>
            </div>
          </div>

          <!-- Add Therapeutic Product Form -->
          <div class="glass-card-inner mb-12">
            <div class="mb-8"><strong>🧴 إضافة منتج علاجي أو جمالي للبروتوكول</strong></div>
            <div class="form-row mb-8">
              <input type="text" id="skinProdNameInput" placeholder="اسم المنتج (مثلاً: سيروم فيتامين C، كريم ريتينول، زيت بيو أويل)..." />
              <select id="skinProdTypeSelect" style="flex:0.55 1 120px;">
                <option value="سيروم 💧">سيروم 💧</option>
                <option value="كريم 🧴">كريم 🧴</option>
                <option value="مقشر ✨">مقشر ✨</option>
                <option value="زيت 🌿">زيت 🌿</option>
                <option value="مرطب / لوشن 🫧">مرطب / لوشن 🫧</option>
              </select>
              <select id="skinProdPlanSelect" style="flex:0.9 1 170px;"></select>
            </div>
            <div class="form-row">
              <select id="skinProdIngredientSelect" style="flex:1 1 180px;" title="المكون الفعّال للفحص الذكي ضد التعارضات">
                <option value="gentle">🌿 مرطب / مهدئ / زيوت طبيعية (آمن مع الكل)</option>
                <option value="retinol">🌙 ريتينول / ريتينويد (Retinol / Tretinoin)</option>
                <option value="vitc">🍊 فيتامين C (Vitamin C)</option>
                <option value="acids">🧪 أحماض تقشير (AHA / BHA / جليكوليك / ساليسيليك)</option>
                <option value="benzoyl">🛡️ بنزويل بيروكسايد (Benzoyl Peroxide)</option>
                <option value="niacinamide">💎 نياسيناميد / ألفا أربوتين (تفتيح لطيف)</option>
                <option value="exfoliant">✨ مقشر جسم / سنفرة</option>
              </select>
              <select id="skinProdTimingSelect" style="flex:0.8 1 150px;">
                <option value="morning">☀️ صباحي (يومياً)</option>
                <option value="evening">🌙 مسائي (يومياً)</option>
                <option value="both">☀️🌙 صباحي ومسائي</option>
                <option value="twice_weekly">📅 مرتين أسبوعياً (مسائي)</option>
                <option value="thrice_weekly">📅 3 مرات أسبوعياً (مسائي)</option>
                <option value="weekly">📅 مرة أسبوعياً</option>
              </select>
              <button type="button" class="btn btn-mint" style="flex:0 0 auto;" id="addSkinProdBtn">+ إضافة للبروتوكول ✨</button>
            </div>
          </div>

          <!-- Therapeutic Products List -->
          <div id="skincareProductsList" class="bento-grid skincare-products-grid"></div>
        </article>

        <!-- Periodic Renewal & Expiry Countdowns -->
        <article class="glass-card span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">🔄 التجديد الدوري وتواريخ الصلاحية</h2>
              <p class="card-sub">فرشاة الأسنان، إسفنجة المواعين، منتجات البشرة المفتوحة — مع اقتراح الإضافة للمشتريات</p>
            </div>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="renewalNameInput" placeholder="الأداة أو المنتج (مثلاً: فرشاة الأسنان، سيروم فيتامين C)..." />
            <input type="number" id="renewalDaysInput" placeholder="تُجدد كل (يوم)" value="90" style="flex:0.45 1 110px;" />
            <button type="button" class="btn btn-gold" style="flex:0 0 auto;" id="addRenewalBtn">+ إضافة متابعة</button>
          </div>

          <div id="renewalsList" class="bento-grid" style="gap:10px;"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 7: FITNESS, INBODY & APPOINTMENTS ==================== -->
    <section class="section-view" id="tab-fitness">
      <div class="bento-grid">
        <!-- Planfit-Compatible Workouts + Sleep & Steps -->
        <article class="glass-card featured span-5">
          <div class="card-head">
            <div>
              <h2 class="card-title">🧘‍♀️ التمارين (متوافق مع Planfit)</h2>
              <p class="card-sub">مرونة، قوة لطيفة للاستعداد للحمل، ومشي</p>
            </div>
            <a href="https://planfit.ai/" target="_blank" rel="noopener" class="btn btn-sm btn-sky">فتح Planfit ↗</a>
          </div>

          <div id="workoutsList" class="check-list mb-12"></div>

          <div class="glass-card-inner">
            <div class="flex-between mb-8">
              <div class="flex-gap">
                <svg width="26" height="26"><use href="#svg-panda"></use></svg>
                <strong>النوم والخطوات اليومية</strong>
              </div>
            </div>
            <div class="form-row">
              <div>
                <label class="text-muted">ساعات النوم 🌙</label>
                <input type="number" id="sleepHoursInput" step="0.5" min="0" max="16" value="7.5" />
              </div>
              <div>
                <label class="text-muted">الخطوات اليومية 👟</label>
                <input type="number" id="dailyStepsInput" step="100" min="0" value="5000" />
              </div>
            </div>
          </div>
        </article>

        <!-- InBody Log & Interactive Line Chart -->
        <article class="glass-card span-7">
          <div class="card-head">
            <div>
              <h2 class="card-title">📈 سجل قياسات الـ InBody</h2>
              <p class="card-sub">Weight • SMM • Fat Mass • PBF • VFL • BMR</p>
            </div>
            <select id="inbodyMetricSelect" style="width:auto; padding:5px 10px;">
              <option value="weight">الوزن (Weight)</option>
              <option value="smm">كتلة العضلات (SMM)</option>
              <option value="fatMass">كتلة الدهون (Fat Mass)</option>
              <option value="pbf">نسبة الدهون (PBF %)</option>
              <option value="vfl">الدهون الحشوية (VFL)</option>
              <option value="bmr">معدل الأيض (BMR)</option>
            </select>
          </div>

          <div class="chart-box mb-12" id="inbodyChartBox"></div>

          <div class="form-row mb-8">
            <input type="number" step="0.1" id="ibWeight" placeholder="الوزن kg" />
            <input type="number" step="0.1" id="ibSmm" placeholder="العضلات SMM" />
            <input type="number" step="0.1" id="ibFat" placeholder="الدهون Fat" />
            <input type="number" step="0.1" id="ibPbf" placeholder="نسبة PBF%" />
            <input type="number" step="1" id="ibVfl" placeholder="الحشوية VFL" />
            <input type="number" step="1" id="ibBmr" placeholder="الأيض BMR" />
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addInbodyBtn">+ تسجيل قياس InBody جديد</button>
        </article>

        <!-- 3-Color Appointments, Events & Guest Hosting Prep -->
        <article class="glass-card span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">📅 المواعيد والمناسبات واستقبال الضيوف</h2>
              <p class="card-sub">🔵 طبي وInBody • 🍑 بيطري للقطة • 🟡 STEP ومناسبات • 🫖 تحضير استقبال ضيوف</p>
            </div>
            <button type="button" class="btn btn-sm btn-peach" id="quickGuestPrepBtn">🫖 تحضير استقبال ضيوف</button>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="apptTitleInput" placeholder="عنوان الموعد أو المناسبة (مثلاً: استقبال أهلي / صديقاتي)..." />
            <input type="date" id="apptDateInput" />
            <select id="apptCatSelect">
              <option value="medical">🔵 طبي / InBody</option>
              <option value="vet">🍑 بيطري لقطتي</option>
              <option value="event">🟡 STEP / مناسبة سعيدة</option>
              <option value="guests">🫖 تحضير استقبال ضيوف</option>
            </select>
            <input type="text" id="apptPrepInput" placeholder="تجهيزات إضافية مفصولة بفاصلة (اختياري)..." />
            <button type="button" class="btn btn-gold" style="flex:0 0 auto;" id="addApptBtn">+ إضافة موعد</button>
          </div>

          <!-- Guest Hosting Hospitality Type & Majlis Quick Prep Panel -->
          <div id="guestPrepPanel" class="glass-card-inner guest-prep-panel mb-12 hidden">
            <div class="flex-between mb-8">
              <strong>🫖 إعدادات استقبال الضيوف ومجلس الضيوف</strong>
              <span class="badge badge-peach">تُضاف قائمة تجهيز المجلس تلقائياً</span>
            </div>
            <div class="form-row mb-8" style="align-items:center;">
              <span class="text-muted" style="flex:0 0 auto;">نوع الضيافة:</span>
              <div class="flex-gap" id="guestHospitalityPicker">
                <button type="button" class="btn btn-sm active-state" data-hosp-type="طبخ منزلي">🍲 طبخ منزلي</button>
                <button type="button" class="btn btn-sm" data-hosp-type="طلب جاهز">🛵 طلب جاهز</button>
                <button type="button" class="btn btn-sm" data-hosp-type="قهوة وحلى">☕🍰 قهوة وحلى</button>
              </div>
            </div>
            <div class="text-muted" id="guestMajlisPreview" style="font-size:0.82rem;"></div>
          </div>

          <div id="appointmentsList" class="bento-grid" style="gap:10px;"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 8: WARDROBE & MAKEUP SHOPPING/RENEWAL ==================== -->
    <section class="section-view" id="tab-wardrobe">
      <div class="bento-grid">
        <!-- Wardrobe & Makeup Shopping / Renewal Schedule -->
        <article class="glass-card featured span-7">
          <div class="card-head">
            <div>
              <h2 class="card-title">🛍️💄 مواعيد شراء وتجديد الملابس والمكياج</h2>
              <p class="card-sub">تابعي مواعيد تجديد مستحضرات المكياج وشراء احتياجات الملابس والعبايات بالعدّ التنازلي</p>
            </div>
            <span class="badge badge-gold" id="shopRenewCountBadge">0 عنصر قادم</span>
          </div>

          <div class="glass-card-inner mb-12">
            <div class="form-row mb-8">
              <input type="text" id="shopRenewNameInput" placeholder="اسم القطعة أو المنتج (مثلاً: ماسكارا، فاونديشن، عباية، حذاء رياضي...)" />
              <select id="shopRenewCatSelect" style="flex:0.75 1 150px;">
                <option value="مكياج وتجميل">💄 مكياج وتجميل</option>
                <option value="ملابس وعبايات">👗 ملابس وعبايات</option>
                <option value="أحذية وحقائب">👠 أحذية وحقائب</option>
                <option value="عطور وإكسسوارات">🧴 عطور وإكسسوارات</option>
              </select>
            </div>
            <div class="form-row">
              <input type="date" id="shopRenewDateInput" style="flex:0.55 1 135px;" title="موعد الشراء أو التجديد" />
              <input type="text" id="shopRenewNoteInput" placeholder="الميزانية / الماركة / ملاحظة (اختياري)..." />
              <button type="button" class="btn btn-primary" style="flex:0 0 auto;" id="addShopRenewBtn">+ إضافة موعد 🛍️</button>
            </div>
          </div>

          <div class="flex-gap mb-12" id="shopRenewFilterBar">
            <button type="button" class="btn btn-sm active-state" data-shoprenew-filter="all">الكل</button>
            <button type="button" class="btn btn-sm" data-shoprenew-filter="مكياج وتجميل">💄 مكياج</button>
            <button type="button" class="btn btn-sm" data-shoprenew-filter="ملابس وعبايات">👗 ملابس وعبايات</button>
            <button type="button" class="btn btn-sm" data-shoprenew-filter="أحذية وحقائب">👠 أحذية وحقائب</button>
            <button type="button" class="btn btn-sm" data-shoprenew-filter="عطور وإكسسوارات">🧴 عطور وإكسسوارات</button>
          </div>

          <div id="shopRenewGrid" class="bento-grid" style="gap:12px;"></div>
        </article>

        <!-- Closet Audit & Organization Tracker -->
        <article class="glass-card span-5">
          <div class="card-head">
            <div>
              <h2 class="card-title">🧺 متتبع جرد وتنظيم غرفة الملابس</h2>
              <p class="card-sub">سجّلي القطع التي تحتاج غسيل جاف أو تعديل أو تبرع لتبقى غرفتك مرتبة دائماً</p>
            </div>
          </div>

          <div class="glass-card-inner mb-12">
            <div class="form-row mb-8">
              <input type="text" id="auditItemInput" placeholder="اسم القطعة (مثلاً: عباية كريب، بليزر...)" />
              <select id="auditStatusSelect" style="flex:0.65 1 120px;">
                <option value="غسيل جاف">🧼 غسيل جاف</option>
                <option value="تعديل">🧵 تعديل</option>
                <option value="تبرع">🤍 تبرع</option>
              </select>
            </div>
            <div class="form-row">
              <input type="text" id="auditNoteInput" placeholder="ملاحظة سريعة (مثلاً: تقصير الكم، مغسلة الحي...)" />
              <button type="button" class="btn btn-mint" style="flex:0 0 auto;" id="addAuditBtn">+ تسجيل</button>
            </div>
          </div>

          <div class="flex-gap mb-12" id="auditFilterBar">
            <button type="button" class="btn btn-sm active-state" data-audit-filter="all">الكل</button>
            <button type="button" class="btn btn-sm" data-audit-filter="غسيل جاف">🧼 غسيل جاف</button>
            <button type="button" class="btn btn-sm" data-audit-filter="تعديل">🧵 تعديل</button>
            <button type="button" class="btn btn-sm" data-audit-filter="تبرع">🤍 تبرع</button>
          </div>

          <div id="closetAuditList" class="check-list"></div>
        </article>

        <!-- Weekend Bag Packing Checklist -->
        <article class="glass-card featured span-12">
          <div class="card-head">
            <div>
              <h2 class="card-title">🧳 قائمة 'حقيبة الويكند'</h2>
              <p class="card-sub">قائمة تجهيز سريعة قابلة للتعديل والتصفير لأساسيات السفر القصير</p>
            </div>
            <div class="flex-gap">
              <span class="badge badge-mint" id="weekendBagCountBadge">0 / 4 جاهز</span>
              <button type="button" class="btn btn-sm btn-gold" id="resetWeekendBagBtn">🔄 تصفير الحقيبة</button>
            </div>
          </div>

          <div class="form-row mb-12">
            <input type="text" id="weekendBagInput" placeholder="أضيفي غرضاً لحقيبة الويكند (مثلاً: عطر، نظارة شمسية...)" />
            <button type="button" class="btn btn-primary" style="flex:0 0 auto;" id="addWeekendBagBtn">+ إضافة للحقيبة 🧳</button>
          </div>

          <div id="weekendBagList" class="bento-grid" style="gap:10px;"></div>
        </article>
      </div>
    </section>

    <!-- ==================== TAB 9: INSPIRATION VAULT & MY SPOTS ==================== -->
    <section class="section-view" id="tab-vault">
      <div class="bento-grid">
        <!-- Header & Sleek Dual Sub-Tabs -->
        <article class="glass-card featured span-12">
          <div class="flex-between">
            <div>
              <h2 class="card-title">✨📍 خزنة الإلهام وتجارب الأماكن</h2>
              <p class="card-sub">احفظي الروتينات والأفكار الملهمة وقيّمي أفضل المطاعم والمقاهي والأماكن</p>
            </div>
            <div class="subtabs-bar" role="tablist">
              <button type="button" class="seg-btn active" data-vault-subtab="inspiration">✨ خزنة الإلهام والروتينات</button>
              <button type="button" class="seg-btn" data-vault-subtab="spots">📍 دليل وتقييم الأماكن</button>
            </div>
          </div>
        </article>

        <!-- SUB-TAB 1: SAVED INSPIRATION -->
        <div class="span-12 subtab-panel active" id="subtab-inspiration">
          <div class="bento-grid">
            <article class="glass-card span-5">
              <div class="card-head">
                <div>
                  <h3 class="card-title">✨ إضافة فيديو أو روتين ملهم</h3>
                  <p class="card-sub">احفظيه هنا وانقليه لمهام يومك متى قررتِ تطبيقه</p>
                </div>
              </div>
              <div class="check-list">
                <input type="text" id="inspTitleInput" placeholder="عنوان الفيديو أو الروتين..." />
                <input type="text" id="inspUrlInput" placeholder="الرابط (URL) — يوتيوب، تيك توك، إنستغرام..." dir="ltr" />
                <select id="inspCatSelect">
                  <option value="تمرين مرونة">🧘‍♀️ تمرين مرونة</option>
                  <option value="عناية بالبشرة">🌸 عناية بالبشرة</option>
                  <option value="تنسيق ملابس">👗 تنسيق ملابس</option>
                  <option value="وصفة حلى وقهوة">☕🍰 وصفة حلى وقهوة</option>
                  <option value="فكرة لمتجر الشموع">🕯️ فكرة لمتجر الشموع</option>
                </select>
                <button type="button" class="btn btn-primary" id="addInspBtn">+ حفظ في خزنة الإلهام ✨</button>
              </div>
            </article>

            <article class="glass-card span-7">
              <div class="card-head">
                <div>
                  <h3 class="card-title">📚 الروتينات المحفوظة (Saved Inspiration)</h3>
                  <p class="card-sub">اضغطي "نقل إلى مهام اليوم ⚡" أو "أضف للمقاضي 🛒"</p>
                </div>
                <select id="inspFilterSelect" style="width:auto; padding:5px 10px;">
                  <option value="all">الكل</option>
                  <option value="تمرين مرونة">تمرين مرونة</option>
                  <option value="عناية بالبشرة">عناية بالبشرة</option>
                  <option value="تنسيق ملابس">تنسيق ملابس</option>
                  <option value="وصفة حلى وقهوة">وصفة حلى وقهوة</option>
                  <option value="فكرة لمتجر الشموع">فكرة لمتجر الشموع</option>
                </select>
              </div>
              <div id="inspirationVaultList" class="bento-grid" style="gap:12px;"></div>
            </article>
          </div>
        </div>

        <!-- SUB-TAB 2: MY SPOTS & REVIEWS -->
        <div class="span-12 subtab-panel" id="subtab-spots">
          <div class="bento-grid">
            <article class="glass-card span-5">
              <div class="card-head">
                <div>
                  <h3 class="card-title">📍 تسجيل وتقييم مكان جديد</h3>
                  <p class="card-sub">مطاعم، مقاهي، نزهات، وأماكن مناسبة للقطط</p>
                </div>
              </div>
              <div class="check-list">
                <input type="text" id="spotNameInput" placeholder="اسم المطعم، المقهى، أو المكان الترفيهي..." />
                <select id="spotCatSelect">
                  <option value="مطعم">🍽️ مطعم</option>
                  <option value="مقهى">☕ مقهى</option>
                  <option value="نزهة">🌿 نزهة</option>
                  <option value="مكان مناسب للقطط">🐱 مكان مناسب للقطط</option>
                </select>

                <div class="glass-card-inner flex-between">
                  <span class="text-muted">التقييم (نجوم ذهبية):</span>
                  <div class="star-picker" id="spotStarPicker" aria-label="تقييم من 1 إلى 5 نجوم">
                    <button type="button" class="star-btn active" data-star="1">★</button>
                    <button type="button" class="star-btn active" data-star="2">★</button>
                    <button type="button" class="star-btn active" data-star="3">★</button>
                    <button type="button" class="star-btn active" data-star="4">★</button>
                    <button type="button" class="star-btn active" data-star="5">★</button>
                  </div>
                </div>

                <textarea id="spotNoteInput" rows="2" placeholder="أفضل طلب جربته / ملاحظتي..."></textarea>

                <div class="segmented-control" style="width:100%;">
                  <button type="button" class="seg-btn active" style="flex:1;justify-content:center;" data-spot-verdict="return">❤️ يستحق العودة</button>
                  <button type="button" class="seg-btn" style="flex:1;justify-content:center;" data-spot-verdict="once">✨ تجربة لمرة واحدة</button>
                </div>

                <button type="button" class="btn btn-primary" id="addSpotBtn">+ حفظ المكان في الدليل 📍</button>
              </div>
            </article>

            <article class="glass-card span-7">
              <div class="card-head">
                <div>
                  <h3 class="card-title">🌟 دليل وتقييم الأماكن (My Spots & Reviews)</h3>
                  <p class="card-sub">اختاري مكاناً للويكند من الأماكن ذات الـ 5 نجوم</p>
                </div>
                <button type="button" class="btn btn-gold" id="whereToGoBtn">🎲 وين نروح اليوم؟</button>
              </div>

              <div id="whereToGoResult" class="spot-random-banner mb-12 hidden"></div>
              <div id="spotsReviewsList" class="bento-grid" style="gap:12px;"></div>
            </article>
          </div>
        </div>
      </div>
    </section>
  </div>

  <!-- ==================== FLOATING QUICK IDEA BUTTON ==================== -->
  <button type="button" class="fab-idea" id="fabQuickIdea">
    <span>+</span>
    <span>فكرة سريعة</span>
  </button>

  <!-- ==================== MODALS ==================== -->
  <!-- Quick Idea Modal -->
  <div class="modal-backdrop" id="ideaModal">
    <div class="modal-box">
      <div class="card-head">
        <h3 class="card-title">💡 تدوين فكرة سريعة في ثانيتين</h3>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="ideaModal">✕</button>
      </div>
      <div class="form-row mb-12">
        <select id="ideaCategorySelect">
          <option value="متجر">🕯️ متجر الشموع</option>
          <option value="بيت">🏡 بيت</option>
          <option value="صحة">🌸 صحة</option>
          <option value="دراسة">📘 دراسة</option>
          <option value="مانهوا">🌙 مانهوا</option>
        </select>
      </div>
      <textarea id="ideaTextInput" rows="3" placeholder="اكتبي فكرتك العابرة هنا قبل أن تطير..."></textarea>
      <div class="flex-between mt-12">
        <button type="button" class="btn" data-close-modal="ideaModal">إغلاق</button>
        <button type="button" class="btn btn-primary" id="saveIdeaBtn">حفظ الفكرة ✨</button>
      </div>
    </div>
  </div>

  <!-- Random 10-Min Step Modal -->
  <div class="modal-backdrop" id="randomStepModal">
    <div class="modal-box">
      <div class="card-head">
        <h3 class="card-title">🎲 خطوتك السريعة (10 دقائق فقط!)</h3>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="randomStepModal">✕</button>
      </div>
      <div class="glass-card-inner mb-12" style="text-align:center; padding:20px;">
        <p class="text-muted mb-8">لتجاوز الكسل والبدء الآن بدون ضغط:</p>
        <h4 id="randomStepText" style="font-size:1.15rem; margin-bottom:12px;">...</h4>
        <div class="timer-pill" id="randomTimerDisplay" style="display:inline-block; font-size:1.25rem; padding:6px 18px;">10:00</div>
      </div>
      <div class="flex-between">
        <button type="button" class="btn btn-plum" id="rerollStepBtn">🎲 اختيار أخرى</button>
        <button type="button" class="btn btn-primary" id="startRandomTimerBtn">▶️ ابدأي الـ 10 دقائق</button>
      </div>
    </div>
  </div>

  <!-- Sugar Craving Emergency 3-Step Modal -->
  <div class="modal-backdrop" id="sugarModal">
    <div class="modal-box">
      <div class="card-head">
        <div class="card-title-wrap">
          <svg width="36" height="36"><use href="#svg-panda"></use></svg>
          <h3 class="card-title">🍫🐼 خطة طوارئ شهوة السكر</h3>
        </div>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="sugarModal">✕</button>
      </div>
      <div class="check-list mb-12">
        <div class="glass-card-inner">
          <strong>1. كوب ماء بارد + 3 أنفاس عميقة 💧</strong>
          <p class="text-muted">أحياناً العطش أو التوتر يتنكران على شكل رغبة مفاجئة في السكر.</p>
        </div>
        <div class="glass-card-inner">
          <strong>2. تأجيل لطيف لمدة 10 دقائق ⏳</strong>
          <p class="text-muted">قومي بتغيير مكانك أو افتحي فصلاً من المانهوا أو اشربي شاياً دافئاً بالقرفة.</p>
        </div>
        <div class="glass-card-inner">
          <strong>3. بديل ذكي ومُشبع بدون حرمان 🍓</strong>
          <p class="text-muted">إذا استمرت الرغبة: مكعبان شوكولاتة داكنة، تمرة مع زبدة لوز، أو زبادي يوناني بالعسل.</p>
        </div>
      </div>
      <button type="button" class="btn btn-mint" style="width:100%;" data-close-modal="sugarModal">شكراً يا باندا، هدأت الآن 🐼✨</button>
    </div>
  </div>

  <!-- Spending Day Editor Modal -->
  <div class="modal-backdrop" id="spendModal">
    <div class="modal-box">
      <div class="card-head">
        <h3 class="card-title" id="spendModalTitle">تسجيل صرف اليوم</h3>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="spendModal">✕</button>
      </div>
      <label class="text-muted">المبلغ المصروف بالريال السعودي (اكتبي 0 ليوم عدم الصرف 🌿)</label>
      <input type="number" id="spendDayAmountInput" min="0" class="mt-8 mb-12" />
      <div class="flex-between">
        <button type="button" class="btn" data-close-modal="spendModal">إلغاء</button>
        <button type="button" class="btn btn-primary" id="saveSpendDayBtn">حفظ</button>
      </div>
    </div>
  </div>

  <!-- Mood Day Editor Modal -->
  <div class="modal-backdrop" id="moodModal">
    <div class="modal-box">
      <div class="card-head">
        <h3 class="card-title" id="moodModalTitle">تسجيل الحالة المزاجية</h3>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="moodModal">✕</button>
      </div>
      <div class="flex-gap mb-12" id="moodOptionsRow">
        <button type="button" class="btn btn-sm mood-pick" data-mood="😊">😊 سعيدة</button>
        <button type="button" class="btn btn-sm mood-pick" data-mood="😌">😌 هادئة</button>
        <button type="button" class="btn btn-sm mood-pick" data-mood="😴">😴 متعبة</button>
        <button type="button" class="btn btn-sm mood-pick" data-mood="🥺">🥺 حساسة</button>
        <button type="button" class="btn btn-sm mood-pick" data-mood="🔥">🔥 نشيطة</button>
        <button type="button" class="btn btn-sm mood-pick" data-mood="">مسح</button>
      </div>
    </div>
  </div>

  <!-- Cloud Sync & Settings Modal (Firebase-Ready + Full Data Reset) -->
  <div class="modal-backdrop" id="syncModal">
    <div class="modal-box">
      <div class="card-head">
        <h3 class="card-title">⚙️ الإعدادات والمزامنة السحابية</h3>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="syncModal">✕</button>
      </div>
      <div class="glass-card-inner mb-12" id="syncStatusSummary"></div>
      <p class="text-muted mb-8">
        بنية البيانات في AuraFlow مهيأة تلقائياً بمعرّف جهاز وطوابع زمنية وإصدار مخطط (Schema v4) لتدعم الربط السحابي مع <strong>Firebase Firestore</strong> مستقبلاً لاستخدامه على الجوال والكمبيوتر معاً بدون فقدان أي بيانات.
      </p>
      <div class="check-list mb-12">
        <input type="text" id="firebaseProjectIdInput" placeholder="Firebase Project ID (اختياري للربط المستقبلي)" dir="ltr" />
        <input type="text" id="firebaseApiKeyInput" placeholder="Firebase API Key (اختياري)" dir="ltr" />
      </div>
      <div class="flex-between mb-12">
        <button type="button" class="btn btn-sm" id="clearCloudCfgBtn">مسح إعدادات السحابة</button>
        <div class="flex-gap">
          <button type="button" class="btn btn-sm btn-gold" id="modalExportJsonBtn">⬇️ تصدير JSON الآن</button>
          <button type="button" class="btn btn-sm btn-primary" id="saveCloudCfgBtn">حفظ إعدادات السحابة</button>
        </div>
      </div>

      <div class="divider"></div>
      <div class="glass-card-inner flex-between" style="border-color: var(--accent-rose);">
        <div>
          <strong>🗑️ تصفير جميع البيانات</strong>
          <div class="text-muted">مسح كل البيانات المحفوظة والبدء بصفحة نظيفة تماماً</div>
        </div>
        <button type="button" class="btn btn-sm btn-danger-soft" id="resetAllDataBtn">تصفير جميع البيانات 🗑️</button>
      </div>
    </div>
  </div>

  <!-- Cozy 15-Min Warm Break Modal (Mood & Sweet Pairing) -->
  <div class="modal-backdrop" id="cozyBreakModal">
    <div class="modal-box">
      <div class="card-head">
        <div class="card-title-wrap">
          <div class="companion-avatar">
            <svg width="42" height="42"><use href="#svg-panda"></use></svg>
          </div>
          <div>
            <h3 class="card-title">☕🍫 استراحة دافئة (15 دقيقة)</h3>
            <p class="card-sub">جلسة المزاج والحلى مع الباندا المسترخية 🐼</p>
          </div>
        </div>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="cozyBreakModal">✕</button>
      </div>

      <div class="cozy-break-box mb-12">
        <svg width="68" height="68" style="margin-bottom:6px;"><use href="#svg-panda"></use></svg>
        <div id="cozyBreakPairSummary" style="font-weight:700; font-size:1rem; margin-bottom:10px;"></div>
        <div class="timer-pill" id="cozyBreakTimerDisplay" style="display:inline-block; font-size:1.5rem; padding:8px 24px;">15:00</div>
        <p class="text-muted mt-8">تنفّسي بهدوء، استمتعي بمشروبكِ وحلاكِ بدون أي استعجال ✨</p>
      </div>

      <div class="flex-between">
        <button type="button" class="btn btn-sm" id="pauseCozyBreakBtn">⏸️ إيقاف مؤقت</button>
        <button type="button" class="btn btn-primary" id="finishCozyBreakBtn">🐼✨ إنهاء الاستراحة بحب</button>
      </div>
    </div>
  </div>

  <!-- Calm Spiritual Reading Modal (Full Dua / Ziyarah / Supplications) -->
  <div class="modal-backdrop" id="spiritualReaderModal">
    <div class="modal-box spiritual-reader-box">
      <div class="card-head">
        <div>
          <h3 class="card-title" id="readerModalTitle">📖 دعاء اليوم</h3>
          <p class="card-sub" id="readerModalSource">مفاتيح الجنان</p>
        </div>
        <div class="flex-gap">
          <button type="button" class="btn btn-sm" id="readerFontMinusBtn" title="تصغير الخط">A−</button>
          <button type="button" class="btn btn-sm" id="readerFontPlusBtn" title="تكبير الخط">A+</button>
          <button type="button" class="btn btn-icon btn-sm" data-close-modal="spiritualReaderModal">✕</button>
        </div>
      </div>
      <div class="spiritual-reader-content" id="readerModalContent"></div>
      <div class="flex-between mt-12">
        <span class="text-muted" style="font-size:0.82rem;">تقبّل الله أعمالكم ودعاءكم بكل خير وسكينة 🕊️</span>
        <button type="button" class="btn btn-gold" data-close-modal="spiritualReaderModal">إغلاق</button>
      </div>
    </div>
  </div>

  <!-- Smart Task Recurrence Modal (Works for Cleaning, Care, Study, General) -->
  <div class="modal-backdrop" id="smartTaskModal">
    <div class="modal-box">
      <div class="card-head">
        <div>
          <h3 class="card-title">🔄 إضافة مهمة بتكرار مرن أو تحديد ذكي</h3>
          <p class="card-sub">اختاري القسم ونوع التكرار أو دعي التطبيق يختار أنسب يوم بين الأحد والخميس 🤖</p>
        </div>
        <button type="button" class="btn btn-icon btn-sm" data-close-modal="smartTaskModal">✕</button>
      </div>

      <div class="check-list mb-12">
        <div>
          <label class="text-muted">عنوان المهمة</label>
          <input type="text" id="smartTaskTitleInput" class="mt-4" placeholder="مثلاً: ماسك للشعر، مراجعة قواعد STEP، مسح المرايا..." />
        </div>

        <div class="form-row">
          <div>
            <label class="text-muted">القسم</label>
            <select id="smartTaskSectionSelect" class="mt-4">
              <option value="general">✨ مهام عامة</option>
              <option value="cleaning">🏡 تنظيف</option>
              <option value="care">🌸 عناية</option>
              <option value="study">📘 دراسة</option>
            </select>
          </div>
          <div>
            <label class="text-muted">نوع التكرار</label>
            <select id="smartTaskRecurrenceSelect" class="mt-4">
              <option value="once">📌 مرة واحدة</option>
              <option value="daily">☀️ يومي</option>
              <option value="every2days">🔁 كل يومين</option>
              <option value="weekly">📅 أسبوعي (اختيار اليوم)</option>
              <option value="monthly">🗓️ شهري (اختيار يوم الشهر)</option>
              <option value="smart">🤖 تحديد تلقائي ذكي (الأحد - الخميس)</option>
            </select>
          </div>
        </div>

        <!-- Conditional Pickers -->
        <div id="smartTaskWeeklyWrap" class="hidden">
          <label class="text-muted">اختاري يوم الأسبوع</label>
          <select id="smartTaskWeekDaySelect" class="mt-4">
            <option value="0">الأحد</option>
            <option value="1">الإثنين</option>
            <option value="2">الثلاثاء</option>
            <option value="3">الأربعاء</option>
            <option value="4">الخميس</option>
            <option value="5">الجمعة</option>
            <option value="6">السبت</option>
          </select>
        </div>

        <div id="smartTaskMonthlyWrap" class="hidden">
          <label class="text-muted">اختاري يوم الشهر (1 - 31)</label>
          <input type="number" id="smartTaskMonthDayInput" class="mt-4" min="1" max="31" value="1" />
        </div>

        <!-- Smart Auto-Schedule Live Preview -->
        <div id="smartTaskAutoPreview" class="glass-card-inner smart-auto-preview hidden">
          <div class="flex-between">
            <strong>🤖 اقتراح الجدولة الذكية:</strong>
            <span class="badge badge-mint" id="smartAutoDayBadge">--</span>
          </div>
          <p class="text-muted mt-4" id="smartAutoReasonText" style="font-size:0.84rem;"></p>
        </div>
      </div>

      <div class="flex-between">
        <button type="button" class="btn" data-close-modal="smartTaskModal">إلغاء</button>
        <button type="button" class="btn btn-primary" id="saveSmartTaskBtn">+ حفظ وجدولة المهمة ✨</button>
      </div>
    </div>
  </div>

  <script src="./sync.js"></script>
  <script src="./spiritual-data.js"></script>
  <script src="./app.js"></script>
</body>
</html>
```

---

## 2. styles.css

- **المسار:** `styles.css`
- **الوصف:** ملف التنسيقات والتصميم العام
- **عدد الأسطر:** 2999 سطر | **الحجم:** 70.28 KB

```css
/* ==========================================================================
   AuraFlow — Liquid Glass & Bento Grid Personal Dashboard (RTL Arabic)
   Dual Themes: Pastel Panda & Pearl (Default) | Midnight Victorian Glass
   ========================================================================== */

:root {
  /* Fonts */
  --font-sans: 'Tajawal', 'Cairo', system-ui, -apple-system, sans-serif;
  --font-serif: 'Amiri', Georgia, serif;

  /* Radii */
  --radius-xl: 28px;
  --radius-lg: 22px;
  --radius-md: 16px;
  --radius-sm: 12px;
  --radius-pill: 999px;

  /* Transitions */
  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --trans-fast: 180ms var(--ease-spring);
  --trans-med: 320ms var(--ease-spring);

  /* ---- PASTEL PANDA & PEARL (Default Theme) ---- */
  --bg-base: #FDFBF7;
  --bg-mesh:
    radial-gradient(circle at 12% 10%, rgba(252, 238, 233, 0.95) 0%, transparent 46%),
    radial-gradient(circle at 88% 14%, rgba(230, 244, 241, 0.95) 0%, transparent 48%),
    radial-gradient(circle at 78% 82%, rgba(235, 243, 250, 0.95) 0%, transparent 50%),
    radial-gradient(circle at 18% 86%, rgba(252, 238, 233, 0.85) 0%, transparent 46%),
    linear-gradient(135deg, #FDFBF7 0%, #FBF8F3 50%, #F4F9F8 100%);

  --glass-bg: rgba(255, 255, 255, 0.66);
  --glass-bg-strong: rgba(255, 255, 255, 0.82);
  --glass-bg-soft: rgba(255, 255, 255, 0.45);
  --glass-border: rgba(212, 175, 55, 0.32);
  --glass-border-strong: rgba(212, 175, 55, 0.56);
  --glass-specular: inset 0 1.5px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(212, 175, 55, 0.14);
  --glass-shadow: 0 12px 36px -10px rgba(84, 68, 56, 0.10), 0 4px 12px -4px rgba(212, 175, 55, 0.08);
  --glass-shadow-hover: 0 18px 42px -10px rgba(84, 68, 56, 0.14), 0 6px 18px -4px rgba(212, 175, 55, 0.16);

  --text-primary: #2B2630;
  --text-secondary: #5C5363;
  --text-muted: #887E90;

  --gold: #C89F3C;
  --gold-soft: rgba(200, 159, 60, 0.15);
  --accent-peach: #E89A87;
  --accent-peach-soft: rgba(232, 154, 135, 0.18);
  --accent-mint: #5AA897;
  --accent-mint-soft: rgba(90, 168, 151, 0.18);
  --accent-sky: #6599C9;
  --accent-sky-soft: rgba(101, 153, 201, 0.18);
  --accent-plum: #9A77B5;
  --accent-plum-soft: rgba(154, 119, 181, 0.16);
  --accent-rose: #D9778A;
  --accent-rose-soft: rgba(217, 119, 138, 0.16);

  --input-bg: rgba(255, 255, 255, 0.78);
  --input-border: rgba(200, 159, 60, 0.30);
  --pill-bg: rgba(255, 255, 255, 0.65);
  --pill-active-bg: linear-gradient(135deg, #F6E4C5 0%, #FCEEE9 100%);
  --pill-active-text: #3A2C1A;

  --water-bg: linear-gradient(180deg, rgba(235, 243, 250, 0.7) 0%, rgba(205, 232, 248, 0.45) 100%);
  --water-wave-1: rgba(101, 175, 224, 0.65);
  --water-wave-2: rgba(90, 188, 198, 0.55);

  --filigree-opacity: 0;
  --ornament-color: rgba(200, 159, 60, 0.35);

  /* Spending brackets (Pastel) */
  --spend-0: #D8F3EC;
  --spend-1: #E3F2FD;
  --spend-2: #E8F5E9;
  --spend-3: #FFF8E1;
  --spend-4: #FFEBD2;
  --spend-5: #FFD9CE;
  --spend-6: #F8C6D0;
  --spend-7: #E8B4C8;
}

/* ---- MIDNIGHT VICTORIAN GLASS (Dark Theme) ---- */
[data-theme="victorian"] {
  --bg-base: #0F1E2E;
  --bg-mesh:
    radial-gradient(circle at 15% 12%, rgba(26, 17, 34, 0.92) 0%, transparent 48%),
    radial-gradient(circle at 86% 18%, rgba(16, 42, 36, 0.90) 0%, transparent 50%),
    radial-gradient(circle at 75% 84%, rgba(15, 30, 46, 0.95) 0%, transparent 52%),
    radial-gradient(circle at 20% 82%, rgba(36, 20, 48, 0.82) 0%, transparent 48%),
    linear-gradient(145deg, #0D1927 0%, #102A24 48%, #1A1122 100%);

  --glass-bg: rgba(18, 32, 46, 0.64);
  --glass-bg-strong: rgba(20, 36, 52, 0.82);
  --glass-bg-soft: rgba(24, 42, 58, 0.42);
  --glass-border: rgba(212, 175, 55, 0.36);
  --glass-border-strong: rgba(212, 175, 55, 0.68);
  --glass-specular: inset 0 1.5px 0 rgba(246, 224, 156, 0.28), inset 0 -1px 0 rgba(212, 175, 55, 0.16);
  --glass-shadow: 0 14px 40px -10px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(212, 175, 55, 0.08);
  --glass-shadow-hover: 0 20px 48px -10px rgba(0, 0, 0, 0.65), 0 0 22px -6px rgba(212, 175, 55, 0.24);

  --text-primary: #F5EFE2;
  --text-secondary: #CFC5B4;
  --text-muted: #989088;

  --gold: #D4AF37;
  --gold-soft: rgba(212, 175, 55, 0.18);
  --accent-peach: #E8A594;
  --accent-peach-soft: rgba(232, 165, 148, 0.18);
  --accent-mint: #5EC2A8;
  --accent-mint-soft: rgba(94, 194, 168, 0.16);
  --accent-sky: #7EB3E2;
  --accent-sky-soft: rgba(126, 179, 226, 0.18);
  --accent-plum: #C29BE0;
  --accent-plum-soft: rgba(194, 155, 224, 0.18);
  --accent-rose: #E58DA0;
  --accent-rose-soft: rgba(229, 141, 160, 0.18);

  --input-bg: rgba(11, 22, 34, 0.72);
  --input-border: rgba(212, 175, 55, 0.34);
  --pill-bg: rgba(16, 30, 44, 0.65);
  --pill-active-bg: linear-gradient(135deg, rgba(212, 175, 55, 0.30) 0%, rgba(16, 42, 36, 0.75) 100%);
  --pill-active-text: #F9E6AC;

  --water-bg: linear-gradient(180deg, rgba(15, 36, 56, 0.72) 0%, rgba(16, 42, 52, 0.62) 100%);
  --water-wave-1: rgba(74, 154, 196, 0.65);
  --water-wave-2: rgba(68, 168, 154, 0.52);

  --filigree-opacity: 0.14;
  --ornament-color: rgba(212, 175, 55, 0.52);

  /* Spending brackets (Victorian) */
  --spend-0: rgba(94, 194, 168, 0.34);
  --spend-1: rgba(126, 179, 226, 0.30);
  --spend-2: rgba(132, 196, 138, 0.28);
  --spend-3: rgba(212, 175, 55, 0.32);
  --spend-4: rgba(232, 154, 110, 0.34);
  --spend-5: rgba(230, 126, 116, 0.38);
  --spend-6: rgba(214, 102, 134, 0.42);
  --spend-7: rgba(178, 86, 146, 0.48);
}

/* ==========================================================================
   Base Reset & Background Canvas
   ========================================================================== */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
  font-size: 15px;
}

body {
  font-family: var(--font-sans);
  background-color: var(--bg-base);
  background-image: var(--bg-mesh);
  background-attachment: fixed;
  color: var(--text-primary);
  min-height: 100vh;
  line-height: 1.55;
  overflow-x: hidden;
  transition: background-color 420ms ease, color 320ms ease;
  -webkit-font-smoothing: antialiased;
}

/* Victorian Botanical Filigree Background Layer */
.victorian-filigree {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: var(--filigree-opacity);
  transition: opacity 480ms ease;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cg fill='none' stroke='%23D4AF37' stroke-width='0.9'%3E%3Cpath d='M110 10 C130 40 130 70 110 110 C90 70 90 40 110 10 Z'/%3E%3Cpath d='M110 210 C130 180 130 150 110 110 C90 150 90 180 110 210 Z'/%3E%3Cpath d='M10 110 C40 90 70 90 110 110 C70 130 40 130 10 110 Z'/%3E%3Cpath d='M210 110 C180 90 150 90 110 110 C150 130 180 130 210 110 Z'/%3E%3Ccircle cx='110' cy='110' r='16'/%3E%3Ccircle cx='110' cy='110' r='4' fill='%23D4AF37'/%3E%3Cpath d='M36 36 Q65 45 72 72 Q45 65 36 36 Z'/%3E%3Cpath d='M184 36 Q155 45 148 72 Q175 65 184 36 Z'/%3E%3Cpath d='M36 184 Q65 175 72 148 Q45 155 36 184 Z'/%3E%3Cpath d='M184 184 Q155 175 148 148 Q175 155 184 184 Z'/%3E%3C/g%3E%3C/svg%3E");
  background-size: 220px 220px;
}

/* Ambient Liquid Orbs */
.ambient-orbs {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.42;
  animation: floatOrb 18s ease-in-out infinite alternate;
}
.orb-1 { width: 340px; height: 340px; top: -80px; right: -60px; background: var(--accent-peach-soft); }
.orb-2 { width: 380px; height: 380px; bottom: -100px; left: -80px; background: var(--accent-mint-soft); animation-delay: -6s; }
.orb-3 { width: 280px; height: 280px; top: 45%; left: 42%; background: var(--accent-sky-soft); animation-delay: -11s; }

@keyframes floatOrb {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(28px, -24px) scale(1.08); }
}

/* ==========================================================================
   App Shell & Container
   ========================================================================== */
.app-shell {
  position: relative;
  z-index: 1;
  max-width: 1440px;
  margin: 0 auto;
  padding: 18px 20px 104px;
}

/* ==========================================================================
   Liquid Glass Surfaces
   ========================================================================== */
.glass-card {
  position: relative;
  background: var(--glass-bg);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--glass-shadow), var(--glass-specular);
  padding: 20px;
  transition: transform var(--trans-med), box-shadow var(--trans-med), border-color var(--trans-med), background var(--trans-med);
  overflow: hidden;
}

.glass-card:hover {
  border-color: var(--glass-border-strong);
  box-shadow: var(--glass-shadow-hover), var(--glass-specular);
}

.glass-card-inner {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 14px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

/* Victorian Corner Filigree Accent on Featured Cards */
[data-theme="victorian"] .glass-card.featured::before,
[data-theme="victorian"] .glass-card.featured::after {
  content: '✦';
  position: absolute;
  color: var(--gold);
  opacity: 0.55;
  font-size: 11px;
  pointer-events: none;
}
[data-theme="victorian"] .glass-card.featured::before { top: 10px; right: 12px; }
[data-theme="victorian"] .glass-card.featured::after { bottom: 10px; left: 12px; }

/* ==========================================================================
   Smart Header
   ========================================================================== */
.smart-header {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
  padding: 16px 20px;
}

.header-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.brand-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  width: 48px;
  height: 48px;
  border-radius: 15px;
  border: 1.5px solid var(--gold);
  box-shadow: 0 6px 18px rgba(212, 175, 55, 0.24);
  object-fit: cover;
  background: linear-gradient(135deg, #0F1E2E, #1A1122);
}

.brand-title {
  font-family: var(--font-serif);
  font-size: 1.7rem;
  font-weight: 700;
  letter-spacing: 0.3px;
  line-height: 1.1;
  background: linear-gradient(135deg, var(--text-primary) 15%, var(--gold) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-subtitle {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.header-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.header-controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--glass-border);
}

.control-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

/* Segmented Toggle */
.segmented-control {
  display: inline-flex;
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  padding: 3px;
  gap: 3px;
}

.seg-btn {
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 600;
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition: all var(--trans-fast);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.seg-btn.active {
  background: var(--pill-active-bg);
  color: var(--pill-active-text);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

/* ==========================================================================
   Buttons & Pills
   ========================================================================== */
.btn {
  font-family: var(--font-sans);
  font-size: 0.86rem;
  font-weight: 600;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-strong);
  color: var(--text-primary);
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all var(--trans-fast);
  box-shadow: var(--glass-specular);
  text-decoration: none;
  white-space: nowrap;
}

.btn:hover {
  transform: translateY(-1.5px);
  border-color: var(--glass-border-strong);
}

.btn:active {
  transform: translateY(0) scale(0.98);
}

.btn-gold {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.25) 0%, rgba(212, 175, 55, 0.10) 100%);
  border-color: var(--gold);
  color: var(--text-primary);
}

.btn-primary {
  background: linear-gradient(135deg, var(--gold) 0%, #B4892B 100%);
  color: #FFFDF8;
  border-color: transparent;
  box-shadow: 0 6px 16px rgba(200, 159, 60, 0.30);
}

.btn-mint {
  background: var(--accent-mint-soft);
  border-color: rgba(90, 168, 151, 0.45);
  color: var(--text-primary);
}

.btn-peach {
  background: var(--accent-peach-soft);
  border-color: rgba(232, 154, 135, 0.45);
  color: var(--text-primary);
}

.btn-sky {
  background: var(--accent-sky-soft);
  border-color: rgba(101, 153, 201, 0.45);
  color: var(--text-primary);
}

.btn-plum {
  background: var(--accent-plum-soft);
  border-color: rgba(154, 119, 181, 0.45);
  color: var(--text-primary);
}

.btn-sm {
  font-size: 0.78rem;
  padding: 5px 11px;
}

.btn-icon {
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 50%;
}

.btn.active-state {
  background: var(--pill-active-bg);
  border-color: var(--gold);
  color: var(--pill-active-text);
  box-shadow: 0 0 0 3px var(--gold-soft);
}

/* Status Banners (Husband Mode / Mandatory Rest Day) */
.mode-banner {
  display: none;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 18px;
  border-radius: var(--radius-lg);
  margin-bottom: 16px;
  background: linear-gradient(135deg, var(--accent-mint-soft), var(--accent-peach-soft));
  border: 1px solid var(--glass-border-strong);
  backdrop-filter: blur(16px);
  animation: fadeSlideDown 280ms var(--ease-spring);
}

.mode-banner.visible {
  display: flex;
}

.mode-banner-text {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 0.92rem;
}

/* ==========================================================================
   Navigation Tabs (Desktop Glass Bar + Mobile Bottom Nav)
   ========================================================================== */
.nav-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  padding: 6px;
  margin-bottom: 18px;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  box-shadow: var(--glass-shadow), var(--glass-specular);
  scrollbar-width: none;
}
.nav-tabs::-webkit-scrollbar { display: none; }

.nav-tab {
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: 0.86rem;
  font-weight: 600;
  padding: 9px 16px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  transition: all var(--trans-fast);
}

.nav-tab:hover {
  color: var(--text-primary);
  background: var(--glass-bg-soft);
}

.nav-tab.active {
  background: var(--pill-active-bg);
  color: var(--pill-active-text);
  box-shadow: 0 4px 12px rgba(200, 159, 60, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

/* ==========================================================================
   Bento Grid System
   ========================================================================== */
.section-view {
  display: none;
  animation: fadeSlideUp 320ms var(--ease-spring);
}

.section-view.active {
  display: block;
}

.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 16px;
}

.span-12 { grid-column: span 12; }
.span-8  { grid-column: span 8; }
.span-7  { grid-column: span 7; }
.span-6  { grid-column: span 6; }
.span-5  { grid-column: span 5; }
.span-4  { grid-column: span 4; }
.span-3  { grid-column: span 3; }

/* Card Headers */
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.card-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-title {
  font-size: 1.06rem;
  font-weight: 700;
  color: var(--text-primary);
}

.card-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: var(--gold-soft);
  color: var(--text-primary);
  border: 1px solid var(--glass-border);
}

.badge-mint { background: var(--accent-mint-soft); }
.badge-peach { background: var(--accent-peach-soft); }
.badge-sky { background: var(--accent-sky-soft); }
.badge-plum { background: var(--accent-plum-soft); }
.badge-rose { background: var(--accent-rose-soft); }

/* Companion Illustrations */
.companion-avatar {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: 14px;
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3px;
}

.companion-avatar.lg {
  width: 64px;
  height: 64px;
  border-radius: 20px;
}

/* ==========================================================================
   Forms & Inputs
   ========================================================================== */
input[type="text"],
input[type="number"],
input[type="date"],
select,
textarea {
  font-family: var(--font-sans);
  font-size: 0.88rem;
  color: var(--text-primary);
  background: var(--input-bg);
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  padding: 8px 12px;
  outline: none;
  transition: border-color var(--trans-fast), box-shadow var(--trans-fast);
  width: 100%;
}

input:focus, select:focus, textarea:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px var(--gold-soft);
}

.form-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.form-row > * {
  flex: 1 1 120px;
}

/* ==========================================================================
   Progress Rings & Bars
   ========================================================================== */
.ring-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ring-svg {
  transform: rotate(-90deg);
}

.ring-bg {
  fill: none;
  stroke: var(--glass-border);
  stroke-width: 7;
}

.ring-fg {
  fill: none;
  stroke: var(--gold);
  stroke-width: 7;
  stroke-linecap: round;
  transition: stroke-dashoffset 600ms var(--ease-spring);
}

.ring-label {
  position: absolute;
  text-align: center;
  font-weight: 800;
  font-size: 0.98rem;
}

.progress-track {
  width: 100%;
  height: 10px;
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background: linear-gradient(90deg, var(--accent-mint), var(--gold));
  transition: width 500ms var(--ease-spring);
}

/* ==========================================================================
   Goal Cards (4 Core Pillars + 2-Tier System)
   ========================================================================== */
.goal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.goal-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: all var(--trans-fast);
}

.goal-card.done {
  border-color: var(--accent-mint);
  background: linear-gradient(135deg, var(--accent-mint-soft), var(--glass-bg-soft));
}

.goal-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.goal-tier-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.timer-pill {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--gold);
  background: var(--gold-soft);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
}

/* ==========================================================================
   Checklists & Interactive Lists
   ========================================================================== */
.check-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.check-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  transition: all var(--trans-fast);
}

.check-item.checked {
  opacity: 0.72;
  border-color: var(--accent-mint);
}

.check-item.checked .check-text {
  text-decoration: line-through;
  color: var(--text-muted);
}

.check-left {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex: 1;
}

.custom-check {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  border: 1.5px solid var(--gold);
  background: var(--input-bg);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 0.8rem;
  color: #fff;
  transition: all var(--trans-fast);
}

.check-item.checked .custom-check {
  background: var(--accent-mint);
  border-color: var(--accent-mint);
}

/* ==========================================================================
   Glass Sea-Wave Water Tracker (8 Levels)
   ========================================================================== */
.water-vessel {
  position: relative;
  width: 100%;
  height: 175px;
  border-radius: 22px;
  background: var(--water-bg);
  border: 1.5px solid var(--glass-border-strong);
  overflow: hidden;
  box-shadow: inset 0 2px 12px rgba(255, 255, 255, 0.35);
}

.water-level {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 0%;
  background: linear-gradient(180deg, var(--water-wave-1) 0%, var(--water-wave-2) 100%);
  transition: height 650ms var(--ease-spring);
}

.water-level::before,
.water-level::after {
  content: '';
  position: absolute;
  left: -50%;
  width: 200%;
  height: 26px;
  top: -13px;
  border-radius: 45%;
  background: var(--water-wave-1);
  animation: waveSlide 5.5s linear infinite;
}

.water-level::after {
  top: -10px;
  opacity: 0.55;
  background: var(--water-wave-2);
  animation-duration: 7.5s;
  animation-direction: reverse;
}

@keyframes waveSlide {
  0% { transform: translateX(0) rotate(0deg); }
  50% { transform: translateX(12%) rotate(1deg); }
  100% { transform: translateX(0) rotate(0deg); }
}

.water-overlay-info {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.12);
}

.water-cups-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  margin-top: 10px;
}

.water-cup-btn {
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-soft);
  border-radius: 10px;
  padding: 6px 0;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  color: var(--text-secondary);
  transition: all var(--trans-fast);
}

.water-cup-btn.filled {
  background: var(--accent-sky-soft);
  border-color: var(--accent-sky);
  color: var(--text-primary);
}

/* ==========================================================================
   Visual Savings Jar
   ========================================================================== */
.savings-jar-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
}

.savings-jar {
  position: relative;
  width: 82px;
  height: 108px;
  border-radius: 18px 18px 26px 26px;
  border: 2px solid var(--gold);
  background: var(--glass-bg-soft);
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: inset 0 2px 10px rgba(255, 255, 255, 0.4);
}

.savings-jar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 16%;
  right: 16%;
  height: 8px;
  background: var(--gold);
  border-radius: 0 0 6px 6px;
  z-index: 2;
}

.savings-jar-fill {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.78), rgba(200, 148, 36, 0.92));
  transition: height 700ms var(--ease-spring);
}

/* ==========================================================================
   Calendars (Spending Tracker & Feminine Cycle Tracker)
   ========================================================================== */
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
}

.cal-day-head {
  text-align: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-muted);
  padding-bottom: 4px;
}

.cal-cell {
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  position: relative;
  transition: transform var(--trans-fast), border-color var(--trans-fast);
}

.cal-cell:hover {
  transform: scale(1.06);
  border-color: var(--gold);
}

.cal-cell.today {
  box-shadow: 0 0 0 2px var(--gold);
}

.cal-cell.spend-0 { background: var(--spend-0); }
.cal-cell.spend-1 { background: var(--spend-1); }
.cal-cell.spend-2 { background: var(--spend-2); }
.cal-cell.spend-3 { background: var(--spend-3); }
.cal-cell.spend-4 { background: var(--spend-4); }
.cal-cell.spend-5 { background: var(--spend-5); }
.cal-cell.spend-6 { background: var(--spend-6); }
.cal-cell.spend-7 { background: var(--spend-7); }

.cal-cell.cycle-period { background: var(--accent-rose-soft); border-color: var(--accent-rose); }
.cal-cell.cycle-fertile { background: var(--accent-mint-soft); border-color: var(--accent-mint); }
.cal-cell.cycle-ovulation { background: var(--gold-soft); border-color: var(--gold); }

.cal-sub {
  font-size: 0.62rem;
  font-weight: 600;
  opacity: 0.85;
}

.legend-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.legend-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.7rem;
  padding: 3px 8px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-soft);
}

.legend-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

/* ==========================================================================
   Room Cleaning Schedule (Sun-Wed)
   ========================================================================== */
.room-days-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.room-day-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.room-day-card.today-highlight {
  border-color: var(--gold);
  box-shadow: 0 0 0 2px var(--gold-soft);
}

/* ==========================================================================
   Charts (InBody SVG Chart)
   ========================================================================== */
.chart-box {
  width: 100%;
  min-height: 195px;
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 12px;
  position: relative;
}

/* ==========================================================================
   Appointments 3-Color Cards
   ========================================================================== */
.appt-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-md);
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-right-width: 4px;
}

.appt-item.cat-medical { border-right-color: var(--accent-sky); }
.appt-item.cat-vet     { border-right-color: var(--accent-peach); }
.appt-item.cat-event   { border-right-color: var(--gold); }

/* ==========================================================================
   Google AI Mode Bar
   ========================================================================== */
.ai-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  background: linear-gradient(135deg, var(--glass-bg-strong), var(--gold-soft));
}

/* ==========================================================================
   Floating Quick Idea Button (FAB)
   ========================================================================== */
.fab-idea {
  position: fixed;
  bottom: 24px;
  left: 24px;
  z-index: 60;
  border: 1.5px solid var(--gold);
  background: linear-gradient(135deg, var(--gold) 0%, #B4892B 100%);
  color: #FFFDF8;
  font-family: var(--font-sans);
  font-weight: 700;
  font-size: 0.9rem;
  padding: 12px 18px;
  border-radius: var(--radius-pill);
  box-shadow: 0 12px 30px rgba(200, 159, 60, 0.42);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: transform var(--trans-fast), box-shadow var(--trans-fast);
}

.fab-idea:hover {
  transform: translateY(-3px) scale(1.03);
  box-shadow: 0 16px 36px rgba(200, 159, 60, 0.52);
}

/* ==========================================================================
   Modals & Toasts
   ========================================================================== */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 16, 26, 0.52);
  backdrop-filter: blur(8px);
  z-index: 90;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.modal-backdrop.open {
  display: flex;
  animation: fadeIn 200ms ease;
}

.modal-box {
  width: 100%;
  max-width: 520px;
  max-height: 88vh;
  overflow-y: auto;
  background: var(--glass-bg-strong);
  backdrop-filter: blur(26px);
  border: 1.5px solid var(--glass-border-strong);
  border-radius: var(--radius-xl);
  padding: 22px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
  animation: scaleIn 240ms var(--ease-spring);
}

.toast-stack {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 120;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.toast {
  background: var(--glass-bg-strong);
  backdrop-filter: blur(20px);
  border: 1px solid var(--gold);
  color: var(--text-primary);
  padding: 10px 18px;
  border-radius: var(--radius-pill);
  font-size: 0.88rem;
  font-weight: 600;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
  animation: fadeSlideDown 240ms var(--ease-spring);
}

/* ==========================================================================
   Twinkling Star Celebration Effect
   ========================================================================== */
.sparkle-particle {
  position: fixed;
  pointer-events: none;
  z-index: 150;
  font-size: 16px;
  animation: sparkleBurst 950ms var(--ease-spring) forwards;
}

@keyframes sparkleBurst {
  0%   { opacity: 1; transform: translate(0, 0) scale(0.5) rotate(0deg); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.25) rotate(140deg); }
}

/* ==========================================================================
   Husband Mode & Rest Day Soft Filtering
   ========================================================================== */
body.husband-mode .work-only {
  display: none !important;
}

body.rest-day-mode .rest-deferrable {
  opacity: 0.45;
  filter: saturate(0.6);
  pointer-events: auto;
}

.husband-only {
  display: none;
}

body.husband-mode .husband-only {
  display: block;
}

/* Utility */
.mt-8  { margin-top: 8px; }
.mt-12 { margin-top: 12px; }
.mt-16 { margin-top: 16px; }
.mb-8  { margin-bottom: 8px; }
.mb-12 { margin-bottom: 12px; }
.flex-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.flex-gap { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.text-muted { color: var(--text-muted); font-size: 0.82rem; }
.text-gold { color: var(--gold); font-weight: 700; }
.divider { height: 1px; background: var(--glass-border); margin: 12px 0; }
.hidden { display: none !important; }

/* Animations */
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeSlideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
}

/* ==========================================================================
   Inspiration Vault & My Spots Reviews (Star Ratings & Bento Cards)
   ========================================================================== */
.subtabs-bar {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  padding: 4px;
}

.subtab-panel {
  display: none;
  animation: fadeSlideUp 260ms var(--ease-spring);
}
.subtab-panel.active {
  display: block;
}

.star-picker {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  direction: ltr;
}

.star-btn {
  background: none;
  border: none;
  font-size: 1.45rem;
  line-height: 1;
  color: var(--glass-border-strong);
  cursor: pointer;
  transition: transform var(--trans-fast), color var(--trans-fast);
  padding: 2px;
}

.star-btn:hover {
  transform: scale(1.18);
}

.star-btn.active {
  color: #D4AF37;
  text-shadow: 0 0 10px rgba(212, 175, 55, 0.45);
}

.stars-display {
  color: #D4AF37;
  letter-spacing: 1px;
  font-size: 0.95rem;
}

.vault-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 15px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  transition: transform var(--trans-fast), border-color var(--trans-fast);
}

.vault-card:hover {
  transform: translateY(-2px);
  border-color: var(--glass-border-strong);
}

.vault-link {
  color: var(--accent-sky);
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  word-break: break-all;
}

.vault-link:hover {
  text-decoration: underline;
}

.spot-random-banner {
  background: linear-gradient(135deg, var(--gold-soft), var(--accent-peach-soft));
  border: 1.5px solid var(--gold);
  border-radius: var(--radius-lg);
  padding: 14px 16px;
  animation: scaleIn 260ms var(--ease-spring);
}

.backup-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 6px;
  border-radius: var(--radius-pill);
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
}

.sync-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-mint);
  display: inline-block;
  box-shadow: 0 0 8px var(--accent-mint);
}

/* ==========================================================================
   Picky Eater Profile (4-List Bento Sub-Grid) & Wardrobe Planner
   ========================================================================== */
.picky-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.picky-box {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-right-width: 4px;
  border-radius: var(--radius-lg);
  padding: 14px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.picky-disliked  { border-right-color: var(--accent-rose); }
.picky-addicted  { border-right-color: var(--accent-peach); }
.picky-challenge { border-right-color: var(--gold); }
.picky-safe      { border-right-color: var(--accent-sky); }

.picky-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  font-size: 0.82rem;
  font-weight: 600;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-strong);
  color: var(--text-primary);
  transition: transform var(--trans-fast), border-color var(--trans-fast);
}

.picky-chip:hover {
  transform: translateY(-1px);
  border-color: var(--glass-border-strong);
}

.picky-chip button {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.8rem;
  line-height: 1;
  padding: 0 2px;
}

.picky-chip button:hover {
  color: var(--accent-rose);
}

.picky-challenge-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 9px 12px;
  border-radius: var(--radius-md);
  background: var(--glass-bg-strong);
  border: 1px solid var(--glass-border);
  transition: border-color var(--trans-fast), opacity var(--trans-fast);
}

.picky-challenge-item.tried {
  border-color: var(--accent-mint);
  background: var(--accent-mint-soft);
}

.outfit-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-top: 3px solid var(--gold);
  border-radius: var(--radius-lg);
  padding: 15px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  transition: transform var(--trans-fast), border-color var(--trans-fast), box-shadow var(--trans-fast);
}

.outfit-card:hover {
  transform: translateY(-2px);
  border-color: var(--glass-border-strong);
  box-shadow: var(--glass-shadow);
}

.outfit-card.occ-home      { border-top-color: var(--accent-mint); }
.outfit-card.occ-weekend   { border-top-color: var(--accent-peach); }
.outfit-card.occ-event     { border-top-color: var(--gold); }
.outfit-card.occ-interview { border-top-color: var(--accent-sky); }

/* ==========================================================================
   Focus Mode (Hide Completed Tasks & Secondary Sections)
   ========================================================================== */
body.focus-mode .check-item.checked,
body.focus-mode .goal-card.done,
body.focus-mode .picky-challenge-item.tried,
body.focus-mode .focus-secondary {
  display: none !important;
}

.btn-danger-soft {
  background: var(--accent-rose-soft);
  border-color: var(--accent-rose);
  color: var(--text-primary);
}
.btn-danger-soft:hover {
  background: var(--accent-rose);
  color: #fff;
}

/* ==========================================================================
   Reverse Tamara (4-Month Pre-Saving) Cards
   ========================================================================== */
.tamara-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color var(--trans-fast), box-shadow var(--trans-fast);
}

.tamara-card.completed {
  border-color: var(--gold);
  box-shadow: 0 0 0 2px var(--gold-soft);
}

.tamara-months-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.tamara-month-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 10px 6px;
  border-radius: var(--radius-md);
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-strong);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--trans-fast);
}

.tamara-month-btn:hover {
  transform: translateY(-2px);
  border-color: var(--gold);
}

.tamara-month-btn.paid {
  background: var(--accent-mint-soft);
  border-color: var(--accent-mint);
  color: var(--text-primary);
}

.tamara-ready-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  background: linear-gradient(135deg, var(--gold-soft), var(--accent-mint-soft));
  border: 1.5px solid var(--gold);
  color: var(--text-primary);
  font-weight: 700;
  font-size: 0.86rem;
  animation: scaleIn 260ms var(--ease-spring);
}

/* ==========================================================================
   Smart Hydration Tracker Presets & Goal Controls
   ========================================================================== */
.hydration-presets-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
}

.hydration-preset-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 8px 10px;
  border-radius: var(--radius-md);
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-soft);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--trans-fast);
}

.hydration-preset-btn:hover {
  transform: translateY(-1px);
  border-color: var(--accent-sky);
  background: var(--accent-sky-soft);
}

/* ==========================================================================
   Pour-Over Coffee & Tea Corner + Cozy 15-Min Break
   ========================================================================== */
.pour-stages-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.pour-stage {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 10px;
  text-align: center;
  transition: all var(--trans-fast);
}

.pour-stage.active-stage {
  border-color: var(--gold);
  background: var(--gold-soft);
  transform: translateY(-2px);
}

.pour-stage.done-stage {
  border-color: var(--accent-mint);
  background: var(--accent-mint-soft);
}

.cozy-break-box {
  background: linear-gradient(135deg, var(--gold-soft), var(--accent-peach-soft));
  border: 1.5px solid var(--gold);
  border-radius: var(--radius-lg);
  padding: 18px;
  text-align: center;
}

/* ==========================================================================
   Plants (Bamboo) & Fish Nature Cards
   ========================================================================== */
.nature-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-right-width: 4px;
  border-right-color: var(--accent-mint);
  border-radius: var(--radius-lg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nature-card.fish-card {
  border-right-color: var(--accent-sky);
}

/* ==========================================================================
   Sourdough Bakery, Dough Timer, Protein & Pantry Inventory Module
   ========================================================================== */
.sp-card-head {
  flex-wrap: wrap;
  gap: 12px;
}

.sp-tab-panel {
  display: none;
  animation: fadeSlideIn 240ms var(--ease-spring);
}

.sp-tab-panel.active {
  display: block;
}

@keyframes fadeSlideIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.sp-bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 14px;
}

.sp-box {
  padding: 16px;
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
}

.sp-starter-box {
  grid-column: span 6;
}

.sp-dough-box {
  grid-column: span 6;
}

.sp-protein-box {
  grid-column: span 5;
}

.sp-recipes-box {
  grid-column: span 7;
}

.sp-box-title {
  font-size: 1.02rem;
  color: var(--text-primary);
}

/* Starter Location Toggle */
.sp-location-toggle {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.sp-loc-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 11px 14px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--glass-border);
  background: var(--glass-bg-soft);
  color: var(--text-primary);
  font-family: var(--font-sans);
  cursor: pointer;
  transition: all var(--trans-fast);
  text-align: right;
}

.sp-loc-btn span {
  font-weight: 700;
  font-size: 0.92rem;
}

.sp-loc-btn small {
  color: var(--text-muted);
  font-size: 0.78rem;
}

.sp-loc-btn:hover {
  border-color: var(--gold);
  transform: translateY(-1px);
}

.sp-loc-btn.active {
  border-color: var(--gold);
  background: linear-gradient(135deg, var(--gold-soft), var(--accent-sky-soft));
  box-shadow: var(--glass-specular);
}

.sp-counter-interval {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  background: var(--glass-bg-soft);
  border: 1px dashed var(--glass-border);
}

.sp-feed-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--gold-soft), var(--glass-bg-strong));
  border: 1px solid var(--glass-border-strong);
}

.sp-feed-times {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.88rem;
}

.sp-feed-now-btn {
  font-weight: 700;
  padding: 10px 18px;
  white-space: nowrap;
}

.sp-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.sp-meta-field {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 10px 12px;
}

.sp-meta-field label {
  display: block;
  font-size: 0.82rem;
  margin-bottom: 6px;
}

.sp-ratio-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sp-ratio-pills .btn {
  padding: 4px 9px;
  font-size: 0.76rem;
}

.sp-ratio-pills .btn.active-ratio {
  background: var(--gold-soft);
  border-color: var(--gold);
  color: var(--text-primary);
}

.sp-discard-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sp-discard-row input {
  width: 74px;
  text-align: center;
  flex: 1 1 60px;
}

/* Dough Stage Tracker */
.dough-stages-bar {
  display: flex;
  align-items: stretch;
  gap: 6px;
}

.dough-stage-step {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 10px 6px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--glass-border);
  background: var(--glass-bg-soft);
  color: var(--text-primary);
  font-family: var(--font-sans);
  cursor: pointer;
  transition: all var(--trans-fast);
  text-align: center;
}

.dough-stage-step .dough-step-icon {
  font-size: 1.2rem;
}

.dough-stage-step strong {
  font-size: 0.78rem;
  line-height: 1.25;
}

.dough-stage-step small {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.dough-stage-step:hover {
  border-color: var(--gold);
  transform: translateY(-2px);
}

.dough-stage-step.active {
  border-color: var(--gold);
  background: linear-gradient(135deg, var(--gold-soft), var(--accent-peach-soft));
  box-shadow: var(--glass-specular);
  transform: translateY(-2px);
}

.dough-stage-step.completed {
  border-color: var(--accent-mint);
  background: var(--accent-mint-soft);
}

.dough-arrow {
  display: flex;
  align-items: center;
  color: var(--text-muted);
  font-weight: 700;
  font-size: 0.95rem;
  user-select: none;
}

.dough-timer-panel {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 14px;
  margin-top: auto;
}

.dough-timer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 10px;
}

.dough-timer-clock {
  font-size: 1.85rem;
  font-weight: 800;
  letter-spacing: 1px;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.dough-timer-clock.running {
  color: var(--gold);
}

.dough-duration-edit {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dough-progress-track {
  width: 100%;
  height: 8px;
  border-radius: var(--radius-pill);
  background: var(--glass-bg-strong);
  border: 1px solid var(--glass-border);
  overflow: hidden;
}

.dough-progress-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background: linear-gradient(90deg, var(--accent-peach), var(--gold), var(--accent-mint));
  transition: width 350ms linear;
}

/* Protein Scoop Quick Buttons */
.protein-quick-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.protein-quick-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--glass-border);
  background: var(--glass-bg-soft);
  color: var(--text-primary);
  font-family: var(--font-sans);
  cursor: pointer;
  transition: all var(--trans-fast);
  text-align: center;
}

.protein-quick-btn span {
  font-size: 1.35rem;
}

.protein-quick-btn strong {
  font-size: 0.82rem;
}

.protein-quick-btn small {
  font-size: 0.72rem;
  color: var(--accent-mint);
  font-weight: 700;
}

.protein-quick-btn:hover {
  border-color: var(--accent-mint);
  background: var(--accent-mint-soft);
  transform: translateY(-2px);
}

.protein-log-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: var(--radius-pill);
  background: var(--accent-mint-soft);
  border: 1px solid var(--accent-mint);
  color: var(--text-primary);
  font-size: 0.78rem;
  font-weight: 600;
}

.protein-log-chip button {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0 2px;
  font-size: 0.8rem;
}

.protein-log-chip button:hover {
  color: var(--accent-rose);
}

/* Sourdough & Protein Recipe Book */
.sp-recipes-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 250px;
  overflow-y: auto;
}

.sp-recipe-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  transition: border-color var(--trans-fast);
}

.sp-recipe-item:hover {
  border-color: var(--gold);
}

.sp-recipe-ingredients {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-top: 4px;
  line-height: 1.45;
}

/* Pantry Inventory Tab */
.pantry-toolbar {
  padding: 14px 16px;
  border-radius: var(--radius-lg);
}

.pantry-toolbar-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.pantry-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.pantry-cat-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color var(--trans-fast);
}

.pantry-cat-card:hover {
  border-color: var(--glass-border-strong);
}

.pantry-cat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.pantry-cat-title {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-primary);
}

.pantry-items-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: 270px;
  overflow-y: auto;
}

.pantry-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--glass-bg-strong);
  border: 1px solid var(--glass-border);
  border-right-width: 3px;
  transition: all var(--trans-fast);
}

.pantry-item-row.status-available {
  border-right-color: var(--accent-mint);
}

.pantry-item-row.status-low {
  border-right-color: var(--gold);
}

.pantry-item-row.status-out {
  border-right-color: var(--accent-rose);
  opacity: 0.88;
}

.pantry-item-name {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-primary);
  word-break: break-word;
}

.pantry-status-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.pantry-status-btn {
  padding: 4px 8px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-soft);
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--trans-fast);
  white-space: nowrap;
}

.pantry-status-btn:hover {
  transform: translateY(-1px);
  border-color: var(--gold);
}

.pantry-status-btn.active-available {
  background: var(--accent-mint-soft);
  border-color: var(--accent-mint);
  color: var(--text-primary);
}

.pantry-status-btn.active-low {
  background: var(--gold-soft);
  border-color: var(--gold);
  color: var(--text-primary);
}

.pantry-status-btn.active-out {
  background: var(--accent-rose-soft);
  border-color: var(--accent-rose);
  color: var(--text-primary);
}

/* ==========================================================================
   Responsive Design (Tablet & Mobile)
   ========================================================================== */
@media (max-width: 1080px) {
  .span-8, .span-7, .span-6, .span-5, .span-4, .span-3 {
    grid-column: span 6;
  }
  .room-days-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .picky-grid {
    grid-template-columns: 1fr;
  }
  .sp-starter-box,
  .sp-dough-box,
  .sp-protein-box,
  .sp-recipes-box {
    grid-column: span 12;
  }
  .pantry-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  html { font-size: 14px; }
  .app-shell { padding: 12px 12px 104px; }
  .span-12, .span-8, .span-7, .span-6, .span-5, .span-4, .span-3 {
    grid-column: span 12;
  }
  .goal-grid {
    grid-template-columns: 1fr;
  }
  .room-days-grid {
    grid-template-columns: 1fr;
  }
  .picky-grid {
    grid-template-columns: 1fr;
  }
  .sp-meta-grid,
  .sp-location-toggle {
    grid-template-columns: 1fr;
  }
  .dough-stages-bar {
    flex-wrap: wrap;
  }
  .dough-arrow {
    display: none;
  }
  .dough-stage-step {
    flex: 1 1 44%;
  }
  .protein-quick-grid {
    grid-template-columns: 1fr;
  }
  .pantry-item-row {
    flex-direction: column;
    align-items: stretch;
  }
  .pantry-status-group {
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  .tamara-months-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pour-stages-grid {
    grid-template-columns: 1fr;
  }
  .fab-idea {
    bottom: 18px;
    left: 16px;
    padding: 11px 15px;
  }
  .header-top-row {
    flex-direction: column;
    align-items: flex-start;
  }
  .water-cups-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}


/* ==========================================================================
   TRIPLE DATE SYSTEM (Gregorian + Umm al-Qura + Ja'fari)
   ========================================================================== */
.triple-date-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 14px 0 12px;
}

.date-pill {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
  transition: border-color var(--trans-fast), transform var(--trans-fast), background var(--trans-fast);
}

.date-pill:hover {
  border-color: var(--glass-border-strong);
}

.date-pill-greg {
  border-right: 3px solid var(--accent-sky);
}

.date-pill-umalqura {
  border-right: 3px solid var(--accent-mint);
}

.date-pill-jafari {
  border-right: 3px solid var(--gold);
}

.date-pill-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  color: var(--text-muted);
}

.date-pill-icon {
  font-size: 0.95rem;
}

.date-pill-val {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-primary);
}

.date-pill-jafari-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.jafari-adjust-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--pill-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  padding: 2px 4px;
}

.btn-mini-adj {
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition: background var(--trans-fast), color var(--trans-fast);
}

.btn-mini-adj:hover {
  background: var(--gold-soft);
  color: var(--gold);
}

.jafari-offset-badge {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--gold);
  min-width: 20px;
  text-align: center;
}

/* ==========================================================================
   SPIRITUAL DAILY CARD & 3 RELIGIOUS OCCASION VISUAL STATES
   ========================================================================== */
.spiritual-card {
  transition: border-color 420ms ease, box-shadow 420ms ease, background 420ms ease;
}

.spiritual-emblem {
  width: 44px;
  height: 44px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.45rem;
  background: var(--gold-soft);
  border: 1px solid var(--glass-border);
  flex-shrink: 0;
}

.spiritual-occasion-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  margin-bottom: 14px;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-soft);
}

.occasion-banner-icon {
  font-size: 1.55rem;
  flex-shrink: 0;
}

.occasion-banner-body strong {
  display: block;
  font-size: 0.96rem;
  margin-bottom: 2px;
}

.occasion-banner-body p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

/* State 1: Joy / Birthdays / Eids (Golden Celebratory Touch) */
.spiritual-card[data-occasion="joy"] {
  border-color: rgba(212, 175, 55, 0.72);
  box-shadow:
    0 14px 40px -10px rgba(212, 175, 55, 0.24),
    0 0 24px -6px rgba(212, 175, 55, 0.28),
    var(--glass-specular);
}

.spiritual-card[data-occasion="joy"] .spiritual-occasion-banner {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.22) 0%, rgba(252, 238, 212, 0.36) 100%);
  border-color: rgba(212, 175, 55, 0.58);
}

[data-theme="victorian"] .spiritual-card[data-occasion="joy"] .spiritual-occasion-banner {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.24) 0%, rgba(44, 34, 16, 0.55) 100%);
}

/* State 2: Mourning / Martyrdoms (Calm, Dignified, Suppresses Celebratory Animations) */
.spiritual-card[data-occasion="mourning"] {
  border-color: rgba(120, 126, 138, 0.45);
  background: linear-gradient(155deg, rgba(235, 236, 240, 0.72) 0%, rgba(224, 226, 232, 0.62) 100%);
}

[data-theme="victorian"] .spiritual-card[data-occasion="mourning"] {
  background: linear-gradient(155deg, rgba(20, 24, 32, 0.78) 0%, rgba(28, 32, 42, 0.72) 100%);
  border-color: rgba(160, 168, 182, 0.32);
}

.spiritual-card[data-occasion="mourning"] .spiritual-emblem {
  background: rgba(90, 96, 108, 0.16);
  border-color: rgba(120, 126, 138, 0.35);
}

.spiritual-card[data-occasion="mourning"] .spiritual-occasion-banner {
  background: rgba(70, 74, 84, 0.12);
  border-color: rgba(110, 116, 128, 0.38);
}

[data-theme="victorian"] .spiritual-card[data-occasion="mourning"] .spiritual-occasion-banner {
  background: rgba(12, 14, 20, 0.55);
  border-color: rgba(160, 168, 182, 0.28);
}

/* Global calm mode on mourning days: pause ambient floating orbs & hide sparkles */
html[data-occasion-mood="mourning"] .orb {
  animation-play-state: paused !important;
  opacity: 0.18;
}

html[data-occasion-mood="mourning"] .sparkle-particle {
  display: none !important;
}

/* State 3: Special Recommended Days (Soft Emerald/Mint Reminder) */
.spiritual-card[data-occasion="special"] {
  border-color: rgba(90, 168, 151, 0.55);
}

.spiritual-card[data-occasion="special"] .spiritual-occasion-banner {
  background: linear-gradient(135deg, var(--accent-mint-soft) 0%, var(--glass-bg-soft) 100%);
  border-color: rgba(90, 168, 151, 0.45);
}

/* 4-Tile Bento Grid inside Spiritual Card */
.spiritual-bento-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.spiritual-tile {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 185px;
}

.spiritual-tile-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 0.78rem;
}

.spiritual-tile-tag {
  font-weight: 800;
  color: var(--gold);
}

.spiritual-tile-title {
  font-size: 0.96rem;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1.35;
}

.spiritual-excerpt {
  font-family: var(--font-serif);
  font-size: 0.94rem;
  line-height: 1.7;
  color: var(--text-secondary);
  flex: 1;
}

.spiritual-read-btn {
  width: 100%;
  justify-content: center;
  margin-top: auto;
}

/* Interactive Tasbih Counter */
.tasbih-dhikr-text {
  font-family: var(--font-serif);
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
  padding: 6px 8px;
  border-radius: var(--radius-sm);
  background: var(--gold-soft);
  border: 1px solid var(--glass-border);
}

.tasbih-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
}

.tasbih-tap-btn {
  flex: 1;
  justify-content: space-between;
  padding: 8px 14px;
  font-size: 0.92rem;
  transition: transform 90ms ease;
}

.tasbih-tap-btn:active {
  transform: scale(0.96);
}

/* Extra Deeds List */
.extra-deeds-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: 185px;
  overflow-y: auto;
}

.extra-deed-item {
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.extra-deed-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 0.84rem;
  font-weight: 700;
}

.extra-deed-desc {
  font-size: 0.76rem;
  color: var(--text-muted);
  line-height: 1.4;
}

/* Calm Spiritual Reader Modal */
.spiritual-reader-box {
  max-width: 680px !important;
  width: 94%;
}

.spiritual-reader-content {
  font-family: var(--font-serif);
  font-size: 1.18rem;
  line-height: 2.15;
  color: var(--text-primary);
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 20px 22px;
  max-height: 60vh;
  overflow-y: auto;
  white-space: pre-line;
  text-align: justify;
}

/* ==========================================================================
   SMART TASK RECURRENCE & HUSBAND DAYS BAR
   ========================================================================== */
.husband-days-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.husband-days-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.day-chip-btn {
  padding: 5px 11px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--glass-border);
  background: var(--pill-bg);
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--trans-fast);
}

.day-chip-btn.active {
  background: var(--accent-peach-soft);
  border-color: var(--accent-peach);
  color: var(--text-primary);
}

.smart-auto-preview {
  border-color: var(--accent-mint);
  background: linear-gradient(135deg, var(--accent-mint-soft) 0%, var(--glass-bg-soft) 100%);
}

.smart-task-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.mt-4 {
  margin-top: 4px;
}

/* Responsive Breakpoints for Triple Date & Spiritual Bento */
@media (max-width: 1100px) {
  .spiritual-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .triple-date-strip {
    grid-template-columns: 1fr;
  }
  .spiritual-bento-grid {
    grid-template-columns: 1fr;
  }
}


/* ==========================================================================
   PICKY PRODUCE CHALLENGE, GUEST HOSTING PREP & SHOPPING RENEWAL
   ========================================================================== */
.picky-produce {
  border-color: rgba(90, 168, 151, 0.45);
  background: linear-gradient(135deg, var(--accent-mint-soft) 0%, var(--glass-bg-soft) 100%);
}

.guest-prep-panel {
  border-color: var(--accent-peach);
  background: linear-gradient(135deg, var(--accent-peach-soft) 0%, var(--glass-bg-soft) 100%);
}

.appt-item.cat-guests {
  border-right: 4px solid var(--accent-peach);
  background: linear-gradient(135deg, var(--accent-peach-soft) 0%, var(--glass-bg-soft) 100%);
}

.shop-renew-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform var(--trans-fast), border-color var(--trans-fast), opacity var(--trans-fast);
}

.shop-renew-card:hover {
  border-color: var(--glass-border-strong);
  transform: translateY(-2px);
}

.shop-renew-card.purchased {
  opacity: 0.72;
  border-color: var(--accent-mint);
}

.shop-renew-card.due-soon {
  border-color: var(--gold);
  box-shadow: 0 0 16px -6px rgba(212, 175, 55, 0.25);
}

/* ==========================================================================
   ART & DIY CRAFTS STUDIO (PASSION REVIVAL)
   ========================================================================== */
.studio-emblem,
.skincare-emblem {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: grid;
  place-items: center;
  font-size: 1.4rem;
  flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-plum-soft) 0%, var(--accent-peach-soft) 100%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-specular);
}

.skincare-emblem {
  background: linear-gradient(135deg, var(--accent-mint-soft) 0%, var(--accent-rose-soft) 100%);
}

.art-studio-grid {
  gap: 14px;
}

.art-warmup-panel {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(145deg, var(--accent-plum-soft) 0%, var(--glass-bg-soft) 100%);
  border-color: var(--glass-border-strong);
}

.art-challenge-box {
  background: var(--glass-bg);
  border: 1px dashed var(--glass-border-strong);
  border-radius: var(--radius-md);
  padding: 14px;
}

.art-challenge-text {
  font-weight: 700;
  font-size: 0.96rem;
  line-height: 1.6;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.art-challenge-tip {
  font-size: 0.8rem;
  line-height: 1.5;
}

.art-timer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
}

.art-projects-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
}

.art-project-item {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 12px 14px;
  transition: transform var(--trans-fast), border-color var(--trans-fast);
}

.art-project-item:hover {
  border-color: var(--glass-border-strong);
  transform: translateY(-1px);
}

.art-project-item.done {
  border-color: var(--accent-mint);
  background: linear-gradient(135deg, var(--accent-mint-soft) 0%, var(--glass-bg-soft) 100%);
}

.art-project-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.art-materials-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.art-material-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: var(--radius-pill);
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  font-size: 0.78rem;
  color: var(--text-primary);
}

.btn-chip-grocery {
  border: none;
  border-radius: var(--radius-pill);
  padding: 2px 8px;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  background: var(--accent-mint-soft);
  color: var(--text-primary);
  transition: background var(--trans-fast), transform var(--trans-fast);
}

.btn-chip-grocery:hover {
  background: var(--accent-mint);
  color: #fff;
  transform: scale(1.03);
}

/* ==========================================================================
   THERAPEUTIC SKINCARE & BODY RENEWAL PROTOCOL
   ========================================================================== */
.skincare-conflict-banner {
  border-radius: var(--radius-md);
  padding: 12px 16px;
  font-size: 0.86rem;
  line-height: 1.6;
  border: 1px solid var(--glass-border);
}

.skincare-conflict-banner.warning {
  background: linear-gradient(135deg, var(--accent-peach-soft) 0%, var(--accent-rose-soft) 100%);
  border-color: var(--accent-rose);
  color: var(--text-primary);
}

.skincare-conflict-banner.safe {
  background: linear-gradient(135deg, var(--accent-mint-soft) 0%, var(--glass-bg-soft) 100%);
  border-color: var(--accent-mint);
  color: var(--text-primary);
  font-weight: 600;
}

.skincare-conflict-title {
  font-weight: 800;
  margin-bottom: 6px;
}

.skincare-conflict-list {
  margin: 0;
  padding-inline-start: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.skin-plan-pill-wrap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.btn-mini-del {
  border: 1px solid var(--glass-border);
  background: var(--glass-bg-soft);
  color: var(--text-muted);
  border-radius: var(--radius-pill);
  width: 24px;
  height: 24px;
  font-size: 0.72rem;
  cursor: pointer;
  display: inline-grid;
  place-items: center;
  transition: background var(--trans-fast), color var(--trans-fast);
}

.btn-mini-del:hover {
  background: var(--accent-rose-soft);
  color: var(--accent-rose);
}

.skincare-products-grid {
  gap: 12px;
}

.skincare-prod-card {
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform var(--trans-fast), border-color var(--trans-fast);
}

.skincare-prod-card:hover {
  border-color: var(--glass-border-strong);
  transform: translateY(-2px);
}

.skincare-prod-card.applied-today {
  border-color: var(--accent-mint);
  background: linear-gradient(135deg, var(--accent-mint-soft) 0%, var(--glass-bg-soft) 100%);
}

.skincare-prod-card.has-conflict {
  border-color: var(--accent-rose);
  box-shadow: 0 0 14px -6px rgba(217, 119, 138, 0.35);
}

.skincare-week-strip {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  padding: 8px 10px;
}

.skincare-day-dots {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-top: 6px;
}

.skin-day-dot {
  text-align: center;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 4px 2px;
  border-radius: 8px;
  background: var(--glass-bg-soft);
  border: 1px solid var(--glass-border);
  color: var(--text-muted);
}

.skin-day-dot.today {
  border-color: var(--gold);
  color: var(--text-primary);
}

.skin-day-dot.hit {
  background: var(--accent-mint);
  border-color: var(--accent-mint);
  color: #fff;
}

.mb-4 {
  margin-bottom: 4px;
}

.text-mint {
  color: var(--accent-mint);
}
```

---

## 3. app.js

- **المسار:** `app.js`
- **الوصف:** منطق التطبيق الرئيسي والوظائف البرمجية
- **عدد الأسطر:** 5468 سطر | **الحجم:** 241.67 KB

```javascript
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

    // Home & 6-Month Kitten (clean unchecked checklists)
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

    // Triple Calendar (Ja'fari offset) & Daily Spiritual Tasbih Counter
    spiritual: {
      jafariOffset: 0,
      tasbihDate: '',
      tasbihCount: 0,
      readerFontRem: 1.18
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

    // Cat daily summary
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
})();
```

---

## 4. spiritual-data.js

- **المسار:** `spiritual-data.js`
- **الوصف:** بيانات المحتوى الروحاني والأذكار
- **عدد الأسطر:** 698 سطر | **الحجم:** 75.49 KB

```javascript
/* ==========================================================================
   AuraFlow — Triple Calendar (Gregorian + Umm al-Qura + Ja'fari)
   & Mafatih al-Jinan Daily Supplications, Dhikr, Ziyarat & Occasions
   ========================================================================== */

window.AuraSpiritual = (() => {
  'use strict';

  const ARABIC_WEEKDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const HIJRI_MONTHS = [
    '',
    'محرم',
    'صفر',
    'ربيع الأول',
    'ربيع الآخر',
    'جمادى الأولى',
    'جمادى الآخرة',
    'رجب',
    'شعبان',
    'رمضان',
    'شوال',
    'ذو القعدة',
    'ذو الحجة'
  ];

  // Convert Arabic-Indic / Eastern Arabic digits to Western ASCII digits
  const toAsciiDigits = (str) =>
    String(str || '')
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

  const getGregorianDateInfo = (date = new Date()) => {
    const weekday = ARABIC_WEEKDAYS[date.getDay()];
    const formatted = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
    return {
      weekday,
      day: date.getDate(),
      month: date.getMonth() + 1,
      year: date.getFullYear(),
      formatted,
      full: `${weekday}، ${formatted}`
    };
  };

  const extractHijriParts = (date) => {
    const locales = [
      'ar-SA-u-ca-islamic-umalqura-nu-latn',
      'ar-SA-u-ca-islamic-umalqura',
      'ar-SA-u-ca-islamic-civil-nu-latn',
      'ar-SA-u-ca-islamic'
    ];
    for (const loc of locales) {
      try {
        const fmt = new Intl.DateTimeFormat(loc, {
          day: 'numeric',
          month: 'numeric',
          year: 'numeric'
        });
        const parts = fmt.formatToParts(date);
        const dayPart = parts.find((p) => p.type === 'day');
        const monthPart = parts.find((p) => p.type === 'month');
        const yearPart = parts.find((p) => p.type === 'year');
        if (dayPart && monthPart && yearPart) {
          const day = parseInt(toAsciiDigits(dayPart.value), 10);
          const month = parseInt(toAsciiDigits(monthPart.value), 10);
          const year = parseInt(toAsciiDigits(yearPart.value), 10);
          if (!Number.isNaN(day) && !Number.isNaN(month) && !Number.isNaN(year) && month >= 1 && month <= 12) {
            const monthName = HIJRI_MONTHS[month] || '';
            return {
              day,
              month,
              year,
              monthName,
              formatted: `${day} ${monthName} ${year} هـ`,
              short: `${day} ${monthName}`
            };
          }
        }
      } catch {
        // try next locale
      }
    }
    return {
      day: 1,
      month: 1,
      year: 1448,
      monthName: 'محرم',
      formatted: '1 محرم 1448 هـ',
      short: '1 محرم'
    };
  };

  const getUmmAlQuraDateInfo = (date = new Date()) => {
    const parts = extractHijriParts(date);
    return {
      ...parts,
      weekday: ARABIC_WEEKDAYS[date.getDay()]
    };
  };

  const getJafariDateInfo = (date = new Date(), offsetDays = 0) => {
    const safeOffset = Math.max(-3, Math.min(3, parseInt(offsetDays, 10) || 0));
    const shifted = new Date(date.getTime() + safeOffset * 86400000);
    const parts = extractHijriParts(shifted);
    return {
      ...parts,
      offset: safeOffset,
      weekday: ARABIC_WEEKDAYS[date.getDay()]
    };
  };

  // =========================================================================
  // Mafatih al-Jinan: Daily Duas, Dhikr (100x), and Daily Ziyarat (0=Sun..6=Sat)
  // =========================================================================
  const WEEKLY_CONTENT = {
    0: {
      dayName: 'الأحد',
      dhikr: {
        text: 'يا ذَا الجَلالِ وَالإكْرامِ',
        target: 100,
        virtue: 'ذكر يوم الأحد المأثور (100 مرة) — للهيبة والبركة وقضاء الحوائج'
      },
      dua: {
        title: 'دعاء يوم الأحد',
        source: 'مفاتيح الجنان',
        excerpt: 'بِسْمِ اللهِ الَّذِي لا أَرْجُو إِلَّا فَضْلَهُ، وَلا أَخْشَى إِلَّا عَدْلَهُ...',
        fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

بِسْمِ اللهِ الَّذِي لا أَرْجُو إِلَّا فَضْلَهُ، وَلا أَخْشَى إِلَّا عَدْلَهُ، وَلا أَعْتَمِدُ إِلَّا قَوْلَهُ، وَلا أُمْسِكُ إِلَّا بِحَبْلِهِ.

بِكَ أَسْتَجِيرُ يا ذَا الْعَفْوِ وَالرِّضْوانِ مِنَ الظُّلْمِ وَالْعُدْوانِ، وَمِنْ غِيَرِ الزَّمانِ، وَتَواتُرِ الأَحْزانِ، وَطَوارِقِ الْحَدَثانِ، وَمِنِ انْقِضاءِ الْمُدَّةِ قَبْلَ التَّأَهُّبِ وَالْعُدَّةِ.

وَإِيّاكَ أَسْتَرْشِدُ لِما فِيهِ الصَّلاحُ وَالإِصْلاحُ، وَبِكَ أَسْتَعِينُ فِيما يَقْتَرِنُ بِهِ النَّجاحُ وَالإِنْجاحُ، وَإِيّاكَ أَرْغَبُ فِي لِباسِ الْعافِيَةِ وَتَمامِها، وَشُمُولِ السَّلامَةِ وَدَوامِها، وَأَعُوذُ بِكَ يا رَبِّ مِنْ هَمَزاتِ الشَّياطِينِ، وَأَحْتَرِزُ بِسُلْطانِكَ مِنْ جَوْرِ السَّلاطِينِ.

فَتَقَبَّلْ ما كانَ مِنْ صَلاتِي وَصَوْمِي، وَاجْعَلْ غَدِي وَما بَعْدَهُ أَفْضَلَ مِنْ ساعَتِي وَيَوْمِي، وَأَعِزَّنِي فِي عَشِيرَتِي وَقَوْمِي، وَاحْفَظْنِي فِي يَقَظَتِي وَنَوْمِي، فَأَنْتَ اللهُ خَيْرٌ حافِظاً وَأَنْتَ أَرْحَمُ الرّاحِمِينَ.

اللّهُمَّ إِنِّي أَبْرَأُ إِلَيْكَ فِي يَوْمِي هذا وَما بَعْدَهُ مِنَ الآحادِ مِنَ الشِّرْكِ وَالإِلْحادِ، وَأُخْلِصُ لَكَ دُعائِي تَعَرُّضاً لِلإِجابَةِ، وَأُقِيمُ عَلى طاعَتِكَ رَجاءً لِلإِثابَةِ، فَصَلِّ عَلى مُحَمَّدٍ خَيْرِ خَلْقِكَ الدّاعِي إِلى حَقِّكَ، وَأَعِزَّنِي بِعِزِّكَ الَّذِي لا يُضامُ، وَاحْفَظْنِي بِعَيْنِكَ الَّتِي لا تَنامُ، وَاخْتِمْ بِالانْقِطاعِ إِلَيْكَ أَمْرِي، وَبِالْمَغْفِرَةِ عُمْرِي، إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ.`
      },
      ziyarah: {
        title: 'زيارة أمير المؤمنين علي وفاطمة الزهراء (عليهما السلام)',
        imam: 'الإمام علي والسيدة فاطمة الزهراء (عليهما السلام)',
        excerpt: 'السَّلامُ عَلَيْكَ يا شَجَرَةَ النُّبُوَّةِ وَمَوْضِعَ الرِّسالَةِ... السَّلامُ عَلَيْكِ يا مُمْتَحَنَةُ...',
        fullText: `زيارة أمير المؤمنين (عليه السلام) يوم الأحد:

السَّلامُ عَلى الشَّجَرَةِ النَّبَوِيَّةِ وَالدَّوْحَةِ الْهاشِمِيَّةِ، الْمُضِيئَةِ الْمُثْمِرَةِ بِالنُّبُوَّةِ، الْمُونِقَةِ بِالإِمامَةِ، وَعَلى ضَجِيعَيْكَ آدَمَ وَنُوحٍ عَلَيْهِمَا السَّلامُ.
السَّلامُ عَلَيْكَ وَعَلى أَهْلِ بَيْتِكَ الطَّيِّبِينَ الطّاهِرِينَ، السَّلامُ عَلَيْكَ وَعَلى الْمَلائِكَةِ الْمُحْدِقِينَ بِكَ وَالْحافِّينَ بِقَبْرِكَ.
يا مَوْلايَ يا أَمِيرَ الْمُؤْمِنِينَ هذا يَوْمُ الأَحَدِ وَهُوَ يَوْمُكَ وَبِاسْمِكَ وَأَنَا ضَيْفُكَ فِيهِ وَجارُكَ، فَأَضِفْنِي يا مَوْلايَ وَأَجِرْنِي، فَإِنَّكَ كَرِيمٌ تُحِبُّ الضِّيافَةَ وَمَأْمُورٌ بِالإِجارَةِ، فَافْعَلْ ما رَغِبْتُ إِلَيْكَ فِيهِ وَرَجَوْتُهُ مِنْكَ بِمَنْزِلَتِكَ وَآلِ بَيْتِكَ عِنْدَ اللهِ وَمَنْزِلَتِهِ عِنْدَكُمْ وَبِحَقِّ ابْنِ عَمِّكَ رَسُولِ اللهِ صَلَّى اللهُ عَلَيْهِ وَآلِهِ وَسَلَّمَ وَعَلَيْهِمْ أَجْمَعِينَ.

ـــــــــــــــــــــــ

زيارة السيدة فاطمة الزهراء (عليها السلام) يوم الأحد:

السَّلامُ عَلَيْكِ يا مُمْتَحَنَةُ امْتَحَنَكِ الَّذِي خَلَقَكِ فَوَجَدَكِ لِما امْتَحَنَكِ صابِرَةً، أَنَا لَكِ مُصَدِّقٌ صابِرٌ عَلى ما أَتى بِهِ أَبُوكِ وَوَصِيُّهُ صَلَواتُ اللهِ عَلَيْهِما، وَأَنَا أَسْأَلُكِ إِنْ كُنْتُ صَدَّقْتُكِ إِلَّا أَلْحَقْتِنِي بِتَصْدِيقِي لَهُما لِتُسَرَّ نَفْسِي، فَاشْهَدِي أَنِّي ظاهِرٌ بِوَلايَتِكِ وَوَلايَةِ آلِ بَيْتِكِ صَلَواتُ اللهِ عَلَيْهِمْ أَجْمَعِينَ.`
      }
    },
    1: {
      dayName: 'الإثنين',
      dhikr: {
        text: 'يا قاضِيَ الحاجاتِ',
        target: 100,
        virtue: 'ذكر يوم الإثنين المأثور (100 مرة) — لتيسير الأمور وقضاء الحوائج'
      },
      dua: {
        title: 'دعاء يوم الإثنين',
        source: 'مفاتيح الجنان',
        excerpt: 'الْحَمْدُ للهِ الَّذِي لَمْ يُشْهِدْ أَحَداً حِينَ فَطَرَ السَّمَاوَاتِ وَالأَرْضَ...',
        fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

الْحَمْدُ للهِ الَّذِي لَمْ يُشْهِدْ أَحَداً حِينَ فَطَرَ السَّمَاوَاتِ وَالأَرْضَ، وَلا اتَّخَذَ مُعِيناً حِينَ بَرَأَ النَّسَماتِ، لَمْ يُشارَكْ فِي الإِلهِيَّةِ، وَلَمْ يُظاهَرْ فِي الْوَحْدانِيَّةِ.

كَلَّتِ الأَلْسُنُ عَنْ غايَةِ صِفَتِهِ، وَالْعُقُولُ عَنْ كُنْهِ مَعْرِفَتِهِ، وَتَواضَعَتِ الْجَبابِرَةُ لِهَيْبَتِهِ، وَعَنَتِ الْوُجُوهُ لِخَشْيَتِهِ، وَانْقادَ كُلُّ عَظِيمٍ لِعَظَمَتِهِ، فَلَكَ الْحَمْدُ مُتَواتِراً مُتَّسِقاً وَمُتَوالِياً مُسْتَوْسِقاً، وَصَلَواتُهُ عَلى رَسُولِهِ أَبَداً وَسَلامُهُ دائِماً سَرْمَداً.

اللّهُمَّ اجْعَلْ أَوَّلَ يَوْمِي هذا صَلاحاً، وَأَوْسَطَهُ فَلاحاً، وَآخِرَهُ نَجاحاً، وَأَعُوذُ بِكَ مِنْ يَوْمٍ أَوَّلُهُ فَزَعٌ، وَأَوْسَطُهُ جَزَعٌ، وَآخِرُهُ وَجَعٌ.

اللّهُمَّ إِنِّي أَسْتَغْفِرُكَ لِكُلِّ نَذْرٍ نَذَرْتُهُ، وَكُلِّ وَعْدٍ وَعَدْتُهُ، وَكُلِّ عَهْدٍ عاهَدْتُهُ ثُمَّ لَمْ أَفِ بِهِ، وَأَسْأَلُكَ فِي مَظالِمِ عِبادِكَ عِنْدِي فَأَيُّما عَبْدٍ مِنْ عَبِيدِكَ أَوْ أَمَةٍ مِنْ إِمائِكَ كانَتْ لَهُ قِبَلِي مَظْلِمَةٌ ظَلَمْتُها إِيّاهُ فِي نَفْسِهِ أَوْ فِي عِرْضِهِ أَوْ فِي مالِهِ أَوْ فِي أَهْلِهِ وَوَلَدِهِ أَوْ غِيبَةٌ اغْتَبْتُهُ بِها... فَأَسْأَلُكَ يا مَنْ يَمْلِكُ الْحاجاتِ وَهِيَ مُسْتَجِيبَةٌ لِمَشِيَّتِهِ وَمُسْرِعَةٌ إِلى إِرادَتِهِ أَنْ تُصَلِّيَ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَأَنْ تُرْضِيَهُ عَنِّي بِما شِئْتَ، وَتَهَبَ لِي مِنْ عِنْدِكَ رَحْمَةً إِنَّهُ لا تَنْقُصُكَ الْمَغْفِرَةُ وَلا تَضُرُّكَ الْمَوْهِبَةُ، يا أَرْحَمَ الرّاحِمِينَ.

اللّهُمَّ أَوْلِنِي فِي كُلِّ يَوْمِ إِثْنَيْنِ نِعْمَتَيْنِ مِنْكَ ثِنْتَيْنِ: سَعادَةً فِي أَوَّلِهِ بِطاعَتِكَ، وَنِعْمَةً فِي آخِرِهِ بِمَغْفِرَتِكَ، يا مَنْ هُوَ الإِلهُ وَلا يَغْفِرُ الذُّنُوبَ سِواهُ.`
      },
      ziyarah: {
        title: 'زيارة الإمامين الحسن والحسين (عليهما السلام)',
        imam: 'الإمام الحسن المجتبى والإمام الحسين الشهيد (عليهما السلام)',
        excerpt: 'السَّلامُ عَلَيْكَ يَا ابْنَ رَسُولِ رَبِّ الْعالَمِينَ، السَّلامُ عَلَيْكَ يَا ابْنَ أَمِيرِ الْمُؤْمِنِينَ...',
        fullText: `زيارة الإمام الحسن المجتبى (عليه السلام) يوم الإثنين:

السَّلامُ عَلَيْكَ يَا ابْنَ رَسُولِ رَبِّ الْعالَمِينَ، السَّلامُ عَلَيْكَ يَا ابْنَ أَمِيرِ الْمُؤْمِنِينَ، السَّلامُ عَلَيْكَ يَا ابْنَ فاطِمَةَ الزَّهْراءِ، السَّلامُ عَلَيْكَ يا حَبِيبَ اللهِ، السَّلامُ عَلَيْكَ يا صَفْوَةَ اللهِ، السَّلامُ عَلَيْكَ يا أَمِينَ اللهِ، السَّلامُ عَلَيْكَ يا حُجَّةَ اللهِ، السَّلامُ عَلَيْكَ يا نُورَ اللهِ، السَّلامُ عَلَيْكَ يا صِراطَ اللهِ...
يا مَوْلايَ يا أَبا مُحَمَّدٍ الْحَسَنَ بْنَ عَلِيٍّ، أَنَا ضَيْفُكَ وَجارُكَ فِي هذا الْيَوْمِ الَّذِي هُوَ يَوْمُ الإِثْنَيْنِ، فَأَضِفْنِي وَأَجِرْنِي، صَلَّى اللهُ عَلَيْكَ وَعَلى أَهْلِ بَيْتِكَ الطّاهِرِينَ.

ـــــــــــــــــــــــ

زيارة الإمام الحسين (عليه السلام) يوم الإثنين:

السَّلامُ عَلَيْكَ يَا ابْنَ رَسُولِ اللهِ، السَّلامُ عَلَيْكَ يَا ابْنَ أَمِيرِ الْمُؤْمِنِينَ، السَّلامُ عَلَيْكَ يَا ابْنَ سَيِّدَةِ نِساءِ الْعالَمِينَ، أَشْهَدُ أَنَّكَ قَدْ أَقَمْتَ الصَّلاةَ، وَآتَيْتَ الزَّكاةَ، وَأَمَرْتَ بِالْمَعْرُوفِ، وَنَهَيْتَ عَنِ الْمُنْكَرِ، وَعَبَدْتَ اللهَ مُخْلِصاً، وَجاهَدْتَ فِي اللهِ حَقَّ جِهادِهِ حَتّى أَتاكَ الْيَقِينُ، فَعَلَيْكَ السَّلامُ مِنِّي ما بَقِيتُ وَبَقِيَ اللَّيْلُ وَالنَّهارُ، وَعَلى آلِ بَيْتِكَ الطَّيِّبِينَ الطّاهِرِينَ.`
      }
    },
    2: {
      dayName: 'الثلاثاء',
      dhikr: {
        text: 'يا أَرْحَمَ الرّاحِمِينَ',
        target: 100,
        virtue: 'ذكر يوم الثلاثاء المأثور (100 مرة) — للرحمة واللطف والسكينة'
      },
      dua: {
        title: 'دعاء يوم الثلاثاء',
        source: 'مفاتيح الجنان',
        excerpt: 'الْحَمْدُ للهِ وَالْحَمْدُ حَقُّهُ كَما يَسْتَحِقُّهُ حَمْداً كَثِيراً...',
        fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

الْحَمْدُ للهِ وَالْحَمْدُ حَقُّهُ كَما يَسْتَحِقُّهُ حَمْداً كَثِيراً، وَأَعُوذُ بِهِ مِنْ شَرِّ نَفْسِي إِنَّ النَّفْسَ لأَمّارَةٌ بِالسُّوءِ إِلَّا ما رَحِمَ رَبِّي، وَأَعُوذُ بِهِ مِنْ شَرِّ الشَّيْطانِ الَّذِي يَزِيدُنِي ذَنْباً إِلى ذَنْبِي، وَأَحْتَرِزُ بِهِ مِنْ كُلِّ جَبّارٍ فاجِرٍ وَسُلْطانٍ جائِرٍ وَعَدُوٍّ قاهِرٍ.

اللّهُمَّ اجْعَلْنِي مِنْ جُنْدِكَ فَإِنَّ جُنْدَكَ هُمُ الْغالِبُونَ، وَاجْعَلْنِي مِنْ حِزْبِكَ فَإِنَّ حِزْبَكَ هُمُ الْمُفْلِحُونَ، وَاجْعَلْنِي مِنْ أَوْلِيائِكَ فَإِنَّ أَوْلِياءَكَ لا خَوْفٌ عَلَيْهِمْ وَلا هُمْ يَحْزَنُونَ.

اللّهُمَّ أَصْلِحْ لِي دِينِي فَإِنَّهُ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي آخِرَتِي فَإِنَّها دارُ مَقَرِّي وَإِلَيْها مِنْ مُجاوَرَةِ اللِّئامِ مَفَرِّي، وَاجْعَلِ الْحَياةَ زِيادَةً لِي فِي كُلِّ خَيْرٍ، وَالْوَفاةَ راحَةً لِي مِنْ كُلِّ شَرٍّ.

اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ خاتَمِ النَّبِيِّينَ وَتَمامِ عِدَّةِ الْمُرْسَلِينَ، وَعَلى آلِهِ الطَّيِّبِينَ الطّاهِرِينَ وَأَصْحابِهِ الْمُنْتَجَبِينَ، وَهَبْ لِي فِي الثُّلاثاءِ ثَلاثاً: لا تَدَعْ لِي ذَنْباً إِلَّا غَفَرْتَهُ، وَلا غَمّاً إِلَّا أَذْهَبْتَهُ، وَلا عَدُوّاً إِلَّا دَفَعْتَهُ، بِبِسْمِ اللهِ خَيْرِ الأَسْماءِ، بِسْمِ اللهِ رَبِّ الأَرْضِ وَالسَّماءِ، أَسْتَدْفِعُ كُلَّ مَكْرُوهٍ أَوَّلُهُ سَخَطُهُ، وَأَسْتَجْلِبُ كُلَّ مَحْبُوبٍ أَوَّلُهُ رِضاهُ، فَاخْتِمْ لِي مِنْكَ بِالْغُفْرانِ يا وَلِيَّ الإِحْسانِ.`
      },
      ziyarah: {
        title: 'زيارة الأئمة السجاد والباقر والصادق (عليهم السلام)',
        imam: 'الإمام زين العابدين والإمام الباقر والإمام الصادق (عليهم السلام)',
        excerpt: 'السَّلامُ عَلَيْكُمْ يا خُزّانَ عِلْمِ اللهِ، السَّلامُ عَلَيْكُمْ يا تَراجِمَةَ وَحْيِ اللهِ...',
        fullText: `السَّلامُ عَلَيْكُمْ يا خُزّانَ عِلْمِ اللهِ، السَّلامُ عَلَيْكُمْ يا تَراجِمَةَ وَحْيِ اللهِ، السَّلامُ عَلَيْكُمْ يا أَئِمَّةَ الْهُدى، السَّلامُ عَلَيْكُمْ يا أَعْلامَ التُّقى، السَّلامُ عَلَيْكُمْ يا أَوْلادَ رَسُولِ اللهِ، أَنَا عارِفٌ بِحَقِّكُمْ، مُسْتَبْصِرٌ بِشَأْنِكُمْ، مُعادٍ لأَعْدائِكُمْ، مُوالٍ لأَوْلِيائِكُمْ، بِأَبِي أَنْتُمْ وَأُمِّي صَلَواتُ اللهِ عَلَيْكُمْ.

اللّهُمَّ إِنِّي أَتَوالى آخِرَهُمْ كَما تَوالَيْتُ أَوَّلَهُمْ، وَأَبْرَأُ مِنْ كُلِّ وَلِيجَةٍ دُونَهُمْ، وَأَكْفُرُ بِالْجِبْتِ وَالطّاغُوتِ وَاللّاتِ وَالْعُزّى.
صَلَواتُ اللهِ عَلَيْكُمْ يا مَوالِيَّ وَرَحْمَةُ اللهِ وَبَرَكاتُهُ، السَّلامُ عَلَيْكَ يا سَيِّدَ الْعابِدِينَ وَسُلالَةَ الْوَصِيِّينَ، السَّلامُ عَلَيْكَ يا باقِرَ عِلْمِ النَّبِيِّينَ، السَّلامُ عَلَيْكَ يا صادِقاً مُصَدَّقاً فِي الْقَوْلِ وَالْفِعْلِ، يا مَوالِيَّ هذا يَوْمُكُمْ وَهُوَ يَوْمُ الثُّلاثاءِ وَأَنَا فِيهِ ضَيْفٌ لَكُمْ وَمُسْتَجِيرٌ بِكُمْ فَأَضِيفُونِي وَأَجِيرُونِي بِمَنْزِلَةِ اللهِ عِنْدَكُمْ وَآلِ بَيْتِكُمُ الطَّيِّبِينَ الطّاهِرِينَ.`
      }
    },
    3: {
      dayName: 'الأربعاء',
      dhikr: {
        text: 'يا حَيُّ يا قَيُّومُ',
        target: 100,
        virtue: 'ذكر يوم الأربعاء المأثور (100 مرة) — للحيوية والطمأنينة والثبات'
      },
      dua: {
        title: 'دعاء يوم الأربعاء',
        source: 'مفاتيح الجنان',
        excerpt: 'الْحَمْدُ للهِ الَّذِي جَعَلَ اللَّيْلَ لِباساً، وَالنَّوْمَ سُباتاً، وَجَعَلَ النَّهارَ نُشُوراً...',
        fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

الْحَمْدُ للهِ الَّذِي جَعَلَ اللَّيْلَ لِباساً، وَالنَّوْمَ سُباتاً، وَجَعَلَ النَّهارَ نُشُوراً.
لَكَ الْحَمْدُ أَنْ بَعَثْتَنِي مِنْ مَرْقَدِي وَلَوْ شِئْتَ جَعَلْتَهُ سَرْمَداً، حَمْداً دائِماً لا يَنْقَطِعُ أَبَداً وَلا يُحْصِي لَهُ الْخَلائِقُ عَدَداً.

اللّهُمَّ لَكَ الْحَمْدُ أَنْ خَلَقْتَ فَسَوَّيْتَ، وَقَدَّرْتَ وَقَضَيْتَ، وَأَمَتَّ وَأَحْيَيْتَ، وَأَمْرَضْتَ وَشَفَيْتَ، وَعافَيْتَ وَأَبْلَيْتَ، وَعَلى الْعَرْشِ اسْتَوَيْتَ وَعَلى الْمُلْكِ احْتَوَيْتَ.
أَدْعُوكَ دُعاءَ مَنْ ضَعُفَتْ وَسِيلَتُهُ، وَانْقَطَعَتْ حِيلَتُهُ، وَاقْتَرَبَ أَجَلُهُ، وَتَدانى فِي الدُّنْيا أَمَلُهُ، وَاشْتَدَّتْ إِلى رَحْمَتِكَ فاقَتُهُ، وَعَظُمَتْ لِتَفْرِيطِهِ حَسْرَتُهُ، وَكَثُرَتْ زَلَّتُهُ وَعَثْرَتُهُ، وَخَلُصَتْ لِوَجْهِكَ تَوْبَتُهُ.

فَصَلِّ عَلى مُحَمَّدٍ خاتَمِ النَّبِيِّينَ وَعَلى أَهْلِ بَيْتِهِ الطَّيِّبِينَ الطّاهِرِينَ، وَارْزُقْنِي شَفاعَةَ مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَآلِهِ، وَلا تَحْرِمْنِي صُحْبَتَهُ إِنَّكَ أَنْتَ أَرْحَمُ الرّاحِمِينَ.

اللّهُمَّ اقْضِ لِي فِي الأَرْبِعاءِ أَرْبَعاً: اجْعَلْ قُوَّتِي فِي طاعَتِكَ، وَنَشاطِي فِي عِبادَتِكَ، وَرَغْبَتِي فِي ثَوابِكَ، وَزُهْدِي فِيما يُوجِبُ لِي أَلِيمَ عِقابِكَ، إِنَّكَ لَطِيفٌ لِما تَشاءُ.`
      },
      ziyarah: {
        title: 'زيارة الأئمة الكاظم والرضا والجواد والهادي (عليهم السلام)',
        imam: 'الأئمة الأربعة: الكاظم والرضا والجواد والهادي (عليهم السلام)',
        excerpt: 'السَّلامُ عَلَيْكُمْ يا أَوْلِياءَ اللهِ، السَّلامُ عَلَيْكُمْ يا حُجَجَ اللهِ، السَّلامُ عَلَيْكُمْ يا نُورَ اللهِ...',
        fullText: `السَّلامُ عَلَيْكُمْ يا أَوْلِياءَ اللهِ، السَّلامُ عَلَيْكُمْ يا حُجَجَ اللهِ، السَّلامُ عَلَيْكُمْ يا نُورَ اللهِ فِي ظُلُماتِ الأَرْضِ، السَّلامُ عَلَيْكُمْ صَلَواتُ اللهِ عَلَيْكُمْ وَعَلى آلِ بَيْتِكُمُ الطَّيِّبِينَ الطّاهِرِينَ، بِأَبِي أَنْتُمْ وَأُمِّي لَقَدْ عَبَدْتُمُ اللهَ مُخْلِصِينَ وَجاهَدْتُمْ فِي اللهِ حَقَّ جِهادِهِ حَتّى أَتاكُمُ الْيَقِينُ، فَلَعَنَ اللهُ أَعْداءَكُمْ مِنَ الْجِنِّ وَالإِنْسِ أَجْمَعِينَ، وَأَنَا أَبْرَأُ إِلَى اللهِ وَإِلَيْكُمْ مِنْهُمْ.

يا مَوْلايَ يا أَبا إِبْراهِيمَ مُوسَى بْنَ جَعْفَرٍ، يا مَوْلايَ يا أَبا الْحَسَنِ عَلِيَّ بْنَ مُوسى، يا مَوْلايَ يا أَبا جَعْفَرٍ مُحَمَّدَ بْنَ عَلِيٍّ، يا مَوْلايَ يا أَبا الْحَسَنِ عَلِيَّ بْنَ مُحَمَّدٍ، أَنَا مَوْلىً لَكُمْ مُؤْمِنٌ بِسِرِّكُمْ وَجَهْرِكُمْ، مُتَضَيِّفٌ بِكُمْ فِي يَوْمِكُمْ هذا وَهُوَ يَوْمُ الأَرْبِعاءِ، وَمُسْتَجِيرٌ بِكُمْ فَأَضِيفُونِي وَأَجِيرُونِي بِآلِ بَيْتِكُمُ الطَّيِّبِينَ الطّاهِرِينَ.`
      }
    },
    4: {
      dayName: 'الخميس',
      dhikr: {
        text: 'لا إِلهَ إِلَّا اللهُ المَلِكُ الحَقُّ المُبِينُ',
        target: 100,
        virtue: 'ذكر يوم الخميس المأثور (100 مرة) — للرزق الواسع والغنى وراحة البال'
      },
      dua: {
        title: 'دعاء يوم الخميس',
        source: 'مفاتيح الجنان',
        excerpt: 'الْحَمْدُ للهِ الَّذِي أَذْهَبَ اللَّيْلَ مُظْلِماً بِقُدْرَتِهِ، وَجاءَ بِالنَّهارِ مُبْصِراً بِرَحْمَتِهِ...',
        fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

الْحَمْدُ للهِ الَّذِي أَذْهَبَ اللَّيْلَ مُظْلِماً بِقُدْرَتِهِ، وَجاءَ بِالنَّهارِ مُبْصِراً بِرَحْمَتِهِ، وَكَسانِي ضِياءَهُ وَأَنَا فِي نِعْمَتِهِ.
اللّهُمَّ فَكَما أَبْقَيْتَنِي لَهُ فَأَبْقِنِي لأَمْثالِهِ، وَصَلِّ عَلَى النَّبِيِّ مُحَمَّدٍ وَآلِهِ، وَلا تَفْجَعْنِي فِيهِ وَفِي غَيْرِهِ مِنَ اللَّيالِي وَالأَيّامِ بِارْتِكابِ الْمَحارِمِ وَاكْتِسابِ الْمَآثِمِ، وَارْزُقْنِي خَيْرَهُ وَخَيْرَ ما فِيهِ وَخَيْرَ ما بَعْدَهُ، وَاصْرِفْ عَنِّي شَرَّهُ وَشَرَّ ما فِيهِ وَشَرَّ ما بَعْدَهُ.

اللّهُمَّ إِنِّي بِذِمَّةِ الإِسْلامِ أَتَوَسَّلُ إِلَيْكَ، وَبِحُرْمَةِ الْقُرْآنِ أَعْتَمِدُ عَلَيْكَ، وَبِمُحَمَّدٍ الْمُصْطَفى صَلَّى اللهُ عَلَيْهِ وَآلِهِ أَسْتَشْفِعُ لَدَيْكَ، فَاعْرِفِ اللّهُمَّ ذِمَّتِيَ الَّتِي رَجَوْتُ بِها قَضاءَ حاجَتِي يا أَرْحَمَ الرّاحِمِينَ.

اللّهُمَّ اقْضِ لِي فِي الْخَمِيسِ خَمْساً لا يَتَّسِعُ لَها إِلَّا كَرَمُكَ، وَلا يُطِيقُها إِلَّا نِعَمُكَ: سَلامَةً أَقْوى بِها عَلى طاعَتِكَ، وَعِبادَةً أَسْتَحِقُّ بِها جَزِيلَ مَثُوبَتِكَ، وَسَعَةً فِي الْحالِ مِنَ الرِّزْقِ الْحَلالِ، وَأَنْ تُؤْمِنَنِي فِي مَواقِفِ الْخَوْفِ بِأَمْنِكَ، وَتَجْعَلَنِي مِنْ طَوارِقِ الْهُمُومِ وَالْغُمُومِ فِي حِصْنِكَ، وَصَلِّ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ، وَاجْعَلْ تَوَسُّلِي بِهِ شافِعاً يَوْمَ الْقِيامَةِ نافِعاً، إِنَّكَ أَنْتَ أَرْحَمُ الرّاحِمِينَ.`
      },
      ziyarah: {
        title: 'زيارة الإمام الحسن العسكري (عليه السلام)',
        imam: 'الإمام الحسن العسكري (عليه السلام)',
        excerpt: 'السَّلامُ عَلَيْكَ يا وَلِيَّ اللهِ، السَّلامُ عَلَيْكَ يا حُجَّةَ اللهِ وَخالِصَتَهُ...',
        fullText: `السَّلامُ عَلَيْكَ يا وَلِيَّ اللهِ، السَّلامُ عَلَيْكَ يا حُجَّةَ اللهِ وَخالِصَتَهُ، السَّلامُ عَلَيْكَ يا إِمامَ الْمُؤْمِنِينَ، وَوارِثَ الْمُرْسَلِينَ، وَحُجَّةَ رَبِّ الْعالَمِينَ، صَلَّى اللهُ عَلَيْكَ وَعَلى آلِ بَيْتِكَ الطَّيِّبِينَ الطّاهِرِينَ.

يا مَوْلايَ يا أَبا مُحَمَّدٍ الْحَسَنَ بْنَ عَلِيٍّ، أَنَا مَوْلىً لَكَ وَلآلِ بَيْتِكَ، وَهذا يَوْمُكَ وَهُوَ يَوْمُ الْخَمِيسِ، وَأَنَا ضَيْفُكَ فِيهِ وَمُسْتَجِيرٌ بِكَ فِيهِ، فَأَحْسِنْ ضِيافَتِي وَإِجارَتِي بِحَقِّ آلِ بَيْتِكَ الطَّيِّبِينَ الطّاهِرِينَ.`
      }
    },
    5: {
      dayName: 'الجمعة',
      dhikr: {
        text: 'اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
        target: 100,
        virtue: 'ذكر يوم الجمعة المأثور (100 مرة) — نور وبركة ومغفرة للذنوب'
      },
      dua: {
        title: 'دعاء يوم الجمعة',
        source: 'مفاتيح الجنان',
        excerpt: 'الْحَمْدُ للهِ الأَوَّلِ قَبْلَ الإِنْشاءِ وَالإِحْياءِ، وَالآخِرِ بَعْدَ فَناءِ الأَشْياءِ...',
        fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

الْحَمْدُ للهِ الأَوَّلِ قَبْلَ الإِنْشاءِ وَالإِحْياءِ، وَالآخِرِ بَعْدَ فَناءِ الأَشْياءِ، الْعَلِيمِ الَّذِي لا يَنْسى مَنْ ذَكَرَهُ، وَلا يَنْقُصُ مَنْ شَكَرَهُ، وَلا يَخِيبُ مَنْ دَعاهُ، وَلا يَقْطَعُ رَجاءَ مَنْ رَجاهُ.

اللّهُمَّ إِنِّي أُشْهِدُكَ وَكَفى بِكَ شَهِيداً، وَأُشْهِدُ جَمِيعَ مَلائِكَتِكَ وَسُكّانَ سَمَاوَاتِكَ وَحَمَلَةَ عَرْشِكَ، وَمَنْ بَعَثْتَ مِنْ أَنْبِيائِكَ وَرُسُلِكَ، وَأَنْشَأْتَ مِنْ أَصْنافِ خَلْقِكَ، أَنِّي أَشْهَدُ أَنَّكَ أَنْتَ اللهُ لا إِلهَ إِلَّا أَنْتَ وَحْدَكَ لا شَرِيكَ لَكَ وَلا عَدِيلَ وَلا خُلْفَ لِقَوْلِكَ وَلا تَبْدِيلَ، وَأَنَّ مُحَمَّداً صَلَّى اللهُ عَلَيْهِ وَآلِهِ عَبْدُكَ وَرَسُولُكَ أَدّى ما حَمَّلْتَهُ إِلَى الْعِبادِ وَجاهَدَ فِي اللهِ عَزَّ وَجَلَّ حَقَّ الْجِهادِ.

اللّهُمَّ ثَبِّتْنِي عَلى دِينِكَ ما أَحْيَيْتَنِي، وَلا تُزِغْ قَلْبِي بَعْدَ إِذْ هَدَيْتَنِي، وَهَبْ لِي مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهّابُ، صَلِّ عَلى مُحَمَّدٍ وَعَلى آلِ مُحَمَّدٍ، وَاجْعَلْنِي مِنْ أَتْباعِهِ وَشِيعَتِهِ، وَاحْشُرْنِي فِي زُمْرَتِهِ، وَوَفِّقْنِي لأَداءِ فَرْضِ الْجُمُعاتِ وَما أَوْجَبْتَ عَلَيَّ فِيها مِنَ الطّاعاتِ وَقَسَمْتَ لأَهْلِها مِنَ الْعَطاءِ فِي يَوْمِ الْجَزاءِ، إِنَّكَ أَنْتَ الْعَزِيزُ الْحَكِيمُ.`
      },
      ziyarah: {
        title: 'زيارة صاحب الزمان الإمام المهدي (عجّل الله فرجه)',
        imam: 'الإمام المهدي المنتظر (عجّل الله تعالى فرجه الشريف)',
        excerpt: 'السَّلامُ عَلَيْكَ يا حُجَّةَ اللهِ فِي أَرْضِهِ، السَّلامُ عَلَيْكَ يا عَيْنَ اللهِ فِي خَلْقِهِ...',
        fullText: `السَّلامُ عَلَيْكَ يا حُجَّةَ اللهِ فِي أَرْضِهِ، السَّلامُ عَلَيْكَ يا عَيْنَ اللهِ فِي خَلْقِهِ، السَّلامُ عَلَيْكَ يا نُورَ اللهِ الَّذِي يَهْتَدِي بِهِ الْمُهْتَدُونَ وَيُفَرَّجُ بِهِ عَنِ الْمُؤْمِنِينَ، السَّلامُ عَلَيْكَ أَيُّها الْمُهَذَّبُ الْخائِفُ، السَّلامُ عَلَيْكَ أَيُّها الْوَلِيُّ النّاصِحُ، السَّلامُ عَلَيْكَ يا سَفِينَةَ النَّجاةِ، السَّلامُ عَلَيْكَ يا عَيْنَ الْحَياةِ.

السَّلامُ عَلَيْكَ صَلَّى اللهُ عَلَيْكَ وَعَلى آلِ بَيْتِكَ الطَّيِّبِينَ الطّاهِرِينَ، السَّلامُ عَلَيْكَ عَجَّلَ اللهُ لَكَ ما وَعَدَكَ مِنَ النَّصْرِ وَظُهُورِ الأَمْرِ.

يا مَوْلايَ أَنَا مَوْلاكَ عارِفٌ بِأُولاكَ وَأُخْراكَ، أَتَقَرَّبُ إِلَى اللهِ تَعالى بِكَ وَبِآلِ بَيْتِكَ، وَأَنْتَظِرُ ظُهُورَكَ وَظُهُورَ الْحَقِّ عَلى يَدَيْكَ، وَأَسْأَلُ اللهَ أَنْ يُصَلِّيَ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَأَنْ يَجْعَلَنِي مِنَ الْمُنْتَظِرِينَ لَكَ وَالتّابِعِينَ وَالنّاصِرِينَ لَكَ عَلى أَعْدائِكَ، يا مَوْلايَ يا صاحِبَ الزَّمانِ صَلَواتُ اللهِ عَلَيْكَ وَعَلى آلِ بَيْتِكَ، هذا يَوْمُ الْجُمُعَةِ وَهُوَ يَوْمُكَ الْمُتَوَقَّعُ فِيهِ ظُهُورُكَ وَالْفَرَجُ فِيهِ لِلْمُؤْمِنِينَ عَلى يَدَيْكَ، وَأَنَا يا مَوْلايَ فِيهِ ضَيْفُكَ وَجارُكَ، وَأَنْتَ يا مَوْلايَ كَرِيمٌ مِنْ أَوْلادِ الْكِرامِ وَمَأْمُورٌ بِالضِّيافَةِ وَالإِجارَةِ، فَأَضِفْنِي وَأَجِرْنِي صَلَواتُ اللهِ عَلَيْكَ وَعَلى أَهْلِ بَيْتِكَ الطّاهِرِينَ.`
      }
    },
    6: {
      dayName: 'السبت',
      dhikr: {
        text: 'يا رَبَّ العالَمِينَ',
        target: 100,
        virtue: 'ذكر يوم السبت المأثور (100 مرة) — للاستغناء والبركة في أول الأسبوع'
      },
      dua: {
        title: 'دعاء يوم السبت',
        source: 'مفاتيح الجنان',
        excerpt: 'بِسْمِ اللهِ كَلِمَةِ الْمُعْتَصِمِينَ وَمَقالَةِ الْمُتَحَرِّزِينَ...',
        fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

بِسْمِ اللهِ كَلِمَةِ الْمُعْتَصِمِينَ وَمَقالَةِ الْمُتَحَرِّزِينَ، وَأَعُوذُ بِاللهِ تَعالى مِنْ جَوْرِ الْجائِرِينَ، وَكَيْدِ الْحاسِدِينَ، وَبَغْيِ الظّالِمِينَ، وَأَحْمَدُهُ فَوْقَ حَمْدِ الْحامِدِينَ.

اللّهُمَّ أَنْتَ الْواحِدُ بِلا شَرِيكٍ، وَالْمَلِكُ بِلا تَمْلِيكٍ، لا تُضادُّ فِي حُكْمِكَ، وَلا تُنازَعُ فِي مُلْكِكَ.
أَسْأَلُكَ أَنْ تُصَلِّيَ عَلى مُحَمَّدٍ عَبْدِكَ وَرَسُولِكَ، وَأَنْ تُوزِعَنِي مِنْ شُكْرِ نُعْماكَ ما تَبْلُغُ بِي غايَةَ رِضاكَ، وَأَنْ تُعِينَنِي عَلى طاعَتِكَ وَلُزُومِ عِبادَتِكَ وَاسْتِحْقاقِ مَثُوبَتِكَ بِلُطْفِ عِنايَتِكَ، وَتَرْحَمَنِي بِصَدِّي عَنْ مَعاصِيكَ ما أَحْيَيْتَنِي، وَتُوَفِّقَنِي لِما يَنْفَعُنِي ما أَبْقَيْتَنِي، وَأَنْ تَشْرَحَ بِكِتابِكَ صَدْرِي، وَتَحُطَّ بِتِلاوَتِهِ وِزْرِي، وَتَمْنَحَنِي السَّلامَةَ فِي دِينِي وَنَفْسِي، وَلا تُوحِشَ بِي أَهْلَ أُنْسِي، وَتُتِمَّ إِحْسانَكَ فِيما بَقِيَ مِنْ عُمْرِي كَما أَحْسَنْتَ فِيما مَضى مِنْهُ، يا أَرْحَمَ الرّاحِمِينَ.`
      },
      ziyarah: {
        title: 'زيارة النبي الأكرم محمد (صلى الله عليه وآله)',
        imam: 'رسول الله محمد المصطفى (صلى الله عليه وآله)',
        excerpt: 'أَشْهَدُ أَنْ لا إِلهَ إِلَّا اللهُ وَحْدَهُ لا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّكَ رَسُولُهُ...',
        fullText: `أَشْهَدُ أَنْ لا إِلهَ إِلَّا اللهُ وَحْدَهُ لا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّكَ رَسُولُهُ وَأَنَّكَ مُحَمَّدُ بْنُ عَبْدِ اللهِ، وَأَشْهَدُ أَنَّكَ قَدْ بَلَّغْتَ رِسالاتِ رَبِّكَ، وَنَصَحْتَ لأُمَّتِكَ، وَجاهَدْتَ فِي سَبِيلِ اللهِ بِالْحِكْمَةِ وَالْمَوْعِظَةِ الْحَسَنَةِ، وَأَدَّيْتَ الَّذِي عَلَيْكَ مِنَ الْحَقِّ، وَأَنَّكَ قَدْ رَؤُفْتَ بِالْمُؤْمِنِينَ، وَغَلُظْتَ عَلَى الْكافِرِينَ، وَعَبَدْتَ اللهَ مُخْلِصاً حَتّى أَتاكَ الْيَقِينُ، فَبَلَغَ اللهُ بِكَ أَشْرَفَ مَحَلِّ الْمُكَرَّمِينَ.

الْحَمْدُ للهِ الَّذِي اسْتَنْقَذَنا بِكَ مِنَ الشِّرْكِ وَالضَّلالِ، اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ وَآلِهِ وَاجْعَلْ صَلَواتِكَ وَصَلَواتِ مَلائِكَتِكَ وَأَنْبِيائِكَ وَالْمُرْسَلِينَ وَعِبادِكَ الصّالِحِينَ وَأَهْلِ السَّمَاوَاتِ وَالأَرَضِينَ وَمَنْ سَبَّحَ لَكَ يا رَبَّ الْعالَمِينَ مِنَ الأَوَّلِينَ وَالآخِرِينَ عَلى مُحَمَّدٍ عَبْدِكَ وَرَسُولِكَ وَنَبِيِّكَ وَأَمِينِكَ وَنَجِيبِكَ وَحَبِيبِكَ وَصَفِيِّكَ وَصَفْوَتِكَ وَخاصَّتِكَ وَخالِصَتِكَ وَخِيَرَتِكَ مِنْ خَلْقِكَ، وَأَعْطِهِ الْفَضْلَ وَالْفَضِيلَةَ وَالْوَسِيلَةَ وَالدَّرَجَةَ الرَّفِيعَةَ، وَابْعَثْهُ مَقاماً مَحْمُوداً يَغْبِطُهُ بِهِ الأَوَّلُونَ وَالآخِرُونَ.

السَّلامُ عَلَيْكَ يا رَسُولَ اللهِ وَرَحْمَةُ اللهِ وَبَرَكاتُهُ.`
      }
    }
  };

  // =========================================================================
  // Additional Recommended Supplications Library (Readable in Calm Modal)
  // =========================================================================
  const EXTRA_TEXTS = {
    kumayl: {
      title: 'دعاء كميل بن زياد (ليلة الجمعة)',
      source: 'مفاتيح الجنان — يُقرأ ليلة الجمعة (مساء الخميس)',
      fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

اللّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ، وَبِقُوَّتِكَ الَّتِي قَهَرْتَ بِها كُلَّ شَيْءٍ، وَخَضَعَ لَها كُلُّ شَيْءٍ، وَذَلَّ لَها كُلُّ شَيْءٍ، وَبِجَبَرُوتِكَ الَّتِي غَلَبْتَ بِها كُلَّ شَيْءٍ، وَبِعِزَّتِكَ الَّتِي لا يَقُومُ لَها شَيْءٌ، وَبِعَظَمَتِكَ الَّتِي مَلأَتْ كُلَّ شَيْءٍ، وَبِسُلْطانِكَ الَّذِي عَلا كُلَّ شَيْءٍ، وَبِوَجْهِكَ الْباقِي بَعْدَ فَناءِ كُلِّ شَيْءٍ، وَبِأَسْمائِكَ الَّتِي مَلأَتْ أَرْكانَ كُلِّ شَيْءٍ، وَبِعِلْمِكَ الَّذِي أَحاطَ بِكُلِّ شَيْءٍ، وَبِنُورِ وَجْهِكَ الَّذِي أَضاءَ لَهُ كُلُّ شَيْءٍ.

يا نُورُ يا قُدُّوسُ، يا أَوَّلَ الأَوَّلِينَ وَيا آخِرَ الآخِرِينَ.
اللّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تَهْتِكُ الْعِصَمَ، اللّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تُنْزِلُ النِّقَمَ، اللّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تُغَيِّرُ النِّعَمَ، اللّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تَحْبِسُ الدُّعاءَ، اللّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تُنْزِلُ الْبَلاءَ، اللّهُمَّ اغْفِرْ لِي كُلَّ ذَنْبٍ أَذْنَبْتُهُ وَكُلَّ خَطِيئَةٍ أَخْطَأْتُها.

اللّهُمَّ إِنِّي أَتَقَرَّبُ إِلَيْكَ بِذِكْرِكَ، وَأَسْتَشْفِعُ بِكَ إِلى نَفْسِكَ، وَأَسْأَلُكَ بِجُودِكَ أَنْ تُدْنِيَنِي مِنْ قُرْبِكَ، وَأَنْ تُوزِعَنِي شُكْرَكَ، وَأَنْ تُلْهِمَنِي ذِكْرَكَ.
اللّهُمَّ إِنِّي أَسْأَلُكَ سُؤالَ خاضِعٍ مُتَذَلِّلٍ خاشِعٍ أَنْ تُسامِحَنِي وَتَرْحَمَنِي وَتَجْعَلَنِي بِقِسْمِكَ راضِياً قانِعاً، وَفِي جَمِيعِ الأَحْوالِ مُتَواضِعاً.

يا سَرِيعَ الرِّضا، اِغْفِرْ لِمَنْ لا يَمْلِكُ إِلَّا الدُّعاءَ، فَإِنَّكَ فَعّالٌ لِما تَشاءُ، يا مَنِ اسْمُهُ دَواءٌ وَذِكْرُهُ شِفاءٌ وَطاعَتُهُ غِنىً، اِرْحَمْ مَنْ رَأْسُ مالِهِ الرَّجاءُ وَسِلاحُهُ الْبُكاءُ، يا سابِغَ النِّعَمِ، يا دافِعَ النِّقَمِ، يا نُورَ الْمُسْتَوْحِشِينَ فِي الظُّلَمِ، يا عالِماً لا يُعَلَّمُ، صَلِّ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَافْعَلْ بِي ما أَنْتَ أَهْلُهُ، وَصَلَّى اللهُ عَلى رَسُولِهِ وَالأَئِمَّةِ الْمَيامِينِ مِنْ آلِهِ وَسَلَّمَ تَسْلِيماً كَثِيراً.`
    },
    nudba: {
      title: 'دعاء الندبة (صباح الجمعة والأعياد)',
      source: 'مفاتيح الجنان — يُستحب قراءته صباح يوم الجمعة والأعياد الأربعة',
      fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

الْحَمْدُ للهِ رَبِّ الْعالَمِينَ، وَصَلَّى اللهُ عَلى سَيِّدِنا مُحَمَّدٍ نَبِيِّهِ وَآلِهِ وَسَلَّمَ تَسْلِيماً.
اللّهُمَّ لَكَ الْحَمْدُ عَلى ما جَرى بِهِ قَضاؤُكَ فِي أَوْلِيائِكَ الَّذِينَ اسْتَخْلَصْتَهُمْ لِنَفْسِكَ وَدِينِكَ، إِذِ اخْتَرْتَ لَهُمْ جَزِيلَ ما عِنْدَكَ مِنَ النَّعِيمِ الْمُقِيمِ الَّذِي لا زَوالَ لَهُ وَلا اضْمِحْلالَ...

أَيْنَ بَقِيَّةُ اللهِ الَّتِي لا تَخْلُو مِنَ الْعِتْرَةِ الْهادِيَةِ؟ أَيْنَ الْمُعَدُّ لِقَطْعِ دابِرِ الظَّلَمَةِ؟ أَيْنَ الْمُنْتَظَرُ لإِقامَةِ الأَمْتِ وَالْعِوَجِ؟ أَيْنَ الْمُرْتَجى لإِزالَةِ الْجَوْرِ وَالْعُدْوانِ؟
أَيْنَ الْحَسَنُ، أَيْنَ الْحُسَيْنُ، أَيْنَ أَبْناءُ الْحُسَيْنِ، صالِحٌ بَعْدَ صالِحٍ، وَصادِقٌ بَعْدَ صادِقٍ؟

بِنَفْسِي أَنْتَ مِنْ مُغَيَّبٍ لَمْ يَخْلُ مِنّا، بِنَفْسِي أَنْتَ مِنْ نازِحٍ ما نَزَحَ عَنّا، بِنَفْسِي أَنْتَ أُمْنِيَّةُ شائِقٍ يَتَمَنّى، مِنْ مُؤْمِنٍ وَمُؤْمِنَةٍ ذَكَرا فَحَنّا.
هَلْ إِلَيْكَ يَا ابْنَ أَحْمَدَ سَبِيلٌ فَتُلْقى؟ هَلْ يَتَّصِلُ يَوْمُنا مِنْكَ بِعِدَةٍ فَنَحْظى؟

اللّهُمَّ أَنْتَ كَشّافُ الْكُرَبِ وَالْبَلْوى، وَإِلَيْكَ أَسْتَعْدِي فَعِنْدَكَ الْعَدْوى، وَأَنْتَ رَبُّ الآخِرَةِ وَالدُّنْيا، فَأَغِثْ يا غِياثَ الْمُسْتَغِيثِينَ عُبَيْدَكَ الْمُبْتَلى، وَأَرِهِ سَيِّدَهُ يا شَدِيدَ الْقُوى، وَأَزِلْ عَنْهُ بِهِ الأَسى وَالْجَوى، وَبَرِّدْ غَلِيلَهُ يا مَنْ عَلَى الْعَرْشِ اسْتَوى، وَصَلَّى اللهُ عَلى مُحَمَّدٍ وَآلِهِ الطّاهِرِينَ.`
    },
    ashura: {
      title: 'زيارة عاشوراء المباركة',
      source: 'مفاتيح الجنان — من أعظم الزيارات اليومية وفي محرم وصفر',
      fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

السَّلامُ عَلَيْكَ يا أَبا عَبْدِ اللهِ، السَّلامُ عَلَيْكَ يَا ابْنَ رَسُولِ اللهِ، السَّلامُ عَلَيْكَ يَا ابْنَ أَمِيرِ الْمُؤْمِنِينَ وَابْنَ سَيِّدِ الْوَصِيِّينَ، السَّلامُ عَلَيْكَ يَا ابْنَ فاطِمَةَ سَيِّدَةِ نِساءِ الْعالَمِينَ.
السَّلامُ عَلَيْكَ يا ثارَ اللهِ وَابْنَ ثارِهِ وَالْوِتْرَ الْمَوْتُورَ، السَّلامُ عَلَيْكَ وَعَلَى الأَرْواحِ الَّتِي حَلَّتْ بِفِنائِكَ، عَلَيْكُمْ مِنِّي جَمِيعاً سَلامُ اللهِ أَبَداً ما بَقِيتُ وَبَقِيَ اللَّيْلُ وَالنَّهارُ.

يا أَبا عَبْدِ اللهِ لَقَدْ عَظُمَتِ الرَّزِيَّةُ، وَجَلَّتْ وَعَظُمَتِ الْمُصِيبَةُ بِكَ عَلَيْنا وَعَلى جَمِيعِ أَهْلِ الإِسْلامِ، وَجَلَّتْ وَعَظُمَتْ مُصِيبَتُكَ فِي السَّمَاوَاتِ عَلى جَمِيعِ أَهْلِ السَّمَاوَاتِ...

أَتَقَرَّبُ إِلَى اللهِ وَإِلى رَسُولِهِ وَإِلى أَمِيرِ الْمُؤْمِنِينَ وَإِلى فاطِمَةَ وَإِلَى الْحَسَنِ وَإِلَيْكَ بِمُوالاتِكَ، وَبِالْبَراءَةِ مِمَّنْ قاتَلَكَ وَنَصَبَ لَكَ الْحَرْبَ، إِنِّي سِلْمٌ لِمَنْ سالَمَكُمْ وَحَرْبٌ لِمَنْ حارَبَكُمْ إِلى يَوْمِ الْقِيامَةِ.

اللّهُمَّ اجْعَلْ مَحْيايَ مَحْيا مُحَمَّدٍ وَآلِ مُحَمَّدٍ، وَمَماتِي مَماتَ مُحَمَّدٍ وَآلِ مُحَمَّدٍ.
السَّلامُ عَلَى الْحُسَيْنِ، وَعَلى عَلِيِّ بْنِ الْحُسَيْنِ، وَعَلى أَوْلادِ الْحُسَيْنِ، وَعَلى أَصْحابِ الْحُسَيْنِ.`
    },
    faraj: {
      title: 'دعاء الفرج (إلهي عظم البلاء)',
      source: 'مفاتيح الجنان — للفرج ودفع الهم والغم',
      fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

إِلهِي عَظُمَ الْبَلاءُ، وَبَرِحَ الْخَفاءُ، وَانْكَشَفَ الْغِطاءُ، وَانْقَطَعَ الرَّجاءُ، وَضاقَتِ الأَرْضُ، وَمُنِعَتِ السَّماءُ، وَأَنْتَ الْمُسْتَعانُ، وَإِلَيْكَ الْمُشْتَكى، وَعَلَيْكَ الْمُعَوَّلُ فِي الشِّدَّةِ وَالرَّخاءِ.

اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ أُولِي الأَمْرِ الَّذِينَ فَرَضْتَ عَلَيْنا طاعَتَهُمْ، وَعَرَّفْتَنا بِذلِكَ مَنْزِلَتَهُمْ، فَفَرِّجْ عَنّا بِحَقِّهِمْ فَرَجاً عاجِلاً قَرِيباً كَلَمْحِ الْبَصَرِ أَوْ هُوَ أَقْرَبُ.

يا مُحَمَّدُ يا عَلِيُّ، يا عَلِيُّ يا مُحَمَّدُ، اِكْفِيانِي فَإِنَّكُما كافِيانِ، وَانْصُرانِي فَإِنَّكُما ناصِرانِ.
يا مَوْلانا يا صاحِبَ الزَّمانِ، الْغَوْثَ الْغَوْثَ الْغَوْثَ، أَدْرِكْنِي أَدْرِكْنِي أَدْرِكْنِي، السّاعَةَ السّاعَةَ السّاعَةَ، الْعَجَلَ الْعَجَلَ الْعَجَلَ، يا أَرْحَمَ الرّاحِمِينَ بِحَقِّ مُحَمَّدٍ وَآلِهِ الطّاهِرِينَ.`
    },
    ahd: {
      title: 'دعاء العهد (يُقرأ صباحاً)',
      source: 'مفاتيح الجنان — لتجديد العهد مع الإمام المهدي (عج)',
      fullText: `بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ

اللّهُمَّ رَبَّ النُّورِ الْعَظِيمِ، وَرَبَّ الْكُرْسِيِّ الرَّفِيعِ، وَرَبَّ الْبَحْرِ الْمَسْجُورِ، وَمُنْزِلَ التَّوْراةِ وَالإِنْجِيلِ وَالزَّبُورِ، وَرَبَّ الظِّلِّ وَالْحَرُورِ، وَمُنْزِلَ الْقُرْآنِ الْعَظِيمِ، وَرَبَّ الْمَلائِكَةِ الْمُقَرَّبِينَ وَالأَنْبِياءِ وَالْمُرْسَلِينَ.

اللّهُمَّ إِنِّي أُجَدِّدُ لَهُ فِي صَبِيحَةِ يَوْمِي هذا وَما عِشْتُ مِنْ أَيّامِي عَهْداً وَعَقْداً وَبَيْعَةً لَهُ فِي عُنُقِي، لا أَحُولُ عَنْها وَلا أَزُولُ أَبَداً.
اللّهُمَّ اجْعَلْنِي مِنْ أَنْصارِهِ وَأَعْوانِهِ، وَالذّابِّينَ عَنْهُ، وَالْمُسارِعِينَ إِلَيْهِ فِي قَضاءِ حَوائِجِهِ، وَالْمُمْتَثِلِينَ لأَوامِرِهِ، وَالْمُحامِينَ عَنْهُ، وَالسّابِقِينَ إِلى إِرادَتِهِ.

اللّهُمَّ أَرِنِي الطَّلْعَةَ الرَّشِيدَةَ، وَالْغُرَّةَ الْحَمِيدَةَ، وَاكْحَلْ ناظِرِي بِنَظْرَةٍ مِنِّي إِلَيْهِ، وَعَجِّلْ فَرَجَهُ، وَسَهِّلْ مَخْرَجَهُ، وَأَوْسِعْ مَنْهَجَهُ، وَاسْلُكْ بِي مَحَجَّتَهُ.
الْعَجَلَ الْعَجَلَ يا مَوْلايَ يا صاحِبَ الزَّمانِ.`
    }
  };

  // =========================================================================
  // Shia Ja'fari Religious Occasions Calendar (key: "month-day")
  // type: 'joy' (فرح ومواليد وأعياد) | 'mourning' (حزن ووفيات) | 'special' (أيام مميزة)
  // =========================================================================
  const OCCASIONS = {
    // محرم (1)
    '1-1': { type: 'mourning', title: 'بداية شهر محرم الحرام وأيام العزاء', message: 'عظّم الله أجورنا وأجوركم بحلول شهر محرم الحرام 🏴🕊️', deeds: ['زيارة عاشوراء', 'الصدقة لدفع البلاء في بداية العام الهجري'] },
    '1-2': { type: 'mourning', title: 'وصول الإمام الحسين (ع) إلى كربلاء', message: 'عظّم الله أجوركم — السلام على الحسين وعلى أولاد الحسين 🕊️' },
    '1-7': { type: 'mourning', title: 'منع الماء عن مخيم الإمام الحسين (ع)', message: 'عظّم الله أجوركم بذكرى سابع محرم الحرام 🏴🕊️' },
    '1-8': { type: 'mourning', title: 'ليلة ويوم الثامن من محرم', message: 'عظّم الله أجوركم — أجرنا وأجركم على السيدة الزهراء (ع) 🕊️' },
    '1-9': { type: 'mourning', title: 'تاسوعاء الحسين والعباس (عليهما السلام)', message: 'عظّم الله أجوركم بيوم تاسوعاء — السلام على أبي الفضل العباس 🏴🕊️' },
    '1-10': { type: 'mourning', title: 'يوم عاشوراء — استشهاد الإمام الحسين (ع)', message: 'عظّم الله أجورنا وأجوركم بمصاب أبي عبد الله الحسين (ع) 🏴🕊️', deeds: ['زيارة عاشوراء', 'قراءة دعاء علقمة'] },
    '1-11': { type: 'mourning', title: 'ليلة الوحشة ويوم الحادي عشر من محرم', message: 'عظّم الله أجوركم بمصاب السيدة زينب (عليها السلام) 🕊️' },
    '1-12': { type: 'mourning', title: 'ذكرى دفن الأجساد الطاهرة بكربلاء', message: 'عظّم الله أجوركم — السلام على الشهداء الأبرار 🕊️' },
    '1-13': { type: 'mourning', title: 'دفن الأجساد الطاهرة والأيام البيض', message: 'عظّم الله أجوركم — السلام على الحسين وأصحابه 🕊️' },
    '1-25': { type: 'mourning', title: 'استشهاد الإمام زين العابدين (ع)', message: 'عظّم الله أجوركم بذكرى استشهاد الإمام علي السجاد (ع) 🏴🕊️' },

    // صفر (2)
    '2-7': { type: 'mourning', title: 'ذكرى استشهاد الإمام الحسن المجتبى (ع) (رواية)', message: 'عظّم الله أجوركم بمصاب كريم أهل البيت (ع) 🕊️' },
    '2-20': { type: 'mourning', title: 'أربعين الإمام الحسين (عليه السلام)', message: 'عظّم الله أجورنا وأجوركم بذكرى الأربعين الحسيني 🏴🕊️', deeds: ['قراءة زيارة الأربعين', 'زيارة عاشوراء'] },
    '2-28': { type: 'mourning', title: 'وفاة النبي الأكرم محمد ﷺ واستشهاد الإمام الحسن (ع)', message: 'عظّم الله أجورنا وأجوركم بذكرى رحيل نبي الرحمة ﷺ 🏴🕊️' },
    '2-29': { type: 'mourning', title: 'استشهاد الإمام علي الرضا (عليه السلام)', message: 'عظّم الله أجوركم بمصاب غريب طوس الإمام الرضا (ع) 🏴🕊️' },
    '2-30': { type: 'mourning', title: 'استشهاد الإمام علي الرضا (عليه السلام)', message: 'عظّم الله أجوركم بمصاب شمس الشموس الإمام الرضا (ع) 🏴🕊️' },

    // ربيع الأول (3)
    '3-8': { type: 'mourning', title: 'استشهاد الإمام الحسن العسكري (ع)', message: 'عظّم الله أجوركم بمصاب الإمام الحسن العسكري (ع) 🏴🕊️' },
    '3-9': { type: 'joy', title: 'فرحة الزهراء (ع) وبداية إمامة المهدي (عج)', message: 'مبارك لكم تتويج صاحب الزمان (عجّل الله فرجه) 🎊✨', deeds: ['دعاء العهد', 'الصدقة وإدخال السرور على الأهل'] },
    '3-17': { type: 'joy', title: 'المولد النبوي الشريف ومولد الإمام الصادق (ع)', message: 'متباركين بمولد نبي الرحمة محمد ﷺ والإمام الصادق (ع) 🎊✨', deeds: ['الغسل والصيام المستحب', 'زيارة النبي ﷺ والإكثار من الصلوات'] },

    // ربيع الآخر (4)
    '4-8': { type: 'joy', title: 'مولد الإمام الحسن العسكري (عليه السلام)', message: 'متباركين بذكرى ولادة الإمام الحسن العسكري (ع) 🎊✨' },

    // جمادى الأولى (5)
    '5-5': { type: 'joy', title: 'مولد السيدة زينب الكبرى (عليها السلام)', message: 'متباركين بذكرى ولادة عقيلة بني هاشم السيدة زينب (ع) 🎊✨' },
    '5-13': { type: 'mourning', title: 'استشهاد السيدة فاطمة الزهراء (ع) — الرواية الأولى', message: 'عظّم الله أجوركم بالأيام الفاطمية ومصاب سيدة نساء العالمين 🏴🕊️' },

    // جمادى الآخرة (6)
    '6-3': { type: 'mourning', title: 'استشهاد السيدة فاطمة الزهراء (ع) — الرواية الثانية', message: 'عظّم الله أجورنا وأجوركم بمصاب الصديقة الطاهرة فاطمة الزهراء (ع) 🏴🕊️', deeds: ['زيارة السيدة الزهراء (ع)', 'تسبيح الزهراء (ع)'] },
    '6-20': { type: 'joy', title: 'مولد السيدة فاطمة الزهراء (عليها السلام)', message: 'متباركين بولادة سيدة نساء العالمين فاطمة الزهراء (ع) 🎊✨', deeds: ['تسبيح الزهراء (ع)', 'إهداء الصلوات للسيدة الزهراء (ع)'] },

    // رجب (7)
    '7-1': { type: 'joy', title: 'غرة شهر رجب ومولد الإمام الباقر (ع)', message: 'مبارك حلول شهر رجب الأصب ومولد الإمام الباقر (ع) 🎊✨', deeds: ['أعمال أول الشهر', 'الاستغفار الرجبّي'] },
    '7-3': { type: 'mourning', title: 'استشهاد الإمام علي الهادي (عليه السلام)', message: 'عظّم الله أجوركم بذكرى استشهاد الإمام الهادي (ع) 🏴🕊️' },
    '7-10': { type: 'joy', title: 'مولد الإمام محمد الجواد (عليه السلام)', message: 'متباركين بمولد باب المراد الإمام الجواد (ع) 🎊✨' },
    '7-13': { type: 'joy', title: 'مولد أمير المؤمنين علي بن أبي طالب (ع) وأول الأيام البيض', message: 'متباركين بولادة وليد الكعبة أمير المؤمنين (ع) 🎊✨', deeds: ['صيام الأيام البيض', 'زيارة أمير المؤمنين (ع)'] },
    '7-15': { type: 'special', title: 'النصف من رجب (يوم أم داود) ووفاة السيدة زينب (ع)', message: 'يوم مبارك لأعمال النصف من رجب ودعاء أم داود 🌿', deeds: ['صيام اليوم الثالث من البيض', 'دعاء أم داود'] },
    '7-25': { type: 'mourning', title: 'استشهاد الإمام موسى الكاظم (عليه السلام)', message: 'عظّم الله أجوركم بمصاب باب الحوائج الإمام الكاظم (ع) 🏴🕊️' },
    '7-27': { type: 'joy', title: 'عيد المبعث النبوي الشريف', message: 'متباركين بعيد المبعث النبوي المبارك 🎊✨', deeds: ['الغسل والصيام', 'الإكثار من الصلاة على محمد وآل محمد'] },

    // شعبان (8)
    '8-3': { type: 'joy', title: 'مولد الإمام الحسين (عليه السلام)', message: 'متباركين بولادة سيد الشهداء الإمام الحسين (ع) 🎊✨' },
    '8-4': { type: 'joy', title: 'مولد أبي الفضل العباس (عليه السلام)', message: 'متباركين بولادة قمر بني هاشم أبي الفضل العباس (ع) 🎊✨' },
    '8-5': { type: 'joy', title: 'مولد الإمام زين العابدين (عليه السلام)', message: 'متباركين بولادة سيد الساجدين الإمام السجاد (ع) 🎊✨' },
    '8-11': { type: 'joy', title: 'مولد علي الأكبر (عليه السلام)', message: 'متباركين بولادة شبيه رسول الله علي الأكبر (ع) 🎊✨' },
    '8-15': { type: 'joy', title: 'النصف من شعبان — مولد الإمام المهدي (عج)', message: 'متباركين بمولد منقذ البشرية صاحب الزمان (عجّل الله فرجه) 🎊✨', deeds: ['دعاء كميل', 'زيارة الإمام الحسين (ع)', 'دعاء الفرج'] },

    // رمضان (9)
    '9-1': { type: 'special', title: 'غرة شهر رمضان المبارك', message: 'مبارك عليكم شهر رمضان الكريم — شهر الرحمة والغفران 🌿', deeds: ['قراءة القرآن الكريم', 'دعاء الافتتاح', 'الصدقة'] },
    '9-10': { type: 'mourning', title: 'وفاة أم المؤمنين السيدة خديجة الكبرى (ع)', message: 'عظّم الله أجوركم بذكرى رحيل أم المؤمنين السيدة خديجة (ع) 🕊️' },
    '9-15': { type: 'joy', title: 'مولد الإمام الحسن المجتبى (عليه السلام)', message: 'متباركين بمولد كريم أهل البيت الإمام الحسن المجتبى (ع) 🎊✨' },
    '9-19': { type: 'mourning', title: 'ليلة القدر الأولى وجرح أمير المؤمنين (ع)', message: 'عظّم الله أجوركم — ليلة القدر الأولى وضربة الإمام علي (ع) 🏴🕊️', deeds: ['إحياء ليلة القدر', 'الغسل ودعاء الجوشن الكبير', 'رفع المصاحف'] },
    '9-21': { type: 'mourning', title: 'ليلة القدر الثانية واستشهاد أمير المؤمنين (ع)', message: 'عظّم الله أجورنا وأجوركم بمصاب أمير المؤمنين علي (ع) 🏴🕊️', deeds: ['إحياء ليلة القدر', 'دعاء الجوشن الكبير', 'الاستغفار'] },
    '9-23': { type: 'special', title: 'ليلة القدر الثالثة (المرجوة)', message: 'ليلة خير من ألف شهر — نسأل الله القبول والمغفرة 🌿', deeds: ['إحياء ليلة القدر', 'سورة العنكبوت والروم والدخان', 'دعاء الجوشن الكبير'] },

    // شوال (10)
    '10-1': { type: 'joy', title: 'عيد الفطر السعيد', message: 'عيدكم مبارك وتقبل الله طاعاتكم بأحسن قبول 🎊✨', deeds: ['زكاة الفطرة', 'صلاة العيد', 'دعاء الندبة'] },
    '10-25': { type: 'mourning', title: 'استشهاد الإمام جعفر الصادق (عليه السلام)', message: 'عظّم الله أجوركم بمصاب رئيس المذهب الإمام الصادق (ع) 🏴🕊️' },

    // ذو القعدة (11)
    '11-1': { type: 'joy', title: 'مولد السيدة فاطمة المعصومة (عليها السلام)', message: 'متباركين بمولد كريمة أهل البيت السيدة المعصومة (ع) 🎊✨' },
    '11-11': { type: 'joy', title: 'مولد الإمام علي الرضا (عليه السلام)', message: 'متباركين بولادة أنيس النفوس الإمام الرضا (ع) 🎊✨' },
    '11-25': { type: 'special', title: 'يوم دحو الأرض المبارك', message: 'يوم دحو الأرض — يوم مبارك للصيام والذكر والدعاء 🌿', deeds: ['صيام يوم دحو الأرض', 'الغسل والذكر والصلاة المستحبة'] },
    '11-29': { type: 'mourning', title: 'استشهاد الإمام محمد الجواد (عليه السلام)', message: 'عظّم الله أجوركم بمصاب الإمام محمد الجواد (ع) 🏴🕊️' },

    // ذو الحجة (12)
    '12-1': { type: 'joy', title: 'ذكرى زواج النورين الإمام علي والسيدة فاطمة (ع)', message: 'متباركين بذكرى الزواج المبارك للنورين (عليهما السلام) 🎊✨' },
    '12-7': { type: 'mourning', title: 'استشهاد الإمام محمد الباقر (عليه السلام)', message: 'عظّم الله أجوركم بمصاب الإمام الباقر (ع) 🏴🕊️' },
    '12-9': { type: 'special', title: 'يوم عرفة المبارك', message: 'يوم عرفة — يوم إجابة الدعاء والمغفرة والرحمة 🌿', deeds: ['دعاء الإمام الحسين (ع) يوم عرفة', 'زيارة الإمام الحسين (ع)', 'الغسل'] },
    '12-10': { type: 'joy', title: 'عيد الأضحى المبارك', message: 'عيدكم مبارك وكل عام وأنتم بخير وطمأنينة 🎊✨', deeds: ['صلاة العيد', 'دعاء الندبة', 'صلة الرحم'] },
    '12-15': { type: 'joy', title: 'مولد الإمام علي الهادي (عليه السلام)', message: 'متباركين بمولد الإمام علي الهادي (ع) 🎊✨' },
    '12-18': { type: 'joy', title: 'عيد الغدير الأغر (عيد الله الأكبر)', message: 'متباركين بعيد الولاية الأكبر عيد الغدير الأغر 🎊✨', deeds: ['الصيام والغسل', 'زيارة أمين الله', 'توسعة الرزق وإدخال السرور'] },
    '12-24': { type: 'joy', title: 'يوم المباهلة ويوم التصدق بالخاتم', message: 'متباركين بيوم المباهلة المبارك 🎊✨' }
  };

  // Resolve today's occasion state based on Ja'fari Hijri date + weekday
  const getOccasionForDate = (jafariInfo, date = new Date()) => {
    const key = `${jafariInfo.month}-${jafariInfo.day}`;
    const exact = OCCASIONS[key];
    if (exact) {
      return {
        ...exact,
        isWhiteDay: jafariInfo.day >= 13 && jafariInfo.day <= 15,
        isFirstOfMonth: jafariInfo.day === 1
      };
    }

    // White Days (الأيام البيض: 13, 14, 15 of any Hijri month)
    if (jafariInfo.day >= 13 && jafariInfo.day <= 15) {
      return {
        type: 'special',
        title: `الأيام البيض (${jafariInfo.day} ${jafariInfo.monthName})`,
        message: 'تذكير لطيف: اليوم من الأيام البيض المباركة — يُستحب صيامه والإكثار من الذكر والصدقة 🌿',
        deeds: ['صيام الأيام البيض', 'الإكثار من الاستغفار والصدقة'],
        isWhiteDay: true,
        isFirstOfMonth: false
      };
    }

    // First day of any Hijri month
    if (jafariInfo.day === 1) {
      return {
        type: 'special',
        title: `أول شهر ${jafariInfo.monthName} الهجري`,
        message: 'بداية شهر هجري مبارك — يُستحب صلاة أول الشهر والصدقة للسلامة والبركة طوال الشهر 🌿',
        deeds: ['صلاة أول الشهر (ركعتان)', 'إخراج صدقة للسلامة في الشهر'],
        isWhiteDay: false,
        isFirstOfMonth: true
      };
    }

    // Friday (يوم الجمعة) or Thursday evening (ليلة الجمعة)
    const dow = date.getDay();
    if (dow === 5) {
      return {
        type: 'special',
        title: 'يوم الجمعة المبارك',
        message: 'جمعة مباركة — يوم البركة والصلوات وقراءة دعاء الندبة وسورة الكهف 🌿',
        deeds: ['غسل يوم الجمعة', 'دعاء الندبة صباحاً', 'دعاء السمات آخر النهار'],
        isWhiteDay: false,
        isFirstOfMonth: false
      };
    }
    if (dow === 4) {
      return {
        type: 'special',
        title: 'يوم الخميس (وليلة الجمعة المباركة)',
        message: 'تذكير لطيف: مساء اليوم ليلة الجمعة المباركة — يُستحب قراءة دعاء كميل والصلوات 🌿',
        deeds: ['دعاء كميل مساءً', 'الإكثار من الصلاة على محمد وآل محمد'],
        isWhiteDay: false,
        isFirstOfMonth: false
      };
    }

    return {
      type: 'normal',
      title: '',
      message: '',
      deeds: [],
      isWhiteDay: false,
      isFirstOfMonth: false
    };
  };

  // Build additional recommended deeds list for today (with optional clickable textKey)
  const getExtraDeedsForDate = (jafariInfo, date = new Date()) => {
    const dow = date.getDay();
    const list = [];

    // Thursday / Friday Eve -> Dua Kumayl
    if (dow === 4) {
      list.push({
        icon: '🌙',
        title: 'دعاء كميل (ليلة الجمعة)',
        desc: 'يُستحب قراءته مساء الخميس وليلة الجمعة لطلب المغفرة والسكينة',
        textKey: 'kumayl'
      });
    }

    // Friday -> Dua Nudba + Ghusl
    if (dow === 5) {
      list.push({
        icon: '☀️',
        title: 'دعاء الندبة (صباح الجمعة)',
        desc: 'يُستحب قراءته صباح الجمعة والأعياد لتجديد الشوق للإمام المهدي (عج)',
        textKey: 'nudba'
      });
      list.push({
        icon: '🌿',
        title: 'غسل الجمعة وسورة الكهف',
        desc: 'غسل الجمعة مستحب مؤكد، وقراءة سورة الكهف ودعاء السمات آخر النهار'
      });
    }

    // Hijri 1st of month
    if (jafariInfo.day === 1) {
      list.push({
        icon: '🌒',
        title: `أعمال أول شهر ${jafariInfo.monthName}`,
        desc: 'صلاة أول الشهر (ركعتان) + صدقة للسلامة والبركة في الشهر الجديد'
      });
    }

    // White Days (13, 14, 15)
    if (jafariInfo.day >= 13 && jafariInfo.day <= 15) {
      list.push({
        icon: '🌕',
        title: `الأيام البيض (${jafariInfo.day} ${jafariInfo.monthName})`,
        desc: 'يُستحب صيام الأيام البيض والإكثار من الذكر والدعاء'
      });
    }

    // Layali al-Qadr (19, 21, 23 Ramadan)
    if (jafariInfo.month === 9 && [19, 21, 23].includes(jafariInfo.day)) {
      list.push({
        icon: '✨',
        title: `أعمال ليلة القدر (${jafariInfo.day} رمضان)`,
        desc: 'الغسل، إحياء الليلة بالذكر، قراءة الجوشن الكبير، ورفع المصاحف'
      });
    }

    // Ziyarat Ashura (always highlighted in Muharram/Safar or available daily)
    list.push({
      icon: '🕌',
      title: 'زيارة عاشوراء المباركة',
      desc: jafariInfo.month === 1 || jafariInfo.month === 2
        ? 'مستحبة بشدة في شهري محرم وصفر لقضاء الحوائج'
        : 'من أعظم الأعمال اليومية المستحبة في مفاتيح الجنان',
      textKey: 'ashura'
    });

    // Dua al-Faraj / Dua al-Ahd
    list.push({
      icon: '🤲',
      title: 'دعاء الفرج (إلهي عظم البلاء)',
      desc: 'لدفع الهم وتفريج الكرب وطمأنينة القلب',
      textKey: 'faraj'
    });

    if (dow !== 4 && dow !== 5) {
      list.push({
        icon: '🌅',
        title: 'دعاء العهد (صباحاً)',
        desc: 'لتجديد العهد الصباحي مع صاحب الزمان (عجّل الله فرجه)',
        textKey: 'ahd'
      });
    }

    return list;
  };

  const getDailyBundle = (date = new Date(), jafariOffset = 0) => {
    const gregorian = getGregorianDateInfo(date);
    const ummAlQura = getUmmAlQuraDateInfo(date);
    const jafari = getJafariDateInfo(date, jafariOffset);
    const weekly = WEEKLY_CONTENT[date.getDay()] || WEEKLY_CONTENT[0];
    const occasion = getOccasionForDate(jafari, date);
    const extraDeeds = getExtraDeedsForDate(jafari, date);

    return {
      gregorian,
      ummAlQura,
      jafari,
      weekly,
      occasion,
      extraDeeds
    };
  };

  return {
    ARABIC_WEEKDAYS,
    HIJRI_MONTHS,
    getGregorianDateInfo,
    getUmmAlQuraDateInfo,
    getJafariDateInfo,
    getDailyBundle,
    EXTRA_TEXTS
  };
})();
```

---

## 5. sync.js

- **المسار:** `sync.js`
- **الوصف:** منطق المزامنة والنسخ الاحتياطي
- **عدد الأسطر:** 306 سطر | **الحجم:** 10.92 KB

```javascript
/* ==========================================================================
   AuraFlow — Cloud-Ready Storage & Cross-Device Sync Layer (Firebase-Ready)
   Provides LocalStorage persistence + structured metadata (schemaVersion,
   updatedAt, deviceId) + pluggable Firebase Firestore/RTDB adapter hooks.
   ========================================================================== */

window.AuraSync = (() => {
  'use strict';

  const STORAGE_KEY = 'auraflow_state_v2';
  const META_KEY = 'auraflow_sync_meta_v2';
  const CLOUD_CFG_KEY = 'auraflow_cloud_config_v1';
  const SCHEMA_VERSION = 4;

  const getOrCreateDeviceId = () => {
    try {
      const meta = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      if (meta.deviceId) return meta.deviceId;
      const id = 'af-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
      localStorage.setItem(META_KEY, JSON.stringify({ ...meta, deviceId: id }));
      return id;
    } catch {
      return 'af-local-device';
    }
  };

  const deviceId = getOrCreateDeviceId();
  let cloudAdapter = null; // Plug Firebase Firestore/RTDB adapter here when enabled
  let statusListeners = [];

  const notifyStatus = (statusObj) => {
    statusListeners.forEach((fn) => {
      try { fn(statusObj); } catch {}
    });
  };

  const getCloudConfig = () => {
    try {
      return JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || 'null');
    } catch {
      return null;
    }
  };

  const saveCloudConfig = (cfg) => {
    try {
      if (!cfg) localStorage.removeItem(CLOUD_CFG_KEY);
      else localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg));
      notifyStatus(getStatus());
    } catch {}
  };

  const getMeta = () => {
    try {
      return JSON.parse(localStorage.getItem(META_KEY) || '{}');
    } catch {
      return {};
    }
  };

  const mergeWithBase = (parsed, defaultStateFactory) => {
    const base = defaultStateFactory();
    if (!parsed || typeof parsed !== 'object') return base;
    const merged = { ...base, ...parsed };

    ['finance', 'kitchen', 'health', 'fitness', 'wardrobe', 'coffeeTea', 'homeNature', 'spiritual', 'artStudio'].forEach((k) => {
      if (base[k] && parsed[k] && typeof parsed[k] === 'object') {
        merged[k] = { ...base[k], ...parsed[k] };
      }
    });

    if (!Array.isArray(merged.smartTasks)) {
      merged.smartTasks = base.smartTasks || [];
    }
    if (!Array.isArray(merged.husbandDays)) {
      merged.husbandDays = base.husbandDays || [5, 6];
    }

    // Migrate legacy waterCups -> waterMl if importing an older backup
    if (parsed.kitchen && typeof parsed.kitchen.waterMl !== 'number' && typeof parsed.kitchen.waterCups === 'number') {
      merged.kitchen.waterMl = parsed.kitchen.waterCups * 250;
    }
    if (merged.kitchen && !Array.isArray(merged.kitchen.waterPresets)) {
      merged.kitchen.waterPresets = base.kitchen.waterPresets;
    }

    // Ensure Reverse Tamara array stays intact
    if (merged.finance && !Array.isArray(merged.finance.reverseTamara)) {
      merged.finance.reverseTamara = base.finance.reverseTamara;
    }

    // Ensure nested Picky Eater profile lists stay intact across older backups
    if (base.kitchen && base.kitchen.pickyEater) {
      const parsedPicky = (parsed.kitchen && parsed.kitchen.pickyEater) || {};
      merged.kitchen.pickyEater = { ...base.kitchen.pickyEater, ...parsedPicky };
      ['disliked', 'addicted', 'challenge', 'produceChallenge'].forEach((listKey) => {
        if (!Array.isArray(merged.kitchen.pickyEater[listKey])) {
          merged.kitchen.pickyEater[listKey] = base.kitchen.pickyEater[listKey];
        }
      });
    }

    if (merged.wardrobe && !Array.isArray(merged.wardrobe.shoppingRenewals)) {
      merged.wardrobe.shoppingRenewals = (base.wardrobe && base.wardrobe.shoppingRenewals) || [];
    }

    // Ensure nested Sourdough, Dough, Protein & Pantry structures stay intact across older backups
    if (base.kitchen && base.kitchen.sourdough) {
      const parsedSd = (parsed.kitchen && parsed.kitchen.sourdough) || {};
      merged.kitchen.sourdough = { ...base.kitchen.sourdough, ...parsedSd };
      if (!merged.kitchen.sourdough.dough || typeof merged.kitchen.sourdough.dough !== 'object') {
        merged.kitchen.sourdough.dough = base.kitchen.sourdough.dough;
      } else {
        merged.kitchen.sourdough.dough = {
          ...base.kitchen.sourdough.dough,
          ...merged.kitchen.sourdough.dough,
          stageDurationsMin: {
            ...base.kitchen.sourdough.dough.stageDurationsMin,
            ...(merged.kitchen.sourdough.dough.stageDurationsMin || {})
          }
        };
      }
      if (!merged.kitchen.sourdough.proteinLogsByDay || typeof merged.kitchen.sourdough.proteinLogsByDay !== 'object') {
        merged.kitchen.sourdough.proteinLogsByDay = {};
      }
      if (!Array.isArray(merged.kitchen.sourdough.recipes)) {
        merged.kitchen.sourdough.recipes = base.kitchen.sourdough.recipes;
      }
    }

    if (base.kitchen && base.kitchen.pantry) {
      const parsedPantry = (parsed.kitchen && parsed.kitchen.pantry) || {};
      merged.kitchen.pantry = { ...base.kitchen.pantry, ...parsedPantry };
      if (!Array.isArray(merged.kitchen.pantry.categories) || !merged.kitchen.pantry.categories.length) {
        merged.kitchen.pantry.categories = base.kitchen.pantry.categories;
      }
    }

    // Ensure wardrobe arrays (including weekendBag) stay intact
    if (base.wardrobe) {
      if (!Array.isArray(merged.wardrobe.outfits)) merged.wardrobe.outfits = base.wardrobe.outfits;
      if (!Array.isArray(merged.wardrobe.closetAudit)) merged.wardrobe.closetAudit = base.wardrobe.closetAudit;
      if (!Array.isArray(merged.wardrobe.weekendBag)) merged.wardrobe.weekendBag = base.wardrobe.weekendBag;
    }

    // Ensure Coffee & Tea and Home Nature arrays stay intact
    if (base.coffeeTea && !Array.isArray(merged.coffeeTea.recipes)) {
      merged.coffeeTea.recipes = base.coffeeTea.recipes;
    }
    if (base.homeNature) {
      if (!Array.isArray(merged.homeNature.plants)) merged.homeNature.plants = base.homeNature.plants;
      if (!Array.isArray(merged.homeNature.fish)) merged.homeNature.fish = base.homeNature.fish;
    }

    if (!Array.isArray(merged.dailyMovedTasks)) merged.dailyMovedTasks = base.dailyMovedTasks;
    if (!Array.isArray(merged.inspirations)) merged.inspirations = base.inspirations;
    if (!Array.isArray(merged.spots)) merged.spots = base.spots;

    // Ensure Art & DIY Crafts Studio structure stays intact
    if (base.artStudio) {
      if (!merged.artStudio || typeof merged.artStudio !== 'object') {
        merged.artStudio = base.artStudio;
      }
      if (!Array.isArray(merged.artStudio.projects)) {
        merged.artStudio.projects = base.artStudio.projects || [];
      }
      if (typeof merged.artStudio.warmupsDone !== 'number') {
        merged.artStudio.warmupsDone = 0;
      }
    }

    // Ensure Therapeutic Skincare & Body Protocol structure stays intact
    if (base.health && base.health.skincareProtocol) {
      const parsedSp = (parsed.health && parsed.health.skincareProtocol) || {};
      merged.health.skincareProtocol = { ...base.health.skincareProtocol, ...parsedSp };
      if (!Array.isArray(merged.health.skincareProtocol.plans) || !merged.health.skincareProtocol.plans.length) {
        merged.health.skincareProtocol.plans = base.health.skincareProtocol.plans;
      }
      if (!Array.isArray(merged.health.skincareProtocol.products)) {
        merged.health.skincareProtocol.products = base.health.skincareProtocol.products || [];
      }
    }

    // Upgrade 4th Core Goal title/description to include Art & DIY Crafts if still on legacy text
    if (Array.isArray(merged.coreGoals)) {
      const selfGoal = merged.coreGoals.find((g) => g && g.id === 'selfcare');
      const baseSelfGoal = Array.isArray(base.coreGoals) ? base.coreGoals.find((g) => g.id === 'selfcare') : null;
      if (selfGoal && baseSelfGoal && selfGoal.title === 'العناية بالذات (بشرة / مانهوا) 🌸') {
        selfGoal.title = baseSelfGoal.title;
        selfGoal.normalDesc = baseSelfGoal.normalDesc;
        selfGoal.lazyDesc = baseSelfGoal.lazyDesc;
      }
    }

    return merged;
  };

  const loadLocal = (defaultStateFactory) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultStateFactory();
      const parsed = JSON.parse(raw);
      return mergeWithBase(parsed, defaultStateFactory);
    } catch {
      return defaultStateFactory();
    }
  };

  const saveLocal = (state) => {
    const nowIso = new Date().toISOString();
    const payload = {
      ...state,
      _sync: {
        schemaVersion: SCHEMA_VERSION,
        updatedAt: nowIso,
        deviceId
      }
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      const meta = getMeta();
      localStorage.setItem(
        META_KEY,
        JSON.stringify({ ...meta, deviceId, lastLocalSave: nowIso, schemaVersion: SCHEMA_VERSION })
      );
      if (cloudAdapter && typeof cloudAdapter.push === 'function') {
        cloudAdapter.push(payload).then(() => {
          const m = getMeta();
          localStorage.setItem(META_KEY, JSON.stringify({ ...m, lastCloudSync: nowIso }));
          notifyStatus(getStatus());
        }).catch(() => {});
      }
    } catch (e) {
      console.warn('AuraSync local save error:', e);
    }
    return payload;
  };

  const resetAllData = (defaultStateFactory) => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('auraflow_state_v1');
    } catch {}
    const fresh = defaultStateFactory();
    saveLocal(fresh);
    notifyStatus(getStatus());
    return fresh;
  };

  const exportBackupJSON = (state) => {
    const payload = {
      ...state,
      _sync: {
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        deviceId
      }
    };
    return JSON.stringify(payload, null, 2);
  };

  const importBackupJSON = (jsonText, defaultStateFactory) => {
    const parsed = JSON.parse(jsonText);
    const merged = mergeWithBase(parsed, defaultStateFactory);
    saveLocal(merged);
    return merged;
  };

  // Register a future Firebase / Supabase adapter implementing { push(payload), pull(), subscribe(cb) }
  const registerCloudAdapter = (adapter) => {
    cloudAdapter = adapter;
    notifyStatus(getStatus());
  };

  const getStatus = () => {
    const meta = getMeta();
    const cfg = getCloudConfig();
    return {
      mode: cloudAdapter ? 'connected' : cfg && cfg.projectId ? 'configured' : 'local-ready',
      deviceId,
      schemaVersion: SCHEMA_VERSION,
      lastLocalSave: meta.lastLocalSave || null,
      lastCloudSync: meta.lastCloudSync || null,
      projectId: cfg ? cfg.projectId : ''
    };
  };

  const onStatusChange = (fn) => {
    statusListeners.push(fn);
  };

  return {
    SCHEMA_VERSION,
    loadLocal,
    saveLocal,
    resetAllData,
    exportBackupJSON,
    importBackupJSON,
    getCloudConfig,
    saveCloudConfig,
    registerCloudAdapter,
    getStatus,
    onStatusChange
  };
})();
```

---

## 6. sw.js

- **المسار:** `sw.js`
- **الوصف:** ملف Service Worker لدعم العمل دون اتصال (PWA)
- **عدد الأسطر:** 49 سطر | **الحجم:** 1.18 KB

```javascript
const CACHE_NAME = 'auraflow-cache-v7';
const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './sync.js',
  './spiritual-data.js',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
```

---

## 7. manifest.json

- **المسار:** `manifest.json`
- **الوصف:** إعدادات تطبيق الويب التقدمي (PWA Manifest)
- **عدد الأسطر:** 27 سطر | **الحجم:** 0.76 KB

```json
{
  "name": "AuraFlow",
  "short_name": "AuraFlow",
  "description": "لوحة تحكم شخصية تفاعلية بنظام الزجاج السائل (Liquid Glass) باللغة العربية لإدارة اليوم، الأهداف، القطة، المالية، المطبخ، الصحة، واللياقة.",
  "start_url": "./index.html",
  "display": "standalone",
  "dir": "rtl",
  "lang": "ar",
  "orientation": "portrait-primary",
  "background_color": "#0F1E2E",
  "theme_color": "#0F1E2E",
  "icons": [
    {
      "src": "./icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "./icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

