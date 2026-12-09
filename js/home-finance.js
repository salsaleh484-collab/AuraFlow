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

  let monthlyReportOffset = 0; // 0 = current month, -1 = previous month, etc.
  let lastRenderedMonthlyMetrics = null;

  const ARABIC_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const buildTodayLiveArchiveEntry = () => {
    const today = todayISO();
    const phases = (App.state.dailyRoutine && Array.isArray(App.state.dailyRoutine.phases)) ? App.state.dailyRoutine.phases : [];
    const workouts = (App.state.fitness && Array.isArray(App.state.fitness.workouts)) ? App.state.fitness.workouts : [];
    let routineDone = 0;
    let routineTotal = 0;
    const incompleteTasks = [];
    phases.forEach((ph) => {
      (ph.tasks || []).forEach((t) => {
        routineTotal += 1;
        if (t.done) routineDone += 1;
        else if (t.text && String(t.text).trim()) incompleteTasks.push(String(t.text).trim());
      });
    });

    const prayersDay = (App.state.spiritual && App.state.spiritual.prayersDoneByDay && App.state.spiritual.prayersDoneByDay[today]) || {};
    const prayersDone = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter((k) => Boolean(prayersDay[k])).length;

    const spendMap = (App.state.finance && App.state.finance.spendingByDay) || {};
    const rawSpend = spendMap[today];
    const hasSpend = rawSpend !== undefined && rawSpend !== null && rawSpend !== '' && !Number.isNaN(Number(rawSpend));

    const dc = (App.state.kitchen && App.state.kitchen.dailyCalories) || {};
    const meals = Array.isArray(dc.meals) ? dc.meals : [];

    return {
      date: today,
      energy: App.state.energy || 'medium',
      weekMode: App.state.weekMode || 'achievement',
      waterMl: Number(App.state.kitchen && App.state.kitchen.waterMl) || 0,
      waterGoalMl: Number(App.state.kitchen && App.state.kitchen.waterGoalMl) || 2500,
      calories: meals.reduce((s, m) => s + (Number(m.calories) || 0), 0),
      protein: meals.reduce((s, m) => s + (Number(m.protein) || 0), 0),
      steps: Number(App.state.fitness && App.state.fitness.dailySteps) || 0,
      sleepHours: Number(App.state.fitness && App.state.fitness.sleepHours) || 0,
      routineDone,
      routineTotal,
      incompleteTasks,
      prayersDone,
      workoutsDone: workouts.filter((w) => w.done).length,
      spendAmount: hasSpend ? Number(rawSpend) : 0,
      spendLogged: hasSpend,
      isLiveToday: true
    };
  };

  const computeMonthMetrics = (year, month, includeLiveToday) => {
    const monthPrefix = `${year}-${String(month).padStart(2, '0')}-`;
    const archive = Array.isArray(App.state.dailyArchive) ? App.state.dailyArchive : [];
    const monthEntries = archive.filter((a) => a && typeof a.date === 'string' && a.date.startsWith(monthPrefix));

    const byDate = new Map();
    monthEntries.forEach((e) => byDate.set(e.date, e));
    if (includeLiveToday) {
      const live = buildTodayLiveArchiveEntry();
      if (live.date.startsWith(monthPrefix) && !byDate.has(live.date)) {
        byDate.set(live.date, live);
      }
    }
    const entries = Array.from(byDate.values()).sort((a, b) => String(a.date).localeCompare(String(b.date)));

    // Routine, Prayers, Workouts, Water, Sleep averages
    let routinePctSum = 0;
    let routineDays = 0;
    let prayersSum = 0;
    let prayersDays = 0;
    let waterMlSum = 0;
    let waterPctSum = 0;
    let waterDays = 0;
    let workoutsTotal = 0;
    let sleepSum = 0;
    let sleepDays = 0;

    const incompleteCounts = new Map();
    const weekdayWater = {};
    const weekdaySpend = {};
    let lowWaterDays = 0;
    let lowSleepDays = 0;

    entries.forEach((e) => {
      const rTot = Number(e.routineTotal) || 0;
      const rDone = Number(e.routineDone) || 0;
      if (rTot > 0) {
        routinePctSum += Math.min(100, (rDone / rTot) * 100);
        routineDays += 1;
      }

      if (typeof e.prayersDone === 'number') {
        prayersSum += e.prayersDone;
        prayersDays += 1;
      }

      const wMl = Number(e.waterMl) || 0;
      const wGoal = Math.max(500, Number(e.waterGoalMl) || 2500);
      if (wMl > 0 || !e.isLiveToday) {
        waterMlSum += wMl;
        const wPct = Math.min(100, (wMl / wGoal) * 100);
        waterPctSum += wPct;
        waterDays += 1;
        if (wPct < 60) lowWaterDays += 1;
      }

      workoutsTotal += Number(e.workoutsDone) || 0;

      const sl = Number(e.sleepHours) || 0;
      if (sl > 0) {
        sleepSum += sl;
        sleepDays += 1;
        if (sl < 6.5) lowSleepDays += 1;
      }

      // Track recurring incomplete tasks (skip live today if nothing done yet to avoid false alarms early in the day)
      const list = Array.isArray(e.incompleteTasks) ? e.incompleteTasks : [];
      if (!e.isLiveToday || rDone > 0) {
        list.forEach((taskName) => {
          const clean = String(taskName || '').trim();
          if (!clean) return;
          incompleteCounts.set(clean, (incompleteCounts.get(clean) || 0) + 1);
        });
      }

      const dObj = new Date(`${e.date}T12:00:00`);
      if (!Number.isNaN(dObj.getTime())) {
        const wd = dObj.getDay();
        if (!weekdayWater[wd]) weekdayWater[wd] = { sum: 0, count: 0 };
        if (wMl > 0 || !e.isLiveToday) {
          weekdayWater[wd].sum += wMl;
          weekdayWater[wd].count += 1;
        }
      }
    });

    // Spending summary (combine spendingByDay + archive)
    const spendingByDay = (App.state.finance && App.state.finance.spendingByDay) || {};
    let noSpendDays = 0;
    let loggedSpendDays = 0;
    let totalSpend = 0;
    const spendSeen = new Set();

    Object.keys(spendingByDay).forEach((iso) => {
      if (!iso.startsWith(monthPrefix)) return;
      const val = Number(spendingByDay[iso]);
      if (!Number.isNaN(val)) {
        spendSeen.add(iso);
        loggedSpendDays += 1;
        totalSpend += Math.max(0, val);
        if (val === 0) noSpendDays += 1;
        const dObj = new Date(`${iso}T12:00:00`);
        if (!Number.isNaN(dObj.getTime())) {
          const wd = dObj.getDay();
          if (!weekdaySpend[wd]) weekdaySpend[wd] = { sum: 0, count: 0 };
          weekdaySpend[wd].sum += Math.max(0, val);
          weekdaySpend[wd].count += 1;
        }
      }
    });
    entries.forEach((e) => {
      if (spendSeen.has(e.date)) return;
      if (e.spendLogged) {
        const val = Number(e.spendAmount) || 0;
        loggedSpendDays += 1;
        totalSpend += Math.max(0, val);
        if (val === 0) noSpendDays += 1;
      }
    });

    // Prayers fallback from prayersDoneByDay if archive is sparse
    const prayersByDay = (App.state.spiritual && App.state.spiritual.prayersDoneByDay) || {};
    if (prayersDays === 0) {
      Object.keys(prayersByDay).forEach((iso) => {
        if (!iso.startsWith(monthPrefix)) return;
        const pDay = prayersByDay[iso] || {};
        const cnt = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter((k) => Boolean(pDay[k])).length;
        prayersSum += cnt;
        prayersDays += 1;
      });
    }

    // Most consistent habit
    const habitCounts = new Map();
    const bumpHabit = (label) => {
      const clean = String(label || '').trim();
      if (!clean) return;
      habitCounts.set(clean, (habitCounts.get(clean) || 0) + 1);
    };
    const habitLog = (App.state && App.state.habitLog) || {};
    Object.keys(habitLog).forEach((iso) => {
      if (!iso.startsWith(monthPrefix)) return;
      Object.values(habitLog[iso] || {}).forEach((lbl) => bumpHabit(lbl));
    });
    const prayerNames = {
      fajr: 'صلاة الفجر 🕌',
      dhuhr: 'صلاة الظهر ☀️',
      asr: 'صلاة العصر 🌤️',
      maghrib: 'صلاة المغرب 🌇',
      isha: 'صلاة العشاء 🌙'
    };
    Object.keys(prayersByDay).forEach((iso) => {
      if (!iso.startsWith(monthPrefix)) return;
      const pDay = prayersByDay[iso] || {};
      Object.keys(pDay).forEach((k) => {
        if (pDay[k] && prayerNames[k]) bumpHabit(prayerNames[k]);
      });
    });

    let topHabit = '';
    let topHabitCount = 0;
    habitCounts.forEach((cnt, lbl) => {
      if (cnt > topHabitCount) {
        topHabitCount = cnt;
        topHabit = lbl;
      }
    });

    // Top 3 recurring incomplete tasks
    const topIncomplete = Array.from(incompleteCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({ name, count }));

    // Detect patterns (low water weekday, low sleep, high spend weekday)
    const patterns = [];
    let lowestWaterDay = null;
    Object.keys(weekdayWater).forEach((wdKey) => {
      const info = weekdayWater[wdKey];
      if (info.count >= 1) {
        const avg = Math.round(info.sum / info.count);
        if (!lowestWaterDay || avg < lowestWaterDay.avg) {
          lowestWaterDay = { dayName: ARABIC_WEEKDAYS[Number(wdKey)], avg };
        }
      }
    });
    if (lowWaterDays > 0 && lowestWaterDay) {
      patterns.push({
        icon: '💧',
        title: `انخفاض شرب الماء (${lowWaterDays} ${lowWaterDays === 1 ? 'يوم' : 'أيام'})`,
        tip: `أقل متوسط للماء كان يوم ${lowestWaterDay.dayName} (~${lowestWaterDay.avg} مل). جرّبي وضع كوب ماء بجانب قهوتكِ أو شاشة عملكِ في هذا اليوم 🌊`
      });
    }
    if (lowSleepDays > 0) {
      const avgSl = sleepDays ? Math.round((sleepSum / sleepDays) * 10) / 10 : 0;
      patterns.push({
        icon: '🌙',
        title: `ساعات نوم أقل من 6.5 ساعة (${lowSleepDays} ${lowSleepDays === 1 ? 'يوم' : 'أيام'})`,
        tip: `متوسط نومكِ المسجّل ${avgSl} ساعة — في أيام قلة النوم فعّلي وضع «طاقة منخفضة» لتخفيف المهام بدون أي ضغط 🤍`
      });
    }
    let highestSpendDay = null;
    Object.keys(weekdaySpend).forEach((wdKey) => {
      const info = weekdaySpend[wdKey];
      if (info.count >= 1 && info.sum > 0) {
        const avg = Math.round(info.sum / info.count);
        if (!highestSpendDay || avg > highestSpendDay.avg) {
          highestSpendDay = { dayName: ARABIC_WEEKDAYS[Number(wdKey)], avg };
        }
      }
    });
    if (highestSpendDay && highestSpendDay.avg > 0) {
      patterns.push({
        icon: '💳',
        title: `أعلى متوسط صرف يكون يوم ${highestSpendDay.dayName}`,
        tip: `متوسط الصرف في هذا اليوم حوالي ${highestSpendDay.avg} ر.س — يمكنكِ تخصيص ميزانية مسبقة له أو تجهيز سناك منزلي لطيف قبل الخروج 🌿`
      });
    }

    // InBody delta (weight, pbf, smm)
    const inbodyAll = ((App.state.fitness && App.state.fitness.inbody) || [])
      .filter((r) => r && r.weight !== undefined && r.weight !== null && !Number.isNaN(Number(r.weight)))
      .slice()
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    const monthInbody = inbodyAll.filter((r) => String(r.date || '').startsWith(monthPrefix));
    let baseRec = null;
    let latestRec = null;
    let scopeText = '';
    if (monthInbody.length >= 2) {
      baseRec = monthInbody[0];
      latestRec = monthInbody[monthInbody.length - 1];
      scopeText = `خلال الشهر (${baseRec.weight} ← ${latestRec.weight} كجم)`;
    } else if (monthInbody.length === 1) {
      const prevBefore = inbodyAll.filter((r) => String(r.date || '') < monthPrefix);
      if (prevBefore.length) {
        baseRec = prevBefore[prevBefore.length - 1];
        latestRec = monthInbody[0];
        scopeText = `مقارنة بآخر قياس سابق (${baseRec.weight} ← ${latestRec.weight} كجم)`;
      } else {
        latestRec = monthInbody[0];
        scopeText = `قياس واحد مسجّل (${latestRec.date})`;
      }
    } else if (includeLiveToday && inbodyAll.length >= 2) {
      baseRec = inbodyAll[inbodyAll.length - 2];
      latestRec = inbodyAll[inbodyAll.length - 1];
      scopeText = `مقارنة بآخر قياسين (${baseRec.weight} ← ${latestRec.weight} كجم)`;
    } else if (includeLiveToday && inbodyAll.length === 1) {
      latestRec = inbodyAll[0];
      scopeText = `آخر قياس مسجّل (${latestRec.date || 'حديثاً'})`;
    }

    const round1 = (v) => Math.round(v * 10) / 10;
    const weightDelta = baseRec && latestRec ? round1(Number(latestRec.weight) - Number(baseRec.weight)) : null;
    const pbfDelta =
      baseRec && latestRec && baseRec.pbf !== undefined && latestRec.pbf !== undefined
        ? round1(Number(latestRec.pbf) - Number(baseRec.pbf))
        : null;
    const smmDelta =
      baseRec && latestRec && baseRec.smm !== undefined && latestRec.smm !== undefined
        ? round1(Number(latestRec.smm) - Number(baseRec.smm))
        : null;

    return {
      year,
      month,
      monthPrefix,
      daysCount: entries.length,
      archivedDaysCount: monthEntries.length,
      routinePct: routineDays ? Math.round(routinePctSum / routineDays) : null,
      prayersAvg: prayersDays ? Math.round((prayersSum / prayersDays) * 10) / 10 : null,
      waterAvgMl: waterDays ? Math.round(waterMlSum / waterDays) : null,
      waterPct: waterDays ? Math.round(waterPctSum / waterDays) : null,
      workoutsTotal,
      sleepAvg: sleepDays ? Math.round((sleepSum / sleepDays) * 10) / 10 : null,
      totalSpend: Math.round(totalSpend),
      noSpendDays,
      loggedSpendDays,
      topHabit,
      topHabitCount,
      topIncomplete,
      patterns,
      inbody: { baseRec, latestRec, weightDelta, pbfDelta, smmDelta, scopeText }
    };
  };

  const renderMonthlyInsights = () => {
    if (!$('#monthlyInsightsCard')) return;
    const now = new Date();
    const targetDate = new Date(now.getFullYear(), now.getMonth() + monthlyReportOffset, 1);
    const prevDate = new Date(targetDate.getFullYear(), targetDate.getMonth() - 1, 1);
    const isCurrentMonth = monthlyReportOffset === 0;

    const year = targetDate.getFullYear();
    const month = targetDate.getMonth() + 1;
    let monthLabel = `${year}/${month}`;
    try {
      monthLabel = new Intl.DateTimeFormat('ar-SA', { month: 'long', year: 'numeric' }).format(targetDate);
    } catch {}

    if ($('#monthlyInsightsMonthBadge')) {
      $('#monthlyInsightsMonthBadge').textContent = `🗓️ ${monthLabel}`;
    }
    if ($('#monthlyReportNextBtn')) {
      $('#monthlyReportNextBtn').disabled = isCurrentMonth;
    }

    const cur = computeMonthMetrics(year, month, isCurrentMonth);
    const prev = computeMonthMetrics(prevDate.getFullYear(), prevDate.getMonth() + 1, false);
    lastRenderedMonthlyMetrics = { monthLabel, cur, prev };

    // 1. Routine & Habits Adherence Tile
    if ($('#insightRoutineAvgVal')) {
      $('#insightRoutineAvgVal').textContent = cur.routinePct !== null ? `${cur.routinePct}%` : '--';
    }
    if ($('#insightRoutineAvgSub')) {
      let deltaTxt = 'متوسط التزامكِ بالروتين اليومي';
      if (cur.routinePct !== null && prev.routinePct !== null) {
        const diff = cur.routinePct - prev.routinePct;
        deltaTxt = `${diff >= 0 ? '↑ +' : '↓ '}${diff}% عن الشهر السابق (${prev.routinePct}%)`;
      } else if (cur.routinePct === null) {
        deltaTxt = 'يُحتسب تلقائياً من أرشيفكِ اليومي';
      }
      $('#insightRoutineAvgSub').textContent = deltaTxt;
    }

    // 2. InBody Delta Tile (Weight, PBF, SMM)
    const valEl = $('#insightWeightDeltaVal');
    const subEl = $('#insightWeightDeltaSub');
    if (valEl && subEl) {
      const ib = cur.inbody;
      if (ib.weightDelta !== null) {
        const wSign = ib.weightDelta > 0 ? '+' : '';
        valEl.textContent = `${wSign}${ib.weightDelta} كجم`;
        valEl.classList.toggle('text-mint', ib.weightDelta < 0);
        valEl.classList.toggle('text-gold', ib.weightDelta === 0);
        const parts = [ib.scopeText];
        if (ib.pbfDelta !== null) parts.push(`الدهون: ${ib.pbfDelta > 0 ? '+' : ''}${ib.pbfDelta}%`);
        if (ib.smmDelta !== null) parts.push(`العضل: ${ib.smmDelta > 0 ? '+' : ''}${ib.smmDelta} كجم`);
        subEl.textContent = parts.join(' • ');
      } else if (ib.latestRec) {
        valEl.textContent = `${ib.latestRec.weight} كجم`;
        valEl.classList.remove('text-mint');
        const extra = [];
        if (ib.latestRec.pbf !== undefined) extra.push(`دهون ${ib.latestRec.pbf}%`);
        if (ib.latestRec.smm !== undefined) extra.push(`عضل ${ib.latestRec.smm} كجم`);
        subEl.textContent = `${ib.scopeText}${extra.length ? ' • ' + extra.join(' • ') : ''}`;
      } else {
        valEl.textContent = '--';
        valEl.classList.remove('text-mint');
        subEl.textContent = 'سجّلي قياسات InBody من قسم اللياقة لمتابعة الوزن والدهون والعضل';
      }
    }

    // 3. Spending & No-Spend Summary Tile
    if ($('#insightNoSpendVal')) {
      $('#insightNoSpendVal').textContent = `${cur.noSpendDays} يوم (0 ر.س)`;
    }
    if ($('#insightNoSpendSub')) {
      if (cur.loggedSpendDays > 0) {
        const spendDiff = prev.loggedSpendDays > 0 ? cur.totalSpend - prev.totalSpend : null;
        const diffPart =
          spendDiff !== null
            ? ` (${spendDiff <= 0 ? 'توفير ' + Math.abs(spendDiff) : '+' + spendDiff} ر.س عن السابق)`
            : '';
        $('#insightNoSpendSub').textContent = `إجمالي الصرف: ${cur.totalSpend.toLocaleString('en-US')} ر.س${diffPart}`;
      } else {
        $('#insightNoSpendSub').textContent = 'سجّلي مصاريفكِ أو أيام 0 ر.س في تقويم المصاريف أدناه 🌿';
      }
    }

    // 4. Top Habit Tile
    if ($('#insightTopHabitVal')) {
      $('#insightTopHabitVal').textContent = cur.topHabit || 'لم تُسجّل عادات بعد';
    }
    if ($('#insightTopHabitSub')) {
      $('#insightTopHabitSub').textContent = cur.topHabitCount > 0
        ? `التزمتِ بها ${cur.topHabitCount} ${cur.topHabitCount === 1 ? 'مرة' : 'مرات'} هذا الشهر ✨`
        : 'أنجزي مهامكِ اليومية لتظهر أكثر عادة ثابتة هنا 🌿';
    }

    // Mini Adherence Badges Strip
    if ($('#monthlyPrayersAvgBadge')) {
      $('#monthlyPrayersAvgBadge').textContent = cur.prayersAvg !== null ? `🕌 الصلوات: ${cur.prayersAvg} / 5` : '🕌 الصلوات: --';
    }
    if ($('#monthlyWaterAvgBadge')) {
      $('#monthlyWaterAvgBadge').textContent =
        cur.waterAvgMl !== null ? `💧 الماء: ${cur.waterAvgMl} مل (${cur.waterPct}%)` : '💧 الماء: --';
    }
    if ($('#monthlyWorkoutsAvgBadge')) {
      $('#monthlyWorkoutsAvgBadge').textContent = `🏃‍♀️ التمارين: ${cur.workoutsTotal} جلسة`;
    }
    if ($('#monthlySleepAvgBadge')) {
      $('#monthlySleepAvgBadge').textContent = cur.sleepAvg !== null ? `🌙 النوم: ${cur.sleepAvg} س` : '🌙 النوم: --';
    }
    if ($('#monthlyArchiveDaysBadge')) {
      $('#monthlyArchiveDaysBadge').textContent = `📚 أيام مسجلة: ${cur.daysCount}`;
    }

    // Smart Problem Detector: Top 3 Recurring Incomplete Tasks
    const incBox = $('#monthlyTopIncompleteList');
    if (incBox) {
      if (!cur.topIncomplete.length) {
        incBox.innerHTML = `
          <div class="diagnostic-item">
            <div class="diagnostic-item-head"><span>✨ لا توجد مهام متعثرة متكررة في هذا الشهر</span></div>
            <div class="diagnostic-item-tip">كلما تجمّعت أيام أكثر في الأرشيف اليومي، سيقترح الكاشف هنا تعديلات لطيفة للمهام التي تتكرر غير منجزة 🤍</div>
          </div>
        `;
      } else {
        incBox.innerHTML = cur.topIncomplete
          .map((item, idx) => `
            <div class="diagnostic-item">
              <div class="diagnostic-item-head">
                <span>${idx + 1}. ${escapeHtml(item.name)}</span>
                <span class="badge badge-peach">تكررت ${item.count} ${item.count === 1 ? 'مرة' : 'مرات'}</span>
              </div>
              <div class="diagnostic-item-tip">💡 اقتراح لطيف: جرّبي تحويلها إلى «نسخة الكسل دقيقتين» 🐼 أو نقلها لوقت طاقتكِ الأعلى.</div>
            </div>
          `)
          .join('');
      }
    }

    // Smart Problem Detector: Water / Sleep / Spending Patterns
    const patBox = $('#monthlyPatternsList');
    if (patBox) {
      if (!cur.patterns.length) {
        patBox.innerHTML = `
          <div class="diagnostic-item">
            <div class="diagnostic-item-head"><span>🌿 توازنكِ في الماء والنوم والصرف مستقر وجميل</span></div>
            <div class="diagnostic-item-tip">تابعي تسجيل الماء والنوم والمصاريف بهدوء لتظهر أنماط الشهر الدقيقة هنا ✨</div>
          </div>
        `;
      } else {
        patBox.innerHTML = cur.patterns
          .map((p) => `
            <div class="diagnostic-item">
              <div class="diagnostic-item-head"><span>${p.icon} ${escapeHtml(p.title)}</span></div>
              <div class="diagnostic-item-tip">${escapeHtml(p.tip)}</div>
            </div>
          `)
          .join('');
      }
    }
  };

  // =========================================================================
  // v53: Comprehensive Household Monthly Budget (`state.finance.householdBudget`)
  // =========================================================================
  const ensureHouseholdBudgetState = () => {
    if (!App.state.finance || typeof App.state.finance !== 'object') {
      App.state.finance = defaultState().finance;
    }
    const defHb = defaultState().finance.householdBudget;
    if (!App.state.finance.householdBudget || typeof App.state.finance.householdBudget !== 'object') {
      App.state.finance.householdBudget = JSON.parse(JSON.stringify(defHb));
    }
    const hb = App.state.finance.householdBudget;
    if (typeof hb.husbandBaseSalary !== 'number' || Number.isNaN(hb.husbandBaseSalary)) {
      hb.husbandBaseSalary = Math.max(0, Number(hb.husbandBaseSalary !== undefined ? hb.husbandBaseSalary : hb.monthlyIncome) || 0);
    }
    if (!Array.isArray(hb.sideIncomeLog)) {
      hb.sideIncomeLog = [];
    }
    if (typeof hb.husbandSideIncome !== 'number' || Number.isNaN(hb.husbandSideIncome)) {
      hb.husbandSideIncome = hb.sideIncomeLog.reduce((s, x) => s + Math.max(0, Number(x && x.amount) || 0), 0);
    }
    if (typeof hb.wifeAllowance !== 'number' || Number.isNaN(hb.wifeAllowance)) {
      const legacyWife = hb.personalFunAllowance && hb.personalFunAllowance.wifeLimit;
      hb.wifeAllowance = Math.max(0, Number(legacyWife !== undefined ? legacyWife : defHb.wifeAllowance) || 0);
    }
    if (typeof hb.lastResetMonth !== 'string' || !hb.lastResetMonth) {
      hb.lastResetMonth = todayISO().slice(0, 7);
    }
    if (!Array.isArray(hb.fixedGroups) || !hb.fixedGroups.length) {
      hb.fixedGroups = JSON.parse(JSON.stringify(defHb.fixedGroups));
    } else {
      hb.fixedGroups.forEach((g) => {
        if (!Array.isArray(g.items)) g.items = [];
      });
    }
    if (!Array.isArray(hb.sinkingFunds)) {
      hb.sinkingFunds = defHb.sinkingFunds.map((sf) => ({ ...sf }));
    }
    if (!Array.isArray(hb.envelopes)) {
      hb.envelopes = defHb.envelopes.map((env) => ({ ...env }));
    }
    if (!Array.isArray(hb.installments)) {
      hb.installments = [];
    }
    if (!Array.isArray(hb.jameyaList)) {
      hb.jameyaList = [];
    }
    return hb;
  };

  const ensurePersonalWalletState = () => {
    if (!App.state.finance || typeof App.state.finance !== 'object') {
      App.state.finance = defaultState().finance;
    }
    const defPw = defaultState().finance.personalWallet;
    if (!App.state.finance.personalWallet || typeof App.state.finance.personalWallet !== 'object') {
      App.state.finance.personalWallet = JSON.parse(JSON.stringify(defPw));
    }
    const pw = App.state.finance.personalWallet;
    pw.allowanceBalance = Math.max(0, Number(pw.allowanceBalance) || 0);
    pw.allowanceReceivedMonth = typeof pw.allowanceReceivedMonth === 'string' ? pw.allowanceReceivedMonth : '';
    pw.personalIncomeBalance = Math.max(0, Number(pw.personalIncomeBalance) || 0);
    if (!Array.isArray(pw.personalIncomeLog)) pw.personalIncomeLog = [];
    pw.cashVaultBalance = Math.max(0, Number(pw.cashVaultBalance) || 0);
    if (!Array.isArray(pw.cashVaultLog)) pw.cashVaultLog = [];
    if (!pw.wardrobeFund || typeof pw.wardrobeFund !== 'object') {
      pw.wardrobeFund = { balance: 0, reserved: 0, log: [] };
    }
    pw.wardrobeFund.balance = Math.max(0, Number(pw.wardrobeFund.balance) || 0);
    pw.wardrobeFund.reserved = Math.max(0, Number(pw.wardrobeFund.reserved) || 0);
    if (!Array.isArray(pw.wardrobeFund.log)) pw.wardrobeFund.log = [];
    if (!pw.socialEventsFund || typeof pw.socialEventsFund !== 'object') {
      pw.socialEventsFund = { balance: 0, spent: 0, log: [] };
    }
    pw.socialEventsFund.balance = Math.max(0, Number(pw.socialEventsFund.balance) || 0);
    pw.socialEventsFund.spent = Math.max(0, Number(pw.socialEventsFund.spent) || 0);
    if (!Array.isArray(pw.socialEventsFund.log)) pw.socialEventsFund.log = [];
    return pw;
  };

  const getPeriodicCareMonthlyTotal = () => {
    const careList = (App.state.health && Array.isArray(App.state.health.periodicCareList))
      ? App.state.health.periodicCareList
      : [];
    const factorMap = { weekly: 4, biweekly: 2, monthly: 1, bimonthly: 0.5, quarterly: 0.33, semiannual: 0.17, yearly: 0.08 };
    const total = Math.round(
      careList.reduce((sum, item) => {
        if (!item) return sum;
        const price = Math.max(0, Number(item.price) || 0);
        const factor = Number(item.monthlyFactor) || factorMap[item.freqKey] || 1;
        return sum + price * factor;
      }, 0)
    );
    return { total, count: careList.length };
  };

  const computeHouseholdBudgetMetrics = () => {
    const hb = ensureHouseholdBudgetState();
    const baseSalary = Math.max(0, Number(hb.husbandBaseSalary) || 0);
    const sideIncome = Math.max(0, Number(hb.husbandSideIncome) || 0);
    const totalIncome = baseSalary + sideIncome;

    const groups = hb.fixedGroups || [];
    let fixedTotal = 0;
    let fixedPaidCount = 0;
    let fixedTotalCount = 0;
    let fixedRemainingAmount = 0;
    groups.forEach((g) => {
      (g.items || []).forEach((it) => {
        const amt = Math.max(0, Number(it.amount) || 0);
        fixedTotal += amt;
        fixedTotalCount += 1;
        if (it.paid) fixedPaidCount += 1;
        else fixedRemainingAmount += amt;
      });
    });

    const funds = hb.sinkingFunds || [];
    const sinkingMonthlyTotal = funds.reduce((s, sf) => {
      const target = Math.max(0, Number(sf.targetAmount) || 0);
      const months = Math.max(1, parseInt(sf.cycleMonths, 10) || 1);
      return s + Math.round(target / months);
    }, 0);

    const periodicCare = getPeriodicCareMonthlyTotal();
    const periodicTotal = sinkingMonthlyTotal + periodicCare.total;

    // Active Installments (exclude completed where paidCount >= totalCount)
    const installments = hb.installments || [];
    let activeInstallmentsTotal = 0;
    let activeInstallmentsCount = 0;
    installments.forEach((inst) => {
      const totalC = Math.max(1, parseInt(inst.totalCount, 10) || 1);
      const paidC = Math.max(0, parseInt(inst.paidCount, 10) || 0);
      if (paidC < totalC) {
        activeInstallmentsTotal += Math.max(0, Number(inst.monthlyAmount) || 0);
        activeInstallmentsCount += 1;
      }
    });

    // Active Jameya (payment continues until paidMonths >= totalMonths even if payout received!)
    const jameyaList = hb.jameyaList || [];
    let activeJameyaTotal = 0;
    let activeJameyaCount = 0;
    jameyaList.forEach((jm) => {
      const totalM = Math.max(1, parseInt(jm.totalMonths, 10) || 1);
      const paidM = Math.max(0, parseInt(jm.paidMonths, 10) || 0);
      if (paidM < totalM) {
        activeJameyaTotal += Math.max(0, Number(jm.monthlyAmount) || 0);
        activeJameyaCount += 1;
      }
    });

    const fixedAndPeriodicTotal = fixedTotal + periodicTotal + activeInstallmentsTotal + activeJameyaTotal;

    const envs = hb.envelopes || [];
    const envelopesLimitTotal = envs.reduce((s, e) => s + Math.max(0, Number(e.limit) || 0), 0);
    const envelopesSpentTotal = envs.reduce((s, e) => s + Math.max(0, Number(e.spent) || 0), 0);

    const wifeAllowance = Math.max(0, Number(hb.wifeAllowance) || 0);
    const allowanceAndEnvelopesTotal = envelopesLimitTotal + wifeAllowance;

    const netForEnvelopes = Math.max(0, Math.round(totalIncome - fixedAndPeriodicTotal - wifeAllowance));
    const freeSurplus = Math.round(totalIncome - fixedAndPeriodicTotal - allowanceAndEnvelopesTotal);

    return {
      hb,
      baseSalary,
      sideIncome,
      totalIncome,
      fixedTotal,
      fixedPaidCount,
      fixedTotalCount,
      fixedRemainingAmount,
      sinkingMonthlyTotal,
      periodicCare,
      periodicTotal,
      activeInstallmentsTotal,
      activeInstallmentsCount,
      activeJameyaTotal,
      activeJameyaCount,
      fixedAndPeriodicTotal,
      envelopesLimitTotal,
      envelopesSpentTotal,
      wifeAllowance,
      allowanceAndEnvelopesTotal,
      netForEnvelopes,
      freeSurplus
    };
  };

  const updateHouseholdBudgetKpis = () => {
    if (!$('#householdBudgetCard')) return;
    const m = computeHouseholdBudgetMetrics();
    const fmt = (n) => `${Math.max(0, Math.round(n)).toLocaleString('ar-SA')} ر.س`;

    if ($('#hbTotalIncomeSub')) {
      $('#hbTotalIncomeSub').textContent =
        m.sideIncome > 0
          ? `الإجمالي المتاح للشهر: ${fmt(m.totalIncome)}`
          : 'ثابت ومحفوظ للأشهر القادمة';
    }

    if ($('#hbSideIncomeTotalVal')) {
      $('#hbSideIncomeTotalVal').textContent = m.sideIncome > 0 ? `+${fmt(m.sideIncome)}` : '0 ر.س';
    }
    if ($('#hbSideIncomeCountSub')) {
      const cnt = (m.hb.sideIncomeLog || []).length;
      $('#hbSideIncomeCountSub').textContent = cnt > 0 ? `${cnt} إضافة مسجلة هذا الشهر 🚗` : 'توصيل أو أي دخل إضافي 🚗';
    }

    if ($('#hbFixedAndPeriodicVal')) $('#hbFixedAndPeriodicVal').textContent = fmt(m.fixedAndPeriodicTotal);
    if ($('#hbFixedAndPeriodicSub')) {
      $('#hbFixedAndPeriodicSub').textContent = `أقساط: ${Math.round(m.activeInstallmentsTotal).toLocaleString('ar-SA')} • جمعيات: ${Math.round(m.activeJameyaTotal).toLocaleString('ar-SA')} • فواتير ودوري: ${Math.round(m.fixedTotal + m.periodicTotal).toLocaleString('ar-SA')} ر.س`;
    }

    if ($('#hbAllowanceAndEnvelopesVal')) $('#hbAllowanceAndEnvelopesVal').textContent = fmt(m.allowanceAndEnvelopesTotal);
    if ($('#hbAllowanceAndEnvelopesSub')) {
      $('#hbAllowanceAndEnvelopesSub').textContent = `مصروفي: ${Math.round(m.wifeAllowance).toLocaleString('ar-SA')} + أظرف: ${Math.round(m.envelopesLimitTotal).toLocaleString('ar-SA')} ر.س`;
    }

    if ($('#hbNetForEnvelopesVal')) {
      $('#hbNetForEnvelopesVal').textContent = m.baseSalary === 0 && m.sideIncome === 0
        ? 'بانتظار إدخال الراتب'
        : fmt(m.netForEnvelopes);
    }

    const surplusValEl = $('#hbFreeSurplusVal');
    const surplusTile = $('#hbSurplusTile');
    const surplusBadge = $('#hbFreeSurplusBadge');
    if (m.baseSalary === 0) {
      if (surplusValEl) {
        surplusValEl.textContent = '✨ أدخلي راتب زوجكِ لحساب التوزيع تلقائياً';
        surplusValEl.classList.add('is-calm-msg');
      }
      if (surplusTile) {
        surplusTile.classList.remove('is-positive', 'is-negative');
        surplusTile.classList.add('is-calm');
      }
      if (surplusBadge) {
        surplusBadge.className = 'badge badge-sky';
        surplusBadge.textContent = 'بانتظار الراتب الأساسي 🤍';
      }
    } else {
      // Zero scary negative numbers: show calm non-negative net or gentle guidance
      if (surplusValEl) {
        surplusValEl.textContent = m.freeSurplus >= 0 ? fmt(m.freeSurplus) : fmt(m.netForEnvelopes);
        surplusValEl.classList.remove('is-calm-msg');
      }
      if (surplusTile) {
        surplusTile.classList.remove('is-calm', 'is-negative');
        surplusTile.classList.add('is-positive');
      }
      if (surplusBadge) {
        if (m.freeSurplus >= 0) {
          surplusBadge.className = 'badge badge-mint';
          surplusBadge.textContent = 'فائض إيجابي للادخار ✨';
        } else {
          surplusBadge.className = 'badge badge-gold';
          surplusBadge.textContent = `اضغطي التوزيع التلقائي لضبط السقوف (${Math.abs(m.freeSurplus).toLocaleString('ar-SA')} ر.س) 🤍`;
        }
      }
    }

    if ($('#hbGroupsSummaryBadge')) {
      $('#hbGroupsSummaryBadge').textContent = `إجمالي الالتزامات النشطة: ${fmt(m.fixedAndPeriodicTotal)}`;
    }
    if ($('#hbEnvelopesSummaryBadge')) {
      $('#hbEnvelopesSummaryBadge').textContent = `المصروف: ${Math.round(m.envelopesSpentTotal).toLocaleString('ar-SA')} / السقف: ${Math.round(m.envelopesLimitTotal).toLocaleString('ar-SA')} ر.س`;
    }
  };

  const hbOpenGroups = new Set();

  const renderHouseholdBudget = () => {
    if (!$('#householdBudgetCard')) return;
    const m = computeHouseholdBudgetMetrics();
    const hb = m.hb;
    const currentYM = todayISO().slice(0, 7);

    // Month label & smart new-month reminder
    let monthLabel = currentYM;
    try {
      monthLabel = new Intl.DateTimeFormat('ar-SA', { month: 'long', year: 'numeric' }).format(new Date());
    } catch {}
    if ($('#hbMonthLabelBadge')) $('#hbMonthLabelBadge').textContent = `🗓️ ${monthLabel}`;
    if ($('#hbNewMonthBanner')) {
      const isNewMonthPending = Boolean(hb.lastResetMonth && hb.lastResetMonth !== currentYM);
      $('#hbNewMonthBanner').classList.toggle('hidden', !isNewMonthPending);
    }

    // Sync top & allowance inputs only if not actively focused
    const setIdleVal = (sel, val) => {
      const el = $(sel);
      if (el && document.activeElement !== el) el.value = val;
    };
    setIdleVal('#hbHusbandBaseSalaryInput', hb.husbandBaseSalary || '');
    setIdleVal('#hbWifeAllowanceInput', hb.wifeAllowance);

    updateHouseholdBudgetKpis();

    // Side Income Log List
    const sideLogEl = $('#hbSideIncomeLogList');
    if (sideLogEl) {
      const log = hb.sideIncomeLog || [];
      sideLogEl.innerHTML = log.length
        ? log
            .slice()
            .reverse()
            .map(
              (entry) => `
          <div class="hb-side-chip">
            <span>🚗 <strong class="text-gold">+${Number(entry.amount || 0).toLocaleString('ar-SA')} ر.س</strong> • ${escapeHtml(entry.note || 'توصيل')}${entry.date ? ` <span class="text-muted">(${escapeHtml(entry.date)})</span>` : ''}</span>
            <button type="button" class="btn btn-sm hb-chip-del" data-hb-del-side="${escapeHtml(String(entry.id))}" title="حذف الإضافة">✕</button>
          </div>`
            )
            .join('')
        : '<span class="text-muted" style="font-size:0.79rem;">لا توجد إضافات جانبية مسجلة هذا الشهر بعد — سجّلي أي دخل توصيل أو إضافي فور وصوله 🚗✨</span>';
    }

    // Collapsible Fixed Groups + Periodic Group (<details class="hb-group-details">)
    const groupsContainer = $('#hbFixedGroupsList');
    if (groupsContainer) {
      // Capture currently open groups before re-rendering
      groupsContainer.querySelectorAll('details.hb-group-details[data-hb-group-key]').forEach((d) => {
        const key = d.dataset.hbGroupKey;
        if (d.open) hbOpenGroups.add(key);
        else hbOpenGroups.delete(key);
      });

      const fixedGroupsHtml = (hb.fixedGroups || [])
        .map((grp) => {
          const items = grp.items || [];
          const grpTotal = items.reduce((s, it) => s + Math.max(0, Number(it.amount) || 0), 0);
          const grpPaid = items.filter((it) => Boolean(it.paid)).length;
          const allPaid = items.length > 0 && grpPaid === items.length;
          const isOpen = hbOpenGroups.has(grp.id);
          return `
        <details class="hb-group-details" data-hb-group-key="${escapeHtml(String(grp.id))}" ${isOpen ? 'open' : ''}>
          <summary class="hb-group-summary">
            <div class="hb-group-summary-title">
              <span class="hb-group-chevron" aria-hidden="true">▾</span>
              <strong>${escapeHtml(grp.icon || '📋')} ${escapeHtml(grp.title)}</strong>
            </div>
            <div class="hb-group-summary-meta">
              <span class="badge badge-gold">${grpTotal.toLocaleString('ar-SA')} ر.س</span>
              <span class="badge ${allPaid ? 'badge-mint' : 'badge-sky'}">${allPaid ? `✓ سُدد الكل (${grpPaid}/${items.length})` : `سُدد ${grpPaid}/${items.length}`}</span>
            </div>
          </summary>
          <div class="hb-group-body">
            <div class="check-list mb-10">
              ${
                items.length
                  ? items
                      .map(
                        (it) => `
                  <div class="hb-bill-row ${it.paid ? 'checked' : ''}">
                    <button type="button" class="hb-paid-toggle" data-hb-toggle-gitem="${escapeHtml(String(grp.id))}:${escapeHtml(String(it.id))}" title="${it.paid ? 'إلغاء السداد' : 'تحديد كمسدد'}" aria-label="حالة سداد ${escapeHtml(it.name)}">
                      <span class="custom-check">${it.paid ? '✓' : ''}</span>
                    </button>
                    <input type="text" class="hb-gitem-name-input" value="${escapeHtml(it.name)}" data-hb-gitem-name="${escapeHtml(String(grp.id))}:${escapeHtml(String(it.id))}" aria-label="اسم البند" />
                    <div class="hb-bill-amount-wrap">
                      <input type="number" class="hb-bill-amount-input" min="0" step="10" value="${Number(it.amount) || 0}" data-hb-gitem-amount="${escapeHtml(String(grp.id))}:${escapeHtml(String(it.id))}" aria-label="مبلغ ${escapeHtml(it.name)}" />
                      <span class="text-muted" style="font-size:0.75rem;">ر.س</span>
                      <button type="button" class="btn btn-sm" data-hb-del-gitem="${escapeHtml(String(grp.id))}:${escapeHtml(String(it.id))}" title="حذف البند">✕</button>
                    </div>
                  </div>`
                      )
                      .join('')
                  : '<p class="text-muted" style="font-size:0.82rem;">لا توجد بنود فرعية في هذه المجموعة بعد.</p>'
              }
            </div>
            <div class="hb-add-row">
              <input type="text" placeholder="بند فرعي جديد (مثلاً: اشتراك...)" data-hb-new-gitem-name="${escapeHtml(String(grp.id))}" />
              <input type="number" min="0" step="10" placeholder="المبلغ" class="hb-mini-num" data-hb-new-gitem-amount="${escapeHtml(String(grp.id))}" />
              <button type="button" class="btn btn-sm btn-primary" data-hb-add-gitem="${escapeHtml(String(grp.id))}">+ إضافة بند</button>
            </div>
          </div>
        </details>`;
        })
        .join('');

      // Group 3: Periodic Allocations (Cat 4-month order + custom sinking funds + Periodic Care live link + conditional Baby Found Box fund)
      const funds = hb.sinkingFunds || [];
      const periodicOpen = hbOpenGroups.has('hb-group-periodic');
      const healthRef = App.state.health || {};
      const babyBoxRef = healthRef.babyFoundBox || null;
      const showBabyFund = Boolean(healthRef.cycleMode === 'pregnant' || (babyBoxRef && babyBoxRef.forceShowBox));
      const babyFundHtml = showBabyFund && babyBoxRef
        ? (() => {
            const bSaved = Math.max(0, Number(babyBoxRef.savedAmount) || 0);
            const bGoal = Math.max(0, Number(babyBoxRef.savingsGoal) || 3000);
            const bPct = bGoal > 0 ? Math.min(100, Math.round((bSaved / bGoal) * 100)) : (bSaved > 0 ? 100 : 0);
            const bReady = bGoal > 0 && bSaved >= bGoal;
            return `
          <div class="hb-sf-card hb-baby-fund-card mb-10 ${bReady ? 'is-ready' : ''}">
            <div class="flex-between" style="gap:8px; flex-wrap:wrap;">
              <strong>🍼 حصالة صندوق البيبي (مربوطة تلقائياً من تبويب صحتي)</strong>
              <span class="badge ${bReady ? 'badge-mint' : 'badge-peach'}">${bReady ? '🎉 اكتمل الهدف!' : `${bPct}% من الهدف`}</span>
            </div>
            <div class="hb-sf-controls">
              <label class="hb-sf-field">
                <span class="text-muted">الهدف المالي:</span>
                <input type="number" min="0" step="100" value="${bGoal}" data-hb-baby-goal />
                <span class="text-muted">ر.س</span>
              </label>
            </div>
            <div>
              <div class="flex-between mb-6" style="font-size:0.8rem;">
                <span class="text-muted">المجمّع حالياً: <strong class="text-gold">${bSaved.toLocaleString('ar-SA')}</strong> / ${bGoal.toLocaleString('ar-SA')} ر.س</span>
                <strong>${bPct}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${bPct}%"></div></div>
            </div>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-mint" data-hb-baby-save="100">+100 ر.س</button>
              <button type="button" class="btn btn-sm btn-mint" data-hb-baby-save="250">+250 ر.س</button>
              <input type="number" min="1" step="10" placeholder="مبلغ مخصص" class="hb-mini-num" data-hb-baby-custom-input />
              <button type="button" class="btn btn-sm btn-primary" data-hb-baby-custom-add>+ تجنيب للبيبي</button>
            </div>
          </div>`;
          })()
        : '';
      const sinkingHtml = funds.length
        ? funds
            .map((sf) => {
              const target = Math.max(0, Number(sf.targetAmount) || 0);
              const months = Math.max(1, parseInt(sf.cycleMonths, 10) || 4);
              const saved = Math.max(0, Number(sf.savedAmount) || 0);
              const monthlyShare = Math.round(target / months);
              const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
              const isReady = target > 0 && saved >= target;
              return `
          <div class="hb-sf-card ${isReady ? 'is-ready' : ''}">
            <div class="flex-between" style="gap:8px; flex-wrap:wrap;">
              <input type="text" class="hb-inline-title-input" value="${escapeHtml(sf.name)}" data-hb-sf-name="${escapeHtml(String(sf.id))}" aria-label="اسم المخصص الدوري" />
              <div class="flex-gap" style="flex-shrink:0;">
                <span class="badge ${isReady ? 'badge-mint' : 'badge-plum'}">${isReady ? '🎉 جاهزة للطلب!' : `حصة الشهر: ${monthlyShare.toLocaleString('ar-SA')} ر.س`}</span>
                <button type="button" class="btn btn-sm" data-hb-del-sf="${escapeHtml(String(sf.id))}" title="حذف المخصص">✕</button>
              </div>
            </div>
            <div class="hb-sf-controls">
              <label class="hb-sf-field">
                <span class="text-muted">تكلفة الطلبية:</span>
                <input type="number" min="0" step="25" value="${target}" data-hb-sf-target="${escapeHtml(String(sf.id))}" />
                <span class="text-muted">ر.س</span>
              </label>
              <label class="hb-sf-field">
                <span class="text-muted">كل</span>
                <input type="number" class="hb-sf-months-input" min="1" max="36" value="${months}" data-hb-sf-months="${escapeHtml(String(sf.id))}" />
                <span class="text-muted">أشهر</span>
              </label>
            </div>
            <div>
              <div class="flex-between mb-6" style="font-size:0.8rem;">
                <span class="text-muted">المجمّع حالياً: <strong class="text-gold">${saved.toLocaleString('ar-SA')}</strong> / ${target.toLocaleString('ar-SA')} ر.س</span>
                <strong>${pct}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            </div>
            <div class="flex-gap" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-mint" data-hb-sf-save="${escapeHtml(String(sf.id))}">+ تجنيب حصة الشهر (${monthlyShare.toLocaleString('ar-SA')} ر.س)</button>
              <button type="button" class="btn btn-sm btn-sky" data-hb-sf-order="${escapeHtml(String(sf.id))}">🔄 تم طلب الطلبية (تصفير للدورة القادمة)</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted" style="font-size:0.82rem;">لا توجد مخصصات دورية بعد — أضيفي طلبية القطة أو أي هدف دوري 🐱📦</p>';

      const periodicGroupHtml = `
        <details class="hb-group-details" data-hb-group-key="hb-group-periodic" ${periodicOpen ? 'open' : ''}>
          <summary class="hb-group-summary">
            <div class="hb-group-summary-title">
              <span class="hb-group-chevron" aria-hidden="true">▾</span>
              <strong>🐱💅 مجموعة المخصصات الدورية</strong>
            </div>
            <div class="hb-group-summary-meta">
              <span class="badge badge-plum">${Math.round(m.periodicTotal).toLocaleString('ar-SA')} ر.س / شهر</span>
              <span class="badge badge-peach">${showBabyFund ? 'القطة + العناية + 🍼 البيبي' : 'القطة + العناية الدورية'}</span>
            </div>
          </summary>
          <div class="hb-group-body">
            <div class="hb-care-link-strip mb-10">
              <div>
                <strong>💅 العناية الدورية (مربوطة تلقائياً من تبويب صحتي)</strong>
                <div class="text-muted" style="font-size:0.76rem;">
                  ${m.periodicCare.count > 0 ? `محسوبة تلقائياً من ${m.periodicCare.count} بنود في قائمة العناية الدورية` : 'لا توجد بنود عناية دورية مسجلة حالياً في تبويب صحتي'}
                </div>
              </div>
              <span class="badge badge-peach">${Math.round(m.periodicCare.total).toLocaleString('ar-SA')} ر.س / شهر</span>
            </div>

            ${babyFundHtml}

            <div class="hb-sinking-list mb-10">${sinkingHtml}</div>

            <div class="hb-add-row hb-add-sf-row">
              <input type="text" placeholder="مخصص دوري جديد (مثلاً: صيانة سيارة، هدايا...)" data-hb-new-sf-name />
              <input type="number" min="1" step="50" placeholder="التكلفة (ر.س)" class="hb-mini-num" data-hb-new-sf-target />
              <input type="number" min="1" max="36" value="4" placeholder="أشهر" class="hb-micro-num" title="كل كم شهر؟" data-hb-new-sf-months />
              <button type="button" class="btn btn-sm btn-primary" data-hb-add-sf>+ مخصص</button>
            </div>
          </div>
        </details>`;

      // Group 0a: Smart Installments (`hb.installments`)
      const instList = hb.installments || [];
      const instOpen = hbOpenGroups.has('hb-group-installments');
      const instItemsHtml = instList.length
        ? instList
            .map((inst) => {
              const totalC = Math.max(1, parseInt(inst.totalCount, 10) || 1);
              const paidC = Math.max(0, parseInt(inst.paidCount, 10) || 0);
              const done = paidC >= totalC;
              const remainC = Math.max(0, totalC - paidC);
              const pct = Math.min(100, Math.round((paidC / totalC) * 100));
              return `
          <div class="hb-sf-card ${done ? 'is-ready' : ''}">
            <div class="flex-between" style="gap:8px; flex-wrap:wrap;">
              <strong>💳 ${escapeHtml(inst.name)}</strong>
              <div class="flex-gap">
                <span class="badge ${done ? 'badge-mint' : 'badge-gold'}">${done ? '🎉 مكتمل (مستبعد من الالتزامات)' : `${Number(inst.monthlyAmount || 0).toLocaleString('ar-SA')} ر.س / شهر`}</span>
                <button type="button" class="btn btn-sm" data-hb-del-inst="${escapeHtml(String(inst.id))}" title="حذف القسط">✕</button>
              </div>
            </div>
            <div class="flex-between" style="font-size:0.8rem;">
              <span class="text-muted">المسدد: <strong>${paidC}</strong> / ${totalC} أقساط ${done ? '' : `(متبقي ${remainC})`}</span>
              <strong>${pct}%</strong>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div class="flex-gap" style="flex-wrap:wrap;">
              ${
                done
                  ? '<span class="badge badge-mint">🎉 تم سداد جميع الأقساط بنجاح!</span>'
                  : `<button type="button" class="btn btn-sm btn-mint" data-hb-pay-inst="${escapeHtml(String(inst.id))}">✓ سداد قسط الشهر</button>`
              }
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted" style="font-size:0.82rem;">لا توجد أقساط مسجلة حالياً — أضيفي أي قسط شهري لتتبّع عدّاده الذكي 💳</p>';

      const installmentsGroupHtml = `
        <details class="hb-group-details" data-hb-group-key="hb-group-installments" ${instOpen ? 'open' : ''}>
          <summary class="hb-group-summary">
            <div class="hb-group-summary-title">
              <span class="hb-group-chevron" aria-hidden="true">▾</span>
              <strong>💳 الأقساط بعدّاد ذكي</strong>
            </div>
            <div class="hb-group-summary-meta">
              <span class="badge badge-gold">${Math.round(m.activeInstallmentsTotal).toLocaleString('ar-SA')} ر.س / شهر</span>
              <span class="badge badge-sky">${m.activeInstallmentsCount} نشط / ${instList.length} إجمالي</span>
            </div>
          </summary>
          <div class="hb-group-body">
            <div class="hb-sinking-list mb-10">${instItemsHtml}</div>
            <div class="hb-add-row">
              <input type="text" placeholder="اسم القسط (مثلاً: سيارة، جوال...)" data-hb-new-inst-name />
              <input type="number" min="1" step="50" placeholder="القسط الشهري" class="hb-mini-num" data-hb-new-inst-amt />
              <input type="number" min="1" max="120" placeholder="إجمالي الأقساط" class="hb-mini-num" data-hb-new-inst-total />
              <input type="number" min="0" max="120" value="0" placeholder="المسدد" class="hb-micro-num" data-hb-new-inst-paid title="عدد الأقساط المسددة سابقاً" />
              <button type="button" class="btn btn-sm btn-primary" data-hb-add-inst>+ إضافة قسط</button>
            </div>
          </div>
        </details>`;

      // Group 0b: Jameya Full Cycle (`hb.jameyaList`)
      const jmList = hb.jameyaList || [];
      const jmOpen = hbOpenGroups.has('hb-group-jameya');
      const jmItemsHtml = jmList.length
        ? jmList
            .map((jm) => {
              const totalM = Math.max(1, parseInt(jm.totalMonths, 10) || 1);
              const paidM = Math.max(0, parseInt(jm.paidMonths, 10) || 0);
              const finished = paidM >= totalM;
              const remainM = Math.max(0, totalM - paidM);
              const pct = Math.min(100, Math.round((paidM / totalM) * 100));
              return `
          <div class="hb-sf-card ${finished ? 'is-ready' : ''}">
            <div class="flex-between" style="gap:8px; flex-wrap:wrap;">
              <strong>🤝 ${escapeHtml(jm.name)}</strong>
              <div class="flex-gap" style="flex-wrap:wrap;">
                ${jm.received ? '<span class="badge badge-mint">🎉 تم الاستلام</span>' : ''}
                <span class="badge ${finished ? 'badge-mint' : 'badge-plum'}">${finished ? '✓ مكتملة الدورة' : `${Number(jm.monthlyAmount || 0).toLocaleString('ar-SA')} ر.س / شهر`}</span>
                <button type="button" class="btn btn-sm" data-hb-del-jm="${escapeHtml(String(jm.id))}" title="حذف الجمعية">✕</button>
              </div>
            </div>
            <div class="text-muted" style="font-size:0.79rem;">
              مبلغ الاستلام: <strong class="text-gold">${Number(jm.payoutAmount || 0).toLocaleString('ar-SA')} ر.س</strong>${jm.payoutMonth ? ` • شهر الاستلام: <strong>${escapeHtml(jm.payoutMonth)}</strong>` : ''}
            </div>
            <div class="flex-between" style="font-size:0.8rem;">
              <span class="text-muted">المدفوع: <strong>${paidM}</strong> / ${totalM} أشهر ${finished ? '(انتهت الدورة بالكامل)' : `(متبقي ${remainM} شهر${jm.received ? ' — يستمر القسط حتى نهاية الدورة' : ''})`}</span>
              <strong>${pct}%</strong>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div class="flex-gap" style="flex-wrap:wrap;">
              ${
                finished
                  ? '<span class="badge badge-mint">🎉 اكتملت جميع دفعات الجمعية!</span>'
                  : `<button type="button" class="btn btn-sm btn-mint" data-hb-pay-jm="${escapeHtml(String(jm.id))}">✓ سداد شهر جديد</button>`
              }
              <button type="button" class="btn btn-sm ${jm.received ? 'btn-sky' : 'btn-gold'}" data-hb-receive-jm="${escapeHtml(String(jm.id))}">
                ${jm.received ? '↺ إلغاء علامة الاستلام' : '🎉 تم الاستلام'}
              </button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted" style="font-size:0.82rem;">لا توجد جمعيات مسجلة حالياً — أضيفي جمعيتكِ لمتابعة الأشهر المدفوعة وشهر الاستلام 🤝</p>';

      const jameyaGroupHtml = `
        <details class="hb-group-details" data-hb-group-key="hb-group-jameya" ${jmOpen ? 'open' : ''}>
          <summary class="hb-group-summary">
            <div class="hb-group-summary-title">
              <span class="hb-group-chevron" aria-hidden="true">▾</span>
              <strong>🤝 الجمعيات بدورة كاملة</strong>
            </div>
            <div class="hb-group-summary-meta">
              <span class="badge badge-plum">${Math.round(m.activeJameyaTotal).toLocaleString('ar-SA')} ر.س / شهر</span>
              <span class="badge badge-sky">${m.activeJameyaCount} جارية / ${jmList.length} إجمالي</span>
            </div>
          </summary>
          <div class="hb-group-body">
            <div class="hb-sinking-list mb-10">${jmItemsHtml}</div>
            <div class="hb-add-row">
              <input type="text" placeholder="اسم الجمعية (مثلاً: جمعية الأهل)" data-hb-new-jm-name />
              <input type="number" min="1" step="50" placeholder="القسط الشهري" class="hb-mini-num" data-hb-new-jm-amt />
              <input type="number" min="1" max="60" placeholder="المدة (أشهر)" class="hb-micro-num" data-hb-new-jm-months />
              <input type="number" min="0" max="60" value="0" placeholder="المدفوع" class="hb-micro-num" data-hb-new-jm-paid title="الأشهر المدفوعة سابقاً" />
              <input type="number" min="0" step="100" placeholder="مبلغ الاستلام" class="hb-mini-num" data-hb-new-jm-payout />
              <input type="text" placeholder="شهر الاستلام (مثلاً: رمضان)" class="hb-mini-num" data-hb-new-jm-pmonth />
              <button type="button" class="btn btn-sm btn-primary" data-hb-add-jm>+ إضافة جمعية</button>
            </div>
          </div>
        </details>`;

      groupsContainer.innerHTML = installmentsGroupHtml + jameyaGroupHtml + fixedGroupsHtml + periodicGroupHtml;
    }

    // Section 3: Shared Household Envelopes (inline editable name & limit)
    const envEl = $('#hbEnvelopesList');
    if (envEl) {
      const envs = hb.envelopes || [];
      envEl.innerHTML = envs.length
        ? envs
            .map((env) => {
              const limit = Math.max(0, Number(env.limit) || 0);
              const spent = Math.max(0, Number(env.spent) || 0);
              const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : (spent > 0 ? 100 : 0);
              const remaining = limit - spent;
              const isOver = limit > 0 ? spent > limit : spent > 0;
              const isWarn = !isOver && limit > 0 && pct >= 80;
              const stateCls = isOver ? 'is-over' : isWarn ? 'is-warning' : '';
              return `
          <div class="hb-env-card ${stateCls}">
            <div class="flex-between" style="gap:6px; flex-wrap:wrap;">
              <input type="text" class="hb-inline-title-input" value="${escapeHtml(env.name)}" data-hb-env-name="${escapeHtml(String(env.id))}" aria-label="اسم ظرف المصروف" />
              <div class="flex-gap" style="flex-shrink:0;">
                <span class="badge ${isOver ? 'badge-rose' : isWarn ? 'badge-gold' : 'badge-mint'}">
                  ${isOver ? `تجاوز بـ ${Math.abs(remaining).toLocaleString('ar-SA')} ر.س` : `متبقي ${remaining.toLocaleString('ar-SA')} ر.س`}
                </span>
                <button type="button" class="btn btn-sm" data-hb-del-env="${escapeHtml(String(env.id))}" title="حذف الظرف">✕</button>
              </div>
            </div>
            <div>
              <div class="flex-between mb-6" style="font-size:0.8rem;">
                <span class="text-muted">المصروف: <strong>${spent.toLocaleString('ar-SA')}</strong> / السقف: <strong>${limit.toLocaleString('ar-SA')}</strong> ر.س</span>
                <strong>${pct}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill ${stateCls}" style="width:${pct}%"></div></div>
            </div>
            <div class="hb-env-actions">
              <label class="hb-env-limit-wrap" title="تعديل السقف الشهري">
                <span class="text-muted">السقف:</span>
                <input type="number" class="hb-env-limit-input" min="0" step="50" value="${limit}" data-hb-env-limit="${escapeHtml(String(env.id))}" />
              </label>
              <input type="number" class="hb-env-spend-input" min="1" step="5" placeholder="مبلغ" data-hb-env-spend-input="${escapeHtml(String(env.id))}" aria-label="مبلغ الصرف لـ ${escapeHtml(env.name)}" />
              <button type="button" class="btn btn-sm btn-peach" data-hb-env-spend="${escapeHtml(String(env.id))}">+ تسجيل صرف</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted">لا توجد أظرف مصروف بعد — أضيفي أول ظرف من الأسفل 🗂️</p>';
    }
  };

  const renderPersonalWallet = () => {
    if (!$('#personalWalletCard')) return;
    const pw = ensurePersonalWalletState();
    const hb = ensureHouseholdBudgetState();
    const fmt = (n) => `${Math.max(0, Math.round(n)).toLocaleString('ar-SA')} ر.س`;

    const totalPersonal =
      pw.allowanceBalance +
      pw.personalIncomeBalance +
      pw.cashVaultBalance +
      pw.wardrobeFund.balance +
      pw.socialEventsFund.balance;

    if ($('#pwTotalPersonalBadge')) $('#pwTotalPersonalBadge').textContent = `إجمالي رصيدي المستقل: ${fmt(totalPersonal)}`;
    if ($('#pwAllowanceConfiguredBadge')) $('#pwAllowanceConfiguredBadge').textContent = `المخصص: ${fmt(hb.wifeAllowance)}`;
    if ($('#pwAllowanceBalanceVal')) $('#pwAllowanceBalanceVal').textContent = fmt(pw.allowanceBalance);
    if ($('#pwAllowanceStatusSub')) {
      const curYM = todayISO().slice(0, 7);
      $('#pwAllowanceStatusSub').textContent =
        pw.allowanceReceivedMonth === curYM
          ? '✓ تم استلام مصروف هذا الشهر بنجاح 🌸'
          : 'اضغطي استلام مصروفي الشهري لإضافته لرصيدكِ';
    }
    if ($('#pwPersonalIncomeVal')) $('#pwPersonalIncomeVal').textContent = fmt(pw.personalIncomeBalance);
    if ($('#pwCashVaultVal')) $('#pwCashVaultVal').textContent = fmt(pw.cashVaultBalance);

    // Wardrobe Fund & Linked Outfit Events
    if ($('#pwWardrobeBalBadge')) $('#pwWardrobeBalBadge').textContent = `المتاح: ${fmt(pw.wardrobeFund.balance)}`;
    if ($('#pwWardrobeResBadge')) $('#pwWardrobeResBadge').textContent = `محجوز: ${fmt(pw.wardrobeFund.reserved)}`;
    const linkedEvEl = $('#pwWardrobeLinkedEvents');
    if (linkedEvEl) {
      const evs = (App.state.wardrobe && Array.isArray(App.state.wardrobe.outfitEvents)) ? App.state.wardrobe.outfitEvents : [];
      const upcomingWithCost = evs
        .map((ev) => {
          const cost = (ev.pieces || []).filter((p) => p && p.status === 'buy').reduce((s, p) => s + Math.max(0, Number(p.price) || 0), 0);
          return { title: ev.title, date: ev.date, cost, reserved: Math.max(0, Number(ev.reservedAmount) || 0) };
        })
        .filter((x) => x.cost > 0);
      linkedEvEl.innerHTML = upcomingWithCost.length
        ? `<div class="pw-linked-strip">${upcomingWithCost
            .slice(0, 3)
            .map((x) => `<span class="badge badge-sky">👗 ${escapeHtml(x.title)}: ناقص ${x.cost.toLocaleString('ar-SA')} ر.س${x.reserved > 0 ? ` (محجوز ${x.reserved.toLocaleString('ar-SA')})` : ''}</span>`)
            .join('')}</div>`
        : '<div class="text-muted" style="font-size:0.76rem;">لا توجد قطع ناقصة بمناسبات قادمة حالياً ✨</div>';
    }
    const wfLogEl = $('#pwWardrobeLog');
    if (wfLogEl) {
      const log = pw.wardrobeFund.log || [];
      wfLogEl.innerHTML = log.length
        ? log
            .slice()
            .reverse()
            .slice(0, 6)
            .map(
              (item) => `
          <div class="check-item" style="padding:6px 10px;">
            <span style="font-size:0.8rem;">${item.type === 'add' ? '➕' : item.type === 'reserve' ? '🔒' : '🛍️'} ${escapeHtml(item.note || 'عملية')}</span>
            <strong style="font-size:0.8rem;">${Number(item.amount || 0).toLocaleString('ar-SA')} ر.س</strong>
          </div>`
            )
            .join('')
        : '';
    }

    // Social Events & Gifts Fund
    if ($('#pwSocialBalBadge')) $('#pwSocialBalBadge').textContent = `المتاح: ${fmt(pw.socialEventsFund.balance)}`;
    if ($('#pwSocialSpentBadge')) $('#pwSocialSpentBadge').textContent = `المصروف: ${fmt(pw.socialEventsFund.spent)}`;
    const sfLogEl = $('#pwSocialLog');
    if (sfLogEl) {
      const log = pw.socialEventsFund.log || [];
      sfLogEl.innerHTML = log.length
        ? log
            .slice()
            .reverse()
            .slice(0, 6)
            .map(
              (item) => `
          <div class="check-item" style="padding:6px 10px;">
            <span style="font-size:0.8rem;">${item.type === 'add' ? '➕' : '🎁'} ${escapeHtml(item.note || 'قطّة / هدية')}</span>
            <strong style="font-size:0.8rem;">${Number(item.amount || 0).toLocaleString('ar-SA')} ر.س</strong>
          </div>`
            )
            .join('')
        : '<span class="text-muted" style="font-size:0.78rem;">لا توجد قطّات أو هدايا مسجلة بعد 🎁☕</span>';
    }
  };

  const renderFinanceViewToggle = () => {
    if (!App.state.finance || typeof App.state.finance !== 'object') {
      App.state.finance = defaultState().finance;
    }
    const show = Boolean(App.state.finance.showHouseholdBudget);
    const hbCard = $('#householdBudgetCard');
    const hbBanner = $('#finHouseholdSectionBanner');
    const toggleBtn = $('#toggleHouseholdBudgetBtn');
    const statusBadge = $('#financeViewStatusBadge');

    if (hbCard) hbCard.classList.toggle('hidden', !show);
    if (hbBanner) hbBanner.classList.toggle('hidden', !show);
    if (toggleBtn) {
      toggleBtn.textContent = show
        ? '🙈 الاكتفاء بمحفظتي الخاصة فقط'
        : '👁️ إظهار ميزانية البيت والتزامات زوجي';
      toggleBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
      toggleBtn.classList.toggle('btn-gold', !show);
      toggleBtn.classList.toggle('btn-plum', show);
    }
    if (statusBadge) {
      statusBadge.textContent = show
        ? '🏡👑 الميزانيتين معاً (البيت + محفظتي)'
        : '👑 محفظتي الخاصة فقط';
      statusBadge.className = show ? 'badge badge-sky' : 'badge badge-plum';
    }
  };

  const renderFinance = () => {
    renderFinanceViewToggle();
    renderHouseholdBudget();
    renderPersonalWallet();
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

    // ---- Quick Finance View Toggle (Personal Wallet Only vs Household + Personal) ----
    if ($('#toggleHouseholdBudgetBtn')) {
      $('#toggleHouseholdBudgetBtn').addEventListener('click', () => {
        if (!App.state.finance || typeof App.state.finance !== 'object') {
          App.state.finance = defaultState().finance;
        }
        App.state.finance.showHouseholdBudget = !Boolean(App.state.finance.showHouseholdBudget);
        saveState();
        renderFinanceViewToggle();
        if (App.state.finance.showHouseholdBudget) {
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast('👁️ تم إظهار ميزانية البيت والتزامات زوجي بجانب محفظتكِ الخاصة');
        } else {
          showToast('👑 تم الاكتفاء بعرض محفظتكِ الخاصة المستقلة فقط');
        }
      });
    }

    // ---- v54: Comprehensive Household Monthly Budget Events (Husband Income + Side Income + Collapsible Groups + Wife Allowance) ----
    if ($('#hbHusbandBaseSalaryInput')) {
      $('#hbHusbandBaseSalaryInput').addEventListener('input', (e) => {
        const hb = ensureHouseholdBudgetState();
        hb.husbandBaseSalary = Math.max(0, Number(e.target.value) || 0);
        saveState();
        updateHouseholdBudgetKpis();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
      });
    }

    if ($('#hbWifeAllowanceInput')) {
      $('#hbWifeAllowanceInput').addEventListener('input', (e) => {
        const hb = ensureHouseholdBudgetState();
        hb.wifeAllowance = Math.max(0, Number(e.target.value) || 0);
        saveState();
        updateHouseholdBudgetKpis();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
      });
    }

    // Transfer Wife Allowance directly to Wallet 1 (essentialsBalance / savingsBalance / treatBalance)
    if ($('#hbTransferAllowanceBtn')) {
      $('#hbTransferAllowanceBtn').addEventListener('click', (e) => {
        const hb = ensureHouseholdBudgetState();
        const amount = Math.max(0, Number(hb.wifeAllowance) || 0);
        if (amount <= 0) {
          if ($('#hbWifeAllowanceInput')) $('#hbWifeAllowanceInput').focus();
          return showToast('حدّدي مبلغ مصروفكِ الشخصي أولاً 🌸');
        }
        const f = App.state.finance;
        const pE = Math.max(0, Number(f.pctEssentials) || 0);
        const pS = Math.max(0, Number(f.pctSavings) || 0);
        const pT = Math.max(0, Number(f.pctTreat) || 0);
        const sumPct = pE + pS + pT;
        const prevE = Number(f.essentialsBalance) || 0;
        const prevS = Number(f.savingsBalance) || 0;
        const prevT = Number(f.treatBalance) || 0;
        let addE = 0;
        let addS = 0;
        let addT = 0;
        if (sumPct === 100) {
          addE = Math.round((amount * pE) / 100);
          addS = Math.round((amount * pS) / 100);
          addT = amount - addE - addS;
        } else {
          addE = Math.round(amount * 0.5);
          addT = amount - addE;
        }
        f.essentialsBalance = prevE + addE;
        f.savingsBalance = prevS + addS;
        f.treatBalance = prevT + addT;
        if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
        saveState();
        renderFinance();
        if (App.renderOverview) App.renderOverview();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🌸💸 تم تحويل ${amount.toLocaleString('ar-SA')} ر.س إلى محفظتكِ الخاصة بنجاح!`, {
          onUndo: () => {
            f.essentialsBalance = prevE;
            f.savingsBalance = prevS;
            f.treatBalance = prevT;
            saveState();
            renderFinance();
            if (App.renderOverview) App.renderOverview();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
            showToast('↩️ تم التراجع عن تحويل المصروف');
          }
        });
      });
    }

    // Add Side Income (Delivery / Extra)
    const addSideIncome = (e) => {
      const amtEl = $('#hbSideAmountInput');
      const noteEl = $('#hbSideNoteInput');
      let amount = amtEl ? Number(amtEl.value) : 0;
      let note = noteEl ? noteEl.value.trim() : '';
      if (!amount || amount <= 0) {
        const entered = window.prompt('أدخلي مبلغ الدخل الجانبي / التوصيل بالريال السعودي:', '120');
        if (entered === null) return;
        amount = Number(entered);
      }
      if (!amount || amount <= 0 || Number.isNaN(amount)) {
        return showToast('أدخلي مبلغاً صحيحاً بالريال 🚗');
      }
      if (!note) note = 'توصيل';
      const hb = ensureHouseholdBudgetState();
      const entry = {
        id: `side-${Date.now()}`,
        amount: Math.round(amount),
        note,
        date: todayISO()
      };
      hb.sideIncomeLog.push(entry);
      hb.husbandSideIncome = hb.sideIncomeLog.reduce((s, x) => s + Math.max(0, Number(x.amount) || 0), 0);
      if (amtEl) amtEl.value = '';
      if (noteEl) noteEl.value = '';
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderHouseholdBudget();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast(`🚗✨ تمت إضافة +${entry.amount.toLocaleString('ar-SA')} ر.س (${entry.note}) لدخل الشهر`);
    };
    if ($('#hbAddSideIncomeBtn')) $('#hbAddSideIncomeBtn').addEventListener('click', addSideIncome);
    if ($('#hbSideAmountInput')) {
      $('#hbSideAmountInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addSideIncome(e); }
      });
    }
    if ($('#hbSideNoteInput')) {
      $('#hbSideNoteInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addSideIncome(e); }
      });
    }

    // Add Household Envelope
    const addEnvelope = (e) => {
      const nameEl = $('#hbNewEnvNameInput');
      const limitEl = $('#hbNewEnvLimitInput');
      const name = nameEl ? nameEl.value.trim() : '';
      if (!name) return showToast('اكتبي اسم ظرف المصروف أولاً 🗂️');
      const limit = Math.max(0, Number(limitEl && limitEl.value) || 0);
      const hb = ensureHouseholdBudgetState();
      hb.envelopes.push({ id: `env-${Date.now()}`, name, limit, spent: 0 });
      if (nameEl) nameEl.value = '';
      if (limitEl) limitEl.value = '';
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderHouseholdBudget();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast(`🗂️ تمت إضافة ظرف "${name}" بسقف ${limit.toLocaleString('ar-SA')} ر.س`);
    };
    if ($('#hbAddEnvBtn')) $('#hbAddEnvBtn').addEventListener('click', addEnvelope);
    if ($('#hbNewEnvNameInput')) {
      $('#hbNewEnvNameInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addEnvelope(e); }
      });
    }

    // Smart New-Month Reset (resets fixedGroups paid, envelopes spent, sideIncome & sideIncomeLog; preserves baseSalary, limits, wifeAllowance & sinkingFunds!)
    const resetHouseholdNewMonth = (e) => {
      const hb = ensureHouseholdBudgetState();
      const prevSnapshot = {
        lastResetMonth: hb.lastResetMonth,
        husbandSideIncome: hb.husbandSideIncome,
        sideIncomeLog: JSON.parse(JSON.stringify(hb.sideIncomeLog || [])),
        groupsPaid: (hb.fixedGroups || []).map((g) => ({
          id: g.id,
          items: (g.items || []).map((it) => ({ id: it.id, paid: it.paid }))
        })),
        envSpent: (hb.envelopes || []).map((env) => ({ id: env.id, spent: env.spent }))
      };
      (hb.fixedGroups || []).forEach((g) => {
        (g.items || []).forEach((it) => { it.paid = false; });
      });
      (hb.envelopes || []).forEach((env) => { env.spent = 0; });
      hb.husbandSideIncome = 0;
      hb.sideIncomeLog = [];
      hb.lastResetMonth = todayISO().slice(0, 7);
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderHouseholdBudget();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast('↺ تم تصفير السداد والأظرف والدخل الجانبي لشهر جديد مع الحفاظ على الراتب الأساسي والقالب ورصيد القطة 🐱✨', {
        onUndo: () => {
          hb.lastResetMonth = prevSnapshot.lastResetMonth;
          hb.husbandSideIncome = prevSnapshot.husbandSideIncome;
          hb.sideIncomeLog = prevSnapshot.sideIncomeLog;
          prevSnapshot.groupsPaid.forEach((gp) => {
            const grp = (hb.fixedGroups || []).find((g) => g.id === gp.id);
            if (!grp) return;
            gp.items.forEach((p) => {
              const found = (grp.items || []).find((it) => it.id === p.id);
              if (found) found.paid = p.paid;
            });
          });
          prevSnapshot.envSpent.forEach((p) => {
            const found = (hb.envelopes || []).find((env) => env.id === p.id);
            if (found) found.spent = p.spent;
          });
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast('↩️ تم التراجع عن تصفير الشهر');
        }
      });
    };
    if ($('#hbNewMonthResetBtn')) $('#hbNewMonthResetBtn').addEventListener('click', resetHouseholdNewMonth);
    if ($('#hbBannerResetBtn')) $('#hbBannerResetBtn').addEventListener('click', resetHouseholdNewMonth);

    // Auto-Allocator: Distribute Net Remaining automatically (45% Groceries, 25% Outing, 15% Cleaning & Guests, 15% Savings & Emergency)
    if ($('#hbAutoAllocateBtn')) {
      $('#hbAutoAllocateBtn').addEventListener('click', (e) => {
        const m = computeHouseholdBudgetMetrics();
        if (m.totalIncome <= 0) {
          return showToast('✨ أدخلي راتب زوجكِ الأساسي أولاً لحساب التوزيع التلقائي');
        }
        const net = m.netForEnvelopes;
        if (net <= 0) {
          return showToast('الالتزامات الحالية تغطي كامل الدخل — راجعي الالتزامات أو أضيفي دخل التوصيل 🤍');
        }
        const hb = m.hb;
        const prevEnvs = JSON.parse(JSON.stringify(hb.envelopes || []));
        const targets = [
          { id: 'env-groceries', name: '🥗 المقاضي', pct: 0.45 },
          { id: 'env-outing', name: '☕🍽️ المطاعم والترفيه المشترك', pct: 0.25 },
          { id: 'env-cleaning', name: '🧴🫖 المنظفات والضيافة', pct: 0.15 },
          { id: 'env-savings', name: '🛡️ الادخار والطوارئ', pct: 0.15 }
        ];
        const allocated = targets.map((t) => ({ ...t, limit: Math.round(net * t.pct) }));
        // Adjust rounding difference on first envelope
        const diff = net - allocated.reduce((s, x) => s + x.limit, 0);
        allocated[0].limit = Math.max(0, allocated[0].limit + diff);

        const nextEnvs = allocated.map((t) => {
          const existing = (hb.envelopes || []).find((ev) => ev.id === t.id || ev.name === t.name);
          return {
            id: t.id,
            name: t.name,
            limit: t.limit,
            spent: existing ? Math.max(0, Number(existing.spent) || 0) : 0
          };
        });
        // Preserve any custom envelopes the user added beyond the 4 standard ones
        const stdIds = new Set(targets.map((t) => t.id));
        (hb.envelopes || []).forEach((ev) => {
          if (!stdIds.has(ev.id) && ev.id !== 'env-guests') {
            nextEnvs.push(ev);
          }
        });
        hb.envelopes = nextEnvs;
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`✨ تم توزيع الصافي (${net.toLocaleString('ar-SA')} ر.س) تلقائياً بأفضل نسبة (45% • 25% • 15% • 15%)!`, {
          onUndo: () => {
            hb.envelopes = prevEnvs;
            saveState();
            renderHouseholdBudget();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
          }
        });
      });
    }

    // ---- v62: Personal Independent Wallet Events (#personalWalletCard) ----
    const receiveMonthlyAllowance = (e) => {
      const hb = ensureHouseholdBudgetState();
      const pw = ensurePersonalWalletState();
      const amt = Math.max(0, Number(hb.wifeAllowance) || 0);
      if (amt <= 0) return showToast('حدّدي مبلغ مصروفكِ الشهري في القسم الأول أولاً 🌸');
      const prevBal = pw.allowanceBalance;
      const prevMonth = pw.allowanceReceivedMonth;
      pw.allowanceBalance = prevBal + amt;
      pw.allowanceReceivedMonth = todayISO().slice(0, 7);
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderPersonalWallet();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast(`🌸💸 تم استلام مصروفكِ الشهري (+${amt.toLocaleString('ar-SA')} ر.س) في محفظتكِ المستقلة!`, {
        onUndo: () => {
          pw.allowanceBalance = prevBal;
          pw.allowanceReceivedMonth = prevMonth;
          saveState();
          renderPersonalWallet();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
      });
    };
    if ($('#pwReceiveAllowanceBtn')) $('#pwReceiveAllowanceBtn').addEventListener('click', receiveMonthlyAllowance);
    if ($('#pwSpendAllowanceBtn')) {
      $('#pwSpendAllowanceBtn').addEventListener('click', () => {
        const pw = ensurePersonalWalletState();
        const entered = window.prompt('أدخلي مبلغ الصرف من مصروفكِ الشهري (ر.س):', '');
        if (entered === null) return;
        const amt = Number(entered);
        if (!amt || amt <= 0 || Number.isNaN(amt)) return showToast('أدخلي مبلغاً صحيحاً');
        const prev = pw.allowanceBalance;
        pw.allowanceBalance = Math.max(0, prev - amt);
        saveState();
        renderPersonalWallet();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🌸 تم خصم ${amt.toLocaleString('ar-SA')} ر.س من مصروفكِ الشهري`, {
          onUndo: () => {
            pw.allowanceBalance = prev;
            saveState();
            renderPersonalWallet();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
          }
        });
      });
    }

    const handlePersonalIncomeTx = (mode, e) => {
      const pw = ensurePersonalWalletState();
      const amtEl = $('#pwPersonalAmtInput');
      const noteEl = $('#pwPersonalNoteInput');
      const amt = Math.max(0, Number(amtEl && amtEl.value) || 0);
      if (amt <= 0) return showToast('أدخلي مبلغاً صحيحاً بالريال 💎');
      const note = (noteEl && noteEl.value.trim()) || (mode === 'add' ? 'دخل خاص' : 'سحب خاص');
      const prev = pw.personalIncomeBalance;
      pw.personalIncomeBalance = mode === 'add' ? prev + amt : Math.max(0, prev - amt);
      const logId = `pil-${Date.now()}`;
      pw.personalIncomeLog.push({ id: logId, type: mode, amount: amt, note, date: todayISO() });
      if (amtEl) amtEl.value = '';
      if (noteEl) noteEl.value = '';
      if (mode === 'add' && e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderPersonalWallet();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast(mode === 'add' ? `💎✨ تم إيداع +${amt.toLocaleString('ar-SA')} ر.س في دخلكِ الخاص` : `💎 تم سحب ${amt.toLocaleString('ar-SA')} ر.س من دخلكِ الخاص`, {
        onUndo: () => {
          pw.personalIncomeBalance = prev;
          pw.personalIncomeLog = pw.personalIncomeLog.filter((x) => x.id !== logId);
          saveState();
          renderPersonalWallet();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
      });
    };
    if ($('#pwAddPersonalIncomeBtn')) $('#pwAddPersonalIncomeBtn').addEventListener('click', (e) => handlePersonalIncomeTx('add', e));
    if ($('#pwDeductPersonalIncomeBtn')) $('#pwDeductPersonalIncomeBtn').addEventListener('click', (e) => handlePersonalIncomeTx('deduct', e));

    const handleCashVaultTx = (mode, e) => {
      const pw = ensurePersonalWalletState();
      const amtEl = $('#pwCashAmtInput');
      const noteEl = $('#pwCashNoteInput');
      const amt = Math.max(0, Number(amtEl && amtEl.value) || 0);
      if (amt <= 0) return showToast('أدخلي مبلغ الكاش الورقي بالريال 💵');
      const note = (noteEl && noteEl.value.trim()) || (mode === 'add' ? 'كاش ورقي' : 'سحب كاش');
      const prev = pw.cashVaultBalance;
      pw.cashVaultBalance = mode === 'add' ? prev + amt : Math.max(0, prev - amt);
      const logId = `cvl-${Date.now()}`;
      pw.cashVaultLog.push({ id: logId, type: mode, amount: amt, note, date: todayISO() });
      if (amtEl) amtEl.value = '';
      if (noteEl) noteEl.value = '';
      if (mode === 'add' && e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderPersonalWallet();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast(mode === 'add' ? `💵🌿 تم حفظ +${amt.toLocaleString('ar-SA')} ر.س في خزنة الكاش الورقي` : `💵 تم سحب ${amt.toLocaleString('ar-SA')} ر.س من خزنة الكاش`, {
        onUndo: () => {
          pw.cashVaultBalance = prev;
          pw.cashVaultLog = pw.cashVaultLog.filter((x) => x.id !== logId);
          saveState();
          renderPersonalWallet();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
      });
    };
    if ($('#pwAddCashVaultBtn')) $('#pwAddCashVaultBtn').addEventListener('click', (e) => handleCashVaultTx('add', e));
    if ($('#pwDeductCashVaultBtn')) $('#pwDeductCashVaultBtn').addEventListener('click', (e) => handleCashVaultTx('deduct', e));

    const handleWardrobeFundTx = (mode, e) => {
      const pw = ensurePersonalWalletState();
      const wf = pw.wardrobeFund;
      const amtEl = $('#pwWardrobeAmtInput');
      const noteEl = $('#pwWardrobeNoteInput');
      const amt = Math.max(0, Number(amtEl && amtEl.value) || 0);
      if (amt <= 0) return showToast('أدخلي مبلغاً صحيحاً بالريال 👗');
      const note = (noteEl && noteEl.value.trim()) || (mode === 'add' ? 'تغذية صندوق الملابس' : 'شراء أوتفيت / قطعة');
      const prevBal = wf.balance;
      const prevRes = wf.reserved;
      if (mode === 'add') {
        wf.balance = prevBal + amt;
      } else {
        if (wf.reserved >= amt) {
          wf.reserved = prevRes - amt;
        } else {
          const rem = amt - wf.reserved;
          wf.reserved = 0;
          wf.balance = Math.max(0, prevBal - rem);
        }
      }
      const logId = `wfl-${Date.now()}`;
      wf.log.push({ id: logId, type: mode, amount: amt, note, date: todayISO() });
      if (amtEl) amtEl.value = '';
      if (noteEl) noteEl.value = '';
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderPersonalWallet();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast(mode === 'add' ? `👗✨ تمت تغذية صندوق الملابس بـ +${amt.toLocaleString('ar-SA')} ر.س` : `🛍️ تم تسجيل شراء ${amt.toLocaleString('ar-SA')} ر.س (${note})`, {
        onUndo: () => {
          wf.balance = prevBal;
          wf.reserved = prevRes;
          wf.log = wf.log.filter((x) => x.id !== logId);
          saveState();
          renderPersonalWallet();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
      });
    };
    if ($('#pwAddWardrobeBtn')) $('#pwAddWardrobeBtn').addEventListener('click', (e) => handleWardrobeFundTx('add', e));
    if ($('#pwSpendWardrobeBtn')) $('#pwSpendWardrobeBtn').addEventListener('click', (e) => handleWardrobeFundTx('spend', e));

    const handleSocialFundTx = (mode, e) => {
      const pw = ensurePersonalWalletState();
      const sf = pw.socialEventsFund;
      const amtEl = $('#pwSocialAmtInput');
      const noteEl = $('#pwSocialNoteInput');
      const amt = Math.max(0, Number(amtEl && amtEl.value) || 0);
      if (amt <= 0) return showToast('أدخلي مبلغاً صحيحاً بالريال 🎁');
      const note = (noteEl && noteEl.value.trim()) || (mode === 'add' ? 'تغذية صندوق القطّات' : 'قطّة / هدية');
      const prevBal = sf.balance;
      const prevSpent = sf.spent;
      if (mode === 'add') {
        sf.balance = prevBal + amt;
      } else {
        sf.balance = Math.max(0, prevBal - amt);
        sf.spent = prevSpent + amt;
      }
      const logId = `sfl-${Date.now()}`;
      sf.log.push({ id: logId, type: mode, amount: amt, note, date: todayISO() });
      if (amtEl) amtEl.value = '';
      if (noteEl) noteEl.value = '';
      if (e && e.clientX) burstSparkles(e.clientX, e.clientY);
      saveState();
      renderPersonalWallet();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
      showToast(mode === 'add' ? `🎁✨ تمت تغذية صندوق القطّات والهدايا بـ +${amt.toLocaleString('ar-SA')} ر.س` : `🎁☕ تم تسجيل قطّة / هدية (${amt.toLocaleString('ar-SA')} ر.س)`, {
        onUndo: () => {
          sf.balance = prevBal;
          sf.spent = prevSpent;
          sf.log = sf.log.filter((x) => x.id !== logId);
          saveState();
          renderPersonalWallet();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
      });
    };
    if ($('#pwAddSocialBtn')) $('#pwAddSocialBtn').addEventListener('click', (e) => handleSocialFundTx('add', e));
    if ($('#pwSpendSocialBtn')) $('#pwSpendSocialBtn').addEventListener('click', (e) => handleSocialFundTx('spend', e));

    // Delegated Clicks inside #householdBudgetCard
    document.addEventListener('click', (e) => {
      const hbCard = e.target.closest('#householdBudgetCard');
      if (!hbCard) return;
      const hb = ensureHouseholdBudgetState();

      // Add Smart Installment
      const addInstBtn = e.target.closest('[data-hb-add-inst]');
      if (addInstBtn) {
        const detailsEl = addInstBtn.closest('details.hb-group-details');
        const nameEl = detailsEl && detailsEl.querySelector('[data-hb-new-inst-name]');
        const amtEl = detailsEl && detailsEl.querySelector('[data-hb-new-inst-amt]');
        const totEl = detailsEl && detailsEl.querySelector('[data-hb-new-inst-total]');
        const paidEl = detailsEl && detailsEl.querySelector('[data-hb-new-inst-paid]');
        const name = nameEl ? nameEl.value.trim() : '';
        const monthlyAmount = Math.max(0, Number(amtEl && amtEl.value) || 0);
        const totalCount = Math.max(1, parseInt(totEl && totEl.value, 10) || 1);
        const paidCount = Math.max(0, parseInt(paidEl && paidEl.value, 10) || 0);
        if (!name || monthlyAmount <= 0) return showToast('أدخلي اسم القسط ومبلغه الشهري 💳');
        hb.installments.push({ id: `inst-${Date.now()}`, name, monthlyAmount, totalCount, paidCount });
        hbOpenGroups.add('hb-group-installments');
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`💳 تمت إضافة قسط "${name}" (${paidCount}/${totalCount})`);
        return;
      }

      // Pay 1 Installment Month
      const payInstBtn = e.target.closest('[data-hb-pay-inst]');
      if (payInstBtn) {
        const inst = (hb.installments || []).find((x) => String(x.id) === String(payInstBtn.dataset.hbPayInst));
        if (inst) {
          const prev = Math.max(0, parseInt(inst.paidCount, 10) || 0);
          const totalC = Math.max(1, parseInt(inst.totalCount, 10) || 1);
          inst.paidCount = Math.min(totalC, prev + 1);
          hbOpenGroups.add('hb-group-installments');
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          const doneNow = inst.paidCount >= totalC;
          showToast(doneNow ? `🎉 مبارك! اكتمل قسط "${inst.name}" وتم استبعاده من الالتزامات القادمة!` : `✓ تم سداد قسط الشهر لـ "${inst.name}" (${inst.paidCount}/${totalC})`, {
            onUndo: () => {
              inst.paidCount = prev;
              saveState();
              renderHouseholdBudget();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      // Delete Installment
      const delInstBtn = e.target.closest('[data-hb-del-inst]');
      if (delInstBtn) {
        const idx = (hb.installments || []).findIndex((x) => String(x.id) === String(delInstBtn.dataset.hbDelInst));
        if (idx >= 0) {
          const [removed] = hb.installments.splice(idx, 1);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف القسط "${removed.name}"`, {
            onUndo: () => {
              hb.installments.splice(idx, 0, removed);
              saveState();
              renderHouseholdBudget();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      // Add Jameya
      const addJmBtn = e.target.closest('[data-hb-add-jm]');
      if (addJmBtn) {
        const detailsEl = addJmBtn.closest('details.hb-group-details');
        const nameEl = detailsEl && detailsEl.querySelector('[data-hb-new-jm-name]');
        const amtEl = detailsEl && detailsEl.querySelector('[data-hb-new-jm-amt]');
        const monthsEl = detailsEl && detailsEl.querySelector('[data-hb-new-jm-months]');
        const paidEl = detailsEl && detailsEl.querySelector('[data-hb-new-jm-paid]');
        const payoutEl = detailsEl && detailsEl.querySelector('[data-hb-new-jm-payout]');
        const pmonthEl = detailsEl && detailsEl.querySelector('[data-hb-new-jm-pmonth]');
        const name = nameEl ? nameEl.value.trim() : '';
        const monthlyAmount = Math.max(0, Number(amtEl && amtEl.value) || 0);
        const totalMonths = Math.max(1, parseInt(monthsEl && monthsEl.value, 10) || 10);
        const paidMonths = Math.max(0, parseInt(paidEl && paidEl.value, 10) || 0);
        const payoutAmount = Math.max(0, Number(payoutEl && payoutEl.value) || monthlyAmount * totalMonths);
        const payoutMonth = pmonthEl ? pmonthEl.value.trim() : '';
        if (!name || monthlyAmount <= 0) return showToast('أدخلي اسم الجمعية والقسط الشهري 🤝');
        hb.jameyaList.push({
          id: `jm-${Date.now()}`,
          name,
          monthlyAmount,
          totalMonths,
          paidMonths,
          payoutAmount,
          payoutMonth,
          received: false
        });
        hbOpenGroups.add('hb-group-jameya');
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🤝 تمت إضافة جمعية "${name}" (${totalMonths} أشهر)`);
        return;
      }

      // Pay 1 Jameya Month
      const payJmBtn = e.target.closest('[data-hb-pay-jm]');
      if (payJmBtn) {
        const jm = (hb.jameyaList || []).find((x) => String(x.id) === String(payJmBtn.dataset.hbPayJm));
        if (jm) {
          const prev = Math.max(0, parseInt(jm.paidMonths, 10) || 0);
          const totalM = Math.max(1, parseInt(jm.totalMonths, 10) || 1);
          jm.paidMonths = Math.min(totalM, prev + 1);
          hbOpenGroups.add('hb-group-jameya');
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(
            jm.paidMonths >= totalM
              ? `🎉 اكتملت جميع دفعات جمعية "${jm.name}" بنجاح!`
              : `✓ تم سداد شهر جديد لجمعية "${jm.name}" (${jm.paidMonths}/${totalM})`,
            {
              onUndo: () => {
                jm.paidMonths = prev;
                saveState();
                renderHouseholdBudget();
                if (App.renderCollapsedCards) App.renderCollapsedCards();
              }
            }
          );
        }
        return;
      }

      // Mark Jameya Received (does NOT stop monthly payment!)
      const recJmBtn = e.target.closest('[data-hb-receive-jm]');
      if (recJmBtn) {
        const jm = (hb.jameyaList || []).find((x) => String(x.id) === String(recJmBtn.dataset.hbReceiveJm));
        if (jm) {
          jm.received = !jm.received;
          hbOpenGroups.add('hb-group-jameya');
          if (jm.received) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(
            jm.received
              ? `🎉 مبارك استلام جمعية "${jm.name}"! سيستمر احتساب القسط الشهري تلقائياً حتى نهاية المدة`
              : `↺ تم إلغاء علامة الاستلام لجمعية "${jm.name}"`
          );
        }
        return;
      }

      // Delete Jameya
      const delJmBtn = e.target.closest('[data-hb-del-jm]');
      if (delJmBtn) {
        const idx = (hb.jameyaList || []).findIndex((x) => String(x.id) === String(delJmBtn.dataset.hbDelJm));
        if (idx >= 0) {
          const [removed] = hb.jameyaList.splice(idx, 1);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف جمعية "${removed.name}"`, {
            onUndo: () => {
              hb.jameyaList.splice(idx, 0, removed);
              saveState();
              renderHouseholdBudget();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      // Delete side income entry
      const delSide = e.target.closest('[data-hb-del-side]');
      if (delSide) {
        const idx = (hb.sideIncomeLog || []).findIndex((x) => String(x.id) === String(delSide.dataset.hbDelSide));
        if (idx >= 0) {
          const [removed] = hb.sideIncomeLog.splice(idx, 1);
          hb.husbandSideIncome = hb.sideIncomeLog.reduce((s, x) => s + Math.max(0, Number(x.amount) || 0), 0);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف إضافة "${removed.note}" (+${removed.amount} ر.س)`, {
            onUndo: () => {
              hb.sideIncomeLog.splice(idx, 0, removed);
              hb.husbandSideIncome = hb.sideIncomeLog.reduce((s, x) => s + Math.max(0, Number(x.amount) || 0), 0);
              saveState();
              renderHouseholdBudget();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      // Toggle paid on a fixed group sub-item
      const toggleGItem = e.target.closest('[data-hb-toggle-gitem]');
      if (toggleGItem) {
        const [grpId, itemId] = String(toggleGItem.dataset.hbToggleGitem || '').split(':');
        const grp = (hb.fixedGroups || []).find((g) => String(g.id) === grpId);
        const item = grp && (grp.items || []).find((it) => String(it.id) === itemId);
        if (item) {
          item.paid = !item.paid;
          if (item.paid) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
        return;
      }

      // Delete a fixed group sub-item
      const delGItem = e.target.closest('[data-hb-del-gitem]');
      if (delGItem) {
        const [grpId, itemId] = String(delGItem.dataset.hbDelGitem || '').split(':');
        const grp = (hb.fixedGroups || []).find((g) => String(g.id) === grpId);
        if (grp && Array.isArray(grp.items)) {
          const idx = grp.items.findIndex((it) => String(it.id) === itemId);
          if (idx >= 0) {
            const [removed] = grp.items.splice(idx, 1);
            saveState();
            renderHouseholdBudget();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
            showToast(`🗑️ تم حذف البند "${removed.name}"`, {
              onUndo: () => {
                grp.items.splice(idx, 0, removed);
                saveState();
                renderHouseholdBudget();
                if (App.renderCollapsedCards) App.renderCollapsedCards();
              }
            });
          }
        }
        return;
      }

      // Add a new sub-item to a fixed group
      const addGItemBtn = e.target.closest('[data-hb-add-gitem]');
      if (addGItemBtn) {
        const grpId = addGItemBtn.dataset.hbAddGitem;
        const grp = (hb.fixedGroups || []).find((g) => String(g.id) === String(grpId));
        if (!grp) return;
        const detailsEl = addGItemBtn.closest('details.hb-group-details');
        const nameInput = detailsEl && detailsEl.querySelector(`[data-hb-new-gitem-name="${CSS.escape(String(grpId))}"]`);
        const amtInput = detailsEl && detailsEl.querySelector(`[data-hb-new-gitem-amount="${CSS.escape(String(grpId))}"]`);
        const name = nameInput ? nameInput.value.trim() : '';
        if (!name) return showToast('اكتبي اسم البند الفرعي أولاً 📋');
        const amount = Math.max(0, Number(amtInput && amtInput.value) || 0);
        grp.items.push({ id: `fgi-${Date.now()}`, name, amount, paid: false });
        hbOpenGroups.add(grp.id);
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`✨ تمت إضافة "${name}" داخل ${grp.title}`);
        return;
      }

      // v57: Baby Found Box Sinking Fund live sync inside Periodic Allocations
      const babyQuickSave = e.target.closest('[data-hb-baby-save]');
      if (babyQuickSave) {
        if (!App.state.health) App.state.health = defaultState().health;
        if (!App.state.health.babyFoundBox) App.state.health.babyFoundBox = defaultState().health.babyFoundBox;
        const box = App.state.health.babyFoundBox;
        const addAmt = Math.max(0, Number(babyQuickSave.dataset.hbBabySave) || 0);
        if (addAmt > 0) {
          const prevSaved = Math.max(0, Number(box.savedAmount) || 0);
          box.savedAmount = prevSaved + addAmt;
          hbOpenGroups.add('hb-group-periodic');
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHouseholdBudget();
          if (App.renderBabyFoundBox) App.renderBabyFoundBox();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🍼💰 تم تجنيب +${addAmt.toLocaleString('ar-SA')} ر.س لحصالة صندوق البيبي ✨`, {
            onUndo: () => {
              box.savedAmount = prevSaved;
              saveState();
              renderHouseholdBudget();
              if (App.renderBabyFoundBox) App.renderBabyFoundBox();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      const babyCustomAdd = e.target.closest('[data-hb-baby-custom-add]');
      if (babyCustomAdd) {
        if (!App.state.health) App.state.health = defaultState().health;
        if (!App.state.health.babyFoundBox) App.state.health.babyFoundBox = defaultState().health.babyFoundBox;
        const box = App.state.health.babyFoundBox;
        const card = babyCustomAdd.closest('.hb-baby-fund-card');
        const inputEl = card && card.querySelector('[data-hb-baby-custom-input]');
        const addAmt = Math.max(0, Number(inputEl && inputEl.value) || 0);
        if (addAmt <= 0) return showToast('أدخلي مبلغاً صحيحاً للتجنيب 🍼💰');
        const prevSaved = Math.max(0, Number(box.savedAmount) || 0);
        box.savedAmount = prevSaved + addAmt;
        hbOpenGroups.add('hb-group-periodic');
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHouseholdBudget();
        if (App.renderBabyFoundBox) App.renderBabyFoundBox();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🍼💰 تم تجنيب +${addAmt.toLocaleString('ar-SA')} ر.س لحصالة صندوق البيبي ✨`, {
          onUndo: () => {
            box.savedAmount = prevSaved;
            saveState();
            renderHouseholdBudget();
            if (App.renderBabyFoundBox) App.renderBabyFoundBox();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
          }
        });
        return;
      }

      // Add Sinking Fund inside Periodic Group
      const addSfBtn = e.target.closest('[data-hb-add-sf]');
      if (addSfBtn) {
        const detailsEl = addSfBtn.closest('details.hb-group-details');
        const nameEl = detailsEl && detailsEl.querySelector('[data-hb-new-sf-name]');
        const targetEl = detailsEl && detailsEl.querySelector('[data-hb-new-sf-target]');
        const monthsEl = detailsEl && detailsEl.querySelector('[data-hb-new-sf-months]');
        const name = nameEl ? nameEl.value.trim() : '';
        const targetAmount = Math.max(0, Number(targetEl && targetEl.value) || 0);
        const cycleMonths = Math.max(1, parseInt(monthsEl && monthsEl.value, 10) || 4);
        if (!name || targetAmount <= 0) return showToast('أدخلي اسم المخصص الدوري وتكلفته بالريال 🐱📦');
        hb.sinkingFunds.push({
          id: `sf-${Date.now()}`,
          name,
          cycleMonths,
          targetAmount,
          savedAmount: 0
        });
        hbOpenGroups.add('hb-group-periodic');
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`📦 تمت إضافة المخصص الدوري "${name}" (كل ${cycleMonths} أشهر)`);
        return;
      }

      const saveSf = e.target.closest('[data-hb-sf-save]');
      if (saveSf) {
        const sf = hb.sinkingFunds.find((x) => String(x.id) === String(saveSf.dataset.hbSfSave));
        if (sf) {
          const prevSaved = Number(sf.savedAmount) || 0;
          const share = Math.round(Math.max(0, Number(sf.targetAmount) || 0) / Math.max(1, parseInt(sf.cycleMonths, 10) || 4));
          if (share <= 0) return showToast('حدّدي تكلفة الطلبية أولاً لحساب حصة الشهر');
          sf.savedAmount = prevSaved + share;
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`✨ تم تجنيب ${share.toLocaleString('ar-SA')} ر.س لـ "${sf.name}"`, {
            onUndo: () => {
              sf.savedAmount = prevSaved;
              saveState();
              renderHouseholdBudget();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      const orderSf = e.target.closest('[data-hb-sf-order]');
      if (orderSf) {
        const sf = hb.sinkingFunds.find((x) => String(x.id) === String(orderSf.dataset.hbSfOrder));
        if (sf) {
          const prevSaved = Number(sf.savedAmount) || 0;
          sf.savedAmount = 0;
          const isCatOrder = sf.id === 'sf-cat4m' || String(sf.name || '').includes('القطة') || String(sf.name || '').includes('قطة');
          let catInvEntryId = null;
          if (isCatOrder) {
            if (!Array.isArray(App.state.catInventory)) App.state.catInventory = [];
            catInvEntryId = Date.now();
            App.state.catInventory.unshift({
              id: catInvEntryId,
              name: `${sf.name}`,
              date: todayISO(),
              note: `طلبية دورية كل ${sf.cycleMonths} أشهر (${Number(sf.targetAmount || 0).toLocaleString('ar-SA')} ر.س)`
            });
          }
          burstSparkles(e.clientX, e.clientY);
          saveState();
          renderHouseholdBudget();
          if (isCatOrder) renderHome();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(
            isCatOrder
              ? `🐱📦 تم تسجيل الطلبية في سجل القطة (تبويب بيتي وقطتي) وتصفير العداد للدورة القادمة!`
              : `🔄 تم تصفير "${sf.name}" للدورة القادمة بنجاح!`,
            {
              onUndo: () => {
                sf.savedAmount = prevSaved;
                if (catInvEntryId && Array.isArray(App.state.catInventory)) {
                  App.state.catInventory = App.state.catInventory.filter((i) => i.id !== catInvEntryId);
                }
                saveState();
                renderHouseholdBudget();
                if (isCatOrder) renderHome();
                if (App.renderCollapsedCards) App.renderCollapsedCards();
              }
            }
          );
        }
        return;
      }

      const delSf = e.target.closest('[data-hb-del-sf]');
      if (delSf) {
        const idx = hb.sinkingFunds.findIndex((x) => String(x.id) === String(delSf.dataset.hbDelSf));
        if (idx >= 0) {
          const [removed] = hb.sinkingFunds.splice(idx, 1);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف المخصص "${removed.name}"`, {
            onUndo: () => {
              hb.sinkingFunds.splice(idx, 0, removed);
              saveState();
              renderHouseholdBudget();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      const spendEnvBtn = e.target.closest('[data-hb-env-spend]');
      if (spendEnvBtn) {
        const envId = spendEnvBtn.dataset.hbEnvSpend;
        const env = hb.envelopes.find((x) => String(x.id) === String(envId));
        if (!env) return;
        const card = spendEnvBtn.closest('.hb-env-card');
        const amtInput = card ? card.querySelector(`[data-hb-env-spend-input="${CSS.escape(String(envId))}"]`) : null;
        let amount = amtInput ? Number(amtInput.value) : 0;
        if (!amount || amount <= 0) {
          const entered = window.prompt(`تسجيل صرف في ظرف "${env.name}" (بالريال السعودي):`, '');
          if (entered === null) return;
          amount = Number(entered);
        }
        if (!amount || amount <= 0 || Number.isNaN(amount)) {
          return showToast('أدخلي مبلغ صرف صحيح بالريال 💸');
        }
        const prevEnvSpent = Number(env.spent) || 0;
        const prevWalletBal = Number(App.state.finance.homeWalletBalance) || 0;
        env.spent = prevEnvSpent + amount;
        App.state.finance.homeWalletBalance = Math.max(0, prevWalletBal - amount);
        if (!Array.isArray(App.state.finance.homeWalletLog)) App.state.finance.homeWalletLog = [];
        const logEntryId = Date.now();
        App.state.finance.homeWalletLog.push({
          id: logEntryId,
          type: 'deduct',
          amount,
          note: `${env.name}`,
          date: todayISO()
        });
        if (amtInput) amtInput.value = '';
        saveState();
        renderFinance();
        if (App.renderOverview) App.renderOverview();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🗂️ تم تسجيل صرف ${amount.toLocaleString('ar-SA')} ر.س في "${env.name}" وربطه بسجل مصروف البيت ✨`, {
          onUndo: () => {
            env.spent = prevEnvSpent;
            App.state.finance.homeWalletBalance = prevWalletBal;
            App.state.finance.homeWalletLog = (App.state.finance.homeWalletLog || []).filter((l) => l.id !== logEntryId);
            saveState();
            renderFinance();
            if (App.renderOverview) App.renderOverview();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
          }
        });
        return;
      }

      const delEnv = e.target.closest('[data-hb-del-env]');
      if (delEnv) {
        const idx = hb.envelopes.findIndex((x) => String(x.id) === String(delEnv.dataset.hbDelEnv));
        if (idx >= 0) {
          const [removed] = hb.envelopes.splice(idx, 1);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف ظرف "${removed.name}"`, {
            onUndo: () => {
              hb.envelopes.splice(idx, 0, removed);
              saveState();
              renderHouseholdBudget();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
      }
    });

    // Delegated Changes inside #householdBudgetCard (inline group item names/amounts, sinking funds, envelope names/limits)
    document.addEventListener('change', (e) => {
      const hbCard = e.target.closest('#householdBudgetCard');
      if (!hbCard) return;
      const hb = ensureHouseholdBudgetState();

      if (e.target.dataset && e.target.dataset.hbGitemName) {
        const [grpId, itemId] = String(e.target.dataset.hbGitemName).split(':');
        const grp = (hb.fixedGroups || []).find((g) => String(g.id) === grpId);
        const item = grp && (grp.items || []).find((it) => String(it.id) === itemId);
        const nextName = String(e.target.value || '').trim();
        if (item && nextName) {
          item.name = nextName;
          saveState();
        }
        return;
      }

      if (e.target.dataset && e.target.dataset.hbGitemAmount) {
        const [grpId, itemId] = String(e.target.dataset.hbGitemAmount).split(':');
        const grp = (hb.fixedGroups || []).find((g) => String(g.id) === grpId);
        const item = grp && (grp.items || []).find((it) => String(it.id) === itemId);
        if (item) {
          item.amount = Math.max(0, Number(e.target.value) || 0);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
        return;
      }

      if (e.target.dataset && e.target.dataset.hbSfName) {
        const sf = hb.sinkingFunds.find((x) => String(x.id) === String(e.target.dataset.hbSfName));
        const nextName = String(e.target.value || '').trim();
        if (sf && nextName) {
          sf.name = nextName;
          saveState();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
        return;
      }

      if (e.target.dataset && e.target.dataset.hbBabyGoal !== undefined) {
        if (!App.state.health) App.state.health = defaultState().health;
        if (!App.state.health.babyFoundBox) App.state.health.babyFoundBox = defaultState().health.babyFoundBox;
        App.state.health.babyFoundBox.savingsGoal = Math.max(0, Number(e.target.value) || 0);
        hbOpenGroups.add('hb-group-periodic');
        saveState();
        renderHouseholdBudget();
        if (App.renderBabyFoundBox) App.renderBabyFoundBox();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        return;
      }

      if (e.target.dataset && e.target.dataset.hbSfTarget) {
        const sf = hb.sinkingFunds.find((x) => String(x.id) === String(e.target.dataset.hbSfTarget));
        if (sf) {
          sf.targetAmount = Math.max(0, Number(e.target.value) || 0);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
        return;
      }

      if (e.target.dataset && e.target.dataset.hbSfMonths) {
        const sf = hb.sinkingFunds.find((x) => String(x.id) === String(e.target.dataset.hbSfMonths));
        if (sf) {
          sf.cycleMonths = Math.max(1, parseInt(e.target.value, 10) || 4);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
        return;
      }

      if (e.target.dataset && e.target.dataset.hbEnvName) {
        const env = hb.envelopes.find((x) => String(x.id) === String(e.target.dataset.hbEnvName));
        const nextName = String(e.target.value || '').trim();
        if (env && nextName) {
          env.name = nextName;
          saveState();
        }
        return;
      }

      if (e.target.dataset && e.target.dataset.hbEnvLimit) {
        const env = hb.envelopes.find((x) => String(x.id) === String(e.target.dataset.hbEnvLimit));
        if (env) {
          env.limit = Math.max(0, Number(e.target.value) || 0);
          saveState();
          renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
      }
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

    // Monthly Progress & Smart Diagnostics Controls
    if ($('#monthlyReportPrevBtn')) {
      $('#monthlyReportPrevBtn').addEventListener('click', () => {
        monthlyReportOffset = Math.max(-12, monthlyReportOffset - 1);
        renderMonthlyInsights();
      });
    }
    if ($('#monthlyReportNextBtn')) {
      $('#monthlyReportNextBtn').addEventListener('click', () => {
        monthlyReportOffset = Math.min(0, monthlyReportOffset + 1);
        renderMonthlyInsights();
      });
    }
    if ($('#aiMonthlyReportBtn')) {
      $('#aiMonthlyReportBtn').addEventListener('click', () => {
        if (!lastRenderedMonthlyMetrics) renderMonthlyInsights();
        const data = lastRenderedMonthlyMetrics;
        if (!data) return;
        const { monthLabel, cur, prev } = data;
        const incText = cur.topIncomplete.length
          ? cur.topIncomplete.map((x, i) => `${i + 1}. ${x.name} (تكررت ${x.count} مرات)`).join('\n')
          : 'لا توجد مهام متكررة غير منجزة';
        const patText = cur.patterns.length
          ? cur.patterns.map((p) => `- ${p.title}: ${p.tip}`).join('\n')
          : 'التوازن العام في الماء والنوم والصرف مستقر';
        const ibText =
          cur.inbody && cur.inbody.weightDelta !== null
            ? `الوزن: ${cur.inbody.weightDelta > 0 ? '+' : ''}${cur.inbody.weightDelta} كجم` +
              (cur.inbody.pbfDelta !== null ? `، الدهون: ${cur.inbody.pbfDelta > 0 ? '+' : ''}${cur.inbody.pbfDelta}%` : '') +
              (cur.inbody.smmDelta !== null ? `، العضل: ${cur.inbody.smmDelta > 0 ? '+' : ''}${cur.inbody.smmDelta} كجم` : '')
            : (cur.inbody && cur.inbody.latestRec ? `آخر وزن مسجل: ${cur.inbody.latestRec.weight} كجم` : 'لا توجد قياسات كافية هذا الشهر');

        const prompt = [
          `حلل تقريري الشهري في AuraFlow لشهر (${monthLabel}) بأسلوب داعم وعملي وبدون تأنيب، واقترح لي خطة تحسين واقعية للشهر القادم:`,
          '',
          `📊 ملخص الأداء (${cur.daysCount} يوم مسجل):`,
          `- متوسط الالتزام بالروتين: ${cur.routinePct !== null ? cur.routinePct + '%' : 'غير متوفر'}${prev.routinePct !== null ? ` (الشهر السابق: ${prev.routinePct}%)` : ''}`,
          `- متوسط الصلوات: ${cur.prayersAvg !== null ? cur.prayersAvg + ' / 5' : 'غير متوفر'}`,
          `- متوسط شرب الماء: ${cur.waterAvgMl !== null ? cur.waterAvgMl + ' مل (' + cur.waterPct + '%)' : 'غير متوفر'}`,
          `- التمارين المنجزة: ${cur.workoutsTotal} جلسة`,
          `- متوسط النوم: ${cur.sleepAvg !== null ? cur.sleepAvg + ' ساعة' : 'غير متوفر'}`,
          `- تغيّر InBody: ${ibText}`,
          `- الصرف والادخار: إجمالي المصروف ${cur.totalSpend} ر.س، وأيام عدم الصرف (0 ر.س): ${cur.noSpendDays} يوم`,
          `- أكثر عادة التزمتُ بها: ${cur.topHabit || 'غير محددة'}`,
          '',
          `🧩 أكثر المهام التي تكررت غير منجزة:`,
          incText,
          '',
          `📉 أنماط الماء والنوم والصرف المرصودة:`,
          patText,
          '',
          `المطلوب: أعطني 3 تعديلات عملية ولطيفة (مع اقتراح نسخة كسل دقيقتين للمهام المتعثرة، ونصيحة مالية وصحية) للشهر القادم.`
        ].join('\n');

        if (App.triggerGoogleAI) {
          App.triggerGoogleAI(prompt, 'تحليل التقرير الشهري واقتراح حلول للمشاكل');
        }
      });
    }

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

  // =========================================================================
  // v62: Home Warranties & Maintenance Reference (`state.home.warrantiesData`)
  // =========================================================================
  const ensureWarrantiesState = () => {
    if (!App.state.home || typeof App.state.home !== 'object') {
      App.state.home = defaultState().home;
    }
    if (!App.state.home.warrantiesData || typeof App.state.home.warrantiesData !== 'object') {
      App.state.home.warrantiesData = { acLastCleaned: '', acNextDue: '', warranties: [], technicians: [] };
    }
    const wd = App.state.home.warrantiesData;
    if (!Array.isArray(wd.warranties)) wd.warranties = [];
    if (!Array.isArray(wd.technicians)) wd.technicians = [];
    return wd;
  };

  const renderHomeWarranties = () => {
    if (!$('#homeWarrantiesCard')) return;
    const wd = ensureWarrantiesState();
    if ($('#hwAcLastInput') && document.activeElement !== $('#hwAcLastInput')) {
      $('#hwAcLastInput').value = wd.acLastCleaned || '';
    }
    if ($('#hwAcNextInput') && document.activeElement !== $('#hwAcNextInput')) {
      $('#hwAcNextInput').value = wd.acNextDue || '';
    }
    if ($('#hwWarrantiesCountBadge')) $('#hwWarrantiesCountBadge').textContent = `${wd.warranties.length} ضمان`;
    if ($('#hwTechsCountBadge')) $('#hwTechsCountBadge').textContent = `${wd.technicians.length} فني`;

    const wListEl = $('#hwWarrantiesList');
    if (wListEl) {
      wListEl.innerHTML = wd.warranties.length
        ? wd.warranties
            .map((w) => {
              const d = w.expiryDate ? daysUntil(w.expiryDate) : null;
              const badgeCls = d === null ? 'badge-sky' : d < 0 ? 'badge-rose' : d <= 30 ? 'badge-gold' : 'badge-mint';
              const badgeTxt =
                d === null ? 'ساري' : d < 0 ? 'منتهي' : d === 0 ? 'ينتهي اليوم' : `متبقي ${d} يوم`;
              return `
          <div class="check-item">
            <div>
              <strong>🧾 ${escapeHtml(w.device)}</strong>
              <div class="text-muted" style="font-size:0.76rem;">
                ${w.store ? `${escapeHtml(w.store)} • ` : ''}${w.expiryDate ? `ينتهي: ${escapeHtml(w.expiryDate)}` : 'بدون تاريخ انتهاء'}${w.note ? ` • ${escapeHtml(w.note)}` : ''}
              </div>
            </div>
            <div class="flex-gap" style="flex-shrink:0;">
              <span class="badge ${badgeCls}">${badgeTxt}</span>
              <button type="button" class="btn btn-sm" data-hw-del-war="${escapeHtml(String(w.id))}" title="حذف">✕</button>
            </div>
          </div>`;
            })
            .join('')
        : '<p class="text-muted" style="font-size:0.8rem;">لا توجد ضمانات مسجلة بعد — أضيفي ضمانات الأجهزة المهمة هنا 🛡️</p>';
    }

    const tListEl = $('#hwTechsList');
    if (tListEl) {
      tListEl.innerHTML = wd.technicians.length
        ? wd.technicians
            .map(
              (t) => `
          <div class="check-item">
            <div>
              <strong>🔧 ${escapeHtml(t.name)}</strong>${t.specialty ? ` <span class="badge badge-sky">${escapeHtml(t.specialty)}</span>` : ''}
              ${t.note ? `<div class="text-muted" style="font-size:0.76rem;">${escapeHtml(t.note)}</div>` : ''}
            </div>
            <div class="flex-gap" style="flex-shrink:0;">
              ${t.phone ? `<a href="tel:${escapeHtml(t.phone)}" class="btn btn-sm btn-mint">📞 ${escapeHtml(t.phone)}</a>` : ''}
              <button type="button" class="btn btn-sm" data-hw-del-tech="${escapeHtml(String(t.id))}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted" style="font-size:0.8rem;">أضيفي أرقام فنيي الصيانة الموثوقين للوصول السريع عند الحاجة 🔧</p>';
    }
  };

  const bindHomeWarrantiesEvents = () => {
    if ($('#hwAcLastInput')) {
      $('#hwAcLastInput').addEventListener('change', (e) => {
        const wd = ensureWarrantiesState();
        wd.acLastCleaned = e.target.value;
        saveState();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast('❄️ تم حفظ تاريخ آخر تنظيف للمكيفات');
      });
    }
    if ($('#hwAcNextInput')) {
      $('#hwAcNextInput').addEventListener('change', (e) => {
        const wd = ensureWarrantiesState();
        wd.acNextDue = e.target.value;
        saveState();
        showToast('❄️ تم حفظ الموعد القادم لتنظيف المكيفات');
      });
    }
    if ($('#hwAddWarrantyBtn')) {
      $('#hwAddWarrantyBtn').addEventListener('click', (e) => {
        const devEl = $('#hwDeviceInput');
        const storeEl = $('#hwStoreInput');
        const expEl = $('#hwExpiryInput');
        const noteEl = $('#hwWarNoteInput');
        const device = devEl ? devEl.value.trim() : '';
        if (!device) return showToast('اكتبي اسم الجهاز أولاً 🛡️');
        const wd = ensureWarrantiesState();
        wd.warranties.unshift({
          id: `war-${Date.now()}`,
          device,
          store: storeEl ? storeEl.value.trim() : '',
          purchaseDate: todayISO(),
          expiryDate: expEl ? expEl.value : '',
          note: noteEl ? noteEl.value.trim() : ''
        });
        if (devEl) devEl.value = '';
        if (storeEl) storeEl.value = '';
        if (expEl) expEl.value = '';
        if (noteEl) noteEl.value = '';
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHomeWarranties();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🛡️ تم حفظ ضمان "${device}"`);
      });
    }
    if ($('#hwAddTechBtn')) {
      $('#hwAddTechBtn').addEventListener('click', (e) => {
        const nameEl = $('#hwTechNameInput');
        const specEl = $('#hwTechSpecInput');
        const phoneEl = $('#hwTechPhoneInput');
        const noteEl = $('#hwTechNoteInput');
        const name = nameEl ? nameEl.value.trim() : '';
        if (!name) return showToast('اكتبي اسم الفني أو الشركة أولاً 🔧');
        const wd = ensureWarrantiesState();
        wd.technicians.unshift({
          id: `tech-${Date.now()}`,
          name,
          specialty: specEl ? specEl.value.trim() : '',
          phone: phoneEl ? phoneEl.value.trim() : '',
          note: noteEl ? noteEl.value.trim() : ''
        });
        if (nameEl) nameEl.value = '';
        if (specEl) specEl.value = '';
        if (phoneEl) phoneEl.value = '';
        if (noteEl) noteEl.value = '';
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderHomeWarranties();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`🔧 تم حفظ الفني "${name}"`);
      });
    }
    document.addEventListener('click', (e) => {
      const card = e.target.closest('#homeWarrantiesCard');
      if (!card) return;
      const wd = ensureWarrantiesState();
      const delWar = e.target.closest('[data-hw-del-war]');
      if (delWar) {
        const idx = wd.warranties.findIndex((x) => String(x.id) === String(delWar.dataset.hwDelWar));
        if (idx >= 0) {
          const [removed] = wd.warranties.splice(idx, 1);
          saveState();
          renderHomeWarranties();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف ضمان "${removed.device}"`, {
            onUndo: () => {
              wd.warranties.splice(idx, 0, removed);
              saveState();
              renderHomeWarranties();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }
      const delTech = e.target.closest('[data-hw-del-tech]');
      if (delTech) {
        const idx = wd.technicians.findIndex((x) => String(x.id) === String(delTech.dataset.hwDelTech));
        if (idx >= 0) {
          const [removed] = wd.technicians.splice(idx, 1);
          saveState();
          renderHomeWarranties();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف "${removed.name}"`, {
            onUndo: () => {
              wd.technicians.splice(idx, 0, removed);
              saveState();
              renderHomeWarranties();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
      }
    });
  };

  // =========================================================================
  // v64-A: MY DEVICES TAB (#tab-devices — أجهزتي المنزلية والشخصية)
  // =========================================================================
  let activeDeviceFilter = 'all';

  const ensureDevicesState = () => {
    if (!Array.isArray(App.state.devices)) {
      const def = App.defaultState ? App.defaultState().devices : [];
      App.state.devices = Array.isArray(def) ? def.map((d) => ({ ...d })) : [];
    }
    return App.state.devices;
  };

  const addDaysISO = (isoDate, days) => {
    if (!isoDate) return '';
    const d = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + (Number(days) || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const addMonthsISO = (isoDate, months) => {
    if (!isoDate || !months) return '';
    const d = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return '';
    d.setMonth(d.getMonth() + (Number(months) || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const diffDaysFromToday = (isoDate) => {
    if (!isoDate) return null;
    const today = new Date(`${todayISO()}T00:00:00`);
    const target = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  };

  const getDeviceMaintStatus = (dev) => {
    const interval = Math.max(1, Number(dev.maintenanceIntervalDays) || 30);
    if (!dev.lastMaintDate) {
      return { nextDate: '', daysLeft: null, state: 'pending', label: `كل ${interval} يوم (لم يُسجّل بعد)` };
    }
    const nextDate = addDaysISO(dev.lastMaintDate, interval);
    const daysLeft = diffDaysFromToday(nextDate);
    if (daysLeft === null) return { nextDate, daysLeft: null, state: 'ok', label: nextDate };
    if (daysLeft < 0) return { nextDate, daysLeft, state: 'overdue', label: `مستحق منذ ${Math.abs(daysLeft)} يوم` };
    if (daysLeft <= 5) return { nextDate, daysLeft, state: 'soon', label: daysLeft === 0 ? 'مستحق اليوم!' : `خلال ${daysLeft} أيام` };
    return { nextDate, daysLeft, state: 'ok', label: `القادم: ${nextDate} (بعد ${daysLeft} يوم)` };
  };

  const getDeviceWarrantyStatus = (dev) => {
    const months = Math.max(0, Number(dev.warrantyMonths) || 0);
    if (!dev.purchaseDate || !months) {
      return { endDate: '', state: 'none', label: months ? `ضمان ${months} شهراً (أضيفي تاريخ الشراء)` : 'بدون ضمان مسجّل' };
    }
    const endDate = addMonthsISO(dev.purchaseDate, months);
    const daysLeft = diffDaysFromToday(endDate);
    if (daysLeft === null) return { endDate, state: 'ok', label: `ينتهي ${endDate}` };
    if (daysLeft < 0) return { endDate, state: 'expired', label: `انتهى الضمان (${endDate})` };
    if (daysLeft <= 30) return { endDate, state: 'soon', label: `ينتهي قريباً (${daysLeft} يوم)` };
    return { endDate, state: 'ok', label: `ساري حتى ${endDate}` };
  };

  const renderDevices = () => {
    const grid = $('#devicesListGrid');
    if (!grid) return;
    const list = ensureDevicesState();

    const dueCount = list.filter((d) => {
      const st = getDeviceMaintStatus(d);
      return st.state === 'overdue' || st.state === 'soon';
    }).length;

    if ($('#devicesCountBadge')) $('#devicesCountBadge').textContent = `${list.length} جهاز`;
    if ($('#devicesDueBadge')) {
      $('#devicesDueBadge').textContent = dueCount > 0 ? `${dueCount} بحاجة لصيانة` : 'جميعها منتظمة ✨';
      $('#devicesDueBadge').className = `badge ${dueCount > 0 ? 'badge-peach' : 'badge-mint'}`;
    }

    const filtered = list.filter((d) => {
      if (activeDeviceFilter === 'all') return true;
      if (activeDeviceFilter === 'due') {
        const st = getDeviceMaintStatus(d);
        return st.state === 'overdue' || st.state === 'soon' || st.state === 'pending';
      }
      return d.category === activeDeviceFilter;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="glass-card-inner text-muted" style="grid-column:1/-1; text-align:center; padding:18px;">لا توجد أجهزة ضمن هذا التصنيف حالياً ✨</div>`;
      return;
    }

    const catEmoji = (cat) => {
      if (cat === 'تنظيف') return '🧹';
      if (cat === 'مطبخ وقهوة') return '☕';
      if (cat === 'تبريد وتكييف') return '❄️';
      if (cat === 'عناية وشخصي') return '✨';
      return '🔌';
    };

    grid.innerHTML = filtered.map((dev) => {
      const maint = getDeviceMaintStatus(dev);
      const war = getDeviceWarrantyStatus(dev);
      const maintBadgeClass = maint.state === 'overdue' ? 'badge-rose' : maint.state === 'soon' ? 'badge-peach' : maint.state === 'ok' ? 'badge-mint' : 'badge-sky';
      const warBadgeClass = war.state === 'expired' ? 'badge-rose' : war.state === 'soon' ? 'badge-gold' : war.state === 'ok' ? 'badge-mint' : '';
      const techDigits = String(dev.technician || '').replace(/[^0-9+]/g, '');
      const techHtml = dev.technician
        ? (techDigits.length >= 7
          ? `<a href="tel:${escapeHtml(techDigits)}" class="device-tech-link">📞 ${escapeHtml(dev.technician)}</a>`
          : `<span>🔧 ${escapeHtml(dev.technician)}</span>`)
        : '<span class="text-muted">لم يُسجّل فني بعد</span>';

      return `
        <div class="device-card glass-card-inner ${maint.state === 'overdue' ? 'device-overdue' : ''}" data-device-id="${escapeHtml(dev.id)}">
          <div class="device-card-head">
            <div class="flex-gap" style="gap:8px;">
              <span class="device-cat-icon">${catEmoji(dev.category)}</span>
              <div>
                <strong class="device-name">${escapeHtml(dev.name)}</strong>
                <div class="text-muted" style="font-size:0.75rem;">${escapeHtml(dev.category || 'أخرى')} • صيانة كل ${Number(dev.maintenanceIntervalDays) || 30} يوم</div>
              </div>
            </div>
            <div class="flex-gap" style="gap:4px;">
              <button type="button" class="btn btn-sm" data-device-edit="${escapeHtml(dev.id)}" title="تعديل الجهاز">✏️</button>
              <button type="button" class="btn btn-sm" data-device-del="${escapeHtml(dev.id)}" title="حذف الجهاز">🗑️</button>
            </div>
          </div>

          <div class="device-meta-row">
            <span class="badge ${warBadgeClass}">🛡️ ${escapeHtml(war.label)}</span>
            <span class="badge ${maintBadgeClass}">🫧 ${escapeHtml(maint.label)}</span>
          </div>

          ${dev.maintenanceTask ? `<div class="device-task-line">📋 <strong>الصيانة الدورية:</strong> ${escapeHtml(dev.maintenanceTask)}</div>` : ''}
          ${dev.lastMaintDate ? `<div class="text-muted" style="font-size:0.76rem;">آخر تنظيف/صيانة: <strong>${escapeHtml(dev.lastMaintDate)}</strong></div>` : ''}

          <div class="device-tech-row">${techHtml}</div>
          ${dev.notes ? `<div class="device-notes-line">📝 ${escapeHtml(dev.notes)}</div>` : ''}

          <div class="device-card-actions">
            <button type="button" class="btn btn-sm btn-mint" data-device-maint-done="${escapeHtml(dev.id)}">✓ تم التنظيف/الصيانة اليوم</button>
          </div>
        </div>
      `;
    }).join('');

    renderDailyDevicesDue();
  };

  // v65: Sync due device cleaning/maintenance tasks into Daily -> Routine (#dailyDevicesDueCard)
  const renderDailyDevicesDue = () => {
    const dueListEl = $('#dailyDevicesDueList');
    if (!dueListEl) return;
    const list = ensureDevicesState();
    const dueItems = list
      .map((dev) => ({ dev, maint: getDeviceMaintStatus(dev) }))
      .filter(({ maint }) => maint.state === 'overdue' || maint.state === 'soon' || maint.state === 'pending');

    if ($('#dailyDevicesDueBadge')) {
      $('#dailyDevicesDueBadge').textContent = dueItems.length > 0 ? `${dueItems.length} مستحقة` : 'الكل نظيف ومنتظم ✨';
      $('#dailyDevicesDueBadge').className = `badge ${dueItems.length > 0 ? 'badge-peach' : 'badge-mint'}`;
    }

    if (!dueItems.length) {
      dueListEl.innerHTML = '<div class="glass-card-inner text-muted" style="text-align:center; padding:12px;">✨ جميع أجهزتكِ المنزلية والشخصية منتظمة ولا توجد صيانة مستحقة اليوم!</div>';
      return;
    }

    dueListEl.innerHTML = dueItems.map(({ dev, maint }) => {
      const badgeCls = maint.state === 'overdue' ? 'badge-rose' : maint.state === 'soon' ? 'badge-peach' : 'badge-sky';
      return `
        <div class="check-item" style="justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <div style="flex:1 1 200px;">
            <strong>🔌 ${escapeHtml(dev.name)}</strong>
            <div class="text-muted" style="font-size:0.8rem;">${escapeHtml(dev.maintenanceTask || 'تنظيف وصيانة دورية')}</div>
          </div>
          <div class="flex-gap" style="flex-wrap:wrap;">
            <span class="badge ${badgeCls}" style="font-size:0.72rem;">🫧 ${escapeHtml(maint.label)}</span>
            <button type="button" class="btn btn-sm btn-mint" data-daily-device-done="${escapeHtml(dev.id)}">✓ تم اليوم</button>
          </div>
        </div>
      `;
    }).join('');
  };

  const bindDevicesEvents = () => {
    const formPanel = $('#deviceFormPanel');
    const clearForm = () => {
      if ($('#deviceEditId')) $('#deviceEditId').value = '';
      if ($('#deviceNameInput')) $('#deviceNameInput').value = '';
      if ($('#deviceCategorySelect')) $('#deviceCategorySelect').value = 'تنظيف';
      if ($('#devicePurchaseDateInput')) $('#devicePurchaseDateInput').value = '';
      if ($('#deviceWarrantyMonthsInput')) $('#deviceWarrantyMonthsInput').value = '24';
      if ($('#deviceMaintDaysInput')) $('#deviceMaintDaysInput').value = '30';
      if ($('#deviceMaintTaskInput')) $('#deviceMaintTaskInput').value = '';
      if ($('#deviceTechInput')) $('#deviceTechInput').value = '';
      if ($('#deviceNotesInput')) $('#deviceNotesInput').value = '';
      if ($('#deviceFormTitle')) $('#deviceFormTitle').textContent = '➕ إضافة جهاز جديد';
    };

    if ($('#toggleAddDeviceFormBtn') && formPanel) {
      $('#toggleAddDeviceFormBtn').addEventListener('click', () => {
        clearForm();
        formPanel.classList.toggle('hidden');
        if (!formPanel.classList.contains('hidden') && $('#deviceNameInput')) {
          $('#deviceNameInput').focus();
        }
      });
    }
    if ($('#cancelDeviceFormBtn') && formPanel) {
      $('#cancelDeviceFormBtn').addEventListener('click', () => {
        clearForm();
        formPanel.classList.add('hidden');
      });
    }

    if ($('#saveDeviceBtn')) {
      $('#saveDeviceBtn').addEventListener('click', () => {
        const name = ($('#deviceNameInput') && $('#deviceNameInput').value || '').trim();
        if (!name) {
          showToast('🔌 اكتبي اسم الجهاز أولاً');
          return;
        }
        const list = ensureDevicesState();
        const editId = ($('#deviceEditId') && $('#deviceEditId').value || '').trim();
        const payload = {
          id: editId || `dev-${Date.now()}`,
          name,
          category: ($('#deviceCategorySelect') && $('#deviceCategorySelect').value) || 'أخرى',
          purchaseDate: ($('#devicePurchaseDateInput') && $('#devicePurchaseDateInput').value) || '',
          warrantyMonths: Math.max(0, Number($('#deviceWarrantyMonthsInput') && $('#deviceWarrantyMonthsInput').value) || 0),
          maintenanceIntervalDays: Math.max(1, Number($('#deviceMaintDaysInput') && $('#deviceMaintDaysInput').value) || 30),
          maintenanceTask: ($('#deviceMaintTaskInput') && $('#deviceMaintTaskInput').value || '').trim(),
          technician: ($('#deviceTechInput') && $('#deviceTechInput').value || '').trim(),
          notes: ($('#deviceNotesInput') && $('#deviceNotesInput').value || '').trim()
        };

        if (editId) {
          const existing = list.find((d) => String(d.id) === editId);
          if (existing) {
            Object.assign(existing, payload);
          }
          showToast(`✅ تم تحديث بيانات "${name}"`);
        } else {
          list.push({ ...payload, lastMaintDate: '' });
          showToast(`🔌 تمت إضافة "${name}" إلى أجهزتكِ!`);
        }

        saveState();
        clearForm();
        if (formPanel) formPanel.classList.add('hidden');
        renderDevices();
        renderCleaningSchedule();
      });
    }

    if ($('#devicesFilterBar')) {
      $('#devicesFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-device-filter]');
        if (!btn) return;
        activeDeviceFilter = btn.dataset.deviceFilter || 'all';
        $$('#devicesFilterBar [data-device-filter]').forEach((b) => b.classList.toggle('active-state', b === btn));
        renderDevices();
      });
    }

    if ($('#dailyDevicesDueList')) {
      $('#dailyDevicesDueList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-daily-device-done]');
        if (!btn) return;
        const list = ensureDevicesState();
        const dev = list.find((d) => String(d.id) === String(btn.dataset.dailyDeviceDone));
        if (dev) {
          dev.lastMaintDate = todayISO();
          const nextDate = addDaysISO(dev.lastMaintDate, Math.max(1, Number(dev.maintenanceIntervalDays) || 30));
          saveState();
          renderDevices();
          showToast(`✨ تم تسجيل صيانة "${dev.name}" اليوم — الموعد القادم: ${nextDate}`);
        }
      });
    }

    if ($('#devicesListGrid')) {
      $('#devicesListGrid').addEventListener('click', (e) => {
        const list = ensureDevicesState();

        const doneBtn = e.target.closest('[data-device-maint-done]');
        if (doneBtn) {
          const dev = list.find((d) => String(d.id) === String(doneBtn.dataset.deviceMaintDone));
          if (dev) {
            dev.lastMaintDate = todayISO();
            const nextDate = addDaysISO(dev.lastMaintDate, Math.max(1, Number(dev.maintenanceIntervalDays) || 30));
            saveState();
            renderDevices();
            showToast(`✨ تم تسجيل صيانة "${dev.name}" اليوم — الموعد القادم: ${nextDate}`);
          }
          return;
        }

        const editBtn = e.target.closest('[data-device-edit]');
        if (editBtn) {
          const dev = list.find((d) => String(d.id) === String(editBtn.dataset.deviceEdit));
          if (dev && formPanel) {
            if ($('#deviceEditId')) $('#deviceEditId').value = dev.id;
            if ($('#deviceNameInput')) $('#deviceNameInput').value = dev.name || '';
            if ($('#deviceCategorySelect')) $('#deviceCategorySelect').value = dev.category || 'أخرى';
            if ($('#devicePurchaseDateInput')) $('#devicePurchaseDateInput').value = dev.purchaseDate || '';
            if ($('#deviceWarrantyMonthsInput')) $('#deviceWarrantyMonthsInput').value = String(dev.warrantyMonths ?? 24);
            if ($('#deviceMaintDaysInput')) $('#deviceMaintDaysInput').value = String(dev.maintenanceIntervalDays ?? 30);
            if ($('#deviceMaintTaskInput')) $('#deviceMaintTaskInput').value = dev.maintenanceTask || '';
            if ($('#deviceTechInput')) $('#deviceTechInput').value = dev.technician || '';
            if ($('#deviceNotesInput')) $('#deviceNotesInput').value = dev.notes || '';
            if ($('#deviceFormTitle')) $('#deviceFormTitle').textContent = `✏️ تعديل: ${dev.name}`;
            formPanel.classList.remove('hidden');
            formPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          return;
        }

        const delBtn = e.target.closest('[data-device-del]');
        if (delBtn) {
          const idx = list.findIndex((d) => String(d.id) === String(delBtn.dataset.deviceDel));
          if (idx >= 0) {
            const [removed] = list.splice(idx, 1);
            saveState();
            renderDevices();
            renderCleaningSchedule();
            showToast(`🗑️ تم حذف "${removed.name}"`, {
              onUndo: () => {
                list.splice(idx, 0, removed);
                saveState();
                renderDevices();
                renderCleaningSchedule();
              }
            });
          }
        }
      });
    }
  };

  // =========================================================================
  // v64-A: COMPREHENSIVE CLEANING SCHEDULE (#cleaningScheduleCard)
  // =========================================================================
  const CLEANING_DAYS = [
    { key: 'sun', label: 'الأحد', jsDay: 0 },
    { key: 'mon', label: 'الإثنين', jsDay: 1 },
    { key: 'tue', label: 'الثلاثاء', jsDay: 2 },
    { key: 'wed', label: 'الأربعاء', jsDay: 3 },
    { key: 'thu', label: 'الخميس', jsDay: 4 },
    { key: 'fri', label: 'الجمعة', jsDay: 5 },
    { key: 'sat', label: 'السبت', jsDay: 6 }
  ];

  const MONTHS_AR_SHORT = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  const ensureCleaningScheduleState = () => {
    if (!App.state.cleaningSchedule || typeof App.state.cleaningSchedule !== 'object') {
      const def = App.defaultState ? App.defaultState().cleaningSchedule : {};
      App.state.cleaningSchedule = JSON.parse(JSON.stringify(def));
    }
    const cs = App.state.cleaningSchedule;
    if (!Array.isArray(cs.daily)) cs.daily = [];
    if (!cs.weekly || typeof cs.weekly !== 'object') cs.weekly = {};
    CLEANING_DAYS.forEach((d) => {
      if (!Array.isArray(cs.weekly[d.key])) cs.weekly[d.key] = [];
    });
    ['monthly', 'quarterly', 'semiannual', 'annual'].forEach((k) => {
      if (!Array.isArray(cs[k])) cs[k] = [];
    });
    if (typeof cs.notes !== 'string') cs.notes = '';
    if (cs.activeView !== 'monthly_seasonal') cs.activeView = 'daily_weekly';
    return cs;
  };

  const renderCleaningSchedule = () => {
    const card = $('#cleaningScheduleCard');
    if (!card) return;
    const cs = ensureCleaningScheduleState();
    const devices = ensureDevicesState();
    const deviceMap = new Map(devices.map((d) => [String(d.id), d.name]));

    // 1. Inner Tabs Visibility
    const isMonthlyView = cs.activeView === 'monthly_seasonal';
    $$('#cleaningInnerTabs [data-cleaning-view]').forEach((btn) => {
      const act = btn.dataset.cleaningView === cs.activeView;
      btn.classList.toggle('active-state', act);
      btn.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    if ($('#cleaningViewDailyWeekly')) $('#cleaningViewDailyWeekly').classList.toggle('hidden', isMonthlyView);
    if ($('#cleaningViewMonthlySeasonal')) $('#cleaningViewMonthlySeasonal').classList.toggle('hidden', !isMonthlyView);

    // 2. Daily Quick Tasks
    const dailyListEl = $('#cleaningDailyList');
    if (dailyListEl) {
      const doneCount = cs.daily.filter((t) => t.done).length;
      if ($('#cleaningDailyProgressBadge')) {
        $('#cleaningDailyProgressBadge').textContent = `${doneCount} / ${cs.daily.length}`;
      }
      dailyListEl.innerHTML = cs.daily.length
        ? cs.daily.map((t) => `
            <div class="cleaning-daily-chip ${t.done ? 'checked' : ''}">
              <button type="button" class="cleaning-daily-toggle" data-cl-daily-toggle="${escapeHtml(t.id)}">
                <span class="custom-check">${t.done ? '✓' : ''}</span>
                <span class="check-text">${escapeHtml(t.text)}</span>
              </button>
              <button type="button" class="cleaning-mini-del" data-cl-daily-del="${escapeHtml(t.id)}" title="حذف">✕</button>
            </div>
          `).join('')
        : '<span class="text-muted" style="font-size:0.82rem;">لا توجد مهام يومية بعد — أضيفي أول مهمة ✨</span>';
    }

    // 3. Weekly 7-Day Grid (Sun - Sat)
    const weeklyGridEl = $('#cleaningWeeklyDaysGrid');
    if (weeklyGridEl) {
      const todayJsDay = new Date().getDay();
      const deviceOptionsHtml = `<option value="">بدون جهاز</option>` + devices.map((d) => `<option value="${escapeHtml(d.id)}">🔌 ${escapeHtml(d.name)}</option>`).join('');
      weeklyGridEl.innerHTML = CLEANING_DAYS.map((day) => {
        const isToday = day.jsDay === todayJsDay;
        const tasks = cs.weekly[day.key] || [];
        const doneCnt = tasks.filter((t) => t.done).length;
        return `
          <div class="cleaning-day-card glass-card-inner ${isToday ? 'is-today' : ''}" data-cl-day="${day.key}">
            <div class="cleaning-day-head">
              <div class="flex-gap" style="gap:6px;">
                <strong>${day.label}</strong>
                ${isToday ? '<span class="badge badge-gold">اليوم ✨</span>' : ''}
              </div>
              <span class="badge ${doneCnt === tasks.length && tasks.length > 0 ? 'badge-mint' : ''}">${doneCnt}/${tasks.length}</span>
            </div>
            <div class="cleaning-day-tasks">
              ${tasks.length ? tasks.map((t) => {
                const devName = t.deviceId ? deviceMap.get(String(t.deviceId)) : '';
                return `
                  <div class="cleaning-day-task-row ${t.done ? 'checked' : ''}">
                    <button type="button" class="cleaning-day-task-btn" data-cl-week-toggle="${day.key}|${escapeHtml(t.id)}">
                      <span class="custom-check">${t.done ? '✓' : ''}</span>
                      <span class="check-text">${escapeHtml(t.text)}</span>
                    </button>
                    ${devName ? `<span class="cleaning-device-pill" title="جهاز مرتبط">🔌 ${escapeHtml(devName)}</span>` : ''}
                    <button type="button" class="cleaning-mini-del" data-cl-week-del="${day.key}|${escapeHtml(t.id)}" title="حذف">✕</button>
                  </div>
                `;
              }).join('') : '<div class="text-muted" style="font-size:0.76rem; padding:4px 0;">يوم خفيف ✨</div>'}
            </div>
            <div class="cleaning-day-add-row">
              <input type="text" class="cl-day-input" data-cl-day-input="${day.key}" placeholder="+ مهمة ليوم ${day.label}..." />
              <select class="cl-day-dev-select" data-cl-day-dev="${day.key}" title="ربط بجهاز (اختياري)">${deviceOptionsHtml}</select>
              <button type="button" class="btn btn-sm btn-mint" data-cl-day-add="${day.key}">+</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // 4. Monthly & Seasonal Interactive Tracking Grids
    const periodicEl = $('#cleaningPeriodicSections');
    if (periodicEl) {
      const year = new Date().getFullYear();
      const sectionsMeta = [
        {
          key: 'monthly',
          title: '🗓️ شهري (Monthly — 12 شهراً)',
          cols: MONTHS_AR_SHORT.map((m, idx) => ({ id: `${year}-m${idx + 1}`, label: String(idx + 1), title: `${m} ${year}` }))
        },
        {
          key: 'quarterly',
          title: '📆 ربع سنوي (Quarterly — كل 3 أشهر)',
          cols: [
            { id: `${year}-q1`, label: 'ر1', title: 'الربع الأول' },
            { id: `${year}-q2`, label: 'ر2', title: 'الربع الثاني' },
            { id: `${year}-q3`, label: 'ر3', title: 'الربع الثالث' },
            { id: `${year}-q4`, label: 'ر4', title: 'الربع الرابع' }
          ]
        },
        {
          key: 'semiannual',
          title: '🌿 نصف سنوي (Semi-annually — كل 6 أشهر)',
          cols: [
            { id: `${year}-s1`, label: 'ن1', title: 'النصف الأول' },
            { id: `${year}-s2`, label: 'ن2', title: 'النصف الثاني' }
          ]
        },
        {
          key: 'annual',
          title: '✨ سنوي (Annually — مرة بالسنة)',
          cols: [{ id: `${year}-y`, label: String(year), title: `إنجاز سنة ${year}` }]
        }
      ];

      periodicEl.innerHTML = sectionsMeta.map((sec) => {
        const items = cs[sec.key] || [];
        return `
          <div class="glass-card-inner cleaning-periodic-block">
            <div class="flex-between mb-8">
              <strong style="font-size:0.93rem;">${sec.title}</strong>
              <span class="badge badge-sky">${items.length} مهام</span>
            </div>
            <div class="cleaning-matrix-list">
              ${items.length ? items.map((item) => {
                const checks = item.checks && typeof item.checks === 'object' ? item.checks : {};
                return `
                  <div class="cleaning-matrix-row">
                    <div class="cleaning-matrix-task">
                      <span>${escapeHtml(item.text)}</span>
                      <button type="button" class="cleaning-mini-del" data-cl-periodic-del="${sec.key}|${escapeHtml(item.id)}" title="حذف المهمة">✕</button>
                    </div>
                    <div class="cleaning-matrix-boxes ${sec.key === 'monthly' ? 'is-12' : ''}">
                      ${sec.cols.map((col) => {
                        const isDone = Boolean(checks[col.id]);
                        return `<button type="button" class="cleaning-box-btn ${isDone ? 'checked' : ''}" data-cl-box="${sec.key}|${escapeHtml(item.id)}|${col.id}" title="${escapeHtml(col.title)}">${isDone ? '✓' : escapeHtml(col.label)}</button>`;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('') : '<div class="text-muted" style="font-size:0.8rem;">لا توجد مهام في هذا القسم بعد</div>'}
            </div>
          </div>
        `;
      }).join('');
    }

    // 5. Cleaning Notes
    const notesEl = $('#cleaningNotesTextarea');
    if (notesEl && document.activeElement !== notesEl) {
      notesEl.value = cs.notes || '';
    }
  };

  const bindCleaningScheduleEvents = () => {
    const card = $('#cleaningScheduleCard');
    if (!card) return;

    // Inner Tabs Switcher
    if ($('#cleaningInnerTabs')) {
      $('#cleaningInnerTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cleaning-view]');
        if (!btn) return;
        const cs = ensureCleaningScheduleState();
        cs.activeView = btn.dataset.cleaningView === 'monthly_seasonal' ? 'monthly_seasonal' : 'daily_weekly';
        saveState();
        renderCleaningSchedule();
      });
    }

    // Add Daily Task
    const addDailyTask = () => {
      const inp = $('#cleaningDailyTaskInput');
      const text = (inp && inp.value || '').trim();
      if (!text) return;
      const cs = ensureCleaningScheduleState();
      cs.daily.push({ id: `cl-d-${Date.now()}`, text, done: false });
      if (inp) inp.value = '';
      saveState();
      renderCleaningSchedule();
      showToast('☀️ تمت إضافة المهمة اليومية!');
    };
    if ($('#addCleaningDailyBtn')) $('#addCleaningDailyBtn').addEventListener('click', addDailyTask);
    if ($('#cleaningDailyTaskInput')) {
      $('#cleaningDailyTaskInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addDailyTask(); }
      });
    }
    if ($('#resetCleaningDailyBtn')) {
      $('#resetCleaningDailyBtn').addEventListener('click', () => {
        const cs = ensureCleaningScheduleState();
        cs.daily.forEach((t) => (t.done = false));
        saveState();
        renderCleaningSchedule();
        showToast('🔄 تم تصفير مهام التنظيف اليومية');
      });
    }

    // Add Periodic Task
    const addPeriodicTask = () => {
      const inp = $('#cleaningPeriodicTaskInput');
      const freqSel = $('#cleaningPeriodicFreqSelect');
      const text = (inp && inp.value || '').trim();
      const freq = (freqSel && freqSel.value) || 'monthly';
      if (!text) return;
      const cs = ensureCleaningScheduleState();
      if (!Array.isArray(cs[freq])) cs[freq] = [];
      cs[freq].push({ id: `cl-${freq}-${Date.now()}`, text, checks: {} });
      if (inp) inp.value = '';
      saveState();
      renderCleaningSchedule();
      showToast('🗓️ تمت إضافة مهمة التنظيف الدورية!');
    };
    if ($('#addCleaningPeriodicBtn')) $('#addCleaningPeriodicBtn').addEventListener('click', addPeriodicTask);
    if ($('#cleaningPeriodicTaskInput')) {
      $('#cleaningPeriodicTaskInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addPeriodicTask(); }
      });
    }

    // Delegated Clicks inside #cleaningScheduleCard
    card.addEventListener('click', (e) => {
      const cs = ensureCleaningScheduleState();

      // Daily toggle
      const dailyToggle = e.target.closest('[data-cl-daily-toggle]');
      if (dailyToggle) {
        const t = cs.daily.find((x) => String(x.id) === String(dailyToggle.dataset.clDailyToggle));
        if (t) {
          t.done = !t.done;
          saveState();
          renderCleaningSchedule();
        }
        return;
      }
      // Daily delete
      const dailyDel = e.target.closest('[data-cl-daily-del]');
      if (dailyDel) {
        cs.daily = cs.daily.filter((x) => String(x.id) !== String(dailyDel.dataset.clDailyDel));
        saveState();
        renderCleaningSchedule();
        return;
      }

      // Weekly task toggle
      const weekToggle = e.target.closest('[data-cl-week-toggle]');
      if (weekToggle) {
        const [dayKey, taskId] = String(weekToggle.dataset.clWeekToggle).split('|');
        const t = (cs.weekly[dayKey] || []).find((x) => String(x.id) === String(taskId));
        if (t) {
          t.done = !t.done;
          saveState();
          renderCleaningSchedule();
        }
        return;
      }
      // Weekly task delete
      const weekDel = e.target.closest('[data-cl-week-del]');
      if (weekDel) {
        const [dayKey, taskId] = String(weekDel.dataset.clWeekDel).split('|');
        cs.weekly[dayKey] = (cs.weekly[dayKey] || []).filter((x) => String(x.id) !== String(taskId));
        saveState();
        renderCleaningSchedule();
        return;
      }
      // Weekly day add
      const dayAdd = e.target.closest('[data-cl-day-add]');
      if (dayAdd) {
        const dayKey = dayAdd.dataset.clDayAdd;
        const dayCard = card.querySelector(`.cleaning-day-card[data-cl-day="${dayKey}"]`);
        const inp = dayCard && dayCard.querySelector(`[data-cl-day-input="${dayKey}"]`);
        const devSel = dayCard && dayCard.querySelector(`[data-cl-day-dev="${dayKey}"]`);
        const text = (inp && inp.value || '').trim();
        if (!text) return;
        cs.weekly[dayKey] = cs.weekly[dayKey] || [];
        cs.weekly[dayKey].push({
          id: `cl-w-${dayKey}-${Date.now()}`,
          text,
          deviceId: (devSel && devSel.value) || '',
          done: false
        });
        saveState();
        renderCleaningSchedule();
        return;
      }

      // Periodic interactive box toggle
      const boxBtn = e.target.closest('[data-cl-box]');
      if (boxBtn) {
        const [secKey, itemId, colId] = String(boxBtn.dataset.clBox).split('|');
        const item = (cs[secKey] || []).find((x) => String(x.id) === String(itemId));
        if (item) {
          if (!item.checks || typeof item.checks !== 'object') item.checks = {};
          item.checks[colId] = !item.checks[colId];
          saveState();
          renderCleaningSchedule();
        }
        return;
      }
      // Periodic task delete
      const perDel = e.target.closest('[data-cl-periodic-del]');
      if (perDel) {
        const [secKey, itemId] = String(perDel.dataset.clPeriodicDel).split('|');
        cs[secKey] = (cs[secKey] || []).filter((x) => String(x.id) !== String(itemId));
        saveState();
        renderCleaningSchedule();
      }
    });

    // Notes Auto-Save
    let notesSaveTimer = null;
    if ($('#cleaningNotesTextarea')) {
      $('#cleaningNotesTextarea').addEventListener('input', (e) => {
        const cs = ensureCleaningScheduleState();
        cs.notes = e.target.value;
        if ($('#cleaningNotesStatus')) $('#cleaningNotesStatus').textContent = 'جاري الحفظ...';
        clearTimeout(notesSaveTimer);
        notesSaveTimer = setTimeout(() => {
          saveState();
          if ($('#cleaningNotesStatus')) $('#cleaningNotesStatus').textContent = 'تم الحفظ تلقائياً ✓';
        }, 450);
      });
    }
  };

  // =========================================================================
  // v64-A: SMART PERIODIC WARDROBE DECLUTTER REMINDER (#smartWardrobeDeclutterBanner)
  // Appears ONLY when a clothing purchase is approaching in Wishlist/Shopping/Appointments
  // =========================================================================
  const CLOTHING_KEYWORDS = /(ملابس|عباي|فستان|بلوز|بنطلون|تنور|حذاء|شوز|شنط|حقيب|جاكيت|جكيت|معطف|بيجام|لبس|تسوق|مول|بليزر|أوتفيت)/i;

  const renderSmartWardrobeDeclutterReminder = () => {
    const banner = $('#smartWardrobeDeclutterBanner');
    if (!banner) return;

    // Respect 14-day cooldown if user already completed or dismissed it
    const dismissedDate = String(App.state.wardrobeDeclutterDismissedDate || '');
    if (dismissedDate) {
      const daysSince = diffDaysFromToday(dismissedDate);
      if (daysSince !== null && Math.abs(daysSince) < 14) {
        banner.classList.add('hidden');
        return;
      }
    }

    // Check Wishlist (priority soon), active groceries, and upcoming appointments within 14 days
    const wishlistMatch = (App.state.shoppingWishlist || []).find(
      (w) => !w.done && (w.priority === 'soon' || !w.priority) && CLOTHING_KEYWORDS.test(`${w.name || ''} ${w.note || ''} ${w.store || ''}`)
    );
    const groceryMatch = ((App.state.kitchen && App.state.kitchen.groceries) || []).find(
      (g) => !g.done && CLOTHING_KEYWORDS.test(g.text || '')
    );
    const apptMatch = (App.state.appointments || []).find((a) => {
      if (!a || !CLOTHING_KEYWORDS.test(`${a.title || ''} ${a.note || ''}`)) return false;
      const dLeft = diffDaysFromToday(a.date);
      return dLeft !== null && dLeft >= 0 && dLeft <= 14;
    });

    const matchText = (wishlistMatch && wishlistMatch.name) || (groceryMatch && groceryMatch.text) || (apptMatch && apptMatch.title);
    if (!matchText) {
      banner.classList.add('hidden');
      return;
    }

    if ($('#smartWardrobeDeclutterMsg')) {
      $('#smartWardrobeDeclutterMsg').textContent = `لاحظنا خطة شراء قريبة («${matchText}») — جرد سريع للخزانة (10 دقائق) يساعدكِ على شراء ما تحتاجينه فعلاً وتجنب التكرار 🤍`;
    }
    banner.classList.remove('hidden');
  };

  const bindSmartWardrobeDeclutterEvents = () => {
    const markDone = (msg) => {
      App.state.wardrobeDeclutterDismissedDate = todayISO();
      saveState();
      renderSmartWardrobeDeclutterReminder();
      showToast(msg);
    };
    if ($('#markWardrobeDeclutterDoneBtn')) {
      $('#markWardrobeDeclutterDoneBtn').addEventListener('click', () => markDone('✨ رائعة! تم توثيق جرد الملابس السريع وإخفاء التذكير لـ 14 يوماً.'));
    }
    if ($('#dismissWardrobeDeclutterBtn')) {
      $('#dismissWardrobeDeclutterBtn').addEventListener('click', () => markDone('🤍 تم تأجيل تذكير جرد الملابس بلطف.'));
    }
  };

  App.renderHome = renderHome;
  App.renderHomeWarranties = renderHomeWarranties;
  App.renderDevices = renderDevices;
  App.renderCleaningSchedule = renderCleaningSchedule;
  App.renderSmartWardrobeDeclutterReminder = renderSmartWardrobeDeclutterReminder;
  App.renderFinance = renderFinance;
  App.renderHouseholdBudget = renderHouseholdBudget;
  App.renderPersonalWallet = renderPersonalWallet;
  App.renderMonthlyInsights = renderMonthlyInsights;

  App.registerRenderer(renderHome);
  App.registerRenderer(renderHomeWarranties);
  App.registerRenderer(renderDevices);
  App.registerRenderer(renderCleaningSchedule);
  App.registerRenderer(renderSmartWardrobeDeclutterReminder);
  App.registerRenderer(renderFinance);
  App.registerBinder(bindHomeFinanceEvents);
  App.registerBinder(bindHomeWarrantiesEvents);
  App.registerBinder(bindDevicesEvents);
  App.registerBinder(bindCleaningScheduleEvents);
  App.registerBinder(bindSmartWardrobeDeclutterEvents);
})();