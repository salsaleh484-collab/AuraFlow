/* ==========================================================================
   AuraFlow — Planner, Overview, Art Studio, Career & Spiritual (js/planner-spiritual.js)
   ========================================================================== */

(() => {
  'use strict';

  const App = window.AuraApp;
  const { $, $$, escapeHtml, todayISO, daysUntil, formatTimer, saveState, showToast, burstSparkles, openModal, closeModal, defaultState, addGroceryUnique } = App;
  const renderAll = () => App.renderAll();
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


  const renderOverview = () => {
    // Weekly ring & progress
    const pct = Math.min(100, Math.max(0, App.state.weeklyPoints));
    const dashOffset = 245 - (245 * pct) / 100;
    $('#overviewWeekRing').style.strokeDashoffset = dashOffset;
    $('#overviewWeekPct').textContent = `${pct}%`;
    $('#overviewWeekBar').style.width = `${pct}%`;
    $('#streakBadge').textContent = `🔥 سلسلة ${App.state.streak} أيام`;

    const visibleGoals = App.state.coreGoals.filter((g) => !(App.state.weekMode === 'husband' && g.workOnly));
    const doneCount = visibleGoals.filter((g) => g.done).length;
    $('#overviewTodayCount').textContent = `${doneCount} / ${visibleGoals.length} أهداف`;

    const unlocked = pct >= 70;
    $('#weekendVoucherBox').innerHTML = unlocked
      ? '🎉 <strong class="text-gold">مبروك! قسيمة مكافأة نهاية الأسبوع مفتوحة 🎁</strong> — استمتعي بمكافأتكِ المستحقة!'
      : `🎁 متبقي <strong>${70 - pct}%</strong> فقط للوصول إلى 70% وفتح قسيمة مكافأة نهاية الأسبوع!`;

    // Water overview (Smart Hydration ml / L)
    const wMl = Number(App.state.kitchen.waterMl) || 0;
    const wGoal = Math.max(200, Number(App.state.kitchen.waterGoalMl) || 2500);
    const wPct = Math.min(100, Math.round((wMl / wGoal) * 100));
    const goalText = wGoal >= 1000 ? `${(wGoal / 1000).toFixed(2).replace(/\.00$/, '')} لتر` : `${wGoal} مل`;
    if ($('#overviewWaterGoalSub')) $('#overviewWaterGoalSub').textContent = `الهدف: ${goalText}`;
    $('#overviewWaterText').textContent = wMl >= 1000 ? `${(wMl / 1000).toFixed(2)} لتر` : `${wMl} مل`;
    $('#overviewWaterPct').textContent = `${wPct}%`;
    $('#overviewWaterLevel').style.height = `${wPct}%`;
    const firstPreset = (App.state.kitchen.waterPresets && App.state.kitchen.waterPresets[0]) || { icon: '🥛', ml: 250 };
    if ($('#quickAddWaterBtn')) $('#quickAddWaterBtn').textContent = `+ ${firstPreset.ml} مل ${firstPreset.icon}`;

    // Cat overview: Pre-Arrival Prep Mode vs Daily Care Mode
    const catArrived = Boolean(App.state.catArrived);
    if (!Array.isArray(App.state.catPrepChecklist)) {
      App.state.catPrepChecklist = defaultState().catPrepChecklist;
    }
    if ($('#overviewCatCardTitle')) {
      $('#overviewCatCardTitle').textContent = catArrived ? 'قطتي الصغيرة (6 شهور) 🐱' : 'بانتظار استلام قطتي 🐱';
    }
    if ($('#overviewCatCardSub')) {
      $('#overviewCatCardSub').textContent = catArrived ? 'العناية اليومية والمنزل' : 'وضع التجهيز والاستعداد';
    }
    const ovCatStatus = $('#overviewCatStatusBadge');
    if (ovCatStatus) {
      ovCatStatus.textContent = catArrived ? '🐱 وصلت' : '⏳ بانتظار الوصول';
      ovCatStatus.className = `badge ${catArrived ? 'badge-mint' : 'badge-peach'}`;
    }
    const ovCatCd = $('#overviewCatCountdownBadge');
    if (ovCatCd) {
      if (!catArrived && App.state.catExpectedDate) {
        const remDays = daysUntil(App.state.catExpectedDate);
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
      $('#overviewCatSummary').innerHTML = App.state.dailyCatHome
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
      $('#overviewCatSummary').innerHTML = App.state.catPrepChecklist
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
    const stepsVal = Number(App.state.fitness.dailySteps) || 0;
    const sleepVal = Number(App.state.fitness.sleepHours) || 0;
    if ($('#overviewHealthStepsVal')) {
      $('#overviewHealthStepsVal').textContent = `${stepsVal.toLocaleString('ar-SA')} خطوة`;
    }
    if ($('#overviewHealthSleepVal')) {
      $('#overviewHealthSleepVal').textContent = `${sleepVal} ساعة`;
    }

    // Smart Daily Summary Card (always visible alongside Health Summary in Row 2)
    const eveningCard = $('#eveningSummaryCard');
    const eveningStats = $('#eveningSummaryStats');
    if (eveningCard && eveningStats) {
      eveningCard.classList.remove('hidden');
      const tasbihToday = (App.state.spiritual && App.state.spiritual.tasbihCount) || 0;
      eveningStats.innerHTML = `
        <span class="badge badge-sky">👟 الخطوات: ${stepsVal.toLocaleString('ar-SA')}</span>
        <span class="badge badge-mint">💧 الماء: ${wMl >= 1000 ? (wMl / 1000).toFixed(2) + ' لتر' : wMl + ' مل'}</span>
        <span class="badge badge-gold">🎯 الأهداف: ${doneCount} / ${visibleGoals.length}</span>
        <span class="badge badge-plum">📿 التسبيحات: ${tasbihToday}</span>
      `;
    }

    // Dynamic Overview: move completed daily cards to bottom "منجزات اليوم" section
    const activeGrid = $('#overviewActiveGrid');
    const completedSection = $('#overviewCompletedSection');
    const completedGrid = $('#overviewCompletedGrid');
    if (activeGrid && completedSection && completedGrid) {
      const goalsDone = visibleGoals.length > 0 && doneCount === visibleGoals.length;
      const waterDone = wMl >= wGoal;
      const catList = catArrived ? App.state.dailyCatHome : App.state.catPrepChecklist;
      const catDone = Array.isArray(catList) && catList.length > 0 && catList.every((x) => x.done);

      const dynamicMap = [
        { el: $('#overviewGoalsCard'), badge: $('#overviewGoalsDoneBadge'), done: goalsDone },
        { el: $('#overviewWaterCard'), badge: $('#overviewWaterDoneBadge'), done: waterDone },
        { el: $('#overviewCatCard'), badge: $('#overviewCatDoneBadge'), done: catDone }
      ];

      const firstStaticChild = Array.from(activeGrid.children).find((c) => !c.hasAttribute('data-dynamic-card')) || null;
      const remainingActive = [];
      const completedCards = [];

      dynamicMap.forEach(({ el, badge, done }) => {
        if (!el) return;
        if (badge) badge.classList.toggle('hidden', !done);
        el.classList.toggle('overview-card-completed', done);
        if (done) {
          completedCards.push(el);
          if (el.parentElement !== completedGrid) {
            completedGrid.appendChild(el);
          }
        } else {
          if (!el.classList.contains('hidden')) {
            remainingActive.push(el);
          }
          if (el.parentElement !== activeGrid) {
            if (firstStaticChild && firstStaticChild.parentElement === activeGrid) {
              activeGrid.insertBefore(el, firstStaticChild);
            } else {
              activeGrid.prepend(el);
            }
          }
        }
      });

      const applyDynamicSpan = (cards) => {
        const spanClass = cards.length === 1 ? 'span-12' : cards.length === 2 ? 'span-6' : 'span-4';
        cards.forEach((card) => {
          card.classList.remove('span-3', 'span-4', 'span-5', 'span-6', 'span-12');
          card.classList.add(spanClass);
        });
      };

      applyDynamicSpan(remainingActive);
      applyDynamicSpan(completedCards);

      const completedCount = completedCards.length;
      completedSection.classList.toggle('hidden', completedCount === 0);
      if ($('#overviewCompletedCountText')) {
        $('#overviewCompletedCountText').textContent = `${completedCount} بطاقات مكتملة اليوم ✨`;
      }
    }

    // Dual wallet snapshot
    $('#overviewSavingsVal').textContent = `${App.state.finance.savingsBalance.toLocaleString('ar-SA')} ر.س`;
    $('#overviewTreatVal').textContent = `${App.state.finance.treatBalance.toLocaleString('ar-SA')} ر.س`;
    $('#overviewHomeWalletVal').textContent = `${App.state.finance.homeWalletBalance.toLocaleString('ar-SA')} ر.س`;
    const noSpendDays = Object.values(App.state.finance.spendingByDay).filter((v) => Number(v) === 0).length;
    $('#overviewNoSpendVal').textContent = `${noSpendDays} يوم`;

    // Upcoming appointments
    const sortedAppts = [...(App.state.fitness?.appointments || [])].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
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
    $('#ideasListPreview').innerHTML = App.state.ideas.length
      ? App.state.ideas
          .map(
            (idea) => `
        <span class="badge" style="padding:7px 12px; gap:8px;">
          <strong>[${escapeHtml(idea.category)}]</strong> ${escapeHtml(idea.text)}
          <button type="button" data-del-idea="${idea.id}" style="background:none;border:none;color:inherit;cursor:pointer;font-weight:700;">✕</button>
        </span>`
          )
          .join('')
      : '<span class="text-muted">اضغطي (+ فكرة سريعة) لتدوين أفكارك العابرة.</span>';

    // Wardrobe & Upcoming Outfit Events Planner Summary (v62)
    const wardBadge = $('#overviewWardrobeSummary');
    const shopRenewBox = $('#overviewShopRenewBox');
    if (App.state.wardrobe) {
      const outfitEvents = Array.isArray(App.state.wardrobe.outfitEvents) ? App.state.wardrobe.outfitEvents : [];
      const renewals = (App.state.wardrobe.shoppingRenewals || []).filter((r) => !r.purchased);
      const allMissingPieces = outfitEvents.reduce((sum, ev) => {
        return sum + ((ev && Array.isArray(ev.pieces)) ? ev.pieces.filter((p) => p && p.status === 'buy').length : 0);
      }, 0);

      if (wardBadge) {
        if (outfitEvents.length > 0) {
          wardBadge.textContent = `${outfitEvents.length} مناسبات • ${allMissingPieces} قطع ناقصة`;
        } else {
          const pendingAudit = (App.state.wardrobe.closetAudit || []).filter((x) => !x.done).length;
          wardBadge.textContent = `${renewals.length} موعد شراء • ${pendingAudit} للجرد`;
        }
      }

      if (shopRenewBox) {
        if (outfitEvents.length > 0) {
          const sortedEvents = [...outfitEvents].sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31'));
          const upcoming = sortedEvents.find((ev) => !ev.date || daysUntil(ev.date) >= 0) || sortedEvents[0];
          const d = upcoming.date ? daysUntil(upcoming.date) : null;
          const cd = d === null ? 'بدون تاريخ' : d === 0 ? 'اليوم! ✨' : d > 0 ? `بعد ${d} يوم` : `منذ ${Math.abs(d)} يوم`;
          const missingList = (upcoming.pieces || []).filter((p) => p && p.status === 'buy');
          const ownedCount = (upcoming.pieces || []).filter((p) => p && p.status === 'owned').length;
          const missingCost = missingList.reduce((s, p) => s + Math.max(0, Number(p.price) || 0), 0);
          const showShippingWarn = d !== null && d >= 0 && d < 12 && missingList.length > 0;
          shopRenewBox.innerHTML = `
            <div class="flex-between" style="gap:8px; flex-wrap:wrap;">
              <div>
                <strong>${escapeHtml(upcoming.title)}</strong>
                <div class="text-muted" style="font-size:0.8rem;">
                  ${escapeHtml(upcoming.vibe || 'كاجوال')} • ✅ ${ownedCount} متوفر • 🛍️ ${missingList.length} ناقص${missingCost > 0 ? ` (${missingCost.toLocaleString('ar-SA')} ر.س)` : ''}
                </div>
              </div>
              <span class="badge ${showShippingWarn ? 'badge-rose' : 'badge-gold'}">${cd}</span>
            </div>
            ${
              showShippingWarn
                ? '<div class="oe-shipping-alert mt-8">⏰ يُنصح بإتمام طلب القطع الناقصة الآن لضمان وصول الشحن قبل الموعد</div>'
                : ''
            }`;
        } else {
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
            shopRenewBox.textContent = 'لا توجد مناسبات قادمة بعد — أضيفي مناسبتكِ القادمة لتنسيق الأوتفيت وحساب القطع الناقصة 👗✨';
          }
        }
      }
    }
  };

  // =========================================================================
  // Flexible Daily Routine, Supplements, 2-Min Anti-Procrastination & Medical Reminders
  // =========================================================================
  let routineTimerInterval = null;
  let routineTimerTaskId = null;
  let routineTimerSeconds = 0;

  const ensureDailyRoutineState = () => {
    const defDr = defaultState().dailyRoutine;
    if (!App.state.dailyRoutine || typeof App.state.dailyRoutine !== 'object') {
      App.state.dailyRoutine = defDr;
    }
    const dr = App.state.dailyRoutine;
    if (dr.mode !== 'normal' && dr.mode !== 'fasting') dr.mode = 'normal';
    if (typeof dr.ironDay !== 'boolean') dr.ironDay = false;
    if (dr.ironTakenAt === undefined) dr.ironTakenAt = null;
    if (typeof dr.ironNotified !== 'boolean') dr.ironNotified = false;
    if (!Array.isArray(dr.phases) || !dr.phases.length) dr.phases = defDr.phases;
    if (!Array.isArray(dr.medicalReminders) || !dr.medicalReminders.length) {
      dr.medicalReminders = defDr.medicalReminders;
    }

    const todayStr = todayISO();
    if (dr.lastDate && dr.lastDate !== todayStr) {
      dr.phases.forEach((ph) => {
        (ph.tasks || []).forEach((t) => { t.done = false; });
      });
      dr.ironTakenAt = null;
      dr.ironNotified = false;
      dr.lastDate = todayStr;
      saveState();
    } else if (!dr.lastDate) {
      dr.lastDate = todayStr;
    }
    return dr;
  };

  // ---- Monthly Habit Completion Log (used by Monthly Insights) ----
  const recordHabitCompletion = (habitId, label, isDone) => {
    if (!habitId) return;
    if (!App.state.habitLog || typeof App.state.habitLog !== 'object') {
      App.state.habitLog = {};
    }
    const today = todayISO();
    if (!App.state.habitLog[today] || typeof App.state.habitLog[today] !== 'object') {
      App.state.habitLog[today] = {};
    }
    if (isDone) {
      App.state.habitLog[today][String(habitId)] = String(label || habitId).slice(0, 60);
    } else {
      delete App.state.habitLog[today][String(habitId)];
    }
  };
  App.recordHabitCompletion = recordHabitCompletion;

  // ---- 1-Tap Quick Habit Pills Definition ----
  const QUICK_HABIT_PILLS = [
    { id: 'dr-m2', phaseId: 'morning', label: '🪥 أسنان الصباح', habitLabel: 'تفريش الأسنان الصباحي 🪥' },
    { id: 'dr-b3', phaseId: 'bedtime', label: '🪥 أسنان المساء', habitLabel: 'تفريش الأسنان المسائي 🪥' },
    { id: 'dr-m4', phaseId: 'morning', label: '🕌 صلاة الفجر', habitLabel: 'صلاة الفجر 🕌', prayers: ['fajr'] },
    { id: 'dr-n1', phaseId: 'noon', label: '☀️ صلاة الظهرين', habitLabel: 'صلاة الظهرين ☀️', prayers: ['dhuhr', 'asr'] },
    { id: 'dr-e3', phaseId: 'evening', label: '🌙 صلاة العشاءين', habitLabel: 'صلاة العشاءين 🌙', prayers: ['maghrib', 'isha'] },
    { id: 'dr-b5', phaseId: 'bedtime', label: '🔌🔒 أمان الليل', habitLabel: 'جولة أمان الليل 🔌🔒' }
  ];

  const findRoutineTaskById = (dr, taskId) => {
    for (const ph of dr.phases || []) {
      const found = (ph.tasks || []).find((t) => t.id === taskId);
      if (found) return { phase: ph, task: found };
    }
    return null;
  };

  const renderQuickHabitPills = () => {
    const bar = $('#quickHabitPillsBar');
    if (!bar) return;
    const dr = ensureDailyRoutineState();
    let doneCount = 0;

    bar.innerHTML = QUICK_HABIT_PILLS.map((pill) => {
      const found = findRoutineTaskById(dr, pill.id);
      const isDone = Boolean(found && found.task && found.task.done);
      if (isDone) doneCount += 1;
      return `
        <button type="button" class="habit-pill-btn ${isDone ? 'done' : ''}" data-quick-habit="${pill.id}" aria-pressed="${isDone}">
          <span class="habit-pill-check">${isDone ? '✓' : '○'}</span>
          <span>${escapeHtml(pill.label)}</span>
        </button>`;
    }).join('');

    if ($('#quickHabitPillsCount')) {
      $('#quickHabitPillsCount').textContent = `${doneCount} / ${QUICK_HABIT_PILLS.length}`;
    }
  };

  // ---- Iron & Coffee 2-Hour Conflict Engine + Smart Next Step Now ----
  const IRON_LOCK_MS = 2 * 60 * 60 * 1000;
  let ironCountdownInterval = null;

  const formatHMS = (totalSec) => {
    const s = Math.max(0, Math.floor(totalSec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const getIronLockRemainingMs = () => {
    const dr = ensureDailyRoutineState();
    if (!dr.ironTakenAt) return 0;
    return Math.max(0, Number(dr.ironTakenAt) + IRON_LOCK_MS - Date.now());
  };

  const isIronLockActive = () => getIronLockRemainingMs() > 0;

  const isCoffeeOrDairyTask = (text) => {
    const s = String(text || '');
    return /قهوة|مايكرو|كافيين|ألبان|حليب|لبن|زبادي|جبن|كابتشينو|لاتيه|ماتشا/i.test(s);
  };

  const updateIronCountdownUI = () => {
    const strip = $('#ironCoffeeAlertStrip');
    const dr = ensureDailyRoutineState();
    if (!dr.ironTakenAt) {
      if (strip) {
        strip.classList.add('hidden');
        strip.classList.remove('iron-ready');
      }
      if (ironCountdownInterval) {
        clearInterval(ironCountdownInterval);
        ironCountdownInterval = null;
      }
      return;
    }

    const remMs = Number(dr.ironTakenAt) + IRON_LOCK_MS - Date.now();
    if (remMs > 0) {
      if (strip) {
        strip.classList.remove('hidden');
        strip.classList.remove('iron-ready');
      }
      if ($('#ironCoffeeAlertIcon')) $('#ironCoffeeAlertIcon').textContent = '🩸⏳';
      if ($('#ironCoffeeAlertTitle')) $('#ironCoffeeAlertTitle').textContent = 'تم أخذ حبة الحديد — تأجيل قهوة مايكرو والألبان';
      if ($('#ironCoffeeAlertSub')) {
        $('#ironCoffeeAlertSub').textContent = 'يُؤجّل اقتراح قهوة مايكرو ومنتجات الألبان تلقائياً لمدة ساعتين لضمان امتصاص الحديد';
      }
      if ($('#ironCoffeeCountdown')) $('#ironCoffeeCountdown').textContent = formatHMS(Math.ceil(remMs / 1000));
    } else {
      if (ironCountdownInterval) {
        clearInterval(ironCountdownInterval);
        ironCountdownInterval = null;
      }
      if (strip) {
        strip.classList.remove('hidden');
        strip.classList.add('iron-ready');
      }
      if ($('#ironCoffeeAlertIcon')) $('#ironCoffeeAlertIcon').textContent = '☕✨';
      if ($('#ironCoffeeAlertTitle')) $('#ironCoffeeAlertTitle').textContent = 'انتهت الساعتان بعد حبة الحديد!';
      if ($('#ironCoffeeAlertSub')) {
        $('#ironCoffeeAlertSub').textContent = 'يمكنكِ الآن الاستمتاع بقهوة مايكرو أو الألبان بأمان 💛';
      }
      if ($('#ironCoffeeCountdown')) $('#ironCoffeeCountdown').textContent = '✓ جاهز الآن';
      if (!dr.ironNotified) {
        dr.ironNotified = true;
        saveState();
        burstSparkles();
        showToast('☕✨ انتهت الساعتان بعد حبة الحديد! يمكنكِ الآن شرب قهوة مايكرو أو تناول الألبان بأمان 💛');
        renderNextStepNow();
      }
    }
  };

  const syncIronCountdownTicker = () => {
    updateIronCountdownUI();
    if (isIronLockActive() && !ironCountdownInterval) {
      ironCountdownInterval = setInterval(updateIronCountdownUI, 1000);
    }
  };

  const triggerIronTakenCountdown = (sourceLabel = 'حبة الحديد') => {
    const dr = ensureDailyRoutineState();
    dr.ironDay = true;
    dr.ironTakenAt = Date.now();
    dr.ironNotified = false;
    saveState();
    syncIronCountdownTicker();
    renderDailyRoutine();
    renderNextStepNow();
    showToast(`🩸⏳ تم تسجيل أخذ ${sourceLabel} — بدأ عدّاد ساعتين لتأجيل قهوة مايكرو والألبان!`);
  };
  App.triggerIronTakenCountdown = triggerIronTakenCountdown;

  const clearIronCountdown = () => {
    const dr = ensureDailyRoutineState();
    dr.ironTakenAt = null;
    dr.ironNotified = false;
    if (ironCountdownInterval) {
      clearInterval(ironCountdownInterval);
      ironCountdownInterval = null;
    }
    saveState();
    updateIronCountdownUI();
    renderDailyRoutine();
    renderNextStepNow();
  };
  App.clearIronCountdown = clearIronCountdown;

  const renderNextStepNow = () => {
    const bar = $('#nextStepNowBar');
    if (!bar) return;
    const dr = ensureDailyRoutineState();
    const isFasting = dr.mode === 'fasting';
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const ironLock = isIronLockActive();

    const isFamilyVisit = Boolean(App.state.familyVisitMode);
    const parseTime = App.parseArabicTimeToMinutes || (() => null);
    const candidates = [];
    let deferredCoffeeCount = 0;

    (dr.phases || []).forEach((ph) => {
      const phTitle = isFasting && ph.fastingTitle ? ph.fastingTitle : ph.title;
      (ph.tasks || []).forEach((t, idx) => {
        if (t.done) return;
        if (isFamilyVisit && (t.familyVisitHide || t.id === 'dr-m6' || t.id === 'dr-m7')) return;
        const displayStr = isFasting && t.fastingHint ? t.fastingHint : t.text;
        // During active 2-hour iron window, defer coffee/micro-coffee/dairy suggestions
        if (ironLock && isCoffeeOrDairyTask(displayStr)) {
          deferredCoffeeCount += 1;
          return;
        }
        const mins = parseTime(t.time);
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

    syncIronCountdownTicker();

    if (!candidates.length) {
      App.currentNextStepRef = null;
      if (deferredCoffeeCount > 0 && ironLock) {
        if (titleEl) titleEl.textContent = '⏳ بانتظار انتهاء ساعتَي الحديد قبل قهوة مايكرو أو الألبان';
        if (metaEl) metaEl.innerHTML = '<span class="badge badge-peach">🩸 مؤقت الحديد نشط</span>';
      } else {
        if (titleEl) titleEl.textContent = '🎉 أحسنتِ! أنجزتِ جميع خطوات روتينكِ اليومي بنجاح ✨';
        if (metaEl) metaEl.innerHTML = '<span class="badge badge-mint">يوم مكتمل 100%</span>';
      }
      if (doneBtn) doneBtn.classList.add('hidden');
      if (timerBtn) timerBtn.classList.add('hidden');
      return;
    }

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
        chosen =
          timed.find((c) => c.task.priority === 'essential') ||
          timed.sort((a, b) => a.mins - b.mins)[0];
      }
    } else {
      chosen = candidates.find((c) => c.task.priority === 'essential') || candidates[0];
    }

    App.currentNextStepRef = chosen;
    const t = chosen.task;
    let displayText = isFasting && t.fastingHint ? t.fastingHint : t.text;
    if (t.isIronRule && !isFasting) {
      displayText = dr.ironDay
        ? '🩸 حبة الحديد على الريق (وتأجيل قهوة مايكرو والألبان ساعتين)'
        : '☕ قهوة مايكرو ثم الفطور بعد 30 دقيقة';
    }
    const isEssential = t.priority === 'essential';

    if (titleEl) titleEl.textContent = displayText;
    if (metaEl) {
      metaEl.innerHTML = `
        <span class="badge badge-sky">${escapeHtml(chosen.phaseTitle)}</span>
        ${t.time ? `<span class="badge badge-gold">🕒 ${escapeHtml(t.time)}</span>` : ''}
        <span class="badge ${isEssential ? 'badge-peach' : 'badge-mint'}">${isEssential ? '⭐ أساسي لا يُؤجّل' : '🌿 مرن حسب الطاقة'}</span>
        ${ironLock && deferredCoffeeCount > 0 ? '<span class="badge badge-peach">🩸 تم تأجيل القهوة ساعتين</span>' : ''}
      `;
    }
    if (doneBtn) doneBtn.classList.remove('hidden');
    if (timerBtn) timerBtn.classList.remove('hidden');
  };
  App.renderNextStepNow = renderNextStepNow;

  const startRoutineTwoMinTimer = (phaseId, taskId) => {
    if (routineTimerInterval && routineTimerTaskId === taskId) {
      clearInterval(routineTimerInterval);
      routineTimerInterval = null;
      routineTimerTaskId = null;
      routineTimerSeconds = 0;
      renderDailyRoutine();
      showToast('⏸️ تم إيقاف مؤقت الدقيقتين');
      return;
    }

    if (routineTimerInterval) clearInterval(routineTimerInterval);
    routineTimerTaskId = taskId;
    routineTimerSeconds = 2 * 60;

    const drForLabel = ensureDailyRoutineState();
    const phForLabel = drForLabel.phases.find((p) => p.id === phaseId);
    const taskForLabel = phForLabel && (phForLabel.tasks || []).find((t) => t.id === taskId);
    if (App.startFloatingTimer) {
      App.startFloatingTimer(
        (taskForLabel && taskForLabel.text) || 'نسخة 2 دقيقة',
        2 * 60,
        () => {
          if (routineTimerInterval) clearInterval(routineTimerInterval);
          routineTimerInterval = null;
          routineTimerTaskId = null;
          const dr = ensureDailyRoutineState();
          const ph = dr.phases.find((p) => p.id === phaseId);
          const task = ph && (ph.tasks || []).find((t) => t.id === taskId);
          if (task && !task.done) {
            task.done = true;
            App.state.weeklyPoints = Math.min(100, (App.state.weeklyPoints || 0) + 3);
            saveState();
          }
          showToast('🐼✨ رائع! أنهيتِ نسخة الدقيقتين وتم احتساب المهمة!');
          renderDailyRoutine();
          renderOverview();
          renderPlanner();
        }
      );
    }

    routineTimerInterval = setInterval(() => {
      routineTimerSeconds--;
      const pill = document.querySelector(`[data-rtimer-for="${taskId}"]`);
      if (pill) pill.textContent = formatTimer(Math.max(0, routineTimerSeconds));

      if (routineTimerSeconds <= 0) {
        clearInterval(routineTimerInterval);
        routineTimerInterval = null;
        routineTimerTaskId = null;

        const dr = ensureDailyRoutineState();
        const ph = dr.phases.find((p) => p.id === phaseId);
        const task = ph && (ph.tasks || []).find((t) => t.id === taskId);
        if (task && !task.done) {
          task.done = true;
          App.state.weeklyPoints = Math.min(100, (App.state.weeklyPoints || 0) + 3);
          saveState();
        }
        burstSparkles();
        showToast('🐼✨ رائع! أنهيتِ نسخة الدقيقتين وتم احتساب المهمة!');
        renderDailyRoutine();
        renderOverview();
        renderPlanner();
      }
    }, 1000);

    renderDailyRoutine();
    showToast('🐼 بدأ مؤقت 2 دقيقة فقط — البداية الصغيرة تكسر التأجيل! ✨');
  };

  const renderDailyRoutine = () => {
    const grid = $('#dailyRoutinePhasesGrid');
    if (!grid) return;
    const dr = ensureDailyRoutineState();
    const isFasting = dr.mode === 'fasting';

    if ($('#routineModeNormalBtn')) $('#routineModeNormalBtn').classList.toggle('active', !isFasting);
    if ($('#routineModeFastingBtn')) $('#routineModeFastingBtn').classList.toggle('active', isFasting);
    if ($('#routineFastingBanner')) $('#routineFastingBanner').classList.toggle('hidden', !isFasting);

    const ironBtn = $('#routineIronDayToggle');
    if (ironBtn) {
      ironBtn.textContent = dr.ironDay ? '🩸 يوم حديد: نعم' : '🩸 يوم حديد: لا';
      ironBtn.classList.toggle('active-state', dr.ironDay);
      ironBtn.classList.toggle('btn-peach', dr.ironDay);
    }
    const logIronBtn = $('#logIronTakenNowBtn');
    if (logIronBtn) {
      logIronBtn.classList.toggle('hidden', !dr.ironDay);
      logIronBtn.textContent = isIronLockActive() ? '🩸⏳ عداد الحديد نشط' : '🩸 أخذت الحديد الآن';
    }

    renderQuickHabitPills();

    let total = 0;
    let done = 0;
    const isFamilyVisit = Boolean(App.state.familyVisitMode);

    grid.innerHTML = dr.phases
      .map((ph) => {
        const rawTasks = Array.isArray(ph.tasks) ? ph.tasks : [];
        const tasks = isFamilyVisit
          ? rawTasks.filter((t) => !(t.familyVisitHide || t.id === 'dr-m6' || t.id === 'dr-m7'))
          : rawTasks;
        const phDone = tasks.filter((t) => t.done).length;
        total += tasks.length;
        done += phDone;
        const heading = isFasting && ph.fastingTitle ? ph.fastingTitle : ph.title;
        return `
          <div class="routine-phase-box">
            <div class="flex-between">
              <strong style="font-size:0.95rem;">${escapeHtml(heading)}</strong>
              <span class="badge ${phDone === tasks.length && tasks.length > 0 ? 'badge-mint' : 'badge-sky'}">${phDone}/${tasks.length}</span>
            </div>
            <div class="check-list" data-routine-phase-list="${ph.id}">
              ${tasks
                .map((t, idx) => {
                  const isRunning = routineTimerInterval && routineTimerTaskId === t.id;
                  const ironHighlight = Boolean(t.isIronRule && dr.ironDay);
                  const isEssential = t.priority === 'essential';
                  const timeStr = (t.time || '').trim();
                  return `
                    <div class="routine-task-row draggable-row ${t.done ? 'checked' : ''} ${ironHighlight ? 'iron-highlight' : ''}" draggable="true" data-drag-phase="${ph.id}" data-drag-idx="${idx}" data-task-id="${t.id}">
                      <span class="drag-handle" title="اسحبي لإعادة الترتيب باللمس أو الماوس" aria-label="سحب لإعادة الترتيب">⠿</span>
                      <div class="routine-task-content" data-toggle-rtask="${ph.id}|${t.id}">
                        <span class="custom-check" style="margin-top:2px;">${t.done ? '✓' : ''}</span>
                        <div>
                          <div class="routine-task-title">${escapeHtml(t.text)}</div>
                          <div class="routine-task-meta-row">
                            <button type="button" class="routine-time-btn ${timeStr ? 'has-time' : ''}" data-edit-rtime="${ph.id}|${t.id}" title="تعديل أو تحديد ساعة المهمة (اختياري)">
                              🕒 ${timeStr ? escapeHtml(timeStr) : '+ ساعة'}
                            </button>
                            <button type="button" class="routine-priority-btn ${isEssential ? 'is-essential' : 'is-flexible'}" data-toggle-rprio="${ph.id}|${t.id}" title="اضغطي للتبديل بين أساسي لا يُؤجّل ومرن حسب الطاقة">
                              ${isEssential ? '⭐ أساسي لا يُؤجّل' : '🌿 مرن حسب الطاقة'}
                            </button>
                          </div>
                          ${
                            ironHighlight
                              ? '<div class="mt-4"><span class="badge badge-peach">🩸 اليوم يوم حديد: حبة الحديد على الريق وتأجيل قهوة مايكرو والفطور ساعتين</span></div>'
                              : ''
                          }
                          ${
                            isFasting && t.fastingHint
                              ? `<div class="routine-fasting-hint">🌙 ${escapeHtml(t.fastingHint)}</div>`
                              : ''
                          }
                        </div>
                      </div>
                      <div class="routine-lazy-wrap">
                        ${
                          isRunning
                            ? `<span class="timer-pill" data-rtimer-for="${t.id}">${formatTimer(Math.max(0, routineTimerSeconds))}</span>`
                            : ''
                        }
                        <button type="button" class="btn btn-sm btn-mint btn-lazy-2m" data-lazy-rtask="${ph.id}|${t.id}" title="ابدئي نسخة دقيقتين فقط لتفادي التأجيل">
                          ${isRunning ? '⏹️ إيقاف' : '🐼 نسخة 2 دقيقة'}
                        </button>
                        <button type="button" class="btn btn-sm" data-del-rtask="${ph.id}|${t.id}" title="حذف المهمة">✕</button>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>
          </div>`;
      })
      .join('');

    if ($('#routineProgressBadge')) {
      $('#routineProgressBadge').textContent = `${done} / ${total} منجز`;
    }

    const medList = $('#medicalRemindersList');
    if (medList) {
      const meds = dr.medicalReminders || [];
      const pendingMeds = meds.filter((m) => !m.done).length;
      if ($('#medicalRemindersCountBadge')) {
        $('#medicalRemindersCountBadge').textContent = pendingMeds > 0 ? `${pendingMeds} قيد المتابعة` : '✓ تم إنجاز الكل';
      }
      medList.innerHTML = meds
        .map(
          (m) => `
          <div class="check-item medical-reminder-item ${m.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-med="${m.id}" style="align-items:flex-start;">
              <span class="custom-check" style="margin-top:2px;">${m.done ? '✓' : ''}</span>
              <div>
                <div class="check-text" style="font-weight:700;">${escapeHtml(m.icon || '🩺')} ${escapeHtml(m.text)}</div>
                ${m.note ? `<div class="text-muted" style="font-size:0.78rem; margin-top:2px;">${escapeHtml(m.note)}</div>` : ''}
              </div>
            </div>
            <div class="flex-gap" style="flex-shrink:0;">
              <span class="badge ${m.done ? 'badge-mint' : 'badge-gold'}">${m.done ? 'تم ✓' : 'ثابت 📌'}</span>
              <button type="button" class="btn btn-icon btn-sm" data-edit-med="${m.id}" title="تعديل التذكير">✏️</button>
              <button type="button" class="btn btn-icon btn-sm" data-del-med="${m.id}" title="حذف التذكير">✕</button>
            </div>
          </div>`
        )
        .join('');
    }
  };

  const renderPlanner = () => {
    renderWeeklySchedulePreview();
    renderDailyRoutine();
    const grid = $('#coreGoalsGrid');
    grid.innerHTML = App.state.coreGoals
      .map((g) => {
        const isRunning = App.activeGoalId === g.id && App.activeGoalTimer;
        return `
      <div class="goal-card ${g.done ? 'done' : ''} ${g.workOnly ? 'work-only rest-deferrable' : ''}">
        <div class="goal-card-top">
          <div>
            <strong>${escapeHtml(g.title)}</strong>
            <p class="text-muted" style="margin-top:3px;">${escapeHtml(g.normalDesc)}</p>
          </div>
          <div class="flex-gap" style="flex-shrink:0;">
            <button type="button" class="btn btn-icon btn-sm" data-edit-goal="${g.id}" title="تعديل الهدف">✏️</button>
            <button type="button" class="btn btn-sm ${g.done ? 'btn-mint' : ''}" data-toggle-goal="${g.id}">
              ${g.done ? '✓ أُنجز' : 'إتمام'}
            </button>
          </div>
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
          ${isRunning ? `<span class="timer-pill" data-timer-for="${g.id}">${formatTimer(App.activeGoalSeconds)}</span>` : ''}
        </div>
      </div>`;
      })
      .join('');

    const pct = Math.min(100, App.state.weeklyPoints);
    $('#plannerWeekPct').textContent = `${pct}%`;
    $('#plannerWeekBar').style.width = `${pct}%`;
    $('#plannerVoucherStatus').textContent =
      pct >= 70
        ? '🎁 مبروك! وصلتِ إلى 70%+ وتم فتح قسيمة مكافأة نهاية الأسبوع!'
        : `تبقى ${70 - pct}% للوصول إلى قسيمة مكافأة نهاية الأسبوع 🎁`;

    // Moved Inspiration Tasks for Today
    const movedList = $('#dailyMovedTasksList');
    if (movedList) {
      const tasks = App.state.dailyMovedTasks || [];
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
    $('#winJarList').innerHTML = App.state.wins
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
    if (!App.state.artStudio || typeof App.state.artStudio !== 'object') {
      App.state.artStudio = { warmupsDone: 0, lastChallengeIdx: 0, activeFilter: 'all', projects: [] };
    }
    if (!Array.isArray(App.state.artStudio.projects)) App.state.artStudio.projects = [];
    if (typeof App.state.artStudio.warmupsDone !== 'number') App.state.artStudio.warmupsDone = 0;
    if (typeof App.state.artStudio.lastChallengeIdx !== 'number') App.state.artStudio.lastChallengeIdx = 0;
    if (!App.state.artStudio.activeFilter) App.state.artStudio.activeFilter = 'all';
    return App.state.artStudio;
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
    const latest = App.state.stepScores[App.state.stepScores.length - 1];
    const avg = latest ? Math.round((latest.listening + latest.reading + latest.grammar) / 3) : 0;
    $('#stepAvgScore').textContent = `${avg}%`;
    $('#stepRing').style.strokeDashoffset = 251 - (251 * avg) / 100;

    $('#stepHistoryList').innerHTML = App.state.stepScores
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
    $('#activeCoursesList').innerHTML = App.state.courses.length
      ? App.state.courses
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
    $('#certCountBadge').textContent = `${App.state.certificates.length} شهادة`;
    $('#certificatesVault').innerHTML = App.state.certificates.length
      ? App.state.certificates
          .map(
            (cert) => `
      <div class="glass-card-inner" style="min-width:210px; border-color:var(--gold);">
        <strong>🎓 ${escapeHtml(cert.name)}</strong>
        <div class="text-muted mt-8">${escapeHtml(cert.platform)} • ${cert.completedDate}</div>
      </div>`
          )
          .join('')
      : '<span class="text-muted">ستظهر شهاداتك المكتملة هنا تلقائياً عند الوصول إلى 100%.</span>';

    // Career Path & Future Job Prep
    if (!App.state.careerPath || typeof App.state.careerPath !== 'object') {
      App.state.careerPath = defaultState().careerPath;
    }
    const cp = App.state.careerPath;
    if (!Array.isArray(cp.skills)) cp.skills = [];
    const roleInput = $('#careerTargetRoleInput');
    if (roleInput && document.activeElement !== roleInput) {
      roleInput.value = cp.targetRole || '';
    }
    if ($('#careerSavedRoleHint')) {
      $('#careerSavedRoleHint').innerHTML = cp.targetRole
        ? `🎯 المسار المحفوظ: <strong class="text-gold">${escapeHtml(cp.targetRole)}</strong>`
        : 'لم يتم تحديد المسار المستهدف بعد';
    }
    const doneSkills = cp.skills.filter((s) => s.done).length;
    if ($('#careerSkillsBadge')) {
      $('#careerSkillsBadge').textContent = `${doneSkills} / ${cp.skills.length} مهارة`;
    }
    const learnCount = Number(cp.learningStepsCount) || 0;
    if ($('#careerLearningBadge')) {
      $('#careerLearningBadge').textContent = `🐼 خطوات التعلم: ${learnCount}`;
    }
    const learnedToday = cp.lastLearningDate === todayISO();
    if ($('#careerLearnTodayStatus')) {
      $('#careerLearnTodayStatus').textContent = learnedToday
        ? '✓ أنجزتِ خطوة التعلم 15 دقيقة اليوم — فخورة بكِ! ✨'
        : '15 دقيقة فقط تصنع فرقاً كبيراً ✨';
    }
    if ($('#careerLearnStepBtn')) {
      $('#careerLearnStepBtn').classList.toggle('btn-gold', learnedToday);
      $('#careerLearnStepBtn').classList.toggle('btn-mint', !learnedToday);
    }
    if ($('#careerSkillsList')) {
      $('#careerSkillsList').innerHTML = cp.skills.length
        ? cp.skills
            .map(
              (sk) => `
          <div class="check-item ${sk.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-career-skill="${sk.id}">
              <span class="custom-check">${sk.done ? '✓' : ''}</span>
              <span>${escapeHtml(sk.text)}</span>
            </div>
            <button type="button" class="btn btn-sm" data-del-career-skill="${sk.id}" title="حذف المهارة">✕</button>
          </div>`
            )
            .join('')
        : '<p class="text-muted">أضيفي أهم مهارات أو متطلبات وظيفتكِ المستقبلية لمتابعتها خطوة بخطوة 💼</p>';
    }

    // =========================================================================
    // Academy & Development Tracks Hub (v56)
    // =========================================================================
    const ensureStudyState = () => {
      const defStudy = defaultState().study;
      if (!App.state.study || typeof App.state.study !== 'object' || Array.isArray(App.state.study)) {
        App.state.study = JSON.parse(JSON.stringify(defStudy));
      }
      const st = App.state.study;
      if (!['all', 'languages', 'momStore', 'certificates', 'general'].includes(st.activeTrack)) {
        st.activeTrack = 'all';
      }
      if (!['languages', 'momStore', 'certificates', 'general'].includes(st.weeklyFocusTrack)) {
        st.weeklyFocusTrack = 'languages';
      }
      if (!st.tracks || typeof st.tracks !== 'object') {
        st.tracks = JSON.parse(JSON.stringify(defStudy.tracks));
      }
      if (!Array.isArray(st.languageSkills) || !st.languageSkills.length) {
        st.languageSkills = JSON.parse(JSON.stringify(defStudy.languageSkills));
      }
      if (!Array.isArray(st.momStoreTasks)) {
        st.momStoreTasks = Array.isArray(App.state.momStoreTasks) && App.state.momStoreTasks.length
          ? App.state.momStoreTasks
          : JSON.parse(JSON.stringify(defStudy.momStoreTasks));
      }
      // Keep legacy reference synchronized
      App.state.momStoreTasks = st.momStoreTasks;
      if (!Array.isArray(st.coursesList)) {
        st.coursesList = [];
      }
      if (typeof st.coursesTrackFilter !== 'string') st.coursesTrackFilter = 'all';
      if (typeof st.coursesStageFilter !== 'string') st.coursesStageFilter = 'all';
      if (typeof st.momStoreCategoryFilter !== 'string') st.momStoreCategoryFilter = 'all';
      return st;
    };

    const STUDY_TRACK_META = {
      all: {
        icon: '✨',
        label: 'جميع المسارات',
        desc: 'تعرضين جميع المسارات معاً — اختاري مساراً محدداً للتركيز الهادئ، أو عيّني ⭐ مسار التركيز لهذا الأسبوع.'
      },
      languages: {
        icon: '🌍',
        label: 'اللغات وتفعيل الممارسة',
        desc: 'التركيز على ردم الفجوة بين الاستيعاب (الاستماع/القراءة القوية) والإنتاج (التحدث والكتابة) في الإنجليزية (STEP)، التركية، وأي لغة مستقبلية 🗣️'
      },
      momStore: {
        icon: '🛍️🕯️',
        label: 'متجر أوراد البنفسج — متجر أمي',
        desc: 'موقع AWRAD VIOLET مبرمج وجاهز بالكامل — التركيز الآن على تعبئة الكتالوج، جرد القوالب والخامات، التصوير، السوشيال ميديا، والإطلاق 🚀'
      },
      certificates: {
        icon: '📊🏆',
        label: 'الاختبارات المهنية والشهادات',
        desc: 'التحضير المنظم لاختبار القدرات المعرفية (لفظي، كمي، استدلالي، مكاني)، PMP، Power BI & Python، شهادات هدف، ودورات Coursera 💼'
      },
      general: {
        icon: '✨',
        label: 'دوراتي الحرة واهتمامات متجددة',
        desc: 'مساحة مرنة تماماً لإضافة أي دورة حرة تعجبكِ في أي وقت بدون قيود مسار أو التزام مسبق — تعلّمي على راحتكِ وبشغف 🌱'
      }
    };

    const COURSE_STAGE_META = {
      audit: { label: '📚 مرحلة التعلم والمشاهدة', badge: 'badge-sky' },
      trial7: { label: '⚡ أسبوع التجربة المجانية 7 أيام', badge: 'badge-peach' },
      hadaf_exam: { label: '🏛️ التحضير لاختبار شهادة مدعومة من هدف', badge: 'badge-gold' },
      exam_prep: { label: '🧠 التحضير لاختبار قياس', badge: 'badge-gold' },
      free_flow: { label: '🌱 تعلم حر بدون ضغط', badge: 'badge-mint' },
      completed: { label: '🎓 مكتملة ومجتازة بنجاح', badge: 'badge-mint' }
    };

    // v63: Progressive Career & Development Roadmap (`careerRoadmap`)
    const CAREER_ROADMAP_PHASES = [
      {
        num: 'المرحلة 1',
        badge: 'الآن — أثر فوري في متجر أوراد البنفسج',
        badgeCls: 'badge-peach',
        items: [
          {
            title: '📸 التصوير والمحتوى البصري (Reels & Canva)',
            desc: 'تصوير المنتجات ومونتاج مقاطع قصيرة للتسويق وإبراز هوية المتجر.'
          },
          {
            title: '📊 تنظيم تكاليف ومبيعات المتجر بـ Excel',
            desc: 'حساب التكلفة الفعلية (COGS) وهوامش الربح والتسعير الذكي.'
          }
        ]
      },
      {
        num: 'المرحلة 2',
        badge: 'التحليل والبيانات — ربط المتجر والاقتصاد التطبيقي الزراعي',
        badgeCls: 'badge-sky',
        items: [
          {
            title: '📈 Power BI & SQL',
            desc: 'بناء لوحات مؤشرات لمبيعات المتجر وبيانات القطاع الاقتصادي والغذائي.'
          },
          {
            title: '🐍 Python لتحليل البيانات',
            desc: 'أتمتة التقارير والتحليل المتقدم للبيانات.'
          }
        ]
      },
      {
        num: 'المرحلة 3',
        badge: 'القيادة، الشهادات، والاختبارات الحكومية/المهنية',
        badgeCls: 'badge-gold',
        items: [
          {
            title: '🏆 إدارة المشاريع (PMP) + 🏛️ دعم الشهادات المهنية في هدف',
            desc: 'الاستفادة من برنامج دعم هدف لاسترداد رسوم الشهادات المهنية المعتمدة.'
          },
          {
            title: '🧠 اختبار القدرات المعرفية + 🌍 اللغات (STEP، الإنجليزية، التركية)',
            desc: 'رفع نقاط المفاضلة في جدارات والجهات الحكومية وشبه الحكومية.'
          }
        ]
      }
    ];

    const roadmapGrid = $('#careerRoadmapGrid');
    if (roadmapGrid) {
      roadmapGrid.innerHTML = CAREER_ROADMAP_PHASES.map(
        (ph) => `
        <div class="glass-card-inner cr-phase-card">
          <div class="flex-between mb-8" style="gap:6px; flex-wrap:wrap;">
            <strong style="font-size:0.95rem;">🧭 ${escapeHtml(ph.num)}</strong>
            <span class="badge ${ph.badgeCls}">${escapeHtml(ph.badge)}</span>
          </div>
          <div class="cr-phase-items">
            ${ph.items
              .map(
                (it) => `
              <div class="cr-phase-item">
                <strong style="font-size:0.86rem; display:block;">${escapeHtml(it.title)}</strong>
                <span class="text-muted" style="font-size:0.78rem;">${escapeHtml(it.desc)}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>`
      ).join('');
    }

    const inferMomAxis = (task) => {
      if (task && task.axis && ['catalog', 'molds', 'photo', 'social', 'launch'].includes(task.axis)) {
        return task.axis;
      }
      const txt = `${(task && task.category) || ''} ${(task && task.text) || ''}`;
      if (/قوالب|خامات|وصف|سيليكون|صويا|فتائل|مخزون|الورشة/.test(txt)) return 'molds';
      if (/تصوير|ريلز|إعلان|كرت|بوستر|ads-studio|بصري/.test(txt)) return 'photo';
      if (/سوشيال|إنستقرام|تيك توك|سناب|واتساب|بايو|هايلايت|إبداعاتنا/.test(txt)) return 'social';
      if (/إطلاق|تجريبي|test-store|وثيقة|الآيبان|آيبان|شحن|تغليف/.test(txt)) return 'launch';
      return 'catalog';
    };

    const parseTaskMinutes = (task) => {
      if (task && Number(task.minutes) > 0) return Number(task.minutes);
      const src = `${(task && task.dayOrTime) || ''} ${(task && task.text) || ''}`;
      const match = src.match(/(\d+)\s*(?:د|دقيقة|دقائق)/);
      return match ? Math.max(1, parseInt(match[1], 10)) : 0;
    };

    const studyState = ensureStudyState();

    // 1. Track Switcher & Weekly Focus Render
    const focusTrackInfo = STUDY_TRACK_META[studyState.weeklyFocusTrack] || STUDY_TRACK_META.languages;
    if ($('#weeklyFocusTrackBadge')) {
      $('#weeklyFocusTrackBadge').textContent = `⭐ مسار التركيز لهذا الأسبوع: ${focusTrackInfo.icon} ${focusTrackInfo.label}`;
    }
    if ($('#setWeeklyFocusTrackBtn')) {
      const btn = $('#setWeeklyFocusTrackBtn');
      if (studyState.activeTrack === 'all') {
        btn.textContent = '⭐ اختاري مساراً لتعيينه كتركيز الأسبوع';
        btn.classList.remove('btn-mint');
        btn.classList.add('btn-gold');
      } else if (studyState.activeTrack === studyState.weeklyFocusTrack) {
        btn.textContent = '⭐ هذا هو مسار التركيز لهذا الأسبوع ✓';
        btn.classList.remove('btn-gold');
        btn.classList.add('btn-mint');
      } else {
        btn.textContent = '⭐ تعيين هذا المسار كمسار التركيز لهذا الأسبوع';
        btn.classList.remove('btn-mint');
        btn.classList.add('btn-gold');
      }
    }
    $$('[data-study-track-btn]').forEach((btn) => {
      const t = btn.dataset.studyTrackBtn;
      const isActive = t === studyState.activeTrack;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.classList.toggle('is-weekly-focus', t === studyState.weeklyFocusTrack);
    });
    if ($('#studyTrackDescStrip')) {
      const activeMeta = STUDY_TRACK_META[studyState.activeTrack] || STUDY_TRACK_META.all;
      $('#studyTrackDescStrip').innerHTML = `<span>${activeMeta.icon} <strong>${escapeHtml(activeMeta.label)}:</strong> ${escapeHtml(activeMeta.desc)}</span>`;
    }
    $$('#studyBentoGrid > [data-study-track]').forEach((card) => {
      const cardTrack = card.dataset.studyTrack;
      const visible =
        studyState.activeTrack === 'all' ||
        cardTrack === 'all-tracks' ||
        cardTrack === studyState.activeTrack;
      card.classList.toggle('study-card-hidden', !visible);
    });

    // 2. Active Language Practice Lab Render
    const langs = studyState.languageSkills || [];
    if ($('#activeLangCountBadge')) {
      $('#activeLangCountBadge').textContent = `${langs.length} ${langs.length === 1 ? 'لغة' : langs.length === 2 ? 'لغتان' : 'لغات'}`;
    }
    if ($('#langAiCoachSelect')) {
      const prevSel = $('#langAiCoachSelect').value;
      $('#langAiCoachSelect').innerHTML = langs
        .map((l) => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.flag || '🌐')} ${escapeHtml(l.name)}</option>`)
        .join('');
      if (prevSel && langs.some((l) => String(l.id) === String(prevSel))) {
        $('#langAiCoachSelect').value = prevSel;
      }
    }
    if ($('#activeLangSkillsList')) {
      const skillMeta = [
        { key: 'listening', label: '🎧 استماع' },
        { key: 'reading', label: '📖 قراءة' },
        { key: 'speaking', label: '🗣️ تحدث' },
        { key: 'writing', label: '✍️ كتابة' }
      ];
      $('#activeLangSkillsList').innerHTML = langs
        .map((lang) => {
          const isBuiltIn = lang.id === 'lang-en' || lang.id === 'lang-tr';
          const skills = lang.skills || { listening: 50, reading: 50, speaking: 35, writing: 35 };
          const tasks = Array.isArray(lang.tasks) ? lang.tasks : [];
          return `
        <div class="study-lang-card">
          <div class="study-lang-head">
            <div>
              <strong>${escapeHtml(lang.flag || '🌐')} ${escapeHtml(lang.name)}</strong>
              <span class="badge badge-plum" style="margin-right:6px;">${escapeHtml(lang.focus || 'تفعيل المهارات')}</span>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-sky" data-lang-ai-practice="${escapeHtml(lang.id)}" title="فتح محادثة تفاعلية مع Google AI Mode">🤖 تمرين AI</button>
              ${!isBuiltIn ? `<button type="button" class="btn btn-sm" data-del-custom-lang="${escapeHtml(lang.id)}" title="حذف اللغة">✕</button>` : ''}
            </div>
          </div>

          <div class="study-lang-skills-grid">
            ${skillMeta
              .map((sm) => {
                const val = Math.max(0, Math.min(100, Number(skills[sm.key]) || 0));
                return `
              <div class="study-skill-meter">
                <div class="study-skill-meter-top">
                  <span>${sm.label}: <strong>${val}%</strong></span>
                  <span class="study-skill-step-btns">
                    <button type="button" class="study-skill-mini-btn" data-lang-skill-step="${escapeHtml(lang.id)}" data-skill-key="${sm.key}" data-delta="-5" title="تقليل 5%">-</button>
                    <button type="button" class="study-skill-mini-btn" data-lang-skill-step="${escapeHtml(lang.id)}" data-skill-key="${sm.key}" data-delta="5" title="زيادة 5%">+</button>
                  </span>
                </div>
                <div class="progress-track" style="height:6px; margin:0;"><div class="progress-fill" style="width:${val}%"></div></div>
              </div>`;
              })
              .join('')}
          </div>

          <div class="check-list">
            ${tasks
              .map(
                (t) => `
              <div class="check-item ${t.done ? 'checked' : ''}">
                <div class="check-left" data-toggle-lang-task="${escapeHtml(lang.id)}" data-lang-task-id="${escapeHtml(t.id)}">
                  <span class="custom-check">${t.done ? '✓' : ''}</span>
                  <span>${escapeHtml(t.text)}</span>
                </div>
                <div class="flex-gap" style="flex-shrink:0;">
                  ${t.minutes ? `<button type="button" class="btn btn-sm btn-mint" data-start-study-timer="${escapeHtml(t.text)}" data-timer-min="${Number(t.minutes)}" title="بدء مؤقت ${Number(t.minutes)} دقيقة">⏱️ ${Number(t.minutes)} د</button>` : ''}
                  <button type="button" class="btn btn-sm" data-del-lang-task="${escapeHtml(lang.id)}" data-lang-task-id="${escapeHtml(t.id)}" title="حذف">✕</button>
                </div>
              </div>`
              )
              .join('')}
          </div>

          <div class="form-row mt-8">
            <input type="text" data-lang-task-input="${escapeHtml(lang.id)}" placeholder="أضيفي مهمة ممارسة قصيرة لـ ${escapeHtml(lang.name)}..." />
            <button type="button" class="btn btn-sm btn-gold" style="flex:0 0 auto;" data-add-lang-task="${escapeHtml(lang.id)}">+ مهمة</button>
          </div>
        </div>`;
        })
        .join('');
    }

    // 3. Courses, Certifications & Free Learning Plan Render
    const allCoursesPlan = studyState.coursesList || [];
    const doneCoursesCount = allCoursesPlan.filter((c) => c.strategyStage === 'completed' || Number(c.progress) >= 100).length;
    if ($('#coursesPlanCountBadge')) {
      $('#coursesPlanCountBadge').textContent = `${allCoursesPlan.length} دورة • ${doneCoursesCount} مكتملة`;
    }
    $$('[data-cp-track-filter]').forEach((btn) => {
      btn.classList.toggle('active-filter', btn.dataset.cpTrackFilter === studyState.coursesTrackFilter);
    });
    if ($('#coursesStageFilterSelect')) {
      $('#coursesStageFilterSelect').value = studyState.coursesStageFilter || 'all';
    }
    if ($('#coursesPlanList')) {
      const filteredCourses = allCoursesPlan.filter((c) => {
        const trackOk = studyState.coursesTrackFilter === 'all' || c.track === studyState.coursesTrackFilter;
        const stageOk = studyState.coursesStageFilter === 'all' || c.strategyStage === studyState.coursesStageFilter;
        return trackOk && stageOk;
      });

      $('#coursesPlanList').innerHTML = filteredCourses.length
        ? filteredCourses
            .map((c) => {
              const trackMeta = STUDY_TRACK_META[c.track] || STUDY_TRACK_META.general;
              const stageMeta = COURSE_STAGE_META[c.strategyStage] || COURSE_STAGE_META.free_flow;
              const prog = Math.max(0, Math.min(100, Number(c.progress) || 0));
              const isDone = c.strategyStage === 'completed' || prog >= 100;

              let trialAlertHtml = '';
              if (c.strategyStage === 'trial7') {
                if (c.trialStartDate) {
                  const startMs = new Date(`${c.trialStartDate}T00:00:00`).getTime();
                  const todayMs = new Date(`${todayISO()}T00:00:00`).getTime();
                  const elapsedDays = Number.isNaN(startMs) ? 0 : Math.floor((todayMs - startMs) / 86400000);
                  const remaining = 7 - elapsedDays;
                  if (remaining > 2) {
                    trialAlertHtml = `<div class="study-trial-alert">⚡ عدّاد التجربة المجانية (7 أيام): متبقي <strong>${remaining} أيام</strong> (بدأت ${escapeHtml(c.trialStartDate)})</div>`;
                  } else if (remaining > 0) {
                    trialAlertHtml = `<div class="study-trial-alert is-urgent">⚠️ تنبيه عاجل: متبقي <strong>${remaining} ${remaining === 1 ? 'يوم واحد' : 'يومان'}</strong> فقط قبل انتهاء أسبوع التجربة المجانية — احرصي على اجتياز الاختبارات وإلغاء التجديد!</div>`;
                  } else if (remaining === 0) {
                    trialAlertHtml = `<div class="study-trial-alert is-urgent">🚨 اليوم هو اليوم الأخير في أسبوع التجربة المجانية (7 أيام)!</div>`;
                  } else {
                    trialAlertHtml = `<div class="study-trial-alert is-urgent">⏰ انتهت مدة الـ 7 أيام للتجربة المجانية (منذ ${Math.abs(remaining)} يوم) — تحققي من حالة الاشتراك.</div>`;
                  }
                } else {
                  trialAlertHtml = `
                  <div class="study-trial-alert">
                    <span>⚡ أسبوع التجربة 7 أيام — حدّدي تاريخ البدء لتفعيل العدّاد التنازلي:</span>
                    <input type="date" data-cp-trial-date="${escapeHtml(c.id)}" style="margin-top:6px; max-width:170px;" />
                  </div>`;
                }
              }

              const safeUrl = c.url && /^https?:\/\//i.test(c.url.trim()) ? c.url.trim() : '';

              return `
          <div class="study-course-card ${isDone ? 'is-completed' : ''}">
            <div class="study-course-head">
              <div>
                <div class="study-course-title">${isDone ? '🎓 ' : '📘 '}${escapeHtml(c.title)}</div>
                <div class="study-course-badges">
                  <span class="cleaning-meta-pill">${trackMeta.icon} ${escapeHtml(trackMeta.label)}</span>
                  <span class="cleaning-meta-pill">🏛️ ${escapeHtml(c.platform || 'أخرى')}</span>
                  ${c.duration ? `<span class="cleaning-meta-pill">⏱️ ${escapeHtml(c.duration)}</span>` : ''}
                </div>
              </div>
              <span class="badge ${stageMeta.badge}">${prog}%</span>
            </div>

            ${trialAlertHtml}

            <div class="study-course-stage-row">
              <select data-cp-stage-change="${escapeHtml(c.id)}" aria-label="تحديث استراتيجية الدورة">
                <option value="audit" ${c.strategyStage === 'audit' ? 'selected' : ''}>📚 مرحلة التعلم والمشاهدة</option>
                <option value="trial7" ${c.strategyStage === 'trial7' ? 'selected' : ''}>⚡ أسبوع التجربة المجانية 7 أيام</option>
                <option value="hadaf_exam" ${c.strategyStage === 'hadaf_exam' ? 'selected' : ''}>🏛️ التحضير لاختبار شهادة مدعومة من هدف</option>
                <option value="exam_prep" ${c.strategyStage === 'exam_prep' ? 'selected' : ''}>🧠 التحضير لاختبار قياس</option>
                <option value="free_flow" ${c.strategyStage === 'free_flow' ? 'selected' : ''}>🌱 تعلم حر بدون ضغط</option>
                <option value="completed" ${c.strategyStage === 'completed' ? 'selected' : ''}>🎓 مكتملة ومجتازة بنجاح</option>
              </select>
            </div>

            <div class="study-course-progress-row">
              <button type="button" class="btn btn-sm" data-cp-prog="${escapeHtml(c.id)}" data-delta="-10" title="تقليل التقدم 10%">-10%</button>
              <div class="progress-track"><div class="progress-fill" style="width:${prog}%"></div></div>
              <button type="button" class="btn btn-sm btn-mint" data-cp-prog="${escapeHtml(c.id)}" data-delta="10" title="زيادة التقدم 10%">+10%</button>
            </div>

            <div class="study-course-actions">
              <div class="study-course-actions-group">
                <button type="button" class="btn btn-sm btn-primary" data-start-study-timer="📚 ${escapeHtml(c.title)}" data-timer-min="20">⏱️ بدء جلسة دراسة 20 د</button>
                ${safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-sky">🔗 فتح الدورة</a>` : ''}
              </div>
              <button type="button" class="btn btn-sm" data-del-cp="${escapeHtml(c.id)}" title="حذف الدورة">🗑️</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted" style="grid-column:1/-1;">لا توجد دورات مطابقة للتصفية الحالية — أضيفي أول دورة أو اختبار باستخدام الكبسولات السريعة أو النموذج أعلاه 🎓✨</p>';
    }

    // 4. Awrad Violet — Mom's Store Assistance Schedule (5 Operational Axes)
    const mTasks = studyState.momStoreTasks || [];
    const mDone = mTasks.filter((t) => t.done).length;
    if ($('#momStoreCountBadge')) {
      $('#momStoreCountBadge').textContent = `${mDone} / ${mTasks.length} منجز`;
    }
    const activeMomAxis = studyState.momStoreCategoryFilter || 'all';
    $$('[data-mom-axis-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.momAxisFilter === activeMomAxis);
    });
    const visibleMomTasks = activeMomAxis === 'all'
      ? mTasks
      : mTasks.filter((mt) => inferMomAxis(mt) === activeMomAxis);
    if ($('#momStoreTasksList')) {
      $('#momStoreTasksList').innerHTML = visibleMomTasks.length
        ? visibleMomTasks
            .map((mt) => {
              const mins = parseTaskMinutes(mt);
              return `
          <div class="check-item ${mt.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-mom-task="${escapeHtml(mt.id)}" style="align-items:flex-start;">
              <span class="custom-check" style="margin-top:2px;">${mt.done ? '✓' : ''}</span>
              <div>
                <div style="font-weight:600;">${escapeHtml(mt.text)}</div>
                <div class="cleaning-task-meta">
                  ${mt.category ? `<span class="cleaning-meta-pill">${escapeHtml(mt.category)}</span>` : ''}
                  ${mt.dayOrTime ? `<span class="cleaning-meta-pill">🗓️ ${escapeHtml(mt.dayOrTime)}</span>` : ''}
                </div>
              </div>
            </div>
            <div class="flex-gap" style="flex-shrink:0;">
              ${mins > 0 ? `<button type="button" class="btn btn-sm btn-mint" data-start-study-timer="${escapeHtml(mt.text)}" data-timer-min="${mins}" title="بدء مؤقت ${mins} دقيقة">⏱️ ${mins} د</button>` : ''}
              <button type="button" class="btn btn-sm" data-del-mom-task="${escapeHtml(mt.id)}" title="حذف المهمة">✕</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted">لا توجد مهام ضمن هذا المحور حالياً — أضيفي مهمة جديدة أو اختاري «✨ كل المحاور» 🛍️🕯️</p>';
    }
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
    if (!App.state.spiritual || typeof App.state.spiritual !== 'object') {
      App.state.spiritual = { jafariOffset: -1, jafariDefaultMigrated: true, tasbihDate: '', tasbihCount: 0, readerFontRem: 1.18 };
    }
    if (!App.state.spiritual.jafariDefaultMigrated) {
      if (App.state.spiritual.jafariOffset === 0 || App.state.spiritual.jafariOffset === undefined || App.state.spiritual.jafariOffset === null) {
        App.state.spiritual.jafariOffset = -1;
      }
      App.state.spiritual.jafariDefaultMigrated = true;
    }
    const today = todayISO();
    if (App.state.spiritual.tasbihDate !== today) {
      App.state.spiritual.tasbihDate = today;
      App.state.spiritual.tasbihCount = 0;
    }
    if (!Array.isArray(App.state.husbandDays)) App.state.husbandDays = [5, 6];
    if (!Array.isArray(App.state.smartTasks)) App.state.smartTasks = [];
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
    contentEl.style.fontSize = `${App.state.spiritual.readerFontRem || 1.18}rem`;
    openModal('spiritualReaderModal');
  };

  const renderSpiritualAndDates = () => {
    if (!window.AuraSpiritual) return;
    ensureSpiritualState();

    const now = new Date();
    const rawOffset = parseInt(App.state.spiritual.jafariOffset, 10);
    const offset = Number.isNaN(rawOffset) ? -1 : rawOffset;
    const bundle = window.AuraSpiritual.getDailyBundle(now, offset);
    currentSpiritualBundle = bundle;

    // 1. Unified Single-Line Header Dates (Gregorian + Umm al-Qura + Ja'fari)
    const gregEl = $('#gregorianDateHeader') || $('#headerGregDate');
    const uqEl = $('#ummAlQuraDate') || $('#headerUmmAlQuraDate');
    const jafEl = $('#jafariDate') || $('#headerJafariDate');
    const jafWrap = $('#jafariDateWrap');
    const offEl = $('#jafariOffsetBadge');
    if (gregEl) gregEl.textContent = bundle.gregorian.full;
    if (uqEl) uqEl.textContent = `${bundle.ummAlQura.weekday}، ${bundle.ummAlQura.formatted}`;
    if (jafEl) jafEl.textContent = bundle.jafari.formatted;
    if (offEl) offEl.textContent = offset > 0 ? `+${offset}` : String(offset);

    // 1.5 Compact Lunar Indicator (#moonScorpioBadge) with Tooltip Advice
    const moonBadgeEl = $('#moonScorpioBadge');
    if (moonBadgeEl && bundle.lunarAlerts) {
      const alerts = Array.isArray(bundle.lunarAlerts.alerts) ? bundle.lunarAlerts.alerts : [];
      if (alerts.length) {
        const scorpioAlert = alerts.find((a) => String(a.shortLabel || '').includes('العقرب') || a.key === 'scorpio');
        const primary = scorpioAlert || alerts[0];
        const allLabels = alerts.map((a) => a.shortLabel).join(' • ');
        const allAdvice = alerts.map((a) => a.advice).filter(Boolean).join(' — ');
        moonBadgeEl.textContent = allLabels;
        moonBadgeEl.className = `udb-item udb-lunar lunar-tone-${primary.tone || 'warn'}`;
        moonBadgeEl.setAttribute('data-tooltip', allAdvice || primary.shortLabel);
      } else {
        moonBadgeEl.textContent = '✨ يوم هادئ فلكياً';
        moonBadgeEl.className = 'udb-item udb-lunar lunar-tone-calm';
        moonBadgeEl.setAttribute('data-tooltip', 'اليوم ليس من الأيام البيض ولا القمر في العقرب ولا أيام النحس');
      }
    }

    // Legacy fallback if #jafariLunarIndicators exists
    const lunarEl = $('#jafariLunarIndicators');
    if (lunarEl && bundle.lunarAlerts) {
      const alerts = Array.isArray(bundle.lunarAlerts.alerts) ? bundle.lunarAlerts.alerts : [];
      if (alerts.length) {
        lunarEl.innerHTML = alerts
          .map(
            (a) =>
              `<span class="lunar-indicator-pill lunar-tone-${a.tone}" title="${escapeHtml(a.advice)}">${escapeHtml(a.shortLabel)}</span>`
          )
          .join('');
      } else {
        lunarEl.innerHTML =
          '<span class="lunar-indicator-pill lunar-tone-calm" title="اليوم ليس من الأيام البيض ولا القمر في العقرب ولا أيام النحس">✨ يوم هادئ فلكياً</span>';
      }
    }

    // 2. Occasion Visual State (joy | mourning | special | normal) + Birthday Priority
    const occ = bundle.occasion || { type: 'normal' };
    const profile = App.state.profile || {};
    let isBirthdayToday = false;
    let birthdayAge = null;
    if (profile.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(profile.birthDate)) {
      const [by, bm, bd] = profile.birthDate.split('-').map(Number);
      if (bm === now.getMonth() + 1 && bd === now.getDate()) {
        isBirthdayToday = true;
        birthdayAge = Math.max(0, now.getFullYear() - by);
      }
    }

    // Mourning overrides birthday celebration & frost snow
    let effectiveMood = occ.type || 'normal';
    if (effectiveMood !== 'mourning' && isBirthdayToday) {
      effectiveMood = 'joy';
    }
    document.documentElement.setAttribute('data-occasion-mood', effectiveMood);

    // Golden Birthday Greeting Card in Overview (only when NOT mourning)
    const bdayCard = $('#overviewBirthdayCard');
    if (bdayCard) {
      const showBday = isBirthdayToday && occ.type !== 'mourning';
      bdayCard.classList.toggle('hidden', !showBday);
      if (showBday && $('#overviewBirthdayMsg')) {
        $('#overviewBirthdayMsg').textContent = birthdayAge
          ? `كل عام وأنتِ بألف خير وصحة وسعادة 🎂✨ عامكِ الـ ${birthdayAge} مليء بالسلام والإنجاز والبركة بإذن الله 💛`
          : 'كل عام وأنتِ بألف خير وصحة وسعادة 🎂✨ عام جديد مليء بالسلام والإنجاز والبركة بإذن الله 💛';
      }
    }

    // Update Ja'fari date tooltip with today's religious occasion (compact header)
    if (jafWrap) {
      const deedsArr = Array.isArray(occ.deeds) ? occ.deeds : [];
      const hasFastingDeed = Boolean(occ.isWhiteDay) || deedsArr.some((d) => String(d).includes('صيام'));
      let occTip = '🕌 هجري شرعي جعفري • يوم هادئ ومبارك';
      if (occ.type === 'joy') {
        occTip = `🎊 ${occ.title || 'مناسبة سعيدة'}${occ.message ? ` — ${occ.message}` : ''}`;
      } else if (occ.type === 'mourning') {
        occTip = `🏴 ${occ.title || 'ذكرى عزاء ومواساة'}${occ.message ? ` — ${occ.message}` : ''}`;
      } else if (hasFastingDeed) {
        occTip = `🌕 ${occ.title || `الأيام البيض (${bundle.jafari.day} ${bundle.jafari.monthName})`} — مستحب الصيام 🌿`;
      } else if (occ.type === 'special' && occ.title) {
        occTip = `🌿 ${occ.title}${occ.message ? ` — ${occ.message}` : ''}`;
      }
      jafWrap.setAttribute('data-tooltip', occTip);
      jafWrap.setAttribute('data-occasion-tone', occ.type || 'normal');
    }

    // Update Daily Religious Occasion Card if present
    const headerOccCard = $('#headerOccasionCard');
    if (headerOccCard) {
      const hIconEl = $('#headerOccasionIcon');
      const hTitleEl = $('#headerOccasionTitle');
      const hToneEl = $('#headerOccasionToneBadge');
      const hMsgEl = $('#headerOccasionMsg');

      const deedsArr = Array.isArray(occ.deeds) ? occ.deeds : [];
      const hasFastingDeed = Boolean(occ.isWhiteDay) || deedsArr.some((d) => String(d).includes('صيام'));

      let toneKey = 'normal';
      let toneLabel = '🕌 يوم عادي';
      let iconText = '🕌';
      let titleText = 'لا توجد مناسبة دينية خاصة اليوم';
      let msgText = '';

      if (occ.type === 'joy') {
        toneKey = 'joy';
        toneLabel = hasFastingDeed ? '🎊 فرح • 🌿 مستحب الصيام' : '🎊 فرح';
        iconText = '🎊';
        titleText = occ.title || 'مناسبة سعيدة';
        msgText = occ.message || '';
      } else if (occ.type === 'mourning') {
        toneKey = 'mourning';
        toneLabel = occ.isWhiteDay ? '🏴 عزاء • 🌿 مستحب الصيام' : '🏴 عزاء';
        iconText = '🏴';
        titleText = occ.title || 'ذكرى عزاء ومواساة';
        msgText = occ.message || '';
      } else if (hasFastingDeed) {
        toneKey = 'fasting';
        toneLabel = '🌿 مستحب الصيام';
        iconText = '🌕';
        titleText = occ.title || `الأيام البيض (${bundle.jafari.day} ${bundle.jafari.monthName})`;
        msgText = occ.message || 'يُستحب صيام هذا اليوم والإكثار من الذكر والصدقة 🌿';
      } else if (occ.type === 'special' && occ.title) {
        toneKey = 'special';
        toneLabel = '🌿 يوم مبارك';
        iconText = '🌿';
        titleText = occ.title;
        msgText = occ.message || '';
      }

      headerOccCard.setAttribute('data-occasion-tone', toneKey);
      if (hIconEl) hIconEl.textContent = iconText;
      if (hTitleEl) hTitleEl.textContent = titleText;
      if (hToneEl) hToneEl.textContent = toneLabel;
      if (hMsgEl) hMsgEl.textContent = msgText;
    }

    if (App.applyAtmosphere) App.applyAtmosphere();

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
    const count = App.state.spiritual.tasbihCount || 0;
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
    const husbandSet = new Set((App.state.husbandDays || [5, 6]).map(Number));
    let candidates = [0, 1, 2, 3, 4].filter((d) => !husbandSet.has(d));
    if (!candidates.length) candidates = [0, 1, 2, 3, 4];

    const loads = {};
    candidates.forEach((d) => {
      let score = 0;
      // 1. Existing rooms cleaning tasks on day d
      const roomDay = (App.state.roomsSchedule || []).find((r) => Number(r.dayIndex) === d);
      if (roomDay && Array.isArray(roomDay.tasks)) {
        score += roomDay.tasks.length;
      }
      // 2. Existing weekly / smart tasks scheduled on day d
      (App.state.smartTasks || []).forEach((t) => {
        if ((t.recurrence === 'weekly' || t.recurrence === 'smart') && Number(t.weekDay) === d) {
          score += 1;
        }
      });
      // 3. Upcoming appointments within next 7 days falling on weekday d
      ((App.state.fitness && App.state.fitness.appointments) || []).forEach((a) => {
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

  const isSmartTaskDueOnDate = (task, targetDate = new Date()) => {
    const y = targetDate.getFullYear();
    const m = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    const targetStr = `${y}-${m}-${day}`;
    const dow = targetDate.getDay();
    const dom = targetDate.getDate();

    switch (task.recurrence) {
      case 'daily':
        return true;
      case 'every2days': {
        if (!task.startDate) return true;
        const start = new Date(task.startDate + 'T00:00:00');
        const cur = new Date(targetStr + 'T00:00:00');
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
        if (doneAny && !(task.completedDates && task.completedDates[targetStr])) return false;
        if (targetStr === todayISO()) {
          return !task.startDate || task.startDate <= targetStr;
        }
        return task.startDate === targetStr;
      }
    }
  };

  let selectedWeeklyPreviewDay = new Date().getDay();

  const renderWeeklySchedulePreview = (selectedDayIndex) => {
    const daysBar = $('#weeklyPreviewDaysBar');
    const body = $('#weeklyDayPreviewBody');
    if (!daysBar || !body) return;

    const now = new Date();
    const todayDow = now.getDay();
    if (selectedDayIndex !== undefined && selectedDayIndex !== null && !Number.isNaN(Number(selectedDayIndex))) {
      selectedWeeklyPreviewDay = Math.max(0, Math.min(6, Number(selectedDayIndex)));
    }
    const dayIdx = selectedWeeklyPreviewDay;

    const weekdays = (window.AuraSpiritual && window.AuraSpiritual.ARABIC_WEEKDAYS) || [
      'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
    ];
    const husbandSet = new Set((App.state.husbandDays || [5, 6]).map(Number));

    const getDateForDow = (dIdx) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + (dIdx - todayDow));
    const toLocalISO = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    // Render 7-day interactive bar
    daysBar.innerHTML = weekdays
      .map((name, i) => {
        const dObj = getDateForDow(i);
        const isToday = i === todayDow;
        const isActive = i === dayIdx;
        const isHusband = husbandSet.has(i);
        return `
          <button
            type="button"
            class="week-day-pill ${isActive ? 'active' : ''} ${isToday ? 'is-today' : ''} ${isHusband ? 'is-husband-day' : ''}"
            data-preview-day-idx="${i}"
            role="tab"
            aria-selected="${isActive ? 'true' : 'false'}"
          >
            <span class="week-day-name">${name}</span>
            <span class="week-day-meta">
              <span>${dObj.getDate()}/${dObj.getMonth() + 1}</span>
              ${isToday ? '<span class="week-today-dot" title="اليوم">• اليوم</span>' : ''}
              ${isHusband ? '<span class="week-husband-tag" title="يوم تواجد زوجي / ويكند">🤍</span>' : ''}
            </span>
          </button>`;
      })
      .join('');

    const backBtn = $('#weeklyPreviewBackTodayBtn');
    if (backBtn) backBtn.classList.toggle('hidden', dayIdx === todayDow);

    const scheduleBtn = $('#weeklyPreviewScheduleTaskBtn');
    if (scheduleBtn) {
      scheduleBtn.dataset.previewDay = String(dayIdx);
      scheduleBtn.textContent = `+ جدولة مهمة ليوم ${weekdays[dayIdx]}`;
    }

    const targetDate = getDateForDow(dayIdx);
    const targetISO = toLocalISO(targetDate);
    const isToday = dayIdx === todayDow;
    const dayName = weekdays[dayIdx];
    const altDayName = dayName.replace('إ', 'ا');

    let formattedDate = targetISO;
    try {
      formattedDate = new Intl.DateTimeFormat('ar-SA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(targetDate);
    } catch {}

    // 1. Day Status
    const isHusbandDay = husbandSet.has(dayIdx) || (isToday && App.state.weekMode === 'husband');
    const isRestDay = dayIdx === 5 || (isToday && App.state.restDay);
    const statusBadges = [];
    if (isHusbandDay) statusBadges.push('<span class="badge badge-peach">🤍 يوم تواجد زوجي / ويكند</span>');
    if (isRestDay) statusBadges.push('<span class="badge badge-mint">🌿 يوم راحة من التنظيف الثقيل</span>');
    if (!isHusbandDay && !isRestDay) statusBadges.push('<span class="badge badge-gold">✨ يوم إنجاز</span>');

    const statusDesc = isHusbandDay
      ? 'يوم هادئ للويكند والتواجد العائلي — تُخفّف فيه مهام العمل والتنظيف الثقيل.'
      : isRestDay
        ? 'راحة لطيفة ومستحقة من التنظيف الثقيل لاستعادة نشاطكِ بهدوء.'
        : 'يوم مناسب للتركيز على الأهداف والمهام المجدولة بخطوات هادئة ومنظمة.';

    // 2. Scheduled Cleaning Tasks (regularSchedule.weekly + roomsSchedule)
    const cleaningItems = [];
    const weeklyClean = (App.state.home && App.state.home.regularSchedule && App.state.home.regularSchedule.weekly) || [];
    weeklyClean.forEach((task) => {
      const freq = String(task.frequency || '');
      if (freq.includes(dayName) || freq.includes(altDayName)) {
        cleaningItems.push({
          text: task.text,
          duration: task.duration || '',
          source: task.isRestDay ? '🌿 راحة أسبوعية' : '✨ جدول الشقة'
        });
      }
    });

    const roomDay = (App.state.roomsSchedule || []).find((r) => Number(r.dayIndex) === dayIdx);
    if (roomDay && Array.isArray(roomDay.tasks)) {
      roomDay.tasks.forEach((rt) => {
        cleaningItems.push({
          text: rt.text,
          duration: 'جدول الغرف',
          source: '🏡 تنظيف الغرف'
        });
      });
    }

    // 3. Smart Recurring Tasks due on targetDate
    const dueSmartTasks = (App.state.smartTasks || []).filter((t) => isSmartTaskDueOnDate(t, targetDate));

    // 4. Appointments & Husband Corner Occasions on targetISO
    const dayAppointments = ((App.state.fitness && App.state.fitness.appointments) || []).filter(
      (a) => a.date === targetISO
    );
    const dayOccasions = ((App.state.husbandCorner && App.state.husbandCorner.occasions) || []).filter(
      (o) => o.date === targetISO
    );

    const apptIcons = { medical: '🏥', exam: '📘', personal: '🌸', guests: '🏡', other: '📌' };
    const eventsHtml = [
      ...dayAppointments.map(
        (a) => `
          <div class="week-preview-item">
            <span class="week-preview-item-text">${apptIcons[a.category] || '📅'} ${escapeHtml(a.title)}</span>
            <span class="badge badge-sky">موعد</span>
          </div>`
      ),
      ...dayOccasions.map(
        (o) => `
          <div class="week-preview-item">
            <span class="week-preview-item-text">🎉 ${escapeHtml(o.title)}${o.note ? ` — <span class="text-muted">${escapeHtml(o.note)}</span>` : ''}</span>
            <span class="badge badge-peach">مناسبة 🤍</span>
          </div>`
      )
    ].join('');

    body.innerHTML = `
      <div class="week-preview-grid">
        <!-- 1. Day Status -->
        <div class="glass-card-inner week-preview-box">
          <div class="week-preview-box-head">
            <strong>📌 حالة اليوم</strong>
            <span class="badge">${isToday ? 'اليوم الحالي' : dayName}</span>
          </div>
          <div class="week-preview-date-str">${escapeHtml(formattedDate)}</div>
          <div class="flex-gap mt-4" style="flex-wrap:wrap;">${statusBadges.join('')}</div>
          <p class="text-muted mt-8" style="font-size:0.8rem; line-height:1.5;">${statusDesc}</p>
        </div>

        <!-- 2. Scheduled Cleaning Tasks -->
        <div class="glass-card-inner week-preview-box">
          <div class="week-preview-box-head">
            <strong>🧹 مهام التنظيف المجدولة</strong>
            <span class="badge badge-mint">${cleaningItems.length}</span>
          </div>
          <div class="week-preview-list">
            ${
              cleaningItems.length
                ? cleaningItems
                    .map(
                      (c) => `
                <div class="week-preview-item">
                  <span class="week-preview-item-text">${escapeHtml(c.text)}</span>
                  ${c.duration ? `<span class="badge badge-sky">⏱️ ${escapeHtml(c.duration)}</span>` : ''}
                </div>`
                    )
                    .join('')
                : '<p class="text-muted week-preview-empty">لا توجد مهام تنظيف مجدولة لهذا اليوم 🌿</p>'
            }
          </div>
        </div>

        <!-- 3. Smart Recurring Tasks -->
        <div class="glass-card-inner week-preview-box">
          <div class="week-preview-box-head">
            <strong>🔄 المهام المتكررة والذكية</strong>
            <span class="badge badge-plum">${dueSmartTasks.length}</span>
          </div>
          <div class="week-preview-list">
            ${
              dueSmartTasks.length
                ? dueSmartTasks
                    .map((task) => {
                      const sec = SECTION_META[task.section] || SECTION_META.general;
                      return `
                <div class="week-preview-item">
                  <span class="week-preview-item-text">${escapeHtml(task.title)}</span>
                  <span class="badge ${sec.badgeClass}">${sec.icon} ${sec.label}</span>
                </div>`;
                    })
                    .join('')
                : '<p class="text-muted week-preview-empty">لا توجد مهام ذكية مستحقة في هذا اليوم ✨</p>'
            }
          </div>
        </div>

        <!-- 4. Appointments & Occasions -->
        <div class="glass-card-inner week-preview-box">
          <div class="week-preview-box-head">
            <strong>📅 المواعيد والمناسبات</strong>
            <span class="badge badge-peach">${dayAppointments.length + dayOccasions.length}</span>
          </div>
          <div class="week-preview-list">
            ${eventsHtml || '<p class="text-muted week-preview-empty">لا توجد مواعيد أو مناسبات مسجّلة في هذا التاريخ 🕊️</p>'}
          </div>
        </div>
      </div>
    `;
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
      const hSet = new Set((App.state.husbandDays || [5, 6]).map(Number));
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
      let tasks = [...(App.state.smartTasks || [])];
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
      const list = (App.state.smartTasks || []).filter((t) => t.section === secKey);
      el.innerHTML = list.length
        ? list.map((t) => renderSmartTaskRow(t, false)).join('')
        : `<div class="glass-card-inner text-muted" style="text-align:center; font-size:0.85rem;">
            لا توجد مهام متكررة في قسم ${SECTION_META[secKey].label} بعد — أضيفي مهمة بتكرار مرن أو تحديد ذكي 🤖
           </div>`;
    });
  };

  // =========================================================================
  // Al-Ahsa Prayer Times (Ja'fari Method 0) & 5 Daily Prayers Tracker
  // =========================================================================
  const PRAYER_CACHE_KEY = 'auraflow_prayers_ahsa_v2';
  const ALADHAN_AHSA_URL = 'https://api.aladhan.com/v1/timings?latitude=25.3833&longitude=49.5833&method=0';

  const PRAYER_LIST = [
    {
      key: 'fajr',
      apiKey: 'Fajr',
      name: 'الفجر',
      icon: '🌅',
      obligatory: true,
      taqib: 'تسبيح الزهراء (ع): 34 الله أكبر، 33 الحمد لله، 33 سبحان الله • ثم: «اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَاهْدِنِي لِمَا اخْتُلِفَ فِيهِ مِنَ الْحَقِّ بِإِذْنِكَ إِنَّكَ تَهْدِي مَنْ تَشاءُ إِلى صِراطٍ مُسْتَقِيمٍ».'
    },
    {
      key: 'sunrise',
      apiKey: 'Sunrise',
      name: 'الشروق',
      icon: '🌄',
      obligatory: false,
      taqib: 'وقت الشروق والصباح المبارك — «اللّهُمَّ بِكَ أَصْبَحْنا وَبِكَ أَمْسَيْنا وَعَلَيْكَ نَتَوَكَّلُ».'
    },
    {
      key: 'dhuhr',
      apiKey: 'Dhuhr',
      name: 'الظهر',
      icon: '☀️',
      obligatory: true,
      taqib: 'تسبيح الزهراء (ع) • ثم: «لا إِلهَ إِلاَّ اللَّهُ الْعَظِيمُ الْحَلِيمُ، لا إِلهَ إِلاَّ اللَّهُ رَبُّ الْعَرْشِ الْكَرِيمُ، الْحَمْدُ لِلَّهِ رَبِّ الْعالَمِينَ، اللّهُمَّ إِنِّي أَسْأَلُكَ مُوجِباتِ رَحْمَتِكَ وَعَزائِمَ مَغْفِرَتِكَ».'
    },
    {
      key: 'asr',
      apiKey: 'Asr',
      name: 'العصر',
      icon: '🌤️',
      obligatory: true,
      taqib: 'تسبيح الزهراء (ع) • ثم: «أَسْتَغْفِرُ اللَّهَ الَّذِي لا إِلهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ الرَّحْمنُ الرَّحِيمُ ذُو الْجَلالِ وَالإِكْرامِ، وَأَسْأَلُهُ أَنْ يَتُوبَ عَلَيَّ تَوْبَةَ عَبْدٍ ذَلِيلٍ خاضِعٍ فَقِيرٍ».'
    },
    {
      key: 'maghrib',
      apiKey: 'Maghrib',
      name: 'المغرب',
      icon: '🌇',
      obligatory: true,
      taqib: 'تسبيح الزهراء (ع) • ثم: «إِنَّ اللَّهَ وَمَلائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيماً — اللّهُمَّ صَلِّ عَلى مُحَمَّدٍ النَّبِيِّ وَعَلى ذُرِّيَّتِهِ وَعَلى أَهْلِ بَيْتِهِ».'
    },
    {
      key: 'isha',
      apiKey: 'Isha',
      name: 'العشاء',
      icon: '🌙',
      obligatory: true,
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
    const candidates = PRAYER_LIST.filter((p) => p.obligatory !== false).map((p) => {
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
    const ovEl = $('#overviewNextPrayerText');
    const info = getNextPrayerInfo(cachedAhsaTimings);
    if (!info) {
      if (el) el.textContent = '⏳ مواقيت الأحساء غير متوفرة حالياً';
      if (ovEl) ovEl.textContent = '🕌 مواقيت الأحساء (بانتظار التحديث)';
      return;
    }
    const text = `⏳ الصلاة القادمة: ${info.name} خلال ${info.countdown}`;
    if (el) el.textContent = text;
    if (ovEl) ovEl.textContent = `🕌 ${info.name} خلال ${info.countdown}`;
  };

  const renderPrayerTimes = () => {
    const grid = $('#prayerTimesGrid');
    if (!grid) return;
    if (!App.state.spiritual) App.state.spiritual = defaultState().spiritual;
    if (!App.state.spiritual.prayersDoneByDay || typeof App.state.spiritual.prayersDoneByDay !== 'object') {
      App.state.spiritual.prayersDoneByDay = {};
    }
    const today = todayISO();
    const doneMap = App.state.spiritual.prayersDoneByDay[today] || {};
    const obligatoryPrayers = PRAYER_LIST.filter((p) => p.obligatory !== false);
    const doneCount = obligatoryPrayers.filter((p) => Boolean(doneMap[p.key])).length;

    if ($('#prayersDoneBadge')) {
      $('#prayersDoneBadge').textContent = `${doneCount} / 5 فرائض`;
    }

    const nextInfo = getNextPrayerInfo(cachedAhsaTimings);

    grid.innerHTML = PRAYER_LIST.map((p) => {
      const rawTime = cachedAhsaTimings ? cleanTimeStr(cachedAhsaTimings[p.apiKey]) : '';
      const timeDisplay = rawTime ? formatArabic12h(rawTime) : '--:--';
      const isObligatory = p.obligatory !== false;
      const isDone = isObligatory && Boolean(doneMap[p.key]);
      const isNext = nextInfo && nextInfo.key === p.key;

      return `
      <div class="prayer-tile glass-card-inner ${isDone ? 'done' : ''} ${isNext ? 'is-next' : ''}">
        <div class="flex-between mb-4">
          <span class="prayer-name">${p.icon} ${p.name}</span>
          ${isNext ? '<span class="badge badge-gold">القادمة</span>' : ''}
        </div>
        <div class="prayer-time-val">${timeDisplay}</div>
        ${
          isObligatory
            ? `<button type="button" class="btn btn-sm ${isDone ? 'btn-mint' : 'btn-gold'}" style="width:100%;" data-toggle-prayer="${p.key}">
          ${isDone ? '✓ تمّت الصلاة' : 'تسجيل الصلاة 🤲'}
        </button>`
            : `<span class="badge badge-sky" style="width:100%; justify-content:center;">☀️ وقت الشروق</span>`
        }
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
          Sunrise: cleanTimeStr(timings.Sunrise),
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

  const bindPlannerSpiritualEvents = () => {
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
      App.state.wins.push({ id: Date.now(), text: val, date: todayISO() });
      $('#winInput').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderPlanner();
      showToast('✨ أُضيف إنجازكِ إلى خزنة الامتنان!');
    });

    const pickRandomWin = () => {
      if (!App.state.wins.length) return showToast('أضيفي أول انتصار صغير في خزنتك ✨');
      const w = App.state.wins[Math.floor(Math.random() * App.state.wins.length)];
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
      App.state.stepScores.push({ id: Date.now(), date: todayISO(), listening: l, reading: r, grammar: g });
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
      App.state.courses.push({ id: Date.now(), name, platform, done: 0, total });
      $('#courseNameInput').value = '';
      saveState();
      renderCareer();
    });

    // Career Path & Future Job Prep Events
    const saveCareerRole = () => {
      if (!App.state.careerPath || typeof App.state.careerPath !== 'object') {
        App.state.careerPath = defaultState().careerPath;
      }
      const val = ($('#careerTargetRoleInput') && $('#careerTargetRoleInput').value.trim()) || '';
      App.state.careerPath.targetRole = val;
      saveState();
      renderCareer();
      showToast(val ? `💼 تم حفظ المسار الوظيفي المستهدف: "${val}"` : 'تم مسح المسار الوظيفي');
    };
    if ($('#saveCareerTargetRoleBtn')) {
      $('#saveCareerTargetRoleBtn').addEventListener('click', saveCareerRole);
    }
    if ($('#careerTargetRoleInput')) {
      $('#careerTargetRoleInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveCareerRole();
        }
      });
    }

    const addCareerSkill = () => {
      if (!App.state.careerPath || typeof App.state.careerPath !== 'object') {
        App.state.careerPath = defaultState().careerPath;
      }
      if (!Array.isArray(App.state.careerPath.skills)) App.state.careerPath.skills = [];
      const text = ($('#careerSkillInput') && $('#careerSkillInput').value.trim()) || '';
      if (!text) return showToast('اكتبي اسم المهارة أو المتطلب الوظيفي أولاً');
      App.state.careerPath.skills.push({ id: `cs-${Date.now()}`, text, done: false });
      $('#careerSkillInput').value = '';
      saveState();
      renderCareer();
      showToast('💼 تمت إضافة المهارة إلى خطة المسار المهني!');
    };
    if ($('#addCareerSkillBtn')) {
      $('#addCareerSkillBtn').addEventListener('click', addCareerSkill);
    }
    if ($('#careerSkillInput')) {
      $('#careerSkillInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCareerSkill();
        }
      });
    }

    if ($('#careerLearnStepBtn')) {
      $('#careerLearnStepBtn').addEventListener('click', (e) => {
        if (!App.state.careerPath || typeof App.state.careerPath !== 'object') {
          App.state.careerPath = defaultState().careerPath;
        }
        App.state.careerPath.learningStepsCount = (Number(App.state.careerPath.learningStepsCount) || 0) + 1;
        App.state.careerPath.lastLearningDate = todayISO();
        App.state.weeklyPoints = Math.min(100, (Number(App.state.weeklyPoints) || 0) + 5);
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderAll();
        showToast('🐼 رائع! تم تسجيل خطوة تعلم 15 دقيقة اليوم (+5% لنقاط الأسبوع) ✨');
      });
    }

    // Mom's Store Assistance Events (Awrad Violet v56)
    const getStudyObj = () => {
      if (!App.state.study || typeof App.state.study !== 'object') {
        App.state.study = JSON.parse(JSON.stringify(defaultState().study));
      }
      if (!Array.isArray(App.state.study.momStoreTasks)) {
        App.state.study.momStoreTasks = Array.isArray(App.state.momStoreTasks) ? App.state.momStoreTasks : [];
      }
      App.state.momStoreTasks = App.state.study.momStoreTasks;
      if (!Array.isArray(App.state.study.coursesList)) App.state.study.coursesList = [];
      if (!Array.isArray(App.state.study.languageSkills)) {
        App.state.study.languageSkills = JSON.parse(JSON.stringify(defaultState().study.languageSkills));
      }
      return App.state.study;
    };

    const openLanguageAiCoach = (langId, mode = 'speaking') => {
      const st = getStudyObj();
      const lang = (st.languageSkills || []).find((l) => String(l.id) === String(langId)) || st.languageSkills[0];
      const langName = lang ? lang.name : 'الإنجليزية';
      const isEn = lang && (lang.code === 'en' || lang.id === 'lang-en');
      const isTr = lang && (lang.code === 'tr' || lang.id === 'lang-tr');
      let prompt = '';
      if (mode === 'step') {
        prompt = `أنت مدرب خبير لاختبار STEP السعودي. أعطني 3 أسئلة محاكاة قصيرة (قواعد أو قراءة أو مفردات) بالإنجليزية واحدة تلو الأخرى، وانتظر إجابتي ثم صححها واشرح القاعدة باختصار ولطف.`;
      } else if (mode === 'writing') {
        prompt = isEn
          ? `Act as a warm, encouraging English Writing Coach. Give me one short daily writing prompt (3-5 sentences). Wait for my paragraph, then correct any grammar/vocabulary mistakes gently, show a natural native version, and give me 2 quick tips.`
          : isTr
            ? `Sen samimi bir Türkçe yazma koçusun. Bana günlük hayattan kısa bir yazma konusu ver (3 cümle yazmam için). Cevabımı bekle, sonra hatalarımı nazikçe düzelt ve telaffuz/doğal ifade ipuçları ver.`
            : `أنت مدرب كتابة ودود للغة ${langName}. أعطني موضوعاً قصيراً لكتابة 3 إلى 5 جمل باللغة ${langName}، وانتظر إجابتي ثم صحح الأخطاء بلطف واقترح صياغة طبيعية.`;
      } else {
        prompt = isEn
          ? `Act as a friendly English Speaking & Conversation Partner. My listening and reading are strong, and I want to activate my speaking fluency. Start a light 5-minute everyday conversation with one simple question, wait for my reply, and correct my phrasing gently after each turn.`
          : isTr
            ? `Sen nazik bir Türkçe konuşma ve telaffuz koçusun. Okuma ve konuşma pratiğimi geliştirmek istiyorum. Bana kısa bir günlük soru sor veya sesli okumam için 3 kısa cümle ver, ardından telaffuz ve ifade ipuçları paylaş.`
            : `أنت شريك محادثة ومدرب نطق ودود للغة ${langName}. ابدأ معي حواراً بسيطاً من 5 دقائق بسؤال واحد سهل، وانتظر ردي لتصحيحه بلطف ومساعدتي على التحدث بطلاقة.`;
      }
      if (typeof App.triggerGoogleAI === 'function') {
        App.triggerGoogleAI(prompt, `مدرب ${langName}`);
      } else {
        window.open(`https://www.google.com/search?udm=50&q=${encodeURIComponent(prompt)}`, '_blank', 'noopener');
      }
    };

    const addMomStoreTask = () => {
      const st = getStudyObj();
      const text = ($('#momStoreTaskInput') && $('#momStoreTaskInput').value.trim()) || '';
      if (!text) return showToast('اكتبي المهمة المطلوبة لمتجر أوراد البنفسج أولاً');
      const dayOrTime = ($('#momStoreTimeInput') && $('#momStoreTimeInput').value.trim()) || '';
      const catEl = $('#momStoreCatSelect');
      const category = (catEl && catEl.value) || '🕯️ الكتالوج والمنتجات';
      const selectedOpt = catEl && catEl.options && catEl.options[catEl.selectedIndex];
      const axis = (selectedOpt && selectedOpt.dataset && selectedOpt.dataset.axis) || 'catalog';
      const minMatch = `${dayOrTime} ${text}`.match(/(\d+)\s*(?:د|دقيقة|دقائق)/);
      st.momStoreTasks.push({
        id: `mom-${Date.now()}`,
        text,
        dayOrTime,
        category,
        axis,
        minutes: minMatch ? parseInt(minMatch[1], 10) : 0,
        done: false
      });
      App.state.momStoreTasks = st.momStoreTasks;
      $('#momStoreTaskInput').value = '';
      if ($('#momStoreTimeInput')) $('#momStoreTimeInput').value = '';
      saveState();
      renderCareer();
      showToast('🛍️🕯️ تمت إضافة المهمة لمتجر أوراد البنفسج بنجاح!');
    };
    if ($('#addMomStoreTaskBtn')) {
      $('#addMomStoreTaskBtn').addEventListener('click', addMomStoreTask);
    }
    if ($('#momStoreTaskInput')) {
      $('#momStoreTaskInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addMomStoreTask();
        }
      });
    }

    // Track Switcher & Weekly Focus Events
    if ($('#setWeeklyFocusTrackBtn')) {
      $('#setWeeklyFocusTrackBtn').addEventListener('click', (e) => {
        const st = getStudyObj();
        if (st.activeTrack === 'all') {
          showToast('اختاري أحد المسارات الأربعة أولاً لتعيينه كمسار التركيز لهذا الأسبوع ⭐');
          return;
        }
        st.weeklyFocusTrack = st.activeTrack;
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderCareer();
        showToast('⭐ تم تعيين مسار التركيز لهذا الأسبوع بنجاح!');
      });
    }

    // Language AI Coach & Add Custom Language Events
    if ($('#openLangAiCoachBtn')) {
      $('#openLangAiCoachBtn').addEventListener('click', () => {
        const langId = ($('#langAiCoachSelect') && $('#langAiCoachSelect').value) || 'lang-en';
        const mode = ($('#langAiCoachModeSelect') && $('#langAiCoachModeSelect').value) || 'speaking';
        openLanguageAiCoach(langId, mode);
      });
    }

    if ($('#addCustomLangBtn')) {
      $('#addCustomLangBtn').addEventListener('click', (e) => {
        const st = getStudyObj();
        const name = ($('#newLangNameInput') && $('#newLangNameInput').value.trim()) || '';
        if (!name) return showToast('اكتبي اسم اللغة أولاً 🌍');
        const flag = ($('#newLangFlagInput') && $('#newLangFlagInput').value.trim()) || '🌐';
        const focus = ($('#newLangFocusInput') && $('#newLangFocusInput').value.trim()) || 'استماع، قراءة، تحدث، كتابة';
        const clampPct = (el, fallback) => Math.max(0, Math.min(100, parseInt(el && el.value, 10) || fallback));
        const newLang = {
          id: `lang-${Date.now()}`,
          code: 'custom',
          flag,
          name,
          focus,
          skills: {
            listening: clampPct($('#newLangListening'), 40),
            reading: clampPct($('#newLangReading'), 40),
            speaking: clampPct($('#newLangSpeaking'), 25),
            writing: clampPct($('#newLangWriting'), 25)
          },
          tasks: [
            { id: `lt-${Date.now()}-1`, text: `قراءة ونطق 5 جمل قصيرة باللغة ${name}`, minutes: 10, done: false },
            { id: `lt-${Date.now()}-2`, text: `كتابة 3 جمل يومية وتصحيحها باللغة ${name}`, minutes: 10, done: false }
          ]
        };
        st.languageSkills.push(newLang);
        $('#newLangNameInput').value = '';
        if ($('#newLangFlagInput')) $('#newLangFlagInput').value = '';
        if ($('#newLangFocusInput')) $('#newLangFocusInput').value = '';
        saveState();
        burstSparkles(e.clientX, e.clientY);
        renderCareer();
        showToast(`🌍 تمت إضافة لغة "${name}" إلى مختبر تفعيل اللغات!`);
      });
    }

    // Courses Plan Form Events
    const toggleTrialDateField = () => {
      const wrap = $('#coursePlanTrialDateWrap');
      const stageSel = $('#coursePlanStageSelect');
      if (!wrap || !stageSel) return;
      wrap.classList.toggle('hidden', stageSel.value !== 'trial7');
    };
    if ($('#coursePlanStageSelect')) {
      $('#coursePlanStageSelect').addEventListener('change', toggleTrialDateField);
      toggleTrialDateField();
    }

    const addCoursePlanItem = (e) => {
      const st = getStudyObj();
      const title = ($('#coursePlanTitleInput') && $('#coursePlanTitleInput').value.trim()) || '';
      if (!title) return showToast('اكتبي اسم الدورة أو الاختبار أولاً 🎓');
      const track = ($('#coursePlanTrackSelect') && $('#coursePlanTrackSelect').value) || 'general';
      const platform = ($('#coursePlanPlatformSelect') && $('#coursePlanPlatformSelect').value) || 'أخرى';
      const url = ($('#coursePlanUrlInput') && $('#coursePlanUrlInput').value.trim()) || '';
      const duration = ($('#coursePlanDurationInput') && $('#coursePlanDurationInput').value.trim()) || '';
      const strategyStage = ($('#coursePlanStageSelect') && $('#coursePlanStageSelect').value) || 'free_flow';
      const trialStartDate = strategyStage === 'trial7'
        ? (($('#coursePlanTrialDateInput') && $('#coursePlanTrialDateInput').value) || todayISO())
        : '';

      st.coursesList.unshift({
        id: `cp-${Date.now()}`,
        title,
        track,
        platform,
        url,
        duration,
        strategyStage,
        trialStartDate,
        progress: strategyStage === 'completed' ? 100 : 0,
        createdAt: todayISO()
      });

      $('#coursePlanTitleInput').value = '';
      if ($('#coursePlanUrlInput')) $('#coursePlanUrlInput').value = '';
      if ($('#coursePlanDurationInput')) $('#coursePlanDurationInput').value = '';
      if ($('#coursePlanTrialDateInput')) $('#coursePlanTrialDateInput').value = '';
      saveState();
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      renderCareer();
      showToast(`🎓 تمت إضافة "${title}" إلى خطة الدورات!`);
    };
    if ($('#addCoursePlanBtn')) {
      $('#addCoursePlanBtn').addEventListener('click', addCoursePlanItem);
    }
    if ($('#coursePlanTitleInput')) {
      $('#coursePlanTitleInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCoursePlanItem(e);
        }
      });
    }

    if ($('#coursesStageFilterSelect')) {
      $('#coursesStageFilterSelect').addEventListener('change', (e) => {
        const st = getStudyObj();
        st.coursesStageFilter = e.target.value || 'all';
        saveState();
        renderCareer();
      });
    }

    // Delegated changes for inline course stage & trial date updates
    document.addEventListener('change', (e) => {
      const stageSel = e.target.closest('[data-cp-stage-change]');
      if (stageSel) {
        const st = getStudyObj();
        const item = (st.coursesList || []).find((c) => String(c.id) === String(stageSel.dataset.cpStageChange));
        if (!item) return;
        item.strategyStage = stageSel.value;
        if (item.strategyStage === 'trial7' && !item.trialStartDate) {
          item.trialStartDate = todayISO();
        }
        if (item.strategyStage === 'completed') {
          item.progress = 100;
          burstSparkles();
          showToast(`🎓 مبارك! تم إتمام "${item.title}" بنجاح! ✨`);
        }
        saveState();
        renderCareer();
        return;
      }

      const trialDateInput = e.target.closest('[data-cp-trial-date]');
      if (trialDateInput) {
        const st = getStudyObj();
        const item = (st.coursesList || []).find((c) => String(c.id) === String(trialDateInput.dataset.cpTrialDate));
        if (!item) return;
        item.trialStartDate = trialDateInput.value || todayISO();
        saveState();
        renderCareer();
        showToast('⚡ تم تفعيل العدّاد التنازلي لأسبوع التجربة المجانية (7 أيام)!');
      }
    });

    // Delegated clicks for Academy Tracks, Active Languages, Courses Plan, Career Skills & Mom's Store
    document.addEventListener('click', (e) => {
      // Top 4-Track Switcher
      const trackBtn = e.target.closest('[data-study-track-btn]');
      if (trackBtn) {
        const st = getStudyObj();
        const nextTrack = trackBtn.dataset.studyTrackBtn || 'all';
        st.activeTrack = nextTrack;
        // Sync courses plan filter smoothly with selected track
        st.coursesTrackFilter = nextTrack === 'all' ? 'all' : nextTrack;
        saveState();
        renderCareer();
        return;
      }

      // Mom's Store 5 Operational Axes Filter
      const momAxisBtn = e.target.closest('[data-mom-axis-filter]');
      if (momAxisBtn) {
        const st = getStudyObj();
        st.momStoreCategoryFilter = momAxisBtn.dataset.momAxisFilter || 'all';
        saveState();
        renderCareer();
        return;
      }

      // Course Plan Quick Suggestion Chips
      const suggestBtn = e.target.closest('[data-course-suggest]');
      if (suggestBtn) {
        if ($('#coursePlanTitleInput')) $('#coursePlanTitleInput').value = suggestBtn.dataset.courseSuggest || '';
        if ($('#coursePlanTrackSelect') && suggestBtn.dataset.suggestTrack) $('#coursePlanTrackSelect').value = suggestBtn.dataset.suggestTrack;
        if ($('#coursePlanPlatformSelect') && suggestBtn.dataset.suggestPlatform) $('#coursePlanPlatformSelect').value = suggestBtn.dataset.suggestPlatform;
        if ($('#coursePlanStageSelect') && suggestBtn.dataset.suggestStage) {
          $('#coursePlanStageSelect').value = suggestBtn.dataset.suggestStage;
          toggleTrialDateField();
        }
        if ($('#coursePlanDurationInput') && suggestBtn.dataset.suggestDuration) $('#coursePlanDurationInput').value = suggestBtn.dataset.suggestDuration;
        if ($('#coursePlanTitleInput')) $('#coursePlanTitleInput').focus();
        showToast(`✨ تم تعبئة اقتراح "${suggestBtn.dataset.courseSuggest}" — عدّلي ما تشائين واضغطي إضافة!`);
        return;
      }

      // Courses Plan Track Filter Pills
      const cpFilterBtn = e.target.closest('[data-cp-track-filter]');
      if (cpFilterBtn) {
        const st = getStudyObj();
        st.coursesTrackFilter = cpFilterBtn.dataset.cpTrackFilter || 'all';
        saveState();
        renderCareer();
        return;
      }

      // Courses Plan Progress +10% / -10%
      const cpProgBtn = e.target.closest('[data-cp-prog]');
      if (cpProgBtn) {
        const st = getStudyObj();
        const item = (st.coursesList || []).find((c) => String(c.id) === String(cpProgBtn.dataset.cpProg));
        if (!item) return;
        const delta = parseInt(cpProgBtn.dataset.delta, 10) || 0;
        const next = Math.max(0, Math.min(100, (Number(item.progress) || 0) + delta));
        item.progress = next;
        if (next >= 100 && item.strategyStage !== 'completed') {
          item.strategyStage = 'completed';
          burstSparkles(e.clientX, e.clientY);
          showToast(`🎓 رائع! وصلتِ إلى 100% في "${item.title}"! ✨`);
        } else if (delta > 0) {
          burstSparkles(e.clientX, e.clientY);
        }
        saveState();
        renderCareer();
        return;
      }

      // Delete Course Plan Item
      const delCpBtn = e.target.closest('[data-del-cp]');
      if (delCpBtn) {
        const st = getStudyObj();
        const idx = (st.coursesList || []).findIndex((c) => String(c.id) === String(delCpBtn.dataset.delCp));
        if (idx === -1) return;
        const removed = st.coursesList[idx];
        st.coursesList.splice(idx, 1);
        saveState();
        renderCareer();
        showToast(`🗑️ تم حذف "${removed.title}" من خطة الدورات`, {
          onUndo: () => {
            st.coursesList.splice(idx, 0, removed);
            saveState();
            renderCareer();
          }
        });
        return;
      }

      // Start Floating Study Timer (Courses, Languages, or Awrad Violet Tasks)
      const studyTimerBtn = e.target.closest('[data-start-study-timer]');
      if (studyTimerBtn) {
        const label = studyTimerBtn.dataset.startStudyTimer || 'جلسة دراسة';
        const mins = Math.max(1, parseInt(studyTimerBtn.dataset.timerMin, 10) || 20);
        if (typeof App.startFloatingTimer === 'function') {
          App.startFloatingTimer(label, mins * 60, () => {
            App.state.weeklyPoints = Math.min(100, (Number(App.state.weeklyPoints) || 0) + 5);
            saveState();
            renderAll();
            showToast(`🎉 أحسنتِ! أنهيتِ جلسة "${label}" (${mins} د) (+5% لنقاط الأسبوع) ✨`);
          }, { category: 'study' });
          showToast(`⏱️ تم تشغيل مؤقت التركيز (${mins} دقيقة) لـ "${label}"!`);
        }
        return;
      }

      // Language AI Practice Button (per language card)
      const langAiBtn = e.target.closest('[data-lang-ai-practice]');
      if (langAiBtn) {
        const mode = ($('#langAiCoachModeSelect') && $('#langAiCoachModeSelect').value) || 'speaking';
        openLanguageAiCoach(langAiBtn.dataset.langAiPractice, mode);
        return;
      }

      // Language 4-Skill Meter Step (+5% / -5%)
      const skillStepBtn = e.target.closest('[data-lang-skill-step]');
      if (skillStepBtn) {
        const st = getStudyObj();
        const lang = (st.languageSkills || []).find((l) => String(l.id) === String(skillStepBtn.dataset.langSkillStep));
        const key = skillStepBtn.dataset.skillKey;
        const delta = parseInt(skillStepBtn.dataset.delta, 10) || 0;
        if (lang && lang.skills && key in lang.skills) {
          lang.skills[key] = Math.max(0, Math.min(100, (Number(lang.skills[key]) || 0) + delta));
          saveState();
          renderCareer();
        }
        return;
      }

      // Toggle Language Practice Task
      const toggleLangTaskEl = e.target.closest('[data-toggle-lang-task]');
      if (toggleLangTaskEl) {
        const st = getStudyObj();
        const lang = (st.languageSkills || []).find((l) => String(l.id) === String(toggleLangTaskEl.dataset.toggleLangTask));
        const task = lang && (lang.tasks || []).find((t) => String(t.id) === String(toggleLangTaskEl.dataset.langTaskId));
        if (task) {
          task.done = !task.done;
          if (task.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderCareer();
        }
        return;
      }

      // Add Language Practice Task
      const addLangTaskBtn = e.target.closest('[data-add-lang-task]');
      if (addLangTaskBtn) {
        const st = getStudyObj();
        const langId = addLangTaskBtn.dataset.addLangTask;
        const lang = (st.languageSkills || []).find((l) => String(l.id) === String(langId));
        const input = document.querySelector(`[data-lang-task-input="${CSS.escape(langId)}"]`);
        const text = (input && input.value.trim()) || '';
        if (!lang || !text) return showToast('اكتبي مهمة الممارسة أولاً 🗣️');
        if (!Array.isArray(lang.tasks)) lang.tasks = [];
        const minMatch = text.match(/(\d+)\s*(?:د|دقيقة|دقائق)/);
        lang.tasks.push({
          id: `lt-${Date.now()}`,
          text,
          minutes: minMatch ? parseInt(minMatch[1], 10) : 10,
          done: false
        });
        input.value = '';
        saveState();
        renderCareer();
        showToast(`🗣️ تمت إضافة مهمة ممارسة لـ ${lang.name}!`);
        return;
      }

      // Delete Language Practice Task
      const delLangTaskBtn = e.target.closest('[data-del-lang-task]');
      if (delLangTaskBtn) {
        const st = getStudyObj();
        const lang = (st.languageSkills || []).find((l) => String(l.id) === String(delLangTaskBtn.dataset.delLangTask));
        if (!lang || !Array.isArray(lang.tasks)) return;
        const idx = lang.tasks.findIndex((t) => String(t.id) === String(delLangTaskBtn.dataset.langTaskId));
        if (idx === -1) return;
        const removed = lang.tasks[idx];
        lang.tasks.splice(idx, 1);
        saveState();
        renderCareer();
        showToast(`🗑️ تم حذف "${removed.text}"`, {
          onUndo: () => {
            lang.tasks.splice(idx, 0, removed);
            saveState();
            renderCareer();
          }
        });
        return;
      }

      // Delete Custom Language
      const delCustomLangBtn = e.target.closest('[data-del-custom-lang]');
      if (delCustomLangBtn) {
        const st = getStudyObj();
        const idx = (st.languageSkills || []).findIndex((l) => String(l.id) === String(delCustomLangBtn.dataset.delCustomLang));
        if (idx === -1) return;
        const removed = st.languageSkills[idx];
        st.languageSkills.splice(idx, 1);
        saveState();
        renderCareer();
        showToast(`🗑️ تم حذف لغة "${removed.name}"`, {
          onUndo: () => {
            st.languageSkills.splice(idx, 0, removed);
            saveState();
            renderCareer();
          }
        });
        return;
      }

      const toggleSkillEl = e.target.closest('[data-toggle-career-skill]');
      if (toggleSkillEl) {
        const id = toggleSkillEl.dataset.toggleCareerSkill;
        const sk = (App.state.careerPath && App.state.careerPath.skills || []).find((x) => String(x.id) === String(id));
        if (sk) {
          sk.done = !sk.done;
          if (sk.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderCareer();
        }
        return;
      }
      const delSkillEl = e.target.closest('[data-del-career-skill]');
      if (delSkillEl) {
        const id = delSkillEl.dataset.delCareerSkill;
        const list = (App.state.careerPath && App.state.careerPath.skills) || [];
        const idx = list.findIndex((x) => String(x.id) === String(id));
        if (idx === -1) return;
        const removed = list[idx];
        App.state.careerPath.skills.splice(idx, 1);
        saveState();
        renderCareer();
        showToast(`🗑️ تم حذف المهارة "${removed.text}"`, {
          onUndo: () => {
            App.state.careerPath.skills.splice(idx, 0, removed);
            saveState();
            renderCareer();
          }
        });
        return;
      }
      const toggleMomEl = e.target.closest('[data-toggle-mom-task]');
      if (toggleMomEl) {
        const st = getStudyObj();
        const id = toggleMomEl.dataset.toggleMomTask;
        const mt = (st.momStoreTasks || []).find((x) => String(x.id) === String(id));
        if (mt) {
          mt.done = !mt.done;
          if (mt.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderCareer();
        }
        return;
      }
      const delMomEl = e.target.closest('[data-del-mom-task]');
      if (delMomEl) {
        const st = getStudyObj();
        const id = delMomEl.dataset.delMomTask;
        const list = st.momStoreTasks || [];
        const idx = list.findIndex((x) => String(x.id) === String(id));
        if (idx === -1) return;
        const removed = list[idx];
        st.momStoreTasks.splice(idx, 1);
        App.state.momStoreTasks = st.momStoreTasks;
        saveState();
        renderCareer();
        showToast(`🗑️ تم حذف المهمة "${removed.text}"`, {
          onUndo: () => {
            st.momStoreTasks.splice(idx, 0, removed);
            App.state.momStoreTasks = st.momStoreTasks;
            saveState();
            renderCareer();
          }
        });
      }
    });

    // Ja'fari Hijri Manual Sighting Adjustment (-1 / +1 day)
    const adjustJafari = (delta) => {
      ensureSpiritualState();
      const rawCurrent = parseInt(App.state.spiritual.jafariOffset, 10);
      const current = Number.isNaN(rawCurrent) ? -1 : rawCurrent;
      const next = Math.max(-3, Math.min(3, current + delta));
      App.state.spiritual.jafariOffset = next;
      App.state.spiritual.jafariDefaultMigrated = true;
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
      const next = Math.max(0.95, Math.min(1.75, +(Number(App.state.spiritual.readerFontRem || 1.18) + delta).toFixed(2)));
      App.state.spiritual.readerFontRem = next;
      saveState();
      if ($('#readerModalContent')) $('#readerModalContent').style.fontSize = `${next}rem`;
    };
    if ($('#readerFontMinusBtn')) $('#readerFontMinusBtn').addEventListener('click', () => adjustReaderFont(-0.1));
    if ($('#readerFontPlusBtn')) $('#readerFontPlusBtn').addEventListener('click', () => adjustReaderFont(0.1));

    // Interactive Daily Tasbih Counter
    const incrementTasbih = (step, ev) => {
      ensureSpiritualState();
      const target = (currentSpiritualBundle && currentSpiritualBundle.weekly.dhikr.target) || 100;
      const prev = App.state.spiritual.tasbihCount || 0;
      App.state.spiritual.tasbihCount = prev + step;
      saveState();
      renderSpiritualAndDates();
      if (prev < target && App.state.spiritual.tasbihCount >= target) {
        if (ev && ev.clientX) burstSparkles(ev.clientX, ev.clientY);
        showToast('📿 ما شاء الله! أتممتِ 100 تسبيحة لهذا اليوم — تقبّل الله ذكركِ ✨');
      }
    };
    if ($('#tasbihTapBtn')) $('#tasbihTapBtn').addEventListener('click', (e) => incrementTasbih(1, e));
    if ($('#tasbihPlus10Btn')) $('#tasbihPlus10Btn').addEventListener('click', (e) => incrementTasbih(10, e));
    if ($('#tasbihResetBtn')) {
      $('#tasbihResetBtn').addEventListener('click', () => {
        ensureSpiritualState();
        App.state.spiritual.tasbihCount = 0;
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

        App.state.smartTasks.unshift(newTask);
        saveState();
        closeModal('smartTaskModal');
        renderSmartTasks();
        renderWeeklySchedulePreview();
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
            App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 5);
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
        App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 5);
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
            App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 5);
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
              App.state.kitchen.groceries = App.state.kitchen.groceries || [];
              App.state.kitchen.groceries.unshift({
                id: Date.now() + Math.random(),
                text: `🎨 خامة فنية: ${m}`,
                owner: 'mine',
                done: false
              });
            }
          });
          saveState();
          App.renderKitchen();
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

    // ---- Quick Action Bar (Overview) ----
    if ($('#qaAddWaterBtn')) {
      $('#qaAddWaterBtn').addEventListener('click', (e) => {
        App.state.kitchen.waterMl = (Number(App.state.kitchen.waterMl) || 0) + 250;
        saveState();
        renderOverview();
        if (App.renderKitchen) App.renderKitchen();
        burstSparkles(e.clientX, e.clientY);
        showToast(`💧 +250 مل ماء! مجموعكِ اليوم: ${App.state.kitchen.waterMl} مل`);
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
        const visibleGoals = App.state.coreGoals.filter((g) => !(App.state.weekMode === 'husband' && g.workOnly));
        const doneCount = visibleGoals.filter((g) => g.done).length;
        const steps = Number(App.state.fitness.dailySteps) || 0;
        const wMl = Number(App.state.kitchen.waterMl) || 0;
        const tasbih = (App.state.spiritual && App.state.spiritual.tasbihCount) || 0;
        const summaryText = `خلاصة يوم ${todayISO()}: ${doneCount}/${visibleGoals.length} أهداف • ${steps} خطوة • ${wMl} مل ماء • ${tasbih} تسبيحة 🌆✨`;
        App.state.wins.push({ id: Date.now(), text: summaryText });
        saveState();
        renderPlanner();
        burstSparkles(e.clientX, e.clientY);
        showToast('✨ تم حفظ خلاصة يومكِ في خزنة الامتنان (Win Jar) بنجاح!');
      });
    }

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

        if (!App.state.spiritual) App.state.spiritual = defaultState().spiritual;
        if (!App.state.spiritual.prayersDoneByDay || typeof App.state.spiritual.prayersDoneByDay !== 'object') {
          App.state.spiritual.prayersDoneByDay = {};
        }
        const today = todayISO();
        if (!App.state.spiritual.prayersDoneByDay[today]) App.state.spiritual.prayersDoneByDay[today] = {};
        const nextVal = !App.state.spiritual.prayersDoneByDay[today][pKey];
        App.state.spiritual.prayersDoneByDay[today][pKey] = nextVal;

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

    // ---- Flexible Daily Routine, Supplements & Medical Reminders Events ----
    if ($('#routineIronDayToggle')) {
      $('#routineIronDayToggle').addEventListener('click', () => {
        const dr = ensureDailyRoutineState();
        dr.ironDay = !dr.ironDay;
        if (!dr.ironDay) {
          dr.ironTakenAt = null;
          dr.ironNotified = false;
        }
        saveState();
        renderDailyRoutine();
        renderNextStepNow();
        showToast(
          dr.ironDay
            ? '🩸 تم تفعيل يوم الحديد: حبة الحديد على الريق وتأجيل قهوة مايكرو والفطور ساعتين'
            : '☕ يوم عادي: قهوة مايكرو ثم الفطور بعد 30 دقيقة'
        );
      });
    }

    if ($('#logIronTakenNowBtn')) {
      $('#logIronTakenNowBtn').addEventListener('click', (e) => {
        const dr = ensureDailyRoutineState();
        const ironTaskRef = findRoutineTaskById(dr, 'dr-m5');
        if (ironTaskRef && ironTaskRef.task) {
          ironTaskRef.task.done = true;
          recordHabitCompletion(ironTaskRef.task.id, 'حبة الحديد الصباحية 🩸', true);
        }
        burstSparkles(e.clientX, e.clientY);
        triggerIronTakenCountdown('حبة الحديد الصباحية');
      });
    }

    if ($('#clearIronTimerBtn')) {
      $('#clearIronTimerBtn').addEventListener('click', () => {
        clearIronCountdown();
        showToast('تم إيقاف عدّاد تعارض الحديد والقهوة');
      });
    }

    // 1-Tap Quick Habit Pills Handler
    if ($('#quickHabitPillsBar')) {
      $('#quickHabitPillsBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-quick-habit]');
        if (!btn) return;
        const pillId = btn.dataset.quickHabit;
        const pillDef = QUICK_HABIT_PILLS.find((p) => p.id === pillId);
        if (!pillDef) return;
        const dr = ensureDailyRoutineState();
        let found = findRoutineTaskById(dr, pillId);
        if (!found) {
          const targetPh = dr.phases.find((p) => p.id === pillDef.phaseId) || dr.phases[0];
          if (targetPh) {
            targetPh.tasks = targetPh.tasks || [];
            const newTask = {
              id: pillDef.id,
              text: pillDef.habitLabel,
              time: '',
              priority: 'essential',
              fastingHint: pillDef.habitLabel,
              done: false
            };
            targetPh.tasks.push(newTask);
            found = { phase: targetPh, task: newTask };
          }
        }
        if (!found || !found.task) return;

        found.task.done = !found.task.done;
        const nextVal = found.task.done;
        recordHabitCompletion(found.task.id, pillDef.habitLabel, nextVal);

        // Sync with 5 Daily Prayers tracker if this pill represents prayers
        if (Array.isArray(pillDef.prayers) && pillDef.prayers.length) {
          ensureSpiritualState();
          if (!App.state.spiritual.prayersDoneByDay || typeof App.state.spiritual.prayersDoneByDay !== 'object') {
            App.state.spiritual.prayersDoneByDay = {};
          }
          const today = todayISO();
          if (!App.state.spiritual.prayersDoneByDay[today]) App.state.spiritual.prayersDoneByDay[today] = {};
          pillDef.prayers.forEach((pKey) => {
            App.state.spiritual.prayersDoneByDay[today][pKey] = nextVal;
          });
        }

        if (nextVal) {
          App.state.weeklyPoints = Math.min(100, (App.state.weeklyPoints || 0) + 2);
          burstSparkles(e.clientX, e.clientY);
          showToast(`⚡✓ تم إنجاز ${pillDef.label} بلمسة واحدة!`);
        } else {
          App.state.weeklyPoints = Math.max(0, (App.state.weeklyPoints || 0) - 2);
        }

        saveState();
        renderDailyRoutine();
        renderPrayerTimes();
        renderOverview();
        renderNextStepNow();
        if (App.renderFinance) App.renderFinance();
      });
    }

    if ($('#resetDailyRoutineBtn')) {
      $('#resetDailyRoutineBtn').addEventListener('click', () => {
        const dr = ensureDailyRoutineState();
        dr.phases.forEach((ph) => {
          (ph.tasks || []).forEach((t) => { t.done = false; });
        });
        dr.ironTakenAt = null;
        dr.ironNotified = false;
        dr.lastDate = todayISO();
        if (routineTimerInterval) {
          clearInterval(routineTimerInterval);
          routineTimerInterval = null;
          routineTimerTaskId = null;
        }
        if (ironCountdownInterval) {
          clearInterval(ironCountdownInterval);
          ironCountdownInterval = null;
        }
        saveState();
        renderDailyRoutine();
        renderNextStepNow();
        showToast('↺ تم تصفير مهام الروتين لبداية يوم جديد بهدوء ✨');
      });
    }

    document.addEventListener('click', (e) => {
      const rModeBtn = e.target.closest('[data-routine-mode]');
      if (rModeBtn) {
        const dr = ensureDailyRoutineState();
        const nextMode = rModeBtn.dataset.routineMode;
        if (nextMode === 'normal' || nextMode === 'fasting') {
          dr.mode = nextMode;
          saveState();
          renderDailyRoutine();
          showToast(
            nextMode === 'fasting'
              ? '🌙 تم التبديل إلى روتين أيام الصيام وتكييف أوقات المكملات'
              : '☀️ تم التبديل إلى روتين الأيام العادية'
          );
        }
        return;
      }

      const editTimeBtn = e.target.closest('[data-edit-rtime]');
      if (editTimeBtn) {
        e.stopPropagation();
        const [phaseId, taskId] = editTimeBtn.dataset.editRtime.split('|');
        const dr = ensureDailyRoutineState();
        const ph = dr.phases.find((p) => p.id === phaseId);
        const task = ph && (ph.tasks || []).find((t) => t.id === taskId);
        if (task) {
          const val = prompt('🕒 حدّدي ساعة المهمة (مثلاً: 12:30 م أو 08:00 ص — اتركيه فارغاً للإلغاء):', task.time || '');
          if (val !== null) {
            task.time = val.trim();
            saveState();
            renderDailyRoutine();
            if (App.renderNextStepNow) App.renderNextStepNow();
            showToast(task.time ? `🕒 تم تحديد الساعة: ${task.time}` : 'تم إزالة الساعة من المهمة');
          }
        }
        return;
      }

      const prioBtn = e.target.closest('[data-toggle-rprio]');
      if (prioBtn) {
        e.stopPropagation();
        const [phaseId, taskId] = prioBtn.dataset.toggleRprio.split('|');
        const dr = ensureDailyRoutineState();
        const ph = dr.phases.find((p) => p.id === phaseId);
        const task = ph && (ph.tasks || []).find((t) => t.id === taskId);
        if (task) {
          task.priority = task.priority === 'essential' ? 'flexible' : 'essential';
          saveState();
          renderDailyRoutine();
          if (App.renderNextStepNow) App.renderNextStepNow();
          showToast(task.priority === 'essential' ? '⭐ تم التعيين كـ أساسي لا يُؤجّل' : '🌿 تم التعيين كـ مرن حسب الطاقة');
        }
        return;
      }

      const delRTaskBtn = e.target.closest('[data-del-rtask]');
      if (delRTaskBtn) {
        e.stopPropagation();
        const [phaseId, taskId] = delRTaskBtn.dataset.delRtask.split('|');
        const dr = ensureDailyRoutineState();
        const ph = dr.phases.find((p) => p.id === phaseId);
        if (ph && Array.isArray(ph.tasks)) {
          const idx = ph.tasks.findIndex((t) => t.id === taskId);
          if (idx >= 0) {
            const [removed] = ph.tasks.splice(idx, 1);
            saveState();
            renderDailyRoutine();
            if (App.renderNextStepNow) App.renderNextStepNow();
            showToast(`🗑️ تم حذف "${removed.text}"`, {
              onUndo: () => {
                ph.tasks.splice(idx, 0, removed);
                saveState();
                renderDailyRoutine();
                if (App.renderNextStepNow) App.renderNextStepNow();
              }
            });
          }
        }
        return;
      }

      const toggleRTask = e.target.closest('[data-toggle-rtask]');
      if (toggleRTask) {
        const [phaseId, taskId] = toggleRTask.dataset.toggleRtask.split('|');
        const dr = ensureDailyRoutineState();
        const ph = dr.phases.find((p) => p.id === phaseId);
        const task = ph && (ph.tasks || []).find((t) => t.id === taskId);
        if (task) {
          task.done = !task.done;
          recordHabitCompletion(task.id, task.text, task.done);
          if (task.done) {
            App.state.weeklyPoints = Math.min(100, (App.state.weeklyPoints || 0) + 2);
            burstSparkles(e.clientX, e.clientY);
            if (task.isIronRule && dr.ironDay) {
              triggerIronTakenCountdown('حبة الحديد الصباحية');
            }
          } else {
            App.state.weeklyPoints = Math.max(0, (App.state.weeklyPoints || 0) - 2);
            if (task.isIronRule && dr.ironDay) {
              clearIronCountdown();
            }
          }
          saveState();
          renderOverview();
          renderDailyRoutine();
          renderNextStepNow();
          if (App.renderFinance) App.renderFinance();
        }
        return;
      }

      const lazyBtn = e.target.closest('[data-lazy-rtask]');
      if (lazyBtn) {
        const [phaseId, taskId] = lazyBtn.dataset.lazyRtask.split('|');
        startRoutineTwoMinTimer(phaseId, taskId);
        return;
      }

      const medBtn = e.target.closest('[data-toggle-med]');
      if (medBtn) {
        const dr = ensureDailyRoutineState();
        const med = (dr.medicalReminders || []).find((m) => m.id === medBtn.dataset.toggleMed);
        if (med) {
          med.done = !med.done;
          if (med.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderDailyRoutine();
        }
        return;
      }

      const editMedBtn = e.target.closest('[data-edit-med]');
      if (editMedBtn) {
        const dr = ensureDailyRoutineState();
        const med = (dr.medicalReminders || []).find((m) => m.id === editMedBtn.dataset.editMed);
        if (med) {
          const newText = prompt('تعديل نص التذكير الطبي:', med.text || '');
          if (newText === null) return;
          const cleanText = newText.trim();
          if (!cleanText) return;
          const newNote = prompt('تعديل الملاحظة (اختياري):', med.note || '');
          med.text = cleanText;
          if (newNote !== null) med.note = newNote.trim();
          saveState();
          renderDailyRoutine();
          showToast('✏️ تم تحديث التذكير الطبي بنجاح ✨');
        }
        return;
      }

      const delMedBtn = e.target.closest('[data-del-med]');
      if (delMedBtn) {
        const dr = ensureDailyRoutineState();
        const list = dr.medicalReminders || [];
        const removed = list.find((m) => m.id === delMedBtn.dataset.delMed);
        if (!removed) return;
        const idx = list.indexOf(removed);
        dr.medicalReminders = list.filter((m) => m.id !== delMedBtn.dataset.delMed);
        saveState();
        renderDailyRoutine();
        showToast(`🗑️ تم حذف التذكير "${removed.text}"`, {
          onUndo: () => {
            dr.medicalReminders.splice(idx, 0, removed);
            saveState();
            renderDailyRoutine();
            showToast('↩️ تمت استعادة التذكير الطبي ✨');
          }
        });
      }
    });

    // Add New Pinned Medical Reminder
    if ($('#addMedReminderBtn')) {
      $('#addMedReminderBtn').addEventListener('click', (e) => {
        const text = ($('#newMedReminderInput') && $('#newMedReminderInput').value.trim()) || '';
        const note = ($('#newMedReminderNoteInput') && $('#newMedReminderNoteInput').value.trim()) || '';
        if (!text) {
          showToast('اكتبي نص التذكير الطبي أولاً 🩺');
          return;
        }
        const dr = ensureDailyRoutineState();
        if (!Array.isArray(dr.medicalReminders)) dr.medicalReminders = [];
        dr.medicalReminders.push({
          id: 'med-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          icon: '🩺',
          text,
          note: note || 'تذكير طبي ثابت',
          done: false
        });
        if ($('#newMedReminderInput')) $('#newMedReminderInput').value = '';
        if ($('#newMedReminderNoteInput')) $('#newMedReminderNoteInput').value = '';
        saveState();
        renderDailyRoutine();
        burstSparkles(e.clientX, e.clientY);
        showToast('🩺 تم تثبيت التذكير الطبي بنجاح ✨');
      });
    }

    // Add New Routine Task (with Optional Time & Priority)
    if ($('#addRoutineTaskBtn')) {
      $('#addRoutineTaskBtn').addEventListener('click', () => {
        const phaseId = ($('#newRoutinePhaseSelect') && $('#newRoutinePhaseSelect').value) || 'morning';
        const text = ($('#newRoutineTextInput') && $('#newRoutineTextInput').value.trim()) || '';
        const time = ($('#newRoutineTimeInput') && $('#newRoutineTimeInput').value.trim()) || '';
        const priority = ($('#newRoutinePrioritySelect') && $('#newRoutinePrioritySelect').value) || 'flexible';
        if (!text) return;
        const dr = ensureDailyRoutineState();
        const ph = dr.phases.find((p) => p.id === phaseId) || dr.phases[0];
        if (ph) {
          ph.tasks = ph.tasks || [];
          ph.tasks.push({
            id: `dr-custom-${Date.now()}`,
            text,
            time,
            priority,
            fastingHint: text,
            done: false
          });
          if ($('#newRoutineTextInput')) $('#newRoutineTextInput').value = '';
          if ($('#newRoutineTimeInput')) $('#newRoutineTimeInput').value = '';
          saveState();
          renderDailyRoutine();
          if (App.renderNextStepNow) App.renderNextStepNow();
          showToast(`✨ تمت إضافة "${text}" إلى روتينكِ اليومي!`);
        }
      });
    }

    // Reset Routine Order to Default (↺ إعادة الترتيب الافتراضي)
    if ($('#resetRoutineOrderBtn')) {
      $('#resetRoutineOrderBtn').addEventListener('click', () => {
        const dr = ensureDailyRoutineState();
        const defPhases = defaultState().dailyRoutine.phases;

        // Collect all existing tasks by id to preserve done/time/priority edits
        const existingById = new Map();
        const customByPhase = new Map();
        const defIds = new Set();
        defPhases.forEach((p) => (p.tasks || []).forEach((t) => defIds.add(t.id)));

        (dr.phases || []).forEach((ph) => {
          (ph.tasks || []).forEach((t) => {
            existingById.set(t.id, t);
            if (!defIds.has(t.id)) {
              if (!customByPhase.has(ph.id)) customByPhase.set(ph.id, []);
              customByPhase.get(ph.id).push(t);
            }
          });
        });

        dr.phases = defPhases.map((defPh) => {
          const orderedTasks = (defPh.tasks || []).map((defTask) => {
            const cur = existingById.get(defTask.id);
            return cur
              ? { ...defTask, done: Boolean(cur.done), time: cur.time || defTask.time, priority: cur.priority || defTask.priority }
              : { ...defTask };
          });
          const customs = customByPhase.get(defPh.id) || [];
          return {
            ...defPh,
            tasks: [...orderedTasks, ...customs]
          };
        });

        saveState();
        renderDailyRoutine();
        renderNextStepNow();
        showToast('↺ تمت استعادة الترتيب الافتراضي لمهام الروتين اليومي ✨');
      });
    }

    // Drag-and-Drop Reordering for Daily Routine Tasks (Desktop Mouse + iPad Touch)
    let dragState = null;
    const routineGridEl = $('#dailyRoutinePhasesGrid');
    const performRoutineReorder = (fromPhaseId, fromTaskId, toPhaseId, toTaskId) => {
      const dr = ensureDailyRoutineState();
      const fromPh = dr.phases.find((p) => p.id === fromPhaseId);
      const toPh = dr.phases.find((p) => p.id === toPhaseId);
      if (!fromPh || !toPh || !Array.isArray(fromPh.tasks) || !Array.isArray(toPh.tasks)) return false;
      const fromIdx = fromPh.tasks.findIndex((t) => String(t.id) === String(fromTaskId));
      if (fromIdx < 0) return false;
      const [moved] = fromPh.tasks.splice(fromIdx, 1);
      if (!moved) return false;
      if (toTaskId) {
        const toIdx = toPh.tasks.findIndex((t) => String(t.id) === String(toTaskId));
        if (toIdx >= 0) toPh.tasks.splice(toIdx, 0, moved);
        else toPh.tasks.push(moved);
      } else {
        toPh.tasks.push(moved);
      }
      saveState();
      renderDailyRoutine();
      renderNextStepNow();
      showToast('⠿ تم حفظ الترتيب الجديد للمهمة!');
      return true;
    };

    if (routineGridEl) {
      routineGridEl.addEventListener('dragstart', (e) => {
        const row = e.target.closest('.draggable-row');
        if (!row) return;
        dragState = {
          phaseId: row.dataset.dragPhase,
          taskId: row.dataset.taskId,
          idx: Number(row.dataset.dragIdx)
        };
        row.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', `${dragState.phaseId}:${dragState.taskId}`);
        }
      });

      routineGridEl.addEventListener('dragover', (e) => {
        const row = e.target.closest('.draggable-row');
        if (!row || !dragState) return;
        e.preventDefault();
        routineGridEl.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
        row.classList.add('drag-over');
      });

      routineGridEl.addEventListener('dragleave', (e) => {
        const row = e.target.closest('.draggable-row');
        if (row) row.classList.remove('drag-over');
      });

      routineGridEl.addEventListener('drop', (e) => {
        const targetRow = e.target.closest('.draggable-row');
        if (!targetRow || !dragState) return;
        e.preventDefault();
        const targetPhaseId = targetRow.dataset.dragPhase;
        const targetTaskId = targetRow.dataset.taskId;
        if (targetTaskId !== dragState.taskId) {
          performRoutineReorder(dragState.phaseId, dragState.taskId, targetPhaseId, targetTaskId);
        }
        dragState = null;
      });

      routineGridEl.addEventListener('dragend', () => {
        dragState = null;
        routineGridEl.querySelectorAll('.dragging, .drag-over').forEach((el) => {
          el.classList.remove('dragging', 'drag-over');
        });
      });

      // Touch-Friendly Drag & Drop on iPad / Mobile via ⠿ Handle
      let touchDrag = null;
      routineGridEl.addEventListener(
        'touchstart',
        (e) => {
          const handle = e.target.closest('.drag-handle');
          if (!handle) return;
          const row = handle.closest('.draggable-row');
          if (!row || !e.touches || !e.touches.length) return;
          touchDrag = {
            phaseId: row.dataset.dragPhase,
            taskId: row.dataset.taskId,
            sourceRow: row,
            targetRow: null
          };
          row.classList.add('dragging');
        },
        { passive: true }
      );

      routineGridEl.addEventListener(
        'touchmove',
        (e) => {
          if (!touchDrag || !e.touches || !e.touches.length) return;
          e.preventDefault();
          const touch = e.touches[0];
          const elUnder = document.elementFromPoint(touch.clientX, touch.clientY);
          const overRow = elUnder && elUnder.closest ? elUnder.closest('.draggable-row') : null;
          routineGridEl.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
          if (overRow && overRow !== touchDrag.sourceRow) {
            overRow.classList.add('drag-over');
            touchDrag.targetRow = overRow;
          } else {
            touchDrag.targetRow = null;
          }
        },
        { passive: false }
      );

      const finishTouchDrag = () => {
        if (!touchDrag) return;
        const { phaseId, taskId, targetRow } = touchDrag;
        routineGridEl.querySelectorAll('.dragging, .drag-over').forEach((el) => {
          el.classList.remove('dragging', 'drag-over');
        });
        if (targetRow && targetRow.dataset.taskId !== taskId) {
          performRoutineReorder(phaseId, taskId, targetRow.dataset.dragPhase, targetRow.dataset.taskId);
        }
        touchDrag = null;
      };

      routineGridEl.addEventListener('touchend', finishTouchDrag, { passive: true });
      routineGridEl.addEventListener('touchcancel', finishTouchDrag, { passive: true });
    }

    // Delegated Clicks for Planner, Career, Ideas, Smart Tasks & Spiritual
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-toggle-goal], [data-edit-goal], [data-start-timer], [data-course-step], [data-del-course], [data-del-idea], [data-toggle-moved], [data-del-moved], [data-read-extra], [data-preview-day-idx], #weeklyPreviewBackTodayBtn, #weeklyPreviewScheduleTaskBtn, [data-open-smart-task], [data-toggle-st], [data-del-st], [data-toggle-hday], [data-st-filter]');
      if (!t) return;

      if (t.dataset.editGoal) {
        const g = App.state.coreGoals.find((x) => x.id === t.dataset.editGoal);
        if (g) {
          const newTitle = prompt('تعديل عنوان الهدف:', g.title || '');
          if (newTitle === null) return;
          const cleanTitle = newTitle.trim();
          if (!cleanTitle) return;
          const newDesc = prompt('تعديل وصف الهدف (النسخة العادية):', g.normalDesc || '');
          const newMinsStr = prompt('تعديل المدة بالدقائق (مثلاً 15 أو 20):', String(g.normalMin || 15));
          g.title = cleanTitle;
          if (newDesc !== null && newDesc.trim()) g.normalDesc = newDesc.trim();
          const parsedMins = Number(newMinsStr);
          if (Number.isFinite(parsedMins) && parsedMins > 0) g.normalMin = Math.round(parsedMins);
          saveState();
          renderOverview();
          renderPlanner();
          showToast(`✏️ تم تحديث الهدف "${g.title}" بنجاح ✨`);
        }
        return;
      }

      if (t.dataset.toggleGoal) {
        const g = App.state.coreGoals.find((x) => x.id === t.dataset.toggleGoal);
        if (g) {
          g.done = !g.done;
          App.state.weeklyPoints = Math.min(100, Math.max(0, App.state.weeklyPoints + (g.done ? 8 : -8)));
          if (g.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderOverview();
          renderPlanner();
        }
      } else if (t.dataset.startTimer) {
        App.startGoalTimer(t.dataset.startTimer, Number(t.dataset.mins));
      } else if (t.dataset.courseStep) {
        const idx = App.state.courses.findIndex((c) => String(c.id) === t.dataset.courseStep);
        if (idx > -1) {
          const c = App.state.courses[idx];
          c.done = Math.min(c.total, c.done + 1);
          burstSparkles(e.clientX, e.clientY);
          if (c.done >= c.total) {
            App.state.certificates.unshift({ id: Date.now(), name: c.name, platform: c.platform, completedDate: todayISO() });
            App.state.courses.splice(idx, 1);
            showToast(`🎓 مبروك! انتقلت "${c.name}" تلقائياً إلى خزنة الشهادات المهنية!`);
          }
          saveState();
          renderCareer();
        }
      } else if (t.dataset.delCourse) {
        const removed = App.state.courses.find((c) => String(c.id) === t.dataset.delCourse);
        if (!removed) return;
        const idx = App.state.courses.indexOf(removed);
        App.state.courses = App.state.courses.filter((c) => String(c.id) !== t.dataset.delCourse);
        saveState();
        renderCareer();
        showToast(`🗑️ تم حذف الدورة "${removed.name}"`, {
          onUndo: () => {
            App.state.courses.splice(idx, 0, removed);
            saveState();
            renderCareer();
            showToast('↩️ تمت استعادة الدورة');
          }
        });
      } else if (t.dataset.delIdea) {
        const removed = App.state.ideas.find((x) => String(x.id) === t.dataset.delIdea);
        if (!removed) return;
        const idx = App.state.ideas.indexOf(removed);
        App.state.ideas = App.state.ideas.filter((x) => String(x.id) !== t.dataset.delIdea);
        saveState();
        renderOverview();
        showToast(`🗑️ تم حذف الفكرة "${removed.text}"`, {
          onUndo: () => {
            App.state.ideas.splice(idx, 0, removed);
            saveState();
            renderOverview();
            showToast('↩️ تمت استعادة الفكرة بنجاح ✨');
          }
        });
      } else if (t.dataset.toggleMoved) {
        const task = (App.state.dailyMovedTasks || []).find((x) => String(x.id) === t.dataset.toggleMoved);
        if (task) {
          task.done = !task.done;
          App.state.weeklyPoints = Math.min(100, Math.max(0, App.state.weeklyPoints + (task.done ? 5 : -5)));
          if (task.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderOverview();
          renderPlanner();
        }
      } else if (t.dataset.delMoved) {
        const list = App.state.dailyMovedTasks || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delMoved);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.dailyMovedTasks = list.filter((x) => String(x.id) !== t.dataset.delMoved);
        saveState();
        renderPlanner();
        showToast(`🗑️ تم حذف المهمة "${removed.title}"`, {
          onUndo: () => {
            App.state.dailyMovedTasks.splice(idx, 0, removed);
            saveState();
            renderPlanner();
            showToast('↩️ تمت استعادة المهمة ✨');
          }
        });
      } else if (t.dataset.readExtra) {
        const extra = window.AuraSpiritual && window.AuraSpiritual.EXTRA_TEXTS && window.AuraSpiritual.EXTRA_TEXTS[t.dataset.readExtra];
        if (extra) openSpiritualReader(extra.title, extra.source, extra.fullText);
      } else if (t.dataset.previewDayIdx !== undefined) {
        renderWeeklySchedulePreview(Number(t.dataset.previewDayIdx));
      } else if (t.id === 'weeklyPreviewBackTodayBtn') {
        renderWeeklySchedulePreview(new Date().getDay());
      } else if (t.id === 'weeklyPreviewScheduleTaskBtn') {
        const dIdx = t.dataset.previewDay !== undefined ? t.dataset.previewDay : String(selectedWeeklyPreviewDay);
        if ($('#smartTaskTitleInput')) $('#smartTaskTitleInput').value = '';
        if ($('#smartTaskSectionSelect')) $('#smartTaskSectionSelect').value = 'general';
        if ($('#smartTaskRecurrenceSelect')) $('#smartTaskRecurrenceSelect').value = 'weekly';
        if ($('#smartTaskWeekDaySelect')) $('#smartTaskWeekDaySelect').value = String(dIdx);
        updateSmartAutoPreviewUI();
        openModal('smartTaskModal');
        setTimeout(() => { if ($('#smartTaskTitleInput')) $('#smartTaskTitleInput').focus(); }, 60);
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
        const task = (App.state.smartTasks || []).find((x) => String(x.id) === t.dataset.toggleSt);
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
        const list = App.state.smartTasks || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delSt);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.smartTasks = list.filter((x) => String(x.id) !== t.dataset.delSt);
        saveState();
        renderSmartTasks();
        renderWeeklySchedulePreview();
        showToast(`🗑️ تم حذف المهمة "${removed.title}"`, {
          onUndo: () => {
            App.state.smartTasks.splice(idx, 0, removed);
            saveState();
            renderSmartTasks();
            renderWeeklySchedulePreview();
            showToast('↩️ تمت استعادة المهمة المتكررة ✨');
          }
        });
      } else if (t.dataset.toggleHday !== undefined) {
        ensureSpiritualState();
        const dIdx = Number(t.dataset.toggleHday);
        const set = new Set((App.state.husbandDays || [5, 6]).map(Number));
        if (set.has(dIdx)) set.delete(dIdx);
        else set.add(dIdx);
        App.state.husbandDays = Array.from(set).sort((a, b) => a - b);
        saveState();
        renderSmartTasks();
        renderWeeklySchedulePreview();
        updateSmartAutoPreviewUI();
        showToast('🤍 تم تحديث أيام تواجد زوجك للجدولة الذكية');
      } else if (t.dataset.stFilter) {
        currentSmartTaskFilter = t.dataset.stFilter;
        $$('#smartTasksFilterBar [data-st-filter]').forEach((b) =>
          b.classList.toggle('active-state', b.dataset.stFilter === currentSmartTaskFilter)
        );
        renderSmartTasks();
      }
    });
  };

  // =========================================================================
  // v62: Milestones & Achievements Archive (`state.milestonesArchive`)
  // =========================================================================
  let selectedMilestoneFilter = 'all';

  const ensureMilestonesState = () => {
    if (!Array.isArray(App.state.milestonesArchive)) {
      App.state.milestonesArchive = [];
    }
    return App.state.milestonesArchive;
  };

  const renderMilestonesArchive = () => {
    const box = $('#milestonesArchiveList');
    if (!box) return;
    const list = ensureMilestonesState();
    if ($('#milestonesCountBadge')) {
      $('#milestonesCountBadge').textContent = `${list.length} محطة محفوظة`;
    }
    const filtered = list
      .filter((m) => selectedMilestoneFilter === 'all' || m.category === selectedMilestoneFilter)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    box.innerHTML = filtered.length
      ? filtered
          .map((m) => {
            const catIcon = m.category === 'متجر أوراد البنفسج' ? '🕯️' : m.category === 'شهادة' ? '🎓' : m.category === 'صحة وعافية' ? '🌸' : '✨';
            return `
        <div class="glass-card-inner ms-card">
          <div class="flex-between mb-6" style="gap:6px;">
            <span class="badge badge-gold">${catIcon} ${escapeHtml(m.category)}</span>
            <div class="flex-gap">
              ${m.date ? `<span class="text-muted" style="font-size:0.75rem;">📅 ${escapeHtml(m.date)}</span>` : ''}
              <button type="button" class="btn btn-sm" data-del-ms="${escapeHtml(String(m.id))}" title="حذف">✕</button>
            </div>
          </div>
          <strong style="font-size:0.96rem; display:block;">🏆 ${escapeHtml(m.title)}</strong>
          ${m.note ? `<p class="text-muted mt-4" style="font-size:0.8rem;">${escapeHtml(m.note)}</p>` : ''}
        </div>`;
          })
          .join('')
      : '<p class="text-muted" style="font-size:0.83rem;">سجّلي أول محطة جميلة أو إنجاز هذا العام ليبقى ذكرى دافئة تفخرين بها دائماً 🏆✨</p>';
  };

  const bindMilestonesArchiveEvents = () => {
    // v63: Seed Career Roadmap Foundational Courses non-destructively (no duplicates, keeps existing courses)
    if ($('#seedCareerRoadmapCoursesBtn')) {
      $('#seedCareerRoadmapCoursesBtn').addEventListener('click', (e) => {
        if (!App.state.study || typeof App.state.study !== 'object') {
          App.state.study = defaultState().study;
        }
        if (!Array.isArray(App.state.study.coursesList)) {
          App.state.study.coursesList = [];
        }
        const defaults = (defaultState().study && defaultState().study.coursesList) || [];
        const existingTitles = new Set(App.state.study.coursesList.map((c) => String((c && c.title) || '').trim()));
        const existingIds = new Set(App.state.study.coursesList.map((c) => String((c && c.id) || '').trim()));
        let addedCount = 0;
        defaults.forEach((course) => {
          if (!existingIds.has(course.id) && !existingTitles.has(course.title.trim())) {
            App.state.study.coursesList.push({ ...course, createdAt: todayISO() });
            addedCount += 1;
          }
        });
        App.state.study.coursesSeededV63 = true;
        if (addedCount > 0) {
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderCareer();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗺️✨ تمت إضافة ${addedCount} دورات من خارطة التعلم المقترحة بدون مساس بدوراتكِ الحالية!`);
        } else {
          showToast('✅ جميع دورات خارطة التعلم المقترحة مضافة بالفعل في قائمتكِ ✨');
        }
      });
    }

    if ($('#addMilestoneBtn')) {
      $('#addMilestoneBtn').addEventListener('click', (e) => {
        const titleEl = $('#msTitleInput');
        const catEl = $('#msCategorySelect');
        const dateEl = $('#msDateInput');
        const noteEl = $('#msNoteInput');
        const title = titleEl ? titleEl.value.trim() : '';
        if (!title) return showToast('اكتبي عنوان المحطة أو الإنجاز أولاً 🏆');
        const list = ensureMilestonesState();
        list.unshift({
          id: `ms-${Date.now()}`,
          title,
          category: catEl ? catEl.value : 'إنجاز شخصي',
          date: (dateEl && dateEl.value) || todayISO(),
          note: noteEl ? noteEl.value.trim() : ''
        });
        if (titleEl) titleEl.value = '';
        if (dateEl) dateEl.value = '';
        if (noteEl) noteEl.value = '';
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderMilestonesArchive();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🏆✨ تم حفظ "${title}" في أرشيف المحطات الجميلة!`);
      });
    }

    document.addEventListener('click', (e) => {
      const card = e.target.closest('#milestonesArchiveCard');
      if (!card) return;
      const filterBtn = e.target.closest('[data-ms-filter]');
      if (filterBtn) {
        selectedMilestoneFilter = filterBtn.dataset.msFilter || 'all';
        $$('#milestonesFilterBar [data-ms-filter]').forEach((b) =>
          b.classList.toggle('active-state', b.dataset.msFilter === selectedMilestoneFilter)
        );
        renderMilestonesArchive();
        return;
      }
      const delBtn = e.target.closest('[data-del-ms]');
      if (delBtn) {
        const list = ensureMilestonesState();
        const idx = list.findIndex((x) => String(x.id) === String(delBtn.dataset.delMs));
        if (idx >= 0) {
          const [removed] = list.splice(idx, 1);
          saveState();
          renderMilestonesArchive();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف المحطة "${removed.title}"`, {
            onUndo: () => {
              list.splice(idx, 0, removed);
              saveState();
              renderMilestonesArchive();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
      }
    });
  };

  App.renderOverview = renderOverview;
  App.renderPlanner = renderPlanner;
  App.renderMilestonesArchive = renderMilestonesArchive;
  App.renderWeeklySchedulePreview = renderWeeklySchedulePreview;
  App.renderCareer = renderCareer;
  App.renderArtStudio = renderArtStudio;
  App.renderSpiritualAndDates = renderSpiritualAndDates;
  App.renderPrayerTimes = renderPrayerTimes;
  App.renderSmartTasks = renderSmartTasks;
  App.fetchAhsaPrayerTimes = fetchAhsaPrayerTimes;

  App.registerRenderer(renderSpiritualAndDates);
  App.registerRenderer(renderPrayerTimes);
  App.registerRenderer(renderSmartTasks);
  App.registerRenderer(renderOverview);
  App.registerRenderer(renderNextStepNow);
  App.registerRenderer(renderPlanner);
  App.registerRenderer(renderMilestonesArchive);
  App.registerRenderer(renderCareer);
  App.registerBinder(bindPlannerSpiritualEvents);
  App.registerBinder(bindMilestonesArchiveEvents);
})();