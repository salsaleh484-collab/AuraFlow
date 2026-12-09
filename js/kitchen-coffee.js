/* ==========================================================================
   AuraFlow — Kitchen, Sourdough, Protein, Picky Eater & Coffee/Tea (js/kitchen-coffee.js)
   ========================================================================== */

(() => {
  'use strict';

  const App = window.AuraApp;
  const { $, $$, escapeHtml, todayISO, formatTimer, saveState, showToast, burstSparkles, openModal, closeModal, defaultState, addToGroceries, addGroceryUnique } = App;
  const renderAll = () => App.renderAll();

  // =========================================================================
  // Picky Eater Profile & Quick Food Sorter Helpers
  // =========================================================================
  const QUICK_FOOD_SORTER_CATALOG = [
    {
      id: 'herbs',
      label: '🌿 الورقيات والأعشاب',
      items: ['الكزبرة', 'البقدونس', 'الجرجير', 'السبانخ', 'النعناع', 'الريحان', 'الكرفس', 'الشبنت']
    },
    {
      id: 'veggies',
      label: '🥦 الخضار الشائعة',
      items: [
        'الباذنجان', 'البامية', 'الكوسة', 'القرنبيط', 'البروكلي', 'الفلفل الرومي',
        'الطماطم النيئة', 'البصل النيء', 'الثوم', 'الفطر (المشروم)', 'الزيتون',
        'الخيار', 'الجزر', 'البطاطا الحلوة', 'القرع'
      ]
    },
    {
      id: 'protein',
      label: '🍗 اللحوم والبروتين والبحريات',
      items: [
        'الكبدة', 'السمك (سلمون/تونة/كنعد/هامور)', 'الروبيان', 'لحم الغنم', 'اللحم المفروم',
        'صدور الدجاج', 'البيض المسلوق', 'البيض المقلي', 'التوفو',
        'الحبار / الكاليماري', 'الأخطبوط', 'السلطعون (القبقب)', 'المحار', 'الطحال / الكلى', 'لحم الأرنب'
      ]
    },
    {
      id: 'dairy',
      label: '🧀 الألبان والأجبان',
      items: ['الزبادي اليوناني', 'الجبن القريش', 'جبن الفيتا', 'اللبنة', 'الحليب السادة', 'القشطة']
    },
    {
      id: 'grains',
      label: '🌾 الحبوب والبقوليات',
      items: ['الشوفان', 'الكينوا', 'البرغل', 'الفريك', 'العدس', 'الحمص', 'الفول', 'الفاصوليا الحمراء', 'الذرة', 'الباستا', 'الأرز']
    },
    {
      id: 'fruits',
      label: '🍓 الفواكه',
      items: ['الأفوكادو', 'الكيوي', 'الرمان', 'التوت', 'الفراولة', 'المانجو', 'الأناناس', 'البابايا', 'التمر', 'الموز', 'التفاح', 'البرتقال', 'البطيخ']
    },
    {
      id: 'sauces',
      label: '🫙 الصلصات والإضافات',
      items: ['المايونيز', 'الخردل', 'الطحينة', 'زبدة الفول السوداني', 'دبس الرمان', 'الخل', 'القرفة', 'الزنجبيل', 'الكركم', 'الشوكولاتة الداكنة']
    }
  ];

  let quickSorterOpen = false;
  let quickSorterActiveCat = 'all';

  const normalizeFoodKey = (str) => String(str || '').trim().toLowerCase().replace(/^ال/, '');
  const checkFiqhHaram = (foodName) =>
    window.AuraSpiritual && typeof window.AuraSpiritual.isFiqhHaramFood === 'function'
      ? window.AuraSpiritual.isFiqhHaramFood(foodName)
      : { isHaram: false, reason: '' };
  const splitMultiItems = (raw) =>
    String(raw || '')
      .split(/[,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const ensurePickyState = () => {
    const k = App.state.kitchen;
    if (typeof k.pickyCollapsed !== 'boolean') k.pickyCollapsed = true;
    if (!k.pickyEater || typeof k.pickyEater !== 'object') {
      k.pickyEater = {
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
      };
    }
    const pe = k.pickyEater;
    if (!Array.isArray(pe.disliked)) pe.disliked = [];
    if (!Array.isArray(pe.sensitive)) pe.sensitive = [];
    if (!Array.isArray(pe.conditional)) pe.conditional = [];
    if (!Array.isArray(pe.neutral)) pe.neutral = [];
    if (!Array.isArray(pe.loved)) pe.loved = [];
    if (!Array.isArray(pe.unknown)) pe.unknown = [];
    if (!Array.isArray(pe.addicted)) pe.addicted = [];
    if (!Array.isArray(pe.challenge)) pe.challenge = [];
    if (!Array.isArray(pe.produceChallenge)) pe.produceChallenge = [];
    if (typeof pe.bonusPointsEarned !== 'number') pe.bonusPointsEarned = 0;

    // Normalize any legacy string entries in conditional
    pe.conditional = pe.conditional.map((c, i) =>
      typeof c === 'string'
        ? { id: Date.now() + i, name: c, condition: '' }
        : { id: c.id || Date.now() + i, name: String(c.name || '').trim(), condition: String(c.condition || '').trim() }
    );
    return pe;
  };

  const getSortedFoodSet = (pe) => {
    const set = new Set();
    (pe.disliked || []).forEach((x) => set.add(normalizeFoodKey(x)));
    (pe.sensitive || []).forEach((x) => set.add(normalizeFoodKey(x)));
    (pe.conditional || []).forEach((x) => set.add(normalizeFoodKey(typeof x === 'string' ? x : x.name)));
    (pe.neutral || []).forEach((x) => set.add(normalizeFoodKey(x)));
    (pe.loved || []).forEach((x) => set.add(normalizeFoodKey(x)));
    (pe.unknown || []).forEach((x) => set.add(normalizeFoodKey(x)));
    (pe.addicted || []).forEach((x) => set.add(normalizeFoodKey(x)));
    (pe.challenge || []).forEach((x) => set.add(normalizeFoodKey(x && x.name)));
    (pe.produceChallenge || []).forEach((x) => set.add(normalizeFoodKey(x && x.name)));
    return set;
  };

  const addUniqueToPickyList = (pe, listKey, name, extra = {}) => {
    const clean = String(name || '').trim();
    if (!clean) return false;
    const positiveLists = ['conditional', 'neutral', 'loved', 'addicted', 'challenge'];
    if (positiveLists.includes(listKey)) {
      const fiqhCheck = checkFiqhHaram(clean);
      if (fiqhCheck.isHaram) {
        showToast(`⚖️ تنبيه فقهي: "${clean}" محرم فقهياً (${fiqhCheck.reason}) — تم استبعاده من اقتراحات الأطباق.`);
        return false;
      }
    }
    const norm = normalizeFoodKey(clean);
    if (listKey === 'disliked' || listKey === 'sensitive' || listKey === 'neutral' || listKey === 'loved' || listKey === 'unknown' || listKey === 'addicted') {
      if (pe[listKey].some((x) => normalizeFoodKey(x) === norm)) return false;
      pe[listKey].unshift(clean);
      return true;
    }
    if (listKey === 'conditional') {
      const existing = pe.conditional.find((x) => normalizeFoodKey(x.name) === norm);
      if (existing) {
        if (extra.condition) existing.condition = extra.condition;
        return false;
      }
      pe.conditional.unshift({
        id: Date.now() + Math.floor(Math.random() * 10000),
        name: clean,
        condition: String(extra.condition || '').trim()
      });
      return true;
    }
    if (listKey === 'challenge') {
      if (pe.challenge.some((x) => normalizeFoodKey(x.name) === norm)) return false;
      pe.challenge.unshift({
        id: Date.now() + Math.floor(Math.random() * 10000),
        name: clean,
        tried: false,
        triedCount: 0
      });
      return true;
    }
    return false;
  };

  const awardPickyBonus = (pe, winText) => {
    pe.bonusPointsEarned = (pe.bonusPointsEarned || 0) + 10;
    App.state.weeklyPoints = Math.min(100, (App.state.weeklyPoints || 0) + 10);
    App.state.wins.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      text: winText,
      date: todayISO()
    });
  };

  const renderQuickFoodSorter = () => {
    const pe = ensurePickyState();
    const sortedSet = getSortedFoodSet(pe);

    const catStats = QUICK_FOOD_SORTER_CATALOG.map((cat) => {
      const remaining = cat.items.filter((item) => !sortedSet.has(normalizeFoodKey(item)));
      return { ...cat, remaining };
    });
    const totalRemaining = catStats.reduce((sum, c) => sum + c.remaining.length, 0);

    if ($('#pickySorterRemainingBadge')) {
      $('#pickySorterRemainingBadge').textContent =
        totalRemaining > 0 ? `${totalRemaining} صنف متبقي للفرز` : '✅ تم فرز القائمة بالكامل!';
    }

    const panel = $('#pickyQuickSorterPanel');
    if (!panel) return;
    panel.classList.toggle('hidden', !quickSorterOpen);
    if (!quickSorterOpen) return;

    const catsEl = $('#pickySorterCats');
    if (catsEl) {
      const pills = [
        `<button type="button" class="picky-sorter-cat-pill ${quickSorterActiveCat === 'all' ? 'active' : ''}" data-sorter-cat="all">الكل (${totalRemaining})</button>`,
        ...catStats.map(
          (cat) =>
            `<button type="button" class="picky-sorter-cat-pill ${quickSorterActiveCat === cat.id ? 'active' : ''}" data-sorter-cat="${cat.id}">${cat.label} (${cat.remaining.length})</button>`
        )
      ];
      catsEl.innerHTML = pills.join('');
    }

    const itemsEl = $('#pickySorterItems');
    if (!itemsEl) return;

    if (totalRemaining === 0) {
      itemsEl.innerHTML =
        '<div class="glass-card-inner text-muted" style="text-align:center; padding:18px;">🎉 ما شاء الله! قمتِ بفرز جميع الأطعمة في القائمة الجاهزة بالكامل ✨</div>';
      return;
    }

    const visibleCats =
      quickSorterActiveCat === 'all'
        ? catStats.filter((c) => c.remaining.length > 0)
        : catStats.filter((c) => c.id === quickSorterActiveCat);

    if (!visibleCats.length || visibleCats.every((c) => c.remaining.length === 0)) {
      itemsEl.innerHTML =
        '<div class="glass-card-inner text-muted" style="text-align:center; padding:14px;">✅ تم فرز جميع أصناف هذا التصنيف بالكامل! اختاري تصنيفاً آخر ✨</div>';
      return;
    }

    itemsEl.innerHTML = visibleCats
      .map(
        (cat) => `
        <div class="picky-sorter-group">
          <div class="picky-sorter-group-title">${cat.label}</div>
          <div class="picky-sorter-group-grid">
            ${cat.remaining
              .map((food) => {
                const fiqh = checkFiqhHaram(food);
                if (fiqh.isHaram) {
                  return `
              <div class="picky-sorter-row picky-sorter-row-haram">
                <div class="flex-gap" style="flex-wrap:wrap; gap:6px;">
                  <span class="picky-sorter-food-name">${escapeHtml(food)}</span>
                  <span class="fiqh-haram-badge" title="${escapeHtml(fiqh.reason)}">⚖️ محرم فقهياً</span>
                  <span class="picky-sorter-haram-note">مستبعد تلقائياً من اقتراحات الأطباق</span>
                </div>
                <div class="picky-sorter-actions">
                  <button type="button" class="picky-mini-btn mini-rose" data-sort-food="disliked" data-food-name="${escapeHtml(food)}" title="نقل للممنوعات وإخفاؤه من الفرز">🚫 تأكيد الاستبعاد</button>
                </div>
              </div>`;
                }
                return `
              <div class="picky-sorter-row">
                <span class="picky-sorter-food-name">${escapeHtml(food)}</span>
                <div class="picky-sorter-actions">
                  <button type="button" class="picky-mini-btn mini-rose" data-sort-food="disliked" data-food-name="${escapeHtml(food)}" title="إضافة لأكرهها">🚫 أكرهها</button>
                  <button type="button" class="picky-mini-btn mini-orange" data-sort-food="sensitive" data-food-name="${escapeHtml(food)}" title="تتعبني / أتحسس منها">😣 تتعبني</button>
                  <button type="button" class="picky-mini-btn mini-amber" data-sort-food="conditional" data-food-name="${escapeHtml(food)}" title="مقبولة بشروط">🟡 بشروط</button>
                  <button type="button" class="picky-mini-btn mini-mint" data-sort-food="neutral" data-food-name="${escapeHtml(food)}" title="إضافة لعادي / آكلها">🟢 عادي</button>
                  <button type="button" class="picky-mini-btn mini-coral" data-sort-food="loved" data-food-name="${escapeHtml(food)}" title="إضافة لأحبها">😍 أحبها</button>
                  <button type="button" class="picky-mini-btn mini-peach" data-sort-food="addicted" data-food-name="${escapeHtml(food)}" title="إضافة لأدمن عليها">❤️ أدمن عليها</button>
                  <button type="button" class="picky-mini-btn mini-gold" data-sort-food="challenge" data-food-name="${escapeHtml(food)}" title="إضافة للتحدي">✨ للتحدي</button>
                  <button type="button" class="picky-mini-btn mini-plum" data-sort-food="unknown" data-food-name="${escapeHtml(food)}" title="لم أجربها / ما أدري">❓ ما أدري</button>
                </div>
              </div>`;
              })
              .join('')}
          </div>
        </div>`
      )
      .join('');
  };
  const ensurePrepStorageGuide = () => {
    if (!App.state.kitchen) App.state.kitchen = defaultState().kitchen;
    if (!App.state.kitchen.prepStorageGuide || typeof App.state.kitchen.prepStorageGuide !== 'object') {
      App.state.kitchen.prepStorageGuide = defaultState().kitchen.prepStorageGuide;
    }
    const g = App.state.kitchen.prepStorageGuide;
    if (!Array.isArray(g.sections) || !g.sections.length) {
      g.sections = defaultState().kitchen.prepStorageGuide.sections;
    }
    if (!Array.isArray(g.quickSavers) || !g.quickSavers.length) {
      g.quickSavers = defaultState().kitchen.prepStorageGuide.quickSavers;
    }
    if (!Array.isArray(g.customTips)) g.customTips = [];
    if (!Array.isArray(g.freezerStock)) g.freezerStock = [];
    return g;
  };

  const renderPrepStorageGuide = () => {
    if (!$('#prepStorageGuideCard')) return;
    const g = ensurePrepStorageGuide();

    const sectionsGrid = $('#prepGuideSectionsGrid');
    if (sectionsGrid) {
      sectionsGrid.innerHTML = g.sections
        .map(
          (sec) => `
        <div class="prep-guide-section">
          <h3>${escapeHtml(sec.title)}</h3>
          <ul class="prep-guide-list">
            ${(sec.tips || []).map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}
          </ul>
        </div>`
        )
        .join('');
    }

    const isLowEnergy = App.state.energy === 'low';
    if ($('#prepQuickSaversBox')) {
      $('#prepQuickSaversBox').classList.toggle('energy-low-active', isLowEnergy);
    }
    if ($('#quickSaversEnergyTag')) {
      $('#quickSaversEnergyTag').textContent = isLowEnergy ? '🔋 مقترح الآن لطاقتكِ المنخفضة!' : 'جاهزة للطوارئ';
    }
    if ($('#prepQuickSaversList')) {
      $('#prepQuickSaversList').innerHTML = g.quickSavers
        .map(
          (s) => `
        <div class="check-item">
          <span>⚡ ${escapeHtml(s)}</span>
          <button type="button" class="btn btn-sm btn-gold" data-prep-grocery-text="${escapeHtml(s)}" title="إضافة مكوناته للمقاضي">🛒 للمقاضي</button>
        </div>`
        )
        .join('');
    }

    if ($('#prepCustomTipsList')) {
      $('#prepCustomTipsList').innerHTML = g.customTips.length
        ? g.customTips
            .map(
              (tip) => `
          <div class="check-item">
            <span>💡 ${escapeHtml(tip.text)}</span>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-gold" data-prep-grocery-text="${escapeHtml(tip.text)}" title="أضف للمقاضي">🛒</button>
              <button type="button" class="btn btn-sm" data-del-prep-tip="${tip.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted" style="font-size:0.8rem;">أضيفي أي نصيحة حفظ خاصة بكِ أو غرض تريدين تحويله للمقاضي ✨</p>';
    }

    if ($('#freezerItemDateInput') && !$('#freezerItemDateInput').value) {
      $('#freezerItemDateInput').value = todayISO();
    }
    if ($('#freezerStockCountBadge')) {
      $('#freezerStockCountBadge').textContent = `❄️ ${g.freezerStock.length} أصناف بالفريزر`;
    }
    if ($('#freezerStockList')) {
      $('#freezerStockList').innerHTML = g.freezerStock.length
        ? g.freezerStock
            .map(
              (item) => `
          <div class="check-item">
            <div>
              <strong>❄️ ${escapeHtml(item.name)}</strong>
              <div class="text-muted" style="font-size:0.8rem;">
                الكمية: <strong>${escapeHtml(item.qty || 'غير محددة')}</strong>
                ${item.date ? ` • 📅 تاريخ التفريز: ${escapeHtml(item.date)}` : ''}
              </div>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-sky" data-edit-freezer-qty="${item.id}" title="تعديل الكمية المتبقية">✏️ الكمية</button>
              <button type="button" class="btn btn-sm btn-gold" data-prep-grocery-text="${escapeHtml(item.name)}" title="إضافة للمقاضي">🛒</button>
              <button type="button" class="btn btn-sm" data-del-freezer-item="${item.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted" style="font-size:0.82rem;">سجّلي أصناف الفريزر وتاريخ تفريزها لسهولة التخطيط بدون أكل جاهز ❄️</p>';
    }
  };

  const renderKitchen = () => {
    const k = App.state.kitchen;
    renderPrepStorageGuide();
    if (typeof renderMealPrepPlanner === 'function') renderMealPrepPlanner();
    $$('[data-mealprep]').forEach((b) => b.classList.toggle('active', b.dataset.mealprep === k.mealPrepMode));
    const mealStyle = k.mealStyleMode === 'flexible' ? 'flexible' : 'healthy';
    $$('[data-mealstyle]').forEach((b) => b.classList.toggle('active', b.dataset.mealstyle === mealStyle));
    if ($('#mealStyleDesc')) {
      $('#mealStyleDesc').textContent =
        mealStyle === 'flexible'
          ? 'تحضير بالطريقة المعتادة اللذيذة بدون تقييد (مع الالتزام ببصمتكِ الغذائية)'
          : 'تحضير خفيف بالفرن/الشوي وتقليل الدهون والسكر';
    }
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

    // Picky Eater Profile (Collapsible • 4 Interactive Lists + Produce Challenge + Quick Sorter)
    const pe = ensurePickyState();
    const isCollapsed = Boolean(k.pickyCollapsed);
    const triedTotal =
      (pe.challenge || []).reduce((acc, c) => acc + (c.triedCount || (c.tried ? 1 : 0)), 0) +
      (pe.produceChallenge || []).reduce((acc, c) => acc + (c.triedCount || (c.tried ? 1 : 0)), 0);

    if ($('#pickyBonusBadge')) {
      $('#pickyBonusBadge').textContent = `🌟 تحديات منجزة: ${triedTotal} (+${pe.bonusPointsEarned || 0} نقطة)`;
    }

    const collapseBtn = $('#togglePickyCollapseBtn');
    if (collapseBtn) {
      collapseBtn.classList.add('card-fold-btn');
      collapseBtn.textContent = isCollapsed ? '▾' : '▴';
      collapseBtn.title = isCollapsed ? 'عرض التفاصيل' : 'طيّ البطاقة';
      collapseBtn.setAttribute('aria-label', isCollapsed ? 'عرض التفاصيل' : 'طيّ البطاقة');
      collapseBtn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
    }
    if ($('#pickyCardBody')) {
      $('#pickyCardBody').classList.toggle('hidden', isCollapsed);
    }
    const summaryEl = $('#pickyCollapsedSummary');
    if (summaryEl) {
      summaryEl.classList.toggle('hidden', !isCollapsed);
      summaryEl.innerHTML = `
        <span class="picky-summary-pill pill-disliked">🚫 ${pe.disliked.length} ممنوعة</span>
        <span class="picky-summary-pill pill-sensitive">😣 ${pe.sensitive.length} تتعبني</span>
        <span class="picky-summary-pill pill-conditional">🟡 ${pe.conditional.length} بشروط</span>
        <span class="picky-summary-pill pill-neutral">🟢 ${pe.neutral.length} عادي</span>
        <span class="picky-summary-pill pill-loved">😍 ${pe.loved.length} أحبها</span>
        <span class="picky-summary-pill pill-addicted">❤️ ${pe.addicted.length} أدمن عليها</span>
        <span class="picky-summary-pill pill-challenge">✨ ${pe.challenge.length} تحدي</span>
        <span class="picky-summary-pill pill-unknown">❓ ${pe.unknown.length} ما أدري</span>
        <span class="picky-summary-pill pill-produce">🥦 ${pe.produceChallenge.length} خضار وفواكه</span>
      `;
    }

    // List 1: Disliked with smart promote/conditional buttons
    if ($('#pickyDislikedList')) {
      $('#pickyDislikedList').innerHTML = pe.disliked.length
        ? pe.disliked
            .map(
              (item, idx) => `
          <div class="picky-smart-row">
            <strong>🚫 ${escapeHtml(item)}</strong>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="picky-mini-btn mini-gold" data-promote-disliked-challenge="${idx}" title="ترقية لقائمة التحدي اللطيف">✨ ترقية للتحدي</button>
              <button type="button" class="picky-mini-btn mini-amber" data-move-disliked-conditional="${idx}" title="نقل لمقبولة بشروط">🟡 بشروط</button>
              <button type="button" class="btn btn-sm" data-del-picky="disliked:${idx}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">لا توجد عناصر بعد — أضيفي أول صنف أو استخدمي الفرز السريع ✨</span>';
    }

    // Sensitive / Digestive Discomfort or Allergy
    if ($('#pickySensitiveList')) {
      $('#pickySensitiveList').innerHTML = pe.sensitive.length
        ? pe.sensitive
            .map(
              (item, idx) => `
          <div class="picky-smart-row">
            <strong>😣 ${escapeHtml(item)}</strong>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="picky-mini-btn mini-amber" data-move-sensitive-conditional="${idx}" title="نقل لمقبولة بشروط">🟡 بشروط</button>
              <button type="button" class="picky-mini-btn mini-mint" data-move-sensitive-neutral="${idx}" title="نقل لعادي">🟢 عادي</button>
              <button type="button" class="picky-mini-btn mini-rose" data-move-sensitive-disliked="${idx}" title="نقل لأكرهها">🚫 لأكرهها</button>
              <button type="button" class="btn btn-sm" data-del-picky="sensitive:${idx}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أضيفي الأطعمة التي تسبب حساسية أو ثقلاً لاستبعادها صحياً 😣</span>';
    }

    // List 2: Conditional / Accepted with conditions (Golden/Amber)
    if ($('#pickyConditionalList')) {
      $('#pickyConditionalList').innerHTML = pe.conditional.length
        ? pe.conditional
            .map(
              (item) => `
          <div class="picky-smart-row">
            <div>
              <strong>🟡 ${escapeHtml(item.name)}</strong>
              <div>
                <span class="picky-cond-note">${item.condition ? escapeHtml(item.condition) : 'اضغطي ✏️ لكتابة الشرط'}</span>
              </div>
            </div>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="picky-mini-btn mini-amber" data-edit-conditional="${item.id}" title="كتابة أو تعديل الشرط">✏️ الشرط</button>
              <button type="button" class="picky-mini-btn mini-peach" data-move-conditional-addicted="${item.id}" title="نقل لأدمن عليها">❤️ لأدمن عليها</button>
              <button type="button" class="picky-mini-btn mini-rose" data-move-conditional-disliked="${item.id}" title="نقل لأكرهها">🚫 لأكرهها</button>
              <button type="button" class="btn btn-sm" data-del-picky="conditional:${item.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">مثلاً: الكوسة (محشي أو مبشورة)، الجزر (مطبوخ)... 🟡</span>';
    }

    // List 3: Neutral / Acceptable Normally
    if ($('#pickyNeutralList')) {
      $('#pickyNeutralList').innerHTML = pe.neutral.length
        ? pe.neutral
            .map(
              (item, idx) => `
          <div class="picky-smart-row">
            <strong>🟢 ${escapeHtml(item)}</strong>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="picky-mini-btn mini-peach" data-move-neutral-addicted="${idx}" title="نقل لأدمن عليها">❤️ لأدمن عليها</button>
              <button type="button" class="picky-mini-btn mini-amber" data-move-neutral-conditional="${idx}" title="نقل لمقبولة بشروط">🟡 بشروط</button>
              <button type="button" class="picky-mini-btn mini-rose" data-move-neutral-disliked="${idx}" title="نقل لأكرهها">🚫 لأكرهها</button>
              <button type="button" class="btn btn-sm" data-del-picky="neutral:${idx}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أضيفي الأطعمة العادية التي تأكلينها بشكل طبيعي لتنويع جدولكِ 🟢</span>';
    }

    // Loved / Favorite Everyday Foods
    if ($('#pickyLovedList')) {
      $('#pickyLovedList').innerHTML = pe.loved.length
        ? pe.loved
            .map(
              (item, idx) => `
          <div class="picky-smart-row">
            <strong>😍 ${escapeHtml(item)}</strong>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="picky-mini-btn mini-peach" data-move-loved-addicted="${idx}" title="ترقية لأدمن عليها">❤️ ترقية لأدمن عليها</button>
              <button type="button" class="picky-mini-btn mini-mint" data-move-loved-neutral="${idx}" title="نقل لعادي">🟢 نقل لعادي</button>
              <button type="button" class="picky-mini-btn mini-amber" data-move-loved-conditional="${idx}" title="نقل لمقبولة بشروط">🟡 بشروط</button>
              <button type="button" class="picky-mini-btn mini-orange" data-move-loved-sensitive="${idx}" title="نقل لتتعبني">😣 تتعبني</button>
              <button type="button" class="btn btn-sm" data-del-picky="loved:${idx}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أضيفي أكلاتكِ المفضلة التي تحبينها لبناء جدول وجباتكِ 😍</span>';
    }

    // List 4: Addicted
    if ($('#pickyAddictedList')) {
      $('#pickyAddictedList').innerHTML = pe.addicted.length
        ? pe.addicted
            .map(
              (item, idx) => `
        <span class="picky-chip">
          <span>❤️ ${escapeHtml(item)}</span>
          <button type="button" data-del-picky="addicted:${idx}" title="حذف">✕</button>
        </span>`
            )
            .join('')
        : '<span class="text-muted">لا توجد عناصر بعد — أضيفي أكلاتكِ المفضلة أيام الكسل ❤️</span>';
    }

    // List 4: Gentle Challenge with flexible post-trial move buttons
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
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-sky" data-grocery-picky="${escapeHtml(c.name)}" title="أضف للمقاضي">🛒</button>
              <button type="button" class="btn btn-sm ${c.tried ? 'btn-mint' : 'btn-gold'}" data-try-challenge="${c.id}">
                ${c.tried ? '🎉 مجدداً (+10)' : '🎉 جربتها!'}
              </button>
              <button type="button" class="picky-mini-btn mini-peach" data-move-challenge-addicted="${c.id}" title="نقل لأدمن عليها (+10 نقاط مكافأة)">❤️ نقل لأدمن عليها</button>
              <button type="button" class="picky-mini-btn mini-rose" data-move-challenge-disliked="${c.id}" title="نقل لأكرهها بدون تأنيب">🚫 نقل لأكرهها</button>
              <button type="button" class="btn btn-sm" data-del-picky="challenge:${c.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أضيفي أكلة جديدة تودين التشجع لتجربتها 💛</span>';
    }

    // List 6: Unknown / Haven't Tried Yet
    if ($('#pickyUnknownList')) {
      $('#pickyUnknownList').innerHTML = pe.unknown.length
        ? pe.unknown
            .map(
              (item, idx) => `
          <div class="picky-smart-row">
            <strong>❓ ${escapeHtml(item)}</strong>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="picky-mini-btn mini-gold" data-move-unknown-challenge="${idx}" title="نقل لقائمة التحدي اللطيف">✨ نقل للتحدي</button>
              <button type="button" class="picky-mini-btn mini-mint" data-move-unknown-neutral="${idx}" title="نقل لعادي / آكلها">🟢 عادي</button>
              <button type="button" class="picky-mini-btn mini-peach" data-move-unknown-addicted="${idx}" title="نقل لأدمن عليها">❤️ أدمن عليها</button>
              <button type="button" class="picky-mini-btn mini-rose" data-move-unknown-disliked="${idx}" title="نقل لأكرهها">🚫 أكرهها</button>
              <button type="button" class="btn btn-sm" data-del-picky="unknown:${idx}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أصناف لم تتذوقيها بعد — صنّفيها هنا لتجربتها أو فرزها لاحقاً ❓</span>';
    }

    // List 5: Veggies, Fruits & Grains Mini Challenge with flexible post-trial move buttons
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
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-sky" data-grocery-picky="${escapeHtml(item.name)}" title="أضف للمقاضي">🛒</button>
              <button type="button" class="btn btn-sm ${item.tried ? 'btn-mint' : 'btn-gold'}" data-try-produce="${item.id}">
                ${item.tried ? '✅ مجدداً!' : 'جربته بنجاح! ✅'}
              </button>
              <button type="button" class="picky-mini-btn mini-peach" data-move-produce-addicted="${item.id}" title="نقل لأدمن عليها (+10 نقاط مكافأة)">❤️ نقل لأدمن عليها</button>
              <button type="button" class="picky-mini-btn mini-rose" data-move-produce-disliked="${item.id}" title="نقل لأكرهها بدون تأنيب">🚫 نقل لأكرهها</button>
              <button type="button" class="btn btn-sm" data-del-produce="${item.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<span class="text-muted">أضيفي نوع خضار أو فاكهة أو حبوب جديدة لتجربتها هذا الأسبوع 🥦🍎🌾</span>';
    }

    renderQuickFoodSorter();

    renderSourdoughPantry();
    renderDailyCalories();
    renderFoodWisdom();
  };

  // =========================================================================
  // Food Wisdom Card: Ahl al-Bayt (AS) Etiquette + Scientific Benefits
  // =========================================================================
  const FOOD_WISDOM_DATA = [
    {
      id: 'pomegranate',
      name: 'الرمان 🍎',
      tag: 'فاكهة',
      ahlAlBayt: 'ورد في الروايات عن أهل البيت (ع) أن أكل الرمان (وخاصةً بشحمه الأبيض الداخلي) يُنير القلب ويدبغ المعدة ويزيد في الذهن، ويُستحب أكله يوم الجمعة أو صباحاً.',
      science: 'غني بمضادات الأكسدة القوية (البونيكالاجين) وفيتامين C، يدعم نضارة البشرة، يقلل الالتهابات، ويحسّن الهضم وتوازن بكتيريا الأمعاء.'
    },
    {
      id: 'dates',
      name: 'التمر 🌴',
      tag: 'طاقة وشفاء',
      ahlAlBayt: 'أوصى أهل البيت (ع) بالإفطار على التمر أو تناوله صباحاً لما فيه من بركة وطاقة طيبة وتقوية للبدن، مع الاعتدال وعدم الإفراط.',
      science: 'مصدر طبيعي للألياف والبوتاسيوم والمغنيسيوم والحديد، يمنح طاقة متوازنة، يسهّل الهضم، ويدعم توازن الهرمونات الأنثوية.'
    },
    {
      id: 'quince',
      name: 'السفرجل 🍐',
      tag: 'فاكهة',
      ahlAlBayt: 'ورد في الآثار المأثورة عن أهل البيت (ع) أن السفرجل يُجمّ القلب، ويقوّي الفؤاد، ويحسّن الخلق، ويُذكر بخير لصحة الحامل والطفل.',
      science: 'يحتوي على ألياف البكتين المهدّئة للمعدة ومضادات أكسدة وفيتامين C، مما يدعم صحة الجهاز الهضمي ونضارة البشرة.'
    },
    {
      id: 'olive-oil',
      name: 'زيت الزيتون 🫒',
      tag: 'دهون صحية',
      ahlAlBayt: 'ورد الحث على الائتدام بالزيت (زيت الزيتون) والادهان به، وأنه من شجرة مباركة يهدّئ الجوف ويقوّي البدن.',
      science: 'دهون أحادية غير مشبعة وبوليفينولات تدعم توازن الهرمونات، ترطيب البشرة ولمعان الشعر، وصحة القلب وامتصاص الفيتامينات.'
    },
    {
      id: 'honey',
      name: 'العسل 🍯',
      tag: 'شفاء',
      ahlAlBayt: 'جاء في الروايات أن العسل شفاء وبركة ويُذهب البلغم ويريح المعدة، ويُستحب تناوله بماء فاتر باعتدال.',
      science: 'مضاد طبيعي للبكتيريا والأكسدة، يدعم المناعة، يهدّئ بطانة المعدة، ويمنح بديلاً ألطف للسكر المكرر.'
    },
    {
      id: 'fish',
      name: 'السمك 🐟',
      tag: 'بروتين وبحريات',
      ahlAlBayt: 'يُؤكل من البحريات ذو الفلس فقط والروبيان وفق الفقه الجعفري، ووردت توصيات بعدم الجمع بين السمك والبيض أو السمك واللبن/الحليب في وجبة واحدة، ويُستحب أكل تمرة بعده.',
      science: 'مصدر ممتاز لأوميغا 3 والبروتين الصافي السهل الهضم؛ يقلل الالتهابات، يغذّي بصيلات الشعر، ويحافظ على صفاء البشرة وتوازن الهرمونات.'
    },
    {
      id: 'talbinah',
      name: 'التلبينة / الشعير 🌾',
      tag: 'حبوب مريحة',
      ahlAlBayt: 'مأثور أنها تُجمّ فؤاد المحزون وتُريح المعدة وتُعين على تهدئة النفس واستعادة النشاط.',
      science: 'غنية بألياف البيتا جلوكان والمغنيسيوم وفيتامينات B؛ تهدّئ القولون، تدعم هرمون السعادة (السيروتونين)، وتساعد على الشبع المستقر.'
    },
    {
      id: 'vinegar',
      name: 'الخل 🫙',
      tag: 'إدام وهضم',
      ahlAlBayt: 'ورد في الروايات «نعم الإدام الخل» وأنه يشدّ العقل ويقمع الصفراء ويُعين على الهضم عند استخدامه باعتدال مع الطعام.',
      science: 'يساعد حمض الأسيتيك (خاصةً خل التفاح المخفف مع السلطة) على تحسين حساسية الإنسولين، تقليل ارتفاع السكر بعد الوجبة، ودعم الهضم.'
    },
    {
      id: 'salt',
      name: 'الملح 🧂',
      tag: 'آداب البدء والختم',
      ahlAlBayt: 'من أبرز آداب الطعام المأثورة عن أهل البيت (ع) البدء بذرة ملح قبل الطعام والختم بذرة ملح بعده لما فيه من تهيئة للمعدة وحفظ للصحة.',
      science: 'كمية ضئيلة جداً من الملح البحري الطبيعي تحفّز إفراز اللعاب والإنزيمات الهاضمة بلطف وتساعد في توازن السوائل (مع تجنب الإكثار).'
    },
    {
      id: 'etiquette',
      name: 'آداب الطعام العامة 🕌',
      tag: 'آداب وشروط',
      ahlAlBayt: 'التسمية في الأول والحمد في الآخر، غسل اليدين قبل الطعام وبعده، عدم الأكل على الشبع والقيام قبل الامتلاء، تصغير اللقمة وإجادة المضغ، وعدم النفخ في الطعام أو الشراب الساخن.',
      science: 'المضغ البطيء والتوقف قبل الشبع التام يحسّنان امتصاص العناصر الغذائية، يمنعان الانتفاخ وارتجاع المعدة، وينظّمان هرموني الجوع والشبع (اللبتين والغريلين).'
    }
  ];

  let foodWisdomCollapsed = true;
  let foodWisdomFilter = 'all';
  let foodWisdomQuery = '';

  const renderFoodWisdom = () => {
    const card = $('#foodWisdomCard');
    if (!card) return;
    const normQ = normalizeArabicMatch(foodWisdomQuery);
    const filtered = FOOD_WISDOM_DATA.filter((item) => {
      if (foodWisdomFilter !== 'all' && item.id !== foodWisdomFilter) return false;
      if (!normQ) return true;
      return normalizeArabicMatch(`${item.name} ${item.tag} ${item.ahlAlBayt} ${item.science}`).includes(normQ);
    });

    const filterBtns = [
      { id: 'all', label: 'الكل ✨' },
      ...FOOD_WISDOM_DATA.map((x) => ({ id: x.id, label: x.name }))
    ]
      .map(
        (b) => `
      <button type="button" class="btn btn-sm fw-filter-pill ${foodWisdomFilter === b.id ? 'active-state' : ''}" data-fw-filter="${b.id}">
        ${escapeHtml(b.label)}
      </button>`
      )
      .join('');

    const itemsHtml = filtered.length
      ? filtered
          .map(
            (item) => `
          <div class="glass-card-inner fw-item-card">
            <div class="flex-between mb-8">
              <strong style="font-size:0.96rem;">${escapeHtml(item.name)}</strong>
              <span class="badge badge-mint">${escapeHtml(item.tag)}</span>
            </div>
            <div class="fw-sub-box fw-ahl-box mb-8">
              <div class="fw-sub-label">🕌 في روايات وآداب أهل البيت (ع):</div>
              <p>${escapeHtml(item.ahlAlBayt)}</p>
            </div>
            <div class="fw-sub-box fw-sci-box">
              <div class="fw-sub-label">🔬 الفائدة العلمية والصحية:</div>
              <p>${escapeHtml(item.science)}</p>
            </div>
          </div>`
          )
          .join('')
      : '<p class="text-muted">لا توجد نتيجة مطابقة للبحث — جرّبي كلمة أخرى مثل: الرمان، التمر، السمك، الخل، الملح 🌿</p>';

    card.innerHTML = `
      <div class="card-head">
        <div class="card-title-wrap">
          <div class="fw-emblem">📜</div>
          <div>
            <h2 class="card-title">📜🌿 حكمة الغذاء: فوائد الأكلات وآدابها (عند أهل البيت عليهم السلام + علمياً)</h2>
            <p class="card-sub">مرجع سريع لفوائد المكونات وآداب الطعام — مدمج تلقائياً في اقتراحات أطباق Google AI Mode</p>
          </div>
        </div>
        <button type="button" class="btn btn-sm card-fold-btn" data-fw-toggle-collapse aria-expanded="${!foodWisdomCollapsed}" title="${foodWisdomCollapsed ? 'فتح دليل حكمة الغذاء' : 'طيّ البطاقة'}" aria-label="${foodWisdomCollapsed ? 'فتح دليل حكمة الغذاء' : 'طيّ البطاقة'}">${foodWisdomCollapsed ? '▾' : '▴'}</button>
      </div>

      <div class="fw-body ${foodWisdomCollapsed ? 'hidden' : ''}">
        <div class="form-row mb-10">
          <input type="search" id="foodWisdomSearchInput" value="${escapeHtml(foodWisdomQuery)}" placeholder="🔍 ابحثي عن مكون أو أدب طعام (مثلاً: الرمان، السمك، التلبينة، الملح، البشرة)..." />
        </div>
        <div class="fw-filters-row mb-12">${filterBtns}</div>
        <div class="fw-grid">${itemsHtml}</div>
      </div>
    `;
  };

  // =========================================================================
  // Auto-Categorize Pantry Input + Collapsible 1-Tap Quick-Fill Panel
  // =========================================================================
  const normalizeArabicMatch = (str) =>
    String(str || '')
      .trim()
      .toLowerCase()
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[\u064B-\u065F]/g, '');

  const PANTRY_AUTO_CATEGORIES = [
    {
      id: 'cat-grains',
      name: '🌾 الحبوب والأرز والمعكرونة',
      keywords: [
        'ارز', 'رز', 'بسمتي', 'مزه', 'مصري', 'معكرونه', 'مكرونه', 'باستا', 'سباغيتي', 'اقلام', 'لازانيا', 'نودلز', 'اندومي',
        'شوفان', 'كينوا', 'برغل', 'فريك', 'جريش', 'هريس', 'عدس', 'حمص', 'فول', 'فاصوليا', 'لوبيا', 'ترمس',
        'دقيق', 'طحين', 'قمح', 'سميد', 'شعيريه', 'خبز', 'توست', 'تورتيلا', 'صامولي', 'بقسماط', 'ذره', 'كورن فليكس', 'جرانولا', 'ساوردو'
      ],
      quickItems: ['أرز بسمتي', 'أرز مصري', 'معكرونة سباغيتي', 'معكرونة أقلام', 'شوفان', 'كينوا', 'برغل', 'دقيق أبيض', 'دقيق قمح كامل']
    },
    {
      id: 'cat-dairy',
      name: '🥛 الألبان والبدائل',
      keywords: [
        'حليب', 'لبن', 'زبادي', 'روب', 'يوناني', 'لبنه', 'جبن', 'جبنه', 'قريش', 'فيتا', 'موزاريلا',
        'شيدر', 'بارميزان', 'حلوم', 'كيري', 'فيلادلفيا', 'قشطه', 'كريمه', 'زبده', 'سمن', 'سمنه', 'لاكتوز', 'بيض'
      ],
      quickItems: ['حليب خالي اللاكتوز', 'زبادي يوناني', 'لبنة', 'جبن قريش', 'جبن فيتا', 'جبن موزاريلا', 'بيض']
    },
    {
      id: 'cat-proteins',
      name: '🍗 البروتينات',
      keywords: [
        'دجاج', 'صدور', 'فخذ', 'افخاذ', 'لحم', 'مفروم', 'ستيك', 'كفته', 'برجر', 'تيركي', 'ديك رومي', 'بط',
        'سلمون', 'تونه', 'سمك', 'فيليه', 'روبيان', 'جمبري', 'كنعد', 'هامور', 'سردين',
        'بروتين', 'واي', 'كولاجين', 'توفو', 'نقانق', 'مرتديلا', 'كبده'
      ],
      quickItems: ['صدور دجاج', 'لحم مفروم', 'سمك سلمون', 'تونة', 'روبيان']
    },
    {
      id: 'cat-spices',
      name: '🌿 البهارات المطحونة والأعشاب',
      keywords: [
        'كمون', 'كركم', 'فلفل اسود', 'فلفل ابيض', 'بابريكا', 'قرفه', 'دارسين', 'هيل', 'قرنفل', 'مسمار',
        'زنجبيل', 'كزبره ناشفه', 'كزبره مطحونه', 'بهار', 'بهارات', 'كاري', 'سماق', 'زعتر', 'اوريغانو', 'اوريجانو',
        'روزماري', 'اكليل الجبل', 'ريحان', 'نعناع مجفف', 'يانسون', 'شمر', 'حلبه', 'جوزه الطيب', 'ثوم بودره', 'بصل بودره',
        'لومي', 'ماجي', 'مرق', 'زعفران', 'مستكه', 'شطه', 'فانيليا', 'بيكنج', 'خميره', 'ملح', 'ايطاليه'
      ],
      quickItems: ['فلفل أسود', 'كمون مطحون', 'كركم', 'بابريكا', 'قرفة مطحونة', 'ثوم بودرة', 'بصل بودرة', 'بهارات إيطالية', 'سماق', 'ملح بحري']
    },
    {
      id: 'cat-veggies',
      name: '🥦 الخضار',
      keywords: [
        'خيار', 'طماطم', 'بندوره', 'بصل', 'ثوم', 'بطاطس', 'بطاطا', 'جزر', 'خس', 'جرجير', 'سبانخ',
        'بقدونس', 'كزبره', 'شبت', 'كوسه', 'باذنجان', 'فلفل رومي', 'فلفل بارد', 'فلفل حار', 'بروكلي', 'قرنبيط', 'زهره',
        'ملفوف', 'كرنب', 'فاصوليا خضراء', 'باميه', 'ملوخيه', 'فطر', 'مشروم', 'شمندر', 'بنجر', 'فجل', 'لفت', 'كرفس', 'نعناع', 'خضار'
      ],
      quickItems: ['خيار', 'طماطم', 'خس', 'جرجير', 'جزر', 'فلفل رومي', 'بطاطا حلوة', 'بصل', 'ثوم', 'كوسة', 'بروكلي']
    },
    {
      id: 'cat-fruits',
      name: '🍎 الفواكه',
      keywords: [
        'تفاح', 'موز', 'برتقال', 'يوسفي', 'افندي', 'ليمون', 'فراوله', 'توت', 'بلوبيري', 'راسبيري',
        'مانجو', 'اناناس', 'كيوي', 'افوكادو', 'رمان', 'عنب', 'بطيخ', 'حبحب', 'شمام', 'خوخ', 'مشمش',
        'برقوق', 'كمثري', 'جوافه', 'تمر', 'رطب', 'تين', 'بابايا', 'كرز', 'فاكهه', 'فواكه'
      ],
      quickItems: ['تفاح', 'موز', 'فراولة', 'توت', 'أفوكادو', 'ليمون', 'برتقال', 'كيوي', 'رمان']
    },
    {
      id: 'cat-sauces',
      name: '🫙 الزيوت والصوصات',
      keywords: [
        'زيت', 'زيتون', 'سمسم', 'صويا', 'صوص', 'صلصه', 'معجون طماطم', 'كاتشب', 'مايونيز', 'خردل', 'ماسترد',
        'طحينه', 'دبس رمان', 'خل', 'بلسمك', 'عسل', 'شراب القيقب', 'ميبل', 'سريراتشا', 'بيستو', 'باربكيو',
        'ترياكي', 'زبده فول سوداني', 'زبده لوز', 'نوتيلا', 'مربي', 'رانش', 'سيزر', 'تتبيله'
      ],
      quickItems: ['زيت زيتون', 'طحينة', 'دبس رمان', 'خل تفاح', 'معجون طماطم', 'عسل طبيعي']
    }
  ];

  // Specific compound phrases checked before single-word fallbacks
  const PANTRY_PRIORITY_RULES = [
    { pattern: /زيت|معجون طماطم|صلصه|صوص|دبس|زبده فول|زبده لوز|خل |طحين(ه|ة)/, catId: 'cat-sauces' },
    { pattern: /ثوم بودر|بصل بودر|فلفل اسود|فلفل ابيض|كزبره ناشف|كزبره مطحون|نعناع مجفف|زنجبيل مطحون/, catId: 'cat-spices' },
    { pattern: /حليب|لاكتوز|زبادي|لبنه|جبن/, catId: 'cat-dairy' }
  ];

  const classifyPantryItem = (rawName) => {
    const norm = normalizeArabicMatch(rawName);
    if (!norm) return { id: 'cat-misc', name: 'أصناف متنوعة 🧺' };

    for (const rule of PANTRY_PRIORITY_RULES) {
      if (rule.pattern.test(norm)) {
        const found = PANTRY_AUTO_CATEGORIES.find((c) => c.id === rule.catId);
        if (found) return found;
      }
    }

    for (const cat of PANTRY_AUTO_CATEGORIES) {
      for (const kw of cat.keywords) {
        if (norm.includes(normalizeArabicMatch(kw))) {
          return cat;
        }
      }
    }
    return { id: 'cat-misc', name: 'أصناف متنوعة 🧺' };
  };

  let pantryQuickFillMode = 'pantry'; // 'pantry' | 'grocery'
  const openQuickFillCats = new Set();

  const addItemToPantryByCategory = (itemName, catDef) => {
    const clean = String(itemName || '').trim();
    if (!clean) return { added: false, updated: false, catName: '' };
    const { pantry } = ensureSourdoughPantryState();
    let targetCat = (pantry.categories || []).find((c) => c.id === catDef.id);
    if (!targetCat) {
      targetCat = { id: catDef.id, name: catDef.name, items: [] };
      pantry.categories.unshift(targetCat);
    }
    targetCat.items = targetCat.items || [];
    const normKey = normalizeFoodKey(clean);
    const existing = targetCat.items.find((it) => normalizeFoodKey(it.name) === normKey);
    if (existing) {
      const wasChanged = existing.status !== 'available';
      existing.status = 'available';
      return { added: false, updated: wasChanged, catName: targetCat.name };
    }
    targetCat.items.unshift({
      id: `it-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name: clean,
      status: 'available'
    });
    return { added: true, updated: false, catName: targetCat.name };
  };

  const renderPantryQuickFill = () => {
    const acc = $('#pantryQuickFillAccordion');
    if (!acc) return;
    const { pantry } = ensureSourdoughPantryState();
    const availSet = new Set();
    (pantry.categories || []).forEach((c) => {
      (c.items || []).forEach((it) => {
        if (it.status === 'available') availSet.add(normalizeFoodKey(it.name));
      });
    });
    const grocerySet = new Set(
      ((App.state.kitchen && App.state.kitchen.groceries) || [])
        .filter((g) => !g.done)
        .map((g) => normalizeFoodKey(g.text))
    );

    $$('#pantryQuickFillModeGroup [data-qf-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.qfMode === pantryQuickFillMode);
    });

    acc.innerHTML = PANTRY_AUTO_CATEGORIES.map((cat) => {
      const isOpen = openQuickFillCats.has(cat.id);
      const chips = cat.quickItems
        .map((item) => {
          const key = normalizeFoodKey(item);
          const isMarked = pantryQuickFillMode === 'pantry' ? availSet.has(key) : grocerySet.has(key);
          return `
            <button type="button" class="pantry-qf-chip ${isMarked ? 'is-marked' : ''}" data-qf-item="${escapeHtml(item)}" data-qf-cat="${cat.id}">
              <span>${isMarked ? '✓' : '+'}</span>
              <span>${escapeHtml(item)}</span>
            </button>`;
        })
        .join('');
      return `
        <details class="pantry-qf-cat" data-qf-details="${cat.id}" ${isOpen ? 'open' : ''}>
          <summary class="pantry-qf-summary">
            <span>${escapeHtml(cat.name)}</span>
            <span class="badge">${cat.quickItems.length}</span>
          </summary>
          <div class="pantry-qf-chips">${chips}</div>
        </details>`;
    }).join('');
  };

  // =========================================================================
  // Daily Calories & Macros Tracker (Synced in Kitchen & Fitness Tabs)
  // =========================================================================
  const QUICK_CALORIE_PRESETS = [
    { key: 'breakfast', label: '+ فطور 350 سعرة', name: 'فطور', calories: 350, protein: 20 },
    { key: 'lunch', label: '+ غداء 450 سعرة', name: 'غداء', calories: 450, protein: 35 },
    { key: 'dinner', label: '+ عشاء 350 سعرة', name: 'عشاء', calories: 350, protein: 22 },
    { key: 'snack', label: '+ سناك/حلى 150 سعرة', name: 'سناك / حلى', calories: 150, protein: 5 },
    { key: 'protein', label: '+ سكوب بروتين 120 سعرة', name: 'سكوب بروتين', calories: 120, protein: 24 }
  ];

  const ensureDailyCaloriesState = () => {
    if (!App.state.kitchen.dailyCalories || typeof App.state.kitchen.dailyCalories !== 'object') {
      App.state.kitchen.dailyCalories = defaultState().kitchen.dailyCalories;
    }
    const dc = App.state.kitchen.dailyCalories;
    if (!Number(dc.calorieGoal) || Number(dc.calorieGoal) <= 0) dc.calorieGoal = 1450;
    if (!Number(dc.proteinGoal) || Number(dc.proteinGoal) <= 0) dc.proteinGoal = 95;
    if (typeof dc.collapsed !== 'boolean') dc.collapsed = false;
    if (!Array.isArray(dc.meals)) dc.meals = [];
    if (!dc.historyByDay || typeof dc.historyByDay !== 'object') dc.historyByDay = {};

    const today = todayISO();
    if (dc.lastDate && dc.lastDate !== today) {
      if (dc.meals.length) {
        dc.historyByDay[dc.lastDate] = {
          calories: dc.meals.reduce((s, m) => s + (Number(m.calories) || 0), 0),
          protein: dc.meals.reduce((s, m) => s + (Number(m.protein) || 0), 0),
          calorieGoal: Number(dc.calorieGoal) || 1450,
          proteinGoal: Number(dc.proteinGoal) || 95,
          mealsCount: dc.meals.length
        };
      }
      dc.meals = [];
      dc.lastDate = today;
      saveState();
    } else if (!dc.lastDate) {
      dc.lastDate = today;
    }
    return dc;
  };

  const renderDailyCalories = () => {
    const cards = $$('[data-calories-card]');
    if (!cards.length) return;
    const dc = ensureDailyCaloriesState();
    const calorieGoal = Math.max(500, Number(dc.calorieGoal) || 1450);
    const proteinGoal = Math.max(20, Number(dc.proteinGoal) || 95);
    const totalCal = dc.meals.reduce((sum, m) => sum + (Number(m.calories) || 0), 0);
    const totalProt = dc.meals.reduce((sum, m) => sum + (Number(m.protein) || 0), 0);

    const calPct = Math.min(100, Math.round((totalCal / calorieGoal) * 100));
    const protPct = Math.min(100, Math.round((totalProt / proteinGoal) * 100));
    const remCal = calorieGoal - totalCal;
    const remProt = proteinGoal - totalProt;

    const calRemainText =
      remCal >= 0
        ? `المتبقي لليوم: ${remCal.toLocaleString('ar-SA')} سعرة ✨`
        : `تجاوز لطيف بـ ${Math.abs(remCal).toLocaleString('ar-SA')} سعرة — توازن بهدوء 🤍`;
    const protRemainText =
      remProt > 0
        ? `المتبقي لهدف البروتين: ${remProt} جم 💪`
        : `أحسنتِ! حققتِ هدف البروتين اليوم (${totalProt} جم) 🎉`;

    const presetsHtml = QUICK_CALORIE_PRESETS.map(
      (p) => `
      <button type="button" class="btn btn-sm cal-preset-btn" data-cal-preset="${p.key}" title="${escapeHtml(p.name)} (${p.calories} سعرة • ${p.protein} جم بروتين)">
        ${escapeHtml(p.label)}
      </button>`
    ).join('');

    const mealsHtml = dc.meals.length
      ? dc.meals
          .map(
            (m) => `
          <div class="cal-meal-row">
            <div class="cal-meal-info">
              <strong>${escapeHtml(m.name)}</strong>
              <span class="text-muted" style="font-size:0.76rem;">${escapeHtml(m.time || '')}</span>
            </div>
            <div class="flex-gap">
              <span class="badge badge-peach">${Number(m.calories) || 0} سعرة</span>
              ${Number(m.protein) > 0 ? `<span class="badge badge-mint">${Number(m.protein)} جم بروتين</span>` : ''}
              <button type="button" class="btn btn-sm" style="padding:2px 7px;" data-del-cal-meal="${escapeHtml(String(m.id))}" title="حذف الوجبة">✕</button>
            </div>
          </div>`
          )
          .join('')
      : '<p class="text-muted" style="font-size:0.82rem; margin:0;">لم تُسجّل وجبات اليوم بعد — استخدمي أزرار الإضافة السريعة أو الإدخال اليدوي 🥗</p>';

    const historyKeys = Object.keys(dc.historyByDay || {})
      .sort()
      .reverse()
      .slice(0, 5);
    const historyHtml = historyKeys.length
      ? `
        <div class="cal-history-strip mt-10">
          <span class="text-muted" style="font-size:0.78rem;">📅 سجل الأيام السابقة:</span>
          <div class="flex-gap" style="flex-wrap:wrap; margin-top:4px;">
            ${historyKeys
              .map((d) => {
                const h = dc.historyByDay[d] || {};
                return `<span class="badge">${escapeHtml(d)}: ${Number(h.calories) || 0} سعرة • ${Number(h.protein) || 0} جم</span>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

    const html = `
      <div class="card-head">
        <div class="card-title-wrap">
          <div class="calories-emblem">🔥</div>
          <div>
            <h2 class="card-title">🔥🥗 متتبع السعرات الحرارية والبروتين اليومي</h2>
            <p class="card-sub">هدف النحت اليومي: ${calorieGoal} سعرة • ${proteinGoal} جم بروتين (يتصفر تلقائياً كل يوم جديد)</p>
          </div>
        </div>
        <div class="flex-gap" style="flex-wrap:wrap;">
          <span class="badge badge-peach">🔥 ${totalCal} / ${calorieGoal}</span>
          <span class="badge badge-mint">💪 ${totalProt} / ${proteinGoal} جم</span>
          <button type="button" class="btn btn-sm card-fold-btn" data-cal-toggle-collapse aria-expanded="${!dc.collapsed}" title="${dc.collapsed ? 'فتح متتبع السعرات' : 'طيّ البطاقة'}" aria-label="${dc.collapsed ? 'فتح متتبع السعرات' : 'طيّ البطاقة'}">${dc.collapsed ? '▾' : '▴'}</button>
        </div>
      </div>

      <div class="calories-card-body ${dc.collapsed ? 'hidden' : ''}">
        <div class="cal-progress-grid mb-12">
          <div class="glass-card-inner cal-meter-box">
            <div class="flex-between mb-6">
              <strong>🔥 السعرات الحرارية</strong>
              <strong class="text-gold">${totalCal} / ${calorieGoal} سعرة</strong>
            </div>
            <div class="progress-track mb-6">
              <div class="progress-fill cal-bar-fill ${remCal < 0 ? 'cal-bar-soft-over' : ''}" style="width:${calPct}%"></div>
            </div>
            <div class="text-muted" style="font-size:0.8rem;">${calRemainText}</div>
          </div>

          <div class="glass-card-inner cal-meter-box">
            <div class="flex-between mb-6">
              <strong>💪 البروتين اليومي</strong>
              <strong style="color:var(--accent-mint);">${totalProt} / ${proteinGoal} جم</strong>
            </div>
            <div class="progress-track mb-6">
              <div class="progress-fill prot-bar-fill" style="width:${protPct}%"></div>
            </div>
            <div class="text-muted" style="font-size:0.8rem;">${protRemainText}</div>
          </div>
        </div>

        <div class="cal-presets-row mb-12">
          ${presetsHtml}
        </div>

        <div class="cal-manual-form glass-card-inner mb-12">
          <div class="cal-manual-grid">
            <input type="text" data-cal-name placeholder="اسم الوجبة (مثلاً: سلمون مشوي مع رز)" />
            <input type="number" data-cal-kcal min="0" max="3000" placeholder="السعرات (مثلاً 420)" />
            <input type="number" data-cal-prot min="0" max="200" placeholder="البروتين جم (اختياري)" />
            <button type="button" class="btn btn-sm btn-mint" data-cal-add-manual>+ تسجيل وجبة</button>
          </div>
        </div>

        <div class="cal-meals-wrap">
          <div class="flex-between mb-8" style="flex-wrap:wrap; gap:8px;">
            <strong style="font-size:0.88rem;">🍽️ وجبات اليوم (${dc.meals.length})</strong>
            <div class="flex-gap">
              <details class="cal-goals-details">
                <summary class="btn btn-sm">⚙️ تعديل الأهداف</summary>
                <div class="cal-goals-popover glass-card-inner mt-8">
                  <div class="form-row">
                    <div>
                      <label class="text-muted" style="font-size:0.76rem;">هدف السعرات اليومي</label>
                      <input type="number" data-cal-goal-input min="800" max="4000" step="50" value="${calorieGoal}" />
                    </div>
                    <div>
                      <label class="text-muted" style="font-size:0.76rem;">هدف البروتين (جم)</label>
                      <input type="number" data-prot-goal-input min="30" max="250" step="5" value="${proteinGoal}" />
                    </div>
                    <div style="display:flex; align-items:flex-end;">
                      <button type="button" class="btn btn-sm btn-gold" data-cal-save-goals>💾 حفظ الأهداف</button>
                    </div>
                  </div>
                </div>
              </details>
              ${dc.meals.length ? '<button type="button" class="btn btn-sm" data-cal-reset-today title="تصفير وجبات اليوم">↺ تصفير اليوم</button>' : ''}
            </div>
          </div>
          <div class="cal-meals-list">${mealsHtml}</div>
          ${historyHtml}
        </div>
      </div>
    `;

    cards.forEach((card) => {
      card.innerHTML = html;
    });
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
    if (!App.state.kitchen.sourdough) {
      App.state.kitchen.sourdough = defaultState().kitchen.sourdough;
    }
    const sd = App.state.kitchen.sourdough;
    if (!sd.dough) sd.dough = defaultState().kitchen.sourdough.dough;
    if (!sd.dough.stageDurationsMin) sd.dough.stageDurationsMin = defaultState().kitchen.sourdough.dough.stageDurationsMin;
    if (!Array.isArray(sd.dough.completedStages)) sd.dough.completedStages = [];
    if (!sd.proteinLogsByDay || typeof sd.proteinLogsByDay !== 'object') sd.proteinLogsByDay = {};
    if (!Array.isArray(sd.recipes)) sd.recipes = [];

    if (!App.state.kitchen.pantry || !Array.isArray(App.state.kitchen.pantry.categories)) {
      App.state.kitchen.pantry = defaultState().kitchen.pantry;
    }
    return { sd, pantry: App.state.kitchen.pantry };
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

    renderPantryQuickFill();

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
    const ct = App.state.coffeeTea || { method: 'V60', grams: 15, ratio: 15 };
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
    const ct = App.state.coffeeTea || { method: 'V60', grams: 15, ratio: 15, currentDrinkLabel: 'قهوة مقطرة V60 (15g)', recipes: [] };
    $$('[data-brew-method]').forEach((b) => b.classList.toggle('active', b.dataset.brewMethod === ct.method));
    $$('[data-brew-ratio]').forEach((b) => b.classList.toggle('active', Number(b.dataset.brewRatio) === Number(ct.ratio)));
    if ($('#coffeeGramsInput')) $('#coffeeGramsInput').value = ct.grams || 15;
    updatePourStageUI();

    const drinkLabel = ct.currentDrinkLabel || `قهوة مقطرة ${ct.method} (${ct.grams}g)`;
    const dessertLabel = (App.state.kitchen && App.state.kitchen.dessertNote && App.state.kitchen.dessertNote.trim()) || 'حصة الحلى اليومية 🍫';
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
    const ct = App.state.coffeeTea || { method: 'V60', grams: 15, currentDrinkLabel: 'قهوة مقطرة V60 (15g)' };
    const drink = ct.currentDrinkLabel || `قهوة مقطرة ${ct.method} (${ct.grams}g)`;
    const dessert = (App.state.kitchen && App.state.kitchen.dessertNote && App.state.kitchen.dessertNote.trim()) || 'حصة الحلى اليومية';

    // Sync with Meal Planner dessert allowance + award self-care & daily reward points
    App.state.kitchen.dessertDone = true;
    App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 8);
    const selfCareGoal = App.state.coreGoals.find((g) => g.id === 'selfcare');
    if (selfCareGoal) selfCareGoal.done = true;
    App.state.wins.push({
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
    if (App.startFloatingTimer) {
      App.startFloatingTimer(`☕🍫 استراحة دافئة: ${drink}`, 15 * 60, null, { category: 'cooking' });
    }
    renderKitchen();
    if (App.renderOverview) App.renderOverview();
    if (App.renderPlanner) App.renderPlanner();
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


  const bindKitchenCoffeeEvents = () => {
    // Kitchen: Meal Schedules, Prep Mode, Dessert, Water, Groceries, Favorites
    $$('[data-mealprep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.kitchen.mealPrepMode = btn.dataset.mealprep;
        if (App.state.kitchen.mealPrepPlanner) {
          App.state.kitchen.mealPrepPlanner.cadence = btn.dataset.mealprep === 'split' ? 'split' : 'full';
        }
        saveState();
        renderKitchen();
      });
    });

    $$('[data-mealstyle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mealstyle === 'flexible' ? 'flexible' : 'healthy';
        App.state.kitchen.mealStyleMode = mode;
        saveState();
        renderKitchen();
        showToast(
          mode === 'flexible'
            ? '😋 تم تفعيل أسلوب الوجبات: مرن / على راحتي — سيُراعى في اقتراحات Google AI!'
            : '🥗 تم تفعيل أسلوب الوجبات: بأكثر طريقة صحية — سيُراعى في اقتراحات Google AI!'
        );
      });
    });

    const saveMeals = (who) => {
      App.state.kitchen.myMeals = $('#myMealsText').value;
      App.state.kitchen.husbandMeals = $('#husbandMealsText').value;
      if (who === 'my') App.state.kitchen.lastUpdatedMy = todayISO();
      if (who === 'husband') App.state.kitchen.lastUpdatedHusband = todayISO();
      saveState();
      renderKitchen();
      showToast('🍽️ تم حفظ وتحديث جدول الوجبات!');
    };
    $('#saveMealsBtn').addEventListener('click', () => saveMeals('both'));
    $('#updateMyMealsBtn').addEventListener('click', () => saveMeals('my'));
    $('#updateHusbandMealsBtn').addEventListener('click', () => saveMeals('husband'));

    $('#toggleDessertDoneBtn').addEventListener('click', (e) => {
      App.state.kitchen.dessertDone = !App.state.kitchen.dessertDone;
      saveState();
      if (App.state.kitchen.dessertDone) burstSparkles(e.clientX, e.clientY);
      renderKitchen();
    });
    $('#dessertNoteInput').addEventListener('change', (e) => {
      App.state.kitchen.dessertNote = e.target.value;
      saveState();
    });
    $('#sugarEmergencyBtn').addEventListener('click', () => openModal('sugarModal'));

    $('#incFastFoodBtn').addEventListener('click', () => {
      App.state.kitchen.fastFoodCount++;
      saveState();
      renderKitchen();
    });
    $('#decFastFoodBtn').addEventListener('click', () => {
      App.state.kitchen.fastFoodCount = Math.max(0, App.state.kitchen.fastFoodCount - 1);
      saveState();
      renderKitchen();
    });

    // Smart Hydration Tracker (ml / L + Custom Presets)
    const addWaterAmount = (ml, e) => {
      const amount = Math.max(0, Number(ml) || 0);
      if (!amount) return;
      const goal = Math.max(200, Number(App.state.kitchen.waterGoalMl) || 2500);
      const prev = Number(App.state.kitchen.waterMl) || 0;
      App.state.kitchen.waterMl = prev + amount;
      saveState();
      if (prev < goal && App.state.kitchen.waterMl >= goal) {
        burstSparkles(e && e.clientX, e && e.clientY);
        showToast('🌊🎉 مبروك! وصلتِ لهدفكِ اليومي في شرب الماء!');
      } else {
        showToast(`💧 تمت إضافة ${amount} مل — انتعاش رائع!`);
      }
      App.renderOverview();
      renderKitchen();
    };

    $('#quickAddWaterBtn').addEventListener('click', (e) => {
      const firstPreset = (App.state.kitchen.waterPresets && App.state.kitchen.waterPresets[0]) || { ml: 250 };
      addWaterAmount(firstPreset.ml, e);
    });
    const resetWaterToday = () => {
      App.state.kitchen.waterMl = 0;
      saveState();
      App.renderOverview();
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
        App.state.kitchen.waterGoalUnit = unit;
        App.state.kitchen.waterGoalMl = unit === 'L' ? Math.round(val * 1000) : Math.round(val);
        saveState();
        App.renderOverview();
        renderKitchen();
        showToast(`💧 تم تحديث هدفك اليومي إلى ${(App.state.kitchen.waterGoalMl / 1000).toFixed(2)} لتر!`);
      });
    }
    if ($('#waterGoalUnitSelect')) {
      $('#waterGoalUnitSelect').addEventListener('change', (e) => {
        const unit = e.target.value;
        App.state.kitchen.waterGoalUnit = unit;
        const goalMl = Math.max(200, Number(App.state.kitchen.waterGoalMl) || 2500);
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
      App.state.kitchen.groceries.unshift({ id: Date.now(), text, owner: $('#groceryOwnerSelect').value, done: false });
      $('#groceryItemInput').value = '';
      saveState();
      renderKitchen();
    });

    if ($('#copyGroceriesWhatsappBtn')) {
      $('#copyGroceriesWhatsappBtn').addEventListener('click', async () => {
        const groceries = (App.state.kitchen && Array.isArray(App.state.kitchen.groceries))
          ? App.state.kitchen.groceries.filter((g) => g && !g.done)
          : [];
        const supplies = (App.state.home && Array.isArray(App.state.home.cleaningSupplies))
          ? App.state.home.cleaningSupplies.filter((s) => s && (s.status === 'out' || s.status === 'low'))
          : [];
        const pantryCats = (App.state.kitchen && App.state.kitchen.pantry && Array.isArray(App.state.kitchen.pantry.categories))
          ? App.state.kitchen.pantry.categories
          : [];
        const pantryOut = [];
        pantryCats.forEach((cat) => {
          (cat.items || []).forEach((it) => {
            if (it && (it.status === 'out' || it.status === 'low')) {
              pantryOut.push(`${it.name}${it.status === 'low' ? ' (قارب)' : ''}`);
            }
          });
        });

        const cleaningRe = /منظف|معقم|مطهر|ملمع|صابون|إسفنج|ممسحة|أكياس قمامة|قفازات|مناديل|مذيب دهون|شامبو تنظيف|منظفات الشقة/i;
        const catRe = /قطة|قطتي|ليتر|رمل|أكل قطط|قطط|خدّاشة|carrier|تطعيم/i;

        const kitchenItems = [];
        const cleaningItems = [];
        const catItems = [];
        const seen = new Set();
        const pushUnique = (arr, label) => {
          const clean = String(label || '').trim();
          const key = clean.toLowerCase();
          if (!clean || seen.has(key)) return;
          seen.add(key);
          arr.push(clean);
        };

        groceries.forEach((g) => {
          const ownerTag = g.owner === 'husband' ? ' (زوجي)' : '';
          const txt = `${g.text}${ownerTag}`;
          if (catRe.test(g.text)) pushUnique(catItems, txt);
          else if (cleaningRe.test(g.text)) pushUnique(cleaningItems, txt);
          else pushUnique(kitchenItems, txt);
        });

        pantryOut.forEach((p) => pushUnique(kitchenItems, p));

        supplies.forEach((s) => {
          const tag = s.status === 'out' ? '🔴 نفد' : '🟡 قارب';
          pushUnique(cleaningItems, `${s.name} (${tag})`);
        });

        if (!App.state.catArrived && Array.isArray(App.state.catPrepChecklist)) {
          App.state.catPrepChecklist
            .filter((c) => c && !c.done)
            .forEach((c) => pushUnique(catItems, c.text));
        }

        const sections = [`🛒 *قائمة المقاضي المرتبة (${todayISO()})*`];
        if (kitchenItems.length) {
          sections.push(`\n🥗 *نواقص المطبخ والمقاضي (${kitchenItems.length}):*\n` + kitchenItems.map((x) => `• ${x}`).join('\n'));
        }
        if (cleaningItems.length) {
          sections.push(`\n🧴 *منظفات وأدوات الشقة (${cleaningItems.length}):*\n` + cleaningItems.map((x) => `• ${x}`).join('\n'));
        }
        if (catItems.length) {
          sections.push(`\n🐱 *مستلزمات القطة (${catItems.length}):*\n` + catItems.map((x) => `• ${x}`).join('\n'));
        }

        if (sections.length === 1) {
          showToast('✨ لا توجد نواقص حالياً في المقاضي أو المنظفات أو مستلزمات القطة!');
          return;
        }

        const msg = sections.join('\n');
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(msg);
          } else {
            const ta = document.createElement('textarea');
            ta.value = msg;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast('📲 تم نسخ قائمة المقاضي مرتبة وجاهزة للواتساب! ✨');
        } catch {
          showToast('⚠️ تعذّر النسخ التلقائي — تأكدي من صلاحية الحافظة');
        }
      });
    }

    $('#addFavDishBtn').addEventListener('click', () => {
      const text = $('#favDishInput').value.trim();
      if (!text) return;
      App.state.kitchen.favDishes.unshift(text);
      $('#favDishInput').value = '';
      saveState();
      renderKitchen();
    });

    // Picky Eater Profile: Collapse Toggle, Quick Food Sorter & Multi-Add for 4 Lists
    if ($('#togglePickyCollapseBtn')) {
      $('#togglePickyCollapseBtn').addEventListener('click', () => {
        ensurePickyState();
        App.state.kitchen.pickyCollapsed = !App.state.kitchen.pickyCollapsed;
        saveState();
        renderKitchen();
      });
    }

    if ($('#toggleQuickSorterBtn')) {
      $('#toggleQuickSorterBtn').addEventListener('click', () => {
        quickSorterOpen = !quickSorterOpen;
        renderQuickFoodSorter();
      });
    }
    if ($('#closeQuickSorterBtn')) {
      $('#closeQuickSorterBtn').addEventListener('click', () => {
        quickSorterOpen = false;
        renderQuickFoodSorter();
      });
    }

    const pickyInputMap = {
      disliked: '#pickyDislikedInput',
      sensitive: '#pickySensitiveInput',
      conditional: '#pickyConditionalInput',
      neutral: '#pickyNeutralInput',
      loved: '#pickyLovedInput',
      unknown: '#pickyUnknownInput',
      addicted: '#pickyAddictedInput',
      challenge: '#pickyChallengeInput'
    };
    const addPickyItem = (listKey, e) => {
      const inputEl = $(pickyInputMap[listKey]);
      if (!inputEl) return;
      const items = splitMultiItems(inputEl.value);
      if (!items.length) return;
      const pe = ensurePickyState();
      const condNoteEl = listKey === 'conditional' ? $('#pickyConditionalNoteInput') : null;
      const condNote = condNoteEl ? condNoteEl.value.trim() : '';

      let addedCount = 0;
      items.forEach((name) => {
        if (addUniqueToPickyList(pe, listKey, name, { condition: condNote })) {
          addedCount++;
        }
      });

      inputEl.value = '';
      if (condNoteEl) condNoteEl.value = '';
      saveState();
      if (addedCount > 0 && e && e.clientX) burstSparkles(e.clientX, e.clientY);
      renderKitchen();
      showToast(
        addedCount > 1
          ? `🍽️ تمت إضافة ${addedCount} أصناف إلى بصمتكِ الغذائية!`
          : addedCount === 1
            ? '🍽️ تم التحديث في بصمتكِ الغذائية!'
            : '✨ الصنف موجود بالفعل في هذه القائمة'
      );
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
    if ($('#pickyConditionalNoteInput')) {
      $('#pickyConditionalNoteInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addPickyItem('conditional');
        }
      });
    }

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
            if (App.startFloatingTimer) {
              App.startFloatingTimer(`🍞 عجين: ${stageInfo.short}`, startSec, null, { category: 'cooking' });
            }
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

      // Pantry: Auto-Categorize Multi-Item Input
      if ($('#aiSuggestBookRecipeBtn')) {
        $('#aiSuggestBookRecipeBtn').addEventListener('click', (e) => {
          if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
          if (typeof App.buildDynamicContextForAI === 'function' && typeof App.triggerGoogleAI === 'function') {
            App.triggerGoogleAI(
              App.buildDynamicContextForAI({ purpose: 'bookRecipe' }),
              'اقتراح وصفة جديدة لكتبي من مخزوني'
            );
          }
        });
      }

      const handleAutoCategorizePantry = (e) => {
        const inp = $('#pantryAutoInput');
        if (!inp) return;
        const items = splitMultiItems(inp.value);
        if (!items.length) {
          showToast('✍️ اكتبي صنفاً واحداً أو أكثر (مفصولة بفاصلة) لتصنيفها تلقائياً.');
          return;
        }
        let addedCount = 0;
        let updatedCount = 0;
        const touchedCats = new Set();

        items.forEach((item) => {
          const catDef = classifyPantryItem(item);
          const res = addItemToPantryByCategory(item, catDef);
          if (res.added) addedCount++;
          else if (res.updated) updatedCount++;
          if (res.catName) touchedCats.add(res.catName);
        });

        inp.value = '';
        saveState();
        if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
        renderSourdoughPantry();
        const catSummary = Array.from(touchedCats).slice(0, 3).join('، ');
        showToast(
          addedCount > 0
            ? `✨ تم تصنيف وإضافة ${addedCount} صنف تلقائياً (${catSummary})!`
            : updatedCount > 0
              ? `🟢 تم تحديث حالة ${updatedCount} صنف إلى متوفر في المخزون!`
              : '🟢 جميع هذه الأصناف موجودة ومتوفرة بالفعل في مخزونكِ!'
        );
      };
      if ($('#pantryAutoAddBtn')) $('#pantryAutoAddBtn').addEventListener('click', handleAutoCategorizePantry);
      if ($('#pantryAutoInput')) {
        $('#pantryAutoInput').addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleAutoCategorizePantry();
          }
        });
      }

      // Pantry: Collapsible 1-Tap Quick-Fill Panel Toggle & Mode Switcher
      if ($('#togglePantryQuickFillBtn') && $('#pantryQuickFillPanel')) {
        $('#togglePantryQuickFillBtn').addEventListener('click', () => {
          const panel = $('#pantryQuickFillPanel');
          const btn = $('#togglePantryQuickFillBtn');
          const isHidden = panel.classList.toggle('hidden');
          btn.setAttribute('aria-expanded', String(!isHidden));
          btn.textContent = isHidden
            ? '⚡ تعبئة سريعة للأصناف الشائعة 🔽'
            : '⚡ تعبئة سريعة للأصناف الشائعة 🔼';
          if (!isHidden) renderPantryQuickFill();
        });
      }
      if ($('#pantryQuickFillModeGroup')) {
        $('#pantryQuickFillModeGroup').addEventListener('click', (e) => {
          const btn = e.target.closest('[data-qf-mode]');
          if (!btn) return;
          pantryQuickFillMode = btn.dataset.qfMode === 'grocery' ? 'grocery' : 'pantry';
          renderPantryQuickFill();
        });
      }
      if ($('#pantryQuickFillAccordion')) {
        $('#pantryQuickFillAccordion').addEventListener('toggle', (e) => {
          const det = e.target;
          if (det && det.dataset && det.dataset.qfDetails) {
            if (det.open) openQuickFillCats.add(det.dataset.qfDetails);
            else openQuickFillCats.delete(det.dataset.qfDetails);
          }
        }, true);

        $('#pantryQuickFillAccordion').addEventListener('click', (e) => {
          const chip = e.target.closest('[data-qf-item]');
          if (!chip) return;
          const itemName = chip.dataset.qfItem;
          const catId = chip.dataset.qfCat;
          if (pantryQuickFillMode === 'grocery') {
            const added = addGroceryUnique(itemName, true);
            saveState();
            renderKitchen();
            if (e.clientX) burstSparkles(e.clientX, e.clientY);
            showToast(added ? `🛒 تمت إضافة "${itemName}" إلى قائمة مقاضيكِ!` : `🛒 "${itemName}" موجود بالفعل في قائمة مقاضيكِ.`);
          } else {
            const catDef = PANTRY_AUTO_CATEGORIES.find((c) => c.id === catId) || classifyPantryItem(itemName);
            const res = addItemToPantryByCategory(itemName, catDef);
            saveState();
            renderSourdoughPantry();
            if (e.clientX) burstSparkles(e.clientX, e.clientY);
            showToast(
              res.added
                ? `🟢 تمت إضافة "${itemName}" إلى ${res.catName}!`
                : res.updated
                  ? `🟢 تم تحديث "${itemName}" إلى متوفر!`
                  : `🟢 "${itemName}" متوفر بالفعل في ${res.catName}.`
            );
          }
        });
      }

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
        App.state.coffeeTea.method = btn.dataset.brewMethod;
        App.state.coffeeTea.currentDrinkLabel = `قهوة مقطرة ${App.state.coffeeTea.method} (${App.state.coffeeTea.grams}g)`;
        saveState();
        renderCoffee();
      });
    });
    $$('[data-brew-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.coffeeTea.ratio = Number(btn.dataset.brewRatio);
        saveState();
        renderCoffee();
      });
    });
    if ($('#coffeeGramsInput')) {
      $('#coffeeGramsInput').addEventListener('input', (e) => {
        App.state.coffeeTea.grams = Math.max(5, Number(e.target.value) || 15);
        App.state.coffeeTea.currentDrinkLabel = `قهوة مقطرة ${App.state.coffeeTea.method} (${App.state.coffeeTea.grams}g)`;
        saveState();
        renderCoffee();
      });
    }
    if ($('#startPourTimerBtn')) {
      $('#startPourTimerBtn').addEventListener('click', () => {
        if (pourTimerInterval) return;
        updatePourStageUI();
        if (App.startFloatingTimer) {
          App.startFloatingTimer('☕ تقطير القهوة (V60)', Math.max(1, 150 - pourSecondsElapsed), null, { category: 'cooking' });
        }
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
        App.state.coffeeTea.recipes = App.state.coffeeTea.recipes || [];
        App.state.coffeeTea.recipes.unshift({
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
        const recipes = (App.state.coffeeTea && App.state.coffeeTea.recipes) || [];
        const box = $('#whatToDrinkResult');
        box.classList.remove('hidden');
        if (!recipes.length) {
          box.innerHTML = '🎲 دفتركِ فارغ حالياً — أضيفي وصفاتكِ المفضلة من الشاي والقهوة أولاً ☕🍵';
          return;
        }
        const pick = recipes[Math.floor(Math.random() * recipes.length)];
        App.state.coffeeTea.currentDrinkLabel = `${pick.name} (${pick.type})`;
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

    // Picky Eater: Veggies, Fruits & Grains Mini Challenge (Supports multi-add with comma)
    const addPickyProduceItem = (e) => {
      const inp = $('#pickyProduceInput');
      const items = splitMultiItems(inp ? inp.value : '');
      if (!items.length) return showToast('أدخلي اسم الخضار أو الفاكهة أو الحبوب أولاً 🥦🍎🌾');
      const pe = ensurePickyState();
      const kind = ($('#pickyProduceKindSelect') && $('#pickyProduceKindSelect').value) || '🥦 خضار';
      let addedCount = 0;
      items.forEach((val, idx) => {
        if (!pe.produceChallenge.some((p) => normalizeFoodKey(p.name) === normalizeFoodKey(val))) {
          pe.produceChallenge.unshift({
            id: Date.now() + idx,
            name: val,
            kind,
            tried: false,
            triedCount: 0,
            lastTriedAt: ''
          });
          addedCount++;
        }
      });
      inp.value = '';
      saveState();
      if (addedCount > 0 && e && e.clientX) burstSparkles(e.clientX, e.clientY);
      renderKitchen();
      showToast(
        addedCount > 1
          ? `🌱 تمت إضافة ${addedCount} أصناف إلى تحدي الخضار والفواكه والحبوب!`
          : addedCount === 1
            ? `🌱 تمت إضافة "${items[0]}" إلى تحدي الخضار والفواكه والحبوب!`
            : '✨ هذا الصنف موجود بالفعل في التحدي'
      );
    };
    if ($('#addPickyProduceBtn')) $('#addPickyProduceBtn').addEventListener('click', addPickyProduceItem);
    if ($('#pickyProduceInput')) {
      $('#pickyProduceInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addPickyProduceItem(e);
      });
    }


    // Delegated Clicks for Kitchen, Water, Groceries, Picky Eater & Coffee/Tea
    document.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'savePresetsBtn') {
        const inputs = $$('[data-preset-edit-idx]');
        inputs.forEach((inp) => {
          const idx = Number(inp.dataset.presetEditIdx);
          const val = Math.max(50, Math.min(5000, Number(inp.value) || 250));
          if (App.state.kitchen.waterPresets && App.state.kitchen.waterPresets[idx]) {
            App.state.kitchen.waterPresets[idx].ml = val;
          }
        });
        saveState();
        if ($('#editPresetsPanel')) $('#editPresetsPanel').classList.add('hidden');
        if (App.renderOverview) App.renderOverview();
        renderKitchen();
        showToast('💧 تم حفظ سعات الأزرار السريعة بنجاح!');
        return;
      }

      const t = e.target.closest(
        '[data-add-water-ml], [data-toggle-grocery], [data-del-grocery], [data-del-fav], [data-del-picky], [data-grocery-picky], [data-try-challenge], [data-try-produce], [data-del-produce], [data-sorter-cat], [data-sort-food], [data-promote-disliked-challenge], [data-move-disliked-conditional], [data-edit-conditional], [data-move-conditional-addicted], [data-move-conditional-disliked], [data-move-neutral-addicted], [data-move-neutral-conditional], [data-move-neutral-disliked], [data-move-loved-addicted], [data-move-loved-neutral], [data-move-loved-conditional], [data-move-loved-sensitive], [data-move-sensitive-conditional], [data-move-sensitive-neutral], [data-move-sensitive-disliked], [data-move-unknown-challenge], [data-move-unknown-neutral], [data-move-unknown-addicted], [data-move-unknown-disliked], [data-move-challenge-addicted], [data-move-challenge-disliked], [data-move-produce-addicted], [data-move-produce-disliked], [data-pair-recipe], [data-grocery-recipe], [data-del-recipe]'
      );
      if (!t) return;

      if (t.dataset.addWaterMl) {
        addWaterAmount(Number(t.dataset.addWaterMl), e);
      } else if (t.dataset.toggleGrocery) {
        const g = App.state.kitchen.groceries.find((x) => String(x.id) === t.dataset.toggleGrocery);
        if (g) {
          g.done = !g.done;
          saveState();
          renderKitchen();
        }
      } else if (t.dataset.delGrocery) {
        const removed = App.state.kitchen.groceries.find((x) => String(x.id) === t.dataset.delGrocery);
        if (!removed) return;
        const idx = App.state.kitchen.groceries.indexOf(removed);
        App.state.kitchen.groceries = App.state.kitchen.groceries.filter((x) => String(x.id) !== t.dataset.delGrocery);
        saveState();
        renderKitchen();
        showToast(`🗑️ تم حذف "${removed.text}" من المقاضي`, {
          onUndo: () => {
            App.state.kitchen.groceries.splice(idx, 0, removed);
            saveState();
            renderKitchen();
            showToast('↩️ تمت استعادة الغرض إلى قائمة المقاضي ✨');
          }
        });
      } else if (t.dataset.delFav !== undefined) {
        const idx = Number(t.dataset.delFav);
        const removed = App.state.kitchen.favDishes[idx];
        App.state.kitchen.favDishes.splice(idx, 1);
        saveState();
        renderKitchen();
        if (removed) {
          showToast(`🗑️ تم حذف "${removed}"`, {
            onUndo: () => {
              App.state.kitchen.favDishes.splice(idx, 0, removed);
              saveState();
              renderKitchen();
            }
          });
        }
      } else if (t.dataset.delPicky) {
        const [key, idOrIdx] = t.dataset.delPicky.split(':');
        const pe = ensurePickyState();
        if (pe && Array.isArray(pe[key])) {
          if (key === 'challenge' || key === 'conditional') {
            pe[key] = pe[key].filter((c) => String(c.id) !== idOrIdx);
          } else {
            pe[key].splice(Number(idOrIdx), 1);
          }
          saveState();
          renderKitchen();
        }
      } else if (t.dataset.sorterCat) {
        quickSorterActiveCat = t.dataset.sorterCat;
        renderQuickFoodSorter();
      } else if (t.dataset.sortFood) {
        const targetList = t.dataset.sortFood;
        const foodName = t.dataset.foodName;
        const pe = ensurePickyState();
        if (targetList === 'conditional') {
          const cond = window.prompt(`كيف تتقبلين "${foodName}"؟ (مثلاً: مبشور، مطبوخ، محشي، في صوص...)`, '');
          if (cond === null) return;
          addUniqueToPickyList(pe, 'conditional', foodName, { condition: cond.trim() });
          saveState();
          renderKitchen();
          showToast(`🟡 تم فرز "${foodName}" في قائمة مقبولة بشروط!`);
        } else {
          addUniqueToPickyList(pe, targetList, foodName);
          saveState();
          if (targetList === 'addicted' || targetList === 'loved' || targetList === 'challenge') burstSparkles(e.clientX, e.clientY);
          renderKitchen();
          const labels = {
            disliked: '🚫 أكلات ممنوعة / أكرهها',
            sensitive: '😣 تتعبني / أتحسس منها',
            neutral: '🟢 عادي / آكلها',
            loved: '😍 أحبها',
            unknown: '❓ ما أدري / لم أجربها',
            addicted: '❤️ أكلات أدمن عليها',
            challenge: '✨ قائمة التحدي اللطيف'
          };
          showToast(`تم فرز "${foodName}" ← ${labels[targetList] || ''}`);
        }
      } else if (t.dataset.promoteDislikedChallenge !== undefined) {
        const idx = Number(t.dataset.promoteDislikedChallenge);
        const pe = ensurePickyState();
        const name = pe.disliked[idx];
        if (!name) return;
        pe.disliked.splice(idx, 1);
        addUniqueToPickyList(pe, 'challenge', name);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        showToast(`✨ خطوة شجاعة! تمت ترقية "${name}" إلى قائمة التحدي اللطيف!`);
      } else if (t.dataset.moveDislikedConditional !== undefined) {
        const idx = Number(t.dataset.moveDislikedConditional);
        const pe = ensurePickyState();
        const name = pe.disliked[idx];
        if (!name) return;
        const cond = window.prompt(`كيف تتقبلين "${name}"؟ (مثلاً: مبشور، مطبوخ، محشي...)`, '');
        if (cond === null) return;
        pe.disliked.splice(idx, 1);
        addUniqueToPickyList(pe, 'conditional', name, { condition: cond.trim() });
        saveState();
        renderKitchen();
        showToast(`🟡 تم نقل "${name}" إلى مقبولة بشروط!`);
      } else if (t.dataset.editConditional) {
        const pe = ensurePickyState();
        const item = pe.conditional.find((c) => String(c.id) === t.dataset.editConditional);
        if (!item) return;
        const nextCond = window.prompt(`عدّلي الشرط لـ "${item.name}":`, item.condition || '');
        if (nextCond === null) return;
        item.condition = nextCond.trim();
        saveState();
        renderKitchen();
        showToast(`✏️ تم تحديث شرط "${item.name}"!`);
      } else if (t.dataset.moveConditionalAddicted) {
        const pe = ensurePickyState();
        const item = pe.conditional.find((c) => String(c.id) === t.dataset.moveConditionalAddicted);
        if (!item) return;
        pe.conditional = pe.conditional.filter((c) => String(c.id) !== t.dataset.moveConditionalAddicted);
        addUniqueToPickyList(pe, 'addicted', item.name);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        showToast(`❤️ رائع! تم نقل "${item.name}" إلى أكلات أدمن عليها!`);
      } else if (t.dataset.moveConditionalDisliked) {
        const pe = ensurePickyState();
        const item = pe.conditional.find((c) => String(c.id) === t.dataset.moveConditionalDisliked);
        if (!item) return;
        pe.conditional = pe.conditional.filter((c) => String(c.id) !== t.dataset.moveConditionalDisliked);
        addUniqueToPickyList(pe, 'disliked', item.name);
        saveState();
        renderKitchen();
        showToast(`🚫 تم نقل "${item.name}" إلى قائمة الممنوعات بهدوء.`);
      } else if (t.dataset.moveNeutralAddicted !== undefined) {
        const idx = Number(t.dataset.moveNeutralAddicted);
        const pe = ensurePickyState();
        const name = pe.neutral[idx];
        if (!name) return;
        pe.neutral.splice(idx, 1);
        addUniqueToPickyList(pe, 'addicted', name);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        showToast(`❤️ تم نقل "${name}" إلى أكلات أدمن عليها!`);
      } else if (t.dataset.moveNeutralConditional !== undefined) {
        const idx = Number(t.dataset.moveNeutralConditional);
        const pe = ensurePickyState();
        const name = pe.neutral[idx];
        if (!name) return;
        const cond = window.prompt(`كيف تتقبلين "${name}"؟ (مثلاً: مبشور، مطبوخ، محشي...)`, '');
        if (cond === null) return;
        pe.neutral.splice(idx, 1);
        addUniqueToPickyList(pe, 'conditional', name, { condition: cond.trim() });
        saveState();
        renderKitchen();
        showToast(`🟡 تم نقل "${name}" إلى مقبولة بشروط!`);
      } else if (t.dataset.moveNeutralDisliked !== undefined) {
        const idx = Number(t.dataset.moveNeutralDisliked);
        const pe = ensurePickyState();
        const name = pe.neutral[idx];
        if (!name) return;
        pe.neutral.splice(idx, 1);
        addUniqueToPickyList(pe, 'disliked', name);
        saveState();
        renderKitchen();
        showToast(`🚫 تم نقل "${name}" إلى قائمة الممنوعات بهدوء.`);
      } else if (t.dataset.moveLovedAddicted !== undefined) {
        const idx = Number(t.dataset.moveLovedAddicted);
        const pe = ensurePickyState();
        const name = pe.loved[idx];
        if (!name) return;
        pe.loved.splice(idx, 1);
        addUniqueToPickyList(pe, 'addicted', name);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        showToast(`❤️ تمت ترقية "${name}" إلى أكلات أدمن عليها!`);
      } else if (t.dataset.moveLovedNeutral !== undefined) {
        const idx = Number(t.dataset.moveLovedNeutral);
        const pe = ensurePickyState();
        const name = pe.loved[idx];
        if (!name) return;
        pe.loved.splice(idx, 1);
        addUniqueToPickyList(pe, 'neutral', name);
        saveState();
        renderKitchen();
        showToast(`🟢 تم نقل "${name}" إلى قائمة عادي / آكلها!`);
      } else if (t.dataset.moveLovedConditional !== undefined) {
        const idx = Number(t.dataset.moveLovedConditional);
        const pe = ensurePickyState();
        const name = pe.loved[idx];
        if (!name) return;
        const cond = window.prompt(`كيف تتقبلين "${name}"؟ (مثلاً: مبشور، مطبوخ، محشي...)`, '');
        if (cond === null) return;
        pe.loved.splice(idx, 1);
        addUniqueToPickyList(pe, 'conditional', name, { condition: cond.trim() });
        saveState();
        renderKitchen();
        showToast(`🟡 تم نقل "${name}" إلى مقبولة بشروط!`);
      } else if (t.dataset.moveLovedSensitive !== undefined) {
        const idx = Number(t.dataset.moveLovedSensitive);
        const pe = ensurePickyState();
        const name = pe.loved[idx];
        if (!name) return;
        pe.loved.splice(idx, 1);
        addUniqueToPickyList(pe, 'sensitive', name);
        saveState();
        renderKitchen();
        showToast(`😣 تم نقل "${name}" إلى تتعبني / أتحسس منها لاستبعادها صحياً.`);
      } else if (t.dataset.moveSensitiveConditional !== undefined) {
        const idx = Number(t.dataset.moveSensitiveConditional);
        const pe = ensurePickyState();
        const name = pe.sensitive[idx];
        if (!name) return;
        const cond = window.prompt(`كيف تتقبلين "${name}" بدون إزعاج للهضم؟`, '');
        if (cond === null) return;
        pe.sensitive.splice(idx, 1);
        addUniqueToPickyList(pe, 'conditional', name, { condition: cond.trim() });
        saveState();
        renderKitchen();
        showToast(`🟡 تم نقل "${name}" إلى مقبولة بشروط!`);
      } else if (t.dataset.moveSensitiveNeutral !== undefined) {
        const idx = Number(t.dataset.moveSensitiveNeutral);
        const pe = ensurePickyState();
        const name = pe.sensitive[idx];
        if (!name) return;
        pe.sensitive.splice(idx, 1);
        addUniqueToPickyList(pe, 'neutral', name);
        saveState();
        renderKitchen();
        showToast(`🟢 تم نقل "${name}" إلى قائمة عادي / آكلها!`);
      } else if (t.dataset.moveSensitiveDisliked !== undefined) {
        const idx = Number(t.dataset.moveSensitiveDisliked);
        const pe = ensurePickyState();
        const name = pe.sensitive[idx];
        if (!name) return;
        pe.sensitive.splice(idx, 1);
        addUniqueToPickyList(pe, 'disliked', name);
        saveState();
        renderKitchen();
        showToast(`🚫 تم نقل "${name}" إلى قائمة الممنوعات.`);
      } else if (t.dataset.moveUnknownChallenge !== undefined) {
        const idx = Number(t.dataset.moveUnknownChallenge);
        const pe = ensurePickyState();
        const name = pe.unknown[idx];
        if (!name) return;
        pe.unknown.splice(idx, 1);
        addUniqueToPickyList(pe, 'challenge', name);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        showToast(`✨ تم نقل "${name}" إلى قائمة التحدي اللطيف لتجربتها!`);
      } else if (t.dataset.moveUnknownNeutral !== undefined) {
        const idx = Number(t.dataset.moveUnknownNeutral);
        const pe = ensurePickyState();
        const name = pe.unknown[idx];
        if (!name) return;
        pe.unknown.splice(idx, 1);
        addUniqueToPickyList(pe, 'neutral', name);
        saveState();
        renderKitchen();
        showToast(`🟢 تم نقل "${name}" إلى قائمة عادي / آكلها!`);
      } else if (t.dataset.moveUnknownAddicted !== undefined) {
        const idx = Number(t.dataset.moveUnknownAddicted);
        const pe = ensurePickyState();
        const name = pe.unknown[idx];
        if (!name) return;
        pe.unknown.splice(idx, 1);
        addUniqueToPickyList(pe, 'addicted', name);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        showToast(`❤️ رائع! تم نقل "${name}" إلى أكلات أدمن عليها!`);
      } else if (t.dataset.moveUnknownDisliked !== undefined) {
        const idx = Number(t.dataset.moveUnknownDisliked);
        const pe = ensurePickyState();
        const name = pe.unknown[idx];
        if (!name) return;
        pe.unknown.splice(idx, 1);
        addUniqueToPickyList(pe, 'disliked', name);
        saveState();
        renderKitchen();
        showToast(`🚫 تم نقل "${name}" إلى قائمة الممنوعات بدون أي ضغط ✨`);
      } else if (t.dataset.moveChallengeAddicted) {
        const pe = ensurePickyState();
        const item = pe.challenge.find((c) => String(c.id) === t.dataset.moveChallengeAddicted);
        if (!item) return;
        pe.challenge = pe.challenge.filter((c) => String(c.id) !== t.dataset.moveChallengeAddicted);
        addUniqueToPickyList(pe, 'addicted', item.name);
        awardPickyBonus(pe, `إنجاز غذائي رائع ❤️: أعجبتني "${item.name}" وانتقلت لأكلات أدمن عليها (+10 نقاط مكافأة)!`);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        if (App.renderOverview) App.renderOverview();
        if (App.renderPlanner) App.renderPlanner();
        showToast(`❤️🎉 مبروك! تم نقل "${item.name}" لأدمن عليها وحصلتِ على +10 نقاط مكافأة!`);
      } else if (t.dataset.moveChallengeDisliked) {
        const pe = ensurePickyState();
        const item = pe.challenge.find((c) => String(c.id) === t.dataset.moveChallengeDisliked);
        if (!item) return;
        pe.challenge = pe.challenge.filter((c) => String(c.id) !== t.dataset.moveChallengeDisliked);
        addUniqueToPickyList(pe, 'disliked', item.name);
        saveState();
        renderKitchen();
        showToast(`🤍 ولا يهمكِ! تم نقل "${item.name}" لقائمة أكرهها — الأهم أنكِ جرّبتِ بدون أي ضغط ✨`);
      } else if (t.dataset.moveProduceAddicted) {
        const pe = ensurePickyState();
        const item = pe.produceChallenge.find((x) => String(x.id) === t.dataset.moveProduceAddicted);
        if (!item) return;
        pe.produceChallenge = pe.produceChallenge.filter((x) => String(x.id) !== t.dataset.moveProduceAddicted);
        addUniqueToPickyList(pe, 'addicted', item.name);
        awardPickyBonus(pe, `تحدي الخضار والفواكه 🥦❤️: أعجبني "${item.name}" وانتقل لأدمن عليها (+10 نقاط مكافأة)!`);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderKitchen();
        if (App.renderOverview) App.renderOverview();
        if (App.renderPlanner) App.renderPlanner();
        showToast(`❤️🎉 رائع! تم نقل "${item.name}" لأدمن عليها وحصلتِ على +10 نقاط مكافأة!`);
      } else if (t.dataset.moveProduceDisliked) {
        const pe = ensurePickyState();
        const item = pe.produceChallenge.find((x) => String(x.id) === t.dataset.moveProduceDisliked);
        if (!item) return;
        pe.produceChallenge = pe.produceChallenge.filter((x) => String(x.id) !== t.dataset.moveProduceDisliked);
        addUniqueToPickyList(pe, 'disliked', item.name);
        saveState();
        renderKitchen();
        showToast(`🤍 بكل لطف! تم نقل "${item.name}" لقائمة أكرهها بدون أي تأنيب ✨`);
      } else if (t.dataset.groceryPicky) {
        addToGroceries(t.dataset.groceryPicky, 'mine');
      } else if (t.dataset.tryChallenge) {
        const pe = App.state.kitchen.pickyEater;
        const item = pe && (pe.challenge || []).find((c) => String(c.id) === t.dataset.tryChallenge);
        if (item) {
          item.tried = true;
          item.triedCount = (item.triedCount || 0) + 1;
          pe.bonusPointsEarned = (pe.bonusPointsEarned || 0) + 10;
          App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 10);
          App.state.wins.push({
            id: Date.now(),
            text: `تحدي الأكل اللطيف: جرّبت "${item.name}" اليوم وحصلت على +10 نقاط مكافأة! 🎉`,
            date: todayISO()
          });
          saveState();
          burstSparkles(e.clientX, e.clientY);
          if (App.renderOverview) App.renderOverview();
          if (App.renderPlanner) App.renderPlanner();
          renderKitchen();
          showToast(`🎉 برافو! جربتِ "${item.name}" وحصلتِ على +10 نقاط مكافأة إضافية!`);
        }
      } else if (t.dataset.tryProduce) {
        const pe = App.state.kitchen && App.state.kitchen.pickyEater;
        const item = pe && (pe.produceChallenge || []).find((x) => String(x.id) === t.dataset.tryProduce);
        if (item) {
          item.tried = true;
          item.triedCount = (item.triedCount || 0) + 1;
          item.lastTriedAt = todayISO();
          pe.bonusPointsEarned = (pe.bonusPointsEarned || 0) + 10;
          App.state.weeklyPoints = Math.min(100, (App.state.weeklyPoints || 0) + 10);
          saveState();
          burstSparkles(e.clientX, e.clientY);
          renderKitchen();
          if (App.renderOverview) App.renderOverview();
          if (App.renderPlanner) App.renderPlanner();
          showToast(`🥦🎉 رائع! جربتِ "${item.name}" بنجاح (+10 نقاط مكافأة)!`);
        }
      } else if (t.dataset.delProduce) {
        const pe = App.state.kitchen && App.state.kitchen.pickyEater;
        if (pe && Array.isArray(pe.produceChallenge)) {
          pe.produceChallenge = pe.produceChallenge.filter((x) => String(x.id) !== t.dataset.delProduce);
          saveState();
          renderKitchen();
        }
      } else if (t.dataset.pairRecipe) {
        const r = (App.state.coffeeTea.recipes || []).find((x) => String(x.id) === t.dataset.pairRecipe);
        if (r) {
          App.state.coffeeTea.currentDrinkLabel = `${r.name} (${r.type})`;
          saveState();
          renderCoffee();
          showToast(`☕ تم اختيار "${r.name}" لجلسة المزاج والحلى!`);
        }
      } else if (t.dataset.groceryRecipe) {
        const r = (App.state.coffeeTea.recipes || []).find((x) => String(x.id) === t.dataset.groceryRecipe);
        if (r) addToGroceries(`${r.name}${r.notes ? ' (' + r.notes + ')' : ''}`, 'mine');
      } else if (t.dataset.delRecipe) {
        const list = App.state.coffeeTea.recipes || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delRecipe);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.coffeeTea.recipes = list.filter((x) => String(x.id) !== t.dataset.delRecipe);
        saveState();
        renderCoffee();
        showToast(`🗑️ تم حذف الوصفة "${removed.name}"`, {
          onUndo: () => {
            App.state.coffeeTea.recipes.splice(idx, 0, removed);
            saveState();
            renderCoffee();
          }
        });
      }
    });

    // Prep & Storage Guide + Mini Freezer Stock Bindings
    if ($('#addPrepTipBtn')) {
      $('#addPrepTipBtn').addEventListener('click', () => {
        const inp = $('#newPrepTipInput');
        const text = inp ? inp.value.trim() : '';
        if (!text) return;
        const g = ensurePrepStorageGuide();
        g.customTips.unshift({ id: `pt-${Date.now()}`, text });
        inp.value = '';
        saveState();
        renderPrepStorageGuide();
        showToast('💡 تم حفظ نصيحة الحفظ بنجاح!');
      });
    }

    if ($('#addPrepToGroceryBtn')) {
      $('#addPrepToGroceryBtn').addEventListener('click', () => {
        const inp = $('#newPrepTipInput');
        const text = inp ? inp.value.trim() : '';
        if (!text) return;
        addToGroceries(text, 'mine');
        inp.value = '';
      });
    }

    if ($('#addFreezerItemBtn')) {
      $('#addFreezerItemBtn').addEventListener('click', () => {
        const name = ($('#freezerItemNameInput') && $('#freezerItemNameInput').value.trim()) || '';
        const qty = ($('#freezerItemQtyInput') && $('#freezerItemQtyInput').value.trim()) || '1 حصة';
        const date = ($('#freezerItemDateInput') && $('#freezerItemDateInput').value) || todayISO();
        if (!name) return;
        const g = ensurePrepStorageGuide();
        g.freezerStock.unshift({ id: `frz-${Date.now()}`, name, qty, date });
        if ($('#freezerItemNameInput')) $('#freezerItemNameInput').value = '';
        if ($('#freezerItemQtyInput')) $('#freezerItemQtyInput').value = '';
        saveState();
        renderPrepStorageGuide();
        showToast(`❄️ تم تسجيل "${name}" في سجل الفريزر!`);
      });
    }

    document.addEventListener('click', (e) => {
      const grocBtn = e.target.closest('[data-prep-grocery-text]');
      if (grocBtn) {
        addToGroceries(grocBtn.dataset.prepGroceryText, 'mine');
        return;
      }

      const delTipBtn = e.target.closest('[data-del-prep-tip]');
      if (delTipBtn) {
        const g = ensurePrepStorageGuide();
        g.customTips = g.customTips.filter((x) => String(x.id) !== delTipBtn.dataset.delPrepTip);
        saveState();
        renderPrepStorageGuide();
        return;
      }

      const editFrzBtn = e.target.closest('[data-edit-freezer-qty]');
      if (editFrzBtn) {
        const g = ensurePrepStorageGuide();
        const item = g.freezerStock.find((x) => String(x.id) === editFrzBtn.dataset.editFreezerQty);
        if (item) {
          const nextQty = prompt(`✏️ عدّلي الكمية المتبقية لـ "${item.name}":`, item.qty || '');
          if (nextQty !== null) {
            item.qty = nextQty.trim() || 'نفد';
            saveState();
            renderPrepStorageGuide();
            showToast(`❄️ تم تحديث كمية "${item.name}"!`);
          }
        }
        return;
      }

      const delFrzBtn = e.target.closest('[data-del-freezer-item]');
      if (delFrzBtn) {
        const g = ensurePrepStorageGuide();
        const idx = g.freezerStock.findIndex((x) => String(x.id) === delFrzBtn.dataset.delFreezerItem);
        if (idx >= 0) {
          const [removed] = g.freezerStock.splice(idx, 1);
          saveState();
          renderPrepStorageGuide();
          showToast(`🗑️ تم حذف "${removed.name}" من الفريزر`, {
            onUndo: () => {
              g.freezerStock.splice(idx, 0, removed);
              saveState();
              renderPrepStorageGuide();
            }
          });
        }
      }
    });

    // =========================================================================
    // Daily Calories & Macros Delegated Events (Synced across Kitchen & Fitness)
    // =========================================================================
    const logCalorieMeal = (name, calories, protein, evt) => {
      const dc = ensureDailyCaloriesState();
      const timeStr = new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
      dc.meals.unshift({
        id: `meal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: String(name || 'وجبة').trim(),
        calories: Math.max(0, Math.round(Number(calories) || 0)),
        protein: Math.max(0, Math.round(Number(protein) || 0)),
        time: timeStr
      });
      saveState();
      if (evt && evt.clientX) burstSparkles(evt.clientX, evt.clientY);
      renderDailyCalories();
    };

    document.addEventListener('click', (e) => {
      const card = e.target.closest('[data-calories-card]');
      if (!card) return;

      if (e.target.closest('[data-cal-toggle-collapse]')) {
        const dc = ensureDailyCaloriesState();
        dc.collapsed = !dc.collapsed;
        saveState();
        renderDailyCalories();
        return;
      }

      const presetBtn = e.target.closest('[data-cal-preset]');
      if (presetBtn) {
        const preset = QUICK_CALORIE_PRESETS.find((p) => p.key === presetBtn.dataset.calPreset);
        if (preset) {
          logCalorieMeal(preset.name, preset.calories, preset.protein, e);
          showToast(`🔥 تم تسجيل ${preset.name} (+${preset.calories} سعرة • +${preset.protein} جم بروتين)`);
        }
        return;
      }

      if (e.target.closest('[data-cal-add-manual]')) {
        const nameInp = card.querySelector('[data-cal-name]');
        const kcalInp = card.querySelector('[data-cal-kcal]');
        const protInp = card.querySelector('[data-cal-prot]');
        const name = nameInp ? nameInp.value.trim() : '';
        const kcal = kcalInp ? Number(kcalInp.value) : 0;
        const prot = protInp ? Number(protInp.value) : 0;
        if (!name && (!kcal || kcal <= 0)) {
          showToast('🍽️ أدخلي اسم الوجبة أو عدد السعرات الحرارية.');
          return;
        }
        logCalorieMeal(name || 'وجبة مخصصة', kcal, prot, e);
        showToast(`🥗 تم تسجيل "${name || 'وجبة مخصصة'}" (${Math.round(kcal || 0)} سعرة)`);
        return;
      }

      const delBtn = e.target.closest('[data-del-cal-meal]');
      if (delBtn) {
        const dc = ensureDailyCaloriesState();
        const idx = dc.meals.findIndex((m) => String(m.id) === delBtn.dataset.delCalMeal);
        if (idx >= 0) {
          const [removed] = dc.meals.splice(idx, 1);
          saveState();
          renderDailyCalories();
          showToast(`🗑️ تم حذف "${removed.name}"`, {
            onUndo: () => {
              dc.meals.splice(idx, 0, removed);
              saveState();
              renderDailyCalories();
            }
          });
        }
        return;
      }

      if (e.target.closest('[data-cal-save-goals]')) {
        const calInput = card.querySelector('[data-cal-goal-input]');
        const protInput = card.querySelector('[data-prot-goal-input]');
        const nextCal = Math.max(800, Math.min(4000, Math.round(Number(calInput && calInput.value) || 1450)));
        const nextProt = Math.max(30, Math.min(250, Math.round(Number(protInput && protInput.value) || 95)));
        const dc = ensureDailyCaloriesState();
        dc.calorieGoal = nextCal;
        dc.proteinGoal = nextProt;
        saveState();
        renderDailyCalories();
        showToast(`🎯 تم تحديث أهدافكِ: ${nextCal} سعرة و ${nextProt} جم بروتين يومياً!`);
        return;
      }

      if (e.target.closest('[data-cal-reset-today]')) {
        const dc = ensureDailyCaloriesState();
        const backup = dc.meals.slice();
        dc.meals = [];
        saveState();
        renderDailyCalories();
        showToast('↺ تم تصفير وجبات اليوم', {
          onUndo: () => {
            dc.meals = backup;
            saveState();
            renderDailyCalories();
          }
        });
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const card = e.target && e.target.closest && e.target.closest('[data-calories-card]');
      if (!card) return;
      if (e.target.matches('[data-cal-name], [data-cal-kcal], [data-cal-prot]')) {
        e.preventDefault();
        const addBtn = card.querySelector('[data-cal-add-manual]');
        if (addBtn) addBtn.click();
      }
    });

    // Food Wisdom Card Events
    if ($('#foodWisdomCard')) {
      $('#foodWisdomCard').addEventListener('click', (e) => {
        if (e.target.closest('[data-fw-toggle-collapse]')) {
          foodWisdomCollapsed = !foodWisdomCollapsed;
          renderFoodWisdom();
          return;
        }
        const fBtn = e.target.closest('[data-fw-filter]');
        if (fBtn) {
          foodWisdomFilter = fBtn.dataset.fwFilter || 'all';
          renderFoodWisdom();
        }
      });

      $('#foodWisdomCard').addEventListener('input', (e) => {
        if (e.target && e.target.id === 'foodWisdomSearchInput') {
          foodWisdomQuery = e.target.value || '';
          const pos = e.target.selectionStart;
          renderFoodWisdom();
          const reFocused = $('#foodWisdomSearchInput');
          if (reFocused) {
            reFocused.focus();
            try {
              reFocused.setSelectionRange(pos, pos);
            } catch {}
          }
        }
      });
    }

    // =========================================================================
    // 1. Unified 3 Interactive Recipe Books Events
    // =========================================================================
    if ($('#recipeBooksTabs')) {
      $('#recipeBooksTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-book-key]');
        if (!btn) return;
        activeRecipeBookKey = btn.dataset.bookKey || 'meals';
        activeRecipeBookCat = 'all';
        activeRecipeBookPage = 0;
        renderRecipeBooks();
      });
    }

    if ($('#recipeBookCatPills')) {
      $('#recipeBookCatPills').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-book-cat]');
        if (!btn) return;
        activeRecipeBookCat = btn.dataset.bookCat || 'all';
        activeRecipeBookPage = 0;
        renderRecipeBooks();
      });
    }

    if ($('#openAddBookRecipeBtn')) {
      $('#openAddBookRecipeBtn').addEventListener('click', () => openBookRecipeForm(null));
    }
    if ($('#aiAnalyzeRecipeLinkBtn')) {
      $('#aiAnalyzeRecipeLinkBtn').addEventListener('click', (e) => {
        if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
        triggerAiRecipeLinkAnalysis();
      });
    }
    if ($('#pasteBookRecipeFromClipboardBtn')) {
      $('#pasteBookRecipeFromClipboardBtn').addEventListener('click', (e) => {
        pasteBookRecipeFromClipboard(e);
      });
    }
    if ($('#closeBookRecipeFormBtn')) {
      $('#closeBookRecipeFormBtn').addEventListener('click', closeBookRecipeForm);
    }
    if ($('#cancelBookRecipeFormBtn')) {
      $('#cancelBookRecipeFormBtn').addEventListener('click', closeBookRecipeForm);
    }

    if ($('#saveBookRecipeBtn')) {
      $('#saveBookRecipeBtn').addEventListener('click', (e) => {
        const title = ($('#bookRecipeTitleInput')?.value || '').trim();
        if (!title) {
          showToast('اكتبي اسم الوصفة أولاً 📖');
          return;
        }
        const books = ensureRecipeBooksState();
        const list = books[activeRecipeBookKey] || [];
        const editId = ($('#bookRecipeEditId')?.value || '').trim();
        const payload = {
          title,
          category: $('#bookRecipeCatSelect')?.value || RECIPE_BOOKS_CONFIG[activeRecipeBookKey].categories[0],
          prepStyle: ($('#bookRecipeStyleSelect')?.value === 'normal') ? 'normal' : 'healthy',
          prepTime: ($('#bookRecipeTimeInput')?.value || '').trim(),
          videoUrl: ($('#bookRecipeVideoInput')?.value || '').trim(),
          ingredients: ($('#bookRecipeIngredientsInput')?.value || '').trim(),
          steps: ($('#bookRecipeStepsInput')?.value || '').trim(),
          notes: ($('#bookRecipeNotesInput')?.value || '').trim()
        };

        if (editId) {
          const existing = list.find((r) => String(r.id) === editId);
          if (existing) {
            Object.assign(existing, payload);
            showToast(`✏️ تم تحديث وصفة "${title}" بنجاح ✨`);
          }
        } else {
          list.unshift({
            id: 'rb-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
            ...payload,
            createdAt: todayISO()
          });
          activeRecipeBookPage = 0;
          burstSparkles(e.clientX, e.clientY);
          showToast(`📖 تمت إضافة "${title}" إلى ${RECIPE_BOOKS_CONFIG[activeRecipeBookKey].title} ✨`);
        }

        books[activeRecipeBookKey] = list;
        saveState();
        closeBookRecipeForm();
        renderRecipeBooks();
      });
    }

    if ($('#bookPrevPageBtn')) {
      $('#bookPrevPageBtn').addEventListener('click', () => {
        if (activeRecipeBookPage > 0) {
          activeRecipeBookPage--;
          renderRecipeBooks();
        }
      });
    }
    if ($('#bookNextPageBtn')) {
      $('#bookNextPageBtn').addEventListener('click', () => {
        activeRecipeBookPage++;
        renderRecipeBooks();
      });
    }

    if ($('#openBookSpreadContainer')) {
      $('#openBookSpreadContainer').addEventListener('click', (e) => {
        const variantBtn = e.target.closest('[data-book-variant]');
        if (variantBtn) {
          const recId = variantBtn.dataset.bookVariantRec;
          const vKey = variantBtn.dataset.bookVariant || 'original';
          if (recId) {
            activeRecipeVariantMap[recId] = vKey;
            renderRecipeBooks();
          }
          return;
        }

        const scaleBtn = e.target.closest('[data-book-scale]');
        if (scaleBtn) {
          const recId = scaleBtn.dataset.bookScaleRec;
          const factor = parseFloat(scaleBtn.dataset.bookScale);
          if (recId && !Number.isNaN(factor) && factor > 0) {
            activeRecipeScaleMap[recId] = factor;
            renderRecipeBooks();
          }
          return;
        }

        const editBtn = e.target.closest('[data-book-edit]');
        if (editBtn) {
          const books = ensureRecipeBooksState();
          const rec = (books[activeRecipeBookKey] || []).find((r) => String(r.id) === editBtn.dataset.bookEdit);
          if (rec) openBookRecipeForm(rec);
          return;
        }

        const grocBtn = e.target.closest('[data-book-groceries]');
        if (grocBtn) {
          const books = ensureRecipeBooksState();
          const rec = (books[activeRecipeBookKey] || []).find((r) => String(r.id) === grocBtn.dataset.bookGroceries);
          const vKey = rec ? (activeRecipeVariantMap[rec.id] || 'original') : 'original';
          const scaleFactor = rec ? (activeRecipeScaleMap[rec.id] || 1) : 1;
          const activeIng =
            rec && vKey !== 'original' && rec.variants && rec.variants[vKey] && rec.variants[vKey].ingredients
              ? rec.variants[vKey].ingredients
              : rec && rec.ingredients;
          if (!rec || !activeIng) {
            showToast('أضيفي مكونات لهذه الوصفة أولاً لإرسالها للمقاضي 🛒');
            return;
          }
          const parts = activeIng
            .split(/[،,\n]+/)
            .map((s) => s.trim())
            .filter(Boolean)
            .map((item) => scaleIngredientLine(item, scaleFactor));
          let added = 0;
          parts.forEach((item) => {
            if (addGroceryUnique) {
              if (addGroceryUnique(item, 'mine')) added++;
            } else {
              addToGroceries(item, 'mine');
              added++;
            }
          });
          burstSparkles(e.clientX, e.clientY);
          const scaleSuffix = scaleFactor !== 1 ? ` (كمية ×${scaleFactor})` : '';
          showToast(
            added > 0
              ? `🛒 تمت إضافة ${added} مكون من "${rec.title}"${scaleSuffix} إلى قائمة المقاضي ✨`
              : `✅ جميع مكونات "${rec.title}" موجودة بالفعل في قائمة المقاضي`
          );
          return;
        }

        const delBtn = e.target.closest('[data-book-del]');
        if (delBtn) {
          const books = ensureRecipeBooksState();
          const list = books[activeRecipeBookKey] || [];
          const removed = list.find((r) => String(r.id) === delBtn.dataset.bookDel);
          if (!removed) return;
          const idx = list.indexOf(removed);
          books[activeRecipeBookKey] = list.filter((r) => String(r.id) !== delBtn.dataset.bookDel);
          saveState();
          renderRecipeBooks();
          showToast(`🗑️ تم حذف وصفة "${removed.title}"`, {
            onUndo: () => {
              books[activeRecipeBookKey].splice(idx, 0, removed);
              saveState();
              renderRecipeBooks();
              showToast('↩️ تمت استعادة الوصفة ✨');
            }
          });
          return;
        }

        const saveMarginBtn = e.target.closest('[data-book-save-notes]');
        if (saveMarginBtn) {
          const books = ensureRecipeBooksState();
          const rec = (books[activeRecipeBookKey] || []).find((r) => String(r.id) === saveMarginBtn.dataset.bookSaveNotes);
          const ta = $('#openBookMarginNotesInput');
          const ingTa = $('#openBookVariantIngredientsInput');
          if (rec) {
            const vKey = activeRecipeVariantMap[rec.id] || 'original';
            if (vKey === 'original') {
              if (ta) rec.notes = ta.value.trim();
            } else {
              if (!rec.variants || typeof rec.variants !== 'object') rec.variants = {};
              if (!rec.variants[vKey]) rec.variants[vKey] = { ingredients: '', notes: '' };
              if (ta) rec.variants[vKey].notes = ta.value.trim();
              if (ingTa) rec.variants[vKey].ingredients = ingTa.value.trim();
            }
            saveState();
            renderRecipeBooks();
            showToast('📝 تم حفظ تعديلات هذه النسخة بنجاح ✨');
          }
        }
      });
      let marginAutoSaveTimer = null;
      $('#openBookSpreadContainer').addEventListener('input', (e) => {
        if (!e.target) return;
        const isNotes = e.target.id === 'openBookMarginNotesInput';
        const isVarIng = e.target.id === 'openBookVariantIngredientsInput';
        if (!isNotes && !isVarIng) return;
        const recId = e.target.dataset.bookNotesRecId || e.target.dataset.bookVariantRecId;
        if (!recId) return;
        clearTimeout(marginAutoSaveTimer);
        marginAutoSaveTimer = setTimeout(() => {
          const books = ensureRecipeBooksState();
          const rec = (books[activeRecipeBookKey] || []).find((r) => String(r.id) === recId);
          if (rec) {
            const vKey = activeRecipeVariantMap[rec.id] || 'original';
            if (vKey === 'original' && isNotes) {
              rec.notes = e.target.value;
            } else if (vKey !== 'original') {
              if (!rec.variants || typeof rec.variants !== 'object') rec.variants = {};
              if (!rec.variants[vKey]) rec.variants[vKey] = { ingredients: '', notes: '' };
              if (isNotes) rec.variants[vKey].notes = e.target.value;
              if (isVarIng) rec.variants[vKey].ingredients = e.target.value;
            }
            saveState();
          }
        }, 350);
      });
    }

    // Kitchen Quick-Add Recipe Form -> saves directly into My Library (#tab-library)
    const populateKitchenQuickBookCats = () => {
      const bookSel = $('#kqRecipeBookSelect');
      const catSel = $('#kqRecipeCatSelect');
      if (!bookSel || !catSel) return;
      const cfg = RECIPE_BOOKS_CONFIG[bookSel.value] || RECIPE_BOOKS_CONFIG.meals;
      catSel.innerHTML = cfg.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    };
    populateKitchenQuickBookCats();
    if ($('#kqRecipeBookSelect')) {
      $('#kqRecipeBookSelect').addEventListener('change', populateKitchenQuickBookCats);
    }
    if ($('#kqSaveRecipeBtn')) {
      $('#kqSaveRecipeBtn').addEventListener('click', (e) => {
        const title = ($('#kqRecipeTitleInput') && $('#kqRecipeTitleInput').value.trim()) || '';
        if (!title) return showToast('📖 اكتبي اسم الوصفة أولاً لحفظها في مكتبتي');
        const targetBook = ($('#kqRecipeBookSelect') && $('#kqRecipeBookSelect').value) || 'meals';
        const cfg = RECIPE_BOOKS_CONFIG[targetBook] || RECIPE_BOOKS_CONFIG.meals;
        const category = ($('#kqRecipeCatSelect') && $('#kqRecipeCatSelect').value) || cfg.categories[0];
        const prepStyle = ($('#kqRecipeStyleSelect') && $('#kqRecipeStyleSelect').value === 'normal') ? 'normal' : 'healthy';
        const ingredients = ($('#kqRecipeIngredientsInput') && $('#kqRecipeIngredientsInput').value.trim()) || '';
        const steps = ($('#kqRecipeStepsInput') && $('#kqRecipeStepsInput').value.trim()) || '';

        const books = ensureRecipeBooksState();
        books[targetBook].unshift({
          id: 'rb-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          title,
          category,
          prepStyle,
          prepTime: '',
          ingredients,
          steps,
          notes: '',
          createdAt: todayISO()
        });
        if ($('#kqRecipeTitleInput')) $('#kqRecipeTitleInput').value = '';
        if ($('#kqRecipeIngredientsInput')) $('#kqRecipeIngredientsInput').value = '';
        if ($('#kqRecipeStepsInput')) $('#kqRecipeStepsInput').value = '';
        saveState();
        renderRecipeBooks();
        burstSparkles(e.clientX, e.clientY);
        showToast(`📚 تم حفظ «${title}» مباشرة في ${cfg.title}!`);
      });
    }

    // Shortcut buttons to open a specific book directly in My Library (#tab-library)
    document.addEventListener('click', (e) => {
      const jumpBtn = e.target.closest('[data-open-recipe-book]');
      if (!jumpBtn) return;
      activeRecipeBookKey = jumpBtn.dataset.openRecipeBook || 'meals';
      activeRecipeBookCat = 'all';
      activeRecipeBookPage = 0;
      if (App.switchTab) App.switchTab('library');
      renderRecipeBooks();
      setTimeout(() => {
        const card = $('#recipeBooksCard');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    });

    // =========================================================================
    // 2. Smart Tea & Herbal Pharmacy Events
    // =========================================================================
    if ($('#herbConditionFilterBar')) {
      $('#herbConditionFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-herb-filter]');
        if (!btn) return;
        activeHerbFilter = btn.dataset.herbFilter || 'all';
        renderHerbalPharmacy();
      });
    }

    if ($('#suggestSafeHerbBtn')) {
      $('#suggestSafeHerbBtn').addEventListener('click', (e) => {
        const herbs = ensureHerbalPharmacyState();
        const pool = herbs.filter((h) => h.available && h.safety === 'safe');
        const banner = $('#herbSuggestionBanner');
        if (!pool.length) {
          showToast('لا توجد أعشاب متوفرة وآمنة للأرتيكاريا حالياً — فعّلي التوفر من البطاقات 🌿');
          return;
        }
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (banner) {
          banner.classList.remove('hidden');
          banner.innerHTML = `
            <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
              <div>
                <strong>🎲 اقتراح الصيدلية الآمن لكِ الآن: ${escapeHtml(pick.name)}</strong>
                <div class="text-muted" style="font-size:0.84rem; margin-top:2px;">🟢 آمن للأرتيكاريا • ${escapeHtml(pick.benefits || '')}</div>
              </div>
              <button type="button" class="btn btn-sm btn-gold" data-steep-herb="${escapeHtml(pick.name)}">⏱️ نقع 4 دقائق</button>
            </div>`;
        }
        burstSparkles(e.clientX, e.clientY);
        showToast(`🍵 اقتراح آمن ومريح: ${pick.name}`);
      });
    }

    if ($('#startHerbSteepTimerBtn')) {
      $('#startHerbSteepTimerBtn').addEventListener('click', () => startHerbSteepTimer('الشاي والأعشاب'));
    }

    if ($('#toggleAddHerbFormBtn')) {
      $('#toggleAddHerbFormBtn').addEventListener('click', () => openHerbForm(null));
    }
    if ($('#closeHerbFormBtn')) {
      $('#closeHerbFormBtn').addEventListener('click', closeHerbForm);
    }
    if ($('#cancelHerbFormBtn')) {
      $('#cancelHerbFormBtn').addEventListener('click', closeHerbForm);
    }

    if ($('#saveHerbBtn')) {
      $('#saveHerbBtn').addEventListener('click', (e) => {
        const name = ($('#herbNameInput')?.value || '').trim();
        if (!name) {
          showToast('اكتبي اسم الشاي أو العشبة أولاً 🍵');
          return;
        }
        const herbs = ensureHerbalPharmacyState();
        const editId = ($('#herbEditId')?.value || '').trim();
        const conditions = Array.from($$('#herbConditionCheckboxes input[type="checkbox"]:checked')).map((cb) => cb.value);
        const payload = {
          name,
          safety: $('#herbSafetySelect')?.value || 'safe',
          available: ($('#herbAvailSelect')?.value || 'true') === 'true',
          benefits: ($('#herbBenefitsInput')?.value || '').trim(),
          conditions
        };

        if (editId) {
          const existing = herbs.find((h) => String(h.id) === editId);
          if (existing) {
            Object.assign(existing, payload);
            showToast(`✏️ تم تحديث "${name}" في الصيدلية ✨`);
          }
        } else {
          herbs.unshift({
            id: 'herb-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
            ...payload
          });
          burstSparkles(e.clientX, e.clientY);
          showToast(`🌿 تمت إضافة "${name}" إلى صيدلية الأعشاب ✨`);
        }

        saveState();
        closeHerbForm();
        renderHerbalPharmacy();
      });
    }

    if ($('#herbalPharmacyCard')) {
      $('#herbalPharmacyCard').addEventListener('click', (e) => {
        const steepBtn = e.target.closest('[data-steep-herb]');
        if (steepBtn) {
          startHerbSteepTimer(steepBtn.dataset.steepHerb);
          return;
        }

        const availBtn = e.target.closest('[data-herb-toggle-avail]');
        if (availBtn) {
          const herbs = ensureHerbalPharmacyState();
          const h = herbs.find((x) => String(x.id) === availBtn.dataset.herbToggleAvail);
          if (h) {
            h.available = !h.available;
            saveState();
            renderHerbalPharmacy();
            showToast(h.available ? `🟢 تم تحديد "${h.name}" كمتوفر` : `⚪ تم تحديد "${h.name}" كغير متوفر`);
          }
          return;
        }

        const editBtn = e.target.closest('[data-herb-edit]');
        if (editBtn) {
          const herbs = ensureHerbalPharmacyState();
          const h = herbs.find((x) => String(x.id) === editBtn.dataset.herbEdit);
          if (h) openHerbForm(h);
          return;
        }

        const delBtn = e.target.closest('[data-herb-del]');
        if (delBtn) {
          const herbs = ensureHerbalPharmacyState();
          const removed = herbs.find((x) => String(x.id) === delBtn.dataset.herbDel);
          if (!removed) return;
          const idx = herbs.indexOf(removed);
          App.state.health.herbalPharmacy = herbs.filter((x) => String(x.id) !== delBtn.dataset.herbDel);
          saveState();
          renderHerbalPharmacy();
          showToast(`🗑️ تم حذف "${removed.name}"`, {
            onUndo: () => {
              App.state.health.herbalPharmacy.splice(idx, 0, removed);
              saveState();
              renderHerbalPharmacy();
              showToast('↩️ تمت استعادة العشبة ✨');
            }
          });
        }
      });
    }
  };

  // =========================================================================
  // 1. Unified Interactive Recipe & DIY Books (Open-Book Spread Renderer & v51)
  // =========================================================================
  const RECIPE_BOOKS_CONFIG = {
    meals: {
      title: '📖 وجباتي',
      categories: ['فطور', 'غداء', 'عشاء', 'وجبات 5 دقائق', 'ساوردو']
    },
    desserts: {
      title: '🍰 حلاي',
      categories: ['حلى صحي', 'وصفات بروتين', 'فائض الساوردو', 'سناك سريع']
    },
    drinks: {
      title: '☕ مشروباتي',
      categories: ['ديتوكس', 'خليط أعشاب', 'قهوة مقطرة', 'شاي', 'مشروبات باردة']
    },
    diyCare: {
      title: '🧴 خلطاتي وعطوري (DIY)',
      categories: ['ماسكات البشرة', 'خلطات الجسم والترطيب', 'ماسكات الشعر والفروة', 'عناية الأظافر والشفاه', 'عطور ومعطرات منزلية', 'مقشرات لطيفة']
    }
  };

  const DEFAULT_DIY_MIGRATION_FALLBACK = [
    {
      id: 'diy-winter-body-oil',
      name: 'زيت الجسم الشتوي للترطيب العميق والحريري (آمن للأرتيكاريا)',
      category: 'زيت جسم',
      videoUrl: '',
      ingredients: [
        'زيت اللوز الحلو النقي (نصف كوب)',
        'زيت الجوجوبا الطبيعي (ربع كوب)',
        'فيتامين E - توكوفيرول (كبسولتان)',
        'زبدة شيا خام غير معطرة (ملعقة اختيارية)'
      ],
      steps:
        'اخلطي زيت اللوز الحلو مع زيت الجوجوبا ومحتوى كبسولتي فيتامين E في عبوة زجاجية داكنة محكمة الإغلاق. يُطبّق مباشرة على بشرة رطبة بعد الاستحمام الدافئ لحبس الترطيب ومنح الجسم نعومة حريرية بدون أي عطور مهيّجة.',
      urticariaNote: 'خالٍ تماماً من العطور الصناعية والزيوت العطرية المركّزة — اختبري نقطة صغيرة على الساعد قبل الاستخدام الكامل.'
    },
    {
      id: 'diy-nails-jojoba-oil',
      name: 'زيت تقوية الأظافر واليدين بالجوجوبا وفيتامين E',
      category: 'عناية أظافر',
      videoUrl: '',
      ingredients: [
        'زيت الجوجوبا النقي (ملعقتان كبيرتان)',
        'زيت اللوز الحلو النقي (ملعقة صغيرة)',
        'زيت فيتامين E (كبسولتان)'
      ],
      steps:
        'امزجي زيت الجوجوبا مع زيت اللوز الحلو وزيت فيتامين E في عبوة بفرشاة أو قطّارة نظيفة. دلّكي قطرة واحدة حول كل ظفر والجلد المحيط به واليدين يومياً قبل النوم لتقوية الأظافر ومنع الجفاف والتكسر.',
      urticariaNote: 'زيوت حاملة نقية ولطيفة جداً على البشرة الحساسة وخالية من العطور.'
    }
  ];

  const mapDiyCategoryToBookCat = (rawCat) => {
    const c = String(rawCat || '').trim();
    if (RECIPE_BOOKS_CONFIG.diyCare.categories.includes(c)) return c;
    if (c.includes('جسم') || c.includes('ترطيب')) return 'خلطات الجسم والترطيب';
    if (c.includes('مقشر')) return 'مقشرات لطيفة';
    if (c.includes('شعر') || c.includes('فروة')) return 'ماسكات الشعر والفروة';
    if (c.includes('أظافر') || c.includes('شفاه') || c.includes('يد')) return 'عناية الأظافر والشفاه';
    if (c.includes('عطر') || c.includes('معطر')) return 'عطور ومعطرات منزلية';
    if (c.includes('بشرة') || c.includes('وجه') || c.includes('ماسك')) return 'ماسكات البشرة';
    return 'خلطات الجسم والترطيب';
  };

  let activeRecipeBookKey = 'meals';
  let activeRecipeBookCat = 'all';
  let activeRecipeBookPage = 0;
  let lastAnalyzedRecipeUrl = '';

  const ensureRecipeBooksState = () => {
    if (!App.state.kitchen) App.state.kitchen = defaultState().kitchen;
    if (!App.state.kitchen.recipeBooks || typeof App.state.kitchen.recipeBooks !== 'object') {
      App.state.kitchen.recipeBooks = { migrated: false, diyMigrated: false, meals: [], desserts: [], drinks: [], diyCare: [] };
    }
    const rb = App.state.kitchen.recipeBooks;
    if (!Array.isArray(rb.meals)) rb.meals = [];
    if (!Array.isArray(rb.desserts)) rb.desserts = [];
    if (!Array.isArray(rb.drinks)) rb.drinks = [];
    if (!Array.isArray(rb.diyCare)) rb.diyCare = [];

    // One-time safe migration of legacy recipes without losing any saved items
    if (!rb.migrated) {
      let changed = false;
      const existingTitles = new Set(
        [...rb.meals, ...rb.desserts, ...rb.drinks].map((r) => String(r.title || '').trim().toLowerCase())
      );

      // Migrate sourdough & protein recipes
      const legacySd = (App.state.kitchen.sourdough && App.state.kitchen.sourdough.recipes) || [];
      legacySd.forEach((r) => {
        const title = String(r.name || r.title || '').trim();
        if (!title || existingTitles.has(title.toLowerCase())) return;
        existingTitles.add(title.toLowerCase());
        const tag = String(r.tag || '');
        const isDessert = tag.includes('فائض') || tag.includes('حلى') || tag.includes('بروتين');
        const targetBook = isDessert ? rb.desserts : rb.meals;
        const cat = tag.includes('فائض')
          ? 'فائض الساوردو'
          : tag.includes('حلى')
            ? 'حلى صحي'
            : tag.includes('بروتين')
              ? 'وصفات بروتين'
              : 'ساوردو';
        targetBook.push({
          id: 'rb-mig-sd-' + (r.id || Date.now() + Math.random()),
          title,
          category: cat,
          ingredients: r.ingredients || '',
          steps: r.steps || '',
          notes: r.notes || (tag ? `مرحّلة من: ${tag}` : ''),
          prepTime: r.prepTime || '',
          createdAt: todayISO()
        });
        changed = true;
      });

      // Migrate coffee & tea recipes
      const legacyCoffee = (App.state.coffeeTea && App.state.coffeeTea.recipes) || [];
      legacyCoffee.forEach((r) => {
        const title = String(r.name || r.title || '').trim();
        if (!title || existingTitles.has(title.toLowerCase())) return;
        existingTitles.add(title.toLowerCase());
        const rType = String(r.type || '');
        const cat = rType.includes('شاي')
          ? 'شاي'
          : rType.includes('بارد')
            ? 'مشروبات باردة'
            : 'قهوة مقطرة';
        rb.drinks.push({
          id: 'rb-mig-ct-' + (r.id || Date.now() + Math.random()),
          title,
          category: cat,
          ingredients: r.notes || '',
          steps: r.temp ? `درجة الحرارة المفضلة: ${r.temp}°C` : '',
          notes: r.rating ? `التقييم: ${'★'.repeat(r.rating)}` : '',
          prepTime: '',
          createdAt: todayISO()
        });
        changed = true;
      });

      // Migrate favorite dishes strings
      const legacyFavs = App.state.kitchen.favDishes || [];
      legacyFavs.forEach((dish) => {
        const title = String(dish || '').trim();
        if (!title || existingTitles.has(title.toLowerCase())) return;
        existingTitles.add(title.toLowerCase());
        rb.meals.push({
          id: 'rb-mig-fav-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          title,
          category: 'غداء',
          ingredients: '',
          steps: '',
          notes: 'مرحّلة من أرشيف أطباقنا المفضلة ❤️',
          prepTime: '',
          createdAt: todayISO()
        });
        changed = true;
      });

      rb.migrated = true;
      if (changed) saveState();
    }

    // One-time safe migration of DIY Beauty Lab recipes into diyCare book
    if (!rb.diyMigrated) {
      const sourceDiy =
        App.state.health && Array.isArray(App.state.health.diyBeautyLab) && App.state.health.diyBeautyLab.length
          ? App.state.health.diyBeautyLab
          : DEFAULT_DIY_MIGRATION_FALLBACK;
      const existingDiyTitles = new Set(
        rb.diyCare.map((r) => String(r.title || '').trim().toLowerCase())
      );
      sourceDiy.forEach((r) => {
        const title = String(r.name || r.title || '').trim();
        if (!title || existingDiyTitles.has(title.toLowerCase())) return;
        existingDiyTitles.add(title.toLowerCase());
        const ingText = Array.isArray(r.ingredients)
          ? r.ingredients.map((x) => String(x || '').trim()).filter(Boolean).join('\n')
          : String(r.ingredients || '').trim();
        const urticariaText = String(r.urticariaNote || '').trim();
        const noteText = urticariaText
          ? `🛡️ تنبيه الأرتيكاريا: ${urticariaText}`
          : '🛡️ يُفضّل اختبار الخلطة على جزء صغير من الجلد (Patch Test) لمدة 24 ساعة قبل الاستخدام الكامل.';
        rb.diyCare.push({
          id: 'rb-mig-diy-' + (r.id || Date.now() + Math.random().toString(36).slice(2, 5)),
          title,
          category: mapDiyCategoryToBookCat(r.category),
          prepStyle: 'healthy',
          prepTime: '',
          videoUrl: String(r.videoUrl || '').trim(),
          ingredients: ingText,
          steps: String(r.steps || '').trim(),
          notes: noteText,
          createdAt: todayISO()
        });
      });
      rb.diyMigrated = true;
      saveState();
    }

    return rb;
  };

  // =========================================================================
  // 1.B Smart Ingredient Safety Checker, Batch Scaler & AI Link Analyzer (v51)
  // =========================================================================
  const DIY_IRRITANT_RULES = [
    {
      label: 'الليمون المركز',
      keywords: ['عصير ليمون', 'عصير الليمون', 'ليمون', 'lemon'],
      negations: ['بدون ليمون', 'خالٍ من الليمون', 'خالي من الليمون'],
      suggestion: 'ماء الورد النقي أو جل الألوفيرا المهدئ'
    },
    {
      label: 'بيكربونات الصوديوم',
      keywords: ['بيكربونات الصوديوم', 'بيكربونات', 'صودا الخبز', 'baking soda', 'sodium bicarbonate'],
      negations: ['بدون بيكربونات'],
      suggestion: 'الشوفان المطحون الناعم أو الطين الأبيض اللطيف'
    },
    {
      label: 'الزيوت العطرية المركّزة',
      keywords: ['زيت عطري', 'زيوت عطرية', 'الزيوت العطرية', 'essential oil', 'الزيت العطري'],
      negations: ['خالٍ من الزيوت العطرية', 'خالي من الزيوت العطرية', 'بدون زيوت عطرية', 'بدون زيت عطري'],
      suggestion: 'زيت الجوجوبا أو زيت اللوز الحلو النقي'
    },
    {
      label: 'العطور الصناعية',
      keywords: ['عطر', 'عطور', 'معطر', 'معطرة', 'fragrance', 'parfum', 'perfume'],
      negations: ['غير معطر', 'غير معطرة', 'بدون عطر', 'بدون عطور', 'خالٍ من العطور', 'خالي من العطور', 'خالية من العطور', 'fragrance-free', 'unscented'],
      suggestion: 'زيت الجوجوبا أو ماء الورد النقي الطبيعي'
    },
    {
      label: 'الكحول المجفف',
      keywords: ['كحول', 'إيثانول', 'alcohol', 'ethanol', 'denat'],
      negations: ['بدون كحول', 'خالٍ من الكحول', 'خالي من الكحول', 'alcohol-free'],
      suggestion: 'ماء الورد النقي أو الجلسرين النباتي'
    },
    {
      label: 'القرفة',
      keywords: ['قرفة', 'القرفة', 'دارسين', 'cinnamon'],
      negations: ['بدون قرفة'],
      suggestion: 'زيت اللوز الحلو أو الشوفان المهدئ'
    },
    {
      label: 'النعناع الفلفلي',
      keywords: ['نعناع فلفلي', 'زيت النعناع', 'peppermint', 'menthol', 'منثول'],
      negations: ['بدون نعناع'],
      suggestion: 'ماء الورد النقي أو منقوع البابونج البارد'
    },
    {
      label: 'المقشرات القاسية',
      keywords: ['مقشر قاسي', 'ملح خشن', 'سكر خشن', 'قشر الجوز', 'walnut scrub'],
      negations: ['مقشر لطيف', 'بدون مقشرات قاسية'],
      suggestion: 'الشوفان المطحون الناعم مع زيت اللوز الحلو'
    }
  ];

  const checkRecipeIngredientsCompatibility = (ingredientsText, bookKey) => {
    const raw = String(ingredientsText || '').trim();
    if (!raw) return { safe: true, issues: [] };

    const lines = raw
      .split(/[،,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const fullLower = raw.toLowerCase();
    const issues = [];
    const seenKeys = new Set();

    const addIssue = (ingredient, reason, suggestion) => {
      const k = `${ingredient.toLowerCase()}|${reason}`;
      if (seenKeys.has(k)) return;
      seenKeys.add(k);
      issues.push({ ingredient, reason, suggestion });
    };

    const spUrtTriggers =
      (App.state.health &&
        App.state.health.skincareProtocol &&
        Array.isArray(App.state.health.skincareProtocol.urticariaTriggers) &&
        App.state.health.skincareProtocol.urticariaTriggers.length)
        ? App.state.health.skincareProtocol.urticariaTriggers
        : ['العطور القوية (Fragrance/Parfum)', 'الكحول المجفف', 'المقشرات القاسية'];

    const spEczTriggers =
      (App.state.health &&
        App.state.health.skincareProtocol &&
        Array.isArray(App.state.health.skincareProtocol.eczemaTriggers) &&
        App.state.health.skincareProtocol.eczemaTriggers.length)
        ? App.state.health.skincareProtocol.eczemaTriggers
        : ['العطور الصناعية', 'الصابون القلوي / السلفات (SLS)', 'الكحول المجفف', 'الجفاف الشديد', 'الأحماض القوية'];

    const isLineNegated = (lineLower) =>
      lineLower.includes('غير معطر') ||
      lineLower.includes('بدون عطر') ||
      lineLower.includes('خالٍ من العطور') ||
      lineLower.includes('خالي من العطور') ||
      lineLower.includes('خالية من العطور') ||
      lineLower.includes('بدون كحول') ||
      lineLower.includes('خالٍ من الكحول') ||
      lineLower.includes('خالي من الكحول') ||
      lineLower.includes('fragrance-free') ||
      lineLower.includes('alcohol-free') ||
      lineLower.includes('sulfate-free');

    const matchTriggersOnLines = (triggers) => {
      const hits = new Set();
      triggers.forEach((trig) => {
        const trigStr = String(trig || '').trim();
        if (!trigStr) return;
        const trigLower = trigStr.toLowerCase();
        const tokens = trigLower
          .replace(/[()\/،,]/g, ' ')
          .split(/\s+/)
          .map((t) => t.replace(/^ال/, '').trim())
          .filter((t) => t.length >= 3 && !['القوية', 'المجفف', 'القاسية', 'قوية', 'مجفف', 'قاسية', 'الصناعية', 'الشديد', 'القلوي'].includes(t));

        lines.forEach((line) => {
          const lineLower = line.toLowerCase();
          if (isLineNegated(lineLower)) return;
          if (lineLower.includes(trigLower) || tokens.some((tok) => lineLower.includes(tok))) {
            hits.add(trigStr);
          }
        });
      });
      return Array.from(hits);
    };

    // 1. Check user's Urticaria & Eczema triggers separately and detect overlap
    const urtMatches = matchTriggersOnLines(spUrtTriggers);
    const eczMatches = matchTriggersOnLines(spEczTriggers);
    const eczLowerSet = new Set(eczMatches.map((x) => x.toLowerCase()));
    const urtLowerSet = new Set(urtMatches.map((x) => x.toLowerCase()));

    urtMatches.forEach((trigStr) => {
      const alsoEcz = eczLowerSet.has(trigStr.toLowerCase());
      addIssue(
        trigStr,
        alsoEcz ? '🚨🩹 يهيّج الأرتيكاريا والإكزيما معاً' : '🚨 يهيّج الأرتيكاريا لديكِ',
        bookKey === 'diyCare' ? 'زيت الجوجوبا أو زيت اللوز الحلو أو ماء الورد النقي' : 'استبدليه بمكون لطيف وآمن لبشرتكِ وجسمكِ'
      );
    });
    eczMatches.forEach((trigStr) => {
      if (urtLowerSet.has(trigStr.toLowerCase())) return;
      addIssue(
        trigStr,
        '🩹 يهيّج الإكزيما ويضعف حاجز البشرة',
        bookKey === 'diyCare' ? 'سيراميد، بانثينول، زبدة شيا خام غير معطرة، أو جلسرين نقي' : 'استبدليه بمكون مرطّب ولطيف خالٍ من العطور والسلفات'
      );
    });

    // 2. Check common DIY care & perfume irritants
    if (bookKey === 'diyCare') {
      DIY_IRRITANT_RULES.forEach((rule) => {
        lines.forEach((line) => {
          const lineLower = line.toLowerCase();
          if (rule.negations.some((neg) => lineLower.includes(neg))) return;
          if (rule.keywords.some((kw) => lineLower.includes(kw))) {
            addIssue(rule.label, 'قد يسبب تهيّجاً للبشرة الحساسة أو الأرتيكاريا', rule.suggestion);
          }
        });
      });
    }

    // 3. For food books (meals, desserts, drinks): check Ja'fari Fiqh + Picky Eater (disliked & sensitive)
    if (bookKey === 'meals' || bookKey === 'desserts' || bookKey === 'drinks') {
      lines.forEach((line) => {
        const fiqhRes = checkFiqhHaram(line);
        if (fiqhRes && fiqhRes.isHaram) {
          addIssue(
            line,
            `ممنوع فقهياً (${fiqhRes.reason || 'وفق الضوابط الجعفرية'})`,
            'استبدليه بمكون حلال ومناسب مثل الدجاج أو اللحم الحلال أو سمك ذي فلس'
          );
        }
      });

      const picky = (App.state.kitchen && App.state.kitchen.pickyEater) || {};
      const disliked = Array.isArray(picky.disliked) ? picky.disliked : [];
      const sensitive = Array.isArray(picky.sensitive) ? picky.sensitive : [];

      sensitive.forEach((item) => {
        const norm = normalizeFoodKey(item);
        if (norm && norm.length >= 2 && fullLower.includes(norm)) {
          addIssue(item, 'مسجّل في قائمة الأطعمة المسببة للحساسية في بصمتكِ', 'تجنّبيه أو استبدليه ببديل آمن من مفضلاتكِ');
        }
      });

      disliked.forEach((item) => {
        const norm = normalizeFoodKey(item);
        if (norm && norm.length >= 2 && fullLower.includes(norm)) {
          addIssue(item, 'مسجّل في قائمة الأطعمة غير المفضلة في بصمتكِ', 'يمكن حذفه أو استبداله بمكون تحبّينه');
        }
      });
    }

    return {
      safe: issues.length === 0,
      issues
    };
  };

  // Batch Scaler helpers (×0.5 | ×1 | ×2 | ×3)
  const RECIPE_SCALE_OPTIONS = [
    { factor: 0.5, label: '×0.5 (تجربة صغيرة)' },
    { factor: 1, label: '×1 (الأصلية)' },
    { factor: 2, label: '×2 (مضاعفة)' },
    { factor: 3, label: '×3 (كمية شهرية)' }
  ];
  const activeRecipeScaleMap = {};

  const toWesternDigits = (str) =>
    String(str || '')
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/٫/g, '.');

  const formatScaledNumber = (val) => {
    if (!Number.isFinite(val)) return '';
    const rounded = Math.round(val * 100) / 100;
    const fracMap = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    if (fracMap[rounded]) return fracMap[rounded];
    return String(Number(rounded.toFixed(2)));
  };

  const scaleIngredientLine = (line, factor) => {
    const raw = String(line || '');
    if (!raw || !factor || factor === 1) return raw;

    const normalized = toWesternDigits(raw)
      .replace(/½/g, ' 1/2 ')
      .replace(/¼/g, ' 1/4 ')
      .replace(/¾/g, ' 3/4 ')
      .replace(/⅓/g, ' 1/3 ')
      .replace(/⅔/g, ' 2/3 ')
      .replace(/\s+/g, ' ');

    let replacedNumeric = false;
    let scaled = normalized.replace(
      /(\d+)\s+(\d+)\s*\/\s*(\d+)|(\d+)\s*\/\s*(\d+)|(\d+(?:\.\d+)?)/g,
      (match, mWhole, mNum, mDen, fNum, fDen, plainNum) => {
        replacedNumeric = true;
        let value = 0;
        if (mWhole !== undefined) {
          const den = parseFloat(mDen);
          value = den ? parseFloat(mWhole) + parseFloat(mNum) / den : parseFloat(mWhole);
        } else if (fNum !== undefined) {
          const den = parseFloat(fDen);
          value = den ? parseFloat(fNum) / den : parseFloat(fNum);
        } else {
          value = parseFloat(plainNum);
        }
        return formatScaledNumber(value * factor);
      }
    );

    // If no explicit digits were found, scale common Arabic textual measures
    if (!replacedNumeric) {
      const wordReplacements = [
        { re: /نصف\s+(كوب|ملعقة|لتر)/g, base: 0.5 },
        { re: /ربع\s+(كوب|ملعقة|لتر)/g, base: 0.25 },
        { re: /ثلاثة أرباع\s+(كوب|ملعقة|لتر)/g, base: 0.75 },
        { re: /(ملعقتان|ملعقتين)(\s+كبيرتان|\s+صغيرتان|\s+كبيرة|\s+صغيرة)?/g, base: 2, unit: 'ملعقة' },
        { re: /(كبسولتان|كبسولتين)/g, base: 2, unit: 'كبسولة' },
        { re: /(كوبان|كوبين)/g, base: 2, unit: 'كوب' }
      ];
      for (const rule of wordReplacements) {
        if (rule.re.test(scaled)) {
          scaled = scaled.replace(rule.re, (_m, g1, g2) => {
            const qty = formatScaledNumber(rule.base * factor);
            if (rule.unit) return `${qty} ${rule.unit}${g2 ? g2.replace(/تان$/, 'ة') : ''}`;
            return `${qty} ${g1}`;
          });
          break;
        }
      }
    }

    return scaled.trim();
  };

  const triggerAiRecipeLinkAnalysis = () => {
    const rawInput = window.prompt(
      '🤖🔗 الصقي رابط الفيديو أو الوصفة (TikTok / YouTube / Instagram / موقع) أو نص الوصفة لتحليلها وتكييفها بالـ AI:'
    );
    if (!rawInput || !rawInput.trim()) return;
    const cleaned = rawInput.trim();
    if (/^https?:\/\//i.test(cleaned)) {
      lastAnalyzedRecipeUrl = cleaned;
    }

    const isDiy = activeRecipeBookKey === 'diyCare';
    const cfg = RECIPE_BOOKS_CONFIG[activeRecipeBookKey] || RECIPE_BOOKS_CONFIG.meals;
    let promptText = '';

    if (isDiy) {
      const triggers =
        (App.state.health &&
          App.state.health.skincareProtocol &&
          Array.isArray(App.state.health.skincareProtocol.urticariaTriggers) &&
          App.state.health.skincareProtocol.urticariaTriggers.length)
          ? App.state.health.skincareProtocol.urticariaTriggers
          : ['العطور القوية (Fragrance/Parfum)', 'الكحول المجفف', 'المقشرات القاسية'];

      promptText = [
        `أنتِ خبيرة عناية طبيعية وتركيبات منزلية آمنة (DIY) لكتاب «${cfg.title}».`,
        `حلّلي رابط الوصفة أو النص التالي واستخرجي المكونات والخطوات بدقة:`,
        cleaned,
        ``,
        `🛡️ شروط الأمان ومهيّجات الأرتيكاريا لديّ (يجب فحص كل مكون ضدها):`,
        triggers.join('، '),
        ``,
        `المطلوب:`,
        `1. استخراج المكونات بالمقادير الواضحة والخطوات من الرابط أو النص.`,
        `2. فحص كل مكون ضد الأرتيكاريا والبشرة الحساسة، واستبدال أي مكون مهيّج ببديل آمن (مثل زيت الجوجوبا، زيت اللوز الحلو، ماء الورد النقي، الألوفيرا).`,
        `3. تنسيق الإجابة بالعناوين التالية تماماً لسهولة النسخ واللصق في تطبيقي:`,
        `اسم الوصفة: [الاسم]`,
        `المكونات:`,
        `- [المكون والمقدار]`,
        `الطريقة:`,
        `1. [الخطوة]`,
        `ملاحظات الأمان:`,
        `[ملخص الأمان والبدائل المقترحة وتنبيه اختبار الحساسية]`
      ].join('\n');
    } else {
      const fiqhRule =
        (window.AuraSpiritual && window.AuraSpiritual.JAFARI_FIQH_GEMINI_RULE) ||
        'الالتزام بالضوابط الفقهية الجعفرية في الأطعمة (حلال، سمك ذو فلس، بدون محاريات أو لحم خنزير أو كحول).';
      const picky = (App.state.kitchen && App.state.kitchen.pickyEater) || {};
      const disliked = Array.isArray(picky.disliked) && picky.disliked.length ? picky.disliked.join('، ') : 'لا يوجد';
      const sensitive = Array.isArray(picky.sensitive) && picky.sensitive.length ? picky.sensitive.join('، ') : 'لا يوجد';
      const conditional = Array.isArray(picky.conditional) && picky.conditional.length ? picky.conditional.join('، ') : 'لا يوجد';
      const pantryAvail = ((App.state.kitchen && App.state.kitchen.pantry) || [])
        .filter((p) => p && p.status !== 'out' && p.name)
        .slice(0, 35)
        .map((p) => p.name)
        .join('، ') || 'غير محدد';

      promptText = [
        `أنتِ شيف ذكية ومساعدة طبخ لكتاب «${cfg.title}».`,
        `حلّلي رابط الوصفة أو النص التالي واستخرجي الوصفة وعدّليها لتناسب ذوقي وشروطي:`,
        cleaned,
        ``,
        `⚖️ الضوابط الفقهية الجعفرية:`,
        fiqhRule,
        ``,
        `🍽️ بصمتي في الأكل:`,
        `- لا أحبها (تجنّبيها): ${disliked}`,
        `- تسبب لي حساسية (ممنوعة): ${sensitive}`,
        `- أتناولها بشروط: ${conditional}`,
        ``,
        `🧺 أبرز المتوفر في مخزوني حالياً:`,
        pantryAvail,
        ``,
        `المطلوب تنسيق النتيجة بالعناوين التالية تماماً لسهولة النسخ واللصق في تطبيقي:`,
        `اسم الوصفة: [الاسم]`,
        `المكونات:`,
        `- [المكون والمقدار]`,
        `الطريقة:`,
        `1. [الخطوة]`,
        `ملاحظات الأمان:`,
        `[التعديلات المقترحة لتناسب بصمتي والضوابط والمخزون]`
      ].join('\n');
    }

    if (typeof App.triggerGoogleAI === 'function') {
      App.triggerGoogleAI(promptText, isDiy ? 'تحليل رابط خلطة DIY بالـ AI' : 'تحليل وتكييف رابط وصفة بالـ AI');
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(promptText).then(() => {
        showToast('📋 تم نسخ طلب تحليل الوصفة — الصقيه في Google AI Mode ✨');
      });
    }
  };

  const parseRecipeTextForForm = (rawText) => {
    const cleanText = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!cleanText) return null;

    const stripMd = (s) => String(s || '').replace(/^[\s#*•\-–—]+/, '').replace(/\*\*/g, '').trim();
    const lines = cleanText.split('\n');

    let title = '';
    const ingLines = [];
    const stepLines = [];
    const noteLines = [];
    let detectedUrl = '';
    let section = 'none';

    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) return;
      const urlMatch = line.match(/https?:\/\/[^\s)]+/i);
      if (urlMatch && !detectedUrl) detectedUrl = urlMatch[0];

      const plain = line.replace(/\*\*/g, '').replace(/^#+\s*/, '').trim();

      if (/^(اسم الوصفة|عنوان الوصفة|الوصفة|العنوان)\s*[:：]/i.test(plain)) {
        const val = plain.replace(/^(اسم الوصفة|عنوان الوصفة|الوصفة|العنوان)\s*[:：]\s*/i, '').trim();
        if (val) title = val;
        section = 'title';
        return;
      }
      if (/^(المكونات|المقادير|المكونات المعدّلة|المكونات الآمنة)\s*[:：]?/i.test(plain)) {
        const rest = plain.replace(/^(المكونات|المقادير|المكونات المعدّلة|المكونات الآمنة)\s*[:：]?\s*/i, '').trim();
        if (rest) ingLines.push(stripMd(rest));
        section = 'ingredients';
        return;
      }
      if (/^(الطريقة|طريقة التحضير|خطوات التحضير|الخطوات|طريقة الاستخدام)\s*[:：]?/i.test(plain)) {
        const rest = plain.replace(/^(الطريقة|طريقة التحضير|خطوات التحضير|الخطوات|طريقة الاستخدام)\s*[:：]?\s*/i, '').trim();
        if (rest) stepLines.push(rest);
        section = 'steps';
        return;
      }
      if (/^(ملاحظات الأمان|ملاحظات|هامش الملاحظات|تنبيه الأرتيكاريا|ملاحظات وتعديلات|البدائل الآمنة)\s*[:：]?/i.test(plain)) {
        const rest = plain.replace(/^(ملاحظات الأمان|ملاحظات|هامش الملاحظات|تنبيه الأرتيكاريا|ملاحظات وتعديلات|البدائل الآمنة)\s*[:：]?\s*/i, '').trim();
        if (rest) noteLines.push(stripMd(rest));
        section = 'notes';
        return;
      }

      if (section === 'ingredients') {
        ingLines.push(stripMd(line));
      } else if (section === 'steps') {
        stepLines.push(line.replace(/\*\*/g, '').trim());
      } else if (section === 'notes') {
        noteLines.push(stripMd(line));
      } else if (!title && !/^https?:\/\//i.test(plain)) {
        title = stripMd(plain);
      }
    });

    return {
      title,
      ingredients: ingLines.join('\n'),
      steps: stepLines.join('\n'),
      notes: noteLines.join('\n'),
      videoUrl: detectedUrl
    };
  };

  const pasteBookRecipeFromClipboard = async (e) => {
    let text = '';
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        text = await navigator.clipboard.readText();
      }
    } catch {}
    if (!text || !text.trim()) {
      const manual = window.prompt('📋 الصقي نص الوصفة المنسوخ من الذكاء الاصطناعي هنا لتعبئة الحقول تلقائياً:');
      if (!manual || !manual.trim()) return;
      text = manual;
    }

    const parsed = parseRecipeTextForForm(text);
    if (!parsed) {
      showToast('لم يُعثر على نص وصفة صالح في الحافظة 📋');
      return;
    }

    let filledCount = 0;
    if (parsed.title && $('#bookRecipeTitleInput')) {
      $('#bookRecipeTitleInput').value = parsed.title;
      filledCount++;
    }
    if (parsed.ingredients && $('#bookRecipeIngredientsInput')) {
      $('#bookRecipeIngredientsInput').value = parsed.ingredients;
      filledCount++;
    }
    if (parsed.steps && $('#bookRecipeStepsInput')) {
      $('#bookRecipeStepsInput').value = parsed.steps;
      filledCount++;
    }
    if (parsed.notes && $('#bookRecipeNotesInput')) {
      $('#bookRecipeNotesInput').value = parsed.notes;
      filledCount++;
    }
    const videoToUse = parsed.videoUrl || lastAnalyzedRecipeUrl;
    if (videoToUse && $('#bookRecipeVideoInput') && !$('#bookRecipeVideoInput').value.trim()) {
      $('#bookRecipeVideoInput').value = videoToUse;
    }

    if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
    showToast(
      filledCount > 0
        ? `📋✨ تم توزيع وتعبئة ${filledCount} حقول من الحافظة تلقائياً! راجعيها واضغطي حفظ.`
        : '📋 تم لصق النص — يرجى التأكد من تنسيق العناوين (اسم الوصفة، المكونات، الطريقة).'
    );
  };

  const openBookRecipeForm = (recipe = null) => {
    const wrap = $('#recipeBookFormWrap');
    if (!wrap) return;
    const cfg = RECIPE_BOOKS_CONFIG[activeRecipeBookKey] || RECIPE_BOOKS_CONFIG.meals;
    const catSel = $('#bookRecipeCatSelect');
    if (catSel) {
      catSel.innerHTML = cfg.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    }
    $('#recipeBookFormTitle').textContent = recipe ? `✏️ تعديل وصفة: ${recipe.title}` : `➕ إضافة وصفة جديدة إلى ${cfg.title}`;
    $('#bookRecipeEditId').value = recipe ? String(recipe.id) : '';
    $('#bookRecipeTitleInput').value = recipe ? recipe.title || '' : '';
    if (catSel) catSel.value = recipe && recipe.category ? recipe.category : cfg.categories[0];
    if ($('#bookRecipeStyleSelect')) {
      $('#bookRecipeStyleSelect').value = recipe && recipe.prepStyle === 'normal' ? 'normal' : 'healthy';
    }
    $('#bookRecipeTimeInput').value = recipe ? recipe.prepTime || '' : '';
    if ($('#bookRecipeVideoInput')) {
      $('#bookRecipeVideoInput').value = recipe ? recipe.videoUrl || '' : (lastAnalyzedRecipeUrl || '');
    }
    $('#bookRecipeIngredientsInput').value = recipe ? recipe.ingredients || '' : '';
    $('#bookRecipeStepsInput').value = recipe ? recipe.steps || '' : '';
    $('#bookRecipeNotesInput').value = recipe ? recipe.notes || '' : '';
    wrap.classList.remove('hidden');
    setTimeout(() => { if ($('#bookRecipeTitleInput')) $('#bookRecipeTitleInput').focus(); }, 40);
  };

  const closeBookRecipeForm = () => {
    const wrap = $('#recipeBookFormWrap');
    if (wrap) wrap.classList.add('hidden');
    if ($('#bookRecipeEditId')) $('#bookRecipeEditId').value = '';
  };

  const RECIPE_VARIANT_TABS = [
    { key: 'original', label: 'الأصلية' },
    { key: 'mine', label: 'نسختي (حسب بصمتي)' },
    { key: 'husband', label: 'نسخة زوجي' },
    { key: 'healthy', label: 'نسخة صحية' }
  ];
  const activeRecipeVariantMap = {};

  const renderRecipeBooks = () => {
    const spreadBox = $('#openBookSpreadContainer');
    if (!spreadBox) return;

    const books = ensureRecipeBooksState();
    if ($('#bookCountMeals')) $('#bookCountMeals').textContent = String(books.meals.length);
    if ($('#bookCountDesserts')) $('#bookCountDesserts').textContent = String(books.desserts.length);
    if ($('#bookCountDrinks')) $('#bookCountDrinks').textContent = String(books.drinks.length);
    if ($('#bookCountDiyCare')) $('#bookCountDiyCare').textContent = String(books.diyCare.length);

    $$('#recipeBooksTabs [data-book-key]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.bookKey === activeRecipeBookKey);
    });

    const isReligious = activeRecipeBookKey === 'religious';
    if ($('#recipeBooksWorkspace')) $('#recipeBooksWorkspace').classList.toggle('hidden', isReligious);
    if ($('#libraryRecipeActions')) $('#libraryRecipeActions').classList.toggle('hidden', isReligious);
    if ($('#religiousLibraryWorkspace')) $('#religiousLibraryWorkspace').classList.toggle('hidden', !isReligious);
    if (isReligious) {
      if (App.renderReligiousLibrary) App.renderReligiousLibrary();
      return;
    }

    const cfg = RECIPE_BOOKS_CONFIG[activeRecipeBookKey] || RECIPE_BOOKS_CONFIG.meals;
    const catBar = $('#recipeBookCatPills');
    if (catBar) {
      catBar.innerHTML = [
        `<button type="button" class="btn btn-sm ${activeRecipeBookCat === 'all' ? 'active-state' : ''}" data-book-cat="all">الكل ✨</button>`,
        ...cfg.categories.map(
          (cat) =>
            `<button type="button" class="btn btn-sm ${activeRecipeBookCat === cat ? 'active-state' : ''}" data-book-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        )
      ].join('');
    }

    const allInBook = books[activeRecipeBookKey] || [];
    const filtered =
      activeRecipeBookCat === 'all'
        ? allInBook
        : allInBook.filter((r) => r.category === activeRecipeBookCat);

    const total = filtered.length;
    if (activeRecipeBookPage >= total) activeRecipeBookPage = Math.max(0, total - 1);
    if (activeRecipeBookPage < 0) activeRecipeBookPage = 0;

    const prevBtn = $('#bookPrevPageBtn');
    const nextBtn = $('#bookNextPageBtn');
    const indicator = $('#bookPageIndicator');

    if (indicator) {
      indicator.textContent = total ? `صفحة ${activeRecipeBookPage + 1} من ${total}` : 'لا توجد صفحات بعد';
    }
    if (prevBtn) prevBtn.disabled = activeRecipeBookPage <= 0;
    if (nextBtn) nextBtn.disabled = activeRecipeBookPage >= total - 1 || total === 0;

    if (!total) {
      spreadBox.innerHTML = `
        <div class="open-book-empty glass-card-inner">
          <div style="font-size:2rem; margin-bottom:6px;">📖✨</div>
          <strong>${cfg.title} فارغ في هذا التصنيف حالياً</strong>
          <p class="text-muted mt-4">اضغطي على «+ إضافة وصفة جديدة» أو «🤖🔗 تحليل رابط وصفة بالـ AI» لتدوين أول وصفة بأسلوب الكتاب المفتوح!</p>
        </div>`;
      return;
    }

    const rec = filtered[activeRecipeBookPage];
    const activeVariant = activeRecipeVariantMap[rec.id] || 'original';
    const activeScale = activeRecipeScaleMap[rec.id] || 1;
    const variantData = activeVariant !== 'original' && rec.variants && rec.variants[activeVariant]
      ? rec.variants[activeVariant]
      : { ingredients: '', notes: '' };
    const effectiveIngredients =
      activeVariant === 'original'
        ? String(rec.ingredients || '')
        : String(variantData.ingredients || rec.ingredients || '');
    const effectiveNotes =
      activeVariant === 'original'
        ? String(rec.notes || '')
        : String(variantData.notes || '');
    const activeVariantMeta = RECIPE_VARIANT_TABS.find((v) => v.key === activeVariant) || RECIPE_VARIANT_TABS[0];

    const ingList = effectiveIngredients
      .split(/[،,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const scaledIngList = ingList.map((item) => scaleIngredientLine(item, activeScale));

    // Smart Ingredient Safety Checker
    const safetyCheck = checkRecipeIngredientsCompatibility(effectiveIngredients, activeRecipeBookKey);
    const safetyBannerHtml = !ingList.length
      ? ''
      : safetyCheck.safe
        ? `<div class="recipe-safety-safe">🟢 جميع المكونات متوافقة وآمنة لكِ ✨</div>`
        : `<div class="recipe-safety-banner recipe-safety-warn" role="alert">
            <span>⚠️</span>
            <div>
              <strong>تنبيه توافق المكونات:</strong>
              تم رصد ${safetyCheck.issues.map((i) => `<strong>${escapeHtml(i.ingredient)}</strong>`).join('، ')} — قد يسبب تهيّجاً للأرتيكاريا أو لا يناسب بصمتكِ.
              <div style="margin-top:4px; font-size:0.79rem;">
                ${safetyCheck.issues
                  .map((i) => `<div>• <strong>${escapeHtml(i.ingredient)}:</strong> ${escapeHtml(i.reason)} — 💡 <em>البديل الآمن: ${escapeHtml(i.suggestion)}</em></div>`)
                  .join('')}
              </div>
            </div>
          </div>`;

    // Batch Scaler Controls
    const scalerBarHtml = ingList.length
      ? `<div class="recipe-scaler-bar" role="group" aria-label="ضبط الكميات">
          <span class="recipe-scaler-label">⚖️ ضبط الكمية:</span>
          ${RECIPE_SCALE_OPTIONS.map(
            (opt) =>
              `<button type="button" class="recipe-scaler-btn ${activeScale === opt.factor ? 'active' : ''}" data-book-scale="${opt.factor}" data-book-scale-rec="${escapeHtml(rec.id)}">${escapeHtml(opt.label)}</button>`
          ).join('')}
        </div>`
      : '';

    const safeVideoUrl = rec.videoUrl && /^https?:\/\//i.test(String(rec.videoUrl).trim()) ? String(rec.videoUrl).trim() : '';

    const variantSwitcherHtml = `
      <div class="flex-gap mb-12 recipe-variant-switcher" role="tablist" aria-label="تعدد أذواق الوصفة" style="flex-wrap:wrap;">
        ${RECIPE_VARIANT_TABS.map((v) => {
          const isActive = v.key === activeVariant;
          const hasCustom =
            v.key !== 'original' &&
            rec.variants &&
            rec.variants[v.key] &&
            (String(rec.variants[v.key].ingredients || '').trim() || String(rec.variants[v.key].notes || '').trim());
          return `<button type="button" class="btn btn-sm ${isActive ? 'active-state btn-gold' : ''}" data-book-variant="${v.key}" data-book-variant-rec="${escapeHtml(rec.id)}">${escapeHtml(v.label)}${hasCustom ? ' •' : ''}</button>`;
        }).join('')}
      </div>`;

    spreadBox.innerHTML = `
      <div class="open-book-spread">
        <!-- Right Page: Recipe Ingredients & Steps -->
        <div class="open-book-page open-book-page-right">
          <div class="open-book-page-head">
            <div>
              <div class="flex-gap mb-4" style="flex-wrap:wrap;">
                <span class="badge badge-gold">${escapeHtml(rec.category || cfg.categories[0])}</span>
                <span class="badge ${rec.prepStyle === 'normal' ? 'badge-plum' : 'badge-mint'}">${rec.prepStyle === 'normal' ? '😋 عادية' : '🥗 صحية'}</span>
                ${rec.prepTime ? `<span class="badge badge-sky">⏱️ ${escapeHtml(rec.prepTime)}</span>` : ''}
                ${activeScale !== 1 ? `<span class="badge badge-plum">⚖️ ×${activeScale}</span>` : ''}
              </div>
              <h3 class="open-book-recipe-title">${escapeHtml(rec.title)}</h3>
            </div>
            <div class="flex-gap" style="flex-wrap:wrap;">
              ${safeVideoUrl ? `<a href="${escapeHtml(safeVideoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-sky" title="فتح الفيديو المرجعي">🎬 الفيديو المرجعي ↗</a>` : ''}
              <button type="button" class="btn btn-sm btn-mint" data-book-groceries="${escapeHtml(rec.id)}" title="إرسال المكونات إلى قائمة المقاضي">🛒 أضف المكونات للمقاضي</button>
              <button type="button" class="btn btn-sm" data-book-edit="${escapeHtml(rec.id)}" title="تعديل الوصفة">✏️ تعديل</button>
              <button type="button" class="btn btn-icon btn-sm" data-book-del="${escapeHtml(rec.id)}" title="حذف الوصفة">✕</button>
            </div>
          </div>

          ${variantSwitcherHtml}

          <div class="open-book-section">
            <strong class="open-book-sec-label">🧺 المكونات (${escapeHtml(activeVariantMeta.label)})</strong>
            ${safetyBannerHtml}
            ${scalerBarHtml}
            ${
              scaledIngList.length
                ? `<ul class="open-book-ing-list">${scaledIngList.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`
                : '<p class="text-muted">لم تُسجّل مكونات بعد — اضغطي ✏️ لإضافتها.</p>'
            }
            ${
              activeVariant !== 'original'
                ? `<div class="mt-8">
                    <textarea
                      id="openBookVariantIngredientsInput"
                      data-book-variant-rec-id="${escapeHtml(rec.id)}"
                      class="open-book-margin-textarea"
                      rows="3"
                      placeholder="عدّلي مقادير (${escapeHtml(activeVariantMeta.label)}) هنا دون تكرار الوصفة (اتركيه فارغاً لاستخدام الأصلية)..."
                    >${escapeHtml(variantData.ingredients || '')}</textarea>
                  </div>`
                : ''
            }
          </div>

          <div class="open-book-section">
            <strong class="open-book-sec-label">👩‍🍳 طريقة التحضير</strong>
            <div class="open-book-steps">${
              rec.steps
                ? escapeHtml(rec.steps).replace(/\n/g, '<br/>')
                : '<span class="text-muted">لم تُسجّل خطوات التحضير بعد — يمكنكِ إضافتها عبر زر التعديل ✏️.</span>'
            }</div>
          </div>
        </div>

        <!-- Book Spine Divider -->
        <div class="open-book-spine" aria-hidden="true"></div>

        <!-- Left Margin Page: Personal Notes & Tweaks -->
        <div class="open-book-page open-book-page-left">
          <div class="flex-between mb-8">
            <strong class="open-book-sec-label">📝 هامش الملاحظات (${escapeHtml(activeVariantMeta.label)})</strong>
            <button type="button" class="btn btn-sm btn-gold" data-book-save-notes="${escapeHtml(rec.id)}">💾 حفظ الهامش</button>
          </div>
          <textarea
            id="openBookMarginNotesInput"
            data-book-notes-rec-id="${escapeHtml(rec.id)}"
            class="open-book-margin-textarea"
            rows="7"
            placeholder="دوّني ملاحظات وتعديلات (${escapeHtml(activeVariantMeta.label)}) هنا (تُحفظ تلقائياً ✨)..."
          >${escapeHtml(effectiveNotes)}</textarea>
          <div class="text-muted mt-8" style="font-size:0.76rem;">
            ✨ يُحفظ هامش الصفحة وتعديلات كل ذوق تلقائياً ضمن نسختكِ الاحتياطية والمزامنة السحابية.
          </div>
        </div>
      </div>
    `;
  };

  // =========================================================================
  // 2. Smart Tea & Herbal Pharmacy (صيدلية الشاي والأعشاب الذكية)
  // =========================================================================
  const HERB_CONDITION_META = {
    period: { label: '🌸 الدورة الشهرية', badge: 'badge-rose' },
    cold: { label: '🤧 الزكام والمناعة', badge: 'badge-sky' },
    digestion: { label: '🫃 الهضم والانتفاخ', badge: 'badge-mint' },
    sleep: { label: '🌙 الاسترخاء والنوم', badge: 'badge-plum' },
    focus: { label: '⚡ النشاط والتركيز', badge: 'badge-gold' }
  };

  const HERB_SAFETY_META = {
    safe: { label: '🟢 آمن للأرتيكاريا', cls: 'herb-safety-safe' },
    caution: { label: '🟡 يُستخدم باعتدال/بحذر', cls: 'herb-safety-caution' },
    avoid: { label: '🔴 يُتجنب وقت تهيّج الأرتيكاريا', cls: 'herb-safety-avoid' }
  };

  let activeHerbFilter = 'all';

  const ensureHerbalPharmacyState = () => {
    if (!App.state.health) App.state.health = defaultState().health;
    if (!Array.isArray(App.state.health.herbalPharmacy) || !App.state.health.herbalPharmacy.length) {
      App.state.health.herbalPharmacy = defaultState().health.herbalPharmacy.map((h) => ({
        ...h,
        conditions: Array.isArray(h.conditions) ? h.conditions.slice() : []
      }));
    }
    return App.state.health.herbalPharmacy;
  };

  const playGentleSteepChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.16;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    } catch {}
  };

  const startHerbSteepTimer = (herbLabel = 'الشاي والأعشاب') => {
    if (App.startFloatingTimer) {
      App.startFloatingTimer(
        `🍵 نقع ${herbLabel} (4 دقائق)`,
        240,
        () => {
          playGentleSteepChime();
          showToast(`🍵✨ انتهى وقت نقع ${herbLabel} (4 دقائق) — كوبكِ جاهز بالعافية!`);
        },
        { category: 'cooking' }
      );
      showToast(`⏱️ بدأ مؤقت نقع ${herbLabel} لمدة 4 دقائق 🍵`);
    }
  };

  const openHerbForm = (herb = null) => {
    const wrap = $('#herbFormWrap');
    if (!wrap) return;
    $('#herbFormTitle').textContent = herb ? `✏️ تعديل: ${herb.name}` : '➕ إضافة عشبة أو شاي جديد';
    $('#herbEditId').value = herb ? String(herb.id) : '';
    $('#herbNameInput').value = herb ? herb.name || '' : '';
    $('#herbSafetySelect').value = herb ? herb.safety || 'safe' : 'safe';
    $('#herbAvailSelect').value = herb ? String(Boolean(herb.available)) : 'true';
    $('#herbBenefitsInput').value = herb ? herb.benefits || '' : '';
    const condSet = new Set((herb && herb.conditions) || []);
    $$('#herbConditionCheckboxes input[type="checkbox"]').forEach((cb) => {
      cb.checked = condSet.has(cb.value);
    });
    wrap.classList.remove('hidden');
    setTimeout(() => { if ($('#herbNameInput')) $('#herbNameInput').focus(); }, 40);
  };

  const closeHerbForm = () => {
    const wrap = $('#herbFormWrap');
    if (wrap) wrap.classList.add('hidden');
    if ($('#herbEditId')) $('#herbEditId').value = '';
  };

  const renderHerbalPharmacy = () => {
    const grid = $('#herbalPharmacyGrid');
    if (!grid) return;

    const herbs = ensureHerbalPharmacyState();
    $$('#herbConditionFilterBar [data-herb-filter]').forEach((b) => {
      b.classList.toggle('active-state', b.dataset.herbFilter === activeHerbFilter);
    });

    const filtered =
      activeHerbFilter === 'all'
        ? herbs
        : herbs.filter((h) => Array.isArray(h.conditions) && h.conditions.includes(activeHerbFilter));

    if (!filtered.length) {
      grid.innerHTML = '<div class="glass-card-inner text-muted" style="grid-column:1/-1; text-align:center; padding:16px;">لا توجد أعشاب مطابقة لهذه الحالة حالياً — يمكنكِ إضافة عشبة جديدة 🌿</div>';
      return;
    }

    grid.innerHTML = filtered
      .map((h) => {
        const sMeta = HERB_SAFETY_META[h.safety] || HERB_SAFETY_META.safe;
        const condBadges = (h.conditions || [])
          .map((c) => {
            const cm = HERB_CONDITION_META[c];
            return cm ? `<span class="badge ${cm.badge}">${cm.label}</span>` : '';
          })
          .join('');
        return `
          <div class="glass-card-inner herb-item-card ${h.available ? 'is-available' : 'is-unavailable'}">
            <div class="herb-item-head">
              <strong class="herb-item-name">${escapeHtml(h.name)}</strong>
              <div class="flex-gap">
                <button type="button" class="btn btn-icon btn-sm" data-herb-edit="${escapeHtml(h.id)}" title="تعديل">✏️</button>
                <button type="button" class="btn btn-icon btn-sm" data-herb-del="${escapeHtml(h.id)}" title="حذف">✕</button>
              </div>
            </div>

            <p class="herb-item-benefits">${escapeHtml(h.benefits || 'عشبة طبيعية مفيدة.')}</p>

            ${condBadges ? `<div class="flex-gap herb-cond-badges">${condBadges}</div>` : ''}

            <div class="herb-safety-pill ${sMeta.cls}">${sMeta.label}</div>

            <div class="herb-item-footer">
              <button type="button" class="btn btn-sm ${h.available ? 'btn-mint' : ''}" data-herb-toggle-avail="${escapeHtml(h.id)}">
                ${h.available ? '🟢 متوفر عندي' : '⚪ غير متوفر'}
              </button>
              <button type="button" class="btn btn-sm btn-gold" data-steep-herb="${escapeHtml(h.name)}">⏱️ نقع 4 د</button>
            </div>
          </div>`;
      })
      .join('');
  };

  // =========================================================================
  // Independent Lightweight Shopping Hub (#tab-shopping) + Wishlist
  // =========================================================================
  const SHOP_CATEGORIES = [
    { key: 'kitchen', label: '🥗 مقاضي المطبخ' },
    { key: 'cleaning', label: '🧴 منظفات البيت' },
    { key: 'pharmacy', label: '💊 صيدلية وعناية' },
    { key: 'cat', label: '🐱 مستلزمات القطة' },
    { key: 'fashion', label: '👗💄 ملابس ومكياج' },
    { key: 'crafts', label: '🎨 خامات وهدايا' }
  ];

  const SHOP_CAT_MAP = Object.fromEntries(SHOP_CATEGORIES.map((c) => [c.key, c.label]));
  let activeShopCatFilter = 'all';

  const inferGroceryCategory = (g) => {
    if (g && g.category && SHOP_CAT_MAP[g.category]) return g.category;
    const t = String((g && g.text) || '').toLowerCase();
    if (/قطة|قطتي|ليتر|رمل|كات|أكل قطط|خدّاشة/.test(t)) return 'cat';
    if (/مطهر|معقم|منظف|صابون|مذيب دهون|أكياس قمامة|قفازات|ملمع زجاج|مناديل مطبخ|تنظيف/.test(t)) return 'cleaning';
    if (/صيدلية|فيتامين|مكمل|عناية بالبشرة|خلطة:|بانثينول|سيراميد|يوريا|واقي شمس|سيروم|كولاجين|أرتيكاريا|دواء|مرهم|شامبو|أسنان/.test(t)) return 'pharmacy';
    if (/مكياج|ماسكارا|فاونديشن|عباية|ملابس|حذاء|حقيبة|عطر|إكسسوار|روج/.test(t)) return 'fashion';
    if (/خامات|رسم|شمع|شموع|هدية|هدايا|تغليف|ألوان|إبداع/.test(t)) return 'crafts';
    return 'kitchen';
  };

  const mapWishlistCatToShopCat = (wlCat) => {
    if (wlCat === 'ملابس/عبايات') return 'fashion';
    if (wlCat === 'مكياج وعناية') return 'pharmacy';
    if (wlCat === 'بيت وديكور') return 'cleaning';
    if (wlCat === 'هدايا') return 'crafts';
    return 'crafts';
  };

  const ensureShoppingWishlist = () => {
    if (!Array.isArray(App.state.shoppingWishlist)) {
      App.state.shoppingWishlist = [];
    }
    return App.state.shoppingWishlist;
  };

  const daysUntilDate = (isoStr) => {
    if (!isoStr) return null;
    const dt = new Date(isoStr + 'T00:00:00');
    if (isNaN(dt.getTime())) return null;
    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((dt - todayMid) / 86400000);
  };

  const collectAutoShortages = () => {
    const shortages = [];
    const s = App.state;

    // 1. Kitchen Pantry
    ((s.kitchen && s.kitchen.pantry && s.kitchen.pantry.categories) || []).forEach((cat) => {
      (cat.items || []).forEach((it) => {
        if (it && (it.status === 'out' || it.status === 'low') && it.name) {
          shortages.push({
            id: `pantry:${cat.id}:${it.id || it.name}`,
            name: it.name,
            status: it.status,
            source: 'مخزون المطبخ',
            category: 'kitchen'
          });
        }
      });
    });

    // 2. Apartment Cleaning Supplies
    ((s.home && s.home.cleaningSupplies) || []).forEach((cs) => {
      if (cs && (cs.status === 'out' || cs.status === 'low') && cs.name) {
        shortages.push({
          id: `clean:${cs.id || cs.name}`,
          name: cs.name,
          status: cs.status,
          source: 'منظفات الشقة',
          category: 'cleaning'
        });
      }
    });

    // 3. Happy Slimming Specialist Stock
    ((s.health && s.health.specialistStock) || []).forEach((sp) => {
      if (sp && (sp.status === 'out' || sp.status === 'low') && sp.name) {
        shortages.push({
          id: `spec:${sp.id || sp.name}`,
          name: sp.name,
          status: sp.status,
          source: 'الرشاقة السعيدة',
          category: 'pharmacy'
        });
      }
    });

    return shortages.sort((a, b) => (a.status === 'out' ? 0 : 1) - (b.status === 'out' ? 0 : 1));
  };

  const collectUpcomingRenewals14 = () => {
    const upcoming = [];
    const s = App.state;

    // Health Periodic Renewals
    ((s.health && s.health.renewals) || []).forEach((r) => {
      if (!r || !r.name) return;
      const base = new Date((r.lastRenewed || todayISO()) + 'T00:00:00');
      if (isNaN(base.getTime())) return;
      const next = new Date(base);
      next.setDate(next.getDate() + (Number(r.cycleDays) || 30));
      const iso = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
      const rem = daysUntilDate(iso);
      if (rem !== null && rem <= 14) {
        upcoming.push({
          type: 'health',
          id: r.id,
          name: r.name,
          label: 'تجديد صحي/دوري',
          rem
        });
      }
    });

    // Wardrobe & Makeup Shopping Renewals
    ((s.wardrobe && s.wardrobe.shoppingRenewals) || []).forEach((item) => {
      if (!item || item.purchased || !item.date) return;
      const rem = daysUntilDate(item.date);
      if (rem !== null && rem <= 14) {
        upcoming.push({
          type: 'wardrobe',
          id: item.id,
          name: item.name,
          label: item.category || 'مكياج وتجميل',
          rem
        });
      }
    });

    return upcoming.sort((a, b) => a.rem - b.rem);
  };

  const renderShopping = () => {
    const listEl = $('#shoppingMainList');
    if (!listEl) return;

    const groceries = (App.state.kitchen && Array.isArray(App.state.kitchen.groceries)) ? App.state.kitchen.groceries : [];

    // Update category filter counts (active unchecked items)
    const counts = { all: 0, kitchen: 0, cleaning: 0, pharmacy: 0, cat: 0, fashion: 0, crafts: 0 };
    groceries.forEach((g) => {
      if (!g.done) {
        const cat = inferGroceryCategory(g);
        counts.all += 1;
        counts[cat] = (counts[cat] || 0) + 1;
      }
    });
    Object.entries(counts).forEach(([k, v]) => {
      const el = document.querySelector(`[data-cat-cnt="${k}"]`);
      if (el) el.textContent = v;
    });

    const hideUnsuitable = App.state.kitchen ? App.state.kitchen.hideUnsuitableShopping !== false : true;
    if ($('#toggleHideUnsuitableShopBtn')) {
      const btn = $('#toggleHideUnsuitableShopBtn');
      btn.classList.toggle('active-state', hideUnsuitable);
      btn.setAttribute('aria-pressed', hideUnsuitable ? 'true' : 'false');
      btn.textContent = hideUnsuitable ? '🛡️ إخفاء غير المناسب لي: مفعّل' : '🛡️ إخفاء غير المناسب لي: متوقف';
    }

    const filtered = groceries
      .filter((g) => activeShopCatFilter === 'all' || inferGroceryCategory(g) === activeShopCatFilter)
      .filter((g) => !hideUnsuitable || !checkFoodExclusionV64B(g.text))
      .sort((a, b) => (a.done === b.done ? 0 : a.done ? 1 : -1));

    listEl.innerHTML = filtered.length
      ? filtered
          .map((g) => {
            const catKey = inferGroceryCategory(g);
            const catLabel = SHOP_CAT_MAP[catKey] || '🥗 مقاضي المطبخ';
            const ownerLabel = g.owner === 'husband' ? '👨 زوجي' : '👩 لي';
            const safetyMap = {
              safe_both: { label: '🟢 آمن للأرتيكاريا والإكزيما', cls: 'badge-mint' },
              safe_urticaria: { label: '🟡 آمن للأرتيكاريا فقط', cls: 'badge-gold' },
              safe_eczema: { label: '🟠 آمن للإكزيما فقط', cls: 'badge-peach' }
            };
            const safetyInfo = g.safety && safetyMap[g.safety] ? safetyMap[g.safety] : null;
            return `
          <div class="check-item shop-check-item ${g.done ? 'checked' : ''}">
            <div class="check-left" data-shop-toggle="${g.id}">
              <span class="custom-check">${g.done ? '✓' : ''}</span>
              <div>
                <div class="check-text">${escapeHtml(g.text)}</div>
                <div class="flex-gap mt-4" style="flex-wrap:wrap;">
                  <span class="badge badge-sky" style="font-size:0.72rem;">${catLabel}</span>
                  ${g.subCat ? `<span class="badge badge-mint" style="font-size:0.7rem;">${escapeHtml(g.subCat)}</span>` : ''}
                  <span class="badge ${g.owner === 'husband' ? 'badge-gold' : 'badge-plum'}" style="font-size:0.72rem;">${ownerLabel}</span>
                  ${safetyInfo ? `<span class="badge ${safetyInfo.cls}" style="font-size:0.72rem;">${safetyInfo.label}</span>` : ''}
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-sm" data-shop-del="${g.id}" title="حذف">✕</button>
          </div>`;
          })
          .join('')
      : '<p class="text-muted" style="padding:8px 0;">السلة نظيفة حالياً في هذا القسم ✨ أضيفي أول غرض من الشريط العلوي أو من النواقص التلقائية.</p>';

    // 2. Render Auto Stock Shortages
    const shortagesBox = $('#shoppingAutoShortagesList');
    if (shortagesBox) {
      const shortages = collectAutoShortages();
      if ($('#shoppingShortagesCountBadge')) {
        $('#shoppingShortagesCountBadge').textContent = `${shortages.length} نواقص`;
      }
      const activeNames = new Set(groceries.filter((g) => !g.done).map((g) => String(g.text || '').trim().toLowerCase()));
      shortagesBox.innerHTML = shortages.length
        ? shortages
            .map((sh) => {
              const alreadyInCart = activeNames.has(sh.name.trim().toLowerCase());
              return `
            <div class="check-item shortage-row">
              <div>
                <strong>${escapeHtml(sh.name)}</strong>
                <div class="flex-gap mt-4">
                  <span class="badge ${sh.status === 'out' ? 'badge-peach' : 'badge-gold'}" style="font-size:0.72rem;">${sh.status === 'out' ? '🔴 نفد' : '🟡 قارب'}</span>
                  <span class="text-muted" style="font-size:0.76rem;">${escapeHtml(sh.source)}</span>
                </div>
              </div>
              <button type="button" class="btn btn-sm ${alreadyInCart ? 'btn-mint' : 'btn-gold'}" data-shortage-add-name="${escapeHtml(sh.name)}" data-shortage-add-cat="${sh.category}" ${alreadyInCart ? 'disabled' : ''}>
                ${alreadyInCart ? '✓ بالسلة' : '+ للسلة 🛒'}
              </button>
            </div>`;
            })
            .join('')
        : '<p class="text-muted">مخزون المطبخ والمنظفات والرشاقة مكتمل حالياً ولا توجد نواقص 🟢✨</p>';
    }

    // 3. Render Upcoming Renewals (<= 14 days)
    const renBox = $('#shoppingUpcomingRenewalsList');
    if (renBox) {
      const upcoming = collectUpcomingRenewals14();
      if ($('#shoppingRenewalsCountBadge')) {
        $('#shoppingRenewalsCountBadge').textContent = `${upcoming.length} قريبة`;
      }
      renBox.innerHTML = upcoming.length
        ? upcoming
            .map((r) => {
              const badgeTxt = r.rem < 0 ? `متأخر ${Math.abs(r.rem)} يوم` : r.rem === 0 ? 'اليوم!' : `متبقي ${r.rem} يوم`;
              return `
            <div class="check-item">
              <div>
                <strong>${escapeHtml(r.name)}</strong>
                <div class="flex-gap mt-4">
                  <span class="badge ${r.rem <= 3 ? 'badge-peach' : 'badge-gold'}" style="font-size:0.72rem;">⏳ ${badgeTxt}</span>
                  <span class="text-muted" style="font-size:0.76rem;">${escapeHtml(r.label)}</span>
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-mint" data-shop-renew-done="${r.type}:${r.id}">✓ تم الشراء</button>
            </div>`;
            })
            .join('')
        : '<p class="text-muted">لا توجد تجديدات مستحقة خلال الـ 14 يوماً القادمة ✨</p>';
    }

    // 4. Render Wishlist (قائمة أخطط لشرائه)
    const wlGrid = $('#shoppingWishlistGrid');
    if (wlGrid) {
      const wl = ensureShoppingWishlist();
      if ($('#shoppingWishlistCountBadge')) {
        $('#shoppingWishlistCountBadge').textContent = `${wl.length} غرض`;
      }
      const sorted = [...wl].sort((a, b) => ((a.priority === 'soon' ? 0 : 1) - (b.priority === 'soon' ? 0 : 1)));
      wlGrid.innerHTML = sorted.length
        ? sorted
            .map((item) => {
              const storeRaw = String(item.store || '').trim();
              const isUrl = /^https?:\/\//i.test(storeRaw) || /^(www\.)/i.test(storeRaw);
              const safeHref = isUrl ? (/^https?:\/\//i.test(storeRaw) ? storeRaw : 'https://' + storeRaw) : '';
              const priceNum = Number(item.price) || 0;
              return `
            <div class="wishlist-item-card span-6">
              <div class="flex-between mb-8" style="align-items:flex-start; gap:8px;">
                <div>
                  <div class="flex-gap mb-4">
                    <span class="badge badge-plum">${escapeHtml(item.category || 'أخرى')}</span>
                    <span class="badge ${item.priority === 'soon' ? 'badge-gold' : 'badge-mint'}">${item.priority === 'soon' ? '⭐ قريباً' : '🌿 لاحقاً'}</span>
                    ${priceNum > 0 ? `<span class="badge badge-sky">💰 ${priceNum} ر.س</span>` : ''}
                  </div>
                  <strong style="font-size:0.98rem;">${escapeHtml(item.name)}</strong>
                  ${
                    storeRaw
                      ? `<div class="text-muted mt-4" style="font-size:0.8rem;">🏪 ${
                          safeHref
                            ? `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" class="text-gold">فتح الرابط / المتجر ↗</a>`
                            : escapeHtml(storeRaw)
                        }</div>`
                      : ''
                  }
                </div>
                <button type="button" class="btn btn-sm" data-wl-del="${item.id}" title="حذف">✕</button>
              </div>
              <div class="wishlist-smart-actions">
                <button type="button" class="btn btn-sm btn-mint" data-wl-to-grocery="${item.id}">🛒 نقل للمقاضي العاجلة</button>
                <button type="button" class="btn btn-sm btn-gold" data-wl-to-impulse="${item.id}">⏳ صندوق الـ 72 ساعة</button>
                <button type="button" class="btn btn-sm btn-plum" data-wl-to-tamara="${item.id}">💳 تمارا المعكوسة (4 دفعات)</button>
              </div>
            </div>`;
            })
            .join('')
        : '<div class="span-12"><p class="text-muted">قائمة «أخطط لشرائه» فارغة حالياً — دوّني هنا الأغراض المستقبلية لتخطيطها بذكاء دون تسرّع 🎁✨</p></div>';
    }
  };

  // v64-B: Smart Exclusion Filter (Disliked + Ja'fari Jurisprudence Prohibited) & Smart Auto-Category
  const EXCLUSION_RULES_V64B = [
    // Disliked items
    { re: /(كبد|كبدة)/i, reason: 'من الأصناف التي لا تفضّلينها (الكبدة)', type: 'dislike' },
    { re: /(شبنت|شبت)/i, reason: 'من الأصناف التي لا تفضّلينها (الشبنت)', type: 'dislike' },
    { re: /(بازلاء|بازلا|بزاليا)/i, reason: 'من الأصناف التي لا تفضّلينها (البازلاء)', type: 'dislike' },
    // Ja'fari Jurisprudence Prohibited
    { re: /(حبار|كاليماري|كلماري|squid|calamari)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (الحبار / الكاليماري)', type: 'jafari' },
    { re: /(أخطبوط|اخطبوط|octopus)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (الأخطبوط)', type: 'jafari' },
    { re: /(سلطعون|قبقب|كابوريا|سرطان البحر|crab)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (السلطعون / القبقب)', type: 'jafari' },
    { re: /(محار|oyster|بلح البحر|mussel)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (المحار)', type: 'jafari' },
    { re: /(سمك الجري|الجري|قرموط|سلور|catfish|بدون فلس)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (سمك الجري / بلا فلس)', type: 'jafari' },
    { re: /(طحال)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (الطحال)', type: 'jafari' },
    { re: /(كلى|كلاوي|كلية)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (الكلى)', type: 'jafari' },
    { re: /(أرنب|ارنب|rabbit)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (لحم الأرنب)', type: 'jafari' },
    { re: /(فانيليا سائلة|فانيلا سائلة|فانيليا كحول|vanilla extract)/i, reason: '⚖️ ممنوع وفق الفقه الجعفري (الفانيليا السائلة الكحولية)', type: 'jafari' },
    { re: /(جيلاتين حيواني|جيلاتين غير مذكى|جيلاتين|gelatin)/i, reason: '⚖️ تنبيه فقهي جعفري: الجيلاتين الحيواني غير المذكى ممنوع (تأكدي أنه نباتي/حلال)', type: 'jafari' }
  ];

  const checkFoodExclusionV64B = (text) => {
    const clean = String(text || '').trim();
    if (!clean) return null;
    for (const rule of EXCLUSION_RULES_V64B) {
      if (rule.re.test(clean)) return rule;
    }
    return null;
  };

  const detectSmartShopCategoryV64B = (text) => {
    const t = String(text || '').trim();
    if (!t) return null;
    if (/(قطة|قطتي|تراب القطة|رمل|دراي فود|ويت فود|تريت|ليتر|مكافآت قط)/.test(t)) {
      return { shopCat: 'cat', subLabel: '🐱 مستلزمات القطة' };
    }
    if (/(مناديل|معقم|مطهر|كلور|صابون|فيري|منظف|سائل غسيل|ممسحة|اسفنج|ملمع|معطر جو|أكياس قمامة)/.test(t)) {
      return { shopCat: 'cleaning', subLabel: '🧴 منظفات' };
    }
    if (/(صيدلية|بانثينول|كريم|سيروم|غسول وجه|واقي شمس|فيتامين|مكمل|شامبو|مرطب|دواء|مضاد|كمامة|لاصق)/.test(t)) {
      return { shopCat: 'pharmacy', subLabel: '💊 صيدلية وعناية' };
    }
    if (/(قهوة|بن|شاي|ماتشا|أعشاب|بابونج|نعناع|كركديه|عصير|ماء|مياه|سيروب|اسبريسو)/.test(t)) {
      return { shopCat: 'kitchen', subLabel: '☕ قهوة ومشروبات' };
    }
    if (/(دجاج|صدر دجاج|لحم|ستيك|بيض|سلمون|سمك|روبيان|تونة|بروتين|ديك رومي|مفروم)/.test(t)) {
      return { shopCat: 'kitchen', subLabel: '🍗 بروتين وبحريات' };
    }
    if (/(حليب|زبادي|لبنة|جبن|قريش|قشطة|زبدة|كريمة|شيدر|موزاريلا|لبن)/.test(t)) {
      return { shopCat: 'kitchen', subLabel: '🥛 ألبان' };
    }
    if (/(خضار|ورقية|خس|جرجير|سبانخ|خيار|طماطم|بصل|ثوم|بطاطس|جزر|ليمون|فلفل|تفاح|موز|توت|فراولة|أفوكادو|مانجو|فاكهة)/.test(t)) {
      return { shopCat: 'kitchen', subLabel: '🥬 خضار وفواكه' };
    }
    return { shopCat: 'kitchen', subLabel: '🥗 مقاضي المطبخ' };
  };

  const bindShoppingEvents = () => {
    const showExclusionBanner = (rule, itemText) => {
      const alertEl = $('#shopExclusionAlert');
      if (alertEl) {
        alertEl.innerHTML = `
          <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
            <div><strong>🚫 تم إيقاف إضافة «${escapeHtml(itemText)}»:</strong> ${escapeHtml(rule.reason)}</div>
            <button type="button" class="btn btn-sm" id="closeShopExclusionAlertBtn">إغلاق</button>
          </div>`;
        alertEl.classList.remove('hidden');
        const closeBtn = $('#closeShopExclusionAlertBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => alertEl.classList.add('hidden'));
      }
      showToast(`🚫 ${rule.reason}`);
    };

    const addQuickShopItem = (e, override = null) => {
      const inp = $('#shopQuickItemInput');
      const text = override ? String(override.text || '').trim() : (inp ? inp.value.trim() : '');
      if (!text) return showToast('🛒 اكتبي اسم الغرض أولاً');

      const excluded = checkFoodExclusionV64B(text);
      const hideUnsuitable = App.state.kitchen ? App.state.kitchen.hideUnsuitableShopping !== false : true;
      if (excluded && hideUnsuitable) {
        showExclusionBanner(excluded, text);
        return;
      }

      const detected = detectSmartShopCategoryV64B(text);
      const category = (override && override.category) || (detected && detected.shopCat) || ($('#shopQuickCatSelect') && $('#shopQuickCatSelect').value) || 'kitchen';
      const subCat = (override && override.subCat) || (detected && detected.subLabel) || '';
      const owner = ($('#shopQuickOwnerSelect') && $('#shopQuickOwnerSelect').value) || 'mine';

      App.state.kitchen.groceries = App.state.kitchen.groceries || [];
      App.state.kitchen.groceries.unshift({
        id: Date.now() + Math.random(),
        text,
        owner,
        category,
        subCat,
        done: false
      });
      if (!override && inp) inp.value = '';
      if ($('#shopExclusionAlert')) $('#shopExclusionAlert').classList.add('hidden');
      if ($('#shopAutoCatHint')) $('#shopAutoCatHint').textContent = '✨ التصنيف التلقائي الذكي جاهز: بروتين وبحريات • ألبان • خضار وفواكه • قهوة ومشروبات • القطة • منظفات';
      saveState();
      renderKitchen();
      renderShopping();
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      showToast(`🛒 تمت إضافة "${text}" (${subCat || 'المقاضي'})!`);
    };

    if ($('#shopQuickAddBtn')) {
      $('#shopQuickAddBtn').addEventListener('click', (e) => addQuickShopItem(e));
    }
    if ($('#shopQuickItemInput')) {
      $('#shopQuickItemInput').addEventListener('input', (e) => {
        const val = e.target.value.trim();
        const hint = $('#shopAutoCatHint');
        const alertEl = $('#shopExclusionAlert');
        if (!val) {
          if (hint) hint.textContent = '✨ التصنيف التلقائي الذكي جاهز: بروتين وبحريات • ألبان • خضار وفواكه • قهوة ومشروبات • القطة • منظفات';
          if (alertEl) alertEl.classList.add('hidden');
          return;
        }
        const excluded = checkFoodExclusionV64B(val);
        if (excluded) {
          if (alertEl) {
            alertEl.innerHTML = `<strong>⚠️ تنبيه استبعاد فوري:</strong> ${escapeHtml(excluded.reason)}`;
            alertEl.classList.remove('hidden');
          }
        } else if (alertEl) {
          alertEl.classList.add('hidden');
        }
        const det = detectSmartShopCategoryV64B(val);
        if (det) {
          if ($('#shopQuickCatSelect')) $('#shopQuickCatSelect').value = det.shopCat;
          if (hint) hint.textContent = `✨ تم التصنيف تلقائياً: ${det.subLabel}`;
        }
      });
      $('#shopQuickItemInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addQuickShopItem(e);
        }
      });
    }

    // 1-Tap Quick-Add Chips Bar
    if ($('#shopQuickChipsBar')) {
      $('#shopQuickChipsBar').addEventListener('click', (e) => {
        const chip = e.target.closest('[data-quick-shop]');
        if (!chip) return;
        const [text, category, subCat] = String(chip.dataset.quickShop).split('|');
        addQuickShopItem(e, { text, category, subCat });
      });
    }

    // Toggle "Hide Unsuitable for Me" Filter
    if ($('#toggleHideUnsuitableShopBtn')) {
      $('#toggleHideUnsuitableShopBtn').addEventListener('click', () => {
        if (!App.state.kitchen) App.state.kitchen = defaultState().kitchen;
        App.state.kitchen.hideUnsuitableShopping = App.state.kitchen.hideUnsuitableShopping === false;
        saveState();
        renderShopping();
        showToast(
          App.state.kitchen.hideUnsuitableShopping
            ? '🛡️ تم تفعيل فلتر «إخفاء غير المناسب لي» (ما تكرهينه + الممنوع في الفقه الجعفري)'
            : '🔓 تم إيقاف فلتر الإخفاء مؤقتاً'
        );
      });
    }

    // Also guard Pantry Free-Text Auto-Add with Ja'fari/Disliked Exclusion Check
    if ($('#pantryAutoAddBtn')) {
      $('#pantryAutoAddBtn').addEventListener('click', (e) => {
        const inp = $('#pantryAutoInput');
        const raw = (inp && inp.value || '').trim();
        if (!raw) return;
        const hideUnsuitable = App.state.kitchen ? App.state.kitchen.hideUnsuitableShopping !== false : true;
        if (!hideUnsuitable) return;
        const parts = raw.split(/[،,]+/).map((s) => s.trim()).filter(Boolean);
        const blocked = parts.find((p) => checkFoodExclusionV64B(p));
        if (blocked) {
          const rule = checkFoodExclusionV64B(blocked);
          e.stopImmediatePropagation();
          showToast(`🚫 تم منع إضافة «${blocked}» للمخزون: ${rule.reason}`);
        }
      }, true);
    }

    if ($('#shopCategoryFilterBar')) {
      $('#shopCategoryFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-shop-cat]');
        if (!btn) return;
        activeShopCatFilter = btn.dataset.shopCat || 'all';
        $$('#shopCategoryFilterBar [data-shop-cat]').forEach((b) => b.classList.toggle('active-state', b === btn));
        renderShopping();
      });
    }

    if ($('#shopCopyWhatsappBtn')) {
      $('#shopCopyWhatsappBtn').addEventListener('click', async () => {
        const active = (App.state.kitchen.groceries || []).filter((g) => !g.done);
        if (!active.length) return showToast('القائمة فارغة حالياً — لا توجد أغراض لنسخها 🛒');
        const grouped = {};
        active.forEach((g) => {
          const cat = inferGroceryCategory(g);
          if (!grouped[cat]) grouped[cat] = [];
          const tag = g.owner === 'husband' ? ' (زوجي 👨)' : '';
          grouped[cat].push(`▫️ ${g.text}${tag}`);
        });
        const lines = ['🛒 *قائمة مشتريات AuraFlow:*', ''];
        SHOP_CATEGORIES.forEach((c) => {
          if (grouped[c.key] && grouped[c.key].length) {
            lines.push(`*${c.label}:*`);
            lines.push(...grouped[c.key]);
            lines.push('');
          }
        });
        const finalTxt = lines.join('\n').trim();
        try {
          await navigator.clipboard.writeText(finalTxt);
          showToast('📲 تم نسخ قائمة المشتريات مرتبة للواتساب بنجاح!');
        } catch {
          window.prompt('انسخي القائمة للواتساب:', finalTxt);
        }
      });
    }

    if ($('#shopAiOrganizeBtn')) {
      $('#shopAiOrganizeBtn').addEventListener('click', () => {
        const active = (App.state.kitchen.groceries || []).filter((g) => !g.done);
        if (!active.length) return showToast('أضيفي أغراضاً للقائمة أولاً لترتيبها 🤖');
        const mine = active.filter((g) => g.owner !== 'husband').map((g) => `${g.text} [${SHOP_CAT_MAP[inferGroceryCategory(g)]}]`);
        const his = active.filter((g) => g.owner === 'husband').map((g) => `${g.text} [${SHOP_CAT_MAP[inferGroceryCategory(g)]}]`);
        const prompt = `ادمج لي قائمة مشترياتي ومشتريات زوجي ورتبها حسب أقسام السوبرماركت والصيدلية بدون تكرار لتكون سهلة وسريعة أثناء التسوق:\nمشترياتي: ${mine.join('، ') || 'لا يوجد'}\nمشتريات زوجي: ${his.join('، ') || 'لا يوجد'}`;
        if (App.triggerGoogleAI) App.triggerGoogleAI(prompt, 'دمج وترتيب المشتريات');
      });
    }

    if ($('#shopClearDoneBtn')) {
      $('#shopClearDoneBtn').addEventListener('click', () => {
        const list = App.state.kitchen.groceries || [];
        const removed = list.filter((g) => g.done);
        if (!removed.length) return showToast('لا توجد أغراض مشتراة لتنظيفها 🧹');
        App.state.kitchen.groceries = list.filter((g) => !g.done);
        saveState();
        renderKitchen();
        renderShopping();
        showToast(`🧹 تم تنظيف ${removed.length} غرض مشترى`, {
          onUndo: () => {
            App.state.kitchen.groceries = [...App.state.kitchen.groceries, ...removed];
            saveState();
            renderKitchen();
            renderShopping();
          }
        });
      });
    }

    if ($('#shoppingMainList')) {
      $('#shoppingMainList').addEventListener('click', (e) => {
        const toggleEl = e.target.closest('[data-shop-toggle]');
        if (toggleEl) {
          const item = (App.state.kitchen.groceries || []).find((g) => String(g.id) === toggleEl.dataset.shopToggle);
          if (item) {
            item.done = !item.done;
            if (item.done) burstSparkles(e.clientX, e.clientY);
            saveState();
            renderKitchen();
            renderShopping();
          }
          return;
        }
        const delEl = e.target.closest('[data-shop-del]');
        if (delEl) {
          App.state.kitchen.groceries = (App.state.kitchen.groceries || []).filter((g) => String(g.id) !== delEl.dataset.shopDel);
          saveState();
          renderKitchen();
          renderShopping();
        }
      });
    }

    if ($('#shoppingAutoShortagesList')) {
      $('#shoppingAutoShortagesList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-shortage-add-name]');
        if (!btn) return;
        const name = btn.dataset.shortageAddName;
        const cat = btn.dataset.shortageAddCat || 'kitchen';
        addToGroceries(name, 'mine', cat);
        burstSparkles(e.clientX, e.clientY);
      });
    }

    if ($('#shoppingUpcomingRenewalsList')) {
      $('#shoppingUpcomingRenewalsList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-shop-renew-done]');
        if (!btn) return;
        const [type, rawId] = btn.dataset.shopRenewDone.split(':');
        if (type === 'health') {
          const r = ((App.state.health && App.state.health.renewals) || []).find((x) => String(x.id) === rawId);
          if (r) {
            r.lastRenewed = todayISO();
            saveState();
            burstSparkles(e.clientX, e.clientY);
            if (App.renderHealth) App.renderHealth();
            renderShopping();
            showToast(`✅ تم تصفير عداد تجديد "${r.name}" بنجاح!`);
          }
        } else if (type === 'wardrobe') {
          const item = ((App.state.wardrobe && App.state.wardrobe.shoppingRenewals) || []).find((x) => String(x.id) === rawId);
          if (item) {
            item.purchased = true;
            saveState();
            burstSparkles(e.clientX, e.clientY);
            if (App.renderWardrobe) App.renderWardrobe();
            if (App.renderOverview) App.renderOverview();
            renderShopping();
            showToast(`✅ تم تسجيل شراء / تجديد "${item.name}"!`);
          }
        }
      });
    }

    // Wishlist Add & 3 Smart Buttons
    if ($('#addWishlistBtn')) {
      $('#addWishlistBtn').addEventListener('click', (e) => {
        const name = ($('#wishlistNameInput') && $('#wishlistNameInput').value.trim()) || '';
        if (!name) return showToast('🎁 اكتبي اسم الغرض أولاً');
        const category = ($('#wishlistCatSelect') && $('#wishlistCatSelect').value) || 'أخرى';
        const price = Math.max(0, Number($('#wishlistPriceInput') && $('#wishlistPriceInput').value) || 0);
        const store = ($('#wishlistStoreInput') && $('#wishlistStoreInput').value.trim()) || '';
        const priority = ($('#wishlistPrioritySelect') && $('#wishlistPrioritySelect').value) || 'soon';

        const wl = ensureShoppingWishlist();
        wl.unshift({
          id: 'wl-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          name,
          category,
          price,
          store,
          priority
        });
        if ($('#wishlistNameInput')) $('#wishlistNameInput').value = '';
        if ($('#wishlistPriceInput')) $('#wishlistPriceInput').value = '';
        if ($('#wishlistStoreInput')) $('#wishlistStoreInput').value = '';
        saveState();
        renderShopping();
        burstSparkles(e.clientX, e.clientY);
        showToast(`🎁 تمت إضافة "${name}" إلى قائمة أخطط لشرائه!`);
      });
    }

    if ($('#shoppingWishlistGrid')) {
      $('#shoppingWishlistGrid').addEventListener('click', (e) => {
        const wl = ensureShoppingWishlist();
        const toGroc = e.target.closest('[data-wl-to-grocery]');
        if (toGroc) {
          const item = wl.find((x) => x.id === toGroc.dataset.wlToGrocery);
          if (item) {
            addToGroceries(item.name, 'mine', mapWishlistCatToShopCat(item.category));
            App.state.shoppingWishlist = wl.filter((x) => x.id !== item.id);
            saveState();
            renderShopping();
            burstSparkles(e.clientX, e.clientY);
          }
          return;
        }

        const toImpulse = e.target.closest('[data-wl-to-impulse]');
        if (toImpulse) {
          const item = wl.find((x) => x.id === toImpulse.dataset.wlToImpulse);
          if (item) {
            App.state.finance = App.state.finance || defaultState().finance;
            App.state.finance.impulseBox = App.state.finance.impulseBox || [];
            App.state.finance.impulseBox.unshift({
              id: Date.now(),
              name: item.name,
              price: Number(item.price) || 0,
              addedAt: Date.now()
            });
            App.state.shoppingWishlist = wl.filter((x) => x.id !== item.id);
            saveState();
            if (App.renderFinance) App.renderFinance();
            renderShopping();
            burstSparkles(e.clientX, e.clientY);
            showToast(`⏳ تم نقل "${item.name}" إلى صندوق الـ 72 ساعة في الماليتي!`);
          }
          return;
        }

        const toTamara = e.target.closest('[data-wl-to-tamara]');
        if (toTamara) {
          const item = wl.find((x) => x.id === toTamara.dataset.wlToTamara);
          if (item) {
            let totalPrice = Number(item.price) || 0;
            if (totalPrice <= 0) {
              const asked = window.prompt(`أدخلي السعر الإجمالي لـ "${item.name}" (ر.س) لتقسيمه على 4 دفعات:`, '');
              if (asked === null) return;
              totalPrice = Math.max(0, Number(asked) || 0);
              if (totalPrice <= 0) return showToast('أدخلي سعراً صحيحاً أكبر من 0 لتقسيمه في تمارا المعكوسة 💳');
            }
            App.state.finance = App.state.finance || defaultState().finance;
            App.state.finance.reverseTamara = App.state.finance.reverseTamara || [];
            App.state.finance.reverseTamara.unshift({
              id: Date.now(),
              name: item.name,
              totalPrice,
              paidMonths: [false, false, false, false]
            });
            App.state.shoppingWishlist = wl.filter((x) => x.id !== item.id);
            saveState();
            if (App.renderFinance) App.renderFinance();
            renderShopping();
            burstSparkles(e.clientX, e.clientY);
            showToast(`💳 تم تقسيم "${item.name}" (${totalPrice} ر.س ÷ 4 دفعات) في تمارا المعكوسة!`);
          }
          return;
        }

        const delBtn = e.target.closest('[data-wl-del]');
        if (delBtn) {
          App.state.shoppingWishlist = wl.filter((x) => x.id !== delBtn.dataset.wlDel);
          saveState();
          renderShopping();
        }
      });
    }
  };

  // =========================================================================
  // 3. Religious Library & Custom Books (المكتبة الدينية + رفع وإضافة كتبي الخاصة)
  // =========================================================================
  let activeRelShelf = 'mafatih'; // 'mafatih' | 'quran' | 'fiqh' | 'mybooks'
  let activeMafatihFilter = 'all'; // 'all' | 'extra' | 'daily-dua' | 'daily-ziyarah'
  let activeMafatihItemId = null;
  let activeCustomBookCat = 'all';
  let activePdfViewerBookId = null;
  const quranRepCounts = {}; // in-memory session repetition counters by surah id
  const sessionPdfUrls = {}; // { [bookId]: { url, fileName } } — kept in RAM only, never saved to localStorage

  const CUSTOM_BOOK_CATEGORIES = [
    { key: 'ديني', label: '🕌 ديني', badge: 'badge-mint' },
    { key: 'طبخ', label: '🍽️ طبخ', badge: 'badge-gold' },
    { key: 'عناية وصحة', label: '🌸 عناية وصحة', badge: 'badge-rose' },
    { key: 'عام', label: '📖 عام', badge: 'badge-sky' }
  ];

  const getCustomBookCatMeta = (catKey) =>
    CUSTOM_BOOK_CATEGORIES.find((c) => c.key === catKey) || CUSTOM_BOOK_CATEGORIES[3];

  const ensureReligiousLibraryState = () => {
    if (!App.state.spiritual || typeof App.state.spiritual !== 'object') {
      App.state.spiritual = defaultState().spiritual;
    }
    const sp = App.state.spiritual;
    if (typeof sp.religiousFontPct !== 'number' || Number.isNaN(sp.religiousFontPct)) {
      sp.religiousFontPct = 100;
    }
    sp.religiousFontPct = Math.max(80, Math.min(160, Math.round(sp.religiousFontPct)));
    if (sp.readingBookmark !== null && typeof sp.readingBookmark !== 'object') {
      sp.readingBookmark = null;
    }
    if (!Array.isArray(sp.customBooks)) {
      sp.customBooks = [];
    }
    return sp;
  };

  const buildMafatihCatalog = () => {
    const api = window.AuraSpiritual;
    if (!api) return [];
    const todayDow = new Date().getDay();
    const items = [];

    // 1. Featured Extra Texts (Kumayl, Nudba, Ashura, Faraj, Ahd)
    const extraOrder = [
      { key: 'ashura', icon: '🕌', tag: 'زيارة مأثورة' },
      { key: 'kumayl', icon: '🌙', tag: 'ليلة الجمعة' },
      { key: 'nudba', icon: '☀️', tag: 'صباح الجمعة' },
      { key: 'faraj', icon: '🤲', tag: 'دعاء الفرج' },
      { key: 'ahd', icon: '🌅', tag: 'دعاء الصباح' }
    ];
    extraOrder.forEach(({ key, icon, tag }) => {
      const entry = api.EXTRA_TEXTS && api.EXTRA_TEXTS[key];
      if (!entry) return;
      items.push({
        id: `extra-${key}`,
        group: 'extra',
        icon,
        tag,
        isToday: (key === 'kumayl' && todayDow === 4) || (key === 'nudba' && todayDow === 5),
        title: entry.title,
        source: entry.source || 'مفاتيح الجنان',
        excerpt: String(entry.fullText || '').split('\n').filter(Boolean).slice(0, 2).join(' — ').slice(0, 115) + '...',
        fullText: entry.fullText || ''
      });
    });

    // 2. Daily Duas (Sun..Sat)
    for (let dow = 0; dow <= 6; dow++) {
      const w = api.WEEKLY_CONTENT && api.WEEKLY_CONTENT[dow];
      if (!w || !w.dua) continue;
      items.push({
        id: `dua-day-${dow}`,
        group: 'daily-dua',
        icon: '🤲',
        tag: `يوم ${w.dayName}`,
        isToday: dow === todayDow,
        title: w.dua.title,
        source: `${w.dua.source || 'مفاتيح الجنان'} — يوم ${w.dayName}`,
        excerpt: w.dua.excerpt || '',
        fullText: w.dua.fullText || ''
      });
    }

    // 3. Daily Ziyarat (Sun..Sat)
    for (let dow = 0; dow <= 6; dow++) {
      const w = api.WEEKLY_CONTENT && api.WEEKLY_CONTENT[dow];
      if (!w || !w.ziyarah) continue;
      items.push({
        id: `ziyarah-day-${dow}`,
        group: 'daily-ziyarah',
        icon: '🕌',
        tag: `يوم ${w.dayName}`,
        isToday: dow === todayDow,
        title: w.ziyarah.title,
        source: `${w.ziyarah.imam || 'مفاتيح الجنان'} — يوم ${w.dayName}`,
        excerpt: w.ziyarah.excerpt || '',
        fullText: w.ziyarah.fullText || ''
      });
    }

    return items;
  };

  const normalizeExternalUrl = (raw) => {
    const clean = String(raw || '').trim();
    if (!clean) return '';
    if (/^https?:\/\//i.test(clean)) return clean;
    if (/^(www\.|drive\.google\.com|docs\.google\.com|icloud\.com|dropbox\.com)/i.test(clean)) {
      return 'https://' + clean;
    }
    return clean;
  };

  const saveReadingBookmark = (shelf, itemId, title, subtitle = '') => {
    const sp = ensureReligiousLibraryState();
    sp.readingBookmark = {
      shelf,
      itemId,
      title,
      subtitle,
      savedAt: todayISO()
    };
    saveState();
    renderReligiousLibrary();
    showToast(`🔖 تم حفظ "${title}" كإشارة مرجعية!`);
  };

  const renderRelBookmarkBanner = (sp) => {
    const banner = $('#relBookmarkBanner');
    if (!banner) return;
    const bm = sp.readingBookmark;
    const customCount = (sp.customBooks || []).length;

    if (bm && bm.title) {
      banner.innerHTML = `
        <div class="flex-between" style="flex-wrap:wrap; gap:10px; align-items:center;">
          <div class="flex-gap" style="flex-wrap:wrap; gap:8px; align-items:center;">
            <span class="badge badge-gold">🔖 إشارتي المرجعية</span>
            <strong>${escapeHtml(bm.title)}</strong>
            ${bm.subtitle ? `<span class="text-muted" style="font-size:0.8rem;">• ${escapeHtml(bm.subtitle)}</span>` : ''}
            ${bm.savedAt ? `<span class="text-muted" style="font-size:0.75rem;">(${escapeHtml(bm.savedAt)})</span>` : ''}
          </div>
          <div class="flex-gap" style="flex-wrap:wrap; gap:6px;">
            <button type="button" class="btn btn-sm btn-gold" data-rel-goto-bookmark="1">📖 متابعة القراءة</button>
            <button type="button" class="btn btn-sm btn-mint" data-rel-jump-mybooks="1">📚 رفع / إضافة كتاب (${customCount})</button>
            <button type="button" class="btn btn-icon btn-sm" data-rel-clear-bookmark="1" title="مسح الإشارة المرجعية">✕</button>
          </div>
        </div>`;
    } else {
      banner.innerHTML = `
        <div class="flex-between" style="flex-wrap:wrap; gap:10px; align-items:center;">
          <span class="text-muted" style="font-size:0.84rem;">
            🔖 لم تحفظي إشارة مرجعية بعد — اضغطي <strong>«حفظ كإشارة مرجعية»</strong> داخل أي دعاء أو سورة للعودة إليها بضغطة واحدة ✨
          </span>
          <button type="button" class="btn btn-sm btn-mint" data-rel-jump-mybooks="1">📚 رفع / إضافة كتاب PDF (${customCount})</button>
        </div>`;
    }
  };

  const renderMafatihShelf = (sp, fontScale) => {
    const catalog = buildMafatihCatalog();
    if (!catalog.length) {
      return '<div class="glass-card-inner text-muted" style="text-align:center; padding:18px;">تعذّر تحميل بيانات مفاتيح الجنان حالياً.</div>';
    }

    const filtered =
      activeMafatihFilter === 'all'
        ? catalog
        : catalog.filter((it) => it.group === activeMafatihFilter);

    // If an item is currently open in the Open-Book Reader
    if (activeMafatihItemId) {
      const idx = catalog.findIndex((it) => it.id === activeMafatihItemId);
      const item = idx >= 0 ? catalog[idx] : null;
      if (item) {
        const isBookmarked = sp.readingBookmark && sp.readingBookmark.itemId === item.id;
        const prevItem = idx > 0 ? catalog[idx - 1] : null;
        const nextItem = idx < catalog.length - 1 ? catalog[idx + 1] : null;
        return `
          <div class="rel-open-book glass-card-inner">
            <div class="rel-open-book-head">
              <div>
                <div class="flex-gap mb-4" style="flex-wrap:wrap;">
                  <span class="badge badge-mint">${item.icon} ${escapeHtml(item.tag)}</span>
                  ${item.isToday ? '<span class="badge badge-gold">✨ ورد اليوم</span>' : ''}
                  <span class="text-muted" style="font-size:0.78rem;">${escapeHtml(item.source)}</span>
                </div>
                <h3 class="rel-open-book-title">${escapeHtml(item.title)}</h3>
              </div>
              <div class="flex-gap" style="flex-wrap:wrap;">
                <button type="button" class="btn btn-sm ${isBookmarked ? 'btn-mint' : 'btn-gold'}" data-rel-bookmark-mafatih="${escapeHtml(item.id)}">
                  ${isBookmarked ? '✓ محفوظ كإشارة مرجعية' : '🔖 حفظ كإشارة مرجعية'}
                </button>
                <button type="button" class="btn btn-sm" data-rel-copy-mafatih="${escapeHtml(item.id)}">📋 نسخ</button>
                <button type="button" class="btn btn-sm" data-rel-close-reader="1">↩️ كل الأدعية والزيارات</button>
              </div>
            </div>

            <div class="rel-reading-surface" style="font-size:${(1.22 * fontScale).toFixed(2)}rem;">
              ${escapeHtml(item.fullText).replace(/\n/g, '<br/>')}
            </div>

            <div class="open-book-pager mt-12">
              <button type="button" class="btn btn-sm" ${prevItem ? `data-rel-open-mafatih="${escapeHtml(prevItem.id)}"` : 'disabled'}>
                ◀ السابق${prevItem ? `: ${escapeHtml(prevItem.title.slice(0, 24))}` : ''}
              </button>
              <span class="badge badge-gold">${idx + 1} من ${catalog.length}</span>
              <button type="button" class="btn btn-sm" ${nextItem ? `data-rel-open-mafatih="${escapeHtml(nextItem.id)}"` : 'disabled'}>
                التالي${nextItem ? `: ${escapeHtml(nextItem.title.slice(0, 24))}` : ''} ▶
              </button>
            </div>
          </div>`;
      }
      activeMafatihItemId = null;
    }

    return `
      <div class="flex-gap mb-12" style="flex-wrap:wrap;">
        <button type="button" class="btn btn-sm ${activeMafatihFilter === 'all' ? 'active-state' : ''}" data-rel-mafatih-filter="all">الكل (${catalog.length})</button>
        <button type="button" class="btn btn-sm ${activeMafatihFilter === 'extra' ? 'active-state' : ''}" data-rel-mafatih-filter="extra">🌟 أدعية وزيارات مأثورة</button>
        <button type="button" class="btn btn-sm ${activeMafatihFilter === 'daily-dua' ? 'active-state' : ''}" data-rel-mafatih-filter="daily-dua">🤲 أدعية الأيام السبعة</button>
        <button type="button" class="btn btn-sm ${activeMafatihFilter === 'daily-ziyarah' ? 'active-state' : ''}" data-rel-mafatih-filter="daily-ziyarah">🕌 زيارات الأيام السبعة</button>
      </div>

      <div class="rel-cards-grid">
        ${filtered
          .map((it) => {
            const isBookmarked = sp.readingBookmark && sp.readingBookmark.itemId === it.id;
            return `
              <div class="glass-card-inner rel-item-card ${it.isToday ? 'rel-card-today' : ''}">
                <div class="flex-between mb-6" style="gap:6px; align-items:flex-start;">
                  <div class="flex-gap" style="flex-wrap:wrap; gap:5px;">
                    <span class="badge ${it.group === 'daily-ziyarah' ? 'badge-plum' : it.group === 'extra' ? 'badge-gold' : 'badge-mint'}">${it.icon} ${escapeHtml(it.tag)}</span>
                    ${it.isToday ? '<span class="badge badge-gold">✨ ورد اليوم</span>' : ''}
                  </div>
                  <button type="button" class="btn btn-icon btn-sm ${isBookmarked ? 'btn-gold' : ''}" data-rel-bookmark-mafatih="${escapeHtml(it.id)}" title="حفظ كإشارة مرجعية">🔖</button>
                </div>
                <strong class="rel-item-title">${escapeHtml(it.title)}</strong>
                <p class="rel-item-excerpt">${escapeHtml(it.excerpt)}</p>
                <div class="flex-between mt-8" style="gap:6px;">
                  <span class="text-muted" style="font-size:0.75rem;">${escapeHtml(it.source)}</span>
                  <button type="button" class="btn btn-sm btn-primary" data-rel-open-mafatih="${escapeHtml(it.id)}">📖 قراءة كاملة</button>
                </div>
              </div>`;
          })
          .join('')}
      </div>`;
  };

  const renderQuranShelf = (sp, fontScale) => {
    const surahs = (window.AuraSpiritual && window.AuraSpiritual.QURAN_SHORT_SURAHS) || [];
    if (!surahs.length) {
      return '<div class="glass-card-inner text-muted" style="text-align:center; padding:18px;">لا توجد سور مضافة حالياً.</div>';
    }

    return `
      <div class="rel-quran-grid">
        ${surahs
          .map((s) => {
            const count = Number(quranRepCounts[s.id]) || 0;
            const target = Math.max(1, Number(s.recommendedCount) || 1);
            const reached = count >= target;
            const isBookmarked = sp.readingBookmark && sp.readingBookmark.itemId === s.id;
            return `
              <div class="glass-card-inner rel-quran-card ${reached ? 'rel-quran-done' : ''}" id="rel-quran-${escapeHtml(s.id)}">
                <div class="flex-between mb-8" style="flex-wrap:wrap; gap:8px;">
                  <div>
                    <div class="flex-gap mb-4" style="flex-wrap:wrap;">
                      <span class="badge badge-mint">🕋 القرآن الكريم</span>
                      <span class="badge ${reached ? 'badge-mint' : 'badge-gold'}">التكرار المستحب: ${target} ${target === 1 ? 'مرة' : 'مرات'}</span>
                    </div>
                    <h3 class="rel-open-book-title">${escapeHtml(s.title)}</h3>
                  </div>
                  <div class="flex-gap" style="flex-wrap:wrap; gap:6px;">
                    <button type="button" class="btn btn-sm ${reached ? 'btn-mint' : 'btn-gold'}" data-quran-inc="${escapeHtml(s.id)}" data-quran-target="${target}">
                      ${reached ? `✅ تم (${count}/${target})` : `📿 ${count} / ${target} (+1)`}
                    </button>
                    ${count > 0 ? `<button type="button" class="btn btn-icon btn-sm" data-quran-reset="${escapeHtml(s.id)}" title="تصفير العداد">↺</button>` : ''}
                    <button type="button" class="btn btn-icon btn-sm ${isBookmarked ? 'btn-gold' : ''}" data-rel-bookmark-quran="${escapeHtml(s.id)}" title="حفظ كإشارة مرجعية">🔖</button>
                  </div>
                </div>

                <div class="rel-quran-text" style="font-size:${(1.32 * fontScale).toFixed(2)}rem;">
                  ${escapeHtml(s.text).replace(/\n/g, '<br/>')}
                </div>

                <div class="rel-quran-virtue mt-10">
                  <strong>✨ فضل القراءة:</strong> ${escapeHtml(s.virtue)}
                </div>
              </div>`;
          })
          .join('')}
      </div>`;
  };

  const renderFiqhShelf = (sp, fontScale) => {
    const guides = (window.AuraSpiritual && window.AuraSpiritual.JAFARI_FIQH_GUIDE) || [];
    if (!guides.length) {
      return '<div class="glass-card-inner text-muted" style="text-align:center; padding:18px;">لا توجد بطاقات فقهية متوفرة حالياً.</div>';
    }

    return `
      <div class="rel-fiqh-grid">
        ${guides
          .map((g) => {
            const isBookmarked = sp.readingBookmark && sp.readingBookmark.itemId === g.id;
            return `
              <div class="glass-card-inner rel-fiqh-card" id="rel-fiqh-${escapeHtml(g.id)}">
                <div class="flex-between mb-10" style="gap:8px;">
                  <div class="flex-gap" style="align-items:center;">
                    <span class="rel-fiqh-icon">${g.icon || '⚖️'}</span>
                    <h3 class="rel-open-book-title">${escapeHtml(g.title)}</h3>
                  </div>
                  <button type="button" class="btn btn-icon btn-sm ${isBookmarked ? 'btn-gold' : ''}" data-rel-bookmark-fiqh="${escapeHtml(g.id)}" title="حفظ كإشارة مرجعية">🔖</button>
                </div>
                <ul class="rel-fiqh-points" style="font-size:${(0.95 * fontScale).toFixed(2)}rem;">
                  ${(g.points || []).map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
                </ul>
              </div>`;
          })
          .join('')}
      </div>`;
  };

  const renderMyBooksShelf = (sp) => {
    const bm = sp.readingBookmark;
    const books = Array.isArray(sp.customBooks) ? sp.customBooks : [];
    const filteredBooks =
      activeCustomBookCat === 'all'
        ? books
        : books.filter((b) => b.category === activeCustomBookCat);

    // Embedded PDF Viewer if active
    let pdfViewerHtml = '';
    if (activePdfViewerBookId) {
      const activeBook = books.find((b) => String(b.id) === String(activePdfViewerBookId));
      const sessionPdf = activeBook ? sessionPdfUrls[activeBook.id] : null;
      if (activeBook && sessionPdf && sessionPdf.url) {
        pdfViewerHtml = `
          <div class="glass-card-inner rel-pdf-viewer-wrap mb-14" id="relPdfViewerContainer">
            <div class="flex-between mb-10" style="flex-wrap:wrap; gap:8px;">
              <div>
                <span class="badge badge-mint">📄 عارض PDF مدمج</span>
                <strong style="margin-inline-start:6px;">${escapeHtml(activeBook.title)}</strong>
                <span class="text-muted" style="font-size:0.78rem; margin-inline-start:6px;">(${escapeHtml(sessionPdf.fileName)})</span>
              </div>
              <div class="flex-gap" style="flex-wrap:wrap; gap:6px;">
                <span class="badge badge-gold">صفحة ${activeBook.lastPage || 1}</span>
                <button type="button" class="btn btn-sm" data-cbook-page-delta="-1" data-cbook-id="${escapeHtml(activeBook.id)}">-1</button>
                <button type="button" class="btn btn-sm btn-gold" data-cbook-page-delta="1" data-cbook-id="${escapeHtml(activeBook.id)}">+1</button>
                <a href="${escapeHtml(sessionPdf.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-sky">↗️ فتح بملء الشاشة</a>
                <button type="button" class="btn btn-sm" data-rel-close-pdf="1">✕ إغلاق العارض</button>
              </div>
            </div>
            <iframe class="rel-pdf-iframe" src="${escapeHtml(sessionPdf.url)}" title="${escapeHtml(activeBook.title)}"></iframe>
          </div>`;
      } else {
        activePdfViewerBookId = null;
      }
    }

    const bookmarkCardHtml = `
      <div class="glass-card-inner rel-mybookmark-card mb-14">
        <div class="flex-between" style="flex-wrap:wrap; gap:10px;">
          <div>
            <span class="badge badge-gold mb-4">🔖 الإشارة المرجعية المحفوظة</span>
            ${
              bm && bm.title
                ? `<div style="font-weight:700; font-size:0.98rem;">${escapeHtml(bm.title)}</div>
                   <div class="text-muted" style="font-size:0.8rem;">${escapeHtml(bm.subtitle || '')}${bm.savedAt ? ` • حُفظت بتاريخ ${escapeHtml(bm.savedAt)}` : ''}</div>`
                : `<div class="text-muted" style="font-size:0.85rem;">لا توجد إشارة مرجعية محفوظة حالياً — احفظي موضعكِ في أي دعاء أو سورة أو حكم فقهي للعودة إليه فوراً ✨</div>`
            }
          </div>
          ${
            bm && bm.title
              ? `<div class="flex-gap">
                  <button type="button" class="btn btn-sm btn-gold" data-rel-goto-bookmark="1">📖 انتقال للموضع</button>
                  <button type="button" class="btn btn-sm" data-rel-clear-bookmark="1">مسح</button>
                </div>`
              : ''
          }
        </div>
      </div>`;

    const managerFormHtml = `
      <div class="glass-card-inner mb-14" id="customBooksManager">
        <div class="flex-between mb-10" style="flex-wrap:wrap; gap:8px;">
          <div>
            <strong style="font-size:1rem;">📚 رفع وإضافة كتاب جديد إلى مكتبتي الخاصة</strong>
            <div class="text-muted" style="font-size:0.8rem;">ارفعي ملف PDF محلياً للقراءة الفورية أو احفظي رابطاً سحابياً دائماً (Google Drive / iCloud)</div>
          </div>
          <span class="badge badge-plum">${books.length} كتاب محفوظ</span>
        </div>

        <div class="form-row mb-8">
          <input type="text" id="customBookTitleInput" placeholder="عنوان الكتاب (مثلاً: مفاتيح الجنان، كتاب طبخ صحي، تطوير ذات...)" />
          <select id="customBookCatSelect" style="flex:0 0 175px;">
            ${CUSTOM_BOOK_CATEGORIES.map((c) => `<option value="${escapeHtml(c.key)}">${c.label}</option>`).join('')}
          </select>
          <input type="number" id="customBookPageInput" min="1" value="1" placeholder="الصفحة الحالية" style="flex:0 0 120px;" title="آخر صفحة وصلتُ إليها" />
        </div>

        <div class="form-row mb-8">
          <div style="flex:1 1 250px;">
            <label class="text-muted" style="font-size:0.78rem; display:block; margin-bottom:4px;">📄 الطريقة 1: رفع ملف PDF من الجهاز (قراءة فورية مدمجة)</label>
            <input type="file" id="customBookPdfInput" accept=".pdf,application/pdf" />
          </div>
          <div style="flex:1 1 250px;">
            <label class="text-muted" style="font-size:0.78rem; display:block; margin-bottom:4px;">☁️ الطريقة 2: رابط سحابي دائم (Google Drive / iCloud / رابط مباشر)</label>
            <input type="url" id="customBookUrlInput" placeholder="https://drive.google.com/..." />
          </div>
        </div>

        <div class="mb-8">
          <textarea id="customBookNotesInput" rows="2" placeholder="ملاحظاتي وفوائد مختارة من الكتاب (اختياري)..."></textarea>
        </div>

        <div class="rel-pdf-notice mb-10">
          💡 <strong>تنبيه لطيف:</strong> ملفات الـ PDF المرفوعة من الجهاز تُقرأ فوراً داخل الصفحة في <strong>الجلسة الحالية</strong> عبر المتصفح دون إثقال <code>localStorage</code> أو السحابة، بينما <strong>الرابط السحابي</strong> يُحفظ ويُزامن تلقائياً بين الآيفون والآيباد ✨
        </div>

        <div class="flex-between">
          <span class="text-muted" style="font-size:0.78rem;">يمكنكِ استخدام الطريقتين معاً أو إحداهما فقط</span>
          <button type="button" class="btn btn-primary btn-sm" id="addCustomBookBtn">➕ إضافة الكتاب إلى مكتبتي</button>
        </div>
      </div>`;

    const catFilterHtml = `
      <div class="flex-gap mb-12" style="flex-wrap:wrap;">
        <button type="button" class="btn btn-sm ${activeCustomBookCat === 'all' ? 'active-state' : ''}" data-cbook-cat-filter="all">الكل (${books.length})</button>
        ${CUSTOM_BOOK_CATEGORIES.map((c) => {
          const cnt = books.filter((b) => b.category === c.key).length;
          return `<button type="button" class="btn btn-sm ${activeCustomBookCat === c.key ? 'active-state' : ''}" data-cbook-cat-filter="${escapeHtml(c.key)}">${c.label} (${cnt})</button>`;
        }).join('')}
      </div>`;

    const booksGridHtml = filteredBooks.length
      ? `<div class="rel-custom-books-grid" id="customBooksList">
          ${filteredBooks
            .map((b) => {
              const catMeta = getCustomBookCatMeta(b.category);
              const hasSessionPdf = Boolean(sessionPdfUrls[b.id] && sessionPdfUrls[b.id].url);
              const hasCloudUrl = Boolean(b.cloudUrl);
              const safeCloudUrl = hasCloudUrl ? normalizeExternalUrl(b.cloudUrl) : '';
              return `
                <div class="glass-card-inner custom-book-card">
                  <div class="flex-between mb-8" style="align-items:flex-start; gap:8px;">
                    <div>
                      <div class="flex-gap mb-4" style="flex-wrap:wrap; gap:5px;">
                        <span class="badge ${catMeta.badge}">${catMeta.label}</span>
                        ${hasSessionPdf ? '<span class="badge badge-mint">📄 PDF جاهز للقراءة</span>' : ''}
                        ${hasCloudUrl ? '<span class="badge badge-sky">☁️ رابط سحابي</span>' : ''}
                        ${!hasSessionPdf && b.localFileName ? `<span class="badge badge-gold" title="أعيدي اختيار الملف من جهازكِ لفتحه في هذه الجلسة">📄 ${escapeHtml(b.localFileName)}</span>` : ''}
                      </div>
                      <strong class="rel-item-title">${escapeHtml(b.title)}</strong>
                    </div>
                    <button type="button" class="btn btn-icon btn-sm" data-cbook-del="${escapeHtml(b.id)}" title="حذف الكتاب">✕</button>
                  </div>

                  <!-- Page Tracker -->
                  <div class="cbook-page-bar mb-8">
                    <span class="text-muted" style="font-size:0.8rem;">📑 آخر صفحة وصلتُ إليها:</span>
                    <div class="flex-gap" style="gap:5px; align-items:center;">
                      <button type="button" class="btn btn-sm" data-cbook-page-delta="-1" data-cbook-id="${escapeHtml(b.id)}" title="إنقاص صفحة">-1</button>
                      <input type="number" class="cbook-page-input" min="1" value="${b.lastPage || 1}" data-cbook-page-input="${escapeHtml(b.id)}" aria-label="رقم الصفحة" />
                      <button type="button" class="btn btn-sm btn-gold" data-cbook-page-delta="1" data-cbook-id="${escapeHtml(b.id)}" title="تقدم صفحة">+1</button>
                    </div>
                  </div>

                  <!-- Personal Notes & Takeaways -->
                  <div class="mb-8">
                    <div class="flex-between mb-4">
                      <label class="text-muted" style="font-size:0.78rem;">📝 ملاحظاتي وفوائد مختارة من الكتاب</label>
                      <button type="button" class="btn btn-sm btn-gold" data-cbook-save-notes="${escapeHtml(b.id)}">💾 حفظ</button>
                    </div>
                    <textarea rows="3" class="cbook-notes-textarea" data-cbook-notes-input="${escapeHtml(b.id)}" placeholder="دوّني اقتباساً ملهماً أو فائدة من هذا الكتاب...">${escapeHtml(b.notes || '')}</textarea>
                  </div>

                  <!-- Reading & File Actions -->
                  <div class="flex-gap" style="flex-wrap:wrap; gap:6px; padding-top:8px; border-top:1px solid var(--glass-border);">
                    <button type="button" class="btn btn-sm btn-primary" data-cbook-open="${escapeHtml(b.id)}">📖 فتح الكتاب للقراءة</button>
                    ${
                      hasSessionPdf && hasCloudUrl
                        ? `<a href="${escapeHtml(safeCloudUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-sky">☁️ فتح الرابط السحابي ↗</a>`
                        : ''
                    }
                    <label class="btn btn-sm" style="cursor:pointer; margin:0;" title="اختاري ملف PDF من جهازكِ لقراءته فوراً في الجلسة">
                      📎 ${hasSessionPdf ? 'تبديل PDF' : 'رفع PDF للقراءة'}
                      <input type="file" accept=".pdf,application/pdf" data-cbook-attach-pdf="${escapeHtml(b.id)}" style="display:none;" />
                    </label>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`
      : '<div class="glass-card-inner text-muted" style="text-align:center; padding:20px;">📚 لا توجد كتب في هذا التصنيف بعد — أضيفي أول كتاب من النموذج أعلاه (PDF محلي أو رابط سحابي) ✨</div>';

    return `${bookmarkCardHtml}${pdfViewerHtml}${managerFormHtml}${catFilterHtml}${booksGridHtml}`;
  };

  const renderReligiousLibrary = () => {
    const body = $('#religiousLibraryBody');
    if (!body) return;

    const sp = ensureReligiousLibraryState();
    const fontScale = sp.religiousFontPct / 100;

    if ($('#relFontSizeLabel')) {
      $('#relFontSizeLabel').textContent = `${sp.religiousFontPct}%`;
    }
    $$('#religiousShelfTabs [data-rel-shelf]').forEach((btn) => {
      btn.classList.toggle('active-state', btn.dataset.relShelf === activeRelShelf);
    });

    renderRelBookmarkBanner(sp);

    if (activeRelShelf === 'mafatih') {
      body.innerHTML = renderMafatihShelf(sp, fontScale);
    } else if (activeRelShelf === 'quran') {
      body.innerHTML = renderQuranShelf(sp, fontScale);
    } else if (activeRelShelf === 'fiqh') {
      body.innerHTML = renderFiqhShelf(sp, fontScale);
    } else {
      body.innerHTML = renderMyBooksShelf(sp);
    }
  };

  const jumpToSavedBookmark = () => {
    const sp = ensureReligiousLibraryState();
    const bm = sp.readingBookmark;
    if (!bm || !bm.shelf) return showToast('لا توجد إشارة مرجعية محفوظة حالياً 🔖');
    activeRelShelf = bm.shelf;
    if (bm.shelf === 'mafatih') {
      activeMafatihItemId = bm.itemId || null;
    }
    renderReligiousLibrary();
    setTimeout(() => {
      if (bm.shelf === 'quran' && bm.itemId) {
        const el = document.getElementById(`rel-quran-${bm.itemId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (bm.shelf === 'fiqh' && bm.itemId) {
        const el = document.getElementById(`rel-fiqh-${bm.itemId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const bindReligiousLibraryEvents = () => {
    // Shelf switcher tabs
    if ($('#religiousShelfTabs')) {
      $('#religiousShelfTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rel-shelf]');
        if (!btn) return;
        activeRelShelf = btn.dataset.relShelf || 'mafatih';
        renderReligiousLibrary();
      });
    }

    // Font size A+ / A-
    if ($('#relFontPlusBtn')) {
      $('#relFontPlusBtn').addEventListener('click', () => {
        const sp = ensureReligiousLibraryState();
        sp.religiousFontPct = Math.min(160, sp.religiousFontPct + 10);
        saveState();
        renderReligiousLibrary();
      });
    }
    if ($('#relFontMinusBtn')) {
      $('#relFontMinusBtn').addEventListener('click', () => {
        const sp = ensureReligiousLibraryState();
        sp.religiousFontPct = Math.max(80, sp.religiousFontPct - 10);
        saveState();
        renderReligiousLibrary();
      });
    }

    // Bookmark Banner actions
    if ($('#relBookmarkBanner')) {
      $('#relBookmarkBanner').addEventListener('click', (e) => {
        if (e.target.closest('[data-rel-goto-bookmark]')) {
          jumpToSavedBookmark();
          return;
        }
        if (e.target.closest('[data-rel-clear-bookmark]')) {
          const sp = ensureReligiousLibraryState();
          sp.readingBookmark = null;
          saveState();
          renderReligiousLibrary();
          showToast('تم مسح الإشارة المرجعية');
          return;
        }
        if (e.target.closest('[data-rel-jump-mybooks]')) {
          activeRelShelf = 'mybooks';
          renderReligiousLibrary();
          setTimeout(() => {
            const mgr = $('#customBooksManager');
            if (mgr) mgr.scrollIntoView({ behavior: 'smooth', block: 'start' });
            const titleInp = $('#customBookTitleInput');
            if (titleInp) titleInp.focus();
          }, 60);
        }
      });
    }

    // Delegated clicks & inputs inside #religiousLibraryBody
    if ($('#religiousLibraryBody')) {
      $('#religiousLibraryBody').addEventListener('click', async (e) => {
        const sp = ensureReligiousLibraryState();

        // Mafatih filter pills
        const mfFilter = e.target.closest('[data-rel-mafatih-filter]');
        if (mfFilter) {
          activeMafatihFilter = mfFilter.dataset.relMafatihFilter || 'all';
          renderReligiousLibrary();
          return;
        }

        // Open Mafatih item in open-book reader
        const openMf = e.target.closest('[data-rel-open-mafatih]');
        if (openMf) {
          activeMafatihItemId = openMf.dataset.relOpenMafatih;
          renderReligiousLibrary();
          const ws = $('#religiousLibraryWorkspace');
          if (ws) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }

        // Close Mafatih reader back to cards
        if (e.target.closest('[data-rel-close-reader]')) {
          activeMafatihItemId = null;
          renderReligiousLibrary();
          return;
        }

        // Copy Mafatih full text
        const copyMf = e.target.closest('[data-rel-copy-mafatih]');
        if (copyMf) {
          const item = buildMafatihCatalog().find((x) => x.id === copyMf.dataset.relCopyMafatih);
          if (item) {
            const text = `${item.title}\n\n${item.fullText}`;
            try {
              await navigator.clipboard.writeText(text);
              showToast(`📋 تم نسخ "${item.title}" بنجاح!`);
            } catch {
              window.prompt('انسخي النص:', text);
            }
          }
          return;
        }

        // Bookmark Mafatih item
        const bmMf = e.target.closest('[data-rel-bookmark-mafatih]');
        if (bmMf) {
          const item = buildMafatihCatalog().find((x) => x.id === bmMf.dataset.relBookmarkMafatih);
          if (item) {
            saveReadingBookmark('mafatih', item.id, item.title, item.source);
            burstSparkles(e.clientX, e.clientY);
          }
          return;
        }

        // Quran repetition +1
        const qInc = e.target.closest('[data-quran-inc]');
        if (qInc) {
          const sid = qInc.dataset.quranInc;
          const target = Math.max(1, parseInt(qInc.dataset.quranTarget, 10) || 1);
          quranRepCounts[sid] = (Number(quranRepCounts[sid]) || 0) + 1;
          if (quranRepCounts[sid] === target) {
            burstSparkles(e.clientX, e.clientY);
            showToast('🕋✨ تقبّل الله تلاوتكِ — أتممتِ التكرار المستحب!');
          }
          renderReligiousLibrary();
          return;
        }

        // Quran repetition reset
        const qReset = e.target.closest('[data-quran-reset]');
        if (qReset) {
          quranRepCounts[qReset.dataset.quranReset] = 0;
          renderReligiousLibrary();
          return;
        }

        // Bookmark Quran Surah
        const bmQuran = e.target.closest('[data-rel-bookmark-quran]');
        if (bmQuran) {
          const surah = ((window.AuraSpiritual && window.AuraSpiritual.QURAN_SHORT_SURAHS) || []).find(
            (s) => s.id === bmQuran.dataset.relBookmarkQuran
          );
          if (surah) {
            saveReadingBookmark('quran', surah.id, surah.title, 'القرآن الكريم — السور القصيرة');
            burstSparkles(e.clientX, e.clientY);
          }
          return;
        }

        // Bookmark Fiqh card
        const bmFiqh = e.target.closest('[data-rel-bookmark-fiqh]');
        if (bmFiqh) {
          const guide = ((window.AuraSpiritual && window.AuraSpiritual.JAFARI_FIQH_GUIDE) || []).find(
            (g) => g.id === bmFiqh.dataset.relBookmarkFiqh
          );
          if (guide) {
            saveReadingBookmark('fiqh', guide.id, guide.title, 'رسالتي الفقهية المختصرة');
            burstSparkles(e.clientX, e.clientY);
          }
          return;
        }

        // Bookmark actions inside My Books shelf
        if (e.target.closest('[data-rel-goto-bookmark]')) {
          jumpToSavedBookmark();
          return;
        }
        if (e.target.closest('[data-rel-clear-bookmark]')) {
          sp.readingBookmark = null;
          saveState();
          renderReligiousLibrary();
          showToast('تم مسح الإشارة المرجعية');
          return;
        }

        // Close embedded PDF viewer
        if (e.target.closest('[data-rel-close-pdf]')) {
          activePdfViewerBookId = null;
          renderReligiousLibrary();
          return;
        }

        // Custom Books category filter
        const cbFilter = e.target.closest('[data-cbook-cat-filter]');
        if (cbFilter) {
          activeCustomBookCat = cbFilter.dataset.cbookCatFilter || 'all';
          renderReligiousLibrary();
          return;
        }

        // Add Custom Book button
        if (e.target.closest('#addCustomBookBtn')) {
          const titleInp = $('#customBookTitleInput');
          const title = titleInp ? titleInp.value.trim() : '';
          if (!title) return showToast('📚 اكتبي عنوان الكتاب أولاً');

          const category = ($('#customBookCatSelect') && $('#customBookCatSelect').value) || 'عام';
          const cloudUrl = normalizeExternalUrl($('#customBookUrlInput') ? $('#customBookUrlInput').value : '');
          const lastPage = Math.max(1, parseInt($('#customBookPageInput') && $('#customBookPageInput').value, 10) || 1);
          const notes = ($('#customBookNotesInput') && $('#customBookNotesInput').value.trim()) || '';
          const fileInp = $('#customBookPdfInput');
          const file = fileInp && fileInp.files && fileInp.files[0] ? fileInp.files[0] : null;

          const newId = 'cbook-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5);
          if (file) {
            const blobUrl = URL.createObjectURL(file);
            sessionPdfUrls[newId] = { url: blobUrl, fileName: file.name };
          }

          sp.customBooks.unshift({
            id: newId,
            title,
            category,
            cloudUrl,
            localFileName: file ? file.name : '',
            lastPage,
            notes,
            addedAt: todayISO()
          });
          if (file) {
            activePdfViewerBookId = newId;
          }
          saveState();
          renderReligiousLibrary();
          burstSparkles(e.clientX, e.clientY);
          showToast(
            file
              ? `📄 تمت إضافة "${title}" وفتح ملف PDF محلياً للقراءة الفورية!`
              : `📚 تمت إضافة "${title}" إلى مكتبتكِ الخاصة!`
          );
          return;
        }

        // Page +1 / -1 buttons
        const pageDeltaBtn = e.target.closest('[data-cbook-page-delta]');
        if (pageDeltaBtn) {
          const bid = pageDeltaBtn.dataset.cbookId;
          const delta = parseInt(pageDeltaBtn.dataset.cbookPageDelta, 10) || 0;
          const book = sp.customBooks.find((b) => String(b.id) === String(bid));
          if (book) {
            book.lastPage = Math.max(1, (parseInt(book.lastPage, 10) || 1) + delta);
            saveState();
            renderReligiousLibrary();
          }
          return;
        }

        // Save notes button
        const saveNotesBtn = e.target.closest('[data-cbook-save-notes]');
        if (saveNotesBtn) {
          const bid = saveNotesBtn.dataset.cbookSaveNotes;
          const book = sp.customBooks.find((b) => String(b.id) === String(bid));
          const ta = document.querySelector(`[data-cbook-notes-input="${CSS.escape(bid)}"]`);
          if (book && ta) {
            book.notes = ta.value;
            saveState();
            showToast(`💾 تم حفظ ملاحظات "${book.title}" ✨`);
          }
          return;
        }

        // Open book for reading (local PDF iframe OR cloud link)
        const openBookBtn = e.target.closest('[data-cbook-open]');
        if (openBookBtn) {
          const bid = openBookBtn.dataset.cbookOpen;
          const book = sp.customBooks.find((b) => String(b.id) === String(bid));
          if (!book) return;
          const sessionPdf = sessionPdfUrls[book.id];
          if (sessionPdf && sessionPdf.url) {
            activePdfViewerBookId = book.id;
            renderReligiousLibrary();
            setTimeout(() => {
              const viewer = $('#relPdfViewerContainer');
              if (viewer) viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
            return;
          }
          if (book.cloudUrl) {
            window.open(normalizeExternalUrl(book.cloudUrl), '_blank', 'noopener,noreferrer');
            return;
          }
          showToast('📎 اختاري ملف PDF من جهازكِ عبر زر «رفع PDF للقراءة» أو أضيفي رابطاً سحابياً لهذا الكتاب.');
          return;
        }

        // Delete custom book (with undo)
        const delBookBtn = e.target.closest('[data-cbook-del]');
        if (delBookBtn) {
          const bid = delBookBtn.dataset.cbookDel;
          const idx = sp.customBooks.findIndex((b) => String(b.id) === String(bid));
          if (idx >= 0) {
            const [removed] = sp.customBooks.splice(idx, 1);
            if (activePdfViewerBookId === bid) activePdfViewerBookId = null;
            saveState();
            renderReligiousLibrary();
            showToast(`🗑️ تم حذف "${removed.title}"`, {
              onUndo: () => {
                sp.customBooks.splice(idx, 0, removed);
                saveState();
                renderReligiousLibrary();
              }
            });
          }
        }
      });

      // Handle direct page number edits, notes blur auto-save, and per-book local PDF attachment
      $('#religiousLibraryBody').addEventListener('change', (e) => {
        const sp = ensureReligiousLibraryState();

        // Direct page number change
        const pageInp = e.target.closest('[data-cbook-page-input]');
        if (pageInp) {
          const bid = pageInp.dataset.cbookPageInput;
          const book = sp.customBooks.find((b) => String(b.id) === String(bid));
          if (book) {
            book.lastPage = Math.max(1, parseInt(pageInp.value, 10) || 1);
            pageInp.value = book.lastPage;
            saveState();
          }
          return;
        }

        // Per-book local PDF attach / re-attach
        const pdfInp = e.target.closest('[data-cbook-attach-pdf]');
        if (pdfInp && pdfInp.files && pdfInp.files[0]) {
          const bid = pdfInp.dataset.cbookAttachPdf;
          const book = sp.customBooks.find((b) => String(b.id) === String(bid));
          if (!book) return;
          const file = pdfInp.files[0];
          if (sessionPdfUrls[book.id] && sessionPdfUrls[book.id].url) {
            try { URL.revokeObjectURL(sessionPdfUrls[book.id].url); } catch {}
          }
          sessionPdfUrls[book.id] = { url: URL.createObjectURL(file), fileName: file.name };
          book.localFileName = file.name;
          activePdfViewerBookId = book.id;
          saveState();
          renderReligiousLibrary();
          showToast(`📄 تم فتح "${file.name}" للقراءة المدمجة في الجلسة الحالية!`);
          setTimeout(() => {
            const viewer = $('#relPdfViewerContainer');
            if (viewer) viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        }
      });

      $('#religiousLibraryBody').addEventListener('focusout', (e) => {
        const ta = e.target.closest('[data-cbook-notes-input]');
        if (!ta) return;
        const sp = ensureReligiousLibraryState();
        const bid = ta.dataset.cbookNotesInput;
        const book = sp.customBooks.find((b) => String(b.id) === String(bid));
        if (book && book.notes !== ta.value) {
          book.notes = ta.value;
          saveState();
        }
      });
    }
  };

  // =========================================================================
  // v52: Specialist Meal Prep Planner (Mine & Husband) + AI Image Plan Import
  // =========================================================================
  const MP_KIND_META = {
    protein: { icon: '🍗', label: 'بروتين', badge: 'badge-peach' },
    soup: { icon: '🍲', label: 'شوربة', badge: 'badge-gold' },
    carb: { icon: '🍚', label: 'كارب/نشويات', badge: 'badge-mint' },
    salad: { icon: '🥗', label: 'سلطة/خضار', badge: 'badge-sky' }
  };

  const MP_LEVEL_LABELS = {
    full_cook: '🍱 طبخ كامل (تسخين فقط Ready-to-Heat)',
    half: '🍳 نصف طبخة (سلق/تعصيج/شوي أولي)',
    season_only: '🔪 تنظيف وتتبيل وتقسيم بالجرام فقط'
  };

  const MP_CADENCE_LABELS = {
    full: '📦 دفعة واحدة (السبت للأسبوع كامل — 5 أيام)',
    split: '🔁 دفعتين (السبت 3 أيام + وسط الأسبوع يومين)'
  };

  const ensureMealPrepPlannerState = () => {
    const k = App.state.kitchen;
    if (!k.mealPrepPlanner || typeof k.mealPrepPlanner !== 'object') {
      k.mealPrepPlanner = {
        activePerson: 'husband',
        cadence: k.mealPrepMode === 'split' ? 'split' : 'full',
        prepLevel: 'half',
        mySpecs: { proteinGrams: 120, carbGrams: 100, veggiesNote: 'سلطة خضراء مقطعة + خضار مشوية', soupExtras: 'شوربة عدس / خضار', notes: '' },
        husbandSpecs: { proteinGrams: 180, carbGrams: 150, veggiesNote: 'سلطة خضراء مقطعة بعلبة منفصلة', soupExtras: 'شوربة دجاج وخضار / عدس', notes: '' },
        husbandFoodFingerprint: { loved: ['صدور دجاج مشوية', 'رز بسمتي', 'سلمون مشوي'], disliked: [], conditional: [] },
        weeklyPrepPlan: { mine: [], husband: [] },
        prepStepsChecklist: []
      };
    }
    const mp = k.mealPrepPlanner;
    mp.activePerson = mp.activePerson === 'mine' ? 'mine' : 'husband';
    mp.cadence = mp.cadence === 'split' ? 'split' : 'full';
    if (!['full_cook', 'half', 'season_only'].includes(mp.prepLevel)) mp.prepLevel = 'half';
    if (!mp.mySpecs || typeof mp.mySpecs !== 'object') mp.mySpecs = { proteinGrams: 120, carbGrams: 100, veggiesNote: '', soupExtras: '', notes: '' };
    if (!mp.husbandSpecs || typeof mp.husbandSpecs !== 'object') mp.husbandSpecs = { proteinGrams: 180, carbGrams: 150, veggiesNote: '', soupExtras: '', notes: '' };
    if (!mp.husbandFoodFingerprint || typeof mp.husbandFoodFingerprint !== 'object') {
      mp.husbandFoodFingerprint = { loved: [], disliked: [], conditional: [] };
    }
    ['loved', 'disliked', 'conditional'].forEach((listKey) => {
      if (!Array.isArray(mp.husbandFoodFingerprint[listKey])) mp.husbandFoodFingerprint[listKey] = [];
    });
    if (!mp.weeklyPrepPlan || typeof mp.weeklyPrepPlan !== 'object') mp.weeklyPrepPlan = { mine: [], husband: [] };
    if (!Array.isArray(mp.weeklyPrepPlan.mine)) mp.weeklyPrepPlan.mine = [];
    if (!Array.isArray(mp.weeklyPrepPlan.husband)) mp.weeklyPrepPlan.husband = [];
    if (!Array.isArray(mp.prepStepsChecklist)) mp.prepStepsChecklist = [];
    return mp;
  };

  const renderMealPrepPlanner = () => {
    if (!$('#mealPrepPlannerCard')) return;
    const mp = ensureMealPrepPlannerState();
    const person = mp.activePerson;
    const isHusband = person === 'husband';
    const specs = isHusband ? mp.husbandSpecs : mp.mySpecs;
    const items = mp.weeklyPrepPlan[person] || [];

    // Toggle active buttons
    $$('[data-mp-person]').forEach((b) => b.classList.toggle('active', b.dataset.mpPerson === person));
    $$('[data-mp-cadence]').forEach((b) => b.classList.toggle('active', b.dataset.mpCadence === mp.cadence));
    $$('[data-mp-level]').forEach((b) => b.classList.toggle('active', b.dataset.mpLevel === mp.prepLevel));

    if ($('#aiPlanTargetPersonSelect') && document.activeElement !== $('#aiPlanTargetPersonSelect')) {
      $('#aiPlanTargetPersonSelect').value = person;
    }

    // Specs Heading & Inputs (skip overwriting while user is typing in that field)
    if ($('#mpSpecsHeading')) {
      $('#mpSpecsHeading').textContent = isHusband
        ? '⚖️ مواصفات خطة الأخصائي لزوجي (بالجرامات للوجبة الواحدة)'
        : '⚖️ مواصفات خطتي من الأخصائية (بالجرامات للوجبة الواحدة)';
    }
    if ($('#mpDistributorHeading')) {
      $('#mpDistributorHeading').textContent = isHusband
        ? '🔄 موزّع تنويع الوجبات والبروتين والشوربات للأسبوع (خطة زوجي)'
        : '🔄 موزّع تنويع الوجبات والبروتين والشوربات للأسبوع (خطتي)';
    }

    const syncVal = (sel, val) => {
      const el = $(sel);
      if (el && document.activeElement !== el) el.value = val ?? '';
    };
    syncVal('#mpSpecProtein', specs.proteinGrams ?? '');
    syncVal('#mpSpecCarb', specs.carbGrams ?? '');
    syncVal('#mpSpecVeggies', specs.veggiesNote ?? '');
    syncVal('#mpSpecSoup', specs.soupExtras ?? '');
    syncVal('#mpSpecNotes', specs.notes ?? '');

    // Husband Food Fingerprint
    const fpContainer = $('#husbandFingerprintLists');
    if (fpContainer) {
      const fp = mp.husbandFoodFingerprint;
      const fpGroups = [
        { key: 'loved', label: '😍 يحب ويفضّل', badge: 'badge-mint' },
        { key: 'disliked', label: '🚫 يكره / ممنوع', badge: 'badge-rose' },
        { key: 'conditional', label: '🟡 يتقبل بطريقة معينة', badge: 'badge-gold' }
      ];
      fpContainer.innerHTML = fpGroups
        .map((g) => {
          const list = fp[g.key] || [];
          return `
            <div class="mp-fp-group">
              <div class="mp-fp-group-title">${g.label} (${list.length})</div>
              <div class="mp-fp-pills">
                ${
                  list.length
                    ? list
                        .map(
                          (item, idx) => `
                          <span class="badge ${g.badge} mp-fp-pill">
                            ${escapeHtml(item)}
                            <button type="button" data-del-hfp="${g.key}:${idx}" title="حذف">✕</button>
                          </span>`
                        )
                        .join('')
                    : '<span class="text-muted" style="font-size:0.75rem;">لا يوجد بعد</span>'
                }
              </div>
            </div>`;
        })
        .join('');
    }

    // Weekly Prep Items List
    const listEl = $('#mpWeeklyItemsList');
    if (listEl) {
      if (!items.length) {
        listEl.innerHTML = '<p class="text-muted">لم تضيفي أصنافاً للتوزيع بعد — استخدمي الإضافة السريعة أعلاه أو استوردي الخطة من الذكاء الاصطناعي ✨</p>';
      } else {
        listEl.innerHTML = items
          .map((it) => {
            const meta = MP_KIND_META[it.kind] || MP_KIND_META.protein;
            const count = Math.max(1, Number(it.count) || 1);
            const grams = Math.max(0, Number(it.gramsPerBox) || 0);
            const totalG = count * grams;
            const totalLabel = totalG >= 1000 ? `${(totalG / 1000).toFixed(2).replace(/\.00$/, '')} كجم` : `${totalG} جم`;
            return `
              <div class="mp-item-row">
                <div class="mp-item-main">
                  <span class="badge ${meta.badge}">${meta.icon} ${meta.label}</span>
                  <strong>${escapeHtml(it.item)}</strong>
                  ${it.marinade ? `<span class="text-muted" style="font-size:0.78rem;">• ${escapeHtml(it.marinade)}</span>` : ''}
                </div>
                <div class="mp-item-controls">
                  <div class="mp-qty-stepper">
                    <button type="button" class="btn btn-sm" data-mp-dec="${escapeHtml(it.id)}">−</button>
                    <span><strong>${count}</strong> علبة × ${grams} جم = <strong class="text-gold">${totalLabel}</strong></span>
                    <button type="button" class="btn btn-sm" data-mp-inc="${escapeHtml(it.id)}">+</button>
                  </div>
                  <button type="button" class="btn btn-sm" data-mp-del="${escapeHtml(it.id)}" title="حذف الصنف">✕</button>
                </div>
              </div>`;
          })
          .join('');
      }
    }

    // Auto-Calculated Net Totals Summary Box
    const totalsEl = $('#mpTotalsSummaryBox');
    if (totalsEl) {
      if (!items.length) {
        totalsEl.innerHTML = '<span class="text-muted">سيظهر هنا ملخص الكميات الصافية الإجمالية تلقائياً عند إضافة الأصناف.</span>';
      } else {
        const parts = items.map((it) => {
          const count = Math.max(1, Number(it.count) || 1);
          const grams = Math.max(0, Number(it.gramsPerBox) || 0);
          const totalG = count * grams;
          return `${count} علبة ${it.item} × ${grams} جم = ${totalG} جم`;
        });
        const totalProteinG = items
          .filter((i) => i.kind === 'protein')
          .reduce((acc, i) => acc + (Number(i.count) || 1) * (Number(i.gramsPerBox) || 0), 0);
        const totalSoupBoxes = items
          .filter((i) => i.kind === 'soup')
          .reduce((acc, i) => acc + (Number(i.count) || 1), 0);
        const totalCarbG = items
          .filter((i) => i.kind === 'carb')
          .reduce((acc, i) => acc + (Number(i.count) || 1) * (Number(i.gramsPerBox) || 0), 0);
        const splitHint =
          mp.cadence === 'split'
            ? '<div class="mp-split-hint">🔁 نظام الدفعتين مفعّل: جهّزي ~60% (3 أيام) يوم السبت + ~40% (يومين) وسط الأسبوع لحفظ الطزاجة.</div>'
            : '<div class="mp-split-hint">📦 نظام الدفعة الواحدة مفعّل: تجهيز كامل يوم السبت لـ 5 أيام (احفظي علب اليوم 4 و5 في الفريزر أو أبرد رف).</div>';

        totalsEl.innerHTML = `
          <div class="mp-totals-header">
            <strong>📊 صافي احتياجات التجهيز المسبق (${isHusband ? 'خطة زوجي' : 'خطتي'}):</strong>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <span class="badge badge-peach">🍗 إجمالي البروتين: ${totalProteinG >= 1000 ? `${(totalProteinG / 1000).toFixed(2)} كجم` : `${totalProteinG} جم`}</span>
              ${totalCarbG > 0 ? `<span class="badge badge-mint">🍚 إجمالي الكارب: ${totalCarbG >= 1000 ? `${(totalCarbG / 1000).toFixed(2)} كجم` : `${totalCarbG} جم`}</span>` : ''}
              ${totalSoupBoxes > 0 ? `<span class="badge badge-gold">🍲 علب الشوربة: ${totalSoupBoxes} علب</span>` : ''}
              <span class="badge badge-sky">${MP_LEVEL_LABELS[mp.prepLevel]}</span>
            </div>
          </div>
          <div class="mp-totals-equation">${escapeHtml(parts.join(' + '))}</div>
          ${splitHint}
        `;
      }
    }

    // Prep Steps Checklist
    const stepsEl = $('#mpPrepStepsContainer');
    if (stepsEl) {
      const steps = mp.prepStepsChecklist || [];
      if (!steps.length) {
        stepsEl.classList.add('hidden');
        stepsEl.innerHTML = '';
      } else {
        stepsEl.classList.remove('hidden');
        const doneCount = steps.filter((s) => s.done).length;
        stepsEl.innerHTML = `
          <div class="flex-between mb-8" style="flex-wrap:wrap; gap:6px;">
            <strong>📋 قائمة خطوات يوم التجهيز (${doneCount}/${steps.length})</strong>
            <button type="button" class="btn btn-sm" id="clearMpStepsBtn">مسح الخطوات</button>
          </div>
          <div class="check-list">
            ${steps
              .map(
                (st) => `
                <div class="check-item ${st.done ? 'checked' : ''}">
                  <div class="check-left" data-toggle-mp-step="${escapeHtml(st.id)}">
                    <span class="custom-check">${st.done ? '✓' : ''}</span>
                    <span class="check-text">${escapeHtml(st.text)}</span>
                  </div>
                </div>`
              )
              .join('')}
          </div>`;
      }
    }
  };

  const addMealPrepToGroceries = () => {
    const mp = ensureMealPrepPlannerState();
    const person = mp.activePerson;
    const items = mp.weeklyPrepPlan[person] || [];
    if (!items.length) {
      showToast('⚠️ أضيفي أصنافاً إلى موزّع الأسبوع أولاً ثم اضغطي إضافة للمقاضي.');
      return;
    }
    let added = 0;
    const existingLower = new Set((App.state.kitchen.groceries || []).map((g) => String(g.text || '').trim().toLowerCase()));
    items.forEach((it) => {
      const count = Math.max(1, Number(it.count) || 1);
      const grams = Math.max(0, Number(it.gramsPerBox) || 0);
      const totalG = count * grams;
      const totalStr = totalG >= 1000 ? `${(totalG / 1000).toFixed(2).replace(/\.00$/, '')} كجم` : `${totalG} جم`;
      const label = `${it.item} (${totalStr} — ${count} علب${it.marinade ? ` • ${it.marinade}` : ''})`;
      if (!existingLower.has(label.toLowerCase())) {
        App.state.kitchen.groceries.unshift({
          id: uid(),
          text: label,
          owner: person === 'husband' ? 'husband' : 'mine',
          done: false
        });
        existingLower.add(label.toLowerCase());
        added++;
      }
    });
    saveState();
    renderKitchen();
    burstSparkles();
    showToast(
      added > 0
        ? `🛒 تم إضافة ${added} صنف من احتياجات التجهيز إلى قائمة المشتريات (${person === 'husband' ? 'مشتريات زوجي' : 'مشترياتي'})!`
        : '✅ جميع أصناف التجهيز موجودة بالفعل في قائمة المشتريات.'
    );
  };

  const generatePrepDaySteps = () => {
    const mp = ensureMealPrepPlannerState();
    const person = mp.activePerson;
    const items = mp.weeklyPrepPlan[person] || [];
    const specs = person === 'husband' ? mp.husbandSpecs : mp.mySpecs;
    const personLabel = person === 'husband' ? 'زوجي' : 'لي';
    if (!items.length) {
      showToast('⚠️ أضيفي أصنافاً في الموزّع أولاً لتوليد خطوات يوم التجهيز.');
      return;
    }

    const steps = [];
    const pushStep = (text) => steps.push({ id: uid(), text, done: false });

    pushStep(`تجهيز الميزان الإلكتروني وعلب الحفظ الزجاجية (${mp.cadence === 'split' ? 'دفعة السبت لـ 3 أيام أولاً' : 'دفعة السبت لـ 5 أيام كاملة'}) — خطة ${personLabel}`);

    const proteins = items.filter((i) => i.kind === 'protein');
    const soups = items.filter((i) => i.kind === 'soup');
    const carbs = items.filter((i) => i.kind === 'carb');
    const salads = items.filter((i) => i.kind === 'salad');

    if (proteins.length) {
      proteins.forEach((p) => {
        const totalG = (Number(p.count) || 1) * (Number(p.gramsPerBox) || 0);
        const marin = p.marinade ? `بتتبيلة (${p.marinade})` : 'بالتتبيلة المفضلة';
        if (mp.prepLevel === 'season_only') {
          pushStep(`🔪 تنظيف وتقطيع ${p.item} (${totalG} جم)، تتبيله ${marin}، وتقسيمه في ${p.count} أكياس/علب (${p.gramsPerBox} جم لكل علبة) جاهزاً للطبخ لاحقاً.`);
        } else if (mp.prepLevel === 'half') {
          pushStep(`🍳 تتبيل ${p.item} (${totalG} جم) ${marin} ثم طبخه نصف طبخة (سلق/تعصيج/شوي أولي) وتقسيمه إلى ${p.count} علب (${p.gramsPerBox} جم).`);
        } else {
          pushStep(`🍱 تتبيل وطبخ ${p.item} (${totalG} جم) ${marin} بالكامل وتبريده ثم توزيعه في ${p.count} علب جاهزة للتسخين (${p.gramsPerBox} جم).`);
        }
      });
    }

    if (soups.length) {
      soups.forEach((s) => {
        pushStep(`🍲 طبخ ${s.item} (${s.count} علب × ${s.gramsPerBox} جم${s.marinade ? ` • ${s.marinade}` : ''}) وتركها تبرد تماماً قبل الإغلاق.`);
      });
    }

    if (carbs.length) {
      carbs.forEach((c) => {
        const totalG = (Number(c.count) || 1) * (Number(c.gramsPerBox) || 0);
        pushStep(`🍚 تحضير ${c.item} (${totalG} جم إجمالي) وتوزيعه بالميزان في ${c.count} علب (${c.gramsPerBox} جم لكل علبة).`);
      });
    }

    if (salads.length || specs.veggiesNote) {
      const vegText = salads.length
        ? salads.map((v) => `${v.item} (${v.count} علب)`).join(' + ')
        : specs.veggiesNote;
      pushStep(`🥗 غسل وتجفيف وتقطيع الخضار والسلطة (${vegText}) وحفظها بعلب مبطنة بمنديل ورقي مع فصل الصوص.`);
    }

    pushStep(
      mp.cadence === 'split'
        ? '❄️ ترتيب علب الـ 3 أيام الأولى بالثلاجة وتذكير لتجهيز الدفعة الثانية (يومين) وسط الأسبوع.'
        : '❄️ ترتيب علب أيام (الأحد–الثلاثاء) بالثلاجة، وحفظ علب (الأربعاء–الخميس) بأبرد رف أو بالفريزر.'
    );

    mp.prepStepsChecklist = steps;
    saveState();
    renderMealPrepPlanner();
    burstSparkles();
    showToast(`📋 تم توليد ${steps.length} خطوات عملية ليوم التجهيز!`);
  };

  const syncPrepToMealSchedule = () => {
    const mp = ensureMealPrepPlannerState();
    const person = mp.activePerson;
    const items = mp.weeklyPrepPlan[person] || [];
    if (!items.length) {
      showToast('⚠️ لا توجد أصناف في الموزّع لترحيلها.');
      return;
    }
    const summaryLines = [
      `[${MP_CADENCE_LABELS[mp.cadence]} | ${MP_LEVEL_LABELS[mp.prepLevel]}]`,
      ...items.map((it) => `• ${it.item}${it.marinade ? ` (${it.marinade})` : ''}: ${it.count} علب × ${it.gramsPerBox} جم`)
    ].join('\n');

    if (person === 'husband') {
      App.state.kitchen.husbandMeals = summaryLines;
      App.state.kitchen.lastUpdatedHusband = todayISO();
    } else {
      App.state.kitchen.myMeals = summaryLines;
      App.state.kitchen.lastUpdatedMy = todayISO();
    }
    saveState();
    renderKitchen();
    showToast(`📝 تم ترحيل التوزيع إلى ${person === 'husband' ? 'جدول وجبات زوجي' : 'جدول وجباتي'}!`);
  };

  const buildAiPlanImagePrompt = (targetPerson) => {
    const mp = ensureMealPrepPlannerState();
    const isHusband = targetPerson === 'husband';
    const specs = isHusband ? mp.husbandSpecs : mp.mySpecs;
    const pe = (App.state.kitchen && App.state.kitchen.pickyEater) || {};
    const hfp = mp.husbandFoodFingerprint || { loved: [], disliked: [], conditional: [] };
    const fiqhRule =
      (window.AuraSpiritual && window.AuraSpiritual.JAFARI_FIQH_GEMINI_RULE) ||
      'الالتزام التام بأحكام الفقه الجعفري في الطعام: يُسمح من البحريات بالأسماك ذات الفلس والروبيان فقط، ويُمنع الحبار والسلطعون والمحار والطحال والكلى والجيلاتين غير النباتي والفانيليا الكحولية.';

    const fingerprintBlock = isHusband
      ? [
          `- 😍 يحب ويفضّل: ${(hfp.loved || []).join('، ') || 'غير محدد'}`,
          `- 🚫 يكره / ممنوع: ${(hfp.disliked || []).join('، ') || 'لا يوجد'}`,
          `- 🟡 يتقبل بطريقة معينة: ${(hfp.conditional || []).join('، ') || 'لا يوجد'}`
        ].join('\n')
      : [
          `- 😍 أحب وأفضّل: ${(pe.loved || []).join('، ') || 'غير محدد'}`,
          `- 🚫 أكره / أتجنب: ${(pe.disliked || []).join('، ') || 'لا يوجد'}`,
          `- ⚠️ حساسية / أرتيكاريا (ممنوع): ${(pe.sensitive || []).join('، ') || 'لا يوجد'}`,
          `- 🟡 أتقبّل بطريقة معينة: ${(pe.conditional || []).join('، ') || 'لا يوجد'}`
        ].join('\n');

    return [
      `سأرفع لك الآن صورة خطة الأخصائي الغذائية (${isHusband ? 'خطة زوجي' : 'خطتي الشخصية'}) في Gemini أو NotebookLM.`,
      `المطلوب منك قراءة الجرامات والحصص في الصورة بدقة، ثم اقتراح جدول تجهيز مسبق (Meal Prep) متنوّع لـ 5 أيام عمل يضم عدة مصادر بروتين متنوعة (دجاج، لحم، سمك بفلس أو روبيان...) مع شوربات وسلطات وكارب متوافقة مع:`,
      `1) البصمة الغذائية لـ (${isHusband ? 'زوجي' : 'لي'}):`,
      fingerprintBlock,
      `2) الضوابط الفقهية الجعفرية: ${fiqhRule}`,
      `3) إعدادات التجهيز الحالية: ${MP_CADENCE_LABELS[mp.cadence]} | مستوى الطبخ: ${MP_LEVEL_LABELS[mp.prepLevel]}`,
      `4) مواصفات الحصص الحالية (عدّلها حسب الصورة): بروتين ${specs.proteinGrams || 150} جم، كارب ${specs.carbGrams || 120} جم، خضار: ${specs.veggiesNote || 'سلطة'}، شوربة: ${specs.soupExtras || 'شوربة صحية'}.`,
      ``,
      `مهم جداً: في نهاية ردك، ولّد قالب الاستيراد المنسق التالي حرفياً (بدون تغيير أسماء المفاتيح) حتى أستورده تلقائياً في تطبيق AuraFlow:`,
      `[AURAFLOW_PLAN]`,
      `PERSON: ${isHusband ? 'husband' : 'mine'}`,
      `PREP_LEVEL: ${mp.prepLevel}`,
      `CADENCE: ${mp.cadence}`,
      `PROTEIN_G: ${specs.proteinGrams || 150}`,
      `CARB_G: ${specs.carbGrams || 120}`,
      `VEGGIES: سلطة خضراء مقطعة`,
      `SOUP_EXTRAS: شوربة عدس أو خضار`,
      `ITEMS:`,
      `- protein | اسم البروتين | التتبيلة | عدد العلب | الجرام للعلبة`,
      `- soup | اسم الشوربة | الإضافة أو النكهة | عدد العلب | الجرام للعلبة`,
      `- carb | اسم الكارب | طريقة التحضير | عدد العلب | الجرام للعلبة`,
      `- salad | اسم السلطة أو الخضار | التتبيلة/الصوص | عدد العلب | الجرام للعلبة`,
      `[/AURAFLOW_PLAN]`
    ].join('\n');
  };

  const parseAndImportAiMealPlan = (rawText) => {
    const text = String(rawText || '').trim();
    if (!text) {
      showToast('⚠️ النص فارغ! انسخي رد الذكاء الاصطناعي أولاً أو الصقيه في المربع.');
      return false;
    }

    const mp = ensureMealPrepPlannerState();
    const blockMatch = text.match(/\[AURAFLOW_PLAN\]([\s\S]*?)\[\/AURAFLOW_PLAN\]/i);
    const body = blockMatch ? blockMatch[1].trim() : text;

    // Detect person
    let targetPerson = ($('#aiPlanTargetPersonSelect') && $('#aiPlanTargetPersonSelect').value) || mp.activePerson;
    const personMatch = body.match(/PERSON\s*:\s*(mine|husband|لي|لزوجي|زوجي)/i);
    if (personMatch) {
      const pVal = personMatch[1].toLowerCase();
      targetPerson = pVal === 'mine' || pVal === 'لي' ? 'mine' : 'husband';
    }

    // Detect prep level
    const levelMatch = body.match(/PREP_LEVEL\s*:\s*(full_cook|half|season_only)/i);
    if (levelMatch) mp.prepLevel = levelMatch[1].toLowerCase();

    // Detect cadence
    const cadenceMatch = body.match(/CADENCE\s*:\s*(full|split)/i);
    if (cadenceMatch) {
      mp.cadence = cadenceMatch[1].toLowerCase();
      App.state.kitchen.mealPrepMode = mp.cadence;
    }

    const specs = targetPerson === 'husband' ? mp.husbandSpecs : mp.mySpecs;
    const protGMatch = body.match(/PROTEIN_G\s*:\s*(\d+)/i);
    if (protGMatch) specs.proteinGrams = Number(protGMatch[1]);
    const carbGMatch = body.match(/CARB_G\s*:\s*(\d+)/i);
    if (carbGMatch) specs.carbGrams = Number(carbGMatch[1]);
    const vegMatch = body.match(/VEGGIES\s*:\s*([^\n]+)/i);
    if (vegMatch) specs.veggiesNote = vegMatch[1].trim();
    const soupMatch = body.match(/SOUP_EXTRAS\s*:\s*([^\n]+)/i);
    if (soupMatch) specs.soupExtras = soupMatch[1].trim();

    // Parse pipe-delimited items first
    const importedItems = [];
    const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    lines.forEach((line) => {
      if (line.includes('|')) {
        const cleaned = line.replace(/^[-*•\d.)\s]+/, '').trim();
        const cols = cleaned.split('|').map((c) => c.trim());
        if (cols.length >= 2) {
          let rawKind = cols[0].toLowerCase();
          let kind = 'protein';
          if (rawKind.includes('soup') || rawKind.includes('شورب')) kind = 'soup';
          else if (rawKind.includes('carb') || rawKind.includes('كارب') || rawKind.includes('رز') || rawKind.includes('بطاط')) kind = 'carb';
          else if (rawKind.includes('salad') || rawKind.includes('سلط') || rawKind.includes('خضار')) kind = 'salad';
          else if (rawKind.includes('protein') || rawKind.includes('بروتين')) kind = 'protein';

          const itemName = cols[1] || cols[0];
          const marinade = cols[2] || '';
          const count = Math.max(1, parseInt(cols[3], 10) || 2);
          const defaultG = kind === 'protein' ? (specs.proteinGrams || 150) : kind === 'carb' ? (specs.carbGrams || 120) : kind === 'soup' ? 250 : 150;
          const gramsPerBox = Math.max(10, parseInt(cols[4], 10) || defaultG);

          if (itemName && !/اسم البروتين|اسم الشوربة|اسم الكارب/i.test(itemName)) {
            importedItems.push({ id: uid(), kind, item: itemName, marinade, count, gramsPerBox });
          }
        }
      }
    });

    // Fallback parser for general Arabic AI text (e.g. "- 3 علب صدور دجاج × 180 جم")
    if (!importedItems.length) {
      lines.forEach((line) => {
        if (/^(PERSON|PREP_LEVEL|CADENCE|PROTEIN_G|CARB_G|VEGGIES|SOUP_EXTRAS|ITEMS)/i.test(line)) return;
        const m = line.match(/[-*•]?\s*(\d+)?\s*(?:علب(?:ة|ه)?|حص(?:ة|ص|ه)|وجب(?:ة|ات))?\s*([^\d×x|]+?)(?:\s*[×x]\s*(\d+)\s*(?:جم|غ|g)?)?$/i);
        if (m && m[2] && m[2].trim().length >= 3) {
          const itemName = m[2].trim().replace(/[:\-–]+$/, '').trim();
          const lower = itemName.toLowerCase();
          let kind = 'protein';
          if (/شورب|عدس|قرع/.test(lower)) kind = 'soup';
          else if (/رز|أرز|بطاط|شوفان|باستا|معكرون|كينوا|خبز/.test(lower)) kind = 'carb';
          else if (/سلط|خضار|تبول|فتوش/.test(lower)) kind = 'salad';
          const count = Math.max(1, parseInt(m[1], 10) || 2);
          const defaultG = kind === 'protein' ? (specs.proteinGrams || 150) : kind === 'carb' ? (specs.carbGrams || 120) : 250;
          const gramsPerBox = Math.max(10, parseInt(m[3], 10) || defaultG);
          importedItems.push({ id: uid(), kind, item: itemName, marinade: '', count, gramsPerBox });
        }
      });
    }

    if (!importedItems.length) {
      showToast('⚠️ لم أجد أصنافاً بصيغة [AURAFLOW_PLAN] — جرّبي لصق الرد يدوياً وتأكدي من وجود السطور.');
      return false;
    }

    mp.activePerson = targetPerson;
    mp.weeklyPrepPlan[targetPerson] = importedItems;
    syncPrepToMealSchedule();
    saveState();
    renderKitchen();
    burstSparkles();
    showToast(`📥 تم استيراد ${importedItems.length} أصناف وتوزيعها تلقائياً في خطة ${targetPerson === 'husband' ? 'زوجي' : 'خطتي'} وحساب صافي الكميات!`);
    return true;
  };

  const bindMealPrepPlannerEvents = () => {
    const card = $('#mealPrepPlannerCard');
    if (!card) return;

    // Shortcut to Unified Plans & InBody Archive in Health tab
    if ($('#gotoUnifiedPlansFromKitchenBtn')) {
      $('#gotoUnifiedPlansFromKitchenBtn').addEventListener('click', () => {
        if (App.switchTab) App.switchTab('health');
        setTimeout(() => {
          const inbodyCard = $('#inbodyCard');
          if (inbodyCard && inbodyCard.classList.contains('is-folded')) {
            const toggleBtn = inbodyCard.querySelector('[data-fold-card]');
            if (toggleBtn) toggleBtn.click();
          }
          const sec = $('#unifiedPlansArchiveSection');
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      });
    }

    // Person Switcher
    $$('[data-mp-person]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mp = ensureMealPrepPlannerState();
        mp.activePerson = btn.dataset.mpPerson === 'mine' ? 'mine' : 'husband';
        saveState();
        renderMealPrepPlanner();
      });
    });

    // Cadence Switcher (synced with kitchen.mealPrepMode)
    $$('[data-mp-cadence]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mp = ensureMealPrepPlannerState();
        mp.cadence = btn.dataset.mpCadence === 'split' ? 'split' : 'full';
        App.state.kitchen.mealPrepMode = mp.cadence;
        saveState();
        renderKitchen();
        showToast(mp.cadence === 'split' ? '🔁 تم اختيار وتيرة الدفعتين (السبت + وسط الأسبوع)' : '📦 تم اختيار وتيرة الدفعة الواحدة (السبت للأسبوع كامل)');
      });
    });

    // Prep Level Switcher
    $$('[data-mp-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mp = ensureMealPrepPlannerState();
        if (['full_cook', 'half', 'season_only'].includes(btn.dataset.mpLevel)) {
          mp.prepLevel = btn.dataset.mpLevel;
          saveState();
          renderMealPrepPlanner();
          showToast(`🔥 مستوى التحضير: ${MP_LEVEL_LABELS[mp.prepLevel]}`);
        }
      });
    });

    // Save Specialist Grams Specs
    if ($('#saveMpSpecsBtn')) {
      $('#saveMpSpecsBtn').addEventListener('click', () => {
        const mp = ensureMealPrepPlannerState();
        const specs = mp.activePerson === 'husband' ? mp.husbandSpecs : mp.mySpecs;
        specs.proteinGrams = Math.max(0, Number($('#mpSpecProtein').value) || 0);
        specs.carbGrams = Math.max(0, Number($('#mpSpecCarb').value) || 0);
        specs.veggiesNote = ($('#mpSpecVeggies').value || '').trim();
        specs.soupExtras = ($('#mpSpecSoup').value || '').trim();
        specs.notes = ($('#mpSpecNotes').value || '').trim();
        saveState();
        renderMealPrepPlanner();
        showToast('💾 تم حفظ مواصفات خطة الأخصائي بالجرامات!');
      });
    }

    // Husband Food Fingerprint Add & Delete
    const addHusbandFp = () => {
      const inp = $('#husbandFpItemInput');
      const catSel = $('#husbandFpCategorySelect');
      if (!inp || !catSel) return;
      const val = inp.value.trim();
      const cat = catSel.value;
      if (!val || !['loved', 'disliked', 'conditional'].includes(cat)) return;
      const mp = ensureMealPrepPlannerState();
      if (!mp.husbandFoodFingerprint[cat].includes(val)) {
        mp.husbandFoodFingerprint[cat].push(val);
      }
      inp.value = '';
      saveState();
      renderMealPrepPlanner();
      showToast('🧬 تم تحديث بصمة زوجي الغذائية!');
    };
    if ($('#addHusbandFpBtn')) $('#addHusbandFpBtn').addEventListener('click', addHusbandFp);
    if ($('#husbandFpItemInput')) {
      $('#husbandFpItemInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addHusbandFp();
        }
      });
    }

    // Auto-fill grams when changing item kind
    if ($('#mpItemKind')) {
      $('#mpItemKind').addEventListener('change', () => {
        const mp = ensureMealPrepPlannerState();
        const specs = mp.activePerson === 'husband' ? mp.husbandSpecs : mp.mySpecs;
        const kind = $('#mpItemKind').value;
        if ($('#mpItemGrams')) {
          $('#mpItemGrams').value =
            kind === 'protein' ? (specs.proteinGrams || 150) : kind === 'carb' ? (specs.carbGrams || 120) : kind === 'soup' ? 250 : 150;
        }
      });
    }

    // Add Custom Weekly Prep Item
    if ($('#addMpItemBtn')) {
      $('#addMpItemBtn').addEventListener('click', () => {
        const mp = ensureMealPrepPlannerState();
        const kind = ($('#mpItemKind') && $('#mpItemKind').value) || 'protein';
        const item = ($('#mpItemName') && $('#mpItemName').value.trim()) || '';
        const marinade = ($('#mpItemMarinade') && $('#mpItemMarinade').value.trim()) || '';
        const count = Math.max(1, parseInt($('#mpItemCount') && $('#mpItemCount').value, 10) || 1);
        const gramsPerBox = Math.max(10, parseInt($('#mpItemGrams') && $('#mpItemGrams').value, 10) || 150);
        if (!item) {
          showToast('⚠️ اكتبي اسم الصنف أولاً (مثلاً: صدور دجاج أو شوربة عدس).');
          return;
        }
        mp.weeklyPrepPlan[mp.activePerson].push({ id: uid(), kind, item, marinade, count, gramsPerBox });
        if ($('#mpItemName')) $('#mpItemName').value = '';
        if ($('#mpItemMarinade')) $('#mpItemMarinade').value = '';
        saveState();
        renderMealPrepPlanner();
      });
    }

    // Action Buttons: Groceries, Steps, Sync Schedule
    if ($('#addMealPrepToGroceriesBtn')) $('#addMealPrepToGroceriesBtn').addEventListener('click', addMealPrepToGroceries);
    if ($('#generatePrepStepsBtn')) $('#generatePrepStepsBtn').addEventListener('click', generatePrepDaySteps);
    if ($('#syncPrepToMealScheduleBtn')) $('#syncPrepToMealScheduleBtn').addEventListener('click', syncPrepToMealSchedule);

    // AI Image Plan Analysis & Auto-Import
    if ($('#analyzePlanImageAiBtn')) {
      $('#analyzePlanImageAiBtn').addEventListener('click', () => {
        const target = ($('#aiPlanTargetPersonSelect') && $('#aiPlanTargetPersonSelect').value) || ensureMealPrepPlannerState().activePerson;
        const prompt = buildAiPlanImagePrompt(target);
        if (App.triggerGoogleAI) {
          App.triggerGoogleAI(prompt, `تحليل صورة خطة ${target === 'husband' ? 'زوجي' : 'الأخصائية'} وتجهيز قالب الاستيراد`);
        }
      });
    }

    if ($('#importAiMealPlanBtn')) {
      $('#importAiMealPlanBtn').addEventListener('click', async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.readText) {
            const clip = await navigator.clipboard.readText();
            if (clip && clip.trim()) {
              const ok = parseAndImportAiMealPlan(clip);
              if (ok) return;
            }
          }
        } catch {
          // Clipboard permission denied — open manual paste box
        }
        if ($('#aiPlanPastePanel')) {
          $('#aiPlanPastePanel').classList.remove('hidden');
          if ($('#aiPlanPasteTextarea')) $('#aiPlanPasteTextarea').focus();
          showToast('📋 الصقي رد الذكاء الاصطناعي في المربع بالأسفل واضغطي «استيراد وتوزيع الخطة».');
        }
      });
    }

    if ($('#toggleAiPlanPasteBtn')) {
      $('#toggleAiPlanPasteBtn').addEventListener('click', () => {
        if ($('#aiPlanPastePanel')) $('#aiPlanPastePanel').classList.toggle('hidden');
      });
    }
    if ($('#confirmPasteAiPlanBtn')) {
      $('#confirmPasteAiPlanBtn').addEventListener('click', () => {
        const raw = $('#aiPlanPasteTextarea') ? $('#aiPlanPasteTextarea').value : '';
        if (parseAndImportAiMealPlan(raw)) {
          if ($('#aiPlanPasteTextarea')) $('#aiPlanPasteTextarea').value = '';
          if ($('#aiPlanPastePanel')) $('#aiPlanPastePanel').classList.add('hidden');
        }
      });
    }
    if ($('#clearPasteAiPlanBtn')) {
      $('#clearPasteAiPlanBtn').addEventListener('click', () => {
        if ($('#aiPlanPasteTextarea')) $('#aiPlanPasteTextarea').value = '';
      });
    }

    // Delegated clicks inside mealPrepPlannerCard
    card.addEventListener('click', (e) => {
      const mp = ensureMealPrepPlannerState();
      const t = e.target;

      // Delete husband fingerprint item
      const delFp = t.closest('[data-del-hfp]');
      if (delFp) {
        const [cat, idxStr] = delFp.dataset.delHfp.split(':');
        const idx = Number(idxStr);
        if (mp.husbandFoodFingerprint[cat] && !Number.isNaN(idx)) {
          mp.husbandFoodFingerprint[cat].splice(idx, 1);
          saveState();
          renderMealPrepPlanner();
        }
        return;
      }

      // Quick Preset Chip
      const presetBtn = t.closest('[data-mp-preset]');
      if (presetBtn) {
        const [kind, item, marinade, countStr] = presetBtn.dataset.mpPreset.split('|');
        const specs = mp.activePerson === 'husband' ? mp.husbandSpecs : mp.mySpecs;
        const gramsPerBox =
          kind === 'protein' ? (specs.proteinGrams || 150) : kind === 'carb' ? (specs.carbGrams || 120) : kind === 'soup' ? 250 : 150;
        mp.weeklyPrepPlan[mp.activePerson].push({
          id: uid(),
          kind,
          item,
          marinade: marinade || '',
          count: Math.max(1, Number(countStr) || 2),
          gramsPerBox
        });
        saveState();
        renderMealPrepPlanner();
        return;
      }

      // Increment / Decrement / Delete weekly item
      const incBtn = t.closest('[data-mp-inc]');
      if (incBtn) {
        const found = mp.weeklyPrepPlan[mp.activePerson].find((i) => String(i.id) === incBtn.dataset.mpInc);
        if (found) {
          found.count = Math.min(20, (Number(found.count) || 1) + 1);
          saveState();
          renderMealPrepPlanner();
        }
        return;
      }
      const decBtn = t.closest('[data-mp-dec]');
      if (decBtn) {
        const found = mp.weeklyPrepPlan[mp.activePerson].find((i) => String(i.id) === decBtn.dataset.mpDec);
        if (found) {
          found.count = Math.max(1, (Number(found.count) || 1) - 1);
          saveState();
          renderMealPrepPlanner();
        }
        return;
      }
      const delBtn = t.closest('[data-mp-del]');
      if (delBtn) {
        mp.weeklyPrepPlan[mp.activePerson] = mp.weeklyPrepPlan[mp.activePerson].filter((i) => String(i.id) !== delBtn.dataset.mpDel);
        saveState();
        renderMealPrepPlanner();
        return;
      }

      // Toggle prep step
      const stepToggle = t.closest('[data-toggle-mp-step]');
      if (stepToggle) {
        const st = mp.prepStepsChecklist.find((s) => String(s.id) === stepToggle.dataset.toggleMpStep);
        if (st) {
          st.done = !st.done;
          saveState();
          renderMealPrepPlanner();
        }
        return;
      }
      if (t.closest('#clearMpStepsBtn')) {
        mp.prepStepsChecklist = [];
        saveState();
        renderMealPrepPlanner();
      }
    });
  };

  App.renderKitchen = renderKitchen;
  App.renderMealPrepPlanner = renderMealPrepPlanner;
  App.renderShopping = renderShopping;
  App.renderSourdoughPantry = renderSourdoughPantry;
  App.renderDailyCalories = renderDailyCalories;
  App.renderFoodWisdom = renderFoodWisdom;
  App.renderRecipeBooks = renderRecipeBooks;
  App.renderReligiousLibrary = renderReligiousLibrary;
  App.renderHerbalPharmacy = renderHerbalPharmacy;
  App.renderCoffee = renderCoffee;

  App.registerRenderer(renderKitchen);
  App.registerRenderer(renderShopping);
  App.registerRenderer(renderRecipeBooks);
  App.registerRenderer(renderReligiousLibrary);
  App.registerRenderer(renderHerbalPharmacy);
  App.registerRenderer(renderCoffee);
  App.registerBinder(bindKitchenCoffeeEvents);
  App.registerBinder(bindMealPrepPlannerEvents);
  App.registerBinder(bindShoppingEvents);
  App.registerBinder(bindReligiousLibraryEvents);
})();