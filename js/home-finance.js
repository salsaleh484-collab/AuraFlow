/* ==========================================================================
   AuraFlow — Home, Cat (Prep & Daily Care), Plants, Fish & Finance (js/home-finance.js)
   ========================================================================== */

(() => {
  'use strict';

  const App = window.AuraApp;
  const { $, $$, escapeHtml, todayISO, daysUntil, saveState, showToast, burstSparkles, openModal, closeModal, defaultState, addToGroceries } = App;
  const renderAll = () => App.renderAll();
  const ensureHomeCleaningState = () => {
    const defHome = defaultState().home;
    if (!App.state.home || typeof App.state.home !== 'object') {
      App.state.home = defHome;
    }
    const h = App.state.home;
    if (h.cleaningMode !== 'moving' && h.cleaningMode !== 'regular') {
      h.cleaningMode = 'moving';
    }
    if (!Array.isArray(h.movingPhases) || !h.movingPhases.length) {
      h.movingPhases = defHome.movingPhases;
    }
    if (!Array.isArray(h.movingPacking)) {
      h.movingPacking = defHome.movingPacking;
    }
    if (!h.regularSchedule || typeof h.regularSchedule !== 'object') {
      h.regularSchedule = defHome.regularSchedule;
    }
    ['daily', 'weekly', 'periodic'].forEach((k) => {
      if (!Array.isArray(h.regularSchedule[k])) h.regularSchedule[k] = defHome.regularSchedule[k];
    });
    if (!Array.isArray(h.cleaningSupplies)) {
      h.cleaningSupplies = (defHome.cleaningSupplies || []).map((x) => ({ ...x }));
    }
    if (!Array.isArray(h.goBag)) {
      h.goBag = (defHome.goBag || []).map((x) => ({ ...x }));
    }
    if (typeof h.movingGraduated !== 'boolean') {
      h.movingGraduated = false;
    }
    if (typeof h.movingGraduatedDate !== 'string') {
      h.movingGraduatedDate = '';
    }
    return h;
  };

  const formatDaysSinceCleaned = (isoDate) => {
    if (!isoDate) return { label: 'لم يُسجّل بعد', cls: 'badge-sky', style: 'opacity:0.75;' };
    const start = new Date(`${isoDate}T00:00:00`);
    const now = new Date(`${todayISO()}T00:00:00`);
    if (isNaN(start.getTime())) return { label: 'لم يُسجّل بعد', cls: 'badge-sky', style: 'opacity:0.75;' };
    const diffDays = Math.max(0, Math.round((now - start) / (1000 * 60 * 60 * 24)));
    if (diffDays === 0) return { label: '✨ اليوم', cls: 'badge-mint', style: '' };
    if (diffDays === 1) return { label: 'منذ يوم واحد', cls: 'badge-mint', style: '' };
    if (diffDays === 2) return { label: 'منذ يومين', cls: 'badge-sky', style: '' };
    if (diffDays <= 6) return { label: `منذ ${diffDays} أيام`, cls: 'badge-sky', style: '' };
    return { label: `منذ ${diffDays} يوم ⏰`, cls: 'badge-peach', style: '' };
  };

  const renderGoBag = () => {
    const listEl = $('#goBagList');
    if (!listEl) return;
    const h = ensureHomeCleaningState();
    const bag = h.goBag || [];
    const done = bag.filter((x) => x.done).length;
    if ($('#goBagCountBadge')) {
      $('#goBagCountBadge').textContent = `${done} / ${bag.length} جاهز`;
      $('#goBagCountBadge').className = `badge ${done === bag.length && bag.length > 0 ? 'badge-mint' : 'badge-gold'}`;
    }
    listEl.innerHTML = bag.length
      ? bag
          .map(
            (item) => `
          <div class="check-item ${item.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-gobag="${escapeHtml(item.id)}">
              <span class="custom-check">${item.done ? '✓' : ''}</span>
              <span class="check-text">${escapeHtml(item.text)}</span>
            </div>
            <button type="button" class="btn btn-sm" data-del-gobag="${escapeHtml(item.id)}" title="حذف">✕</button>
          </div>`
          )
          .join('')
      : '<p class="text-muted">الشنطة فارغة — أضيفي أساسيات الخروج السريع 👜</p>';
  };

  const CLEANING_SUPPLY_STATUS_META = {
    available: { label: '🟢 متوفر', badgeClass: 'badge-mint' },
    low: { label: '🟡 قارب', badgeClass: 'badge-gold' },
    out: { label: '🔴 نفد', badgeClass: 'badge-rose' }
  };

  const renderCleaningSupplies = () => {
    const listEl = $('#cleaningSuppliesList');
    if (!listEl) return;
    const h = ensureHomeCleaningState();
    const supplies = h.cleaningSupplies || [];

    const outCount = supplies.filter((x) => x.status === 'out').length;
    const lowCount = supplies.filter((x) => x.status === 'low').length;
    if ($('#cleaningSuppliesCountBadge')) {
      $('#cleaningSuppliesCountBadge').textContent =
        outCount > 0
          ? `${supplies.length} أصناف • 🔴 ${outCount} نفد`
          : lowCount > 0
            ? `${supplies.length} أصناف • 🟡 ${lowCount} قارب`
            : `${supplies.length} أصناف • 🟢 مكتمل`;
    }

    listEl.innerHTML = supplies.length
      ? supplies
          .map((item) => {
            const st = item.status === 'low' || item.status === 'out' ? item.status : 'available';
            const meta = CLEANING_SUPPLY_STATUS_META[st] || CLEANING_SUPPLY_STATUS_META.available;
            return `
              <div class="cleaning-supply-item status-${escapeHtml(st)}">
                <div class="flex-between" style="align-items:flex-start; gap:8px;">
                  <strong style="font-size:0.9rem; line-height:1.45;">🫧 ${escapeHtml(item.name)}</strong>
                  <button type="button" class="btn btn-sm" data-csup-del="${escapeHtml(item.id)}" title="حذف الصنف">✕</button>
                </div>
                <div class="flex-between" style="gap:8px; margin-top:auto;">
                  <span class="badge ${meta.badgeClass}">${meta.label}</span>
                  <select class="cleaning-supply-status-select" data-csup-status="${escapeHtml(item.id)}" aria-label="حالة ${escapeHtml(item.name)}">
                    <option value="available" ${st === 'available' ? 'selected' : ''}>🟢 متوفر</option>
                    <option value="low" ${st === 'low' ? 'selected' : ''}>🟡 قارب</option>
                    <option value="out" ${st === 'out' ? 'selected' : ''}>🔴 نفد</option>
                  </select>
                </div>
              </div>`;
          })
          .join('')
      : '<p class="text-muted">لا توجد منظفات أو أدوات مسجلة بعد — أضيفي أول صنف من الأسفل 🧴</p>';
  };

  const getCleaningGroupArray = (groupKey) => {
    const h = ensureHomeCleaningState();
    if (groupKey === 'packing') return h.movingPacking;
    if (groupKey.startsWith('phase:')) {
      const pid = groupKey.slice(6);
      const ph = h.movingPhases.find((p) => p.id === pid);
      return ph ? ph.tasks : null;
    }
    if (groupKey.startsWith('reg:')) {
      const rk = groupKey.slice(4);
      return h.regularSchedule[rk] || null;
    }
    return null;
  };

  const getCleaningGroupOptions = (mode) => {
    const h = ensureHomeCleaningState();
    if (mode === 'moving') {
      return [
        ...h.movingPhases.map((ph) => ({ value: `phase:${ph.id}`, label: `📦 ${ph.title}` })),
        { value: 'packing', label: '🧳 خطة فرز الشنط وتفريغ الشقة الحالية' }
      ];
    }
    return [
      { value: 'reg:daily', label: '☀️ مهام يومية' },
      { value: 'reg:weekly', label: '📅 مهام أسبوعية' },
      { value: 'reg:periodic', label: '🔄 مهام دورية (شهري / ربع سنوي)' }
    ];
  };

  const renderCleaningTaskRow = (task, groupKey) => `
    <div class="cleaning-task-item ${task.done ? 'checked' : ''} ${task.isRestDay ? 'rest-day-item' : ''}">
      <div class="check-left" data-toggle-ctask="${groupKey}|${task.id}" style="align-items:flex-start;">
        <span class="custom-check" style="margin-top:2px;">${task.done ? '✓' : ''}</span>
        <div>
          <div class="cleaning-task-text" style="font-size:0.86rem; font-weight:600; line-height:1.45;">${escapeHtml(task.text)}</div>
          <div class="cleaning-task-meta">
            ${task.duration ? `<span class="cleaning-meta-pill">⏱️ ${escapeHtml(task.duration)}</span>` : ''}
            ${task.frequency ? `<span class="cleaning-meta-pill">🔄 ${escapeHtml(task.frequency)}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="cleaning-task-actions">
        <button type="button" class="btn btn-sm" data-edit-ctask="${groupKey}|${task.id}" title="تعديل المهمة والمدة والتكرار">✏️</button>
        <button type="button" class="btn btn-sm" data-del-ctask="${groupKey}|${task.id}" title="حذف المهمة">✕</button>
      </div>
    </div>`;

  const renderDualCleaningCard = () => {
    const body = $('#cleaningScheduleBody');
    if (!body) return;
    const h = ensureHomeCleaningState();
    const isMoving = h.cleaningMode === 'moving';
    const isGraduated = Boolean(h.movingGraduated);

    const gradBtn = $('#graduateMovingBtn');
    const settledBanner = $('#movingSettledBanner');
    const settledDateEl = $('#movingSettledDateText');
    const segWrap = $('#cleaningModeSegmentedWrap');
    if (gradBtn) gradBtn.classList.toggle('hidden', isGraduated);
    if (settledBanner) settledBanner.classList.toggle('hidden', !isGraduated);
    if (settledDateEl && isGraduated) {
      settledDateEl.textContent = h.movingGraduatedDate
        ? `تم الانتقال والاستقرار بحمد الله بتاريخ ${h.movingGraduatedDate} — مهام النقل المؤقتة محفوظة في الأرشيف والوضع الدائم والعناية بالقطة مفعّلان ✨`
        : 'تم الانتقال والاستقرار بحمد الله — مهام النقل المؤقتة محفوظة في الأرشيف والوضع الدائم والعناية بالقطة مفعّلان ✨';
    }
    if (segWrap) segWrap.classList.toggle('hidden', isGraduated && !isMoving);

    if ($('#cleaningModeMovingBtn')) $('#cleaningModeMovingBtn').classList.toggle('active', isMoving);
    if ($('#cleaningModeRegularBtn')) $('#cleaningModeRegularBtn').classList.toggle('active', !isMoving);

    let totalTasks = 0;
    let doneTasks = 0;

    if (isMoving) {
      const phaseCardsHtml = h.movingPhases
        .map((ph) => {
          const tasks = Array.isArray(ph.tasks) ? ph.tasks : [];
          const pDone = tasks.filter((t) => t.done).length;
          totalTasks += tasks.length;
          doneTasks += pDone;
          return `
            <div class="cleaning-phase-card">
              <div class="cleaning-phase-head">
                <div>
                  <strong style="font-size:0.93rem;">🏗️ ${escapeHtml(ph.title)}</strong>
                  ${ph.subtitle ? `<div class="text-muted" style="font-size:0.78rem; margin-top:2px;">${escapeHtml(ph.subtitle)}</div>` : ''}
                </div>
                <div class="flex-gap" style="flex-shrink:0;">
                  <span class="badge ${pDone === tasks.length && tasks.length > 0 ? 'badge-mint' : 'badge-sky'}">${pDone}/${tasks.length}</span>
                  <button type="button" class="btn btn-sm" data-add-ctask="phase:${ph.id}" title="إضافة مهمة لهذه المرحلة">+</button>
                </div>
              </div>
              <div class="check-list">
                ${tasks.length ? tasks.map((t) => renderCleaningTaskRow(t, `phase:${ph.id}`)).join('') : '<p class="text-muted">لا توجد مهام في هذه المرحلة.</p>'}
              </div>
            </div>`;
        })
        .join('');

      const packTasks = h.movingPacking || [];
      const packDone = packTasks.filter((t) => t.done).length;
      totalTasks += packTasks.length;
      doneTasks += packDone;

      const packingHtml = `
        <div class="cleaning-phase-card packing-highlight mt-12">
          <div class="cleaning-phase-head">
            <div>
              <strong style="font-size:0.95rem;">🧳 خطة فرز الشنط وتفريغ الشقة الحالية</strong>
              <div class="text-muted" style="font-size:0.8rem; margin-top:2px;">تنظيم هادئ وتدريجي بدون إرهاق حتى يوم النقل ✨</div>
            </div>
            <div class="flex-gap" style="flex-shrink:0;">
              <span class="badge badge-gold">${packDone}/${packTasks.length}</span>
              <button type="button" class="btn btn-sm btn-gold" data-add-ctask="packing">+ مهمة فرز</button>
            </div>
          </div>
          <div class="check-list">
            ${packTasks.length ? packTasks.map((t) => renderCleaningTaskRow(t, 'packing')).join('') : '<p class="text-muted">لا توجد مهام فرز حالياً.</p>'}
          </div>
        </div>`;

      body.innerHTML = `<div class="cleaning-groups-grid">${phaseCardsHtml}</div>${packingHtml}`;
    } else {
      const groups = [
        { key: 'reg:daily', title: '☀️ التنظيف اليومي', sub: 'لمسات يومية خفيفة تحافظ على هدوء الشقة', tasks: h.regularSchedule.daily || [], badge: 'badge-mint' },
        { key: 'reg:weekly', title: '📅 الجدول الأسبوعي', sub: 'مهمة رئيسية واحدة يومياً + راحة كاملة يوم الجمعة 🌿', tasks: h.regularSchedule.weekly || [], badge: 'badge-sky' },
        { key: 'reg:periodic', title: '🔄 التنظيف الدوري (شهري / ربع سنوي)', sub: 'تنظيف عميق للمفروشات والأجهزة على فترات متباعدة', tasks: h.regularSchedule.periodic || [], badge: 'badge-plum' }
      ];

      const regularHtml = groups
        .map((g) => {
          const gDone = g.tasks.filter((t) => t.done).length;
          totalTasks += g.tasks.length;
          doneTasks += gDone;
          return `
            <div class="cleaning-phase-card">
              <div class="cleaning-phase-head">
                <div>
                  <strong style="font-size:0.94rem;">${g.title}</strong>
                  <div class="text-muted" style="font-size:0.78rem; margin-top:2px;">${g.sub}</div>
                </div>
                <div class="flex-gap" style="flex-shrink:0;">
                  <span class="badge ${g.badge}">${gDone}/${g.tasks.length}</span>
                  <button type="button" class="btn btn-sm" data-add-ctask="${g.key}" title="إضافة مهمة">+</button>
                </div>
              </div>
              <div class="check-list">
                ${g.tasks.length ? g.tasks.map((t) => renderCleaningTaskRow(t, g.key)).join('') : '<p class="text-muted">لا توجد مهام بعد — اضغطي + لإضافة مهمة.</p>'}
              </div>
            </div>`;
        })
        .join('');

      body.innerHTML = `<div class="cleaning-groups-grid">${regularHtml}</div>`;
    }

    if ($('#cleaningModeProgressBadge')) {
      $('#cleaningModeProgressBadge').textContent = `${doneTasks} / ${totalTasks} منجز`;
    }
  };

  const renderHome = () => {
    renderDualCleaningCard();
    renderCleaningSupplies();
    renderGoBag();
    const catArrived = Boolean(App.state.catArrived);
    if (!Array.isArray(App.state.catPrepChecklist)) {
      App.state.catPrepChecklist = defaultState().catPrepChecklist;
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
      $('#catExpectedDateInput').value = App.state.catExpectedDate || '';
    }
    if ($('#catCountdownBadge')) {
      if (App.state.catExpectedDate) {
        const remDays = daysUntil(App.state.catExpectedDate);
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
      $('#catPrepChecklistEl').innerHTML = App.state.catPrepChecklist.length
        ? App.state.catPrepChecklist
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

    $('#dailyCatHomeList').innerHTML = App.state.dailyCatHome
      .map(
        (item) => `
      <div class="check-item ${item.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-cat="${item.id}">
          <span class="custom-check">${item.done ? '✓' : ''}</span>
          <span class="check-text">${escapeHtml(item.text)}</span>
        </div>
        <div class="flex-gap" style="flex-shrink:0;">
          <button type="button" class="btn btn-icon btn-sm" data-edit-cat="${item.id}" title="تعديل المهمة">✏️</button>
          <button type="button" class="btn btn-icon btn-sm" data-del-cat="${item.id}" title="حذف المهمة">✕</button>
        </div>
      </div>`
      )
      .join('');

    $('#catInventoryList').innerHTML = App.state.catInventory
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
    $('#roomsScheduleGrid').innerHTML = App.state.roomsSchedule
      .map(
        (dayObj) => `
      <div class="room-day-card ${dayObj.dayIndex === todayDayIdx ? 'today-highlight' : ''}">
        <div class="flex-between">
          <strong>${dayObj.day}</strong>
          ${dayObj.dayIndex === todayDayIdx ? '<span class="badge">اليوم</span>' : ''}
        </div>
        <div class="check-list">
          ${dayObj.tasks
            .map((t) => {
              const cleanMeta = formatDaysSinceCleaned(t.lastCleaned);
              return `
            <div class="check-item ${t.done ? 'checked' : ''}" style="padding:7px 9px; gap:6px;">
              <div class="check-left" data-toggle-room="${dayObj.dayIndex}:${t.id}" style="flex:1; min-width:0;">
                <span class="custom-check">${t.done ? '✓' : ''}</span>
                <span class="check-text" style="font-size:0.84rem;">${escapeHtml(t.text)}</span>
              </div>
              <span class="badge ${cleanMeta.cls}" style="font-size:0.7rem; white-space:nowrap; ${cleanMeta.style}" title="${t.lastCleaned ? `آخر تنظيف: ${t.lastCleaned}` : 'اضغطي لتسجيل تنظيف اليوم'}">${cleanMeta.label}</span>
            </div>`;
            })
            .join('')}
        </div>
      </div>`
      )
      .join('');

    // Plants (Bamboo & Future Plants)
    const nature = App.state.homeNature || { plants: [], fish: [] };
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

    renderHusbandCorner();
  };

  // =========================================================================
  // Husband Corner & Weekly Touches of Care
  // =========================================================================
  const ensureHusbandCornerState = () => {
    const def = defaultState().husbandCorner;
    if (!App.state.husbandCorner || typeof App.state.husbandCorner !== 'object') {
      App.state.husbandCorner = def;
    }
    const hc = App.state.husbandCorner;
    if (!hc.preferences || typeof hc.preferences !== 'object') {
      hc.preferences = { ...def.preferences };
    }
    if (!Array.isArray(hc.weeklyTouches)) {
      hc.weeklyTouches = def.weeklyTouches;
    }
    if (!Array.isArray(hc.occasions)) {
      hc.occasions = [];
    }
    return hc;
  };

  const renderHusbandCorner = () => {
    if (!$('#husbandCornerCard')) return;
    const hc = ensureHusbandCornerState();
    const prefs = hc.preferences;

    const setIfIdle = (sel, val) => {
      const el = $(sel);
      if (el && document.activeElement !== el) el.value = val || '';
    };
    setIfIdle('#husbandPrefDrink', prefs.drink);
    setIfIdle('#husbandPrefFood', prefs.food);
    setIfIdle('#husbandPrefSizes', prefs.sizes);
    setIfIdle('#husbandPrefLoves', prefs.loves);

    const touches = hc.weeklyTouches;
    const doneCount = touches.filter((t) => t.done).length;
    if ($('#husbandTouchesBadge')) {
      $('#husbandTouchesBadge').textContent = `${doneCount} / ${touches.length} لمسة`;
    }

    if ($('#husbandTouchesList')) {
      $('#husbandTouchesList').innerHTML = touches.length
        ? touches
            .map(
              (t) => `
          <div class="check-item ${t.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-htouch="${t.id}">
              <span class="custom-check">${t.done ? '✓' : ''}</span>
              <span>${escapeHtml(t.text)}</span>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm" data-edit-htouch="${t.id}" title="تعديل">✏️</button>
              <button type="button" class="btn btn-sm" data-del-htouch="${t.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted">أضيفي لمسات الاهتمام الأسبوعية اللطيفة هنا 🤍</p>';
    }

    const occs = hc.occasions.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
    if ($('#husbandOccasionsCountBadge')) {
      $('#husbandOccasionsCountBadge').textContent = `${occs.length} مناسبة`;
    }
    if ($('#husbandOccasionsList')) {
      $('#husbandOccasionsList').innerHTML = occs.length
        ? occs
            .map((o) => {
              let badgeHtml = '';
              if (o.date) {
                const rem = daysUntil(o.date);
                if (rem === 0) badgeHtml = '<span class="badge badge-gold">🎉 اليوم!</span>';
                else if (rem > 0) badgeHtml = `<span class="badge badge-mint">متبقي ${rem} يوم</span>`;
                else badgeHtml = `<span class="badge badge-peach">مضى ${Math.abs(rem)} يوم</span>`;
              }
              return `
          <div class="check-item">
            <div>
              <strong>🎉 ${escapeHtml(o.title)}</strong>
              <div class="text-muted" style="font-size:0.8rem;">
                ${o.date ? `📅 ${escapeHtml(o.date)}` : 'بدون تاريخ محدد'}
                ${o.note ? ` • 💭 ${escapeHtml(o.note)}` : ''}
              </div>
            </div>
            <div class="flex-gap">
              ${badgeHtml}
              <button type="button" class="btn btn-sm" data-del-hocc="${o.id}" title="حذف المناسبة">✕</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted">لا توجد مناسبات مسجلة بعد — أضيفي ذكرى زواجكم أو مناسباتكم الجميلة 🎉</p>';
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

  const renderMonthlyInsights = () => {
    if (!$('#monthlyInsightsCard')) return;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const monthPrefix = `${year}-${String(month).padStart(2, '0')}-`;

    let monthLabel = `${year}/${month}`;
    try {
      monthLabel = new Intl.DateTimeFormat('ar-SA', { month: 'long', year: 'numeric' }).format(now);
    } catch {
      // fallback
    }
    if ($('#monthlyInsightsMonthBadge')) {
      $('#monthlyInsightsMonthBadge').textContent = `🗓️ ${monthLabel}`;
    }

    // 1. Most Consistent Habit this Month
    const habitCounts = new Map();
    const bumpHabit = (label) => {
      const clean = String(label || '').trim();
      if (!clean) return;
      habitCounts.set(clean, (habitCounts.get(clean) || 0) + 1);
    };

    const habitLog = (App.state && App.state.habitLog) || {};
    Object.keys(habitLog).forEach((iso) => {
      if (!iso.startsWith(monthPrefix)) return;
      const dayMap = habitLog[iso] || {};
      Object.values(dayMap).forEach((lbl) => bumpHabit(lbl));
    });

    const prayerNames = {
      fajr: 'صلاة الفجر 🕌',
      dhuhr: 'صلاة الظهر ☀️',
      asr: 'صلاة العصر 🌤️',
      maghrib: 'صلاة المغرب 🌇',
      isha: 'صلاة العشاء 🌙'
    };
    const prayersByDay = (App.state.spiritual && App.state.spiritual.prayersDoneByDay) || {};
    Object.keys(prayersByDay).forEach((iso) => {
      if (!iso.startsWith(monthPrefix)) return;
      const pDay = prayersByDay[iso] || {};
      Object.keys(pDay).forEach((pKey) => {
        if (pDay[pKey] && prayerNames[pKey]) bumpHabit(prayerNames[pKey]);
      });
    });

    // Fallback to today's completed routine tasks if monthly log is still empty
    if (habitCounts.size === 0 && App.state.dailyRoutine && Array.isArray(App.state.dailyRoutine.phases)) {
      App.state.dailyRoutine.phases.forEach((ph) => {
        (ph.tasks || []).forEach((t) => {
          if (t.done) bumpHabit(t.text);
        });
      });
    }

    let topHabit = '';
    let topCount = 0;
    habitCounts.forEach((cnt, lbl) => {
      if (cnt > topCount) {
        topCount = cnt;
        topHabit = lbl;
      }
    });

    if ($('#insightTopHabitVal')) {
      $('#insightTopHabitVal').textContent = topHabit || 'لم تُسجّل عادات بعد';
    }
    if ($('#insightTopHabitSub')) {
      $('#insightTopHabitSub').textContent = topCount > 0
        ? `التزمتِ بها ${topCount} ${topCount === 1 ? 'مرة' : 'مرات'} هذا الشهر ✨`
        : 'أنجزي أي مهمة من روتينكِ اليومي لتظهر هنا 🌿';
    }

    // 2. No-Spend Days this Month
    const spendingByDay = (App.state.finance && App.state.finance.spendingByDay) || {};
    let noSpendDays = 0;
    let loggedDays = 0;
    Object.keys(spendingByDay).forEach((iso) => {
      if (!iso.startsWith(monthPrefix)) return;
      const val = Number(spendingByDay[iso]);
      if (!Number.isNaN(val)) {
        loggedDays += 1;
        if (val === 0) noSpendDays += 1;
      }
    });

    if ($('#insightNoSpendVal')) {
      $('#insightNoSpendVal').textContent = `${noSpendDays} يوم`;
    }
    if ($('#insightNoSpendSub')) {
      if (loggedDays > 0) {
        const pct = Math.round((noSpendDays / loggedDays) * 100);
        $('#insightNoSpendSub').textContent = `من أصل ${loggedDays} يوم مسجّل (${pct}% التزام مالي) 💚`;
      } else {
        $('#insightNoSpendSub').textContent = 'سجّلي أيام عدم الصرف (0 ر.س) في تقويم المصاريف أدناه 🌿';
      }
    }

    // 3. Weight Change from InBody
    const inbody = ((App.state.fitness && App.state.fitness.inbody) || [])
      .filter((r) => r && r.weight !== undefined && r.weight !== null && !Number.isNaN(Number(r.weight)))
      .slice()
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));

    const monthInbody = inbody.filter((r) => String(r.date || '').startsWith(monthPrefix));
    const valEl = $('#insightWeightDeltaVal');
    const subEl = $('#insightWeightDeltaSub');

    if (valEl && subEl) {
      let baseRec = null;
      let latestRec = null;
      let scopeText = '';

      if (monthInbody.length >= 2) {
        baseRec = monthInbody[0];
        latestRec = monthInbody[monthInbody.length - 1];
        scopeText = `خلال هذا الشهر (${baseRec.weight} ← ${latestRec.weight} كجم)`;
      } else if (inbody.length >= 2) {
        baseRec = inbody[inbody.length - 2];
        latestRec = inbody[inbody.length - 1];
        scopeText = `مقارنة بآخر قياسين (${baseRec.weight} ← ${latestRec.weight} كجم)`;
      }

      if (baseRec && latestRec) {
        const delta = Math.round((Number(latestRec.weight) - Number(baseRec.weight)) * 10) / 10;
        const sign = delta > 0 ? '+' : '';
        valEl.textContent = `${sign}${delta} كجم`;
        valEl.classList.toggle('text-mint', delta < 0);
        valEl.classList.toggle('text-gold', delta === 0);
        subEl.textContent = scopeText;
      } else if (inbody.length === 1) {
        valEl.textContent = `${inbody[0].weight} كجم`;
        valEl.classList.remove('text-mint');
        subEl.textContent = `آخر قياس مسجّل (${inbody[0].date || 'حديثاً'}) — أضيفي قياساً جديداً للمقارنة`;
      } else {
        valEl.textContent = '--';
        valEl.classList.remove('text-mint');
        subEl.textContent = 'سجّلي قياسات InBody من قسم اللياقة لمتابعة التغيّر';
      }
    }
  };

  const renderFinance = () => {
    renderMonthlyInsights();
    const f = App.state.finance;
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
      .slice(0, 12)
      .map(
        (item) => `
      <div class="check-item">
        <span>${item.type === 'add' ? '➕' : item.type === 'gift' ? '🎁' : '➖'} ${escapeHtml(item.note)}</span>
        <div class="flex-gap" style="flex-shrink:0;">
          <strong class="${item.type === 'deduct' ? '' : 'text-gold'}">${item.amount} ر.س</strong>
          <button type="button" class="btn btn-icon btn-sm" data-del-hlog="${item.id}" title="حذف العملية">✕</button>
        </div>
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


  const bindHomeFinanceEvents = () => {
    // Home: Cat Inventory
    $('#addCatInvBtn').addEventListener('click', () => {
      const name = $('#catInvName').value.trim();
      const date = $('#catInvDate').value || todayISO();
      const note = $('#catInvNote').value.trim() || 'متابعة 6 شهور';
      if (!name) return;
      App.state.catInventory.unshift({ id: Date.now(), name, date, note });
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

      App.state.finance.pctEssentials = pE;
      App.state.finance.pctSavings = pS;
      App.state.finance.pctTreat = pT;
      App.state.finance.essentialsBalance += Math.round((amount * pE) / 100);
      App.state.finance.savingsBalance += Math.round((amount * pS) / 100);
      App.state.finance.treatBalance += Math.round((amount * pT) / 100);
      $('#incomeAmountInput').value = '';
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderFinance();
      if (App.renderOverview) App.renderOverview();
      showToast(`💰 تم تقسيم ${amount} ر.س على صناديقك الثلاثة!`);
    });

    $('#savingsGoalInput').addEventListener('change', (e) => {
      App.state.finance.savingsGoal = Math.max(100, Number(e.target.value) || 5000);
      saveState();
      renderFinance();
    });

    // Finance: Wallet 2 (Home & Gift)
    const handleHomeWallet = (type) => {
      const amount = Number($('#homeWalletInput').value);
      if (!amount || amount <= 0) return showToast('أدخلي المبلغ أولاً');
      const note = $('#homeWalletNote').value.trim() || (type === 'add' ? 'مصروف بيت' : type === 'gift' ? 'هدية شخصية' : 'مشتريات بيت');
      if (type === 'add') {
        App.state.finance.homeWalletBalance += amount;
      } else if (type === 'deduct') {
        App.state.finance.homeWalletBalance = Math.max(0, App.state.finance.homeWalletBalance - amount);
      } else if (type === 'gift') {
        App.state.finance.treatBalance += amount;
      }
      App.state.finance.homeWalletLog.push({ id: Date.now(), type, amount, note, date: todayISO() });
      $('#homeWalletInput').value = '';
      $('#homeWalletNote').value = '';
      saveState();
      renderFinance();
      if (App.renderOverview) App.renderOverview();
      showToast(type === 'gift' ? `🎁 تم تحويل ${amount} ر.س مباشرة لصندوق الدلع!` : '✅ تم تحديث محفظة مصروف البيت');
    };
    $('#addHomeFundBtn').addEventListener('click', () => handleHomeWallet('add'));
    $('#deductHomeFundBtn').addEventListener('click', () => handleHomeWallet('deduct'));
    $('#giftToTreatBtn').addEventListener('click', () => handleHomeWallet('gift'));

    // Finance: Wallet 1 Quick Deduct (Treat / Essentials)
    const handleWallet1Deduct = (bucket) => {
      const amount = Number($('#wallet1DeductInput') && $('#wallet1DeductInput').value);
      if (!amount || amount <= 0) return showToast('أدخلي مبلغ الخصم أولاً 💸');
      const note = ($('#wallet1DeductNoteInput') && $('#wallet1DeductNoteInput').value.trim()) || (bucket === 'treat' ? 'مشتريات دلع' : 'أساسيات والقطة');
      if (bucket === 'treat') {
        App.state.finance.treatBalance = Math.max(0, (Number(App.state.finance.treatBalance) || 0) - amount);
      } else {
        App.state.finance.essentialsBalance = Math.max(0, (Number(App.state.finance.essentialsBalance) || 0) - amount);
      }
      if ($('#wallet1DeductInput')) $('#wallet1DeductInput').value = '';
      if ($('#wallet1DeductNoteInput')) $('#wallet1DeductNoteInput').value = '';
      saveState();
      renderFinance();
      if (App.renderOverview) App.renderOverview();
      showToast(
        bucket === 'treat'
          ? `🎀 تم خصم ${amount} ر.س (${note}) من صندوق الدلع`
          : `🐱 تم خصم ${amount} ر.س (${note}) من رصيد الأساسيات والقطة`
      );
    };
    if ($('#deductTreatBtn')) $('#deductTreatBtn').addEventListener('click', () => handleWallet1Deduct('treat'));
    if ($('#deductEssentialsBtn')) $('#deductEssentialsBtn').addEventListener('click', () => handleWallet1Deduct('essentials'));

    // Add New Daily Cat Task
    if ($('#addDailyCatTaskBtn')) {
      $('#addDailyCatTaskBtn').addEventListener('click', (e) => {
        const text = ($('#newDailyCatTaskInput') && $('#newDailyCatTaskInput').value.trim()) || '';
        if (!text) return showToast('اكتبي اسم المهمة اليومية للقطة أولاً 🐱');
        if (!Array.isArray(App.state.dailyCatHome)) App.state.dailyCatHome = [];
        App.state.dailyCatHome.push({
          id: 'cat-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          text,
          done: false
        });
        if ($('#newDailyCatTaskInput')) $('#newDailyCatTaskInput').value = '';
        saveState();
        if (App.renderOverview) App.renderOverview();
        renderHome();
        burstSparkles(e.clientX, e.clientY);
        showToast('🐱 تمت إضافة مهمة عناية يومية جديدة ✨');
      });
    }

    // Finance: 72-Hour Impulse Box
    $('#addImpulseBtn').addEventListener('click', () => {
      const name = $('#impulseItemInput').value.trim();
      const price = Number($('#impulsePriceInput').value) || 0;
      if (!name) return;
      App.state.finance.impulseBox.unshift({ id: Date.now(), name, price, addedAt: Date.now() });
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
        App.state.finance.reverseTamara = App.state.finance.reverseTamara || [];
        App.state.finance.reverseTamara.unshift({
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
      if (val === '') delete App.state.finance.spendingByDay[editingSpendDay];
      else App.state.finance.spendingByDay[editingSpendDay] = Math.max(0, Number(val));
      saveState();
      closeModal('spendModal');
      renderAll();
    });

    // Home Nature: Plants (Bamboo) & Fish
    if ($('#addPlantBtn')) {
      $('#addPlantBtn').addEventListener('click', (e) => {
        const name = $('#newPlantNameInput').value.trim();
        if (!name) return showToast('أدخلي اسم النبتة أولاً 🎍');
        App.state.homeNature = App.state.homeNature || { plants: [], fish: [] };
        App.state.homeNature.plants.push({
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
        App.state.homeNature = App.state.homeNature || { plants: [], fish: [] };
        App.state.homeNature.fish.push({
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

    // ---- Dual-Apartment Cleaning & Moving Schedule Events ----
    let editingCleaningCtx = null; // { groupKey, taskId } or null for add

    const openCleaningModal = (defaultGroupKey = null, taskId = null) => {
      const h = ensureHomeCleaningState();
      const sel = $('#cleaningTaskGroupSelect');
      if (!sel) return;
      const options = getCleaningGroupOptions(h.cleaningMode);
      sel.innerHTML = options.map((o) => `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`).join('');

      if (defaultGroupKey && taskId) {
        editingCleaningCtx = { groupKey: defaultGroupKey, taskId };
        const arr = getCleaningGroupArray(defaultGroupKey) || [];
        const existing = arr.find((t) => String(t.id) === String(taskId));
        if (!existing) return;
        sel.value = defaultGroupKey;
        if ($('#cleaningTaskModalTitle')) $('#cleaningTaskModalTitle').textContent = '✏️ تعديل مهمة التنظيف';
        if ($('#cleaningTaskTextInput')) $('#cleaningTaskTextInput').value = existing.text || '';
        if ($('#cleaningTaskDurationInput')) $('#cleaningTaskDurationInput').value = existing.duration || '';
        if ($('#cleaningTaskFreqInput')) $('#cleaningTaskFreqInput').value = existing.frequency || '';
      } else {
        editingCleaningCtx = null;
        if (defaultGroupKey && options.some((o) => o.value === defaultGroupKey)) {
          sel.value = defaultGroupKey;
        }
        if ($('#cleaningTaskModalTitle')) $('#cleaningTaskModalTitle').textContent = '🧹 إضافة مهمة تنظيف جديدة';
        if ($('#cleaningTaskTextInput')) $('#cleaningTaskTextInput').value = '';
        if ($('#cleaningTaskDurationInput')) $('#cleaningTaskDurationInput').value = '20 دقيقة';
        if ($('#cleaningTaskFreqInput')) {
          $('#cleaningTaskFreqInput').value = h.cleaningMode === 'moving' ? 'مرة واحدة' : 'أسبوعي';
        }
      }
      openModal('cleaningTaskModal');
      setTimeout(() => { if ($('#cleaningTaskTextInput')) $('#cleaningTaskTextInput').focus(); }, 60);
    };

    if ($('#openAddCleaningTaskBtn')) {
      $('#openAddCleaningTaskBtn').addEventListener('click', () => openCleaningModal(null, null));
    }

    if ($('#saveCleaningTaskBtn')) {
      $('#saveCleaningTaskBtn').addEventListener('click', (e) => {
        const targetGroup = $('#cleaningTaskGroupSelect') ? $('#cleaningTaskGroupSelect').value : '';
        const text = ($('#cleaningTaskTextInput') && $('#cleaningTaskTextInput').value.trim()) || '';
        const duration = ($('#cleaningTaskDurationInput') && $('#cleaningTaskDurationInput').value.trim()) || '';
        const frequency = ($('#cleaningTaskFreqInput') && $('#cleaningTaskFreqInput').value.trim()) || '';

        if (!text) return showToast('أدخلي نص المهمة أولاً 🧹');
        const destArr = getCleaningGroupArray(targetGroup);
        if (!destArr) return;

        if (editingCleaningCtx) {
          const srcArr = getCleaningGroupArray(editingCleaningCtx.groupKey);
          const idx = srcArr ? srcArr.findIndex((t) => String(t.id) === String(editingCleaningCtx.taskId)) : -1;
          if (idx > -1) {
            const updated = { ...srcArr[idx], text, duration, frequency };
            if (editingCleaningCtx.groupKey === targetGroup) {
              srcArr[idx] = updated;
            } else {
              srcArr.splice(idx, 1);
              destArr.push(updated);
            }
            showToast('✅ تم تحديث المهمة والمدة والتكرار!');
          }
        } else {
          destArr.push({
            id: 'ct-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            text,
            duration,
            frequency,
            done: false
          });
          burstSparkles(e.clientX, e.clientY);
          showToast(`🧹 تمت إضافة "${text}" إلى جدول التنظيف!`);
        }

        editingCleaningCtx = null;
        saveState();
        closeModal('cleaningTaskModal');
        renderDualCleaningCard();
      });
    }

    document.addEventListener('click', (e) => {
      const modeBtn = e.target.closest('[data-cleaning-mode]');
      if (modeBtn) {
        const h = ensureHomeCleaningState();
        const nextMode = modeBtn.dataset.cleaningMode;
        if (nextMode === 'moving' || nextMode === 'regular') {
          h.cleaningMode = nextMode;
          saveState();
          renderDualCleaningCard();
          showToast(
            nextMode === 'moving'
              ? '📦 تم التبديل إلى وضع الانتقال وتجهيز الشقة الجديدة'
              : '🏡 تم التبديل إلى الوضع الدائم للشقة'
          );
        }
        return;
      }

      const addBtn = e.target.closest('[data-add-ctask]');
      if (addBtn) {
        openCleaningModal(addBtn.dataset.addCtask, null);
        return;
      }

      const editBtn = e.target.closest('[data-edit-ctask]');
      if (editBtn) {
        const [groupKey, taskId] = editBtn.dataset.editCtask.split('|');
        openCleaningModal(groupKey, taskId);
        return;
      }

      const toggleTask = e.target.closest('[data-toggle-ctask]');
      if (toggleTask) {
        const [groupKey, taskId] = toggleTask.dataset.toggleCtask.split('|');
        const arr = getCleaningGroupArray(groupKey);
        const task = arr && arr.find((t) => String(t.id) === String(taskId));
        if (task) {
          task.done = !task.done;
          if (task.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderDualCleaningCard();
        }
        return;
      }

      const delBtn = e.target.closest('[data-del-ctask]');
      if (delBtn) {
        const [groupKey, taskId] = delBtn.dataset.delCtask.split('|');
        const arr = getCleaningGroupArray(groupKey);
        if (!arr) return;
        const idx = arr.findIndex((t) => String(t.id) === String(taskId));
        if (idx === -1) return;
        const [removed] = arr.splice(idx, 1);
        saveState();
        renderDualCleaningCard();
        showToast(`🗑️ تم حذف "${removed.text}"`, {
          onUndo: () => {
            arr.splice(idx, 0, removed);
            saveState();
            renderDualCleaningCard();
            showToast('↩️ تمت استعادة مهمة التنظيف ✨');
          }
        });
      }
    });

    // ---- Cat Pre-Arrival Prep Mode Events (Home & Overview) ----
    const setCatArrivedMode = (arrived, ev) => {
      App.state.catArrived = Boolean(arrived);
      App.state.catPrepMode = !App.state.catArrived;
      saveState();
      renderHome();
      App.renderOverview();
      if (arrived && ev && ev.clientX) burstSparkles(ev.clientX, ev.clientY);
      showToast(
        arrived
          ? '🎉 مبروك! تم تفعيل وضع العناية اليومية بقطتكِ الصغيرة 🐱✨'
          : '🛍️ تم تفعيل وضع التجهيز قبل الاستلام لقطتكِ 🐱'
      );
    };

    if ($('#catModeWaitingBtn')) {
      $('#catModeWaitingBtn').addEventListener('click', (e) => setCatArrivedMode(false, e));
    }
    if ($('#catModeArrivedBtn')) {
      $('#catModeArrivedBtn').addEventListener('click', (e) => setCatArrivedMode(true, e));
    }
    if ($('#catExpectedDateInput')) {
      $('#catExpectedDateInput').addEventListener('change', (e) => {
        App.state.catExpectedDate = e.target.value || '';
        saveState();
        renderHome();
        App.renderOverview();
        if (App.state.catExpectedDate) {
          showToast('📅 تم حفظ موعد استلام قطتكِ المتوقع وتحديث العدّ التنازلي 🐱');
        }
      });
    }
    if ($('#addCatPrepBtn')) {
      $('#addCatPrepBtn').addEventListener('click', () => {
        const txt = ($('#newCatPrepInput') && $('#newCatPrepInput').value.trim()) || '';
        if (!txt) return;
        if (!Array.isArray(App.state.catPrepChecklist)) App.state.catPrepChecklist = [];
        App.state.catPrepChecklist.push({ id: 'cp-' + Date.now(), text: txt, done: false });
        if ($('#newCatPrepInput')) $('#newCatPrepInput').value = '';
        saveState();
        renderHome();
        App.renderOverview();
        showToast(`🐱 تمت إضافة "${txt}" إلى قائمة تجهيز القطة`);
      });
    }

    // Delegated toggle & delete for Cat Prep Checklist (works in both Overview & Home)
    document.addEventListener('click', (e) => {
      const togglePrep = e.target.closest('[data-toggle-catprep]');
      if (togglePrep) {
        if (!Array.isArray(App.state.catPrepChecklist)) return;
        const item = App.state.catPrepChecklist.find((x) => x.id === togglePrep.dataset.toggleCatprep);
        if (!item) return;
        item.done = !item.done;
        if (item.done) burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHome();
        App.renderOverview();
        return;
      }
      const delPrep = e.target.closest('[data-del-catprep]');
      if (delPrep) {
        if (!Array.isArray(App.state.catPrepChecklist)) return;
        const removed = App.state.catPrepChecklist.find((x) => x.id === delPrep.dataset.delCatprep);
        if (!removed) return;
        const idx = App.state.catPrepChecklist.indexOf(removed);
        App.state.catPrepChecklist = App.state.catPrepChecklist.filter((x) => x.id !== delPrep.dataset.delCatprep);
        saveState();
        renderHome();
        App.renderOverview();
        showToast(`🗑️ تم حذف "${removed.text}"`, {
          onUndo: () => {
            App.state.catPrepChecklist.splice(idx, 0, removed);
            saveState();
            renderHome();
            App.renderOverview();
            showToast('↩️ تمت استعادة عنصر تجهيز القطة ✨');
          }
        });
      }
    });


    // Delegated Clicks for Home, Cat, Rooms, Plants, Fish & Finance
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-toggle-cat], [data-edit-cat], [data-del-cat], [data-del-hlog], [data-toggle-room], [data-del-catinv], [data-spend-day], [data-del-impulse], [data-toggle-tamara], [data-del-tamara], [data-water-plant], [data-fert-plant], [data-grocery-plant], [data-del-plant], [data-feed-fish], [data-water-fish], [data-filter-fish], [data-grocery-fish], [data-del-fish]');
      if (!t) return;

      if (t.dataset.editCat) {
        const item = App.state.dailyCatHome.find((x) => x.id === t.dataset.editCat);
        if (item) {
          const updated = prompt('تعديل مهمة العناية اليومية للقطة:', item.text || '');
          if (updated === null || !updated.trim()) return;
          item.text = updated.trim();
          saveState();
          if (App.renderOverview) App.renderOverview();
          renderHome();
          showToast('✏️ تم تعديل المهمة بنجاح ✨');
        }
        return;
      }
      if (t.dataset.delCat) {
        const list = App.state.dailyCatHome || [];
        const removed = list.find((x) => x.id === t.dataset.delCat);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.dailyCatHome = list.filter((x) => x.id !== t.dataset.delCat);
        saveState();
        if (App.renderOverview) App.renderOverview();
        renderHome();
        showToast(`🗑️ تم حذف المهمة "${removed.text}"`, {
          onUndo: () => {
            App.state.dailyCatHome.splice(idx, 0, removed);
            saveState();
            if (App.renderOverview) App.renderOverview();
            renderHome();
            showToast('↩️ تمت استعادة المهمة ✨');
          }
        });
        return;
      }
      if (t.dataset.delHlog) {
        const log = App.state.finance.homeWalletLog || [];
        const removed = log.find((x) => String(x.id) === t.dataset.delHlog);
        if (!removed) return;
        const idx = log.indexOf(removed);
        App.state.finance.homeWalletLog = log.filter((x) => String(x.id) !== t.dataset.delHlog);
        if (removed.type === 'add') {
          App.state.finance.homeWalletBalance = Math.max(0, (Number(App.state.finance.homeWalletBalance) || 0) - Number(removed.amount || 0));
        } else if (removed.type === 'deduct') {
          App.state.finance.homeWalletBalance = (Number(App.state.finance.homeWalletBalance) || 0) + Number(removed.amount || 0);
        } else if (removed.type === 'gift') {
          App.state.finance.treatBalance = Math.max(0, (Number(App.state.finance.treatBalance) || 0) - Number(removed.amount || 0));
        }
        saveState();
        renderAll();
        showToast(`🗑️ تم حذف العملية "${removed.note}"`, {
          onUndo: () => {
            App.state.finance.homeWalletLog.splice(idx, 0, removed);
            if (removed.type === 'add') {
              App.state.finance.homeWalletBalance += Number(removed.amount || 0);
            } else if (removed.type === 'deduct') {
              App.state.finance.homeWalletBalance = Math.max(0, App.state.finance.homeWalletBalance - Number(removed.amount || 0));
            } else if (removed.type === 'gift') {
              App.state.finance.treatBalance += Number(removed.amount || 0);
            }
            saveState();
            renderAll();
            showToast('↩️ تمت استعادة العملية بنجاح ✨');
          }
        });
        return;
      }

      if (t.dataset.toggleCat) {
        const item = App.state.dailyCatHome.find((x) => x.id === t.dataset.toggleCat);
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderOverview) App.renderOverview();
          renderHome();
        }
      } else if (t.dataset.toggleRoom) {
        const [dIdx, rId] = t.dataset.toggleRoom.split(':');
        const dayObj = App.state.roomsSchedule.find((d) => String(d.dayIndex) === dIdx);
        const task = dayObj && dayObj.tasks.find((x) => x.id === rId);
        if (task) {
          task.done = !task.done;
          if (task.done) {
            task.lastCleaned = todayISO();
            burstSparkles(e.clientX, e.clientY);
          }
          saveState();
          renderHome();
        }
      } else if (t.dataset.delCatinv) {
        const removed = App.state.catInventory.find((i) => String(i.id) === t.dataset.delCatinv);
        if (!removed) return;
        const idx = App.state.catInventory.indexOf(removed);
        App.state.catInventory = App.state.catInventory.filter((i) => String(i.id) !== t.dataset.delCatinv);
        saveState();
        renderHome();
        showToast(`🗑️ تم حذف "${removed.name}"`, {
          onUndo: () => {
            App.state.catInventory.splice(idx, 0, removed);
            saveState();
            renderHome();
          }
        });
      } else if (t.dataset.spendDay) {
        editingSpendDay = t.dataset.spendDay;
        if ($('#spendModalTitle')) $('#spendModalTitle').textContent = `تسجيل صرف يوم ${editingSpendDay}`;
        const existing = App.state.finance.spendingByDay[editingSpendDay];
        if ($('#spendDayAmountInput')) $('#spendDayAmountInput').value = existing !== undefined ? existing : '';
        openModal('spendModal');
      } else if (t.dataset.delImpulse) {
        const removed = App.state.finance.impulseBox.find((i) => String(i.id) === t.dataset.delImpulse);
        if (!removed) return;
        const idx = App.state.finance.impulseBox.indexOf(removed);
        App.state.finance.impulseBox = App.state.finance.impulseBox.filter((i) => String(i.id) !== t.dataset.delImpulse);
        saveState();
        renderFinance();
        showToast(`🗑️ تم حذف "${removed.name}"`, {
          onUndo: () => {
            App.state.finance.impulseBox.splice(idx, 0, removed);
            saveState();
            renderFinance();
          }
        });
      } else if (t.dataset.toggleTamara) {
        const [itemId, mIdxStr] = t.dataset.toggleTamara.split(':');
        const mIdx = Number(mIdxStr);
        const item = (App.state.finance.reverseTamara || []).find((x) => String(x.id) === itemId);
        if (item && Array.isArray(item.paidMonths)) {
          item.paidMonths[mIdx] = !item.paidMonths[mIdx];
          const allPaid = item.paidMonths.every(Boolean);
          if (item.paidMonths[mIdx]) burstSparkles(e.clientX, e.clientY);
          if (allPaid) showToast(`🎉 مبروك! "${item.name}" جاهز للشراء كاش بدون ديون!`);
          saveState();
          renderFinance();
        }
      } else if (t.dataset.delTamara) {
        const list = App.state.finance.reverseTamara || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delTamara);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.finance.reverseTamara = list.filter((x) => String(x.id) !== t.dataset.delTamara);
        saveState();
        renderFinance();
        showToast(`🗑️ تم حذف "${removed.name}"`, {
          onUndo: () => {
            App.state.finance.reverseTamara.splice(idx, 0, removed);
            saveState();
            renderFinance();
          }
        });
      } else if (t.dataset.waterPlant) {
        const p = (App.state.homeNature.plants || []).find((x) => String(x.id) === t.dataset.waterPlant);
        if (p) {
          p.lastWaterChange = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`💧 تم تسجيل تغيير ماء "${p.name}" اليوم!`);
        }
      } else if (t.dataset.fertPlant) {
        const p = (App.state.homeNature.plants || []).find((x) => String(x.id) === t.dataset.fertPlant);
        if (p) {
          p.lastFertilized = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`🌱 تم تسجيل تسميد "${p.name}" اليوم!`);
        }
      } else if (t.dataset.groceryPlant) {
        const p = (App.state.homeNature.plants || []).find((x) => String(x.id) === t.dataset.groceryPlant);
        if (p) addToGroceries(`سماد / مستلزمات ${p.name}`, 'mine');
      } else if (t.dataset.delPlant) {
        const list = App.state.homeNature.plants || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delPlant);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.homeNature.plants = list.filter((x) => String(x.id) !== t.dataset.delPlant);
        saveState();
        renderHome();
        showToast(`🗑️ تم حذف النبتة "${removed.name}"`, {
          onUndo: () => {
            App.state.homeNature.plants.splice(idx, 0, removed);
            saveState();
            renderHome();
          }
        });
      } else if (t.dataset.feedFish) {
        const f = (App.state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.feedFish);
        if (f) {
          f.fedToday = !f.fedToday;
          if (f.fedToday) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
        }
      } else if (t.dataset.waterFish) {
        const f = (App.state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.waterFish);
        if (f) {
          f.lastWaterChange = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`💧 تم تسجيل تغيير جزء من ماء حوض "${f.name}"!`);
        }
      } else if (t.dataset.filterFish) {
        const f = (App.state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.filterFish);
        if (f) {
          f.lastFilterClean = todayISO();
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHome();
          showToast(`🧽 تم تسجيل تنظيف فلتر "${f.name}"!`);
        }
      } else if (t.dataset.groceryFish) {
        const f = (App.state.homeNature.fish || []).find((x) => String(x.id) === t.dataset.groceryFish);
        if (f) addToGroceries(`أكل ومستلزمات ${f.name}`, 'mine');
      } else if (t.dataset.delFish) {
        const list = App.state.homeNature.fish || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delFish);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.homeNature.fish = list.filter((x) => String(x.id) !== t.dataset.delFish);
        saveState();
        renderHome();
        showToast(`🗑️ تم حذف "${removed.name}"`, {
          onUndo: () => {
            App.state.homeNature.fish.splice(idx, 0, removed);
            saveState();
            renderHome();
          }
        });
      }
    });

    // Husband Corner & Touches of Care Events
    const saveHusbandPrefs = (silent = false) => {
      const hc = ensureHusbandCornerState();
      hc.preferences = {
        drink: ($('#husbandPrefDrink') && $('#husbandPrefDrink').value.trim()) || '',
        food: ($('#husbandPrefFood') && $('#husbandPrefFood').value.trim()) || '',
        sizes: ($('#husbandPrefSizes') && $('#husbandPrefSizes').value.trim()) || '',
        loves: ($('#husbandPrefLoves') && $('#husbandPrefLoves').value.trim()) || ''
      };
      saveState();
      if (!silent) showToast('🤍 تم حفظ تفضيلات زوجكِ كمرجع دائم!');
    };
    if ($('#saveHusbandPrefsBtn')) {
      $('#saveHusbandPrefsBtn').addEventListener('click', () => saveHusbandPrefs(false));
    }
    ['#husbandPrefDrink', '#husbandPrefFood', '#husbandPrefSizes', '#husbandPrefLoves'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('blur', () => saveHusbandPrefs(true));
    });

    const addHusbandTouch = () => {
      const hc = ensureHusbandCornerState();
      const text = ($('#husbandTouchInput') && $('#husbandTouchInput').value.trim()) || '';
      if (!text) return showToast('اكتبي لمسة الاهتمام أولاً 🤍');
      hc.weeklyTouches.push({ id: `ht-${Date.now()}`, text, done: false });
      $('#husbandTouchInput').value = '';
      saveState();
      renderHusbandCorner();
      showToast('🌷 تمت إضافة لمسة اهتمام جديدة!');
    };
    if ($('#addHusbandTouchBtn')) $('#addHusbandTouchBtn').addEventListener('click', addHusbandTouch);
    if ($('#husbandTouchInput')) {
      $('#husbandTouchInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addHusbandTouch();
        }
      });
    }

    if ($('#resetHusbandTouchesBtn')) {
      $('#resetHusbandTouchesBtn').addEventListener('click', () => {
        const hc = ensureHusbandCornerState();
        hc.weeklyTouches.forEach((t) => (t.done = false));
        saveState();
        renderHusbandCorner();
        showToast('↺ تم تصفير لمسات الاهتمام لأسبوع جديد لطيف 🤍');
      });
    }

    const addHusbandOccasion = () => {
      const hc = ensureHusbandCornerState();
      const title = ($('#husbandOccTitleInput') && $('#husbandOccTitleInput').value.trim()) || '';
      const date = ($('#husbandOccDateInput') && $('#husbandOccDateInput').value) || '';
      const note = ($('#husbandOccNoteInput') && $('#husbandOccNoteInput').value.trim()) || '';
      if (!title) return showToast('اكتبي اسم المناسبة أولاً 🎉');
      hc.occasions.push({ id: `hocc-${Date.now()}`, title, date, note });
      $('#husbandOccTitleInput').value = '';
      if ($('#husbandOccDateInput')) $('#husbandOccDateInput').value = '';
      if ($('#husbandOccNoteInput')) $('#husbandOccNoteInput').value = '';
      saveState();
      renderHusbandCorner();
      showToast('🎉 تمت إضافة تذكير المناسبة الخاصة!');
    };
    if ($('#addHusbandOccBtn')) $('#addHusbandOccBtn').addEventListener('click', addHusbandOccasion);

    document.addEventListener('click', (e) => {
      const toggleTouch = e.target.closest('[data-toggle-htouch]');
      if (toggleTouch) {
        const hc = ensureHusbandCornerState();
        const item = hc.weeklyTouches.find((x) => String(x.id) === String(toggleTouch.dataset.toggleHtouch));
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHusbandCorner();
        }
        return;
      }
      const editTouch = e.target.closest('[data-edit-htouch]');
      if (editTouch) {
        const hc = ensureHusbandCornerState();
        const item = hc.weeklyTouches.find((x) => String(x.id) === String(editTouch.dataset.editHtouch));
        if (!item) return;
        const updated = window.prompt('تعديل لمسة الاهتمام:', item.text);
        if (updated && updated.trim()) {
          item.text = updated.trim();
          saveState();
          renderHusbandCorner();
          showToast('✏️ تم تحديث لمسة الاهتمام');
        }
        return;
      }
      const delTouch = e.target.closest('[data-del-htouch]');
      if (delTouch) {
        const hc = ensureHusbandCornerState();
        const idx = hc.weeklyTouches.findIndex((x) => String(x.id) === String(delTouch.dataset.delHtouch));
        if (idx === -1) return;
        const removed = hc.weeklyTouches[idx];
        hc.weeklyTouches.splice(idx, 1);
        saveState();
        renderHusbandCorner();
        showToast(`🗑️ تم حذف "${removed.text}"`, {
          onUndo: () => {
            hc.weeklyTouches.splice(idx, 0, removed);
            saveState();
            renderHusbandCorner();
          }
        });
        return;
      }
      const delOcc = e.target.closest('[data-del-hocc]');
      if (delOcc) {
        const hc = ensureHusbandCornerState();
        const idx = hc.occasions.findIndex((x) => String(x.id) === String(delOcc.dataset.delHocc));
        if (idx === -1) return;
        const removed = hc.occasions[idx];
        hc.occasions.splice(idx, 1);
        saveState();
        renderHusbandCorner();
        showToast(`🗑️ تم حذف المناسبة "${removed.title}"`, {
          onUndo: () => {
            hc.occasions.splice(idx, 0, removed);
            saveState();
            renderHusbandCorner();
          }
        });
        return;
      }

      const delSupply = e.target.closest('[data-csup-del]');
      if (delSupply) {
        const h = ensureHomeCleaningState();
        const idx = h.cleaningSupplies.findIndex((x) => String(x.id) === String(delSupply.dataset.csupDel));
        if (idx === -1) return;
        const removed = h.cleaningSupplies[idx];
        h.cleaningSupplies.splice(idx, 1);
        saveState();
        renderCleaningSupplies();
        showToast(`🗑️ تم حذف "${removed.name}" من مخزون المنظفات`, {
          onUndo: () => {
            h.cleaningSupplies.splice(idx, 0, removed);
            saveState();
            renderCleaningSupplies();
          }
        });
      }
    });

    // Apartment Cleaning Supplies Inventory: Status Change (auto-add to groceries on 'out') & Add New
    document.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-csup-status]');
      if (!sel) return;
      const h = ensureHomeCleaningState();
      const item = h.cleaningSupplies.find((x) => String(x.id) === String(sel.dataset.csupStatus));
      if (!item) return;
      const nextStatus = sel.value === 'low' || sel.value === 'out' ? sel.value : 'available';
      const prevStatus = item.status;
      item.status = nextStatus;
      if (nextStatus === 'out' && prevStatus !== 'out') {
        const added = App.addGroceryUnique ? App.addGroceryUnique(`🧴 ${item.name}`, true) : false;
        if (App.renderKitchen) App.renderKitchen();
        showToast(
          added
            ? `🔴 نفد "${item.name}" — تمت إضافته تلقائياً لقائمة المقاضي الذكية 🛒`
            : `🔴 تم تحديث حالة "${item.name}" إلى نفد (موجود مسبقاً في المقاضي 🛒)`
        );
      } else if (nextStatus === 'low') {
        showToast(`🟡 "${item.name}" قارب على النفاد`);
      } else {
        showToast(`🟢 "${item.name}" متوفر`);
      }
      saveState();
      renderCleaningSupplies();
    });

    const addCleaningSupply = (e) => {
      const nameEl = $('#newCleaningSupplyNameInput');
      const statusEl = $('#newCleaningSupplyStatusSelect');
      const name = nameEl ? nameEl.value.trim() : '';
      if (!name) return showToast('أدخلي اسم المنظف أو الأداة أولاً 🧴');
      const status = statusEl && (statusEl.value === 'low' || statusEl.value === 'out') ? statusEl.value : 'available';
      const h = ensureHomeCleaningState();
      h.cleaningSupplies.push({
        id: 'csup-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        name,
        status
      });
      if (nameEl) nameEl.value = '';
      if (status === 'out') {
        if (App.addGroceryUnique) App.addGroceryUnique(`🧴 ${name}`, true);
        if (App.renderKitchen) App.renderKitchen();
        showToast(`🧴 تمت إضافة "${name}" للمخزون + إضافته تلقائياً للمقاضي 🛒`);
      } else {
        showToast(`🧴🫧 تمت إضافة "${name}" إلى مخزون أدوات ومنظفات الشقة!`);
      }
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderCleaningSupplies();
    };
    if ($('#addCleaningSupplyBtn')) $('#addCleaningSupplyBtn').addEventListener('click', addCleaningSupply);
    if ($('#newCleaningSupplyNameInput')) {
      $('#newCleaningSupplyNameInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCleaningSupply(e);
        }
      });
    }

    // One-Click Move Graduation ("🎉 تم الانتقال والاستقرار بحمد الله")
    if ($('#graduateMovingBtn')) {
      $('#graduateMovingBtn').addEventListener('click', (e) => {
        const h = ensureHomeCleaningState();
        const prevState = {
          cleaningMode: h.cleaningMode,
          movingGraduated: h.movingGraduated,
          movingGraduatedDate: h.movingGraduatedDate,
          movingArchivedSnapshot: h.movingArchivedSnapshot,
          catArrived: App.state.catArrived,
          catPrepMode: App.state.catPrepMode
        };

        h.movingArchivedSnapshot = {
          archivedAt: todayISO(),
          movingPhases: JSON.parse(JSON.stringify(h.movingPhases || [])),
          movingPacking: JSON.parse(JSON.stringify(h.movingPacking || []))
        };
        h.movingGraduated = true;
        h.movingGraduatedDate = todayISO();
        h.cleaningMode = 'regular';
        App.state.catArrived = true;
        App.state.catPrepMode = false;

        if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
        saveState();
        renderAll();
        showToast('🎉 ألف مبارك الانتقال والاستقرار بحمد الله! تم أرشفة مهام النقل وتفعيل الوضع الدائم للشقة والعناية اليومية بالقطة 🏡🐱', {
          onUndo: () => {
            h.cleaningMode = prevState.cleaningMode;
            h.movingGraduated = prevState.movingGraduated;
            h.movingGraduatedDate = prevState.movingGraduatedDate;
            h.movingArchivedSnapshot = prevState.movingArchivedSnapshot;
            App.state.catArrived = prevState.catArrived;
            App.state.catPrepMode = prevState.catPrepMode;
            saveState();
            renderAll();
            showToast('↩️ تم التراجع عن أرشفة مهام الانتقال');
          }
        });
      });
    }

    if ($('#restoreMovingModeBtn')) {
      $('#restoreMovingModeBtn').addEventListener('click', () => {
        const h = ensureHomeCleaningState();
        h.cleaningMode = h.cleaningMode === 'moving' ? 'regular' : 'moving';
        saveState();
        renderHome();
      });
    }

    // Emergency Go-Bag ("👜 حقيبة الطوارئ / شنطة الخروج")
    const addGoBagItem = (e) => {
      const inp = $('#newGoBagInput');
      const text = inp ? inp.value.trim() : '';
      if (!text) return showToast('أدخلي اسم الغرض أولاً 👜');
      const h = ensureHomeCleaningState();
      h.goBag.push({ id: `gb-${Date.now()}`, text, done: false });
      if (inp) inp.value = '';
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderGoBag();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
    };
    if ($('#addGoBagBtn')) $('#addGoBagBtn').addEventListener('click', addGoBagItem);
    if ($('#newGoBagInput')) {
      $('#newGoBagInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addGoBagItem(e);
        }
      });
    }

    if ($('#resetGoBagBtn')) {
      $('#resetGoBagBtn').addEventListener('click', () => {
        const h = ensureHomeCleaningState();
        const prevDone = h.goBag.map((x) => ({ id: x.id, done: x.done }));
        h.goBag.forEach((x) => { x.done = false; });
        saveState();
        renderGoBag();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast('↺ تم تصفير شنطة الخروج لتجهيزها للخروج القادم 👜', {
          onUndo: () => {
            prevDone.forEach((p) => {
              const found = h.goBag.find((x) => x.id === p.id);
              if (found) found.done = p.done;
            });
            saveState();
            renderGoBag();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
          }
        });
      });
    }

    document.addEventListener('click', (e) => {
      const toggleBag = e.target.closest('[data-toggle-gobag]');
      if (toggleBag) {
        const h = ensureHomeCleaningState();
        const item = h.goBag.find((x) => String(x.id) === String(toggleBag.dataset.toggleGobag));
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderGoBag();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
        return;
      }

      const delBag = e.target.closest('[data-del-gobag]');
      if (delBag) {
        const h = ensureHomeCleaningState();
        const idx = h.goBag.findIndex((x) => String(x.id) === String(delBag.dataset.delGobag));
        if (idx >= 0) {
          const [removed] = h.goBag.splice(idx, 1);
          saveState();
          renderGoBag();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف "${removed.text}" من شنطة الخروج`, {
            onUndo: () => {
              h.goBag.splice(idx, 0, removed);
              saveState();
              renderGoBag();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
      }
    });
  };

  App.renderHome = renderHome;
  App.renderFinance = renderFinance;
  App.renderMonthlyInsights = renderMonthlyInsights;

  App.registerRenderer(renderHome);
  App.registerRenderer(renderFinance);
  App.registerBinder(bindHomeFinanceEvents);
})();