/* ==========================================================================
   AuraFlow — Health, Skincare, Fitness, Biometrics, Supabase, Wardrobe & Vault
   (js/health-lifestyle.js)
   ========================================================================== */

(() => {
  'use strict';

  const App = window.AuraApp;
  const { $, $$, escapeHtml, todayISO, daysUntil, saveState, showToast, burstSparkles, openModal, closeModal, defaultState, addToGroceries } = App;
  const renderAll = () => App.renderAll();
  const SPECIALIST_STATUS_META = {
    abundant: { label: '🟢 متوفر بكثرة', badgeClass: 'badge-mint' },
    available: { label: '🟢 متوفر', badgeClass: 'badge-mint' },
    half: { label: '🟡 نصف الكمية', badgeClass: 'badge-gold' },
    low: { label: '🟡 قارب على النفاد', badgeClass: 'badge-peach' },
    out: { label: '🔴 نفد', badgeClass: 'badge-rose' }
  };

  const SS_WEEK_DAYS = [
    { key: 'sun', label: 'أحد', jsDay: 0 },
    { key: 'mon', label: 'إثن', jsDay: 1 },
    { key: 'tue', label: 'ثلا', jsDay: 2 },
    { key: 'wed', label: 'أرب', jsDay: 3 },
    { key: 'thu', label: 'خمي', jsDay: 4 },
    { key: 'fri', label: 'جمع', jsDay: 5 },
    { key: 'sat', label: 'سبت', jsDay: 6 }
  ];

  const ensureSpecialistStock = () => {
    if (!App.state.health) App.state.health = defaultState().health;
    if (!Array.isArray(App.state.health.specialistStock) || !App.state.health.specialistStock.length) {
      App.state.health.specialistStock = defaultState().health.specialistStock.map((x) => ({ ...x }));
    }
    const defMap = new Map((defaultState().health.specialistStock || []).map((x) => [x.id, x]));
    App.state.health.specialistStock.forEach((item) => {
      const def = defMap.get(item.id);
      if (typeof item.count !== 'number' || Number.isNaN(item.count)) {
        const m = String(item.qty || '').match(/(\d+)/);
        item.count = def && typeof def.count === 'number' ? def.count : (m ? Number(m[1]) : 14);
      }
      if (!item.unit) item.unit = (def && def.unit) || 'مغلف';
      if (!Array.isArray(item.days)) item.days = (def && Array.isArray(def.days)) ? [...def.days] : ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
      if (typeof item.lastUsedDate !== 'string') item.lastUsedDate = '';
    });
    return App.state.health.specialistStock;
  };

  const renderDailySpecialistTodayStrip = () => {
    const strip = $('#dailySpecialistTodayStrip');
    if (!strip) return;
    const stock = ensureSpecialistStock();
    const todayJs = new Date().getDay();
    const todayObj = SS_WEEK_DAYS.find((d) => d.jsDay === todayJs) || SS_WEEK_DAYS[0];
    const today = todayISO();

    const todaysItems = stock.filter((item) => Array.isArray(item.days) && item.days.includes(todayObj.key));
    if (!todaysItems.length) {
      strip.classList.add('hidden');
      return;
    }

    strip.classList.remove('hidden');
    const usedCnt = todaysItems.filter((i) => i.lastUsedDate === today).length;
    strip.innerHTML = `
      <div class="flex-between mb-8" style="flex-wrap:wrap; gap:6px;">
        <div>
          <strong style="font-size:0.9rem;">🌿 منتجات الرشاقة السعيدة المجدولة لليوم (${todayObj.label})</strong>
          <span class="text-muted" style="font-size:0.76rem; margin-right:6px;">الضغط على «تم الاستخدام ✓» يخصم 1 تلقائياً من المستودع</span>
        </div>
        <span class="badge ${usedCnt === todaysItems.length ? 'badge-mint' : 'badge-sky'}">${usedCnt} / ${todaysItems.length}</span>
      </div>
      <div class="specialist-today-grid">
        ${todaysItems.map((item) => {
          const usedToday = item.lastUsedDate === today;
          const cnt = Math.max(0, Number(item.count) || 0);
          const isLow = cnt <= 5;
          return `
            <div class="specialist-today-pill ${usedToday ? 'is-used' : ''} ${isLow ? 'is-low' : ''}">
              <div style="flex:1 1 130px;">
                <strong style="font-size:0.84rem;">🌿 ${escapeHtml(item.name)}</strong>
                <div class="text-muted" style="font-size:0.73rem;">⏰ ${escapeHtml(item.timing || 'حسب الخطة')} • المتبقي: <strong>${cnt}</strong> ${escapeHtml(item.unit || 'مغلف')}</div>
              </div>
              <div class="flex-gap" style="gap:4px;">
                ${isLow ? `<button type="button" class="btn btn-sm btn-gold" data-ss-grocery="${escapeHtml(item.id)}" title="قارب على النفاذ — أضيفيه للمقاضي">🛒</button>` : ''}
                <button type="button" class="btn btn-sm ${usedToday ? 'btn-mint active-state' : 'btn-primary'}" data-ss-use-today="${escapeHtml(item.id)}">${usedToday ? '✓ تم اليوم' : 'تم الاستخدام ✓ (-1)'}</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  };

  const renderSpecialistStock = () => {
    const roots = $$('[data-specialist-stock-root]');
    const stock = ensureSpecialistStock();
    $$('[data-specialist-count-badge]').forEach((b) => {
      b.textContent = `${stock.length} منتجات`;
    });

    if (roots.length) {
      const todayJs = new Date().getDay();
      const todayKey = (SS_WEEK_DAYS.find((d) => d.jsDay === todayJs) || SS_WEEK_DAYS[0]).key;
      const html = `
        <div class="specialist-stock-grid specialist-stock-compact">
          ${stock
            .map((item) => {
              const st = item.status || 'available';
              const cnt = Math.max(0, Number(item.count) || 0);
              const unit = item.unit || 'مغلف';
              const isLow = cnt <= 5;
              const days = Array.isArray(item.days) ? item.days : [];
              const usedToday = item.lastUsedDate === todayISO();
              return `
              <div class="specialist-item-card compact status-${escapeHtml(st)}">
                <div class="flex-between" style="align-items:flex-start; gap:6px;">
                  <div>
                    <strong style="font-size:0.93rem;">🌿 ${escapeHtml(item.name)}</strong>
                    <div class="text-muted" style="font-size:0.75rem; margin-top:1px;">⏰ ${escapeHtml(item.timing || 'حسب الخطة')}</div>
                  </div>
                  <div class="flex-gap" style="gap:4px;">
                    <select class="specialist-status-select" data-ss-status="${item.id}" aria-label="حالة المنتج">
                      <option value="abundant" ${st === 'abundant' ? 'selected' : ''}>🟢 متوفر بكثرة</option>
                      <option value="available" ${st === 'available' ? 'selected' : ''}>🟢 متوفر</option>
                      <option value="half" ${st === 'half' ? 'selected' : ''}>🟡 نصف الكمية</option>
                      <option value="low" ${st === 'low' ? 'selected' : ''}>🟡 قارب على النفاد</option>
                      <option value="out" ${st === 'out' ? 'selected' : ''}>🔴 نفد</option>
                    </select>
                    <button type="button" class="btn btn-sm" data-ss-del="${item.id}" title="حذف المنتج">✕</button>
                  </div>
                </div>

                <!-- Numeric Counter + Preserved Quantity Note -->
                <div class="ss-counter-note-row">
                  <div class="ss-num-counter" title="العدّاد الرقمي للكمية المتبقية (يُخصم تلقائياً -1 عند الاستخدام)">
                    <button type="button" class="btn btn-sm ss-cnt-btn" data-ss-count-delta="${item.id}|-1">−</button>
                    <input type="number" class="ss-cnt-input" data-ss-count-input="${item.id}" min="0" value="${cnt}" aria-label="العدد المتبقي" />
                    <span class="ss-cnt-unit">${escapeHtml(unit)}</span>
                    <button type="button" class="btn btn-sm ss-cnt-btn" data-ss-count-delta="${item.id}|1">+</button>
                  </div>
                  <input type="text" class="specialist-qty-input" data-ss-qty="${item.id}" value="${escapeHtml(item.qty || '')}" placeholder="ملاحظة الكمية..." style="flex:1 1 135px;" />
                </div>

                ${isLow ? `<div class="ss-low-alert-line">⚠️ المتبقي ${cnt} ${escapeHtml(unit)} فقط (قارب على النفاذ) — <button type="button" class="ss-inline-shop-btn" data-ss-grocery="${item.id}">+ أضيفيه للمقاضي 🛒</button></div>` : ''}

                <!-- 7 Weekly Day Pills (Post-Weigh-In Plan) -->
                <div class="ss-days-row" role="group" aria-label="أيام الاستخدام الأسبوعية">
                  ${SS_WEEK_DAYS.map((d) => {
                    const active = days.includes(d.key);
                    return `<button type="button" class="ss-day-pill ${active ? 'active' : ''} ${d.key === todayKey ? 'is-today' : ''}" data-ss-day="${item.id}|${d.key}" aria-pressed="${active ? 'true' : 'false'}">${d.label}</button>`;
                  }).join('')}
                </div>

                <div class="flex-between" style="gap:6px; margin-top:auto; flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm ${usedToday ? 'btn-mint active-state' : 'btn-primary'}" data-ss-use-today="${item.id}">${usedToday ? '✓ استُخدم اليوم' : 'تم الاستخدام ✓ (-1)'}</button>
                  <div class="flex-gap" style="gap:4px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-sm btn-gold" data-ss-grocery="${item.id}" title="إضافة لقائمة المقاضي">🛒 مقاضي</button>
                    <button type="button" class="btn btn-sm btn-sky" data-ss-routine="${item.id}" title="إدراج أو استبدال في الروتين">🔄 للروتين</button>
                  </div>
                </div>
              </div>`;
            })
            .join('')}
        </div>
        <div class="glass-card-inner mt-10">
          <div class="mb-8"><strong>➕ إضافة منتج جديد لمستودع الرشاقة السعيدة</strong></div>
          <div class="form-row">
            <input type="text" data-ss-new-name placeholder="اسم المنتج (مثلاً: ألياف، شاي أخضر...)" style="flex:1.1 1 150px;" />
            <input type="number" data-ss-new-count placeholder="العدد" value="14" min="0" style="flex:0.35 1 75px;" />
            <input type="text" data-ss-new-qty placeholder="ملاحظة الكمية (مثلاً: كرتون - 14 مغلف)" style="flex:1 1 150px;" />
            <input type="text" data-ss-new-timing placeholder="التوقيت (مثلاً: قبل العشاء)" style="flex:0.9 1 135px;" />
            <select data-ss-new-status style="flex:0.65 1 120px;">
              <option value="abundant">🟢 متوفر بكثرة</option>
              <option value="available" selected>🟢 متوفر</option>
              <option value="half">🟡 نصف الكمية</option>
              <option value="low">🟡 قارب على النفاد</option>
              <option value="out">🔴 نفد</option>
            </select>
            <button type="button" class="btn btn-sm btn-mint" data-ss-add-btn style="flex:0 0 auto;">+ إضافة للمستودع</button>
          </div>
        </div>`;

      roots.forEach((root) => {
        root.innerHTML = html;
      });
    }

    renderDailySpecialistTodayStrip();
  };

  let activeReplaceProdId = null;
  let lastVisitSummaryText = '';

  const populateRoutineReplaceTargets = (phaseId) => {
    const sel = $('#routineReplaceTargetSelect');
    if (!sel) return;
    const dr = App.state.dailyRoutine || { phases: [] };
    const ph = (dr.phases || []).find((p) => p.id === phaseId) || (dr.phases || [])[0];
    const tasks = (ph && ph.tasks) || [];
    sel.innerHTML =
      '<option value="__add__">➕ إضافة كمهمة جديدة في هذه المرحلة</option>' +
      tasks.map((t) => `<option value="${escapeHtml(t.id)}">🔄 استبدال مكان: ${escapeHtml(t.text)}</option>`).join('');
  };

  const openRoutineReplaceModal = (prodId) => {
    const stock = ensureSpecialistStock();
    const prod = stock.find((x) => String(x.id) === String(prodId));
    if (!prod) return;
    activeReplaceProdId = prod.id;
    if ($('#routineReplaceProdLabel')) {
      $('#routineReplaceProdLabel').textContent = `المنتج: ${prod.name} (${prod.timing || 'حسب الخطة'})`;
    }
    const phaseSel = $('#routineReplacePhaseSelect');
    const defaultPhase = prod.routinePhase || 'morning';
    if (phaseSel) phaseSel.value = defaultPhase;
    if ($('#routineReplaceTimeInput')) $('#routineReplaceTimeInput').value = '';
    populateRoutineReplaceTargets(defaultPhase);
    openModal('routineReplaceModal');
  };

  const buildFullVisitSummary = () => {
    const stock = ensureSpecialistStock();
    const abundant = stock.filter((x) => x.status === 'abundant' || x.status === 'available');
    const needsAttention = stock.filter((x) => x.status === 'low' || x.status === 'out' || x.status === 'half');

    const inbodyList = ((App.state.fitness && App.state.fitness.inbody) || [])
      .slice()
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const latestIb = inbodyList[inbodyList.length - 1];
    const waterMl = (App.state.kitchen && App.state.kitchen.waterMl) || 0;
    const waterGoal = (App.state.kitchen && App.state.kitchen.waterGoalMl) || 2500;
    const waterPct = Math.min(100, Math.round((waterMl / Math.max(200, waterGoal)) * 100));
    const workouts = (App.state.fitness && App.state.fitness.workouts) || [];
    const wDone = workouts.filter((w) => w.done).length;
    const todaySteps = (App.state.fitness && App.state.fitness.dailySteps) || 0;
    const todaySleep = (App.state.fitness && App.state.fitness.sleepHours) || 0;
    const targetW = (App.state.profile && App.state.profile.targetWeight) || 55.4;

    // Calculate Supabase 7-day average steps & sleep from healthHistory
    const history = Array.isArray(App.state.fitness && App.state.fitness.healthHistory)
      ? App.state.fitness.healthHistory
      : [];
    const validSteps = history.map((r) => Number(r.steps) || 0).filter((v) => v > 0);
    const validSleep = history.map((r) => Number(r.sleep_hours) || 0).filter((v) => v > 0);
    const avgSteps = validSteps.length
      ? Math.round(validSteps.reduce((a, b) => a + b, 0) / validSteps.length)
      : todaySteps;
    const avgSleep = validSleep.length
      ? Number((validSleep.reduce((a, b) => a + b, 0) / validSleep.length).toFixed(1))
      : todaySleep;
    const historyDaysCount = history.length;

    const text =
      `🩺 ملخص زيارة الأخصائية (${todayISO()}):\n\n` +
      (latestIb
        ? `⚖️ آخر قياس InBody (${latestIb.date}):\n` +
          `• الوزن: ${latestIb.weight} كجم (الهدف: ${targetW} كجم)\n` +
          `• الكتلة العضلية (SMM): ${latestIb.smm ?? '—'} كجم | الدهون: ${latestIb.fatMass ?? '—'} كجم (${latestIb.pbf ?? '—'}%)\n` +
          `• BMI: ${latestIb.bmi ?? '—'} | الدهون الحشوية (VFL): ${latestIb.vfl ?? '—'} | الخصر: ${latestIb.waistCm ?? '—'} سم\n` +
          (latestIb.specialistNote ? `• ملاحظة الأخصائية: ${latestIb.specialistNote}\n` : '') +
          '\n'
        : '⚖️ InBody: لم يُسجّل قياس بعد\n\n') +
      `📊 متوسط النشاط والنوم${historyDaysCount ? ` (آخر ${historyDaysCount} أيام من Supabase)` : ' (اليوم)'}:\n` +
      `• متوسط الخطوات: ${avgSteps.toLocaleString('en-US')} خطوة/يوم${todaySteps ? ` (اليوم: ${todaySteps.toLocaleString('en-US')})` : ''}\n` +
      `• متوسط النوم: ${avgSleep} ساعة/يوم${todaySleep ? ` (اليوم: ${todaySleep} س)` : ''}\n` +
      `• التزام الماء اليوم: ${waterMl} / ${waterGoal} مل (${waterPct}%)\n` +
      `• التمارين المنجزة اليوم: ${wDone} / ${workouts.length}\n\n` +
      `🌿 حالة منتجات الرشاقة السعيدة (${stock.length} منتجات):\n` +
      `🟢 المتوفر:\n` +
      (abundant.map((i) => `- ${i.name}: ${i.qty}`).join('\n') || '- لا يوجد') +
      `\n🟡🔴 قارب على النفاد / نصف الكمية:\n` +
      (needsAttention.map((i) => `- ${i.name}: ${i.qty}`).join('\n') || '- كل المنتجات متوفرة');

    return {
      stock,
      abundant,
      needsAttention,
      latestIb,
      waterMl,
      waterGoal,
      waterPct,
      workouts,
      wDone,
      todaySteps,
      todaySleep,
      avgSteps,
      avgSleep,
      historyDaysCount,
      targetW,
      text
    };
  };

  const openVisitSummaryModal = (mode = 'stock') => {
    const stock = ensureSpecialistStock();
    const abundant = stock.filter((x) => x.status === 'abundant' || x.status === 'available');
    const needsAttention = stock.filter((x) => x.status === 'low' || x.status === 'out' || x.status === 'half');

    const titleEl = $('#visitSummaryModalTitle');
    const subEl = $('#visitSummaryModalSub');
    const bodyEl = $('#visitSummaryModalBody');
    if (!bodyEl) return;

    if (mode === 'stock') {
      if (titleEl) titleEl.textContent = '📋 ملخص المخزون لزيارة الأخصائية';
      if (subEl) subEl.textContent = 'المتوفر بكثرة مقابل المنتجات التي قاربت على النفاد لتنسيق خطتكِ بذكاء';
      bodyEl.innerHTML = `
        <div class="visit-summary-grid">
          <div class="visit-summary-box">
            <h4>🟢 المتوفر والمتوفر بكثرة (${abundant.length})</h4>
            <ul class="prep-guide-list">
              ${
                abundant.length
                  ? abundant.map((i) => `<li><strong>${escapeHtml(i.name)}</strong>: ${escapeHtml(i.qty)} (${escapeHtml(i.timing)})</li>`).join('')
                  : '<li>لا يوجد منتجات متوفرة حالياً</li>'
              }
            </ul>
          </div>
          <div class="visit-summary-box">
            <h4>🟡🔴 الناقص / نصف الكمية / قارب على النفاد (${needsAttention.length})</h4>
            <ul class="prep-guide-list">
              ${
                needsAttention.length
                  ? needsAttention
                      .map((i) => {
                        const m = SPECIALIST_STATUS_META[i.status] || SPECIALIST_STATUS_META.low;
                        return `<li><strong>${escapeHtml(i.name)}</strong> [${m.label}]: ${escapeHtml(i.qty)}</li>`;
                      })
                      .join('')
                  : '<li>✨ كل المنتجات متوفرة بشكل ممتاز!</li>'
              }
            </ul>
          </div>
        </div>`;

      lastVisitSummaryText =
        `📋 ملخص مستودع الرشاقة السعيدة لزيارة الأخصائية (${todayISO()}):\n\n` +
        `🟢 المتوفر:\n` +
        (abundant.map((i) => `- ${i.name}: ${i.qty} (${i.timing})`).join('\n') || '- لا يوجد') +
        `\n\n🟡🔴 الناقص / قارب على النفاد:\n` +
        (needsAttention.map((i) => `- ${i.name}: ${i.qty}`).join('\n') || '- لا يوجد');
    } else {
      if (titleEl) titleEl.textContent = '🩺 وضع ملخص الزيارة الشامل للأخصائية';
      if (subEl) subEl.textContent = 'يجمع آخر قياس InBody + متوسط الخطوات والنوم من Supabase + التزام الماء + مخزون منتجات الرشاقة السعيدة';

      const s = buildFullVisitSummary();
      const { latestIb, targetW, waterMl, waterGoal, waterPct, wDone, workouts, avgSteps, avgSleep, todaySteps, todaySleep, historyDaysCount } = s;

      bodyEl.innerHTML = `
        <div class="visit-summary-grid">
          <div class="visit-summary-box">
            <h4>⚖️ آخر قياس InBody (${latestIb ? escapeHtml(latestIb.date) : 'غير مسجل'})</h4>
            ${
              latestIb
                ? `<ul class="prep-guide-list">
                    <li>الوزن: <strong>${latestIb.weight} كجم</strong> (الهدف: ${targetW} كجم)</li>
                    <li>الكتلة العضلية (SMM): <strong>${latestIb.smm ?? '—'} كجم</strong></li>
                    <li>كتلة الدهون: <strong>${latestIb.fatMass ?? '—'} كجم</strong> (${latestIb.pbf ?? '—'}%)</li>
                    <li>BMI: <strong>${latestIb.bmi ?? '—'}</strong> • الدهون الحشوية VFL: <strong>${latestIb.vfl ?? '—'}</strong></li>
                    <li>محيط الخصر: <strong>${latestIb.waistCm ?? '—'} سم</strong> • النتيجة: <strong>${latestIb.totalScore ?? '—'}</strong></li>
                    ${latestIb.specialistNote ? `<li>🩺 تعليق الأخصائية: <em>${escapeHtml(latestIb.specialistNote)}</em></li>` : ''}
                  </ul>`
                : '<p class="text-muted">لا يوجد قياس مسجل بعد</p>'
            }
          </div>
          <div class="visit-summary-box">
            <h4>💧 الالتزام بالماء والنشاط والنوم</h4>
            <ul class="prep-guide-list">
              <li>الماء اليوم: <strong>${waterMl} / ${waterGoal} مل (${waterPct}%)</strong></li>
              <li>تمارين اليوم المنجزة: <strong>${wDone} / ${workouts.length}</strong></li>
              <li>متوسط الخطوات${historyDaysCount ? ` (${historyDaysCount} أيام)` : ''}: <strong>${avgSteps.toLocaleString('ar-SA')} خطوة/يوم</strong>${todaySteps ? ` (اليوم: ${todaySteps.toLocaleString('ar-SA')})` : ''}</li>
              <li>متوسط النوم${historyDaysCount ? ` (${historyDaysCount} أيام)` : ''}: <strong>${avgSleep} ساعة/يوم</strong>${todaySleep ? ` (اليوم: ${todaySleep} س)` : ''}</li>
            </ul>
          </div>
          <div class="visit-summary-box">
            <h4>🟢 المتوفر من المنتجات (${abundant.length})</h4>
            <ul class="prep-guide-list">
              ${abundant.map((i) => `<li><strong>${escapeHtml(i.name)}</strong>: ${escapeHtml(i.qty)}</li>`).join('') || '<li>لا يوجد</li>'}
            </ul>
          </div>
          <div class="visit-summary-box">
            <h4>🟡🔴 قارب على النفاد / نصف الكمية (${needsAttention.length})</h4>
            <ul class="prep-guide-list">
              ${needsAttention.map((i) => `<li><strong>${escapeHtml(i.name)}</strong>: ${escapeHtml(i.qty)}</li>`).join('') || '<li>كل المنتجات متوفرة</li>'}
            </ul>
          </div>
        </div>`;

      lastVisitSummaryText = s.text;
    }

    openModal('visitSummaryModal');
  };

  let cycleViewYear = new Date().getFullYear();
  let cycleViewMonth = new Date().getMonth();

  const renderHealth = () => {
    const h = App.state.health;
    const box = ensureBabyFoundBoxState();
    const cycleMode = h.cycleMode || 'cycle';
    renderSpecialistStock();
    $('#lastPeriodDate').value = h.lastPeriodDate || '';
    $('#cycleLengthInput').value = h.cycleLength || 28;

    // Sync Cycle / Planning / Pregnant Mode Switcher
    if ($('#cycleModeSwitcher')) {
      $$('#cycleModeSwitcher [data-cycle-mode]').forEach((btn) => {
        btn.classList.toggle('active-state', btn.dataset.cycleMode === cycleMode);
      });
    }

    // Optional Pre-Open Baby Box Footer Row (hidden/calm note when pregnant)
    const preOpenRow = $('#babyBoxPreOpenRow');
    if (preOpenRow) {
      if (cycleMode === 'pregnant') {
        preOpenRow.innerHTML =
          '<span class="text-muted" style="font-size:0.78rem;">🤰 وضع الحمل مفعّل — بطاقة صندوق البيبي وحصالته ظاهرين تلقائياً 🤍</span>';
      } else {
        preOpenRow.innerHTML = `<button type="button" class="btn btn-sm baby-box-preopen-btn" id="toggleBabyBoxPreOpenBtn">${
          box.forceShowBox ? '🔒 إخفاء صندوق التهيئة المسبق' : '🍼 فتح صندوق التهيئة المسبق (اختياري)'
        }</button>`;
      }
    }

    const hasPeriod = Boolean(h.lastPeriodDate);
    const start = hasPeriod ? new Date(h.lastPeriodDate + 'T00:00:00') : null;
    const ovulDayOffset = Math.max(10, (h.cycleLength || 28) - 14);
    const fmtDate = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

    if (cycleMode === 'pregnant') {
      $('#fertilitySummaryBox').innerHTML = `
        <span>🤰 وضع الحمل مفعّل — حفظكِ الله وأتمّ عليكِ بالخير والعافية 🤍</span>
        ${hasPeriod ? `<span class="text-muted">آخر دورة مسجّلة: <strong>${escapeHtml(h.lastPeriodDate)}</strong></span>` : ''}
      `;
    } else if (hasPeriod && start && !isNaN(start.getTime())) {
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

    // Cycle calendar for selected month
    const year = cycleViewYear;
    const month = cycleViewMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    if ($('#cycleMonthLabel')) {
      try {
        $('#cycleMonthLabel').textContent = new Intl.DateTimeFormat('ar-SA', { month: 'long', year: 'numeric' }).format(
          new Date(year, month, 1)
        );
      } catch {
        $('#cycleMonthLabel').textContent = `${year}-${String(month + 1).padStart(2, '0')}`;
      }
    }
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
        <div class="flex-gap" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-gold" data-supp-grocery="${s.id}" title="إضافة لقائمة المقاضي">🛒 أضف للمقاضي</button>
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
    renderDiyBeautyLab();
    renderPregnancyPrep();
    renderBabyFoundBox();
    if (App.renderShopping) App.renderShopping();
  };

  // =========================================================================
  // v57: Baby Found Box & Newborn Prep (`state.health.babyFoundBox`)
  // =========================================================================
  const BABY_STAGE_META = {
    neutral_box: { label: '🧸 الصندوق المحايد', badgeClass: 'badge-peach' },
    baby_essentials: { label: '🍼 أساسيات المولود', badgeClass: 'badge-sky' },
    hospital_bag: { label: '🏥 شنطة المستشفى والاستقبال', badgeClass: 'badge-plum' }
  };

  let babyBoxActiveTab = 'items';
  let babyBoxStageFilter = 'all';

  const ensureBabyFoundBoxState = () => {
    if (!App.state.health || typeof App.state.health !== 'object') {
      App.state.health = defaultState().health;
    }
    const h = App.state.health;
    if (!['cycle', 'planning', 'pregnant'].includes(h.cycleMode)) {
      h.cycleMode = 'cycle';
    }
    const defBox = defaultState().health.babyFoundBox;
    if (!h.babyFoundBox || typeof h.babyFoundBox !== 'object') {
      h.babyFoundBox = JSON.parse(JSON.stringify(defBox));
    }
    const box = h.babyFoundBox;
    if (typeof box.forceShowBox !== 'boolean') box.forceShowBox = false;
    if (typeof box.savingsGoal !== 'number' || Number.isNaN(box.savingsGoal) || box.savingsGoal < 0) {
      box.savingsGoal = defBox.savingsGoal;
    }
    if (typeof box.savedAmount !== 'number' || Number.isNaN(box.savedAmount) || box.savedAmount < 0) {
      box.savedAmount = 0;
    }
    if (!box.suggestedNames || typeof box.suggestedNames !== 'object') {
      box.suggestedNames = { boys: [], girls: [], notes: '' };
    }
    if (!Array.isArray(box.suggestedNames.boys)) box.suggestedNames.boys = [];
    if (!Array.isArray(box.suggestedNames.girls)) box.suggestedNames.girls = [];
    if (typeof box.suggestedNames.notes !== 'string') box.suggestedNames.notes = '';
    if (!Array.isArray(box.keepsakeNotes)) box.keepsakeNotes = [];
    if (!Array.isArray(box.items)) box.items = defBox.items.map((it) => ({ ...it }));
    return box;
  };

  const isBabyFoundBoxVisible = () => {
    const box = ensureBabyFoundBoxState();
    return App.state.health.cycleMode === 'pregnant' || Boolean(box.forceShowBox);
  };

  const renderBabyFoundBox = () => {
    const card = $('#babyFoundBoxCard');
    if (!card) return;
    const box = ensureBabyFoundBoxState();
    const visible = isBabyFoundBoxVisible();
    card.style.display = visible ? '' : 'none';
    if (!visible) return;

    const items = box.items || [];
    const packedCount = items.filter((it) => it && it.purchased).length;
    const totalCount = items.length;
    const readyPct = totalCount ? Math.round((packedCount / totalCount) * 100) : 0;

    if ($('#babyBoxReadinessBadge')) {
      $('#babyBoxReadinessBadge').textContent = `${packedCount} / ${totalCount} قطع جاهزة`;
    }
    if ($('#babyBoxModePill')) {
      const isPreg = App.state.health.cycleMode === 'pregnant';
      $('#babyBoxModePill').textContent = isPreg ? '🤰 وضع الحمل' : '🍼 تهيئة مسبقة';
      $('#babyBoxModePill').className = `badge ${isPreg ? 'badge-mint' : 'badge-sky'}`;
    }
    if ($('#babyBoxProgressText')) {
      $('#babyBoxProgressText').textContent = `${readyPct}% — ${packedCount} من ${totalCount} قطع في الصندوق`;
    }
    if ($('#babyBoxProgressBar')) {
      $('#babyBoxProgressBar').style.width = `${readyPct}%`;
    }

    // Active subtab buttons & panels
    $$('#babyBoxSubtabs [data-baby-tab]').forEach((btn) => {
      btn.classList.toggle('active-state', btn.dataset.babyTab === babyBoxActiveTab);
    });
    ['items', 'memories', 'savings'].forEach((tabKey) => {
      const panel = $(`#babyBoxPanel-${tabKey}`);
      if (panel) panel.classList.toggle('hidden', tabKey !== babyBoxActiveTab);
    });

    // Subtab 1: Items & Stage Filter
    $$('#babyBoxStageFilter [data-baby-stage]').forEach((btn) => {
      btn.classList.toggle('active-state', btn.dataset.babyStage === babyBoxStageFilter);
    });
    const totalEstCost = items.reduce((s, it) => s + Math.max(0, Number(it && it.cost) || 0), 0);
    if ($('#babyBoxCostBadge')) {
      $('#babyBoxCostBadge').textContent = `التكلفة التقديرية: ${totalEstCost.toLocaleString('ar-SA')} ر.س`;
    }

    const filteredItems = babyBoxStageFilter === 'all'
      ? items
      : items.filter((it) => it && it.stage === babyBoxStageFilter);

    const listEl = $('#babyBoxItemsList');
    if (listEl) {
      if (!filteredItems.length) {
        listEl.innerHTML = '<div class="glass-card-inner text-muted" style="text-align:center;">لا توجد أغراض في هذه المرحلة بعد — أضيفي أول قطعة لصندوق البيبي 🍼🤍</div>';
      } else {
        listEl.innerHTML = filteredItems
          .map((it) => {
            const meta = BABY_STAGE_META[it.stage] || BABY_STAGE_META.neutral_box;
            const costNum = Math.max(0, Number(it.cost) || 0);
            return `
          <div class="baby-item-row ${it.purchased ? 'is-purchased' : ''}">
            <div class="baby-item-main">
              <button type="button" class="baby-item-check" data-baby-item-toggle="${escapeHtml(String(it.id))}" aria-label="تبديل حالة الشراء">
                ${it.purchased ? '✓' : ''}
              </button>
              <div style="min-width:0; flex:1;">
                <div class="baby-item-title">${escapeHtml(it.title)}</div>
                <div class="baby-item-meta">
                  <span class="badge ${meta.badgeClass}">${meta.label}</span>
                  ${costNum > 0 ? `<span class="badge badge-gold">${costNum.toLocaleString('ar-SA')} ر.س</span>` : ''}
                  ${it.note ? `<span class="text-muted">📝 ${escapeHtml(it.note)}</span>` : ''}
                </div>
              </div>
            </div>
            <div class="baby-item-actions">
              <button type="button" class="btn btn-sm btn-gold" data-baby-item-grocery="${escapeHtml(String(it.id))}" title="نقل لقائمة المقاضي الذكية">🛒 أضف لقائمة المشتريات</button>
              <button type="button" class="btn btn-sm" data-baby-item-del="${escapeHtml(String(it.id))}" title="حذف الغرض">✕</button>
            </div>
          </div>`;
          })
          .join('');
      }
    }

    // Subtab 2: Suggested Names & Keepsake Capsule
    const boys = box.suggestedNames.boys || [];
    const girls = box.suggestedNames.girls || [];
    if ($('#babyBoysCountBadge')) $('#babyBoysCountBadge').textContent = String(boys.length);
    if ($('#babyGirlsCountBadge')) $('#babyGirlsCountBadge').textContent = String(girls.length);

    if ($('#babyBoyNamesList')) {
      $('#babyBoyNamesList').innerHTML = boys.length
        ? boys
            .map(
              (name, idx) =>
                `<span class="baby-name-chip">👦 ${escapeHtml(name)}<button type="button" data-baby-del-name="boys:${idx}" title="حذف">✕</button></span>`
            )
            .join('')
        : '<span class="text-muted" style="font-size:0.78rem;">لا توجد أسماء مقترحة بعد</span>';
    }
    if ($('#babyGirlNamesList')) {
      $('#babyGirlNamesList').innerHTML = girls.length
        ? girls
            .map(
              (name, idx) =>
                `<span class="baby-name-chip">👧 ${escapeHtml(name)}<button type="button" data-baby-del-name="girls:${idx}" title="حذف">✕</button></span>`
            )
            .join('')
        : '<span class="text-muted" style="font-size:0.78rem;">لا توجد أسماء مقترحة بعد</span>';
    }
    const notesEl = $('#babyNamesNotesInput');
    if (notesEl && document.activeElement !== notesEl) {
      notesEl.value = box.suggestedNames.notes || '';
    }

    const keepsakes = box.keepsakeNotes || [];
    if ($('#babyKeepsakeCountBadge')) $('#babyKeepsakeCountBadge').textContent = `${keepsakes.length} خاطرة`;
    if ($('#babyKeepsakeList')) {
      $('#babyKeepsakeList').innerHTML = keepsakes.length
        ? keepsakes
            .map(
              (k) => `
          <div class="baby-keepsake-card">
            <div class="flex-between" style="gap:8px;">
              <span class="badge badge-peach">📅 ${escapeHtml(k.date || todayISO())}</span>
              <button type="button" class="btn btn-sm" data-baby-del-keepsake="${escapeHtml(String(k.id))}" title="حذف">✕</button>
            </div>
            <div class="baby-keepsake-text">${escapeHtml(k.text)}</div>
          </div>`
            )
            .join('')
        : '<p class="text-muted" style="font-size:0.8rem;">اكتبي أول دعوة أو خاطرة دافئة لطفلكِ القادم بإذن الله 💌</p>';
    }

    // Subtab 3: Baby Sinking Fund
    const saved = Math.max(0, Number(box.savedAmount) || 0);
    const goal = Math.max(0, Number(box.savingsGoal) || 0);
    const savePct = goal > 0 ? Math.min(100, Math.round((saved / goal) * 100)) : (saved > 0 ? 100 : 0);
    const rem = Math.max(0, goal - saved);

    if ($('#babySavingsSavedVal')) {
      $('#babySavingsSavedVal').textContent = `${saved.toLocaleString('ar-SA')} ر.س`;
    }
    const goalInput = $('#babySavingsGoalInput');
    if (goalInput && document.activeElement !== goalInput) {
      goalInput.value = goal;
    }
    if ($('#babySavingsPctBadge')) {
      $('#babySavingsPctBadge').textContent = saved >= goal && goal > 0 ? '🎉 100% اكتمل الهدف!' : `${savePct}%`;
      $('#babySavingsPctBadge').className = `badge ${saved >= goal && goal > 0 ? 'badge-mint' : 'badge-gold'}`;
    }
    if ($('#babySavingsProgressBar')) {
      $('#babySavingsProgressBar').style.width = `${savePct}%`;
    }
    if ($('#babySavingsRemainingText')) {
      $('#babySavingsRemainingText').textContent =
        rem === 0 && goal > 0
          ? '🎉 ما شاء الله! اكتمل هدف حصالة صندوق البيبي بالكامل 🤍'
          : `المتبقي للهدف: ${rem.toLocaleString('ar-SA')} ر.س — مرتبطة ومُزامنة تلقائياً مع تبويب «💰 ماليتي» ✨`;
    }
  };

  // =========================================================================
  // Pregnancy Preparation & Medical Follow-up Plan
  // =========================================================================
  const ensurePregnancyPrepState = () => {
    const def = defaultState().pregnancyPrep;
    if (!App.state.pregnancyPrep || typeof App.state.pregnancyPrep !== 'object') {
      App.state.pregnancyPrep = def;
    }
    const pp = App.state.pregnancyPrep;
    if (!Array.isArray(pp.checklist)) pp.checklist = def.checklist;
    if (typeof pp.medicalNotes !== 'string') pp.medicalNotes = '';
    if (typeof pp.notesUpdatedAt !== 'string') pp.notesUpdatedAt = '';
    return pp;
  };

  const renderPregnancyPrep = () => {
    if (!$('#pregnancyPrepCard')) return;
    const pp = ensurePregnancyPrepState();
    const done = pp.checklist.filter((x) => x.done).length;
    if ($('#pregnancyPrepBadge')) {
      $('#pregnancyPrepBadge').textContent = `${done} / ${pp.checklist.length} خطوات`;
    }
    if ($('#pregPrepChecklist')) {
      $('#pregPrepChecklist').innerHTML = pp.checklist.length
        ? pp.checklist
            .map(
              (item) => `
          <div class="check-item ${item.done ? 'checked' : ''}">
            <div class="check-left" data-toggle-preg-item="${item.id}" style="align-items:flex-start;">
              <span class="custom-check" style="margin-top:2px;">${item.done ? '✓' : ''}</span>
              <span style="line-height:1.45;">${escapeHtml(item.text)}</span>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm" data-edit-preg-item="${item.id}" title="تعديل">✏️</button>
              <button type="button" class="btn btn-sm" data-del-preg-item="${item.id}" title="حذف">✕</button>
            </div>
          </div>`
            )
            .join('')
        : '<p class="text-muted">أضيفي خطوات الاستعداد والفحوصات الطبية لمتابعتها بوضوح 🌸</p>';
    }
    const notesEl = $('#pregPrepNotesInput');
    if (notesEl && document.activeElement !== notesEl) {
      notesEl.value = pp.medicalNotes || '';
    }
    if ($('#pregPrepNotesSavedAt')) {
      $('#pregPrepNotesSavedAt').textContent = pp.notesUpdatedAt
        ? `آخر حفظ: ${pp.notesUpdatedAt} 🔒`
        : 'تُحفظ تلقائياً مع بياناتكِ بأمان 🔒';
    }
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

  const URTICARIA_SAFETY_META = {
    safe_both: { label: '🟢 آمن للأرتيكاريا والإكزيما', badgeClass: 'badge-urticaria-safe', next: 'safe_urticaria' },
    safe_urticaria: { label: '🟡 آمن للأرتيكاريا فقط', badgeClass: 'badge-urticaria-caution', next: 'safe_eczema' },
    safe_eczema: { label: '🟠 آمن للإكزيما فقط', badgeClass: 'badge-eczema-only', next: 'avoid' },
    avoid: { label: '🔴 غير مناسب للاثنين (تجنّب)', badgeClass: 'badge-urticaria-irritant', next: 'safe_both' }
  };

  const normalizeSkinSafetyKey = (val) => {
    const k = String(val || '').trim().toLowerCase();
    if (k === 'safe_both' || k === 'safe') return 'safe_both';
    if (k === 'safe_urticaria' || k === 'caution') return 'safe_urticaria';
    if (k === 'safe_eczema') return 'safe_eczema';
    if (k === 'avoid' || k === 'irritant') return 'avoid';
    return '';
  };

  const getUrticariaSafetyKey = (val, fallbackIng) => {
    const norm = normalizeSkinSafetyKey(val);
    if (norm && URTICARIA_SAFETY_META[norm]) return norm;
    if (fallbackIng === 'acids' || fallbackIng === 'retinol' || fallbackIng === 'exfoliant' || fallbackIng === 'benzoyl') {
      return 'safe_urticaria';
    }
    return 'safe_both';
  };

  const DEFAULT_URTICARIA_TRIGGERS = [
    'العطور القوية (Fragrance/Parfum)',
    'الكحول المجفف',
    'المقشرات القاسية'
  ];

  const DEFAULT_ECZEMA_TRIGGERS = [
    'العطور الصناعية',
    'الصابون القلوي / السلفات (SLS)',
    'الكحول المجفف',
    'الجفاف الشديد',
    'الأحماض القوية'
  ];

  // v59: Skincare Ownership Status (`owned` | `wishlist` | `recommended`)
  const SKINCARE_STATUS_META = {
    owned: { label: '✅ متوفر عندي', badgeClass: 'badge-mint', next: 'wishlist' },
    wishlist: { label: '🛍️ أخطط للشراء', badgeClass: 'badge-sky', next: 'recommended' },
    recommended: { label: '💡 يُنصح به لـ...', badgeClass: 'badge-gold', next: 'owned' }
  };

  const normalizeProductStatus = (val) => {
    const s = String(val || '').trim().toLowerCase();
    if (s === 'wishlist' || s === 'recommended' || s === 'owned') return s;
    return 'owned';
  };

  // v59: Smart Auto-Detector for Product Treatment Category
  const TREATMENT_CATEGORY_META = {
    eczema_barrier: { label: '🩹 تهدئة الإكزيما وترميم الحاجز', badgeClass: 'badge-peach', next: 'urticaria_soothe' },
    urticaria_soothe: { label: '🌿 تهدئة الأرتيكاريا والبشرة الحساسة', badgeClass: 'badge-mint', next: 'brightening' },
    brightening: { label: '✨ تفتيح وتوحيد اللون وعلاج الآثار', badgeClass: 'badge-gold', next: 'hydration_spf' },
    hydration_spf: { label: '💧 ترطيب وحماية يومية', badgeClass: 'badge-sky', next: 'hair_nails' },
    hair_nails: { label: '💇‍♀️ عناية الشعر والأظافر', badgeClass: 'badge-plum', next: 'general' },
    general: { label: '🧴 عناية عامة', badgeClass: 'badge-sky', next: 'eczema_barrier' }
  };

  const detectProductTreatmentCategory = (productText) => {
    const t = String(productText || '').toLowerCase();
    if (!t.trim()) return 'general';
    if (/(ceramide|panthenol|cica|oat|shea|eczema|balm|repair|مرمم|إكزيما|اكزيما|سيراميد)/i.test(t)) {
      return 'eczema_barrier';
    }
    if (/(soothing|calming|sensitive|fragrance-free|urticaria|حساسية|تهدئة|أرتيكاريا|ارتيكاريا)/i.test(t)) {
      return 'urticaria_soothe';
    }
    if (/(vitamin\s*c|niacinamide|arbutin|azelaic|brightening|pigment|تفتيح|تصبغات|آثار|اثار)/i.test(t)) {
      return 'brightening';
    }
    if (/(hyaluronic|glycerin|sunscreen|spf|hydrating|ترطيب|واقي\s*شمس)/i.test(t)) {
      return 'hydration_spf';
    }
    if (/(shampoo|hair|scalp|nail|keratin|شعر|فروة|أظافر|اظافر)/i.test(t)) {
      return 'hair_nails';
    }
    return 'general';
  };
  App.detectProductTreatmentCategory = detectProductTreatmentCategory;

  const getProductTreatmentKey = (p) => {
    if (p && p.treatmentCategory && TREATMENT_CATEGORY_META[p.treatmentCategory]) {
      return p.treatmentCategory;
    }
    return detectProductTreatmentCategory(`${(p && p.name) || ''} ${(p && p.ingredients) || ''}`);
  };

  // v60: 13 Comprehensive Target Areas + Custom Free Area + Multi-Area Auto-Detector
  const TARGET_AREA_LIST = [
    { key: 'face', label: '🧖‍♀️ الوجه كامل', rx: /(face|facial|وجه|بشرة الوجه|غسول وجه|واقي شمس|سيروم للوجه)/i },
    { key: 'neck_chest', label: '🧣 الرقبة والصدر', rx: /(neck|chest|décollet|decollet|رقبة|صدر)/i },
    { key: 'eye', label: '👁️ محيط العين والهالات', rx: /(eye\s*cream|under\s*eye|dark\s*circle|محيط العين|تحت العين|هالات|عين)/i },
    { key: 'lashes_brows', label: '👁️‍🗨️ الرموش والحواجب', rx: /(lash|brow|eyelash|eyebrow|castor|رموش|حواجب|خروع)/i },
    { key: 'lips', label: '👄 الشفاه', rx: /(lip\b|lips|lip\s*balm|شفاه|شفايف)/i },
    { key: 'oral_teeth', label: '🦷 الأسنان والعناية بالفم', rx: /(tooth|teeth|toothpaste|mouth|oral|أسنان|اسنان|معجون|غسول فم|فم)/i },
    { key: 'hands_nails', label: '🖐️ اليدين والأظافر', rx: /(hand|hands|nail|nails|cuticle|يدين|اليد|أظافر|اظافر)/i },
    { key: 'feet_heels', label: '🦶 القدمين والكعبين', rx: /(foot|feet|heel|heels|pedicure|قدم|كعب|بديكير)/i },
    { key: 'body', label: '🧴 الجسم بالكامل', rx: /(body|stretch\s*mark|جسم|تمدد|لوشن جسم|زيت جسم|مقشر جسم|حروق|جروح)/i },
    { key: 'underarms', label: '🌿 الإبطين ومزيلات العرق', rx: /(deodorant|antiperspirant|underarm|armpit|مزيل عرق|ديودرنت|إبط|ابط)/i },
    { key: 'sensitive_zones', label: '🌸 المناطق الحساسة / الركب والأكواع', rx: /(intimate|bikini|knee|elbow|مناطق حساسة|مناطق داكنة|ركب|أكواع|اكواع|بكيني)/i },
    { key: 'hair_strands', label: '💇‍♀️ خصلات الشعر والأطراف', rx: /(hair|shampoo|conditioner|keratin|شعر|أطراف|اطراف|بلسم|شامبو)/i },
    { key: 'scalp', label: '🌱 فروة الرأس', rx: /(scalp|dandruff|rosemary|فروة|قشرة|إكليل الجبل)/i }
  ];

  const TARGET_AREA_MAP = Object.fromEntries(TARGET_AREA_LIST.map((a) => [a.key, a.label]));

  const getTargetAreaLabel = (key) => TARGET_AREA_MAP[key] || `🏷️ ${key}`;

  const detectProductTargetAreas = (productText) => {
    const t = String(productText || '').trim();
    if (!t) return ['face'];
    const hits = [];
    TARGET_AREA_LIST.forEach((area) => {
      if (area.rx.test(t)) hits.push(area.key);
    });
    return hits.length ? hits : ['face'];
  };
  App.detectProductTargetAreas = detectProductTargetAreas;

  const getProductTargetAreas = (p) => {
    if (!p) return ['face'];
    if (Array.isArray(p.targetAreas) && p.targetAreas.length) {
      return p.targetAreas.filter(Boolean);
    }
    if (typeof p.targetArea === 'string' && p.targetArea.trim()) {
      return [p.targetArea.trim()];
    }
    return detectProductTargetAreas(`${p.name || ''} ${p.ingredients || ''}`);
  };

  let editingSkinAreaProdId = null;

  const SKINCARE_GOAL_GUIDE = [
    // الوجه والعيون والشفاه (1–6)
    {
      id: 'goal-1',
      num: 1,
      cat: 'face',
      catLabel: 'الوجه والعيون والشفاه',
      title: '💧 الترطيب العميق وإصلاح الحاجز',
      actives: 'السيراميد (Ceramides)، البانثينول (Panthenol)، حمض الهيالورونيك، الجلسرين.',
      groceryItem: 'كريم بالسيراميد والبانثينول وحمض الهيالورونيك (خالٍ من العطور)',
      urticariaAlert: '🛡️ آمن جداً للأرتيكاريا — اختاري تركيبة Fragrance-Free خالية من الكحول المجفف، ويُفضّل تطبيقه على بشرة رطبة قليلاً لتقوية الحاجز.'
    },
    {
      id: 'goal-2',
      num: 2,
      cat: 'face',
      catLabel: 'الوجه والعيون والشفاه',
      title: '🫧 علاج البثور والحبوب',
      actives: 'حمض الساليسيليك (BHA)، النياسيناميد، حمض الأزيليك، لصقات الهيدروكولويد (مع تجنب الزيوت الثقيلة).',
      groceryItem: 'علاج حبوب (حمض أزيليك / نياسيناميد / لصقات هيدروكولويد)',
      urticariaAlert: '⚠️ للأرتيكاريا: ابدئي بحمض الأزيليك أو النياسيناميد ولصقات الهيدروكولويد لأنها ألطف، واستخدمي BHA موضعياً مرتين أسبوعياً فقط دون إفراط.'
    },
    {
      id: 'goal-3',
      num: 3,
      cat: 'face',
      catLabel: 'الوجه والعيون والشفاه',
      title: '✨ تفتيح البقع والتصبغات',
      actives: 'ألفا أربوتين، النياسيناميد، فيتامين C اللطيف، حمض الأزيليك + واقي شمس.',
      groceryItem: 'سيروم ألفا أربوتين / نياسيناميد لتفتيح البقع',
      urticariaAlert: '🛡️ للأرتيكاريا: ألفا أربوتين والنياسيناميد خياران لطيفان جداً؛ اختاري مشتقات فيتامين C اللطيفة (مثل SAP أو MAP) وتأكدي من خلو المنتج من العطور.'
    },
    {
      id: 'goal-4',
      num: 4,
      cat: 'face',
      catLabel: 'الوجه والعيون والشفاه',
      title: '👁️ الهالات وانتفاخ العين',
      actives: 'الكافيين، الببتيدات (Peptides)، فيتامين K (مع إبعاد الأحماض القوية عن العين).',
      groceryItem: 'كريم عين بالكافيين والببتيدات (خالٍ من العطور)',
      urticariaAlert: '🛡️ للأرتيكاريا: منطقة العين رقيقة جداً — تجنبي أي كريم عين يحتوي على عطور أو زيوت عطرية، وطبّقيه بالتربيت الخفيف فقط.'
    },
    {
      id: 'goal-5',
      num: 5,
      cat: 'face',
      catLabel: 'الوجه والعيون والشفاه',
      title: '👃 الرؤوس السوداء والمسام',
      actives: 'حمض الساليسيليك (BHA)، النياسيناميد، الطين الأبيض (Kaolin).',
      groceryItem: 'ماسك الطين الأبيض (Kaolin) + سيروم نياسيناميد للمسام',
      urticariaAlert: '⚠️ للأرتيكاريا: الطين الأبيض (Kaolin) ألطف من الطين الأخضر/البنتونيت؛ لا تتركيه يجف ويتشقق بالكامل على البشرة، ورطّبي فوراً بعده.'
    },
    {
      id: 'goal-6',
      num: 6,
      cat: 'face',
      catLabel: 'الوجه والعيون والشفاه',
      title: '💋 جفاف وتشقق الشفاه',
      actives: 'البانثينول، السيراميد، مرطب طبي خالٍ من العطور والنكهات.',
      groceryItem: 'مرطب شفاه طبي بالبانثينول والسيراميد (بدون عطور ونكهات)',
      urticariaAlert: '🛡️ للأرتيكاريا: تجنبي تماماً مرطبات الشفاه بالنعناع (Menthol) أو القرفة أو النكهات والعطور الصناعية لأنها من أشهر مهيّجات التحسس.'
    },
    // الجسم والأطراف (7–13)
    {
      id: 'goal-7',
      num: 7,
      cat: 'body',
      catLabel: 'الجسم والأطراف',
      title: '🧴 علامات التمدد وترطيب الجسم',
      actives: 'زبدة الشيا غير المعطرة، زيت اللوز الحلو/الجوجوبا، السنتيلا.',
      groceryItem: 'زبدة شيا خام غير معطرة + زيت جوجوبا / لوز حلو نقي',
      urticariaAlert: '🛡️ آمن للأرتيكاريا: استخدمي زيوتاً حاملة نقية 100% وزبدة شيا غير معطرة (Unscented) مباشرة بعد الاستحمام الدافئ مع تدليك لطيف.'
    },
    {
      id: 'goal-8',
      num: 8,
      cat: 'body',
      catLabel: 'الجسم والأطراف',
      title: '✨ شد البشرة (مع نزول الوزن)',
      actives: 'الببتيدات، الباكوتشيول (البديل النباتي اللطيف للريتينول)، فيتامين C.',
      groceryItem: 'لوشن شد الجسم بالببتيدات والباكوتشيول (خالٍ من العطور)',
      urticariaAlert: '🛡️ للأرتيكاريا: الباكوتشيول والببتيدات مثاليان لأنهما يعطيان دعم الكولاجين دون تهيّج الريتينول القوي — اختبري المنتج على جزء صغير أولاً.'
    },
    {
      id: 'goal-9',
      num: 9,
      cat: 'body',
      catLabel: 'الجسم والأطراف',
      title: '🩹 آثار الجروح والحروق القديمة',
      actives: 'جل السيليكون الطبي (Silicone Gel)، البانثينول، الألانتوين.',
      groceryItem: 'جل سيليكون طبي لآثار الجروح والحروق + كريم بانثينول',
      urticariaAlert: '🛡️ آمن جداً للأرتيكاريا: جل السيليكون الطبي خامل ولطيف ولا يسبب تحسساً عادةً؛ يُستخدم فقط على الجلد الملتئم تماماً دون جروح مفتوحة.'
    },
    {
      id: 'goal-10',
      num: 10,
      cat: 'body',
      catLabel: 'الجسم والأطراف',
      title: '🍓 جلد الدجاجة والشعر تحت الجلد',
      actives: 'اليوريا أو حمض اللاكتيك اللطيف مع ترطيب كثيف (اليوريا ألطف للأرتيكاريا).',
      groceryItem: 'لوشن يوريا 10% لجلد الدجاجة (خالٍ من العطور)',
      urticariaAlert: '🛡️ للأرتيكاريا: اليوريا (5%–10%) خيار ألطف بكثير من الأحماض والفرك الخشن لأنها ترطّب وتنعّم بلطف دون إثارة الحكة أو الاحمرار.'
    },
    {
      id: 'goal-11',
      num: 11,
      cat: 'body',
      catLabel: 'الجسم والأطراف',
      title: '🛁 تقشير الجسم وتجديد الخلايا',
      actives: 'مقشر كيميائي لطيف (جليكوليك/لاكتيك أو يوريا 10%) بدلاً من الليفة الخشنة والمقشرات المعطرة.',
      groceryItem: 'مقشر جسم كيميائي لطيف (يوريا 10% أو لاكتيك غير معطر)',
      urticariaAlert: '⚠️ للأرتيكاريا: الاحتكاك القاسي بالليفة المغربية أو مقشرات السكر المعطرة قد يثير نوبة أرتيكاريا (الضغط/الاحتكاك) — اعتمدي التقشير الكيميائي اللطيف فقط.'
    },
    {
      id: 'goal-12',
      num: 12,
      cat: 'body',
      catLabel: 'الجسم والأطراف',
      title: '🦶 خشونة الكعبين والركب والمرفقين',
      actives: 'كريم اليوريا (20%–30%) + السيراميد أو زبدة الشيا غير المعطرة.',
      groceryItem: 'كريم يوريا 20%–30% للقدمين والكعبين + سيراميد',
      urticariaAlert: '🛡️ للأرتيكاريا: اختاري كريم يوريا طبي خالياً من العطور والمنثول، وطبّقيه مساءً مع جوارب قطنية ناعمة لنتيجة فورية بدون تهيّج.'
    },
    {
      id: 'goal-13',
      num: 13,
      cat: 'body',
      catLabel: 'الجسم والأطراف',
      title: '🌸 المنطقة الحساسة ومزيل العرق الآمن',
      actives: 'غسول متوازن الحموضة خالٍ من العطور والصابون، ومزيل عرق لطيف بالمغنيسيوم أو الزنك بدون عطور أو كحول.',
      groceryItem: 'غسول لطيف بدون عطور + مزيل عرق طبي بالمغنيسيوم/الزنك (Fragrance-Free)',
      urticariaAlert: '🛡️ للأرتيكاريا: تجنبي تماماً مزيلات العرق بالكحول أو العطور أو بيكربونات الصوديوم القوية، واستخدمي غسولاً خالياً من الصابون والعطور.'
    },
    // الفروة، الشعر، الأظافر، والحماية (14–19)
    {
      id: 'goal-14',
      num: 14,
      cat: 'hair',
      catLabel: 'الفروة، الشعر، الأظافر، والحماية',
      title: '💆‍♀️ تقشير وتنقية فروة الرأس',
      actives: 'حمض الساليسيليك للفروة (BHA)، بيروكتون أولامين، أو ماء إكليل الجبل المخفف (تجنب الفرك القاسي والزيوت العطرية المركزة).',
      groceryItem: 'شامبو/تونيك تنقية الفروة بـ BHA أو بيروكتون أولامين',
      urticariaAlert: '⚠️ للأرتيكاريا: تجنبي الفرك القاسي بأظافر اليد أو الزيوت العطرية المركّزة غير المخففة لأنها قد تسبب حكة وتهيّجاً في الفروة والرقبة.'
    },
    {
      id: 'goal-15',
      num: 15,
      cat: 'hair',
      catLabel: 'الفروة، الشعر، الأظافر، والحماية',
      title: '💇‍♀️ جفاف وتقصف أطراف الشعر',
      actives: 'زيت الأرجان النقي، زيت الجوجوبا، بلسم Leave-in خفيف غير معطر.',
      groceryItem: 'زيت أرجان/جوجوبا نقي + بلسم Leave-in غير معطر للأطراف',
      urticariaAlert: '🛡️ للأرتيكاريا: طبّقي الزيت والبلسم على الأطراف فقط بعيداً عن الرقبة والوجه، واختاري منتجات شعر خالية من العطور القوية.'
    },
    {
      id: 'goal-16',
      num: 16,
      cat: 'hair',
      catLabel: 'الفروة، الشعر، الأظافر، والحماية',
      title: '💅 تقوية الشعر والأظافر',
      actives: 'تدليك الفروة يومياً، البيوتين والكولاجين، زيت الجوجوبا وفيتامين E للأظافر.',
      groceryItem: 'زيت جوجوبا نقي + كبسولات فيتامين E لتقوية الأظافر',
      urticariaAlert: '🛡️ آمن للأرتيكاريا: زيت الجوجوبا وفيتامين E لطيفان جداً على الجلد المحيط بالأظافر، والتدليك اليومي اللطيف بأطراف الأصابع آمن ومريح.'
    },
    {
      id: 'goal-17',
      num: 17,
      cat: 'hair',
      catLabel: 'الفروة، الشعر، الأظافر، والحماية',
      title: '🪒 تهدئة ما بعد الليزر وإزالة الشعر',
      actives: 'البانثينول (5%)، السنتيلا (Cica)، جل الصبار النقي الخالي من الكحول والعطور.',
      groceryItem: 'كريم بانثينول 5% أو سنتيلا (Cica) لتهدئة ما بعد الليزر',
      urticariaAlert: '🛡️ مهم للأرتيكاريا: بعد الليزر يكون الجلد حساساً للحرارة والاحمرار — استخدمي كمادات باردة لطيفة ثم بانثينول أو Cica خالياً من الكحول والعطور.'
    },
    {
      id: 'goal-18',
      num: 18,
      cat: 'hair',
      catLabel: 'الفروة، الشعر، الأظافر، والحماية',
      title: '☀️ الحماية من الشمس (للبشرة الحساسة)',
      actives: 'واقي شمس معدني/فيزيائي (Zinc Oxide / Titanium Dioxide) خالٍ من العطور والكحول.',
      groceryItem: 'واقي شمس فيزيائي/معدني (Zinc Oxide) خالٍ من العطور والكحول',
      urticariaAlert: '🛡️ للأرتيكاريا: الفلاتر المعدنية (أكسيد الزنك) ألطف بكثير من الواقيات الكيميائية وتقلل احتمالية التحسس والحرارة على البشرة.'
    },
    {
      id: 'goal-19',
      num: 19,
      cat: 'hair',
      catLabel: 'الفروة، الشعر، الأظافر، والحماية',
      title: '🌿 تهدئة الأرتيكاريا والبشرة الحساسة',
      actives: 'منتجات Fragrance-Free بالشوفان الغروي أو السنتيلا أو البانثينول.',
      groceryItem: 'كريم مهدئ للأرتيكاريا بالشوفان الغروي / السنتيلا (Fragrance-Free)',
      urticariaAlert: '🛡️ الأولوية القصوى: اكتفي بروتين بسيط جداً (غسول لطيف + مرطب بالشوفان الغروي أو البانثينول) وتوقفي مؤقتاً عن أي أحماض أو مقشرات وقت التهيّج.'
    }
  ];

  let selectedGoalCat = 'all';
  let selectedGoalId = 'goal-1';

  const DEFAULT_DIY_BEAUTY_RECIPES = [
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

  let selectedDiyFilter = 'all';

  const ensureSkincareProtocol = () => {
    if (!App.state.health) App.state.health = defaultState().health;
    if (!App.state.health.skincareProtocol || typeof App.state.health.skincareProtocol !== 'object') {
      App.state.health.skincareProtocol = defaultState().health.skincareProtocol;
    }
    const sp = App.state.health.skincareProtocol;
    if (!Array.isArray(sp.plans) || !sp.plans.length) {
      sp.plans = defaultState().health.skincareProtocol.plans;
    }
    if (!Array.isArray(sp.products)) sp.products = [];
    if (!sp.activePlanFilter) sp.activePlanFilter = 'all';
    if (!Array.isArray(sp.urticariaTriggers)) {
      sp.urticariaTriggers = DEFAULT_URTICARIA_TRIGGERS.slice();
    }
    if (!Array.isArray(sp.eczemaTriggers)) {
      sp.eczemaTriggers = DEFAULT_ECZEMA_TRIGGERS.slice();
    }
    if (!Array.isArray(sp.avoidedProducts)) {
      sp.avoidedProducts = [];
    }
    if (!['all', 'owned', 'wishlist', 'recommended'].includes(sp.activeStatusFilter)) {
      sp.activeStatusFilter = 'all';
    }
    if (typeof sp.activeAreaFilter !== 'string' || !sp.activeAreaFilter) {
      sp.activeAreaFilter = 'all';
    }
    if (!Array.isArray(sp.customTargetAreas)) {
      sp.customTargetAreas = [];
    }
    if (!Array.isArray(sp.inciInboxPending)) {
      sp.inciInboxPending = [];
    }
    return sp;
  };

  const ensureDiyBeautyLab = () => {
    if (!App.state.health) App.state.health = defaultState().health;
    if (!Array.isArray(App.state.health.diyBeautyLab)) {
      App.state.health.diyBeautyLab = DEFAULT_DIY_BEAUTY_RECIPES.map((r) => ({
        ...r,
        ingredients: r.ingredients.slice()
      }));
    }
    return App.state.health.diyBeautyLab;
  };

  const renderSkincareGoalGuide = () => {
    const btnsBox = $('#skincareGoalButtons');
    const detailPanel = $('#skincareGoalDetailPanel');
    if (!btnsBox || !detailPanel) return;

    const visibleGoals = SKINCARE_GOAL_GUIDE.filter((g) => selectedGoalCat === 'all' || g.cat === selectedGoalCat);
    if (!visibleGoals.some((g) => g.id === selectedGoalId) && visibleGoals.length) {
      selectedGoalId = visibleGoals[0].id;
    }

    btnsBox.innerHTML = visibleGoals
      .map(
        (g) => `
      <button type="button" class="btn btn-sm skincare-goal-btn ${selectedGoalId === g.id ? 'active-state' : ''}" data-goal-select="${g.id}">
        <span class="goal-num-pill">${g.num}</span>
        <span>${escapeHtml(g.title)}</span>
      </button>`
      )
      .join('');

    const active = SKINCARE_GOAL_GUIDE.find((g) => g.id === selectedGoalId);
    if (!active) {
      detailPanel.classList.add('hidden');
      return;
    }

    detailPanel.classList.remove('hidden');
    detailPanel.innerHTML = `
      <div class="flex-between mb-8" style="flex-wrap:wrap; gap:8px;">
        <div>
          <span class="badge badge-plum mb-4">${escapeHtml(active.catLabel)} • حالة #${active.num}</span>
          <h4 class="skincare-goal-detail-title">${escapeHtml(active.title)}</h4>
        </div>
        <button type="button" class="btn btn-sm btn-gold" data-goal-grocery="${active.id}">+ أضف المادة المطلوبة لقائمة المقاضي 🛒</button>
      </div>
      <div class="skincare-goal-actives mb-8">
        <strong>✨ المواد الفعالة الآمنة:</strong>
        <p>${escapeHtml(active.actives)}</p>
      </div>
      <div class="skincare-goal-urticaria">
        <strong>تنبيه الأرتيكاريا:</strong>
        <span>${escapeHtml(active.urticariaAlert)}</span>
      </div>`;
  };

  const renderUrticariaTriggers = () => {
    const sp = ensureSkincareProtocol();

    // 1. Urticaria Triggers
    const listEl = $('#urticariaTriggersList');
    if (listEl) {
      if ($('#urticariaTriggersCountBadge')) {
        $('#urticariaTriggersCountBadge').textContent = `${sp.urticariaTriggers.length} مهيّج`;
      }
      if (!sp.urticariaTriggers.length) {
        listEl.innerHTML = '<span class="text-muted" style="font-size:0.8rem;">لا توجد مهيّجات أرتيكاريا مسجلة حالياً 🚨</span>';
      } else {
        listEl.innerHTML = sp.urticariaTriggers
          .map(
            (tr, idx) => `
          <span class="urticaria-trigger-chip">
            <span>🚨 ${escapeHtml(tr)}</span>
            <button type="button" class="btn-mini-del" data-del-trigger="${idx}" title="حذف المهيّج">✕</button>
          </span>`
          )
          .join('');
      }
    }

    // 2. Eczema Triggers
    const eczemaEl = $('#eczemaTriggersList');
    if (eczemaEl) {
      if ($('#eczemaTriggersCountBadge')) {
        $('#eczemaTriggersCountBadge').textContent = `${sp.eczemaTriggers.length} مهيّج`;
      }
      if (!sp.eczemaTriggers.length) {
        eczemaEl.innerHTML = '<span class="text-muted" style="font-size:0.8rem;">لا توجد مهيّجات إكزيما مسجلة حالياً 🩹</span>';
      } else {
        eczemaEl.innerHTML = sp.eczemaTriggers
          .map(
            (tr, idx) => `
          <span class="eczema-trigger-chip">
            <span>🩹 ${escapeHtml(tr)}</span>
            <button type="button" class="btn-mini-del" data-del-eczema-trigger="${idx}" title="حذف المهيّج">✕</button>
          </span>`
          )
          .join('');
      }
    }

    // 3. Avoided Products (Unsuitable for Both)
    const avoidedEl = $('#avoidedProductsList');
    if (avoidedEl) {
      const avoided = sp.avoidedProducts || [];
      if ($('#avoidedProductsCountBadge')) {
        $('#avoidedProductsCountBadge').textContent = `${avoided.length} منتج مرفوض`;
      }
      if (!avoided.length) {
        avoidedEl.innerHTML =
          '<span class="text-muted" style="font-size:0.8rem;">لا توجد منتجات مرفوضة حالياً — أي منتج بحالة «🔴 غير مناسب للاثنين» يُحفظ هنا تلقائياً 🚫</span>';
      } else {
        avoidedEl.innerHTML = avoided
          .map(
            (ap) => `
          <div class="avoided-prod-row">
            <div>
              <strong>🚫 ${escapeHtml(ap.name)}</strong>
              <div class="text-muted" style="font-size:0.75rem;">
                ${ap.reason ? escapeHtml(ap.reason) : 'غير مناسب للأرتيكاريا ولا الإكزيما'}
                ${ap.source === 'inci_beauty' ? ' • 📱 INCI Beauty' : ''}
                ${ap.date ? ` • ${escapeHtml(ap.date)}` : ''}
              </div>
            </div>
            <button type="button" class="btn btn-sm" data-del-avoided-prod="${escapeHtml(String(ap.id))}" title="إزالة من قائمة المرفوضات">✕</button>
          </div>`
          )
          .join('');
      }
    }
  };

  // Smart Pharmacy & DIY Ingredient Checker against BOTH Urticaria & Eczema Triggers
  const checkSkinIngredientsDual = (rawText) => {
    const sp = ensureSkincareProtocol();
    const text = String(rawText || '').trim();
    const lower = text.toLowerCase();
    const isNegated = (str) =>
      str.includes('غير معطر') ||
      str.includes('بدون عطر') ||
      str.includes('خالٍ من العطور') ||
      str.includes('خالي من العطور') ||
      str.includes('بدون كحول') ||
      str.includes('fragrance-free') ||
      str.includes('alcohol-free') ||
      str.includes('sulfate-free');

    const extractTokens = (trig) =>
      String(trig || '')
        .toLowerCase()
        .replace(/[()\/،,]/g, ' ')
        .split(/\s+/)
        .map((t) => t.replace(/^ال/, '').trim())
        .filter((t) => t.length >= 3 && !['القوية', 'المجفف', 'القاسية', 'قوية', 'مجفف', 'قاسية', 'الصناعية', 'الشديد', 'القلوي'].includes(t));

    const matchList = (triggers) => {
      const matched = [];
      if (!text || isNegated(lower)) return matched;
      (triggers || []).forEach((trig) => {
        const tStr = String(trig || '').trim();
        if (!tStr) return;
        const tLow = tStr.toLowerCase();
        const toks = extractTokens(tStr);
        if (lower.includes(tLow) || toks.some((tok) => lower.includes(tok))) {
          matched.push(tStr);
        }
      });
      return matched;
    };

    const urtHits = matchList(sp.urticariaTriggers);
    const eczHits = matchList(sp.eczemaTriggers);
    const avoidedHit = (sp.avoidedProducts || []).find((ap) => {
      const n = String(ap && ap.name || '').trim().toLowerCase();
      return n && n.length >= 3 && (lower.includes(n) || n.includes(lower));
    });

    return { urtHits, eczHits, avoidedHit };
  };
  App.checkSkinIngredientsDual = checkSkinIngredientsDual;

  const getDiyCategoryIcon = (cat) => {
    if (cat === 'زيت جسم') return '🧴';
    if (cat === 'مقشر لطيف') return '✨';
    if (cat === 'ماسك شعر') return '💆‍♀️';
    if (cat === 'عناية أظافر') return '💅';
    return '🧪';
  };

  const sanitizeExternalUrl = (raw) => {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^(www\.|tiktok\.com|vm\.tiktok\.com|youtu\.be|youtube\.com|instagram\.com)/i.test(s)) return 'https://' + s;
    return '';
  };

  const renderDiyBeautyLab = () => {
    const recipes = ensureDiyBeautyLab();
    const grid = $('#diyBeautyLabGrid');
    if (!grid) return;

    if ($('#diyBeautyLabCountBadge')) {
      $('#diyBeautyLabCountBadge').textContent = `${recipes.length} وصفة محفوظة`;
    }

    const filtered = recipes.filter((r) => selectedDiyFilter === 'all' || r.category === selectedDiyFilter);
    if (!filtered.length) {
      grid.innerHTML =
        '<div class="span-12"><p class="text-muted">لا توجد وصفات طبيعية في هذا التصنيف بعد — أضيفي خلطتكِ المفضلة مع رابط الفيديو المرجعي 🧪✨</p></div>';
      return;
    }

    grid.innerHTML = filtered
      .map((r) => {
        const safeUrl = sanitizeExternalUrl(r.videoUrl);
        const ingList = Array.isArray(r.ingredients) ? r.ingredients : [];
        return `
      <div class="diy-recipe-card span-6">
        <div class="flex-between mb-8" style="align-items:flex-start; gap:8px;">
          <div>
            <span class="badge badge-plum mb-4">${getDiyCategoryIcon(r.category)} ${escapeHtml(r.category || 'زيت جسم')}</span>
            <h4 class="diy-recipe-title">${escapeHtml(r.name)}</h4>
          </div>
          <button type="button" class="btn btn-sm" data-diy-del="${r.id}" title="حذف الوصفة">✕</button>
        </div>

        ${
          ingList.length
            ? `<div class="diy-recipe-section mb-8">
                <strong style="font-size:0.84rem;">🌿 المكونات:</strong>
                <div class="flex-gap mt-4">
                  ${ingList.map((ing) => `<span class="diy-ing-pill">${escapeHtml(ing)}</span>`).join('')}
                </div>
              </div>`
            : ''
        }

        ${
          r.steps
            ? `<div class="diy-recipe-section mb-8">
                <strong style="font-size:0.84rem;">🥣 الطريقة والاستخدام:</strong>
                <p class="diy-recipe-steps">${escapeHtml(r.steps)}</p>
              </div>`
            : ''
        }

        <div class="diy-recipe-guard-mini mb-8">
          🛡️ ${escapeHtml(r.urticariaNote || 'استبدلي العطور الصناعية بزيوت حاملة نقية كالجوجوبا واللوز الحلو واختبري الخلطة على جزء صغير من الجلد أولاً.')}
        </div>

        <div class="flex-between mt-4" style="flex-wrap:wrap; gap:6px;">
          <button type="button" class="btn btn-sm btn-gold" data-diy-grocery="${r.id}">🛒 أضف مكونات الخلطة للمقاضي</button>
          ${
            safeUrl
              ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-sky">🎬 الفيديو المرجعي ↗</a>`
              : ''
          }
        </div>
      </div>`;
      })
      .join('');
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

  const renderInciInboxReview = () => {
    const sp = ensureSkincareProtocol();
    const box = $('#inciInboxReviewBox');
    const listEl = $('#inciInboxReviewList');
    if (!box || !listEl) return;

    const pending = sp.inciInboxPending || [];
    if (!pending.length) {
      box.classList.add('hidden');
      listEl.innerHTML = '';
      return;
    }

    box.classList.remove('hidden');
    if ($('#inciInboxCountBadge')) {
      $('#inciInboxCountBadge').textContent = `${pending.length} بانتظار القرار`;
    }

    listEl.innerHTML = pending
      .map((item) => {
        const treatKey = getProductTreatmentKey(item);
        const treatMeta = TREATMENT_CATEGORY_META[treatKey] || TREATMENT_CATEGORY_META.general;
        const areas = getProductTargetAreas(item);
        const safeUrl = sanitizeExternalUrl(item.url);
        return `
      <div class="inci-inbox-item" data-inci-item-id="${escapeHtml(String(item.id))}">
        <div class="flex-between" style="gap:8px; flex-wrap:wrap;">
          <div>
            <strong>📱 ${escapeHtml(item.name)}</strong>
            ${safeUrl ? ` <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm" style="padding:2px 8px; font-size:0.72rem;">🔗 رابط INCI</a>` : ''}
            <div class="flex-gap mt-4" style="flex-wrap:wrap;">
              ${areas.map((ak) => `<span class="skin-area-chip">${escapeHtml(getTargetAreaLabel(ak))}</span>`).join('')}
              <button type="button" class="badge ${treatMeta.badgeClass} skin-treatment-pill-btn" data-inci-cycle-treat="${escapeHtml(String(item.id))}" title="اضغطي لتعديل الهدف العلاجي">🧠 ${treatMeta.label}</button>
              ${item.date ? `<span class="text-muted" style="font-size:0.74rem;">📅 ${escapeHtml(item.date)}</span>` : ''}
            </div>
          </div>
          <button type="button" class="btn btn-sm" data-inci-dismiss="${escapeHtml(String(item.id))}" title="تجاهل وحذف من الصندوق">✕</button>
        </div>
        <div class="inci-decision-btns">
          <button type="button" class="btn btn-sm btn-mint" data-inci-decide="${escapeHtml(String(item.id))}|owned|safe_both">✅ متوفر عندي (آمن للاثنين)</button>
          <button type="button" class="btn btn-sm btn-sky" data-inci-decide="${escapeHtml(String(item.id))}|wishlist|safe_both">🛍️ أخطط للشراء (آمن للاثنين)</button>
          <button type="button" class="btn btn-sm btn-gold" data-inci-decide="${escapeHtml(String(item.id))}|recommended|safe_both">💡 يُنصح به لـ...</button>
          <button type="button" class="btn btn-sm" data-inci-decide="${escapeHtml(String(item.id))}|wishlist|safe_urticaria">🟡 آمن للأرتيكاريا فقط</button>
          <button type="button" class="btn btn-sm btn-peach" data-inci-decide="${escapeHtml(String(item.id))}|wishlist|safe_eczema">🟠 آمن للإكزيما فقط</button>
          <button type="button" class="btn btn-sm" style="border-color:rgba(224,118,128,0.6);" data-inci-decide="${escapeHtml(String(item.id))}|avoid|avoid">🔴 غير مناسب للاثنين (المرفوضات)</button>
        </div>
      </div>`;
      })
      .join('');
  };

  const renderSkincareProtocol = () => {
    const sp = ensureSkincareProtocol();
    const weekDates = getCurrentWeekDates();
    const weekSet = new Set(weekDates.map((d) => d.iso));
    const today = todayISO();

    renderSkincareGoalGuide();
    renderUrticariaTriggers();
    renderInciInboxReview();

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

    // Weekly adherence calculation across OWNED routine products only
    let totalDoneWeek = 0;
    let totalTargetWeek = 0;
    sp.products.forEach((p) => {
      if (normalizeProductStatus(p.status) !== 'owned') return;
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

    // Render Ownership Status Quick Filter Bar
    const statusBar = $('#skincareStatusFilterBar');
    if (statusBar) {
      const cntOwned = sp.products.filter((p) => normalizeProductStatus(p.status) === 'owned').length;
      const cntWish = sp.products.filter((p) => normalizeProductStatus(p.status) === 'wishlist').length;
      const cntRec = sp.products.filter((p) => normalizeProductStatus(p.status) === 'recommended').length;
      statusBar.innerHTML = `
        <button type="button" class="btn btn-sm ${sp.activeStatusFilter === 'all' ? 'active-state' : ''}" data-skin-status-filter="all">✨ الكل (${sp.products.length})</button>
        <button type="button" class="btn btn-sm ${sp.activeStatusFilter === 'owned' ? 'active-state' : ''}" data-skin-status-filter="owned">✅ متوفر عندي (${cntOwned})</button>
        <button type="button" class="btn btn-sm ${sp.activeStatusFilter === 'wishlist' ? 'active-state' : ''}" data-skin-status-filter="wishlist">🛍️ أخطط للشراء (${cntWish})</button>
        <button type="button" class="btn btn-sm ${sp.activeStatusFilter === 'recommended' ? 'active-state' : ''}" data-skin-status-filter="recommended">💡 يُنصح به لـ... (${cntRec})</button>
      `;
    }

    // Render Multi-Target Area Filter Bar (13 Areas + Custom Areas)
    const areaBar = $('#skincareAreaFilterBar');
    if (areaBar) {
      const allAreaEntries = [
        ...TARGET_AREA_LIST,
        ...(sp.customTargetAreas || []).map((ca) => ({ key: ca, label: `🏷️ ${ca}` }))
      ];
      areaBar.innerHTML =
        `<button type="button" class="btn btn-sm ${sp.activeAreaFilter === 'all' ? 'active-state' : ''}" data-skin-area-filter="all">✨ كل المناطق (${sp.products.length})</button>` +
        allAreaEntries
          .map((a) => {
            const cnt = sp.products.filter((p) => getProductTargetAreas(p).includes(a.key)).length;
            return `<button type="button" class="btn btn-sm ${sp.activeAreaFilter === a.key ? 'active-state' : ''}" data-skin-area-filter="${escapeHtml(a.key)}">${escapeHtml(a.label)}${cnt > 0 ? ` (${cnt})` : ''}</button>`;
          })
          .join('');
    }

    // Smart Conflict Analysis (owned products)
    const { warnings, conflictIds } = analyzeSkincareConflicts(
      sp.products.filter((p) => normalizeProductStatus(p.status) === 'owned')
    );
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

    // Render products grid (filtered by Plan + Ownership Status + Multi-Target Area)
    const listEl = $('#skincareProductsList');
    if (!listEl) return;

    const filtered = sp.products.filter((p) => {
      const planOk = sp.activePlanFilter === 'all' || p.planId === sp.activePlanFilter;
      const stOk = sp.activeStatusFilter === 'all' || normalizeProductStatus(p.status) === sp.activeStatusFilter;
      const areaOk = sp.activeAreaFilter === 'all' || getProductTargetAreas(p).includes(sp.activeAreaFilter);
      return planOk && stOk && areaOk;
    });
    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="span-12"><p class="text-muted">لا توجد منتجات في هذا التصنيف حالياً — أضيفي منتجاً جديداً أو بدّلي الفلتر أعلاه ✨🧴</p></div>';
      return;
    }

    const allEditorAreas = [
      ...TARGET_AREA_LIST,
      ...(sp.customTargetAreas || []).map((ca) => ({ key: ca, label: `🏷️ ${ca}` }))
    ];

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
        const uKey = getUrticariaSafetyKey(p.urticariaSafety, ingKey);
        const uMeta = URTICARIA_SAFETY_META[uKey];
        const statusKey = normalizeProductStatus(p.status);
        const statusMeta = SKINCARE_STATUS_META[statusKey] || SKINCARE_STATUS_META.owned;
        const treatKey = getProductTreatmentKey(p);
        const treatMeta = TREATMENT_CATEGORY_META[treatKey] || TREATMENT_CATEGORY_META.general;
        const areas = getProductTargetAreas(p);
        const isEditingAreas = editingSkinAreaProdId === p.id;
        const safeUrl = sanitizeExternalUrl(p.url);

        const editorBlock = isEditingAreas
          ? `
        <div class="skin-multi-editor">
          <div class="flex-between" style="gap:6px;">
            <strong style="font-size:0.78rem;">🎯 اختاري منطقة واحدة أو أكثر لهذا المنتج:</strong>
            <button type="button" class="btn btn-sm btn-mint" data-skin-close-editor="${p.id}">✓ تم</button>
          </div>
          <div class="skin-editor-chips">
            ${allEditorAreas
              .map((a) => {
                const sel = areas.includes(a.key);
                return `<button type="button" class="btn btn-sm skin-editor-chip-btn ${sel ? 'is-selected' : ''}" data-skin-toggle-area="${p.id}|${escapeHtml(a.key)}">${escapeHtml(a.label)}</button>`;
              })
              .join('')}
          </div>
          <div class="form-row" style="gap:6px;">
            <input type="text" placeholder="➕ منطقة أخرى مخصصة (مثلاً: الظهر، الكتفين...)" data-skin-custom-area-input="${p.id}" style="font-size:0.78rem;" />
            <button type="button" class="btn btn-sm btn-gold" style="flex:0 0 auto;" data-skin-add-custom-area="${p.id}">+ إضافة منطقة</button>
          </div>
          <div>
            <div class="text-muted mb-4" style="font-size:0.75rem;">🧠 الهدف العلاجي:</div>
            <div class="skin-editor-chips">
              ${Object.entries(TREATMENT_CATEGORY_META)
                .map(
                  ([tk, tm]) =>
                    `<button type="button" class="btn btn-sm skin-editor-chip-btn ${treatKey === tk ? 'is-selected' : ''}" data-skin-set-treat="${p.id}|${tk}">${tm.label}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>`
          : '';

        const routineBlock =
          statusKey === 'owned'
            ? `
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
        <div class="flex-between mt-8" style="gap:6px;">
          <button type="button" class="btn btn-sm ${appliedToday ? 'btn-mint' : 'btn-primary'}" style="flex:1;" data-skin-apply="${p.id}">
            ${appliedToday ? '✓ تم التطبيق اليوم ✨' : 'تم التطبيق ✨'}
          </button>
          <button type="button" class="btn btn-sm btn-sky" data-skin-set-status="${p.id}|wishlist" title="نقل إلى قائمة أخطط للشراء">🛍️ أخطط للشراء</button>
        </div>`
            : statusKey === 'wishlist'
            ? `
        <div class="flex-between mt-10" style="gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-mint" style="flex:1;" data-skin-set-status="${p.id}|owned">✅ تم الشراء (إضافة لمتوفر عندي)</button>
          <button type="button" class="btn btn-sm btn-gold" data-skin-set-status="${p.id}|recommended">💡 يُنصح به لـ...</button>
        </div>`
            : `
        <div class="skin-rec-for-note">
          <span>💡 <strong>يُنصح به لـ:</strong> ${escapeHtml(p.recommendedFor || 'اضغطي ✏️ لتحديد الحالة أو الشخص')}</span>
          <button type="button" class="btn btn-sm" style="padding:2px 7px;" data-skin-edit-rec="${p.id}" title="تعديل لمن يُنصح به">✏️</button>
        </div>
        <div class="flex-between mt-8" style="gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-sky" style="flex:1;" data-skin-set-status="${p.id}|wishlist">🛍️ نقل إلى أخطط للشراء</button>
          <button type="button" class="btn btn-sm btn-mint" data-skin-set-status="${p.id}|owned">✅ متوفر عندي</button>
        </div>`;

        return `
      <div class="skincare-prod-card span-6 ${statusKey === 'owned' && appliedToday ? 'applied-today' : ''} ${hasConflict ? 'has-conflict' : ''}">
        <div class="flex-between" style="align-items:flex-start; gap:8px;">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            ${safeUrl ? ` <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="text-muted" style="font-size:0.75rem;">🔗 رابط</a>` : ''}
            <div class="flex-gap mt-4" style="flex-wrap:wrap;">
              <button type="button" class="badge ${statusMeta.badgeClass} skin-status-pill-btn" data-skin-cycle-status="${p.id}" title="اضغطي لتبديل حالة الامتلاك">${statusMeta.label}</button>
              <button type="button" class="badge ${treatMeta.badgeClass} skin-treatment-pill-btn" data-skin-cycle-treat="${p.id}" title="اضغطي لتغيير الهدف العلاجي">${treatMeta.label}</button>
              <button type="button" class="badge ${uMeta.badgeClass} urticaria-badge-btn" data-skin-cycle-urticaria="${p.id}" title="اضغطي لتغيير مستوى الأمان">${uMeta.label}</button>
              ${hasConflict ? '<span class="badge badge-peach">⚠️ راجعي التنبيه</span>' : ''}
            </div>
            <div class="flex-gap mt-4" style="flex-wrap:wrap;">
              ${areas.map((ak) => `<span class="skin-area-chip">${escapeHtml(getTargetAreaLabel(ak))}</span>`).join('')}
              <button type="button" class="btn btn-sm" style="padding:1px 8px; font-size:0.72rem;" data-skin-edit-areas="${p.id}">+ / ✎ تعديل المناطق والهدف</button>
            </div>
            <div class="flex-gap mt-4" style="flex-wrap:wrap;">
              <span class="badge badge-sky" style="font-size:0.72rem;">${escapeHtml(p.type || 'سيروم 💧')}</span>
              <span class="badge badge-gold" style="font-size:0.72rem;">${meta.label}</span>
              <span class="badge badge-plum" style="font-size:0.72rem;">${ingLabel}</span>
            </div>
            ${plan ? `<div class="text-muted mt-4" style="font-size:0.76rem;">🎯 ${escapeHtml(plan.title)}</div>` : ''}
          </div>
          <button type="button" class="btn btn-sm" data-skin-del="${p.id}" title="حذف المنتج">✕</button>
        </div>
        ${editorBlock}
        ${routineBlock}
      </div>`;
      })
      .join('');
  };

  // =========================================================================
  // InBody Detailed Suite: Chart, Comparison, Records, Report Modal & Parser
  // =========================================================================
  let editingInbodyIdx = null;

  const INBODY_NUMERIC_FIELD_MAP = [
    ['weight', '#ibWeight'],
    ['smm', '#ibSmm'],
    ['fatMass', '#ibFat'],
    ['pbf', '#ibPbf'],
    ['vfl', '#ibVfl'],
    ['bmr', '#ibBmr'],
    ['bmi', '#ibBmi'],
    ['bodyWater', '#ibBodyWater'],
    ['protein', '#ibProtein'],
    ['minerals', '#ibMinerals'],
    ['ecwRatio', '#ibEcwRatio'],
    ['tdee', '#ibTdee'],
    ['bioAge', '#ibBioAge'],
    ['totalScore', '#ibTotalScore'],
    ['vfa', '#ibVfa'],
    ['whr', '#ibWhr'],
    ['smi', '#ibSmi'],
    ['ffmi', '#ibFfmi'],
    ['waistCm', '#ibWaistCm'],
    ['thighCm', '#ibThighCm'],
    ['calfCm', '#ibCalfCm']
  ];

  const INBODY_SEG_FIELD_MAP = [
    ['rightArm', '#ibSegRightArm'],
    ['leftArm', '#ibSegLeftArm'],
    ['trunk', '#ibSegTrunk'],
    ['rightLeg', '#ibSegRightLeg'],
    ['leftLeg', '#ibSegLeftLeg']
  ];

  const computeAutoBmi = (weightKg) => {
    const w = Number(weightKg);
    const hCm = Number((App.state.profile && App.state.profile.heightCm) || 153);
    if (!w || w <= 0 || !hCm || hCm <= 0) return null;
    const hM = hCm / 100;
    return +(w / (hM * hM)).toFixed(1);
  };

  const parseInbodyText = (raw) => {
    const text = String(raw || '').replace(/,/g, '.');
    const result = { segmental: {} };

    const extractNum = (patterns) => {
      for (const re of patterns) {
        const m = text.match(re);
        if (m && m[1] !== undefined) {
          const val = parseFloat(m[1]);
          if (!Number.isNaN(val)) return val;
        }
      }
      return null;
    };

    // Date detection (YYYY-MM-DD or YYYY/MM/DD or DD/MM/YYYY)
    const isoDateMatch = text.match(/\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
    if (isoDateMatch) {
      result.date = `${isoDateMatch[1]}-${String(isoDateMatch[2]).padStart(2, '0')}-${String(isoDateMatch[3]).padStart(2, '0')}`;
    } else {
      const dmyMatch = text.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})\b/);
      if (dmyMatch) {
        result.date = `${dmyMatch[3]}-${String(dmyMatch[2]).padStart(2, '0')}-${String(dmyMatch[1]).padStart(2, '0')}`;
      }
    }

    const rules = {
      weight: [/(?:body\s*weight|weight|الوزن)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      smm: [/(?:skeletal\s*muscle\s*mass|smm|كتلة\s*العضلات|العضلات)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      fatMass: [/(?:body\s*fat\s*mass|fat\s*mass|bfm|كتلة\s*الدهون)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      pbf: [/(?:percent\s*body\s*fat|pbf|نسبة\s*الدهون)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      bmi: [/(?:body\s*mass\s*index|bmi|مؤشر\s*كتلة\s*الجسم)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      vfl: [/(?:visceral\s*fat\s*level|vfl|الدهون\s*الحشوية)\s*[:=\-]?\s*(?:level\s*)?(\d+(?:\.\d+)?)/i],
      vfa: [/(?:visceral\s*fat\s*area|vfa|مساحة\s*الدهون\s*الحشوية)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      whr: [/(?:waist[\s\-]*hip\s*ratio|whr|نسبة\s*الخصر\s*للورك)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      bmr: [/(?:basal\s*metabolic\s*rate|bmr|معدل\s*الأيض)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      tdee: [/(?:total\s*daily\s*energy|tdee|recommended\s*calorie|إجمالي\s*الصرف)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      bodyWater: [/(?:total\s*body\s*water|body\s*water|tbw|ماء\s*الجسم)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      protein: [/(?:protein|البروتين)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      minerals: [/(?:minerals?|المعادن)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      ecwRatio: [/(?:ecw\s*\/?\s*tbw|ecw\s*ratio|ecw|الماء\s*الخارجي)\s*[:=\-]?\s*(0\.\d+|\d+(?:\.\d+)?)/i],
      bioAge: [/(?:biological\s*age|bio\s*age|body\s*age|العمر\s*البيولوجي)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      totalScore: [/(?:total\s*score|inbody\s*score|نتيجة\s*الفحص)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      smi: [/(?:\bsmi\b|skeletal\s*muscle\s*index)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      ffmi: [/(?:\bffmi\b|fat[\s\-]*free\s*mass\s*index)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      waistCm: [/(?:waist\s*circumference|waist|محيط\s*البطن|محيط\s*الخصر)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      thighCm: [/(?:thigh\s*circumference|thigh|محيط\s*الفخذ)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i],
      calfCm: [/(?:calf\s*circumference|calf|محيط\s*الساق)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i]
    };

    Object.entries(rules).forEach(([key, pats]) => {
      const val = extractNum(pats);
      if (val !== null) result[key] = val;
    });

    const segRules = {
      rightArm: /(?:right\s*arm|الذراع\s*اليمنى)\s*[:=\-]?\s*([^\n;،]{1,36})/i,
      leftArm: /(?:left\s*arm|الذراع\s*اليسرى)\s*[:=\-]?\s*([^\n;،]{1,36})/i,
      trunk: /(?:trunk|الجذع)\s*[:=\-]?\s*([^\n;،]{1,36})/i,
      rightLeg: /(?:right\s*leg|الساق\s*اليمنى)\s*[:=\-]?\s*([^\n;،]{1,36})/i,
      leftLeg: /(?:left\s*leg|الساق\s*اليسرى)\s*[:=\-]?\s*([^\n;،]{1,36})/i
    };
    Object.entries(segRules).forEach(([segKey, re]) => {
      const m = text.match(re);
      if (m && m[1] && m[1].trim()) {
        result.segmental[segKey] = m[1].trim();
      }
    });

    if (result.weight && !result.bmi) {
      const autoBmi = computeAutoBmi(result.weight);
      if (autoBmi) result.bmi = autoBmi;
    }

    return result;
  };

  const renderInbodyChart = () => {
    const selectEl = $('#inbodyMetricSelect');
    const metric = selectEl ? selectEl.value : 'weight';
    const rawData = (App.state.fitness && App.state.fitness.inbody) || [];
    const data = rawData.filter((d) => d && d[metric] !== undefined && d[metric] !== null && d[metric] !== '' && !Number.isNaN(Number(d[metric])));
    const box = $('#inbodyChartBox');
    if (!box) return;

    if (!data.length) {
      box.innerHTML = '<p class="text-muted">لا توجد قيم مسجلة لهذا المؤشر بعد — سجّلي قياساً يتضمنه لعرض الرسم البياني 📊</p>';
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
      return { x, y, val: d[metric], date: String(d.date || '').slice(5) };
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
        ${pts.length > 1 ? `<polygon points="${areaPoints}" fill="url(#inbodyGrad)" />` : ''}
        ${pts.length > 1 ? `<polyline points="${polyPoints}" fill="none" stroke="#D4AF37" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />` : ''}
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

  const renderInbodyComparison = () => {
    const box = $('#inbodyComparisonBox');
    if (!box) return;
    const list = (App.state.fitness && App.state.fitness.inbody) || [];
    if (!list.length) {
      box.innerHTML = '<span class="text-muted">سجّلي قياسات InBody لعرض مقارنة التطور التلقائية بين الفحوصات 📊</span>';
      return;
    }
    if (list.length === 1) {
      const first = list[0];
      box.innerHTML = `
        <div class="flex-between" style="flex-wrap:wrap; gap:6px;">
          <strong>🌱 قياس البداية المرجعي (${escapeHtml(first.date)})</strong>
          <span class="badge badge-gold">النتيجة: ${first.totalScore || '--'}/100</span>
        </div>
        <div class="text-muted mt-4" style="font-size:0.82rem;">
          الوزن: <strong>${first.weight} كجم</strong> • العضلات: <strong>${first.smm || '--'} كجم</strong> • الدهون: <strong>${first.fatMass || '--'} كجم (${first.pbf || '--'}%)</strong> — بمجرد تسجيل القياس القادم ستظهر هنا مقارنة تلقائية لمقدار نزول الدهون وزيادة العضل ✨
        </div>`;
      return;
    }

    const prev = list[list.length - 2];
    const curr = list[list.length - 1];
    const fmtDelta = (currVal, prevVal, unit, lowerIsBetter) => {
      const a = Number(currVal);
      const b = Number(prevVal);
      if (Number.isNaN(a) || Number.isNaN(b)) return { text: '--', cls: '' };
      const d = +(a - b).toFixed(2);
      const sign = d > 0 ? '+' : '';
      const isGood = lowerIsBetter ? d <= 0 : d >= 0;
      return {
        text: `${sign}${d} ${unit}`,
        cls: d === 0 ? '' : isGood ? 'good' : 'warn'
      };
    };

    const wDelta = fmtDelta(curr.weight, prev.weight, 'كجم', true);
    const fatDelta = fmtDelta(curr.fatMass, prev.fatMass, 'كجم', true);
    const smmDelta = fmtDelta(curr.smm, prev.smm, 'كجم', false);
    const pbfDelta = fmtDelta(curr.pbf, prev.pbf, '%', true);

    box.innerHTML = `
      <div class="flex-between" style="flex-wrap:wrap; gap:6px;">
        <strong>📊 مقارنة تلقائية بين آخر فحصين</strong>
        <span class="text-muted" style="font-size:0.78rem;">${escapeHtml(prev.date)} ← ${escapeHtml(curr.date)}</span>
      </div>
      <div class="inbody-comp-grid">
        <div class="inbody-comp-tile ${wDelta.cls}">
          <span class="text-muted" style="font-size:0.74rem;">⚖️ تغيّر الوزن</span>
          <strong>${wDelta.text}</strong>
        </div>
        <div class="inbody-comp-tile ${fatDelta.cls}">
          <span class="text-muted" style="font-size:0.74rem;">🔥 تغيّر الدهون</span>
          <strong>${fatDelta.text}</strong>
        </div>
        <div class="inbody-comp-tile ${smmDelta.cls}">
          <span class="text-muted" style="font-size:0.74rem;">💪 تغيّر العضلات</span>
          <strong>${smmDelta.text}</strong>
        </div>
        <div class="inbody-comp-tile ${pbfDelta.cls}">
          <span class="text-muted" style="font-size:0.74rem;">📉 نسبة الدهون PBF</span>
          <strong>${pbfDelta.text}</strong>
        </div>
      </div>`;
  };

  const renderInbodyRecordsList = () => {
    const listEl = $('#inbodyRecordsList');
    if (!listEl) return;
    const records = (App.state.fitness && App.state.fitness.inbody) || [];
    if (!records.length) {
      listEl.innerHTML = '<p class="text-muted">لا توجد قياسات محفوظة بعد.</p>';
      return;
    }

    listEl.innerHTML = records
      .map((rec, origIdx) => ({ rec, origIdx }))
      .reverse()
      .map(({ rec, origIdx }) => {
        const bmiVal = rec.bmi || computeAutoBmi(rec.weight) || '--';
        return `
          <div class="inbody-record-card">
            <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
              <div class="flex-gap">
                <strong>📅 ${escapeHtml(rec.date || '--')}</strong>
                ${rec.totalScore ? `<span class="badge badge-gold">⭐ ${rec.totalScore}/100</span>` : ''}
                ${origIdx === 0 ? '<span class="badge badge-sky">قياس البداية</span>' : ''}
              </div>
              <div class="flex-gap">
                <button type="button" class="btn btn-sm btn-gold" data-view-inbody="${origIdx}">عرض التقرير الكامل 📄</button>
                <button type="button" class="btn btn-sm" data-edit-inbody="${origIdx}" title="تعديل القياس">✏️</button>
                <button type="button" class="btn btn-sm" data-del-inbody="${origIdx}" title="حذف القياس">✕</button>
              </div>
            </div>
            <div class="inbody-metrics-pills">
              <span class="inbody-metric-pill">⚖️ الوزن: ${rec.weight ?? '--'} kg</span>
              <span class="inbody-metric-pill">💪 عضلات: ${rec.smm ?? '--'} kg</span>
              <span class="inbody-metric-pill">🔥 دهون: ${rec.fatMass ?? '--'} kg</span>
              <span class="inbody-metric-pill">📉 PBF: ${rec.pbf ?? '--'}%</span>
              <span class="inbody-metric-pill">📊 BMI: ${bmiVal}</span>
              <span class="inbody-metric-pill">🎯 VFL: ${rec.vfl ?? '--'}</span>
              <span class="inbody-metric-pill">⚡ BMR: ${rec.bmr ?? '--'}</span>
            </div>
            ${
              rec.specialistNote
                ? `<div class="inbody-specialist-card"><strong>🩺 تعليق وتوصيات الأخصائية:</strong> ${escapeHtml(rec.specialistNote)}</div>`
                : ''
            }
          </div>`;
      })
      .join('');
  };

  const openInbodyReportModal = (idx) => {
    const records = (App.state.fitness && App.state.fitness.inbody) || [];
    const rec = records[idx];
    if (!rec) return;

    if ($('#inbodyReportModalTitle')) {
      $('#inbodyReportModalTitle').textContent = `📄 تقرير فحص InBody الكامل — ${rec.date || ''}`;
    }
    if ($('#inbodyReportModalSub')) {
      const h = (App.state.profile && App.state.profile.heightCm) || 153;
      const target = (App.state.profile && App.state.profile.targetWeight) || 55.4;
      $('#inbodyReportModalSub').textContent = `الطول: ${h} سم • الهدف: ${target} كجم${rec.totalScore ? ` • نتيجة الفحص: ${rec.totalScore}/100` : ''}`;
    }

    const tile = (label, val, unit = '') =>
      `<div class="inbody-report-tile"><span class="text-muted" style="font-size:0.75rem;">${label}</span><strong>${val !== undefined && val !== null && val !== '' ? `${escapeHtml(val)}${unit}` : '--'}</strong></div>`;

    const seg = rec.segmental || {};
    const hasSeg = ['rightArm', 'leftArm', 'trunk', 'rightLeg', 'leftLeg'].some((k) => seg[k]);

    const bodyEl = $('#inbodyReportModalBody');
    if (bodyEl) {
      bodyEl.innerHTML = `
        ${
          rec.specialistNote
            ? `<div class="inbody-specialist-card mb-12"><strong>🩺 تعليق وتوصيات الأخصائية يوم الوزن:</strong><div class="mt-4">${escapeHtml(rec.specialistNote)}</div></div>`
            : ''
        }

        <div class="inbody-report-section-title">⚖️ المؤشرات الأساسية</div>
        <div class="inbody-report-grid">
          ${tile('الوزن (Weight)', rec.weight, ' kg')}
          ${tile('كتلة العضلات (SMM)', rec.smm, ' kg')}
          ${tile('كتلة الدهون (Fat Mass)', rec.fatMass, ' kg')}
          ${tile('نسبة الدهون (PBF)', rec.pbf, '%')}
          ${tile('مؤشر كتلة الجسم (BMI)', rec.bmi || computeAutoBmi(rec.weight))}
          ${tile('الدهون الحشوية (VFL)', rec.vfl)}
          ${tile('مساحة الحشوية (VFA)', rec.vfa, ' cm²')}
          ${tile('نسبة الخصر للورك (WHR)', rec.whr)}
        </div>

        <div class="inbody-report-section-title">💧 التركيبة الحيوية والأيض</div>
        <div class="inbody-report-grid">
          ${tile('ماء الجسم الكلي', rec.bodyWater, ' L')}
          ${tile('البروتين (Protein)', rec.protein, ' kg')}
          ${tile('المعادن (Minerals)', rec.minerals, ' kg')}
          ${tile('نسبة الماء الخارجي (ECW)', rec.ecwRatio)}
          ${tile('معدل الأيض (BMR)', rec.bmr, ' kcal')}
          ${tile('إجمالي الصرف (TDEE)', rec.tdee, ' kcal')}
          ${tile('العمر البيولوجي', rec.bioAge, ' سنة')}
          ${tile('نتيجة الفحص', rec.totalScore, '/100')}
          ${tile('مؤشر العضلات (SMI)', rec.smi)}
          ${tile('مؤشر الكتلة الصافية (FFMI)', rec.ffmi)}
        </div>

        <div class="inbody-report-section-title">📐 المقاسات (سم)</div>
        <div class="inbody-report-grid">
          ${tile('محيط البطن', rec.waistCm, ' سم')}
          ${tile('محيط الفخذ', rec.thighCm, ' سم')}
          ${tile('محيط الساق', rec.calfCm, ' سم')}
        </div>

        ${
          hasSeg
            ? `
          <div class="inbody-report-section-title">🦾 توزيع العضلات والدهون للأطراف الخمسة (Segmental)</div>
          <div class="inbody-report-grid">
            ${tile('الذراع اليمنى', seg.rightArm)}
            ${tile('الذراع اليسرى', seg.leftArm)}
            ${tile('الجذع (Trunk)', seg.trunk)}
            ${tile('الساق اليمنى', seg.rightLeg)}
            ${tile('الساق اليسرى', seg.leftLeg)}
          </div>`
            : ''
        }
      `;
    }
    openModal('inbodyReportModal');
  };

  const renderWeeklyHealthChart = () => {
    const boxes = [$('#weeklyHealthSvgBox'), $('#overviewWeeklyHealthSvgBox')].filter(Boolean);
    if (!boxes.length) return;

    const metric = (App.state.fitness && App.state.fitness.weeklyChartMetric) || 'steps';
    $$('#weeklyHealthMetricBtns [data-health-metric], #overviewWeeklyHealthMetricBtns [data-health-metric]').forEach((b) => {
      b.classList.toggle('active', b.dataset.healthMetric === metric);
    });

    const metricConfig = {
      steps: { label: 'الخطوات', unit: 'خطوة', color: '#D4AF37', gradId: 'whGradSteps' },
      water_ml: { label: 'شرب الماء', unit: 'مل', color: '#6599C9', gradId: 'whGradWater' },
      sleep_hours: { label: 'ساعات النوم', unit: 'ساعة', color: '#9A77B5', gradId: 'whGradSleep' }
    };
    const cfg = metricConfig[metric] || metricConfig.steps;

    const history = Array.isArray(App.state.fitness.healthHistory) ? App.state.fitness.healthHistory : [];
    if (!history.length) {
      if ($('#weeklyHealthAvgLabel')) {
        $('#weeklyHealthAvgLabel').textContent = 'اضغطي "🔄 تحديث" لجلب بيانات آخر 7 أيام من Supabase';
      }
      if ($('#weeklyHealthBestBadge')) $('#weeklyHealthBestBadge').textContent = '--';
      const emptyHtml =
        '<p class="text-muted" style="text-align:center; padding:18px 10px;">لا توجد بيانات تاريخية من السحابة بعد — سيتم عرض الرسم البياني تلقائياً بمجرد مزامنة جدول daily_health 📊</p>';
      boxes.forEach((b) => { b.innerHTML = emptyHtml; });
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

    boxes.forEach((box, boxIdx) => {
      const gid = `${cfg.gradId}_${boxIdx}`;
      const svgHeight = box.id === 'overviewWeeklyHealthSvgBox' ? '145px' : '195px';
      box.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:${svgHeight}; overflow:visible;" aria-label="رسم بياني أسبوعي لصحتي">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${cfg.color}" stop-opacity="0.34" />
            <stop offset="100%" stop-color="${cfg.color}" stop-opacity="0.03" />
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${padTop + plotH}" x2="${W - padX}" y2="${padTop + plotH}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
        ${n > 1 ? `<polygon points="${areaPoints}" fill="url(#${gid})" />` : ''}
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
    });
  };

  // =========================================================================
  // Personal Biometrics & Profile (Age, BMI, Target Weight Progress)
  // =========================================================================
  const calculateAgeYears = (birthDateStr) => {
    if (!birthDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(birthDateStr)) return null;
    const [y, m, d] = birthDateStr.split('-').map(Number);
    const now = new Date();
    let age = now.getFullYear() - y;
    const mDiff = now.getMonth() + 1 - m;
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < d)) age--;
    return age >= 0 ? age : null;
  };

  const renderBiometrics = () => {
    const p = App.state.profile || { birthDate: '', age: 26, heightCm: 153, targetWeight: 55.4 };
    const heightCm = Number(p.heightCm) > 0 ? Number(p.heightCm) : 153;
    const targetW = Number(p.targetWeight) > 0 ? Number(p.targetWeight) : 55.4;
    const calcAge = calculateAgeYears(p.birthDate);
    const age = calcAge !== null ? calcAge : Number(p.age) > 0 ? Number(p.age) : 26;

    if ($('#profileBirthDateInput')) $('#profileBirthDateInput').value = p.birthDate || '';
    if ($('#profileAgeInput')) $('#profileAgeInput').value = age;
    if ($('#profileHeightInput')) $('#profileHeightInput').value = heightCm;
    if ($('#profileTargetWeightInput')) $('#profileTargetWeightInput').value = targetW;

    if ($('#bioHeightVal')) $('#bioHeightVal').textContent = `${heightCm} سم`;
    if ($('#bioAgeVal')) $('#bioAgeVal').textContent = `${age} سنة`;
    if ($('#bioTargetWeightVal')) $('#bioTargetWeightVal').textContent = `${targetW} كجم`;

    const inbody = (App.state.fitness && App.state.fitness.inbody) || [];
    const latestIb = inbody.length ? inbody[inbody.length - 1] : null;
    const firstIb = inbody.length ? inbody[0] : null;
    const currentWeight = latestIb ? Number(latestIb.weight) : 0;
    const heightM = heightCm / 100;

    if ($('#bioLatestWeightVal')) {
      $('#bioLatestWeightVal').textContent = currentWeight > 0 ? `${currentWeight} كجم` : 'سجّلي InBody';
    }

    const bmiValEl = $('#bioBmiVal');
    const bmiBadgeEl = $('#bioBmiCategoryBadge');
    if (bmiValEl && bmiBadgeEl) {
      if (currentWeight > 0 && heightM > 0) {
        const bmi = +(currentWeight / (heightM * heightM)).toFixed(1);
        bmiValEl.textContent = String(bmi);
        let cat = 'وزن مثالي ✨';
        let cls = 'badge badge-mint';
        if (bmi < 18.5) {
          cat = 'نحافة 🌿';
          cls = 'badge badge-sky';
        } else if (bmi >= 25 && bmi < 30) {
          cat = 'زيادة طفيفة 🌤️';
          cls = 'badge badge-gold';
        } else if (bmi >= 30) {
          cat = 'رحلة النحت والشد 🌸';
          cls = 'badge badge-peach';
        }
        bmiBadgeEl.className = cls;
        bmiBadgeEl.textContent = cat;
      } else {
        bmiValEl.textContent = '--';
        bmiBadgeEl.className = 'badge';
        bmiBadgeEl.textContent = 'أدخلي الطول ووزن InBody';
      }
    }

    const barEl = $('#bioTargetProgressBar');
    const labelEl = $('#bioTargetProgressText');
    const remBadge = $('#bioRemainingWeightBadge');
    if (barEl && labelEl) {
      if (currentWeight > 0 && targetW > 0) {
        const diff = +(currentWeight - targetW).toFixed(1);
        const absDiff = Math.abs(diff);
        let pct = 100;
        if (absDiff > 0.1) {
          const startW = firstIb && Number(firstIb.weight) > 0 ? Number(firstIb.weight) : currentWeight;
          const totalDist = Math.abs(startW - targetW);
          if (totalDist > 0.1 && startW !== currentWeight) {
            pct = Math.max(8, Math.min(100, Math.round(((totalDist - absDiff) / totalDist) * 100)));
          } else {
            pct = 8;
          }
        }
        barEl.style.width = `${pct}%`;
        if (remBadge) {
          remBadge.textContent = absDiff <= 0.2 ? '🎉 وصلتِ للهدف!' : `متبقي ${absDiff} كجم للهدف`;
        }
        if (absDiff <= 0.2) {
          labelEl.textContent = `🎉 وصلتِ إلى وزنكِ المستهدف (${targetW} كجم)! حافظي على توازنكِ الجميل ✨`;
        } else {
          labelEl.textContent = `الوزن الحالي: ${currentWeight} كجم ← المستهدف: ${targetW} كجم (متبقي ${absDiff} كجم بخطة Planfit والثبات اللطيف ✨)`;
        }
      } else {
        barEl.style.width = '0%';
        if (remBadge) remBadge.textContent = `الهدف: ${targetW} كجم`;
        labelEl.textContent = 'حدّدي وزنكِ المستهدف وسجّلي قياس InBody لعرض شريط التقدم نحو هدفكِ 🌿';
      }
    }
  };

  // =========================================================================
  // Export Appointment to Mobile Calendar (.ics RFC 5545)
  // =========================================================================
  const escapeICS = (text) =>
    String(text || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');

  const exportAppointmentICS = (appt) => {
    if (!appt || !appt.date) return showToast('⚠️ لا يوجد تاريخ صالح لهذا الموعد');
    const dtStart = appt.date.replace(/-/g, '');
    const nextDate = new Date(appt.date + 'T00:00:00');
    nextDate.setDate(nextDate.getDate() + 1);
    const dtEnd = `${nextDate.getFullYear()}${String(nextDate.getMonth() + 1).padStart(2, '0')}${String(nextDate.getDate()).padStart(2, '0')}`;
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const prepText =
      Array.isArray(appt.prep) && appt.prep.length
        ? `التجهيزات المطلوبة: ${appt.prep.join(' • ')}`
        : 'موعد مضاف من تطبيق AuraFlow';

    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AuraFlow//Personal Dashboard//AR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:auraflow-${appt.id}@auraflow.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${escapeICS(appt.title)}`,
      `DESCRIPTION:${escapeICS(prepText)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeICS('تذكير غداً: ' + appt.title)}`,
      'END:VALARM',
      'BEGIN:VALARM',
      'TRIGGER:-PT2H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeICS('تذكير موعد اليوم: ' + appt.title)}`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = String(appt.title || 'appointment').replace(/[^\w\u0600-\u06FF-]+/g, '_').slice(0, 40);
    a.download = `AuraFlow-${safeName}-${appt.date}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`📅 تم تنزيل ملف التقويم (.ics) لموعد "${appt.title}" — افتحيه لإضافته مباشرة!`);
  };

  const renderWorkoutsCycleBanner = () => {
    const banner = $('#workoutsCycleBanner');
    if (!banner) return;
    const h = App.state.health || {};
    const cycleLen = Math.min(40, Math.max(21, Number(h.cycleLength) || 28));
    if (!h.lastPeriodDate) {
      banner.className = 'workouts-cycle-banner cycle-phase-hint mb-12';
      banner.innerHTML =
        '<span>🌸 أدخلي تاريخ آخر دورة شهرية في بطاقة تتبع الدورة لتكييف توصيات التمارين تلقائياً مع طاقة جسمكِ.</span>';
      return;
    }

    const start = new Date(h.lastPeriodDate + 'T00:00:00');
    if (isNaN(start.getTime())) {
      banner.classList.add('hidden');
      return;
    }

    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.floor((todayMid - start) / 86400000);
    if (diffDays < 0) {
      banner.classList.add('hidden');
      return;
    }

    const cycleDay = (diffDays % cycleLen) + 1;
    let phaseClass = 'cycle-phase-luteal';
    let msg = '🌿 مرحلة ما قبل الدورة: ركّزي على تمارين شد الوجه، تصحيح الحوض والأكتاف، وشرب الماء الدافئ';

    if (cycleDay >= 1 && cycleDay <= 5) {
      phaseClass = 'cycle-phase-menstrual';
      msg = '🌸 أيام الدورة: الأولوية للمشي الخفيف (15 دقيقة) وإطالة الظهر بالمنشفة بدون إجهاد عالٍ';
    } else if (cycleDay >= 6 && cycleDay <= 17) {
      phaseClass = 'cycle-phase-active';
      msg = '⚡ طاقة الجسم في ذروتها: وقت مثالي لتمارين Planfit والنحت وتحدي القوام';
    }

    banner.className = `workouts-cycle-banner ${phaseClass} mb-12`;
    banner.innerHTML = `
      <span class="workouts-cycle-day-pill">اليوم ${cycleDay} من ${cycleLen}</span>
      <span>${msg}</span>`;
  };

  const renderFitness = () => {
    const f = App.state.fitness;
    renderWorkoutsCycleBanner();
    $('#workoutsList').innerHTML = f.workouts
      .map((w) => {
        const minsMatch = String(w.name || '').match(/(\d+)\s*دقيق/);
        const defaultMins = minsMatch ? Number(minsMatch[1]) : /وجه|رقبة|إطالة/.test(w.name) ? 5 : /مشي/.test(w.name) ? 10 : 15;
        return `
      <div class="check-item ${w.done ? 'checked' : ''}">
        <div class="check-left" data-toggle-workout="${w.id}">
          <span class="custom-check">${w.done ? '✓' : ''}</span>
          <span class="check-text">${escapeHtml(w.name)}</span>
        </div>
        <div class="flex-gap" style="flex-shrink:0;">
          <button type="button" class="btn btn-sm btn-sky" data-start-workout-timer="${w.id}" data-workout-mins="${defaultMins}" title="تشغيل المؤقت العائم وملء الشاشة للتمرين">⏱️ ${defaultMins} د</button>
          <button type="button" class="btn btn-icon btn-sm" data-edit-workout="${w.id}" title="تعديل التمرين">✏️</button>
          <button type="button" class="btn btn-icon btn-sm" data-del-workout="${w.id}" title="حذف التمرين">✕</button>
        </div>
      </div>`;
      })
      .join('');

    $('#sleepHoursInput').value = f.sleepHours;
    $('#dailyStepsInput').value = f.dailySteps;

    // Back Reach Flexibility Challenge Meter
    const reachLevel = f.backReachLevel || 'start';
    const reachMeta = {
      start: { pct: 33, badge: 'بداية التمرين 🌱', msg: 'استمري على إطالة المنشفة بلطف — كل يوم خطوة أقرب للمرونة الكاملة ✨' },
      fingertips: { pct: 66, badge: 'لمس أطراف الأصابع 🤏', msg: 'تطوّر رائع في مرونة الكتف والظهر! خطوة واحدة وتصلين لراحة اليد الكاملة 💪' },
      full_palm: { pct: 100, badge: 'راحة اليد كاملة 🙌', msg: '🎉 إنجاز مرونة رائع! وصلتِ لراحة اليد كاملة خلف الظهر ✨' }
    };
    const rm = reachMeta[reachLevel] || reachMeta.start;
    if ($('#backReachBadge')) $('#backReachBadge').textContent = rm.badge;
    if ($('#backReachProgressBar')) $('#backReachProgressBar').style.width = `${rm.pct}%`;
    if ($('#backReachStatusText')) $('#backReachStatusText').textContent = rm.msg;
    $$('[data-back-reach]').forEach((b) => b.classList.toggle('active', b.dataset.backReach === reachLevel));

    if ($('#ibDate') && !$('#ibDate').value) $('#ibDate').value = todayISO();

    renderBiometrics();
    renderInbodyChart();
    renderInbodyComparison();
    renderInbodyRecordsList();
    if (typeof renderUnifiedPlansArchive === 'function') renderUnifiedPlansArchive();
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
        const costBadge =
          Number(a.cost) > 0
            ? `<span class="badge badge-gold">💰 ${Number(a.cost).toLocaleString('ar-SA')} ر.س</span>`
            : '';
        return `
      <div class="appt-item cat-${a.category} span-4" style="flex-direction:column; align-items:stretch;">
        <div class="flex-between">
          <strong>${a.category === 'guests' ? '🫖 ' : ''}${escapeHtml(a.title)}</strong>
          <span class="badge">${cd}</span>
        </div>
        <div class="flex-between mt-8">
          <div class="flex-gap" style="flex-wrap:wrap;">
            <span class="text-muted">📅 ${a.date}</span>
            ${hospBadge}
            ${costBadge}
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-sm btn-sky" data-export-ics="${a.id}" title="تنزيل ملف تقويم .ics للآيفون وجوجل">📅 أضف لتقويم الجوال</button>
            <button type="button" class="btn btn-icon btn-sm" data-edit-appt="${a.id}" title="تعديل الموعد">✏️</button>
            <button type="button" class="btn btn-sm" data-del-appt="${a.id}">حذف</button>
          </div>
        </div>
        ${prepHtml}
      </div>`;
      })
      .join('');
    renderPeriodicHealthCare();
  };

  // =========================================================================
  // Periodic Health Labs + Salon/Dental Care Budget (Synced in Health & Fitness)
  // =========================================================================
  const CARE_FREQ_OPTIONS = {
    biweekly: { label: 'كل أسبوعين', factor: 2 },
    monthly: { label: 'مرة بالشهر', factor: 1 },
    bimonthly: { label: 'كل شهرين - حسب الحاجة', factor: 0.5 },
    quarterly: { label: 'كل 3 أشهر', factor: 1 / 3 },
    semiannual: { label: 'كل 6 أشهر', factor: 1 / 6 }
  };

  const ensurePeriodicHealthCareState = () => {
    if (!App.state.health) App.state.health = defaultState().health;
    if (!Array.isArray(App.state.health.periodicLabs) || !App.state.health.periodicLabs.length) {
      App.state.health.periodicLabs = (defaultState().health.periodicLabs || []).map((x) => ({ ...x }));
    }
    if (!Array.isArray(App.state.health.periodicCareList) || !App.state.health.periodicCareList.length) {
      App.state.health.periodicCareList = (defaultState().health.periodicCareList || []).map((x) => ({ ...x }));
    }
    return {
      labs: App.state.health.periodicLabs,
      care: App.state.health.periodicCareList
    };
  };

  const shiftDateDays = (isoDate, deltaDays) => {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return todayISO();
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
    return dt.toISOString().slice(0, 10);
  };

  let pendingEventPrep = null;

  const renderPeriodicHealthCare = () => {
    const cards = $$('[data-periodic-health-card]');
    if (!cards.length) return;
    const { labs, care } = ensurePeriodicHealthCareState();

    const monthlyCareTotal = Math.round(
      care.reduce((sum, item) => {
        const price = Math.max(0, Number(item.price) || 0);
        const factor = Number(item.monthlyFactor) || (CARE_FREQ_OPTIONS[item.freqKey] && CARE_FREQ_OPTIONS[item.freqKey].factor) || 1;
        return sum + price * factor;
      }, 0)
    );

    const upcomingEventPrepCost = ((App.state.fitness && App.state.fitness.appointments) || [])
      .filter((a) => a && Number(a.cost) > 0 && daysUntil(a.date) >= 0)
      .reduce((sum, a) => sum + (Number(a.cost) || 0), 0);

    const labsHtml = labs
      .map(
        (lab) => `
      <div class="phc-item-row ${lab.done ? 'is-done' : ''}">
        <div class="phc-item-main">
          <button type="button" class="phc-check-btn ${lab.done ? 'checked' : ''}" data-toggle-plab="${escapeHtml(String(lab.id))}" title="تحديد كمكتمل">
            ${lab.done ? '✓' : ''}
          </button>
          <div class="phc-item-text">
            <strong>${escapeHtml(lab.name)}</strong>
            <span class="text-muted" style="font-size:0.76rem;">🔄 ${escapeHtml(lab.freqLabel || 'دوري')}${lab.nextDate ? ` • 📅 ${escapeHtml(lab.nextDate)}` : ''}</span>
          </div>
        </div>
        <div class="flex-gap" style="flex-wrap:wrap;">
          <input type="date" class="phc-date-mini" data-plab-date="${escapeHtml(String(lab.id))}" value="${escapeHtml(lab.nextDate || '')}" title="موعد التحليل القادم" />
          <button type="button" class="btn btn-sm btn-sky" data-schedule-plab="${escapeHtml(String(lab.id))}" title="إدراج في جدول المواعيد">📅 للمواعيد</button>
          <button type="button" class="btn btn-sm" style="padding:3px 7px;" data-del-plab="${escapeHtml(String(lab.id))}" title="حذف">✕</button>
        </div>
      </div>`
      )
      .join('');

    const careHtml = care
      .map(
        (item) => `
      <div class="phc-item-row">
        <div class="phc-item-main">
          <div class="phc-item-text">
            <strong>${escapeHtml(item.name)}</strong>
            <span class="text-muted" style="font-size:0.76rem;">🔄 ${escapeHtml(item.freqLabel || '')}</span>
          </div>
        </div>
        <div class="flex-gap" style="flex-wrap:wrap;">
          <label class="phc-price-wrap" title="السعر بالريال السعودي">
            <input type="number" class="phc-price-input" min="0" max="5000" step="10" data-pcare-price="${escapeHtml(String(item.id))}" value="${Number(item.price) || 0}" />
            <span class="text-muted" style="font-size:0.76rem;">ر.س</span>
          </label>
          <button type="button" class="btn btn-sm btn-peach" data-schedule-pcare="${escapeHtml(String(item.id))}" title="جدولة موعد عناية في جدول المواعيد">📅 جدولة</button>
          <button type="button" class="btn btn-sm" style="padding:3px 7px;" data-del-pcare="${escapeHtml(String(item.id))}" title="حذف">✕</button>
        </div>
      </div>`
      )
      .join('');

    const html = `
      <div class="card-head">
        <div class="card-title-wrap">
          <div class="phc-emblem">🩺</div>
          <div>
            <h2 class="card-title">🩺💅 التحليل الدوري الصحي والعناية الدورية (المشغل والأسنان)</h2>
            <p class="card-sub">متابعة تحاليلكِ الصحية الدورية + خدمات العناية بالأسعار ومدمجة مباشرة مع جدول المواعيد</p>
          </div>
        </div>
        <div class="flex-gap" style="flex-wrap:wrap;">
          <span class="badge badge-gold">💰 الميزانية الشهرية التقديرية: ${monthlyCareTotal.toLocaleString('ar-SA')} ر.س/شهر</span>
          ${upcomingEventPrepCost > 0 ? `<span class="badge badge-peach">✨ تجهيزات مناسبات قادمة: ${upcomingEventPrepCost.toLocaleString('ar-SA')} ر.س</span>` : ''}
        </div>
      </div>

      <div class="phc-two-col">
        <!-- Part A: Periodic Health Labs -->
        <div class="glass-card-inner phc-panel">
          <div class="flex-between mb-10">
            <strong>🩺 أ. التحاليل الصحية الدورية</strong>
            <span class="badge badge-sky">${labs.length} متابعات</span>
          </div>
          <div class="phc-list mb-10">${labsHtml}</div>
          <div class="phc-add-row">
            <input type="text" data-new-plab-name placeholder="إضافة تحليل أو فحص دوري..." />
            <input type="text" data-new-plab-freq placeholder="التكرار (مثلاً: كل 6 أشهر)" style="max-width:145px;" />
            <button type="button" class="btn btn-sm btn-mint" data-add-plab>+ إضافة</button>
          </div>
        </div>

        <!-- Part B: Periodic Care List with SAR Prices -->
        <div class="glass-card-inner phc-panel">
          <div class="flex-between mb-10" style="flex-wrap:wrap; gap:6px;">
            <strong>💅 ب. العناية الدورية بالأسعار (مدمجة بالمواعيد)</strong>
            <span class="badge badge-gold">≈ ${monthlyCareTotal.toLocaleString('ar-SA')} ر.س/شهر</span>
          </div>
          <div class="phc-list mb-10">${careHtml}</div>
          <div class="phc-add-row">
            <input type="text" data-new-pcare-name placeholder="خدمة عناية (مثلاً: تشقير، حمام مغربي)..." />
            <input type="number" data-new-pcare-price min="0" max="5000" placeholder="السعر ر.س" style="max-width:95px;" />
            <select data-new-pcare-freq style="max-width:130px;">
              <option value="biweekly">كل أسبوعين</option>
              <option value="monthly" selected>مرة بالشهر</option>
              <option value="bimonthly">كل شهرين</option>
              <option value="quarterly">كل 3 أشهر</option>
              <option value="semiannual">كل 6 أشهر</option>
            </select>
            <button type="button" class="btn btn-sm btn-gold" data-add-pcare>+ إضافة</button>
          </div>
        </div>
      </div>
    `;

    cards.forEach((card) => {
      card.innerHTML = html;
    });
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
    const w = App.state.wardrobe || { outfits: [], shoppingRenewals: [], closetAudit: [], weekendBag: [] };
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
              const uKey = getUrticariaSafetyKey(item.urticariaSafety, 'gentle');
              const uMeta = URTICARIA_SAFETY_META[uKey];
              return `
          <div class="shop-renew-card ${item.purchased ? 'purchased' : ''} ${isDueSoon ? 'due-soon' : ''} span-6">
            <div class="flex-between" style="flex-wrap:wrap; gap:6px;">
              <span class="badge badge-plum">${getShopRenewIcon(item.category)} ${escapeHtml(item.category)}</span>
              <div class="flex-gap">
                <button type="button" class="badge ${uMeta.badgeClass} urticaria-badge-btn" data-shoprenew-cycle-urticaria="${item.id}" title="اضغطي لتغيير مستوى أمان الأرتيكاريا">${uMeta.label}</button>
                <span class="badge ${item.purchased ? 'badge-mint' : isDueSoon ? 'badge-gold' : ''}">${cdText}</span>
              </div>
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
    const items = (App.state.inspirations || []).filter((i) => filterVal === 'all' || i.category === filterVal);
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
      const spots = App.state.spots || [];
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
    const sb = App.state.supabaseConfig || {};
    const prof = App.state.profile || {};
    const hasPin = App.isPrivacyPinConfigured
      ? App.isPrivacyPinConfigured(App.state.privacyPin)
      : /^\d{4}$/.test(String(App.state.privacyPin || ''));
    const archiveCount = Array.isArray(App.state.dailyArchive) ? App.state.dailyArchive.length : 0;
    const statusText =
      st.mode === 'connected'
        ? 'متصل بسحابة Supabase ☁️'
        : st.mode === 'configured'
        ? 'تم حفظ إعدادات السحابة (جاهز للتفعيل) ☁️'
        : 'حفظ محلي نشط + مزامنة سحابية جاهزة ✅';
    $('#syncStatusSummary').innerHTML = `
      <div class="flex-between mb-8"><strong>الحالة:</strong><span class="badge badge-mint">${statusText}</span></div>
      <div class="text-muted">معرّف الجهاز: <code>${escapeHtml(st.deviceId)}</code> • الإصدار: v${st.schemaVersion} • الأرشيف اليومي: ${archiveCount} يوم</div>
      <div class="text-muted mt-8">آخر حفظ محلي: ${st.lastLocalSave ? new Date(st.lastLocalSave).toLocaleString('ar-SA') : 'الآن'}</div>
      <div class="text-muted mt-8">آخر مزامنة سحابية: ${st.lastCloudSync ? new Date(st.lastCloudSync).toLocaleString('ar-SA') : 'لم تتم بعد'}</div>
      ${st.lastCloudError ? `<div class="text-muted mt-8" style="color:var(--accent-rose);">ملاحظة سحابية: ${escapeHtml(st.lastCloudError)}</div>` : ''}
    `;
    if ($('#cloudSyncKeyInput') && window.AuraSync && typeof window.AuraSync.getCloudSyncKey === 'function') {
      $('#cloudSyncKeyInput').value = window.AuraSync.getCloudSyncKey();
    }
    if ($('#firebaseProjectIdInput')) $('#firebaseProjectIdInput').value = cfg.projectId || '';
    if ($('#firebaseApiKeyInput')) $('#firebaseApiKeyInput').value = cfg.apiKey || '';
    if ($('#supabaseUrlInput')) $('#supabaseUrlInput').value = sb.url || '';
    if ($('#supabaseAnonKeyInput')) $('#supabaseAnonKeyInput').value = sb.anonKey || '';
    if ($('#supabaseSecretInput')) $('#supabaseSecretInput').value = sb.secret || '';
    if ($('#syncProfileBirthDateInput')) $('#syncProfileBirthDateInput').value = prof.birthDate || '';
    if ($('#syncProfileHeightInput')) $('#syncProfileHeightInput').value = prof.heightCm || '';
    if ($('#syncProfileTargetWeightInput')) $('#syncProfileTargetWeightInput').value = prof.targetWeight || '';

    // Privacy PIN & Master Password UI state
    if ($('#privacyPinStatusBadge')) {
      $('#privacyPinStatusBadge').textContent = hasPin ? '🔒 مفعّل (4 أرقام)' : '🔓 غير مفعّل';
      $('#privacyPinStatusBadge').className = `badge ${hasPin ? 'badge-mint' : 'badge-sky'}`;
    }
    if ($('#privacyPinInput')) $('#privacyPinInput').value = '';
    if ($('#disablePrivacyPinBtn')) $('#disablePrivacyPinBtn').classList.toggle('hidden', !hasPin);
    if ($('#lockAppNowBtn')) $('#lockAppNowBtn').classList.toggle('hidden', !hasPin);

    const hasMaster = App.isMasterPasswordConfigured ? App.isMasterPasswordConfigured(App.state.masterPasswordHash) : Boolean(App.state.masterPasswordHash);
    if ($('#masterPasswordStatusBadge')) {
      $('#masterPasswordStatusBadge').textContent = hasMaster ? '🔑 معيّنة (SHA-256)' : 'غير معيّنة';
      $('#masterPasswordStatusBadge').className = `badge ${hasMaster ? 'badge-mint' : 'badge-sky'}`;
    }
    if ($('#masterPasswordInput')) $('#masterPasswordInput').value = '';

    // Auto-Snapshots List (Last 5 Local Protection Snapshots)
    const snapListEl = $('#autoSnapshotsList');
    if (snapListEl) {
      const snaps =
        window.AuraSync && typeof window.AuraSync.getSnapshots === 'function'
          ? window.AuraSync.getSnapshots()
          : [];
      if (!snaps.length) {
        snapListEl.innerHTML =
          '<div class="text-muted" style="font-size:0.8rem;">لا توجد لقطات تلقائية محفوظة بعد — ستُحفظ أول لقطة تلقائياً أو اضغطي "📸 حفظ لقطة الآن".</div>';
      } else {
        snapListEl.innerHTML = snaps
          .map((snap) => {
            let formatted = snap.timestamp;
            try {
              formatted = new Date(snap.timestamp).toLocaleString('ar-SA', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });
            } catch {}
            return `
              <div class="check-item" style="justify-content:space-between; gap:8px; padding:8px 10px;">
                <div style="min-width:0;">
                  <div style="font-weight:700; font-size:0.84rem;">🕰️ ${escapeHtml(formatted)}</div>
                  <div class="text-muted" style="font-size:0.75rem;">${escapeHtml(snap.reason || 'لقطة تلقائية')} • أرشيف: ${Number(snap.archiveCount) || 0} يوم</div>
                </div>
                <button type="button" class="btn btn-sm btn-gold" data-restore-snapshot="${escapeHtml(snap.id)}" style="flex:0 0 auto;">↩️ استعادة</button>
              </div>
            `;
          })
          .join('');
      }
    }
  };


  // =========================================================================
  // Supabase Daily Health Sync & INCI Beauty Inbox Sync (No Hardcoded Keys)
  // =========================================================================
  const DEFAULT_SUPABASE_URL = '';
  const DEFAULT_SUPABASE_KEY = '';

  const getSupabaseEndpoint = (tableName = 'daily_health') => {
    const cfg = App.state.supabaseConfig || {};
    const rawUrl = String(cfg.url || DEFAULT_SUPABASE_URL).trim().replace(/\/+$/, '');
    const baseOrigin = rawUrl.includes('/rest/v1/') ? rawUrl.split('/rest/v1/')[0] : rawUrl;
    const key = String(cfg.anonKey || DEFAULT_SUPABASE_KEY).trim();
    const secret = String(cfg.secret || '').trim();
    if (!baseOrigin || !key) return null;
    const endpoint = `${baseOrigin}/rest/v1/${tableName}`;
    return { endpoint, baseOrigin, key, secret };
  };

  const fetchHealthFromSupabase = async (manual = false) => {
    const syncBtns = [$('#syncHealthSupabaseBtn'), $('#qaSyncHealthBtn'), $('#overviewSyncHealthBtn'), $('#refreshWeeklyChartBtn')].filter(Boolean);
    const ep = getSupabaseEndpoint('daily_health');
    if (!ep) {
      if (manual) showToast('⚙️ يرجى إدخال رابط ومفتاح Supabase في الإعدادات أولاً.');
      return;
    }
    if (manual) {
      syncBtns.forEach((b) => {
        b.disabled = true;
      });
    }
    try {
      const { endpoint, key, secret } = ep;
      const url = `${endpoint}?select=date,steps,sleep_hours,water_ml&order=date.desc&limit=7`;
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'x-auraflow-secret': secret || '',
          Accept: 'application/json'
        }
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        // Store chronological (oldest -> newest) 7-day history
        App.state.fitness.healthHistory = [...rows]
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
            App.state.fitness.dailySteps = steps;
            updatedToday = true;
          }
          if (!Number.isNaN(sleepHours) && sleepHours > 0) {
            App.state.fitness.sleepHours = sleepHours;
            updatedToday = true;
          }
          if (!Number.isNaN(waterMl) && waterMl > 0) {
            App.state.kitchen.waterMl = waterMl;
            updatedToday = true;
          }
        }

        saveState();
        renderAll();

        if (manual) {
          if (updatedToday) {
            showToast(
              `✅ تمت مزامنة صحتكِ (آخر ${App.state.fitness.healthHistory.length} أيام) — الخطوات: ${App.state.fitness.dailySteps} 👟 | النوم: ${App.state.fitness.sleepHours} س 🌙 | الماء: ${App.state.kitchen.waterMl} مل 💧`
            );
          } else {
            showToast(`✅ تم تحديث الرسم البياني لآخر ${App.state.fitness.healthHistory.length} أيام (لا توجد أرقام لليوم بعد).`);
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
  // INCI Beauty Two-Way Sync (Copy Urticaria Triggers + Supabase `inci_inbox`)
  // =========================================================================
  const copyUrticariaTriggersToClipboard = async () => {
    const sp = ensureSkincareProtocol();
    const urtTriggers = Array.isArray(sp.urticariaTriggers) && sp.urticariaTriggers.length
      ? sp.urticariaTriggers
      : DEFAULT_URTICARIA_TRIGGERS;
    const eczTriggers = Array.isArray(sp.eczemaTriggers) && sp.eczemaTriggers.length
      ? sp.eczemaTriggers
      : DEFAULT_ECZEMA_TRIGGERS;
    const text =
      `🚨 مهيّجات الأرتيكاريا:\n- ${urtTriggers.join('\n- ')}\n\n` +
      `🩹 مهيّجات الإكزيما:\n- ${eczTriggers.join('\n- ')}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(`📋 تم نسخ مهيّجات الأرتيكاريا (${urtTriggers.length}) والإكزيما (${eczTriggers.length}) للحافظة ✨`);
    } catch {
      showToast('⚠️ تعذّر النسخ التلقائي للحافظة.');
    }
  };

  const fetchInciInboxFromSupabase = async (manual = false) => {
    const fetchBtns = $$('[data-inci-fetch-btn]');
    const ep = getSupabaseEndpoint('inci_inbox');
    if (!ep) {
      if (manual) showToast('⚙️ يرجى إعداد رابط ومفتاح Supabase من الإعدادات أولاً.');
      return { ok: false, count: 0 };
    }
    if (manual) {
      fetchBtns.forEach((b) => {
        b.disabled = true;
      });
    }
    try {
      const { endpoint, key, secret } = ep;
      const headers = {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'x-auraflow-secret': secret || '',
        Accept: 'application/json'
      };
      const res = await fetch(`${endpoint}?processed=eq.false&select=*`, {
        method: 'GET',
        cache: 'no-store',
        headers
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        if (manual) showToast('ℹ️ لا توجد منتجات جديدة واردة من INCI Beauty حالياً.');
        return { ok: true, count: 0 };
      }

      if (!App.state.kitchen) App.state.kitchen = {};
      if (!Array.isArray(App.state.kitchen.groceries)) App.state.kitchen.groceries = [];
      const sp = ensureSkincareProtocol();

      let importedCount = 0;
      for (const row of rows) {
        if (!row) continue;
        const productName = String(row.product_name || row.name || row.title || 'منتج من INCI Beauty').trim();
        const productUrl = String(row.product_url || row.url || row.link || '').trim();
        const rawIngredients = String(row.ingredients || row.notes || '').trim();
        const dest = String(row.destination || 'inbox').trim().toLowerCase();
        const rawSafety = String(row.safety || 'auto').trim().toLowerCase();
        const detectedTreat = detectProductTreatmentCategory(`${productName} ${rawIngredients}`);
        const detectedAreas = detectProductTargetAreas(`${productName} ${rawIngredients}`);

        if (dest === 'inbox' || rawSafety === 'auto' || !rawSafety) {
          const alreadyPending = sp.inciInboxPending.some(
            (x) => String(x && x.name || '').trim().toLowerCase() === productName.toLowerCase()
          );
          if (!alreadyPending) {
            sp.inciInboxPending.unshift({
              id: `inbox-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: productName,
              url: productUrl,
              ingredients: rawIngredients,
              treatmentCategory: detectedTreat,
              targetAreas: detectedAreas,
              date: todayISO()
            });
          }
          showToast(`📥 وصل "${productName}" لصندوق مراجعة INCI Beauty ✨`);
        } else {
          const safetyVal = normalizeSkinSafetyKey(rawSafety) || 'safe_both';
          const safetyMeta = URTICARIA_SAFETY_META[safetyVal] || URTICARIA_SAFETY_META.safe_both;

          if (safetyVal === 'avoid') {
            const exists = sp.avoidedProducts.some(
              (ap) => String(ap && ap.name || '').trim().toLowerCase() === productName.toLowerCase()
            );
            if (!exists) {
              sp.avoidedProducts.unshift({
                id: `avoid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: productName,
                reason: String(row.reason || rawIngredients || 'غير مناسب للأرتيكاريا ولا الإكزيما (INCI Beauty)'),
                source: 'inci_beauty',
                date: todayISO()
              });
            }
            showToast(`🚫 تم حفظ ${productName} في قائمة المنتجات المرفوضة (لا يناسب الأرتيكاريا ولا الإكزيما)`);
          } else {
            const statusVal =
              dest === 'grocery' || dest === 'wishlist'
                ? 'wishlist'
                : dest === 'recommended'
                ? 'recommended'
                : 'owned';
            const defaultPlanId =
              (sp.plans && sp.plans[0] && sp.plans[0].id) || 'plan-facehands';
            sp.products.unshift({
              id: `inci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: productName,
              type: String(row.type || 'عناية INCI 🧴'),
              planId: String(row.plan_id || defaultPlanId),
              ingredient: String(row.ingredient || 'gentle'),
              timing: String(row.timing || 'evening'),
              status: statusVal,
              recommendedFor: String(row.recommended_for || ''),
              treatmentCategory: detectedTreat,
              targetAreas: detectedAreas,
              url: productUrl,
              urticariaSafety: safetyVal,
              safety: safetyVal,
              source: 'inci_beauty',
              appliedDates: []
            });
            showToast(`✨ تم استلام ${productName} (${SKINCARE_STATUS_META[statusVal].label}) — ${safetyMeta.label}`);
          }
        }

        if (row.id !== undefined && row.id !== null) {
          try {
            await fetch(`${endpoint}?id=eq.${encodeURIComponent(row.id)}`, {
              method: 'PATCH',
              headers: {
                ...headers,
                'Content-Type': 'application/json',
                Prefer: 'return=minimal'
              },
              body: JSON.stringify({ processed: true })
            });
          } catch (patchErr) {
            console.warn('INCI inbox PATCH error:', patchErr);
          }
        }

        importedCount += 1;
      }

      if (importedCount > 0) {
        saveState();
        renderSkincareProtocol();
        if (App.renderShopping) App.renderShopping();
        if (App.renderShoppingHub) App.renderShoppingHub();
        if (App.renderKitchen) App.renderKitchen();
      }
      return { ok: true, count: importedCount };
    } catch (err) {
      console.warn('INCI inbox sync error:', err);
      if (manual) showToast('⚠️ تعذّر جلب منتجات INCI Beauty من Supabase — تحققي من الاتصال ورمز الحماية.');
      return { ok: false, count: 0 };
    } finally {
      if (manual) {
        fetchBtns.forEach((b) => {
          b.disabled = false;
        });
      }
    }
  };


  const bindHealthLifestyleEvents = () => {
    // Wardrobe: Weekend Bag
    if ($('#addWeekendBagBtn')) {
      $('#addWeekendBagBtn').addEventListener('click', () => {
        const text = $('#weekendBagInput').value.trim();
        if (!text) return;
        App.state.wardrobe.weekendBag = App.state.wardrobe.weekendBag || [];
        App.state.wardrobe.weekendBag.push({ id: 'wb-' + Date.now(), text, done: false });
        $('#weekendBagInput').value = '';
        saveState();
        renderWardrobe();
        showToast('🧳 تمت الإضافة لحقيبة الويكند!');
      });
    }
    if ($('#resetWeekendBagBtn')) {
      $('#resetWeekendBagBtn').addEventListener('click', () => {
        (App.state.wardrobe.weekendBag || []).forEach((b) => (b.done = false));
        saveState();
        renderWardrobe();
        showToast('🔄 تم تصفير حقيبة الويكند وجاهزة للرحلة القادمة!');
      });
    }

    // Health: Cycle, Mood, Supplements, Renewals
    $('#lastPeriodDate').addEventListener('change', (e) => {
      App.state.health.lastPeriodDate = e.target.value;
      saveState();
      renderHealth();
      renderFitness();
    });
    $('#cycleLengthInput').addEventListener('change', (e) => {
      App.state.health.cycleLength = Math.min(40, Math.max(21, Number(e.target.value) || 28));
      saveState();
      renderHealth();
      renderFitness();
    });

    if ($('#cyclePrevMonthBtn')) {
      $('#cyclePrevMonthBtn').addEventListener('click', () => {
        cycleViewMonth -= 1;
        if (cycleViewMonth < 0) {
          cycleViewMonth = 11;
          cycleViewYear -= 1;
        }
        renderHealth();
      });
    }
    if ($('#cycleNextMonthBtn')) {
      $('#cycleNextMonthBtn').addEventListener('click', () => {
        cycleViewMonth += 1;
        if (cycleViewMonth > 11) {
          cycleViewMonth = 0;
          cycleViewYear += 1;
        }
        renderHealth();
      });
    }

    // v57: Cycle / Planning / Pregnant Mode Switcher + Optional Pre-Open Baby Box
    if ($('#cycleModeSwitcher')) {
      $('#cycleModeSwitcher').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cycle-mode]');
        if (!btn) return;
        const mode = btn.dataset.cycleMode;
        if (!['cycle', 'planning', 'pregnant'].includes(mode)) return;
        ensureBabyFoundBoxState();
        App.state.health.cycleMode = mode;
        saveState();
        renderHealth();
        if (App.renderHouseholdBudget) App.renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        if (mode === 'pregnant') {
          burstSparkles(e.clientX, e.clientY);
          showToast('🤰🤍 ألف مبروك بإذن الله! تم تفعيل وضع الحمل وإظهار صندوق البيبي وحصالته تلقائياً ✨');
        } else if (mode === 'planning') {
          showToast('✨ تم التحويل إلى وضع التخطيط للحمل');
        } else {
          showToast('🌸 تم التحويل إلى وضع متابعة الدورة');
        }
      });
    }

    if ($('#babyBoxPreOpenRow')) {
      $('#babyBoxPreOpenRow').addEventListener('click', (e) => {
        const btn = e.target.closest('#toggleBabyBoxPreOpenBtn');
        if (!btn) return;
        const box = ensureBabyFoundBoxState();
        box.forceShowBox = !box.forceShowBox;
        saveState();
        renderHealth();
        if (App.renderHouseholdBudget) App.renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        if (box.forceShowBox) {
          burstSparkles(e.clientX, e.clientY);
          showToast('🍼🤍 تم فتح صندوق التهيئة المسبق (Baby Found Box) وربط حصالته في ماليتي');
        } else {
          showToast('🔒 تم إخفاء صندوق التهيئة المسبق — سيبقى محفوظاً ويظهر تلقائياً عند تفعيل وضع الحمل 🤍');
        }
      });
    }

    // v57: Baby Found Box Events
    const syncBabyBoxViews = () => {
      renderBabyFoundBox();
      if (App.renderHouseholdBudget) App.renderHouseholdBudget();
      if (App.renderCollapsedCards) App.renderCollapsedCards();
    };

    const babyCard = $('#babyFoundBoxCard');
    if (babyCard) {
      babyCard.addEventListener('click', (e) => {
        const box = ensureBabyFoundBoxState();

        const tabBtn = e.target.closest('[data-baby-tab]');
        if (tabBtn) {
          babyBoxActiveTab = tabBtn.dataset.babyTab || 'items';
          renderBabyFoundBox();
          return;
        }

        const stageBtn = e.target.closest('[data-baby-stage]');
        if (stageBtn) {
          babyBoxStageFilter = stageBtn.dataset.babyStage || 'all';
          renderBabyFoundBox();
          return;
        }

        if (e.target.closest('#addBabyItemBtn')) {
          const title = ($('#babyItemTitleInput') && $('#babyItemTitleInput').value.trim()) || '';
          if (!title) return showToast('اكتبي اسم الغرض أولاً 🍼');
          const stage = ($('#babyItemStageSelect') && $('#babyItemStageSelect').value) || 'neutral_box';
          const cost = Math.max(0, Number($('#babyItemCostInput') && $('#babyItemCostInput').value) || 0);
          const note = ($('#babyItemNoteInput') && $('#babyItemNoteInput').value.trim()) || '';
          box.items.unshift({
            id: 'bf-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
            title,
            stage,
            purchased: false,
            cost,
            note
          });
          if ($('#babyItemTitleInput')) $('#babyItemTitleInput').value = '';
          if ($('#babyItemCostInput')) $('#babyItemCostInput').value = '';
          if ($('#babyItemNoteInput')) $('#babyItemNoteInput').value = '';
          saveState();
          syncBabyBoxViews();
          burstSparkles(e.clientX, e.clientY);
          showToast('🍼 تمت إضافة الغرض إلى صندوق البيبي ✨');
          return;
        }

        const toggleBtn = e.target.closest('[data-baby-item-toggle]');
        if (toggleBtn) {
          const item = box.items.find((it) => String(it.id) === String(toggleBtn.dataset.babyItemToggle));
          if (item) {
            item.purchased = !item.purchased;
            if (item.purchased) burstSparkles(e.clientX, e.clientY);
            saveState();
            syncBabyBoxViews();
          }
          return;
        }

        const groceryBtn = e.target.closest('[data-baby-item-grocery]');
        if (groceryBtn) {
          const item = box.items.find((it) => String(it.id) === String(groceryBtn.dataset.babyItemGrocery));
          if (item && addToGroceries) {
            addToGroceries(`${item.title} (صندوق البيبي 🍼)`, 'mine');
          }
          return;
        }

        const delItemBtn = e.target.closest('[data-baby-item-del]');
        if (delItemBtn) {
          const idx = box.items.findIndex((it) => String(it.id) === String(delItemBtn.dataset.babyItemDel));
          if (idx >= 0) {
            const [removed] = box.items.splice(idx, 1);
            saveState();
            syncBabyBoxViews();
            showToast(`🗑️ تم حذف "${removed.title}" من صندوق البيبي`, {
              onUndo: () => {
                box.items.splice(idx, 0, removed);
                saveState();
                syncBabyBoxViews();
              }
            });
          }
          return;
        }

        if (e.target.closest('#addBabyBoyNameBtn')) {
          const val = ($('#babyBoyNameInput') && $('#babyBoyNameInput').value.trim()) || '';
          if (!val) return showToast('اكتبي اسماً مقترحاً أولاً 👦');
          if (!box.suggestedNames.boys.includes(val)) box.suggestedNames.boys.push(val);
          if ($('#babyBoyNameInput')) $('#babyBoyNameInput').value = '';
          saveState();
          renderBabyFoundBox();
          burstSparkles(e.clientX, e.clientY);
          showToast(`👦 تمت إضافة اسم "${val}" لقائمة أسماء الأولاد`);
          return;
        }

        if (e.target.closest('#addBabyGirlNameBtn')) {
          const val = ($('#babyGirlNameInput') && $('#babyGirlNameInput').value.trim()) || '';
          if (!val) return showToast('اكتبي اسماً مقترحاً أولاً 👧');
          if (!box.suggestedNames.girls.includes(val)) box.suggestedNames.girls.push(val);
          if ($('#babyGirlNameInput')) $('#babyGirlNameInput').value = '';
          saveState();
          renderBabyFoundBox();
          burstSparkles(e.clientX, e.clientY);
          showToast(`👧 تمت إضافة اسم "${val}" لقائمة أسماء البنات`);
          return;
        }

        const delNameBtn = e.target.closest('[data-baby-del-name]');
        if (delNameBtn) {
          const [groupKey, idxStr] = String(delNameBtn.dataset.babyDelName || '').split(':');
          const idx = Number(idxStr);
          if ((groupKey === 'boys' || groupKey === 'girls') && idx >= 0 && idx < box.suggestedNames[groupKey].length) {
            box.suggestedNames[groupKey].splice(idx, 1);
            saveState();
            renderBabyFoundBox();
          }
          return;
        }

        if (e.target.closest('#saveBabyNamesNotesBtn')) {
          box.suggestedNames.notes = ($('#babyNamesNotesInput') && $('#babyNamesNotesInput').value) || '';
          saveState();
          showToast('💾 تم حفظ ملاحظات الأسماء المقترحة 🤍');
          return;
        }

        if (e.target.closest('#addBabyKeepsakeBtn')) {
          const text = ($('#babyKeepsakeInput') && $('#babyKeepsakeInput').value.trim()) || '';
          if (!text) return showToast('اكتبي خاطرة أو دعوة أولاً 💌');
          box.keepsakeNotes.unshift({
            id: 'ks-' + Date.now(),
            text,
            date: todayISO()
          });
          if ($('#babyKeepsakeInput')) $('#babyKeepsakeInput').value = '';
          saveState();
          renderBabyFoundBox();
          burstSparkles(e.clientX, e.clientY);
          showToast('💌 تم حفظ الخاطرة في كبسولة الذكريات 🤍');
          return;
        }

        const delKeepsakeBtn = e.target.closest('[data-baby-del-keepsake]');
        if (delKeepsakeBtn) {
          const idx = box.keepsakeNotes.findIndex((k) => String(k.id) === String(delKeepsakeBtn.dataset.babyDelKeepsake));
          if (idx >= 0) {
            const [removed] = box.keepsakeNotes.splice(idx, 1);
            saveState();
            renderBabyFoundBox();
            showToast('🗑️ تم حذف الخاطرة', {
              onUndo: () => {
                box.keepsakeNotes.splice(idx, 0, removed);
                saveState();
                renderBabyFoundBox();
              }
            });
          }
          return;
        }

        if (e.target.closest('#saveBabySavingsGoalBtn')) {
          const nextGoal = Math.max(0, Number($('#babySavingsGoalInput') && $('#babySavingsGoalInput').value) || 0);
          box.savingsGoal = nextGoal;
          saveState();
          syncBabyBoxViews();
          showToast(`🎯 تم تحديث هدف حصالة صندوق البيبي إلى ${nextGoal.toLocaleString('ar-SA')} ر.س`);
          return;
        }

        const quickSaveBtn = e.target.closest('[data-baby-add-save]');
        if (quickSaveBtn) {
          const addAmt = Math.max(0, Number(quickSaveBtn.dataset.babyAddSave) || 0);
          if (addAmt <= 0) return;
          const prevSaved = Math.max(0, Number(box.savedAmount) || 0);
          box.savedAmount = prevSaved + addAmt;
          saveState();
          syncBabyBoxViews();
          burstSparkles(e.clientX, e.clientY);
          showToast(`🍼💰 تم إيداع +${addAmt.toLocaleString('ar-SA')} ر.س في حصالة صندوق البيبي ✨`, {
            onUndo: () => {
              box.savedAmount = prevSaved;
              saveState();
              syncBabyBoxViews();
            }
          });
          return;
        }

        if (e.target.closest('#addBabyCustomSaveBtn')) {
          const addAmt = Math.max(0, Number($('#babyCustomSaveInput') && $('#babyCustomSaveInput').value) || 0);
          if (addAmt <= 0) return showToast('أدخلي مبلغاً صحيحاً للإيداع 💰');
          const prevSaved = Math.max(0, Number(box.savedAmount) || 0);
          box.savedAmount = prevSaved + addAmt;
          if ($('#babyCustomSaveInput')) $('#babyCustomSaveInput').value = '';
          saveState();
          syncBabyBoxViews();
          burstSparkles(e.clientX, e.clientY);
          showToast(`🍼💰 تم إيداع +${addAmt.toLocaleString('ar-SA')} ر.س في حصالة صندوق البيبي ✨`, {
            onUndo: () => {
              box.savedAmount = prevSaved;
              saveState();
              syncBabyBoxViews();
            }
          });
        }
      });
    }

    // Add New Workout
    if ($('#addWorkoutBtn')) {
      $('#addWorkoutBtn').addEventListener('click', (e) => {
        const name = ($('#newWorkoutInput') && $('#newWorkoutInput').value.trim()) || '';
        if (!name) return showToast('اكتبي اسم التمرين أولاً 💪');
        if (!Array.isArray(App.state.fitness.workouts)) App.state.fitness.workouts = [];
        App.state.fitness.workouts.push({
          id: 'w-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          name,
          done: false
        });
        if ($('#newWorkoutInput')) $('#newWorkoutInput').value = '';
        saveState();
        renderFitness();
        burstSparkles(e.clientX, e.clientY);
        showToast('💪 تمت إضافة التمرين بنجاح ✨');
      });
    }

    let editingMoodDay = null;
    $$('.mood-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!editingMoodDay) return;
        const mood = btn.dataset.mood;
        if (!mood) delete App.state.health.moodsByDay[editingMoodDay];
        else App.state.health.moodsByDay[editingMoodDay] = mood;
        saveState();
        closeModal('moodModal');
        renderHealth();
      });
    });

    $('#addSuppBtn').addEventListener('click', () => {
      const name = $('#suppNameInput').value.trim();
      if (!name) return;
      App.state.health.supplements.push({ id: Date.now(), name, timing: $('#suppTimeSelect').value, done: false });
      $('#suppNameInput').value = '';
      saveState();
      renderHealth();
    });

    $('#addRenewalBtn').addEventListener('click', () => {
      const name = $('#renewalNameInput').value.trim();
      const cycleDays = Math.max(1, Number($('#renewalDaysInput').value) || 30);
      if (!name) return;
      App.state.health.renewals.push({ id: Date.now(), name, cycleDays, lastRenewed: todayISO() });
      $('#renewalNameInput').value = '';
      saveState();
      renderHealth();
    });

    // Fitness: Sleep, Steps, InBody, Appointments
    $('#sleepHoursInput').addEventListener('change', (e) => {
      App.state.fitness.sleepHours = Number(e.target.value) || 0;
      saveState();
    });
    $('#dailyStepsInput').addEventListener('change', (e) => {
      App.state.fitness.dailySteps = Number(e.target.value) || 0;
      saveState();
    });
    $('#inbodyMetricSelect').addEventListener('change', renderInbodyChart);

    // Auto-calculate BMI when weight changes
    if ($('#ibWeight')) {
      $('#ibWeight').addEventListener('input', () => {
        const autoBmi = computeAutoBmi($('#ibWeight').value);
        if (autoBmi && $('#ibBmi')) $('#ibBmi').value = autoBmi;
      });
    }

    // Back Reach Flexibility Challenge Meter clicks
    $$('[data-back-reach]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const lvl = btn.dataset.backReach;
        App.state.fitness.backReachLevel = lvl;
        saveState();
        if (lvl === 'fingertips' || lvl === 'full_palm') burstSparkles(e.clientX, e.clientY);
        renderFitness();
        showToast(lvl === 'full_palm' ? '🙌🎉 مبروك! وصلتِ لراحة اليد كاملة في تحدي مرونة الظهر!' : '🧘‍♀️ تم تحديث مستوى مرونة الوصول للظهر!');
      });
    });

    // Smart InBody Text Parser Toggle & Run
    if ($('#toggleInbodyParserBtn')) {
      $('#toggleInbodyParserBtn').addEventListener('click', () => {
        const panel = $('#inbodyParserPanel');
        if (panel) panel.classList.toggle('hidden');
      });
    }
    if ($('#clearInbodyParserBtn')) {
      $('#clearInbodyParserBtn').addEventListener('click', () => {
        if ($('#inbodyRawTextInput')) $('#inbodyRawTextInput').value = '';
      });
    }
    if ($('#parseInbodyTextBtn')) {
      $('#parseInbodyTextBtn').addEventListener('click', (e) => {
        const raw = $('#inbodyRawTextInput') ? $('#inbodyRawTextInput').value.trim() : '';
        if (!raw) return showToast('الصقي نص فحص InBody أولاً لتعبئة الخانات تلقائياً ✨');
        const parsed = parseInbodyText(raw);
        let filled = 0;

        if (parsed.date && $('#ibDate')) {
          $('#ibDate').value = parsed.date;
          filled++;
        }
        const detailKeys = new Set([
          'bodyWater', 'protein', 'minerals', 'ecwRatio', 'tdee', 'bioAge',
          'totalScore', 'vfa', 'whr', 'smi', 'ffmi', 'waistCm', 'thighCm', 'calfCm'
        ]);
        let hasDetails = false;

        INBODY_NUMERIC_FIELD_MAP.forEach(([key, sel]) => {
          if (parsed[key] !== undefined && parsed[key] !== null && $(sel)) {
            $(sel).value = parsed[key];
            filled++;
            if (detailKeys.has(key)) hasDetails = true;
          }
        });

        INBODY_SEG_FIELD_MAP.forEach(([segKey, sel]) => {
          if (parsed.segmental && parsed.segmental[segKey] && $(sel)) {
            $(sel).value = parsed.segmental[segKey];
            filled++;
            hasDetails = true;
          }
        });

        if (hasDetails && $('#inbodyDetailsFormSection')) {
          $('#inbodyDetailsFormSection').classList.remove('hidden');
          if ($('#toggleInbodyDetailsBtn')) {
            $('#toggleInbodyDetailsBtn').textContent = 'تفاصيل الفحص الكاملة 🔼';
            $('#toggleInbodyDetailsBtn').setAttribute('aria-expanded', 'true');
          }
        }

        if (filled > 0) {
          burstSparkles(e.clientX, e.clientY);
          showToast(`⚡ تم استخراج وتعبئة ${filled} خانة من نص الفحص تلقائياً! راجعيها واضغطي تسجيل ✨`);
        } else {
          showToast('⚠️ لم يتم العثور على مؤشرات InBody معروفة في النص — تأكدي من وجود الأسماء والأرقام.');
        }
      });
    }

    // Collapsible Full Details Section inside InBody Form
    if ($('#toggleInbodyDetailsBtn')) {
      $('#toggleInbodyDetailsBtn').addEventListener('click', () => {
        const sec = $('#inbodyDetailsFormSection');
        if (!sec) return;
        const willOpen = sec.classList.contains('hidden');
        sec.classList.toggle('hidden', !willOpen);
        $('#toggleInbodyDetailsBtn').textContent = willOpen ? 'تفاصيل الفحص الكاملة 🔼' : 'تفاصيل الفحص الكاملة 🔽';
        $('#toggleInbodyDetailsBtn').setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    }

    const resetInbodyForm = () => {
      editingInbodyIdx = null;
      if ($('#ibDate')) $('#ibDate').value = todayISO();
      INBODY_NUMERIC_FIELD_MAP.forEach(([, sel]) => {
        if ($(sel)) $(sel).value = '';
      });
      INBODY_SEG_FIELD_MAP.forEach(([, sel]) => {
        if ($(sel)) $(sel).value = '';
      });
      if ($('#ibSpecialistNote')) $('#ibSpecialistNote').value = '';
      if ($('#inbodyFormHeading')) $('#inbodyFormHeading').textContent = '📝 تسجيل قياس InBody جديد';
      if ($('#addInbodyBtn')) $('#addInbodyBtn').textContent = '+ تسجيل قياس InBody جديد';
      if ($('#cancelEditInbodyBtn')) $('#cancelEditInbodyBtn').classList.add('hidden');
    };

    if ($('#cancelEditInbodyBtn')) {
      $('#cancelEditInbodyBtn').addEventListener('click', resetInbodyForm);
    }

    $('#addInbodyBtn').addEventListener('click', (e) => {
      const weight = Number($('#ibWeight').value);
      if (!weight) return showToast('أدخلي الوزن على الأقل لتسجيل القياس ⚖️');

      const dateVal = ($('#ibDate') && $('#ibDate').value) || todayISO();
      const record = {
        id:
          editingInbodyIdx !== null && App.state.fitness.inbody[editingInbodyIdx]
            ? App.state.fitness.inbody[editingInbodyIdx].id || `ib-${Date.now()}`
            : `ib-${Date.now()}`,
        date: dateVal,
        weight
      };

      INBODY_NUMERIC_FIELD_MAP.forEach(([key, sel]) => {
        if (key === 'weight') return;
        const el = $(sel);
        if (el && el.value !== '') {
          const num = Number(el.value);
          if (!Number.isNaN(num)) record[key] = num;
        }
      });

      if (!record.bmi) {
        const autoBmi = computeAutoBmi(weight);
        if (autoBmi) record.bmi = autoBmi;
      }

      record.specialistNote = ($('#ibSpecialistNote') && $('#ibSpecialistNote').value.trim()) || '';

      const segmental = {};
      let hasSeg = false;
      INBODY_SEG_FIELD_MAP.forEach(([segKey, sel]) => {
        const val = $(sel) ? $(sel).value.trim() : '';
        if (val) {
          segmental[segKey] = val;
          hasSeg = true;
        }
      });
      if (hasSeg) record.segmental = segmental;

      if (editingInbodyIdx !== null && App.state.fitness.inbody[editingInbodyIdx]) {
        App.state.fitness.inbody[editingInbodyIdx] = record;
      } else {
        App.state.fitness.inbody.push(record);
      }

      // Keep chronologically sorted by date
      App.state.fitness.inbody.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));

      const wasEditing = editingInbodyIdx !== null;
      resetInbodyForm();
      saveState();
      burstSparkles(e.clientX, e.clientY);
      renderFitness();
      showToast(wasEditing ? '✏️ تم تحديث قياس InBody بنجاح!' : '📈 تم تسجيل قياس InBody وتحديث الرسم البياني والمقارنة!');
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
      App.state.fitness.appointments.push({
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

      // Smart Event Prep Suggestion for happy events (🟡 مناسبة سعيدة / عيد / عزيمة)
      const prepBanner = $('#smartEventPrepBanner');
      if (prepBanner && category === 'event') {
        const prepDate = shiftDateDays(date, -1);
        pendingEventPrep = { title, eventDate: date, prepDate };
        if ($('#smartEventPrepText')) {
          $('#smartEventPrepText').textContent = `✨ مناسبة سعيدة (${title})! هل تودين تجهيز موعد (مشغل / أظافر / حنّاء) قبل المناسبة؟`;
        }
        if ($('#smartEventPrepDateBadge')) {
          $('#smartEventPrepDateBadge').textContent = `📅 موعد التجهيز المقترح: ${prepDate}`;
        }
        prepBanner.classList.remove('hidden');
      }
    });

    if ($('#smartEventPrepBanner')) {
      $('#smartEventPrepBanner').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-event-prep-opt]');
        if (!btn) return;
        const opt = btn.dataset.eventPrepOpt;
        const banner = $('#smartEventPrepBanner');
        if (opt === 'skip' || !pendingEventPrep) {
          pendingEventPrep = null;
          banner.classList.add('hidden');
          return;
        }
        const PRESETS = {
          nails: { label: '💅 تجهيز أظافر ومشغل', cost: 150, prep: ['عناية الأظافر', 'تصفيف الشعر / المشغل'] },
          henna: { label: '🌿 نقش حنّاء للمناسبة', cost: 120, prep: ['حجز نقاشة الحنّاء', 'ترطيب اليدين قبل النقش'] },
          full: { label: '✨ باقة تجهيز كاملة (مشغل + أظافر + حنّاء)', cost: 320, prep: ['عناية الأظافر والبديكير', 'نقش حنّاء', 'تصفيف الشعر والمشغل'] }
        };
        const chosen = PRESETS[opt];
        if (chosen) {
          App.state.fitness.appointments.push({
            id: Date.now() + 1,
            title: `${chosen.label} — قبل ${pendingEventPrep.title}`,
            date: pendingEventPrep.prepDate,
            category: 'event',
            cost: chosen.cost,
            prep: chosen.prep,
            prepDone: chosen.prep.map(() => false)
          });
          saveState();
          renderAll();
          if (e.clientX) burstSparkles(e.clientX, e.clientY);
          showToast(`✨ تمت جدولة "${chosen.label}" في ${pendingEventPrep.prepDate} وإدراج التكلفة (${chosen.cost} ر.س) في الميزانية!`);
        }
        pendingEventPrep = null;
        banner.classList.add('hidden');
      });
    }

    // Cloud Sync, Supabase & Profile Modal
    $('#openSyncModalBtn').addEventListener('click', () => {
      renderSyncModal();
      openModal('syncModal');
    });
    $('#saveCloudCfgBtn').addEventListener('click', () => {
      const projectId = ($('#firebaseProjectIdInput') && $('#firebaseProjectIdInput').value.trim()) || '';
      const apiKey = ($('#firebaseApiKeyInput') && $('#firebaseApiKeyInput').value.trim()) || '';
      if (window.AuraSync) {
        window.AuraSync.saveCloudConfig(projectId || apiKey ? { projectId, apiKey } : null);
      }

      App.state.supabaseConfig = {
        url: ($('#supabaseUrlInput') && $('#supabaseUrlInput').value.trim()) || '',
        anonKey: ($('#supabaseAnonKeyInput') && $('#supabaseAnonKeyInput').value.trim()) || '',
        secret: ($('#supabaseSecretInput') && $('#supabaseSecretInput').value.trim()) || ''
      };

      if ($('#syncProfileBirthDateInput') || $('#syncProfileHeightInput') || $('#syncProfileTargetWeightInput')) {
        const prevAge = (App.state.profile && App.state.profile.age) || 26;
        App.state.profile = {
          birthDate: ($('#syncProfileBirthDateInput') && $('#syncProfileBirthDateInput').value) || '',
          age: prevAge,
          heightCm: Math.max(0, Number($('#syncProfileHeightInput') && $('#syncProfileHeightInput').value) || 153),
          targetWeight: Math.max(0, Number($('#syncProfileTargetWeightInput') && $('#syncProfileTargetWeightInput').value) || 55.4)
        };
      }

      saveState();
      renderSyncModal();
      renderAll();
      fetchHealthFromSupabase(false);
      showToast('☁️ تم حفظ إعدادات السحابة وSupabase والبيانات الحيوية بنجاح ✨');
    });
    $('#clearCloudCfgBtn').addEventListener('click', () => {
      if (window.AuraSync) window.AuraSync.saveCloudConfig(null);
      App.state.supabaseConfig = { url: '', anonKey: '', secret: '' };
      saveState();
      renderSyncModal();
      showToast('تم مسح إعدادات السحابة بنجاح.');
    });

    // Full Cloud Sync Now Button (`auraflow_backup` + `daily_health`)
    if ($('#syncAllCloudNowBtn')) {
      $('#syncAllCloudNowBtn').addEventListener('click', async () => {
        const btn = $('#syncAllCloudNowBtn');
        const origLabel = btn.textContent;
        btn.disabled = true;
        btn.textContent = '⏳ جاري المزامنة...';
        try {
          let cloudRes = { ok: false, error: 'AuraSync غير متوفر' };
          if (window.AuraSync && typeof window.AuraSync.syncAllWithSupabase === 'function') {
            cloudRes = await window.AuraSync.syncAllWithSupabase(App.state, App.defaultState);
          }
          if (cloudRes && cloudRes.ok && cloudRes.direction === 'pulled' && cloudRes.state) {
            App.state = cloudRes.state;
            renderAll();
          }
          await fetchHealthFromSupabase(false);
          renderSyncModal();
          if (cloudRes && cloudRes.ok) {
            showToast(
              cloudRes.direction === 'pulled'
                ? '☁️ تم جلب أحدث نسخة من السحابة ومزامنة صحتي بنجاح ✨'
                : '☁️ تم حفظ كامل بياناتكِ في السحابة (auraflow_backup) ومزامنة صحتي بنجاح ✨'
            );
          } else {
            showToast(`⚠️ تعذّرت المزامنة مع auraflow_backup: ${(cloudRes && cloudRes.error) || 'تحققي من الاتصال'}`);
          }
        } catch (err) {
          showToast('⚠️ حدث خطأ أثناء المزامنة السحابية — تحققي من الاتصال.');
        } finally {
          btn.disabled = false;
          btn.textContent = origLabel;
        }
      });
    }

    // Manual Snapshot Save & One-Click Auto-Snapshot Restore
    if ($('#saveManualSnapshotBtn')) {
      $('#saveManualSnapshotBtn').addEventListener('click', () => {
        if (!window.AuraSync || typeof window.AuraSync.saveSnapshot !== 'function') return;
        const res = window.AuraSync.saveSnapshot(App.state, 'لقطة يدوية فورية', { force: true });
        renderSyncModal();
        showToast(res && res.ok ? '📸 تم حفظ لقطة احتياطية فورية في الجهاز بنجاح!' : '⚠️ تعذّر حفظ اللقطة.');
      });
    }
    if ($('#autoSnapshotsList')) {
      $('#autoSnapshotsList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-restore-snapshot]');
        if (!btn) return;
        const snapId = btn.dataset.restoreSnapshot;
        if (!window.AuraSync || typeof window.AuraSync.restoreSnapshot !== 'function') return;
        if (!confirm('هل تريدين استعادة هذه اللقطة الزمنية؟ 🕰️\nسيتم استرجاع جميع بياناتكِ كما كانت في ذلك الوقت.')) {
          return;
        }
        const res = window.AuraSync.restoreSnapshot(snapId, App.defaultState);
        if (res && res.ok && res.state) {
          App.state = res.state;
          renderAll();
          renderSyncModal();
          showToast('🕰️ تم استعادة اللقطة السابقة بنجاح ✨');
        } else {
          showToast(`⚠️ ${(res && res.error) || 'تعذّرت الاستعادة'}`);
        }
      });
    }

    // Private Cloud Sync Key Controls (iPad <-> iPhone)
    if ($('#copyCloudSyncKeyBtn')) {
      $('#copyCloudSyncKeyBtn').addEventListener('click', async () => {
        const keyVal = ($('#cloudSyncKeyInput') && $('#cloudSyncKeyInput').value.trim()) || (window.AuraSync && window.AuraSync.getCloudSyncKey ? window.AuraSync.getCloudSyncKey() : '');
        if (!keyVal) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(keyVal);
          } else {
            const ta = document.createElement('textarea');
            ta.value = keyVal;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast('📋 تم نسخ معرّف المزامنة السحابي الخاص — الصقيه في جهازكِ الآخر ✨');
        } catch {
          showToast('انسخي المعرّف يدوياً من الحقل 🔑');
        }
      });
    }
    if ($('#saveCloudSyncKeyBtn')) {
      $('#saveCloudSyncKeyBtn').addEventListener('click', () => {
        if (!window.AuraSync || typeof window.AuraSync.setCloudSyncKey !== 'function') return;
        const raw = ($('#cloudSyncKeyInput') && $('#cloudSyncKeyInput').value.trim()) || '';
        const res = window.AuraSync.setCloudSyncKey(raw);
        if (!res.ok) return showToast(`⚠️ ${res.error}`);
        renderSyncModal();
        showToast('🔑✨ تم حفظ معرّف المزامنة السحابي الخاص بنجاح — يمكنكِ الضغط على «مزامنة الكل الآن» ☁️');
      });
    }

    // Optional 4-Digit Privacy PIN Lock Controls (Hashed with SHA-256)
    if ($('#savePrivacyPinBtn')) {
      $('#savePrivacyPinBtn').addEventListener('click', async () => {
        const raw = ($('#privacyPinInput') && $('#privacyPinInput').value.trim()) || '';
        if (!/^\d{4}$/.test(raw)) {
          return showToast('🔒 يرجى إدخال 4 أرقام صحيحة لرمز الخصوصية (مثلاً: 1234)');
        }
        App.state.privacyPin = App.hashPrivacyPin ? await App.hashPrivacyPin(raw) : raw;
        try {
          sessionStorage.setItem('auraflow_pin_unlocked_v1', '1');
        } catch {}
        saveState();
        renderSyncModal();
        showToast('🔒✨ تم تفعيل وحفظ رمز الخصوصية بصيغة مشفّرة بنجاح!');
      });
    }
    if ($('#disablePrivacyPinBtn')) {
      $('#disablePrivacyPinBtn').addEventListener('click', () => {
        App.state.privacyPin = '';
        saveState();
        renderSyncModal();
        showToast('🔓 تم إلغاء قفل الخصوصية.');
      });
    }
    if ($('#lockAppNowBtn')) {
      $('#lockAppNowBtn').addEventListener('click', () => {
        closeModal('syncModal');
        if (App.showPrivacyLock) App.showPrivacyLock(true);
      });
    }
    if ($('#saveMasterPasswordBtn')) {
      $('#saveMasterPasswordBtn').addEventListener('click', async () => {
        const raw = ($('#masterPasswordInput') && $('#masterPasswordInput').value.trim()) || '';
        if (raw.length < 6) {
          return showToast('🗝️ يرجى إدخال كلمة مرور رئيسية من 6 أحرف على الأقل.');
        }
        App.state.masterPasswordHash = App.hashMasterPassword ? await App.hashMasterPassword(raw) : '';
        if (App.resetPinFailCount) App.resetPinFailCount();
        saveState();
        renderSyncModal();
        showToast('🗝️✨ تم حفظ كلمة المرور الرئيسية بصيغة مشفّرة (SHA-256) بنجاح!');
      });
    }

    // INCI Beauty Pharmacy Companion Bars (Health & Shopping)
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-inci-copy-triggers]')) {
        copyUrticariaTriggersToClipboard();
        return;
      }
      if (e.target.closest('[data-inci-fetch-btn]')) {
        fetchInciInboxFromSupabase(true);
      }
    });

    if (window.AuraSync && typeof window.AuraSync.onStatusChange === 'function') {
      window.AuraSync.onStatusChange((st) => {
        const dot = $('#syncStatusDot');
        if (dot) {
          dot.classList.toggle('connected', st.mode === 'connected');
        }
      });
    }

    // Personal Biometrics Save (Fitness Tab)
    if ($('#saveBiometricsBtn')) {
      $('#saveBiometricsBtn').addEventListener('click', (e) => {
        const birthDate = ($('#profileBirthDateInput') && $('#profileBirthDateInput').value) || '';
        const ageInput = Number($('#profileAgeInput') && $('#profileAgeInput').value) || 26;
        App.state.profile = {
          birthDate,
          age: ageInput,
          heightCm: Math.max(0, Number($('#profileHeightInput') && $('#profileHeightInput').value) || 153),
          targetWeight: Math.max(0, Number($('#profileTargetWeightInput') && $('#profileTargetWeightInput').value) || 55.4)
        };
        saveState();
        renderAll();
        burstSparkles(e.clientX, e.clientY);
        showToast('🧬 تم حفظ بياناتكِ الحيوية وتحديث مؤشر كتلة الجسم BMI ✨');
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
      App.state.inspirations = App.state.inspirations || [];
      App.state.inspirations.unshift({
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
      App.state.spots = App.state.spots || [];
      App.state.spots.unshift({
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
      const candidates = (App.state.spots || []).filter((s) => Number(s.rating) === 5 && s.worthReturning);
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
        App.state.wardrobe = App.state.wardrobe || { outfits: [], shoppingRenewals: [], closetAudit: [], weekendBag: [] };
        if (!Array.isArray(App.state.wardrobe.shoppingRenewals)) App.state.wardrobe.shoppingRenewals = [];
        App.state.wardrobe.shoppingRenewals.unshift({
          id: Date.now(),
          name,
          category: ($('#shopRenewCatSelect') && $('#shopRenewCatSelect').value) || 'مكياج وتجميل',
          date: ($('#shopRenewDateInput') && $('#shopRenewDateInput').value) || '',
          urticariaSafety: ($('#shopRenewUrticariaSelect') && $('#shopRenewUrticariaSelect').value) || 'safe',
          note: ($('#shopRenewNoteInput') && $('#shopRenewNoteInput').value.trim()) || '',
          purchased: false
        });
        $('#shopRenewNameInput').value = '';
        if ($('#shopRenewDateInput')) $('#shopRenewDateInput').value = '';
        if ($('#shopRenewNoteInput')) $('#shopRenewNoteInput').value = '';
        saveState();
        burstSparkles(e.clientX, e.clientY);
        App.renderOverview();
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

    $('#addAuditBtn').addEventListener('click', (e) => {
      const name = $('#auditItemInput').value.trim();
      if (!name) return showToast('أدخلي اسم القطعة أولاً');
      App.state.wardrobe = App.state.wardrobe || { outfits: [], closetAudit: [] };
      App.state.wardrobe.closetAudit.unshift({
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
      App.renderOverview();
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
        const urticariaSafety = ($('#skinProdUrticariaSelect') && $('#skinProdUrticariaSelect').value) || 'safe_both';
        const status = normalizeProductStatus($('#skinProdStatusSelect') && $('#skinProdStatusSelect').value);
        const recommendedFor = ($('#skinProdRecForInput') && $('#skinProdRecForInput').value.trim()) || '';
        const rawTreat = ($('#skinProdTreatmentSelect') && $('#skinProdTreatmentSelect').value) || 'auto';
        const treatmentCategory = rawTreat === 'auto' ? detectProductTreatmentCategory(name) : rawTreat;

        if (urticariaSafety === 'avoid') {
          sp.avoidedProducts.unshift({
            id: `avoid-${Date.now()}`,
            name,
            reason: recommendedFor || 'غير مناسب للأرتيكاريا ولا الإكزيما',
            source: 'manual',
            date: todayISO()
          });
          if ($('#skinProdNameInput')) $('#skinProdNameInput').value = '';
          if ($('#skinProdRecForInput')) $('#skinProdRecForInput').value = '';
          saveState();
          renderSkincareProtocol();
          showToast(`🚫 تم حفظ "${name}" في قائمة المنتجات المرفوضة (لا يناسب الأرتيكاريا ولا الإكزيما)`);
          return;
        }

        sp.products.unshift({
          id: 'sp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          name,
          type,
          planId,
          ingredient,
          timing,
          status,
          recommendedFor,
          treatmentCategory,
          targetAreas: detectProductTargetAreas(name),
          urticariaSafety,
          appliedDates: []
        });
        if ($('#skinProdNameInput')) $('#skinProdNameInput').value = '';
        if ($('#skinProdRecForInput')) $('#skinProdRecForInput').value = '';
        saveState();
        renderSkincareProtocol();
        burstSparkles(e.clientX, e.clientY);
        showToast(`✨ تمت إضافة "${name}" (${SKINCARE_STATUS_META[status].label}) — ${TREATMENT_CATEGORY_META[treatmentCategory].label}`);
      });
    }

    // v59: Ownership Status Quick Filter Bar
    if ($('#skincareStatusFilterBar')) {
      $('#skincareStatusFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-skin-status-filter]');
        if (!btn) return;
        const sp = ensureSkincareProtocol();
        sp.activeStatusFilter = btn.dataset.skinStatusFilter || 'all';
        saveState();
        renderSkincareProtocol();
      });
    }

    // v60: Multi-Target Area Quick Filter Bar
    if ($('#skincareAreaFilterBar')) {
      $('#skincareAreaFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-skin-area-filter]');
        if (!btn) return;
        const sp = ensureSkincareProtocol();
        sp.activeAreaFilter = btn.dataset.skinAreaFilter || 'all';
        saveState();
        renderSkincareProtocol();
      });
    }

    // v59: Instant INCI Inbox Review Box Decisions
    if ($('#inciInboxReviewList')) {
      $('#inciInboxReviewList').addEventListener('click', (e) => {
        const sp = ensureSkincareProtocol();

        const treatBtn = e.target.closest('[data-inci-cycle-treat]');
        if (treatBtn) {
          const item = sp.inciInboxPending.find((x) => String(x.id) === String(treatBtn.dataset.inciCycleTreat));
          if (item) {
            const cur = getProductTreatmentKey(item);
            item.treatmentCategory = TREATMENT_CATEGORY_META[cur].next;
            saveState();
            renderInciInboxReview();
          }
          return;
        }

        const dismissBtn = e.target.closest('[data-inci-dismiss]');
        if (dismissBtn) {
          sp.inciInboxPending = sp.inciInboxPending.filter((x) => String(x.id) !== String(dismissBtn.dataset.inciDismiss));
          saveState();
          renderInciInboxReview();
          return;
        }

        const decideBtn = e.target.closest('[data-inci-decide]');
        if (decideBtn) {
          const [itemId, nextStatus, nextSafety] = String(decideBtn.dataset.inciDecide || '').split('|');
          const idx = sp.inciInboxPending.findIndex((x) => String(x.id) === String(itemId));
          if (idx < 0) return;
          const item = sp.inciInboxPending[idx];
          const treatKey = getProductTreatmentKey(item);

          if (nextStatus === 'avoid' || nextSafety === 'avoid') {
            sp.avoidedProducts.unshift({
              id: `avoid-${Date.now()}`,
              name: item.name,
              reason: item.ingredients || 'غير مناسب للأرتيكاريا ولا الإكزيما (INCI Beauty)',
              source: 'inci_beauty',
              date: todayISO()
            });
            sp.inciInboxPending.splice(idx, 1);
            saveState();
            renderSkincareProtocol();
            showToast(`🚫 تم حفظ ${item.name} في قائمة المنتجات المرفوضة (لا يناسب الأرتيكاريا ولا الإكزيما)`);
            return;
          }

          let recFor = '';
          if (nextStatus === 'recommended') {
            const entered = window.prompt(`لمن أو لأي حالة يُنصح بـ "${item.name}"؟`, TREATMENT_CATEGORY_META[treatKey].label);
            if (entered === null) return;
            recFor = entered.trim();
          }

          const defaultPlanId = (sp.plans && sp.plans[0] && sp.plans[0].id) || 'plan-facehands';
          sp.products.unshift({
            id: `inci-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: item.name,
            type: 'عناية INCI 🧴',
            planId: defaultPlanId,
            ingredient: 'gentle',
            timing: 'evening',
            status: normalizeProductStatus(nextStatus),
            recommendedFor: recFor,
            treatmentCategory: treatKey,
            targetAreas: getProductTargetAreas(item),
            url: item.url || '',
            urticariaSafety: nextSafety || 'safe_both',
            safety: nextSafety || 'safe_both',
            source: 'inci_beauty',
            appliedDates: []
          });
          sp.inciInboxPending.splice(idx, 1);
          saveState();
          renderSkincareProtocol();
          burstSparkles(e.clientX, e.clientY);
          const sMeta = SKINCARE_STATUS_META[normalizeProductStatus(nextStatus)];
          const uMeta = URTICARIA_SAFETY_META[nextSafety || 'safe_both'];
          showToast(`✨ تم تصنيف "${item.name}": ${sMeta.label} • ${uMeta.label}`);
        }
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
            App.state.weeklyPoints = Math.min(100, App.state.weeklyPoints + 3);
            burstSparkles(e.clientX, e.clientY);
            showToast(`✨ تم تسجيل تطبيق "${prod.name}" اليوم (+3 نقاط) — استمري للنتائج الرائعة!`);
          } else {
            prod.appliedDates.splice(idx, 1);
            showToast(`↺ تم إلغاء تسجيل "${prod.name}" لليوم`);
          }
          saveState();
          renderSkincareProtocol();
          App.renderOverview();
          App.renderPlanner();
          return;
        }

        const skinGrocBtn = e.target.closest('[data-skin-grocery]');
        if (skinGrocBtn) {
          const prod = sp.products.find((p) => p.id === skinGrocBtn.dataset.skinGrocery);
          if (prod && addToGroceries) {
            addToGroceries(`${prod.name} (عناية بالبشرة)`, 'mine');
          }
          return;
        }

        const setStatusBtn = e.target.closest('[data-skin-set-status]');
        if (setStatusBtn) {
          const [pid, nextSt] = String(setStatusBtn.dataset.skinSetStatus || '').split('|');
          const prod = sp.products.find((p) => p.id === pid);
          if (prod) {
            if (nextSt === 'recommended' && !prod.recommendedFor) {
              const entered = window.prompt(`لمن أو لأي حالة يُنصح بـ "${prod.name}"؟`, '');
              if (entered !== null) prod.recommendedFor = entered.trim();
            }
            prod.status = normalizeProductStatus(nextSt);
            saveState();
            renderSkincareProtocol();
            burstSparkles(e.clientX, e.clientY);
            showToast(`🏷️ تم نقل "${prod.name}" إلى: ${SKINCARE_STATUS_META[prod.status].label}`);
          }
          return;
        }

        const cycleStatusBtn = e.target.closest('[data-skin-cycle-status]');
        if (cycleStatusBtn) {
          const prod = sp.products.find((p) => p.id === cycleStatusBtn.dataset.skinCycleStatus);
          if (prod) {
            const cur = normalizeProductStatus(prod.status);
            prod.status = SKINCARE_STATUS_META[cur].next;
            saveState();
            renderSkincareProtocol();
            showToast(`🏷️ تم تحديث الحالة إلى: ${SKINCARE_STATUS_META[prod.status].label}`);
          }
          return;
        }

        const cycleTreatBtn = e.target.closest('[data-skin-cycle-treat]');
        if (cycleTreatBtn) {
          const prod = sp.products.find((p) => p.id === cycleTreatBtn.dataset.skinCycleTreat);
          if (prod) {
            const cur = getProductTreatmentKey(prod);
            prod.treatmentCategory = TREATMENT_CATEGORY_META[cur].next;
            saveState();
            renderSkincareProtocol();
            showToast(`🧠 تم تحديث الهدف العلاجي إلى: ${TREATMENT_CATEGORY_META[prod.treatmentCategory].label}`);
          }
          return;
        }

        const editRecBtn = e.target.closest('[data-skin-edit-rec]');
        if (editRecBtn) {
          const prod = sp.products.find((p) => p.id === editRecBtn.dataset.skinEditRec);
          if (prod) {
            const entered = window.prompt(`لمن أو لأي حالة يُنصح بـ "${prod.name}"؟`, prod.recommendedFor || '');
            if (entered !== null) {
              prod.recommendedFor = entered.trim();
              saveState();
              renderSkincareProtocol();
            }
          }
          return;
        }

        const editAreasBtn = e.target.closest('[data-skin-edit-areas]');
        if (editAreasBtn) {
          const pid = editAreasBtn.dataset.skinEditAreas;
          editingSkinAreaProdId = editingSkinAreaProdId === pid ? null : pid;
          renderSkincareProtocol();
          return;
        }

        const closeEditorBtn = e.target.closest('[data-skin-close-editor]');
        if (closeEditorBtn) {
          editingSkinAreaProdId = null;
          renderSkincareProtocol();
          return;
        }

        const toggleAreaBtn = e.target.closest('[data-skin-toggle-area]');
        if (toggleAreaBtn) {
          const [pid, areaKey] = String(toggleAreaBtn.dataset.skinToggleArea || '').split('|');
          const prod = sp.products.find((p) => p.id === pid);
          if (prod && areaKey) {
            const current = getProductTargetAreas(prod).slice();
            const idx = current.indexOf(areaKey);
            if (idx >= 0) {
              if (current.length > 1) current.splice(idx, 1);
              else showToast('اختاري منطقة واحدة على الأقل للمنتج 🎯');
            } else {
              current.push(areaKey);
            }
            prod.targetAreas = current;
            saveState();
            renderSkincareProtocol();
          }
          return;
        }

        const addCustomAreaBtn = e.target.closest('[data-skin-add-custom-area]');
        if (addCustomAreaBtn) {
          const pid = addCustomAreaBtn.dataset.skinAddCustomArea;
          const prod = sp.products.find((p) => p.id === pid);
          const inp = document.querySelector(`[data-skin-custom-area-input="${CSS.escape(String(pid))}"]`);
          const val = inp ? inp.value.trim() : '';
          if (!val) return showToast('اكتبي اسم المنطقة المخصصة أولاً 🏷️');
          if (!sp.customTargetAreas.includes(val)) sp.customTargetAreas.push(val);
          if (prod) {
            const current = getProductTargetAreas(prod).slice();
            if (!current.includes(val)) current.push(val);
            prod.targetAreas = current;
          }
          saveState();
          renderSkincareProtocol();
          showToast(`🎯 تمت إضافة المنطقة المخصصة "${val}"`);
          return;
        }

        const setTreatBtn = e.target.closest('[data-skin-set-treat]');
        if (setTreatBtn) {
          const [pid, tk] = String(setTreatBtn.dataset.skinSetTreat || '').split('|');
          const prod = sp.products.find((p) => p.id === pid);
          if (prod && TREATMENT_CATEGORY_META[tk]) {
            prod.treatmentCategory = tk;
            saveState();
            renderSkincareProtocol();
            showToast(`🧠 تم تحديث الهدف العلاجي إلى: ${TREATMENT_CATEGORY_META[tk].label}`);
          }
          return;
        }

        const cycleUrticariaBtn = e.target.closest('[data-skin-cycle-urticaria]');
        if (cycleUrticariaBtn) {
          const prod = sp.products.find((p) => p.id === cycleUrticariaBtn.dataset.skinCycleUrticaria);
          if (prod) {
            const cur = getUrticariaSafetyKey(prod.urticariaSafety, detectSkincareIngredient(prod));
            prod.urticariaSafety = URTICARIA_SAFETY_META[cur].next;
            saveState();
            renderSkincareProtocol();
            showToast(`🛡️ تم تحديث أمان الأرتيكاريا إلى: ${URTICARIA_SAFETY_META[prod.urticariaSafety].label}`);
          }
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

    // ---- 19-Goal Skincare Product Selection Guide ----
    if ($('#skincareGoalCatBar')) {
      $('#skincareGoalCatBar').addEventListener('click', (e) => {
        const catBtn = e.target.closest('[data-goal-cat]');
        if (!catBtn) return;
        selectedGoalCat = catBtn.dataset.goalCat || 'all';
        $$('#skincareGoalCatBar [data-goal-cat]').forEach((b) => b.classList.toggle('active-state', b === catBtn));
        renderSkincareGoalGuide();
      });
    }

    if ($('#skincareGoalButtons')) {
      $('#skincareGoalButtons').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-goal-select]');
        if (!btn) return;
        selectedGoalId = btn.dataset.goalSelect;
        renderSkincareGoalGuide();
      });
    }

    if ($('#skincareGoalDetailPanel')) {
      $('#skincareGoalDetailPanel').addEventListener('click', (e) => {
        const grocBtn = e.target.closest('[data-goal-grocery]');
        if (!grocBtn) return;
        const goal = SKINCARE_GOAL_GUIDE.find((g) => g.id === grocBtn.dataset.goalGrocery);
        if (goal && addToGroceries) {
          addToGroceries(`${goal.groceryItem} (${goal.title})`, 'mine');
          burstSparkles(e.clientX, e.clientY);
        }
      });
    }

    // ---- Urticaria Triggers Guard List ----
    const addUrticariaTrigger = () => {
      const inp = $('#newUrticariaTriggerInput');
      const val = inp ? inp.value.trim() : '';
      if (!val) return showToast('🛡️ اكتبي اسم المكوّن المهيّج للأرتيكاريا أولاً');
      const sp = ensureSkincareProtocol();
      if (sp.urticariaTriggers.some((x) => x.toLowerCase() === val.toLowerCase())) {
        return showToast('هذا المهيّج موجود بالفعل في القائمة 🛡️');
      }
      sp.urticariaTriggers.push(val);
      if (inp) inp.value = '';
      saveState();
      renderUrticariaTriggers();
      showToast(`🛡️ تمت إضافة "${val}" إلى قائمة المهيّجات`);
    };

    if ($('#addUrticariaTriggerBtn')) {
      $('#addUrticariaTriggerBtn').addEventListener('click', addUrticariaTrigger);
    }
    if ($('#newUrticariaTriggerInput')) {
      $('#newUrticariaTriggerInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addUrticariaTrigger();
        }
      });
    }
    if ($('#urticariaTriggersList')) {
      $('#urticariaTriggersList').addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-del-trigger]');
        if (!delBtn) return;
        const idx = Number(delBtn.dataset.delTrigger);
        const sp = ensureSkincareProtocol();
        if (!Number.isNaN(idx) && idx >= 0 && idx < sp.urticariaTriggers.length) {
          sp.urticariaTriggers.splice(idx, 1);
          saveState();
          renderUrticariaTriggers();
        }
      });
    }

    // ---- Eczema Triggers Guard List ----
    const addEczemaTrigger = () => {
      const inp = $('#newEczemaTriggerInput');
      const val = inp ? inp.value.trim() : '';
      if (!val) return showToast('🩹 اكتبي اسم المكوّن المهيّج للإكزيما أولاً');
      const sp = ensureSkincareProtocol();
      if (sp.eczemaTriggers.some((x) => x.toLowerCase() === val.toLowerCase())) {
        return showToast('هذا المهيّج موجود بالفعل في قائمة الإكزيما 🩹');
      }
      sp.eczemaTriggers.push(val);
      if (inp) inp.value = '';
      saveState();
      renderUrticariaTriggers();
      showToast(`🩹 تمت إضافة "${val}" إلى قائمة مهيّجات الإكزيما`);
    };

    if ($('#addEczemaTriggerBtn')) {
      $('#addEczemaTriggerBtn').addEventListener('click', addEczemaTrigger);
    }
    if ($('#newEczemaTriggerInput')) {
      $('#newEczemaTriggerInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addEczemaTrigger();
        }
      });
    }
    if ($('#eczemaTriggersList')) {
      $('#eczemaTriggersList').addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-del-eczema-trigger]');
        if (!delBtn) return;
        const idx = Number(delBtn.dataset.delEczemaTrigger);
        const sp = ensureSkincareProtocol();
        if (!Number.isNaN(idx) && idx >= 0 && idx < sp.eczemaTriggers.length) {
          sp.eczemaTriggers.splice(idx, 1);
          saveState();
          renderUrticariaTriggers();
        }
      });
    }

    // ---- Avoided Products Reference List (Unsuitable for Both) ----
    const addAvoidedProduct = () => {
      const nameInp = $('#newAvoidedProdNameInput');
      const reasonInp = $('#newAvoidedProdReasonInput');
      const name = nameInp ? nameInp.value.trim() : '';
      if (!name) return showToast('🚫 اكتبي اسم المنتج المرفوض أولاً');
      const reason = reasonInp ? reasonInp.value.trim() : '';
      const sp = ensureSkincareProtocol();
      if (sp.avoidedProducts.some((x) => String(x && x.name || '').trim().toLowerCase() === name.toLowerCase())) {
        return showToast('هذا المنتج محفوظ مسبقاً في قائمة المنتجات المرفوضة 🚫');
      }
      sp.avoidedProducts.unshift({
        id: `avoid-${Date.now()}`,
        name,
        reason: reason || 'غير مناسب للأرتيكاريا ولا الإكزيما',
        source: 'manual',
        date: todayISO()
      });
      if (nameInp) nameInp.value = '';
      if (reasonInp) reasonInp.value = '';
      saveState();
      renderUrticariaTriggers();
      showToast(`🚫 تم حفظ "${name}" في قائمة المنتجات المرفوضة (لا يناسب الأرتيكاريا ولا الإكزيما)`);
    };

    if ($('#addAvoidedProdBtn')) {
      $('#addAvoidedProdBtn').addEventListener('click', addAvoidedProduct);
    }
    if ($('#avoidedProductsList')) {
      $('#avoidedProductsList').addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-del-avoided-prod]');
        if (!delBtn) return;
        const sp = ensureSkincareProtocol();
        const idx = sp.avoidedProducts.findIndex((ap) => String(ap.id) === String(delBtn.dataset.delAvoidedProd));
        if (idx >= 0) {
          const [removed] = sp.avoidedProducts.splice(idx, 1);
          saveState();
          renderUrticariaTriggers();
          showToast(`🗑️ تم حذف "${removed.name}" من المرفوضات`, {
            onUndo: () => {
              sp.avoidedProducts.splice(idx, 0, removed);
              saveState();
              renderUrticariaTriggers();
            }
          });
        }
      });
    }

    // ---- Smart Pharmacy & DIY Ingredient Checker (Urticaria vs Eczema) ----
    const runSkinIngredientCheck = () => {
      const inp = $('#skinIngredientCheckInput');
      const out = $('#skinIngredientCheckResult');
      if (!inp || !out) return;
      const text = inp.value.trim();
      if (!text) {
        out.innerHTML = '';
        return showToast('🔍 الصقي مكونات المنتج أو اسمه للفحص أولاً');
      }
      const { urtHits, eczHits, avoidedHit } = checkSkinIngredientsDual(text);
      const bothSet = new Set(urtHits.filter((x) => eczHits.some((y) => y.toLowerCase() === x.toLowerCase())));
      const onlyUrt = urtHits.filter((x) => !bothSet.has(x));
      const onlyEcz = eczHits.filter((x) => !Array.from(bothSet).some((b) => b.toLowerCase() === x.toLowerCase()));

      if (!avoidedHit && !urtHits.length && !eczHits.length) {
        out.innerHTML =
          '<div class="skin-check-result-card is-safe"><strong>🟢 النتيجة: آمن للأرتيكاريا والإكزيما</strong><br>لم يتم رصد أي مهيّج مسجّل للأرتيكاريا أو الإكزيما في النص المدخل ✨</div>';
        return;
      }

      const lines = [];
      if (avoidedHit) {
        lines.push(`<div><strong>🚫 تحذير من المرجع:</strong> هذا المنتج مسجّل مسبقاً في قائمة المنتجات المرفوضة (${escapeHtml(avoidedHit.name)})!</div>`);
      }
      if (bothSet.size) {
        lines.push(`<div><strong>🚨🩹 يهيّج الأرتيكاريا والإكزيما معاً:</strong> ${Array.from(bothSet).map(escapeHtml).join('، ')}</div>`);
      }
      if (onlyUrt.length) {
        lines.push(`<div><strong>🚨 يهيّج الأرتيكاريا:</strong> ${onlyUrt.map(escapeHtml).join('، ')}</div>`);
      }
      if (onlyEcz.length) {
        lines.push(`<div><strong>🩹 يهيّج الإكزيما:</strong> ${onlyEcz.map(escapeHtml).join('، ')}</div>`);
      }
      out.innerHTML = `<div class="skin-check-result-card is-warn">${lines.join('')}</div>`;
    };

    if ($('#runSkinIngredientCheckBtn')) {
      $('#runSkinIngredientCheckBtn').addEventListener('click', runSkinIngredientCheck);
    }

    // ---- DIY Beauty Lab Events ----
    if ($('#diyBeautyFilterBar')) {
      $('#diyBeautyFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-diy-filter]');
        if (!btn) return;
        selectedDiyFilter = btn.dataset.diyFilter || 'all';
        $$('#diyBeautyFilterBar [data-diy-filter]').forEach((b) => b.classList.toggle('active-state', b === btn));
        renderDiyBeautyLab();
      });
    }

    if ($('#addDiyRecipeBtn')) {
      $('#addDiyRecipeBtn').addEventListener('click', (e) => {
        const name = ($('#diyRecipeNameInput') && $('#diyRecipeNameInput').value.trim()) || '';
        if (!name) return showToast('🧪 اكتبي اسم الوصفة الطبيعية أولاً');
        const category = ($('#diyRecipeCategorySelect') && $('#diyRecipeCategorySelect').value) || 'زيت جسم';
        const videoUrl = ($('#diyRecipeVideoInput') && $('#diyRecipeVideoInput').value.trim()) || '';
        const rawIngredients = ($('#diyRecipeIngredientsInput') && $('#diyRecipeIngredientsInput').value.trim()) || '';
        const steps = ($('#diyRecipeStepsInput') && $('#diyRecipeStepsInput').value.trim()) || '';

        const ingredients = rawIngredients
          .split(/[\n،,]+/)
          .map((s) => s.trim())
          .filter(Boolean);

        const list = ensureDiyBeautyLab();
        list.unshift({
          id: 'diy-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          name,
          category,
          videoUrl,
          ingredients,
          steps,
          urticariaNote: 'استبدلي العطور الصناعية بزيوت حاملة نقية كالجوجوبا واللوز الحلو واختبري الخلطة على جزء صغير من الجلد أولاً.'
        });

        if ($('#diyRecipeNameInput')) $('#diyRecipeNameInput').value = '';
        if ($('#diyRecipeVideoInput')) $('#diyRecipeVideoInput').value = '';
        if ($('#diyRecipeIngredientsInput')) $('#diyRecipeIngredientsInput').value = '';
        if ($('#diyRecipeStepsInput')) $('#diyRecipeStepsInput').value = '';

        saveState();
        renderDiyBeautyLab();
        burstSparkles(e.clientX, e.clientY);
        showToast(`🧪 تم حفظ وصفة "${name}" في مختبر العناية الطبيعية!`);
      });
    }

    if ($('#diyBeautyLabGrid')) {
      $('#diyBeautyLabGrid').addEventListener('click', (e) => {
        const list = ensureDiyBeautyLab();
        const grocBtn = e.target.closest('[data-diy-grocery]');
        if (grocBtn) {
          const rec = list.find((r) => r.id === grocBtn.dataset.diyGrocery);
          if (rec && addToGroceries) {
            const ings = Array.isArray(rec.ingredients) && rec.ingredients.length ? rec.ingredients : [rec.name];
            ings.forEach((ing) => addToGroceries(`${ing} (خلطة: ${rec.name})`, 'mine'));
            burstSparkles(e.clientX, e.clientY);
            showToast(`🛒 تمت إضافة ${ings.length} مكوّن من خلطة "${rec.name}" إلى قائمة المقاضي!`);
          }
          return;
        }

        const delBtn = e.target.closest('[data-diy-del]');
        if (delBtn) {
          App.state.health.diyBeautyLab = list.filter((r) => r.id !== delBtn.dataset.diyDel);
          saveState();
          renderDiyBeautyLab();
          showToast('🗑️ تم حذف الوصفة من المختبر');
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

    // ---- Weekly 7-Day Health Chart Metric Toggle (Fitness & Overview) ----
    ['#weeklyHealthMetricBtns', '#overviewWeeklyHealthMetricBtns'].forEach((sel) => {
      if ($(sel)) {
        $(sel).addEventListener('click', (e) => {
          const btn = e.target.closest('[data-health-metric]');
          if (!btn) return;
          App.state.fitness.weeklyChartMetric = btn.dataset.healthMetric;
          saveState();
          renderWeeklyHealthChart();
        });
      }
    });

    if ($('#toggleOverviewWeeklyChartBtn') && $('#overviewWeeklyHealthWrap')) {
      $('#toggleOverviewWeeklyChartBtn').addEventListener('click', () => {
        const wrap = $('#overviewWeeklyHealthWrap');
        const btn = $('#toggleOverviewWeeklyChartBtn');
        const isHidden = wrap.classList.toggle('hidden');
        btn.setAttribute('aria-expanded', String(!isHidden));
        btn.textContent = isHidden
          ? '📊 عرض الرسم البياني الأسبوعي 🔽'
          : '📊 إخفاء الرسم البياني الأسبوعي 🔼';
        if (!isHidden) {
          renderWeeklyHealthChart();
        }
      });
    }


    // Delegated Clicks for Health, Fitness, Wardrobe & Vault
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-toggle-bag], [data-del-bag], [data-del-outfit], [data-toggle-shoprenew], [data-del-shoprenew], [data-shoprenew-cycle-urticaria], [data-toggle-audit], [data-del-audit], [data-mood-day], [data-toggle-supp], [data-supp-grocery], [data-del-supp], [data-renew-item], [data-toggle-workout], [data-edit-workout], [data-del-workout], [data-start-workout-timer], [data-view-inbody], [data-edit-inbody], [data-del-inbody], [data-toggle-prep], [data-edit-appt], [data-del-appt], [data-export-ics], [data-move-insp], [data-grocery-insp], [data-del-insp], [data-toggle-spot-verdict], [data-del-spot]');
      if (!t) return;

      if (t.dataset.editWorkout) {
        const w = (App.state.fitness.workouts || []).find((x) => String(x.id) === t.dataset.editWorkout);
        if (w) {
          const updated = prompt('تعديل اسم التمرين:', w.name || '');
          if (updated === null || !updated.trim()) return;
          w.name = updated.trim();
          saveState();
          renderFitness();
          showToast('✏️ تم تعديل التمرين بنجاح ✨');
        }
        return;
      }
      if (t.dataset.delWorkout) {
        const list = App.state.fitness.workouts || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delWorkout);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.fitness.workouts = list.filter((x) => String(x.id) !== t.dataset.delWorkout);
        saveState();
        renderFitness();
        showToast(`🗑️ تم حذف التمرين "${removed.name}"`, {
          onUndo: () => {
            App.state.fitness.workouts.splice(idx, 0, removed);
            saveState();
            renderFitness();
            showToast('↩️ تمت استعادة التمرين ✨');
          }
        });
        return;
      }
      if (t.dataset.editAppt) {
        const a = (App.state.fitness.appointments || []).find((x) => String(x.id) === t.dataset.editAppt);
        if (a) {
          const newTitle = prompt('تعديل عنوان الموعد:', a.title || '');
          if (newTitle === null || !newTitle.trim()) return;
          const newDate = prompt('تعديل تاريخ الموعد (YYYY-MM-DD):', a.date || todayISO());
          const newPrepStr = prompt(
            'تعديل تجهيزات الموعد (افصليها بفاصلة):',
            Array.isArray(a.prep) ? a.prep.join('، ') : ''
          );
          a.title = newTitle.trim();
          if (newDate !== null && /^\d{4}-\d{2}-\d{2}$/.test(newDate.trim())) {
            a.date = newDate.trim();
          }
          if (newPrepStr !== null) {
            const parts = newPrepStr
              .split(/[،,]+/)
              .map((s) => s.trim())
              .filter(Boolean);
            const oldDoneMap = new Map();
            (a.prep || []).forEach((p, idx) => oldDoneMap.set(p, Boolean(a.prepDone && a.prepDone[idx])));
            a.prep = parts;
            a.prepDone = parts.map((p) => Boolean(oldDoneMap.get(p)));
          }
          saveState();
          renderAll();
          showToast(`✏️ تم تعديل موعد "${a.title}" بنجاح ✨`);
        }
        return;
      }

      if (t.dataset.moodDay) {
        editingMoodDay = t.dataset.moodDay;
        if ($('#moodModalTitle')) $('#moodModalTitle').textContent = `مزاج يوم ${editingMoodDay}`;
        openModal('moodModal');
      } else if (t.dataset.suppGrocery) {
        const s = App.state.health.supplements.find((x) => String(x.id) === t.dataset.suppGrocery);
        if (s && addToGroceries) {
          addToGroceries(`${s.name} (مكمل)`, 'mine');
        }
      } else if (t.dataset.toggleSupp) {
        const s = App.state.health.supplements.find((x) => String(x.id) === t.dataset.toggleSupp);
        if (s) {
          s.done = !s.done;
          if (s.done) burstSparkles(e.clientX, e.clientY);
          const isIronSupp = /حديد|iron/i.test(String(s.name || ''));
          if (isIronSupp) {
            if (s.done && App.triggerIronTakenCountdown) {
              App.triggerIronTakenCountdown(s.name);
            } else if (!s.done && App.clearIronCountdown) {
              App.clearIronCountdown();
            }
          }
          if (App.recordHabitCompletion) {
            App.recordHabitCompletion(`supp-${s.id}`, s.name, s.done);
          }
          saveState();
          renderHealth();
          if (App.renderNextStepNow) App.renderNextStepNow();
        }
      } else if (t.dataset.delSupp) {
        const removed = App.state.health.supplements.find((x) => String(x.id) === t.dataset.delSupp);
        if (!removed) return;
        const idx = App.state.health.supplements.indexOf(removed);
        App.state.health.supplements = App.state.health.supplements.filter((x) => String(x.id) !== t.dataset.delSupp);
        saveState();
        renderHealth();
        showToast(`🗑️ تم حذف المكمل "${removed.name}"`, {
          onUndo: () => {
            App.state.health.supplements.splice(idx, 0, removed);
            saveState();
            renderHealth();
          }
        });
      } else if (t.dataset.renewItem) {
        const r = App.state.health.renewals.find((x) => String(x.id) === t.dataset.renewItem);
        if (r) {
          r.lastRenewed = todayISO();
          burstSparkles(e.clientX, e.clientY);
          if (confirm(`تم إعادة ضبط عداد "${r.name}" 🔄\nهل ترغبين بإضافته لقائمة المشتريات الذكية للمرة القادمة؟`)) {
            App.state.kitchen.groceries.unshift({ id: Date.now(), text: r.name, owner: 'mine', done: false });
          }
          saveState();
          renderHealth();
          if (App.renderKitchen) App.renderKitchen();
        }
      } else if (t.dataset.startWorkoutTimer) {
        const w = App.state.fitness.workouts.find((x) => x.id === t.dataset.startWorkoutTimer);
        if (w && App.startFloatingTimer) {
          const mins = Math.max(1, Number(t.dataset.workoutMins) || 10);
          App.startFloatingTimer(
            `🧘‍♀️ ${w.name}`,
            mins * 60,
            () => {
              w.done = true;
              if (App.recordHabitCompletion) App.recordHabitCompletion(`workout-${w.id}`, w.name, true);
              saveState();
              renderFitness();
              showToast(`🎉 أحسنتِ! أنهيتِ تمرين "${w.name}" بنجاح!`);
            },
            { category: 'workout' }
          );
          showToast(`⏱️ بدأ مؤقت التمرين (${mins} دقيقة) — اضغطي "🖥️ ملء الشاشة" من الشريط السفلي!`);
        }
      } else if (t.dataset.toggleWorkout) {
        const w = App.state.fitness.workouts.find((x) => x.id === t.dataset.toggleWorkout);
        if (w) {
          w.done = !w.done;
          if (w.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderFitness();
        }
      } else if (t.dataset.viewInbody !== undefined) {
        openInbodyReportModal(Number(t.dataset.viewInbody));
      } else if (t.dataset.editInbody !== undefined) {
        const idx = Number(t.dataset.editInbody);
        const rec = App.state.fitness.inbody[idx];
        if (!rec) return;
        editingInbodyIdx = idx;
        if ($('#ibDate')) $('#ibDate').value = rec.date || todayISO();
        INBODY_NUMERIC_FIELD_MAP.forEach(([key, sel]) => {
          if ($(sel)) $(sel).value = rec[key] !== undefined && rec[key] !== null ? rec[key] : '';
        });
        INBODY_SEG_FIELD_MAP.forEach(([segKey, sel]) => {
          if ($(sel)) $(sel).value = (rec.segmental && rec.segmental[segKey]) || '';
        });
        if ($('#ibSpecialistNote')) $('#ibSpecialistNote').value = rec.specialistNote || '';
        if ($('#inbodyDetailsFormSection')) $('#inbodyDetailsFormSection').classList.remove('hidden');
        if ($('#toggleInbodyDetailsBtn')) {
          $('#toggleInbodyDetailsBtn').textContent = 'تفاصيل الفحص الكاملة 🔼';
          $('#toggleInbodyDetailsBtn').setAttribute('aria-expanded', 'true');
        }
        if ($('#inbodyFormHeading')) $('#inbodyFormHeading').textContent = `✏️ تعديل قياس ${rec.date}`;
        if ($('#addInbodyBtn')) $('#addInbodyBtn').textContent = '💾 حفظ تعديل القياس';
        if ($('#cancelEditInbodyBtn')) $('#cancelEditInbodyBtn').classList.remove('hidden');
        if ($('#ibWeight')) $('#ibWeight').focus();
      } else if (t.dataset.delInbody !== undefined) {
        const idx = Number(t.dataset.delInbody);
        const removed = App.state.fitness.inbody[idx];
        if (!removed) return;
        App.state.fitness.inbody.splice(idx, 1);
        if (editingInbodyIdx === idx) resetInbodyForm();
        saveState();
        renderFitness();
        showToast(`🗑️ تم حذف قياس ${removed.date}`, {
          onUndo: () => {
            App.state.fitness.inbody.splice(idx, 0, removed);
            saveState();
            renderFitness();
            showToast('↩️ تمت استعادة قياس InBody ✨');
          }
        });
      } else if (t.dataset.togglePrep) {
        const [aId, pIdx] = t.dataset.togglePrep.split(':');
        const appt = App.state.fitness.appointments.find((x) => String(x.id) === aId);
        if (appt) {
          appt.prepDone[Number(pIdx)] = !appt.prepDone[Number(pIdx)];
          saveState();
          renderFitness();
        }
      } else if (t.dataset.exportIcs) {
        const appt = App.state.fitness.appointments.find((x) => String(x.id) === t.dataset.exportIcs);
        if (appt && typeof exportAppointmentICS === 'function') {
          exportAppointmentICS(appt);
        }
      } else if (t.dataset.delAppt) {
        const removed = App.state.fitness.appointments.find((x) => String(x.id) === t.dataset.delAppt);
        if (!removed) return;
        const idx = App.state.fitness.appointments.indexOf(removed);
        App.state.fitness.appointments = App.state.fitness.appointments.filter((x) => String(x.id) !== t.dataset.delAppt);
        saveState();
        renderAll();
        showToast(`🗑️ تم حذف الموعد "${removed.title}"`, {
          onUndo: () => {
            App.state.fitness.appointments.splice(idx, 0, removed);
            saveState();
            renderAll();
            showToast('↩️ تمت استعادة الموعد ✨');
          }
        });
      } else if (t.dataset.moveInsp) {
        const item = (App.state.inspirations || []).find((x) => String(x.id) === t.dataset.moveInsp);
        if (item) {
          App.state.dailyMovedTasks = App.state.dailyMovedTasks || [];
          App.state.dailyMovedTasks.unshift({
            id: Date.now(),
            title: item.title,
            category: item.category,
            url: item.url || '',
            done: false
          });
          saveState();
          burstSparkles(e.clientX, e.clientY);
          if (App.renderPlanner) App.renderPlanner();
          showToast(`⚡ تم نقل "${item.title}" إلى مهام اليوم في المخطط اليومي!`);
        }
      } else if (t.dataset.groceryInsp) {
        const item = (App.state.inspirations || []).find((x) => String(x.id) === t.dataset.groceryInsp);
        if (item) addToGroceries(`مستلزمات: ${item.title}`, 'mine');
      } else if (t.dataset.delInsp) {
        const list = App.state.inspirations || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delInsp);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.inspirations = list.filter((x) => String(x.id) !== t.dataset.delInsp);
        saveState();
        renderVault();
        showToast(`🗑️ تم حذف "${removed.title}"`, {
          onUndo: () => {
            App.state.inspirations.splice(idx, 0, removed);
            saveState();
            renderVault();
          }
        });
      } else if (t.dataset.toggleSpotVerdict) {
        const spot = (App.state.spots || []).find((x) => String(x.id) === t.dataset.toggleSpotVerdict);
        if (spot) {
          spot.worthReturning = !spot.worthReturning;
          saveState();
          renderVault();
        }
      } else if (t.dataset.delSpot) {
        const list = App.state.spots || [];
        const removed = list.find((x) => String(x.id) === t.dataset.delSpot);
        if (!removed) return;
        const idx = list.indexOf(removed);
        App.state.spots = list.filter((x) => String(x.id) !== t.dataset.delSpot);
        saveState();
        renderVault();
        showToast(`🗑️ تم حذف المكان "${removed.name}"`, {
          onUndo: () => {
            App.state.spots.splice(idx, 0, removed);
            saveState();
            renderVault();
          }
        });
      } else if (t.dataset.delOutfit) {
        App.state.wardrobe.outfits = (App.state.wardrobe.outfits || []).filter((o) => String(o.id) !== t.dataset.delOutfit);
        saveState();
        if (App.renderOverview) App.renderOverview();
        renderWardrobe();
      } else if (t.dataset.toggleAudit) {
        const item = (App.state.wardrobe.closetAudit || []).find((i) => String(i.id) === t.dataset.toggleAudit);
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderOverview) App.renderOverview();
          renderWardrobe();
        }
      } else if (t.dataset.delAudit) {
        App.state.wardrobe.closetAudit = (App.state.wardrobe.closetAudit || []).filter((i) => String(i.id) !== t.dataset.delAudit);
        saveState();
        if (App.renderOverview) App.renderOverview();
        renderWardrobe();
      } else if (t.dataset.toggleBag) {
        const item = (App.state.wardrobe.weekendBag || []).find((b) => String(b.id) === t.dataset.toggleBag);
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderWardrobe();
        }
      } else if (t.dataset.delBag) {
        App.state.wardrobe.weekendBag = (App.state.wardrobe.weekendBag || []).filter((b) => String(b.id) !== t.dataset.delBag);
        saveState();
        renderWardrobe();
      } else if (t.dataset.toggleShoprenew) {
        const list = (App.state.wardrobe && App.state.wardrobe.shoppingRenewals) || [];
        const item = list.find((x) => String(x.id) === t.dataset.toggleShoprenew);
        if (item) {
          item.purchased = !item.purchased;
          if (item.purchased) burstSparkles(e.clientX, e.clientY);
          saveState();
          if (App.renderOverview) App.renderOverview();
          renderWardrobe();
          if (App.renderShopping) App.renderShopping();
          showToast(item.purchased ? `✅ تم شراء / تجديد "${item.name}" بنجاح!` : `↺ أُعيد "${item.name}" إلى قائمة الانتظار`);
        }
      } else if (t.dataset.shoprenewCycleUrticaria) {
        const list = (App.state.wardrobe && App.state.wardrobe.shoppingRenewals) || [];
        const item = list.find((x) => String(x.id) === t.dataset.shoprenewCycleUrticaria);
        if (item) {
          const cur = getUrticariaSafetyKey(item.urticariaSafety, 'gentle');
          item.urticariaSafety = URTICARIA_SAFETY_META[cur].next;
          saveState();
          renderWardrobe();
          showToast(`🛡️ تم تحديث أمان الأرتيكاريا لـ "${item.name}": ${URTICARIA_SAFETY_META[item.urticariaSafety].label}`);
        }
      } else if (t.dataset.delShoprenew) {
        if (App.state.wardrobe && Array.isArray(App.state.wardrobe.shoppingRenewals)) {
          App.state.wardrobe.shoppingRenewals = App.state.wardrobe.shoppingRenewals.filter((x) => String(x.id) !== t.dataset.delShoprenew);
          saveState();
          if (App.renderOverview) App.renderOverview();
          renderWardrobe();
        }
      }
    });

    // Pregnancy Preparation & Medical Follow-up Events
    const addPregPrepItem = () => {
      const pp = ensurePregnancyPrepState();
      const text = ($('#pregPrepItemInput') && $('#pregPrepItemInput').value.trim()) || '';
      if (!text) return showToast('اكتبي الفحص أو الخطوة الطبية أولاً 🌸');
      pp.checklist.push({ id: `pp-${Date.now()}`, text, done: false });
      $('#pregPrepItemInput').value = '';
      saveState();
      renderPregnancyPrep();
      showToast('🌸 تمت إضافة الخطوة الطبية إلى خطة الاستعداد للحمل');
    };
    if ($('#addPregPrepItemBtn')) $('#addPregPrepItemBtn').addEventListener('click', addPregPrepItem);
    if ($('#pregPrepItemInput')) {
      $('#pregPrepItemInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addPregPrepItem();
        }
      });
    }

    const savePregNotes = (silent = false) => {
      const pp = ensurePregnancyPrepState();
      pp.medicalNotes = ($('#pregPrepNotesInput') && $('#pregPrepNotesInput').value) || '';
      pp.notesUpdatedAt = todayISO();
      saveState();
      if ($('#pregPrepNotesSavedAt')) {
        $('#pregPrepNotesSavedAt').textContent = `آخر حفظ: ${pp.notesUpdatedAt} 🔒`;
      }
      if (!silent) showToast('📝 تم حفظ الملاحظات الطبية وتوصيات الطبيبة');
    };
    if ($('#savePregPrepNotesBtn')) $('#savePregPrepNotesBtn').addEventListener('click', () => savePregNotes(false));
    if ($('#pregPrepNotesInput')) $('#pregPrepNotesInput').addEventListener('blur', () => savePregNotes(true));

    document.addEventListener('click', (e) => {
      const togglePreg = e.target.closest('[data-toggle-preg-item]');
      if (togglePreg) {
        const pp = ensurePregnancyPrepState();
        const item = pp.checklist.find((x) => String(x.id) === String(togglePreg.dataset.togglePregItem));
        if (item) {
          item.done = !item.done;
          if (item.done) burstSparkles(e.clientX, e.clientY);
          saveState();
          renderPregnancyPrep();
        }
        return;
      }
      const editPreg = e.target.closest('[data-edit-preg-item]');
      if (editPreg) {
        const pp = ensurePregnancyPrepState();
        const item = pp.checklist.find((x) => String(x.id) === String(editPreg.dataset.editPregItem));
        if (!item) return;
        const updated = window.prompt('تعديل الخطوة الطبية:', item.text);
        if (updated && updated.trim()) {
          item.text = updated.trim();
          saveState();
          renderPregnancyPrep();
          showToast('✏️ تم تعديل الخطوة الطبية');
        }
        return;
      }
      const delPreg = e.target.closest('[data-del-preg-item]');
      if (delPreg) {
        const pp = ensurePregnancyPrepState();
        const idx = pp.checklist.findIndex((x) => String(x.id) === String(delPreg.dataset.delPregItem));
        if (idx === -1) return;
        const removed = pp.checklist[idx];
        pp.checklist.splice(idx, 1);
        saveState();
        renderPregnancyPrep();
        showToast(`🗑️ تم حذف "${removed.text}"`, {
          onUndo: () => {
            pp.checklist.splice(idx, 0, removed);
            saveState();
            renderPregnancyPrep();
          }
        });
      }

      // Specialist Products Warehouse & Visit Summary Mode Actions
      const openSummaryBtn = e.target.closest('[data-open-specialist-summary]');
      if (openSummaryBtn) {
        openVisitSummaryModal(openSummaryBtn.dataset.openSpecialistSummary || 'stock');
        return;
      }

      const ssGrocBtn = e.target.closest('[data-ss-grocery]');
      if (ssGrocBtn) {
        const stock = ensureSpecialistStock();
        const prod = stock.find((x) => String(x.id) === String(ssGrocBtn.dataset.ssGrocery));
        if (prod && addToGroceries) {
          addToGroceries(`${prod.name} (الرشاقة السعيدة)`, 'mine');
        }
        return;
      }

      const ssRoutineBtn = e.target.closest('[data-ss-routine]');
      if (ssRoutineBtn) {
        openRoutineReplaceModal(ssRoutineBtn.dataset.ssRoutine);
        return;
      }

      const ssDelBtn = e.target.closest('[data-ss-del]');
      if (ssDelBtn) {
        const stock = ensureSpecialistStock();
        const idx = stock.findIndex((x) => String(x.id) === String(ssDelBtn.dataset.ssDel));
        if (idx >= 0) {
          const [removed] = stock.splice(idx, 1);
          saveState();
          renderSpecialistStock();
          showToast(`🗑️ تم حذف "${removed.name}" من المستودع`, {
            onUndo: () => {
              stock.splice(idx, 0, removed);
              saveState();
              renderSpecialistStock();
            }
          });
        }
        return;
      }

      const ssAddBtn = e.target.closest('[data-ss-add-btn]');
      if (ssAddBtn) {
        const container = ssAddBtn.closest('.specialist-stock-container');
        if (!container) return;
        const name = (container.querySelector('[data-ss-new-name]') && container.querySelector('[data-ss-new-name]').value.trim()) || '';
        const countVal = Math.max(0, Number(container.querySelector('[data-ss-new-count]') && container.querySelector('[data-ss-new-count]').value) || 14);
        const qty = (container.querySelector('[data-ss-new-qty]') && container.querySelector('[data-ss-new-qty]').value.trim()) || `${countVal} مغلف`;
        const timing = (container.querySelector('[data-ss-new-timing]') && container.querySelector('[data-ss-new-timing]').value.trim()) || 'حسب الخطة';
        const status = (container.querySelector('[data-ss-new-status]') && container.querySelector('[data-ss-new-status]').value) || 'available';
        if (!name) return;
        const stock = ensureSpecialistStock();
        stock.push({
          id: `ss-${Date.now()}`,
          name,
          qty,
          count: countVal,
          unit: 'مغلف',
          days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
          lastUsedDate: '',
          timing,
          status,
          routinePhase: 'noon'
        });
        saveState();
        renderSpecialistStock();
        showToast(`🌿 تمت إضافة "${name}" إلى مستودع الرشاقة السعيدة!`);
      }
    });

    // Specialist Stock Status & Quantity Changes (Synced across Health & Kitchen)
    document.addEventListener('change', (e) => {
      const statusSel = e.target.closest('[data-ss-status]');
      if (statusSel) {
        const stock = ensureSpecialistStock();
        const item = stock.find((x) => String(x.id) === String(statusSel.dataset.ssStatus));
        if (item) {
          item.status = statusSel.value;
          saveState();
          renderSpecialistStock();
          const m = SPECIALIST_STATUS_META[item.status] || SPECIALIST_STATUS_META.available;
          showToast(`🌿 تم تحديث حالة "${item.name}" إلى: ${m.label}`);
        }
        return;
      }

      const qtyInp = e.target.closest('[data-ss-qty]');
      if (qtyInp) {
        const stock = ensureSpecialistStock();
        const item = stock.find((x) => String(x.id) === String(qtyInp.dataset.ssQty));
        if (item) {
          item.qty = qtyInp.value.trim();
          saveState();
          renderSpecialistStock();
          showToast(`📦 تم حفظ كمية "${item.name}"!`);
        }
        return;
      }

      const cntInp = e.target.closest('[data-ss-count-input]');
      if (cntInp) {
        const stock = ensureSpecialistStock();
        const item = stock.find((x) => String(x.id) === String(cntInp.dataset.ssCountInput));
        if (item) {
          item.count = Math.max(0, Number(cntInp.value) || 0);
          if (item.count === 0) item.status = 'out';
          else if (item.count <= 5) item.status = 'low';
          else if (item.status === 'out' || item.status === 'low') item.status = 'available';
          saveState();
          renderSpecialistStock();
          if (App.renderShopping) App.renderShopping();
        }
      }
    });

    // v64-B: Specialist Stock Weekly Days, Counter +/-, Auto-Decrement (-1) & Post-Weigh-In Reset
    document.addEventListener('click', (e) => {
      const dayBtn = e.target.closest('[data-ss-day]');
      if (dayBtn) {
        const [prodId, dayKey] = String(dayBtn.dataset.ssDay).split('|');
        const stock = ensureSpecialistStock();
        const item = stock.find((x) => String(x.id) === String(prodId));
        if (item) {
          item.days = Array.isArray(item.days) ? item.days : [];
          const idx = item.days.indexOf(dayKey);
          if (idx >= 0) item.days.splice(idx, 1);
          else item.days.push(dayKey);
          saveState();
          renderSpecialistStock();
        }
        return;
      }

      const deltaBtn = e.target.closest('[data-ss-count-delta]');
      if (deltaBtn) {
        const [prodId, dStr] = String(deltaBtn.dataset.ssCountDelta).split('|');
        const stock = ensureSpecialistStock();
        const item = stock.find((x) => String(x.id) === String(prodId));
        if (item) {
          item.count = Math.max(0, (Number(item.count) || 0) + (Number(dStr) || 0));
          if (item.count === 0) item.status = 'out';
          else if (item.count <= 5) item.status = 'low';
          else if (item.status === 'out' || item.status === 'low') item.status = 'available';
          saveState();
          renderSpecialistStock();
          if (App.renderShopping) App.renderShopping();
        }
        return;
      }

      const useBtn = e.target.closest('[data-ss-use-today]');
      if (useBtn) {
        const prodId = useBtn.dataset.ssUseToday;
        const stock = ensureSpecialistStock();
        const item = stock.find((x) => String(x.id) === String(prodId));
        if (item) {
          item.count = Math.max(0, (Number(item.count) || 0) - 1);
          item.lastUsedDate = todayISO();
          let lowMsg = '';
          if (item.count === 0) {
            item.status = 'out';
            lowMsg = ' — 🔴 نفد المنتج! أضيفيه للمقاضي 🛒';
          } else if (item.count <= 5) {
            item.status = 'low';
            lowMsg = ` — 🟡 قارب على النفاذ (${item.count} متبقي)! أضيفيه للمقاضي 🛒`;
          }
          saveState();
          renderSpecialistStock();
          if (App.renderShopping) App.renderShopping();
          showToast(`🌿 تم استخدام "${item.name}" (المتبقي: ${item.count} ${item.unit || 'مغلف'})${lowMsg}`);
        }
        return;
      }

      if (e.target.closest('#resetSpecialistWeekPlanBtn')) {
        const stock = ensureSpecialistStock();
        stock.forEach((item) => {
          item.days = [];
          item.lastUsedDate = '';
        });
        saveState();
        renderSpecialistStock();
        showToast('🔄 تم تصفير جدول أيام الأسبوع — حدّدي الآن أيام كل منتج حسب خطة الأخصائية الجديدة بعد الوزن ✨');
      }
    });

    // Fitness Full Visit Summary Mode Button & Direct Copy Button
    if ($('#openVisitSummaryBtn')) {
      $('#openVisitSummaryBtn').addEventListener('click', () => openVisitSummaryModal('full'));
    }

    if ($('#copySpecialistVisitDirectBtn')) {
      $('#copySpecialistVisitDirectBtn').addEventListener('click', async () => {
        const summary = buildFullVisitSummary();
        lastVisitSummaryText = summary.text;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(summary.text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = summary.text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast('🩺 تم نسخ ملخص زيارة الأخصائية (InBody + متوسط الخطوات والنوم + الماء + المنتجات) بنجاح! 📋');
        } catch {
          openVisitSummaryModal('full');
          showToast('📋 تم فتح ملخص الزيارة لنسخه مباشرة');
        }
      });
    }

    // Copy Visit Summary Button
    if ($('#copyVisitSummaryBtn')) {
      $('#copyVisitSummaryBtn').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(lastVisitSummaryText);
          showToast('📋 تم نسخ ملخص الزيارة إلى الحافظة بنجاح!');
        } catch {
          showToast('📋 يمكنكِ تحديد النص ونسخه مباشرة');
        }
      });
    }

    // Routine Replace Modal Phase Change & Confirm
    if ($('#routineReplacePhaseSelect')) {
      $('#routineReplacePhaseSelect').addEventListener('change', (e) => {
        populateRoutineReplaceTargets(e.target.value);
      });
    }

    if ($('#confirmRoutineReplaceBtn')) {
      $('#confirmRoutineReplaceBtn').addEventListener('click', () => {
        const stock = ensureSpecialistStock();
        const prod = stock.find((x) => String(x.id) === String(activeReplaceProdId));
        if (!prod) return;
        const phaseId = ($('#routineReplacePhaseSelect') && $('#routineReplacePhaseSelect').value) || 'morning';
        const targetId = ($('#routineReplaceTargetSelect') && $('#routineReplaceTargetSelect').value) || '__add__';
        const time = ($('#routineReplaceTimeInput') && $('#routineReplaceTimeInput').value.trim()) || '';

        const dr = App.state.dailyRoutine;
        if (!dr || !Array.isArray(dr.phases)) return;
        const ph = dr.phases.find((p) => p.id === phaseId) || dr.phases[0];
        if (!ph) return;
        ph.tasks = ph.tasks || [];

        const newText = `${prod.name} — ${prod.timing || 'حسب الخطة'} 🌿`;
        if (targetId === '__add__') {
          ph.tasks.push({
            id: `dr-ss-${Date.now()}`,
            text: newText,
            time,
            priority: 'essential',
            fastingHint: newText,
            done: false
          });
          showToast(`✨ تم إدراج "${prod.name}" في روتينكِ اليومي!`);
        } else {
          const existing = ph.tasks.find((t) => String(t.id) === String(targetId));
          if (existing) {
            existing.text = newText;
            if (time) existing.time = time;
            existing.priority = 'essential';
            existing.fastingHint = newText;
            existing.done = false;
            showToast(`🔄 تم استبدال المهمة بـ "${prod.name}" في روتينكِ اليومي!`);
          }
        }
        prod.routinePhase = phaseId;
        saveState();
        closeModal('routineReplaceModal');
        renderAll();
      });
    }

    // Periodic Health Labs & Care Budget Delegated Events
    document.addEventListener('click', (e) => {
      const card = e.target.closest('[data-periodic-health-card]');
      if (!card) return;
      const { labs, care } = ensurePeriodicHealthCareState();

      const toggleLab = e.target.closest('[data-toggle-plab]');
      if (toggleLab) {
        const lab = labs.find((l) => String(l.id) === toggleLab.dataset.togglePlab);
        if (lab) {
          lab.done = !lab.done;
          saveState();
          renderPeriodicHealthCare();
        }
        return;
      }

      const schedLab = e.target.closest('[data-schedule-plab]');
      if (schedLab) {
        const lab = labs.find((l) => String(l.id) === schedLab.dataset.schedulePlab);
        if (lab) {
          const targetDate = lab.nextDate || shiftDateDays(todayISO(), 7);
          App.state.fitness.appointments.push({
            id: Date.now(),
            title: `🩺 ${lab.name}`,
            date: targetDate,
            category: 'medical',
            prep: ['صيام حسب تعليمات المختبر إن لزم', 'إحضار الهوية / التأمين'],
            prepDone: [false, false]
          });
          saveState();
          renderAll();
          showToast(`📅 تمت جدولة "${lab.name}" في جدول المواعيد بتاريخ ${targetDate}!`);
        }
        return;
      }

      const delLab = e.target.closest('[data-del-plab]');
      if (delLab) {
        App.state.health.periodicLabs = labs.filter((l) => String(l.id) !== delLab.dataset.delPlab);
        saveState();
        renderPeriodicHealthCare();
        return;
      }

      if (e.target.closest('[data-add-plab]')) {
        const nameInp = card.querySelector('[data-new-plab-name]');
        const freqInp = card.querySelector('[data-new-plab-freq]');
        const name = nameInp ? nameInp.value.trim() : '';
        if (!name) return showToast('🩺 اكتبي اسم التحليل أو الفحص الدوري أولاً');
        labs.push({
          id: `lab-${Date.now()}`,
          name,
          freqLabel: (freqInp && freqInp.value.trim()) || 'دوري',
          freqMonths: 3,
          nextDate: '',
          done: false
        });
        saveState();
        renderPeriodicHealthCare();
        showToast(`🩺 تمت إضافة "${name}" للتحاليل الدورية!`);
        return;
      }

      const schedCare = e.target.closest('[data-schedule-pcare]');
      if (schedCare) {
        const item = care.find((c) => String(c.id) === schedCare.dataset.schedulePcare);
        if (item) {
          const targetDate = shiftDateDays(todayISO(), 3);
          App.state.fitness.appointments.push({
            id: Date.now(),
            title: item.name,
            date: targetDate,
            category: 'event',
            cost: Math.max(0, Number(item.price) || 0),
            prep: [item.freqLabel || 'عناية دورية'],
            prepDone: [false]
          });
          saveState();
          renderAll();
          showToast(`💅 تمت جدولة "${item.name}" في جدول المواعيد (${targetDate}) بتكلفة ${Number(item.price) || 0} ر.س!`);
        }
        return;
      }

      const delCare = e.target.closest('[data-del-pcare]');
      if (delCare) {
        App.state.health.periodicCareList = care.filter((c) => String(c.id) !== delCare.dataset.delPcare);
        saveState();
        renderPeriodicHealthCare();
        if (App.renderHouseholdBudget) App.renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        return;
      }

      if (e.target.closest('[data-add-pcare]')) {
        const nameInp = card.querySelector('[data-new-pcare-name]');
        const priceInp = card.querySelector('[data-new-pcare-price]');
        const freqSel = card.querySelector('[data-new-pcare-freq]');
        const name = nameInp ? nameInp.value.trim() : '';
        if (!name) return showToast('💅 اكتبي اسم خدمة العناية أولاً');
        const freqKey = (freqSel && freqSel.value) || 'monthly';
        const freqMeta = CARE_FREQ_OPTIONS[freqKey] || CARE_FREQ_OPTIONS.monthly;
        care.push({
          id: `care-${Date.now()}`,
          name,
          freqKey,
          freqLabel: freqMeta.label,
          monthlyFactor: freqMeta.factor,
          price: Math.max(0, Number(priceInp && priceInp.value) || 0),
          nextDate: ''
        });
        saveState();
        renderPeriodicHealthCare();
        if (App.renderHouseholdBudget) App.renderHouseholdBudget();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`💅 تمت إضافة "${name}" وتحديث الميزانية الشهرية!`);
      }
    });

    document.addEventListener('change', (e) => {
      const card = e.target.closest('[data-periodic-health-card]');
      if (!card) return;
      const { labs, care } = ensurePeriodicHealthCareState();

      if (e.target.dataset && e.target.dataset.plabDate) {
        const lab = labs.find((l) => String(l.id) === e.target.dataset.plabDate);
        if (lab) {
          lab.nextDate = e.target.value || '';
          saveState();
          renderPeriodicHealthCare();
        }
        return;
      }

      if (e.target.dataset && e.target.dataset.pcarePrice) {
        const item = care.find((c) => String(c.id) === e.target.dataset.pcarePrice);
        if (item) {
          item.price = Math.max(0, Number(e.target.value) || 0);
          saveState();
          renderPeriodicHealthCare();
          if (App.renderHouseholdBudget) App.renderHouseholdBudget();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
      }
    });
  };

  // =========================================================================
  // v52: Unified Specialist Nutrition Plans & InBody Archive + HTML Export
  // =========================================================================
  let editingSpecialistPlanId = null;

  const ensureSpecialistPlansArchive = () => {
    if (!App.state.health) App.state.health = {};
    if (!Array.isArray(App.state.health.specialistPlansArchive)) {
      App.state.health.specialistPlansArchive = [];
    }
    return App.state.health.specialistPlansArchive;
  };

  const findLinkedInbodyForPlan = (plan) => {
    const records = (App.state.fitness && Array.isArray(App.state.fitness.inbody)) ? App.state.fitness.inbody : [];
    if (!records.length) return { rec: null, idx: -1 };
    if (plan.linkedInbodyId && plan.linkedInbodyId !== 'auto') {
      const idx = records.findIndex((r) => String(r.id) === String(plan.linkedInbodyId));
      if (idx !== -1) return { rec: records[idx], idx };
    }
    // Exact date match
    if (plan.date) {
      const exactIdx = records.findIndex((r) => r.date === plan.date);
      if (exactIdx !== -1) return { rec: records[exactIdx], idx: exactIdx };
      // Closest record on or before plan.date
      const sorted = records
        .map((rec, idx) => ({ rec, idx }))
        .filter((x) => x.rec.date)
        .sort((a, b) => String(a.rec.date).localeCompare(String(b.rec.date)));
      const onOrBefore = sorted.filter((x) => x.rec.date <= plan.date);
      if (onOrBefore.length) return onOrBefore[onOrBefore.length - 1];
    }
    return { rec: records[records.length - 1], idx: records.length - 1 };
  };

  const buildUnifiedTimelineCardsHtml = (inModal = false) => {
    const plans = ensureSpecialistPlansArchive();
    const inbodyRecords = (App.state.fitness && Array.isArray(App.state.fitness.inbody)) ? App.state.fitness.inbody : [];

    if (!plans.length && !inbodyRecords.length) {
      return '<p class="text-muted">لا توجد خطط أخصائية أو قياسات InBody محفوظة بعد. اضغطي «➕ حفظ خطة أخصائية جديدة» للبدء ✨</p>';
    }

    // Build chronological entries: saved plans (with linked InBody) + any InBody records not yet attached to a plan
    const linkedInbodyIds = new Set();
    const entries = plans.map((plan) => {
      const linked = findLinkedInbodyForPlan(plan);
      if (linked.rec && linked.rec.id) linkedInbodyIds.add(String(linked.rec.id));
      return {
        type: 'plan',
        sortDate: plan.date || (linked.rec && linked.rec.date) || '0000-00-00',
        plan,
        inbody: linked.rec,
        inbodyIdx: linked.idx
      };
    });

    inbodyRecords.forEach((rec, idx) => {
      if (!linkedInbodyIds.has(String(rec.id))) {
        entries.push({
          type: 'inbody_only',
          sortDate: rec.date || '0000-00-00',
          plan: null,
          inbody: rec,
          inbodyIdx: idx
        });
      }
    });

    entries.sort((a, b) => String(b.sortDate).localeCompare(String(a.sortDate)));

    return entries
      .map((entry) => {
        const rec = entry.inbody;
        const plan = entry.plan;
        const bmiVal = rec ? (rec.bmi || computeAutoBmi(rec.weight) || '--') : '--';

        const inbodyBlock = rec
          ? `
            <div class="unified-inbody-strip">
              <div class="flex-between mb-6" style="flex-wrap:wrap; gap:6px;">
                <span class="badge badge-sky">📈 قياس InBody (${escapeHtml(rec.date || '--')})</span>
                ${
                  entry.inbodyIdx >= 0
                    ? `<button type="button" class="btn btn-sm btn-gold" data-view-inbody="${entry.inbodyIdx}">عرض التقرير الكامل 📄</button>`
                    : ''
                }
              </div>
              <div class="inbody-metrics-pills">
                <span class="inbody-metric-pill">⚖️ الوزن: <strong>${rec.weight ?? '--'} kg</strong></span>
                <span class="inbody-metric-pill">🔥 الدهون: <strong>${rec.fatMass ?? '--'} kg</strong> (${rec.pbf ?? '--'}%)</span>
                <span class="inbody-metric-pill">💪 العضلات: <strong>${rec.smm ?? '--'} kg</strong></span>
                <span class="inbody-metric-pill">📊 BMI: <strong>${bmiVal}</strong></span>
                ${rec.waistCm ? `<span class="inbody-metric-pill">📐 البطن: <strong>${rec.waistCm} سم</strong></span>` : ''}
                ${rec.vfl ? `<span class="inbody-metric-pill">🎯 الحشوية: <strong>${rec.vfl}</strong></span>` : ''}
                ${rec.totalScore ? `<span class="inbody-metric-pill">⭐ النتيجة: <strong>${rec.totalScore}/100</strong></span>` : ''}
              </div>
              ${rec.specialistNote && !plan ? `<div class="inbody-specialist-card mt-8"><strong>🩺 ملاحظة الأخصائية:</strong> ${escapeHtml(rec.specialistNote)}</div>` : ''}
            </div>`
          : '';

        if (entry.type === 'inbody_only') {
          return `
            <div class="unified-timeline-item is-inbody-only">
              <div class="unified-timeline-dot"></div>
              <div class="unified-timeline-card">
                <div class="flex-between mb-6" style="flex-wrap:wrap; gap:6px;">
                  <strong>📅 زيارة قياس InBody — ${escapeHtml(rec.date || '--')}</strong>
                  <span class="badge badge-lilac">قياس بدون خطة مربوطة بعد</span>
                </div>
                ${inbodyBlock}
              </div>
            </div>`;
        }

        return `
          <div class="unified-timeline-item">
            <div class="unified-timeline-dot"></div>
            <div class="unified-timeline-card">
              <div class="flex-between mb-8" style="flex-wrap:wrap; gap:8px;">
                <div>
                  <strong>🥗 ${escapeHtml(plan.title || 'خطة غذائية من الأخصائية')}</strong>
                  <div class="text-muted" style="font-size:0.78rem;">📅 تاريخ الزيارة: ${escapeHtml(plan.date || '--')}</div>
                </div>
                ${
                  !inModal
                    ? `<div class="flex-gap">
                        <button type="button" class="btn btn-sm" data-edit-sp-plan="${escapeHtml(plan.id)}" title="تعديل الخطة">✏️</button>
                        <button type="button" class="btn btn-sm" data-del-sp-plan="${escapeHtml(plan.id)}" title="حذف الخطة">✕</button>
                      </div>`
                    : ''
                }
              </div>
              ${plan.portionsSummary ? `<div class="unified-plan-portions mb-8"><strong>⚖️ الحصص:</strong> ${escapeHtml(plan.portionsSummary)}</div>` : ''}
              ${plan.mealsAndSoups ? `<div class="unified-plan-meals mb-8"><strong>🍽️ الوجبات والشوربات:</strong><div class="mt-4" style="white-space:pre-line;">${escapeHtml(plan.mealsAndSoups)}</div></div>` : ''}
              ${plan.specialistNotes ? `<div class="inbody-specialist-card mb-8"><strong>🩺 ملاحظات الأخصائية:</strong> ${escapeHtml(plan.specialistNotes)}</div>` : ''}
              ${inbodyBlock}
            </div>
          </div>`;
      })
      .join('');
  };

  const renderUnifiedPlansArchive = () => {
    const timelineEl = $('#unifiedPlansTimeline');
    if (!timelineEl) return;

    // Populate linked InBody select dropdown
    const sel = $('#spPlanLinkedInbody');
    if (sel) {
      const currentVal = sel.value || 'auto';
      const records = (App.state.fitness && Array.isArray(App.state.fitness.inbody)) ? App.state.fitness.inbody : [];
      sel.innerHTML =
        '<option value="auto">ربط تلقائي (نفس التاريخ أو أحدث قياس)</option>' +
        records
          .slice()
          .reverse()
          .map(
            (r) =>
              `<option value="${escapeHtml(r.id)}">${escapeHtml(r.date || '--')} — الوزن ${r.weight ?? '--'} kg • دهون ${r.pbf ?? '--'}%</option>`
          )
          .join('');
      if ([...sel.options].some((o) => o.value === currentVal)) sel.value = currentVal;
    }

    timelineEl.innerHTML = buildUnifiedTimelineCardsHtml(false);
  };

  const openUnifiedPlansAndInbodyModal = () => {
    const plans = ensureSpecialistPlansArchive();
    const records = (App.state.fitness && Array.isArray(App.state.fitness.inbody)) ? App.state.fitness.inbody : [];
    const first = records[0];
    const latest = records[records.length - 1];
    const wDiff = first && latest && first.weight && latest.weight ? (latest.weight - first.weight).toFixed(1) : null;
    const fDiff = first && latest && first.fatMass && latest.fatMass ? (latest.fatMass - first.fatMass).toFixed(1) : null;
    const mDiff = first && latest && first.smm && latest.smm ? (latest.smm - first.smm).toFixed(1) : null;

    if ($('#unifiedPlansModalSummary')) {
      $('#unifiedPlansModalSummary').innerHTML = `
        <div class="inbody-report-grid">
          <div class="inbody-report-tile"><span class="text-muted">📂 الخطط المحفوظة</span><strong>${plans.length}</strong></div>
          <div class="inbody-report-tile"><span class="text-muted">📈 قياسات InBody</span><strong>${records.length}</strong></div>
          <div class="inbody-report-tile"><span class="text-muted">⚖️ التغيّر في الوزن</span><strong>${wDiff !== null ? `${Number(wDiff) > 0 ? '+' : ''}${wDiff} kg` : '--'}</strong></div>
          <div class="inbody-report-tile"><span class="text-muted">🔥 التغيّر في الدهون</span><strong>${fDiff !== null ? `${Number(fDiff) > 0 ? '+' : ''}${fDiff} kg` : '--'}</strong></div>
          <div class="inbody-report-tile"><span class="text-muted">💪 التغيّر في العضلات</span><strong>${mDiff !== null ? `${Number(mDiff) > 0 ? '+' : ''}${mDiff} kg` : '--'}</strong></div>
        </div>`;
    }
    if ($('#unifiedPlansModalBody')) {
      $('#unifiedPlansModalBody').innerHTML = buildUnifiedTimelineCardsHtml(true);
    }
    openModal('unifiedPlansAndInbodyModal');
  };

  const exportUnifiedHealthFile = () => {
    const plans = ensureSpecialistPlansArchive();
    const records = (App.state.fitness && Array.isArray(App.state.fitness.inbody)) ? App.state.fitness.inbody : [];
    const profile = App.state.profile || {};
    const exportDate = todayISO();
    const first = records[0];
    const latest = records[records.length - 1];
    const wDiff = first && latest && first.weight && latest.weight ? (latest.weight - first.weight).toFixed(1) : '--';
    const fDiff = first && latest && first.fatMass && latest.fatMass ? (latest.fatMass - first.fatMass).toFixed(1) : '--';
    const mDiff = first && latest && first.smm && latest.smm ? (latest.smm - first.smm).toFixed(1) : '--';

    const timelineRows = plans
      .slice()
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
      .map((plan) => {
        const linked = findLinkedInbodyForPlan(plan).rec;
        return `
          <div class="card">
            <div class="card-head">
              <div>
                <h3>🥗 ${escapeHtml(plan.title || 'خطة غذائية من الأخصائية')}</h3>
                <div class="muted">📅 تاريخ الزيارة: ${escapeHtml(plan.date || '--')}</div>
              </div>
              ${linked ? `<span class="pill">📈 InBody ${escapeHtml(linked.date || '')} • الوزن: ${linked.weight ?? '--'} kg</span>` : ''}
            </div>
            ${plan.portionsSummary ? `<p><strong>⚖️ الحصص بالجرام:</strong> ${escapeHtml(plan.portionsSummary)}</p>` : ''}
            ${plan.mealsAndSoups ? `<div class="box"><strong>🍽️ الوجبات والشوربات:</strong><pre>${escapeHtml(plan.mealsAndSoups)}</pre></div>` : ''}
            ${plan.specialistNotes ? `<div class="note"><strong>🩺 ملاحظات الأخصائية:</strong> ${escapeHtml(plan.specialistNotes)}</div>` : ''}
            ${
              linked
                ? `<div class="metrics">
                    <span>⚖️ الوزن: <b>${linked.weight ?? '--'} kg</b></span>
                    <span>🔥 الدهون: <b>${linked.fatMass ?? '--'} kg (${linked.pbf ?? '--'}%)</b></span>
                    <span>💪 العضلات: <b>${linked.smm ?? '--'} kg</b></span>
                    <span>📊 BMI: <b>${linked.bmi || computeAutoBmi(linked.weight) || '--'}</b></span>
                    ${linked.waistCm ? `<span>📐 محيط البطن: <b>${linked.waistCm} سم</b></span>` : ''}
                    ${linked.vfl ? `<span>🎯 الدهون الحشوية: <b>${linked.vfl}</b></span>` : ''}
                    ${linked.totalScore ? `<span>⭐ النتيجة: <b>${linked.totalScore}/100</b></span>` : ''}
                  </div>`
                : ''
            }
          </div>`;
      })
      .join('');

    const inbodyTableRows = records
      .map(
        (r) => `
          <tr>
            <td>${escapeHtml(r.date || '--')}</td>
            <td>${r.weight ?? '--'}</td>
            <td>${r.fatMass ?? '--'}</td>
            <td>${r.pbf ?? '--'}%</td>
            <td>${r.smm ?? '--'}</td>
            <td>${r.bmi || computeAutoBmi(r.weight) || '--'}</td>
            <td>${r.vfl ?? '--'}</td>
            <td>${r.waistCm ?? '--'}</td>
            <td>${r.totalScore ?? '--'}</td>
            <td>${escapeHtml(r.specialistNote || '—')}</td>
          </tr>`
      )
      .join('');

    const htmlDoc = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ملف خططي الغذائية وقياسات InBody الموحد — AuraFlow</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap');
    body { font-family: 'Tajawal', -apple-system, BlinkMacSystemFont, sans-serif; background: #FDFBF7; color: #2E2938; margin: 0; padding: 24px; line-height: 1.7; }
    .wrap { max-width: 960px; margin: 0 auto; }
    .hero { background: linear-gradient(135deg, #FFF5EC, #F3EDFF); border: 1px solid #E8DFEE; border-radius: 18px; padding: 22px 24px; margin-bottom: 20px; }
    .hero h1 { margin: 0 0 6px; font-size: 1.5rem; color: #3D2C4D; }
    .muted { color: #6E657D; font-size: 0.9rem; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 16px 0 24px; }
    .stat { background: #FFFFFF; border: 1px solid #EAE4F0; border-radius: 12px; padding: 12px; text-align: center; }
    .stat b { display: block; font-size: 1.2rem; color: #3D2C4D; margin-top: 4px; }
    .section-title { font-size: 1.15rem; color: #3D2C4D; margin: 24px 0 12px; border-bottom: 2px solid #EDE6F5; padding-bottom: 6px; }
    .card { background: #FFFFFF; border: 1px solid #EAE4F0; border-radius: 14px; padding: 16px; margin-bottom: 14px; page-break-inside: avoid; }
    .card-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
    .card-head h3 { margin: 0; font-size: 1.05rem; }
    .pill { background: #EEF6FF; color: #255C99; border-radius: 999px; padding: 4px 12px; font-size: 0.82rem; font-weight: 700; }
    .box { background: #FAF8FC; border-radius: 10px; padding: 10px 12px; margin: 8px 0; }
    .box pre { margin: 6px 0 0; font-family: inherit; white-space: pre-wrap; }
    .note { background: #FFF8EB; border-right: 4px solid #E6A94D; border-radius: 8px; padding: 8px 12px; margin: 8px 0; }
    .metrics { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .metrics span { background: #F5F2FA; border-radius: 8px; padding: 4px 10px; font-size: 0.84rem; }
    table { width: 100%; border-collapse: collapse; background: #FFF; border-radius: 12px; overflow: hidden; font-size: 0.85rem; }
    th, td { border: 1px solid #EAE4F0; padding: 8px 10px; text-align: center; }
    th { background: #F4EFFA; color: #3D2C4D; }
    .print-btn { background: #6D5BD0; color: #fff; border: none; border-radius: 10px; padding: 8px 16px; font-family: inherit; font-weight: 700; cursor: pointer; }
    @media print { body { background: #FFF; padding: 0; } .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <h1>📂 ملف خططي الغذائية وقياسات InBody الموحد</h1>
          <div class="muted">تصدير من AuraFlow v52 بتاريخ ${escapeHtml(exportDate)} • الطول: ${profile.heightCm || 153} سم • الوزن الهدف: ${profile.targetWeight || 55.4} كجم</div>
        </div>
        <button class="print-btn no-print" onclick="window.print()">🖨️ طباعة / حفظ كـ PDF</button>
      </div>
    </div>

    <div class="stats">
      <div class="stat"><span class="muted">📂 عدد الخطط</span><b>${plans.length}</b></div>
      <div class="stat"><span class="muted">📈 قياسات InBody</span><b>${records.length}</b></div>
      <div class="stat"><span class="muted">⚖️ التغيّر بالوزن</span><b>${wDiff !== '--' ? `${Number(wDiff) > 0 ? '+' : ''}${wDiff} kg` : '--'}</b></div>
      <div class="stat"><span class="muted">🔥 التغيّر بالدهون</span><b>${fDiff !== '--' ? `${Number(fDiff) > 0 ? '+' : ''}${fDiff} kg` : '--'}</b></div>
      <div class="stat"><span class="muted">💪 التغيّر بالعضلات</span><b>${mDiff !== '--' ? `${Number(mDiff) > 0 ? '+' : ''}${mDiff} kg` : '--'}</b></div>
    </div>

    <h2 class="section-title">🗓️ السجل الزمني لخطط الأخصائية مقرونة بنتائج InBody</h2>
    ${timelineRows || '<p class="muted">لا توجد خطط غذائية محفوظة في الأرشيف بعد.</p>'}

    <h2 class="section-title">📊 جدول تطوّر جميع قياسات InBody (من أول زيارة حتى اليوم)</h2>
    <table>
      <thead>
        <tr>
          <th>التاريخ</th><th>الوزن (kg)</th><th>الدهون (kg)</th><th>PBF%</th><th>العضلات (kg)</th><th>BMI</th><th>VFL</th><th>البطن (سم)</th><th>النتيجة</th><th>تعليق الأخصائية</th>
        </tr>
      </thead>
      <tbody>
        ${inbodyTableRows || '<tr><td colspan="10">لا توجد قياسات مسجلة بعد</td></tr>'}
      </tbody>
    </table>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AuraFlow-Unified-Plans-InBody-${exportDate}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    burstSparkles();
    showToast('⬇️ تم تصدير ملف خططي وقياسات InBody الموحد (HTML جاهز للطباعة أو الحفظ كـ PDF)!');
  };

  const bindUnifiedPlansArchiveEvents = () => {
    const sec = $('#unifiedPlansArchiveSection');
    if (!sec) return;

    const resetPlanForm = () => {
      editingSpecialistPlanId = null;
      if ($('#specialistPlanFormHeading')) $('#specialistPlanFormHeading').textContent = '📝 إضافة خطة غذائية من الأخصائية';
      if ($('#spPlanTitle')) $('#spPlanTitle').value = '';
      if ($('#spPlanDate')) $('#spPlanDate').value = todayISO();
      if ($('#spPlanLinkedInbody')) $('#spPlanLinkedInbody').value = 'auto';
      if ($('#spPlanPortions')) $('#spPlanPortions').value = '';
      if ($('#spPlanMeals')) $('#spPlanMeals').value = '';
      if ($('#spPlanNotes')) $('#spPlanNotes').value = '';
      if ($('#specialistPlanFormPanel')) $('#specialistPlanFormPanel').classList.add('hidden');
    };

    if ($('#toggleAddSpecialistPlanBtn')) {
      $('#toggleAddSpecialistPlanBtn').addEventListener('click', () => {
        const panel = $('#specialistPlanFormPanel');
        if (!panel) return;
        const willOpen = panel.classList.contains('hidden');
        if (willOpen) {
          resetPlanForm();
          panel.classList.remove('hidden');
          if ($('#spPlanTitle')) $('#spPlanTitle').focus();
        } else {
          resetPlanForm();
        }
      });
    }

    if ($('#cancelEditSpecialistPlanBtn')) {
      $('#cancelEditSpecialistPlanBtn').addEventListener('click', resetPlanForm);
    }

    if ($('#pullPlanFromMealPrepBtn')) {
      $('#pullPlanFromMealPrepBtn').addEventListener('click', () => {
        const mp = App.state.kitchen && App.state.kitchen.mealPrepPlanner;
        if (!mp) {
          showToast('⚠️ لم يتم تعبئة منظّم خطتي بعد.');
          return;
        }
        const specs = mp.mySpecs || {};
        const items = (mp.weeklyPrepPlan && mp.weeklyPrepPlan.mine) || [];
        if ($('#spPlanPortions')) {
          $('#spPlanPortions').value = `بروتين ${specs.proteinGrams || 120} جم • كارب ${specs.carbGrams || 100} جم • خضار: ${specs.veggiesNote || 'سلطة'} • شوربة: ${specs.soupExtras || 'شوربة صحية'}`;
        }
        if ($('#spPlanMeals')) {
          $('#spPlanMeals').value = items.length
            ? items.map((i) => `• ${i.item}${i.marinade ? ` (${i.marinade})` : ''}: ${i.count} علب × ${i.gramsPerBox} جم`).join('\n')
            : (App.state.kitchen.myMeals || '');
        }
        if ($('#spPlanNotes') && specs.notes && !$('#spPlanNotes').value) {
          $('#spPlanNotes').value = specs.notes;
        }
        showToast('✨ تم جلب تفاصيل خطتكِ من منظّم التجهيز المسبق!');
      });
    }

    if ($('#saveSpecialistPlanBtn')) {
      $('#saveSpecialistPlanBtn').addEventListener('click', () => {
        const title = ($('#spPlanTitle') && $('#spPlanTitle').value.trim()) || '';
        const date = ($('#spPlanDate') && $('#spPlanDate').value) || todayISO();
        const linkedInbodyId = ($('#spPlanLinkedInbody') && $('#spPlanLinkedInbody').value) || 'auto';
        const portionsSummary = ($('#spPlanPortions') && $('#spPlanPortions').value.trim()) || '';
        const mealsAndSoups = ($('#spPlanMeals') && $('#spPlanMeals').value.trim()) || '';
        const specialistNotes = ($('#spPlanNotes') && $('#spPlanNotes').value.trim()) || '';

        if (!title && !portionsSummary && !mealsAndSoups) {
          showToast('⚠️ اكتبي عنوان الخطة أو تفاصيل الحصص أولاً.');
          return;
        }

        const archive = ensureSpecialistPlansArchive();
        if (editingSpecialistPlanId) {
          const existing = archive.find((p) => String(p.id) === String(editingSpecialistPlanId));
          if (existing) {
            existing.title = title || 'خطة غذائية من الأخصائية';
            existing.date = date;
            existing.linkedInbodyId = linkedInbodyId;
            existing.portionsSummary = portionsSummary;
            existing.mealsAndSoups = mealsAndSoups;
            existing.specialistNotes = specialistNotes;
          }
          showToast('💾 تم تحديث الخطة الغذائية في الأرشيف الموحد!');
        } else {
          archive.push({
            id: uid(),
            title: title || `خطة زيارة ${date}`,
            date,
            linkedInbodyId,
            portionsSummary,
            mealsAndSoups,
            specialistNotes
          });
          showToast('📂 تم حفظ الخطة وربطها بقياس InBody في الأرشيف الموحد!');
        }

        saveState();
        resetPlanForm();
        renderUnifiedPlansArchive();
        burstSparkles();
      });
    }

    if ($('#openUnifiedPlansModalBtn')) {
      $('#openUnifiedPlansModalBtn').addEventListener('click', openUnifiedPlansAndInbodyModal);
    }
    if ($('#exportUnifiedHealthFileBtn')) {
      $('#exportUnifiedHealthFileBtn').addEventListener('click', exportUnifiedHealthFile);
    }
    if ($('#exportUnifiedHealthFileModalBtn')) {
      $('#exportUnifiedHealthFileModalBtn').addEventListener('click', exportUnifiedHealthFile);
    }

    // Delegated clicks for Edit / Delete plan inside Timeline
    sec.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-sp-plan]');
      if (editBtn) {
        const archive = ensureSpecialistPlansArchive();
        const plan = archive.find((p) => String(p.id) === editBtn.dataset.editSpPlan);
        if (!plan) return;
        editingSpecialistPlanId = plan.id;
        if ($('#specialistPlanFormHeading')) $('#specialistPlanFormHeading').textContent = '✏️ تعديل الخطة الغذائية المحفوظة';
        if ($('#spPlanTitle')) $('#spPlanTitle').value = plan.title || '';
        if ($('#spPlanDate')) $('#spPlanDate').value = plan.date || todayISO();
        if ($('#spPlanLinkedInbody')) $('#spPlanLinkedInbody').value = plan.linkedInbodyId || 'auto';
        if ($('#spPlanPortions')) $('#spPlanPortions').value = plan.portionsSummary || '';
        if ($('#spPlanMeals')) $('#spPlanMeals').value = plan.mealsAndSoups || '';
        if ($('#spPlanNotes')) $('#spPlanNotes').value = plan.specialistNotes || '';
        if ($('#specialistPlanFormPanel')) $('#specialistPlanFormPanel').classList.remove('hidden');
        return;
      }

      const delBtn = e.target.closest('[data-del-sp-plan]');
      if (delBtn) {
        const archive = ensureSpecialistPlansArchive();
        const idx = archive.findIndex((p) => String(p.id) === delBtn.dataset.delSpPlan);
        if (idx !== -1) {
          archive.splice(idx, 1);
          saveState();
          renderUnifiedPlansArchive();
          showToast('🗑️ تم حذف الخطة من الأرشيف.');
        }
      }
    });

    // Allow clicking "عرض التقرير الكامل" inside the Unified Modal too
    if ($('#unifiedPlansModalBody')) {
      $('#unifiedPlansModalBody').addEventListener('click', (e) => {
        const viewBtn = e.target.closest('[data-view-inbody]');
        if (viewBtn) {
          openInbodyReportModal(Number(viewBtn.dataset.viewInbody));
        }
      });
    }
  };

  // =========================================================================
  // v62: Outfit & Upcoming Events Planner (`state.wardrobe.outfitEvents`)
  // =========================================================================
  const OUTFIT_EVENT_TEMPLATES = {
    camp: [
      { name: 'جاكيت دافئ', status: 'buy', price: 180 },
      { name: 'بلوفر / توب دافئ', status: 'owned', price: 0 },
      { name: 'بنطلون مريح', status: 'owned', price: 0 },
      { name: 'شوز / بوت مناسب للرمل والبرد', status: 'buy', price: 220 },
      { name: 'شنطة كروس عملية', status: 'owned', price: 0 },
      { name: 'شال / قبعة شتوية', status: 'buy', price: 65 },
      { name: 'مرطب مكياج وعناية للبرد (آمن للأرتيكاريا)', status: 'owned', price: 0 }
    ],
    evening: [
      { name: 'فستان / طقم سهرة أنيق', status: 'buy', price: 320 },
      { name: 'حذاء كعب أو مريح للسهرة', status: 'owned', price: 0 },
      { name: 'شنطة سهرة ناعمة', status: 'owned', price: 0 },
      { name: 'إكسسوارات هادئة', status: 'owned', price: 0 },
      { name: 'عباية مناسبة للسهرة', status: 'owned', price: 0 },
      { name: 'مستلزمات مكياج وعناية قبل السهرة', status: 'owned', price: 0 }
    ],
    dayout: [
      { name: 'توب / بلوزة نهارية ناعمة', status: 'owned', price: 0 },
      { name: 'بنطلون / تنورة مريحة', status: 'owned', price: 0 },
      { name: 'شوز مريح للمشي', status: 'owned', price: 0 },
      { name: 'شنطة كروس يومية', status: 'owned', price: 0 },
      { name: 'نظارة شمسية + واقي شمس', status: 'owned', price: 0 }
    ],
    formal: [
      { name: 'طقم / فستان رسمي مرتب', status: 'buy', price: 280 },
      { name: 'عباية رسمية أنيقة', status: 'owned', price: 0 },
      { name: 'شوز كلاسيكي مريح', status: 'owned', price: 0 },
      { name: 'شنطة كلاسيكية', status: 'owned', price: 0 }
    ],
    custom: [
      { name: 'القطعة الأساسية (فستان / توب)', status: 'owned', price: 0 },
      { name: 'الشوز المناسب', status: 'owned', price: 0 },
      { name: 'الشنطة والإكسسوارات', status: 'owned', price: 0 }
    ]
  };

  const ensureOutfitEventsState = () => {
    if (!App.state.wardrobe || typeof App.state.wardrobe !== 'object') {
      App.state.wardrobe = defaultState().wardrobe;
    }
    if (!Array.isArray(App.state.wardrobe.outfitEvents)) {
      App.state.wardrobe.outfitEvents = [];
    }
    return App.state.wardrobe.outfitEvents;
  };

  const renderOutfitEvents = () => {
    const container = $('#outfitEventsList');
    if (!container) return;
    const events = ensureOutfitEventsState();

    const totalMissingCostAll = events.reduce((acc, ev) => {
      const m = (ev.pieces || []).filter((p) => p && p.status === 'buy');
      return acc + m.reduce((s, p) => s + Math.max(0, Number(p.price) || 0), 0);
    }, 0);

    if ($('#outfitEventsCountBadge')) {
      $('#outfitEventsCountBadge').textContent = `${events.length} مناسبات قادمة`;
    }
    if ($('#outfitEventsMissingCostBadge')) {
      $('#outfitEventsMissingCostBadge').textContent = `الناقص: ${totalMissingCostAll.toLocaleString('ar-SA')} ر.س`;
    }

    if (!events.length) {
      container.innerHTML = `
        <div class="glass-card-inner oe-empty-box">
          <div style="font-size:1.4rem; margin-bottom:6px;">👗✨</div>
          <strong>لا توجد مناسبات مضافة بعد</strong>
          <p class="text-muted mt-4" style="font-size:0.83rem;">أضيفي مناسبتكِ القادمة (مثل: 🏕️ مخيم شتوي، ✨ سهرة، ☕ طلعة نهارية) وسيجهّز لكِ التطبيق قائمة قطع اللوك الكامل، عدّاد الشحن الذكي، وحجز المبلغ من صندوق الملابس في ماليتي 🤍</p>
        </div>`;
      return;
    }

    const sorted = [...events].sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31'));

    container.innerHTML = sorted
      .map((ev) => {
        const d = ev.date ? daysUntil(ev.date) : null;
        const pieces = Array.isArray(ev.pieces) ? ev.pieces : [];
        const missingPieces = pieces.filter((p) => p && p.status === 'buy');
        const ownedPieces = pieces.filter((p) => p && p.status === 'owned');
        const missingCost = missingPieces.reduce((s, p) => s + Math.max(0, Number(p.price) || 0), 0);
        const reserved = Math.max(0, Number(ev.reservedAmount) || 0);
        const showShippingAlert = d !== null && d >= 0 && d < 12 && missingPieces.length > 0;
        const cdLabel =
          d === null
            ? 'بدون تاريخ محدد'
            : d === 0
              ? 'اليوم! ✨'
              : d > 0
                ? `متبقي ${d} يوم`
                : `مضى ${Math.abs(d)} يوم`;
        const catIcon = ev.category === 'camp' ? '🏕️' : ev.category === 'evening' ? '✨' : ev.category === 'dayout' ? '☕' : ev.category === 'formal' ? '🎀' : '👗';

        return `
      <div class="glass-card-inner oe-event-card ${showShippingAlert ? 'is-shipping-urgent' : ''}" data-oe-id="${escapeHtml(String(ev.id))}">
        <div class="flex-between mb-8" style="gap:8px; flex-wrap:wrap;">
          <div>
            <strong style="font-size:1rem;">${catIcon} ${escapeHtml(ev.title)}</strong>
            <div class="text-muted" style="font-size:0.79rem;">
              ${ev.date ? `📅 ${escapeHtml(ev.date)} • ` : ''}${escapeHtml(ev.vibe || 'كاجوال')} • ✅ ${ownedPieces.length} متوفر • 🛍️ ${missingPieces.length} ناقص
            </div>
          </div>
          <div class="flex-gap" style="flex-wrap:wrap;">
            <span class="badge ${showShippingAlert ? 'badge-rose' : d !== null && d <= 20 && d >= 0 ? 'badge-gold' : 'badge-sky'}">${cdLabel}</span>
            <button type="button" class="btn btn-sm" data-oe-gen-template="${escapeHtml(String(ev.id))}" title="توليد قالب قطع جاهز حسب نوع المناسبة">⚡ قالب جاهز</button>
            <button type="button" class="btn btn-sm" data-oe-del-event="${escapeHtml(String(ev.id))}" title="حذف المناسبة">✕</button>
          </div>
        </div>

        ${
          showShippingAlert
            ? `<div class="oe-shipping-alert mb-10">⏰ يُنصح بإتمام طلب القطع الناقصة الآن لضمان وصول الشحن قبل الموعد</div>`
            : ''
        }

        <div class="oe-pieces-list mb-10">
          ${
            pieces.length
              ? pieces
                  .map(
                    (p) => `
              <div class="oe-piece-row ${p.status === 'owned' ? 'is-owned' : 'is-buy'}">
                <button type="button" class="btn btn-sm oe-status-toggle ${p.status === 'owned' ? 'btn-mint' : 'btn-peach'}" data-oe-toggle-piece="${escapeHtml(String(ev.id))}:${escapeHtml(String(p.id))}" title="تبديل الحالة بين متوفر في دولابي وأحتاج شراءه">
                  ${p.status === 'owned' ? '✅ متوفر في دولابي' : '🛍️ أحتاج شراءه'}
                </button>
                <span class="oe-piece-name">${escapeHtml(p.name)}</span>
                <div class="flex-gap" style="flex-shrink:0;">
                  ${p.status === 'buy' && Number(p.price) > 0 ? `<span class="badge badge-gold">${Number(p.price).toLocaleString('ar-SA')} ر.س</span>` : ''}
                  ${p.url ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-sky">🔗 المتجر</a>` : ''}
                  <button type="button" class="btn btn-sm" data-oe-del-piece="${escapeHtml(String(ev.id))}:${escapeHtml(String(p.id))}" title="حذف القطعة">✕</button>
                </div>
              </div>`
                  )
                  .join('')
              : '<p class="text-muted" style="font-size:0.8rem;">لا توجد قطع بعد — أضيفي قطع الأوتفيت أدناه أو اضغطي «⚡ قالب جاهز» ✨</p>'
          }
        </div>

        <div class="oe-add-piece-row mb-10">
          <input type="text" placeholder="اسم القطعة (مثلاً: جاكيت بيج، بوت شتوي...)" data-oe-piece-name="${escapeHtml(String(ev.id))}" />
          <select data-oe-piece-status="${escapeHtml(String(ev.id))}" style="flex:0.55 1 130px;">
            <option value="buy">🛍️ أحتاج شراءه</option>
            <option value="owned">✅ متوفر في دولابي</option>
          </select>
          <input type="number" min="0" step="10" placeholder="السعر (ر.س)" class="hb-mini-num" data-oe-piece-price="${escapeHtml(String(ev.id))}" />
          <input type="url" placeholder="رابط اختياري (شي إن / المتجر)" data-oe-piece-url="${escapeHtml(String(ev.id))}" />
          <button type="button" class="btn btn-sm btn-primary" data-oe-add-piece="${escapeHtml(String(ev.id))}">+ قطعة</button>
        </div>

        <div class="oe-footer-bar">
          <div class="flex-gap" style="flex-wrap:wrap;">
            <span class="badge ${missingCost > 0 ? 'badge-gold' : 'badge-mint'}">
              ${missingCost > 0 ? `إجمالي تكلفة القطع الناقصة فقط: ${missingCost.toLocaleString('ar-SA')} ر.س` : '✨ لا توجد تكلفة قطع ناقصة'}
            </span>
            ${reserved > 0 ? `<span class="badge badge-mint">✓ محجوز من صندوق الملابس: ${reserved.toLocaleString('ar-SA')} ر.س</span>` : ''}
          </div>
          ${
            missingCost > 0
              ? `<button type="button" class="btn btn-sm btn-gold" data-oe-reserve-fund="${escapeHtml(String(ev.id))}">💸 حجز المبلغ من صندوق الملابس في ماليتي</button>`
              : ''
          }
        </div>
      </div>`;
      })
      .join('');
  };

  const bindOutfitEvents = () => {
    const addBtn = $('#addOutfitEventBtn');
    if (addBtn) {
      addBtn.addEventListener('click', (e) => {
        const titleEl = $('#oeTitleInput');
        const dateEl = $('#oeDateInput');
        const catEl = $('#oeCategorySelect');
        const vibeEl = $('#oeVibeSelect');
        const tplEl = $('#oeAutoTemplateCheck');
        const title = titleEl ? titleEl.value.trim() : '';
        if (!title) return showToast('اكتبي اسم المناسبة القادمة أولاً 👗✨');
        const category = catEl ? catEl.value : 'custom';
        const vibe = vibeEl ? vibeEl.value : 'كاجوال';
        const date = dateEl ? dateEl.value : '';
        const useTemplate = tplEl ? tplEl.checked : true;
        const pieces = useTemplate
          ? (OUTFIT_EVENT_TEMPLATES[category] || OUTFIT_EVENT_TEMPLATES.custom).map((t, idx) => ({
              id: `op-${Date.now()}-${idx}`,
              name: t.name,
              status: t.status,
              price: t.price,
              url: ''
            }))
          : [];
        const events = ensureOutfitEventsState();
        events.unshift({
          id: `oe-${Date.now()}`,
          title,
          date,
          category,
          vibe,
          reservedAmount: 0,
          pieces
        });
        if (titleEl) titleEl.value = '';
        if (dateEl) dateEl.value = '';
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderOutfitEvents();
        if (App.renderOverview) App.renderOverview();
        if (App.renderFinance) App.renderFinance();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`👗✨ تمت إضافة مناسبة "${title}" بنجاح!`);
      });
    }

    document.addEventListener('click', (e) => {
      const card = e.target.closest('#outfitEventsCard');
      if (!card) return;
      const events = ensureOutfitEventsState();

      // Generate template pieces for an event
      const genBtn = e.target.closest('[data-oe-gen-template]');
      if (genBtn) {
        const ev = events.find((x) => String(x.id) === String(genBtn.dataset.oeGenTemplate));
        if (!ev) return;
        const tpl = OUTFIT_EVENT_TEMPLATES[ev.category] || OUTFIT_EVENT_TEMPLATES.custom;
        const existingNames = new Set((ev.pieces || []).map((p) => String(p.name || '').trim()));
        let added = 0;
        tpl.forEach((t, idx) => {
          if (!existingNames.has(t.name)) {
            ev.pieces.push({ id: `op-${Date.now()}-${idx}`, name: t.name, status: t.status, price: t.price, url: '' });
            added += 1;
          }
        });
        saveState();
        renderOutfitEvents();
        if (App.renderOverview) App.renderOverview();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(added > 0 ? `⚡ تمت إضافة ${added} قطع من قالب المناسبة!` : 'جميع قطع القالب مضافة بالفعل ✨');
        return;
      }

      // Delete event
      const delEvBtn = e.target.closest('[data-oe-del-event]');
      if (delEvBtn) {
        const idx = events.findIndex((x) => String(x.id) === String(delEvBtn.dataset.oeDelEvent));
        if (idx >= 0) {
          const [removed] = events.splice(idx, 1);
          saveState();
          renderOutfitEvents();
          if (App.renderOverview) App.renderOverview();
          if (App.renderFinance) App.renderFinance();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
          showToast(`🗑️ تم حذف مناسبة "${removed.title}"`, {
            onUndo: () => {
              events.splice(idx, 0, removed);
              saveState();
              renderOutfitEvents();
              if (App.renderOverview) App.renderOverview();
              if (App.renderFinance) App.renderFinance();
              if (App.renderCollapsedCards) App.renderCollapsedCards();
            }
          });
        }
        return;
      }

      // Add piece to event
      const addPieceBtn = e.target.closest('[data-oe-add-piece]');
      if (addPieceBtn) {
        const evId = addPieceBtn.dataset.oeAddPiece;
        const ev = events.find((x) => String(x.id) === String(evId));
        if (!ev) return;
        const evCard = addPieceBtn.closest('.oe-event-card');
        const nameEl = evCard && evCard.querySelector(`[data-oe-piece-name="${CSS.escape(String(evId))}"]`);
        const statusEl = evCard && evCard.querySelector(`[data-oe-piece-status="${CSS.escape(String(evId))}"]`);
        const priceEl = evCard && evCard.querySelector(`[data-oe-piece-price="${CSS.escape(String(evId))}"]`);
        const urlEl = evCard && evCard.querySelector(`[data-oe-piece-url="${CSS.escape(String(evId))}"]`);
        const name = nameEl ? nameEl.value.trim() : '';
        if (!name) return showToast('اكتبي اسم القطعة أولاً 👗');
        const status = statusEl && statusEl.value === 'owned' ? 'owned' : 'buy';
        const price = Math.max(0, Number(priceEl && priceEl.value) || 0);
        const url = urlEl ? urlEl.value.trim() : '';
        ev.pieces = Array.isArray(ev.pieces) ? ev.pieces : [];
        ev.pieces.push({ id: `op-${Date.now()}`, name, status, price, url });
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderOutfitEvents();
        if (App.renderOverview) App.renderOverview();
        if (App.renderFinance) App.renderFinance();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        showToast(`✨ تمت إضافة "${name}" إلى ${ev.title}`);
        return;
      }

      // Toggle piece status (owned <-> buy)
      const togglePieceBtn = e.target.closest('[data-oe-toggle-piece]');
      if (togglePieceBtn) {
        const [evId, pId] = String(togglePieceBtn.dataset.oeTogglePiece || '').split(':');
        const ev = events.find((x) => String(x.id) === evId);
        const piece = ev && (ev.pieces || []).find((p) => String(p.id) === pId);
        if (piece) {
          piece.status = piece.status === 'owned' ? 'buy' : 'owned';
          if (piece.status === 'owned') burstSparkles(e.clientX, e.clientY);
          saveState();
          renderOutfitEvents();
          if (App.renderOverview) App.renderOverview();
          if (App.renderFinance) App.renderFinance();
          if (App.renderCollapsedCards) App.renderCollapsedCards();
        }
        return;
      }

      // Delete piece
      const delPieceBtn = e.target.closest('[data-oe-del-piece]');
      if (delPieceBtn) {
        const [evId, pId] = String(delPieceBtn.dataset.oeDelPiece || '').split(':');
        const ev = events.find((x) => String(x.id) === evId);
        if (ev && Array.isArray(ev.pieces)) {
          const idx = ev.pieces.findIndex((p) => String(p.id) === pId);
          if (idx >= 0) {
            const [removed] = ev.pieces.splice(idx, 1);
            saveState();
            renderOutfitEvents();
            if (App.renderOverview) App.renderOverview();
            if (App.renderFinance) App.renderFinance();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
            showToast(`🗑️ تم حذف "${removed.name}"`, {
              onUndo: () => {
                ev.pieces.splice(idx, 0, removed);
                saveState();
                renderOutfitEvents();
                if (App.renderOverview) App.renderOverview();
                if (App.renderFinance) App.renderFinance();
                if (App.renderCollapsedCards) App.renderCollapsedCards();
              }
            });
          }
        }
        return;
      }

      // Reserve missing pieces cost from Wardrobe Fund in Finance
      const reserveBtn = e.target.closest('[data-oe-reserve-fund]');
      if (reserveBtn) {
        const ev = events.find((x) => String(x.id) === String(reserveBtn.dataset.oeReserveFund));
        if (!ev) return;
        const missingCost = (ev.pieces || [])
          .filter((p) => p && p.status === 'buy')
          .reduce((s, p) => s + Math.max(0, Number(p.price) || 0), 0);
        if (missingCost <= 0) return showToast('لا توجد قطع ناقصة بتكلفة لحجزها ✨');
        if (!App.state.finance) App.state.finance = defaultState().finance;
        if (!App.state.finance.personalWallet) App.state.finance.personalWallet = defaultState().finance.personalWallet;
        const wf = App.state.finance.personalWallet.wardrobeFund;
        const prevBal = Math.max(0, Number(wf.balance) || 0);
        const prevRes = Math.max(0, Number(wf.reserved) || 0);
        const prevEvRes = Math.max(0, Number(ev.reservedAmount) || 0);
        const deltaNeed = Math.max(0, missingCost - prevEvRes);
        if (deltaNeed <= 0) {
          return showToast('تم حجز كامل تكلفة القطع الناقصة لهذه المناسبة بالفعل ✅');
        }
        const reserveNow = prevBal > 0 ? Math.min(prevBal, deltaNeed) : deltaNeed;
        wf.balance = Math.max(0, prevBal - reserveNow);
        wf.reserved = prevRes + reserveNow;
        ev.reservedAmount = prevEvRes + reserveNow;
        const logId = `wfl-${Date.now()}`;
        wf.log = Array.isArray(wf.log) ? wf.log : [];
        wf.log.push({
          id: logId,
          type: 'reserve',
          amount: reserveNow,
          note: `حجز أوتفيت: ${ev.title}`,
          date: todayISO()
        });
        burstSparkles(e.clientX, e.clientY);
        saveState();
        renderOutfitEvents();
        if (App.renderFinance) App.renderFinance();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
        const msg =
          prevBal >= deltaNeed
            ? `💸✨ تم حجز ${reserveNow.toLocaleString('ar-SA')} ر.س من صندوق الملابس لمناسبة "${ev.title}"!`
            : `💸 تم تسجيل حجز ${reserveNow.toLocaleString('ar-SA')} ر.س لمناسبة "${ev.title}" في صندوق الملابس (يمكنكِ تغذية الصندوق في تبويب ماليتي) ✨`;
        showToast(msg, {
          onUndo: () => {
            wf.balance = prevBal;
            wf.reserved = prevRes;
            ev.reservedAmount = prevEvRes;
            wf.log = (wf.log || []).filter((l) => l.id !== logId);
            saveState();
            renderOutfitEvents();
            if (App.renderFinance) App.renderFinance();
            if (App.renderCollapsedCards) App.renderCollapsedCards();
          }
        });
      }
    });
  };

  App.renderSpecialistStock = renderSpecialistStock;
  App.renderPeriodicHealthCare = renderPeriodicHealthCare;
  App.renderUnifiedPlansArchive = renderUnifiedPlansArchive;
  App.exportUnifiedHealthFile = exportUnifiedHealthFile;

  App.renderHealth = renderHealth;
  App.renderBabyFoundBox = renderBabyFoundBox;
  App.isBabyFoundBoxVisible = isBabyFoundBoxVisible;
  App.renderSkincareProtocol = renderSkincareProtocol;
  App.renderInbodyChart = renderInbodyChart;
  App.renderWeeklyHealthChart = renderWeeklyHealthChart;
  App.renderFitness = renderFitness;
  // =========================================================================
  // v62: Emergency Medical & Quick Health ID Card (`state.health.emergencyMedical`)
  // =========================================================================
  const ensureEmergencyMedicalState = () => {
    if (!App.state.health || typeof App.state.health !== 'object') {
      App.state.health = defaultState().health;
    }
    const defEm = defaultState().health.emergencyMedical;
    if (!App.state.health.emergencyMedical || typeof App.state.health.emergencyMedical !== 'object') {
      App.state.health.emergencyMedical = { ...defEm };
    }
    return App.state.health.emergencyMedical;
  };

  const renderEmergencyMedical = () => {
    if (!$('#emergencyMedicalCard')) return;
    const em = ensureEmergencyMedicalState();
    const setIdle = (sel, val) => {
      const el = $(sel);
      if (el && document.activeElement !== el) el.value = val || '';
    };
    setIdle('#emBloodInput', em.bloodType);
    setIdle('#emContactNameInput', em.emergencyContactName);
    setIdle('#emContactPhoneInput', em.emergencyContactPhone);
    setIdle('#emUrticariaMedsInput', em.urticariaMeds);
    setIdle('#emEczemaMedsInput', em.eczemaMeds);
    setIdle('#emAvoidancesInput', em.avoidances);
    setIdle('#emNotesInput', em.notes);
    if ($('#emBloodBadge')) {
      $('#emBloodBadge').textContent = `🩸 الفصيلة: ${em.bloodType || 'غير محددة'}`;
    }
  };

  const bindEmergencyMedicalEvents = () => {
    const fieldMap = [
      ['#emBloodInput', 'bloodType'],
      ['#emContactNameInput', 'emergencyContactName'],
      ['#emContactPhoneInput', 'emergencyContactPhone'],
      ['#emUrticariaMedsInput', 'urticariaMeds'],
      ['#emEczemaMedsInput', 'eczemaMeds'],
      ['#emAvoidancesInput', 'avoidances'],
      ['#emNotesInput', 'notes']
    ];
    fieldMap.forEach(([sel, key]) => {
      const el = $(sel);
      if (!el) return;
      const evType = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evType, () => {
        const em = ensureEmergencyMedicalState();
        em[key] = el.value.trim();
        if (key === 'bloodType' && $('#emBloodBadge')) {
          $('#emBloodBadge').textContent = `🩸 الفصيلة: ${em.bloodType || 'غير محددة'}`;
        }
        saveState();
        if (App.renderCollapsedCards) App.renderCollapsedCards();
      });
    });

    if ($('#emCopySummaryBtn')) {
      $('#emCopySummaryBtn').addEventListener('click', () => {
        const em = ensureEmergencyMedicalState();
        const lines = [
          '🩺 البطاقة الطبية المختصرة (AuraFlow)',
          `• فصيلة الدم: ${em.bloodType || 'غير محددة'}`,
          `• أدوية الأرتيكاريا المعتمدة: ${em.urticariaMeds || '-'}`,
          `• أدوية الإكزيما المعتمدة: ${em.eczemaMeds || '-'}`,
          `• الممنوعات الطبية والحساسيات: ${em.avoidances || '-'}`,
          `• رقم الطوارئ: ${em.emergencyContactName ? `${em.emergencyContactName} - ` : ''}${em.emergencyContactPhone || '-'}`,
          em.notes ? `• ملاحظات: ${em.notes}` : ''
        ].filter(Boolean).join('\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lines).then(
            () => showToast('📋 تم نسخ البطاقة الطبية المختصرة للحافظة ✨'),
            () => showToast('تعذر النسخ التلقائي — يمكنكِ نسخها يدوياً')
          );
        } else {
          showToast('📋 البطاقة جاهزة للعرض السريع ✨');
        }
      });
    }
  };

  // =========================================================================
  // v64-B: INTERACTIVE HOME FITNESS HUB (Event Countdown, 8 Tools Manager,
  // Weekly Sculpting & Posture Plan + Offline SVG Animated Library,
  // Fun Cardio + Timer, Fat-Burn Habits, Smartwatch Activity Logger)
  // =========================================================================
  const WORKOUT_DAY_META = {
    sun: { label: 'الأحد', jsDay: 0, title: '🍑 نحت الورك والأفخاذ وتوازن الحوض', sub: 'باند قماشي + أداة الفخذين والحوض — يوم الوزن الصباحي ثم انطلاقة قوية' },
    mon: { label: 'الإثنين', jsDay: 1, title: '🦋 رفع الصدر وفتح وتعديل الأكتاف', sub: 'أثقال 1.5 كجم + طوبة اليوجا + العصا — شد الجزء العلوي وتعديل القوام' },
    tue: { label: 'الثلاثاء', jsDay: 2, title: '⏳ شد البطن العميق ونحت الخصر بيلاتس', sub: 'الفاكيوم + العصا + تدرّج البلانك — تفعيل العضلة العميقة وتحديد الخصر' },
    wed: { label: 'الأربعاء', jsDay: 3, title: '🌸 شد الوجه والرقبة + مرونة الظهر والذراعين', sub: 'تحدي الوصول للظهر + الباند المطاطي ومقابض اليد — تناسق علوي ووجه مشدود' },
    thu: { label: 'الخميس', jsDay: 4, title: '🦵 الجزء السفلي كامل (الأفخاذ والمؤخرة والحوض)', sub: 'نحت شامل للجزء السفلي وتوازن عضلات الحوض وتخفيف الشد الأمامي' },
    fri: { label: 'الجمعة', jsDay: 5, title: '🧘‍♀️ استشفاء وإطالة القوام الكامل', sub: 'طوبة اليوجا والعصا — تمدد عميق للعمود الفقري والأكتاف وتجديد المرونة' },
    sat: { label: 'السبت', jsDay: 6, title: '🌿 تهدئة وتصريف السوائل (قبل وزن الأحد بيوم)', sub: 'إطالات لطيفة على الفرشة والطوبة + مشي خفيف 10–15 د + شد الوجه والرقبة (بدون مقاومة ثقيلة لمنع احتباس الماء قبل الميزان)' }
  };

  // v65: Warm-up & Cool-down Guided Sequences + Family Visit Light Routine
  const WARMUP_EXERCISES = [
    {
      id: 'wu-breath-shoulders', phase: 'warmup', name: 'تدوير الأكتاف وتنفس الإحماء العميق',
      tools: [], defaultSec: 45, reps: '10 دوائر للخلف + 5 أنفاس عميقة', easyReps: '6 دوائر بطيئة + 4 أنفاس',
      targetMuscle: 'مفاصل الأكتاف والرقبة والقفص الصدري',
      cue: 'حرّكي الكتفين بدوائر واسعة وبطيئة للخلف مع شهيق من الأنف وزفير طويل لتهيئة المفاصل.',
      steps: [
        'قفي أو اجلسي بظهر مستقيم وذراعين مسترخيتين على الجانبين.',
        'ارفعي الكتفين نحو الأذنين مع الشهيق ثم أرجعيهما للخلف والأسفل مع الزفير.',
        'أميلي الرأس بلطف يميناً ثم يساراً لمدة 5 ثوانٍ لكل جهة لفك شد الرقبة.'
      ],
      warnings: [
        'تجنّبي شدّ الرقبة أو رفع الذقن بقوة للأعلى.',
        'لا تستعجلي الحركة — الهدف تليين المفصل وتدفق الدم.'
      ],
      breath: 'شهيق هادئ 3 ثوانٍ من الأنف، ثم زفير طويل ومريح 4–5 ثوانٍ من الفم.',
      anim: 'stickrot'
    },
    {
      id: 'wu-hip-mobility', phase: 'warmup', name: 'تليين الحوض والمشي الخفيف في المكان',
      tools: ['mat'], defaultSec: 45, reps: '45 ثانية حركة لطيفة', easyReps: '30 ثانية حركة لطيفة',
      targetMuscle: 'مفصل الحوض وأسفل الظهر والدورة الدموية',
      cue: 'اركضي بخفة أو امشي في المكان مع تدوير الحوض بلطف لرفع حرارة الجسم تدريجياً.',
      steps: [
        'ابدئي بالمشي في المكان مع رفع الركبتين بارتفاع مريح وتحريك الذراعين.',
        'قفي بثبات وضعي يديكِ على الخصر وحرّكي الحوض بدوائر ناعمة يميناً ويساراً.',
        'خذي نفساً عميقاً لتشعري بدفء لطيف قبل الدخول في التمارين الأساسية.'
      ],
      warnings: [
        'لا تقفزي بقوة في الإحماء — حافظي على هبوط ناعم لحماية الركبتين.',
        'توقفي عن الدوران الواسع إذا شعرتِ بشد في أسفل الظهر.'
      ],
      breath: 'حافظي على تنفس منتظم وغير متقطع طوال فترة الإحماء.',
      anim: 'walk'
    }
  ];

  const COOLDOWN_EXERCISES = [
    {
      id: 'cd-child-pose', phase: 'cooldown', name: 'وضعية الطفل وتمدد أسفل الظهر (Child Pose)',
      tools: ['mat'], defaultSec: 60, reps: 'ثبات هادئ 60 ثانية', easyReps: 'ثبات هادئ 40 ثانية',
      targetMuscle: 'أسفل الظهر والوركين والكتفين',
      cue: 'اجلسي على الكعبين ومدّي ذراعيكِ للأمام على الفرشة لإرخاء العمود الفقري وتهدئة النبض.',
      steps: [
        'اركعي على الفرشة وباعدي بين الركبتين قليلاً مع تقريب أصابع القدمين.',
        'انحني بجذعكِ للأمام ومدّي يديكِ على الفرشة مع إرخاء الجبهة للأسفل.',
        'اتركي كتفيكِ وظهركِ يذوبان في الفرشة مع كل زفير طويل.'
      ],
      warnings: [
        'لا تضغطي بقوة على الركبتين — يمكنكِ وضع وسادة أو طوبة تحت الحوض.',
        'تجنّبي حبس النفس؛ الإطالة تعمل مع الزفير البطيء.'
      ],
      breath: 'زفير طويل جداً (5 ثوانٍ) لإرسال إشارة استرخاء للجهاز العصبي وخفض النبض.',
      anim: 'bridge'
    },
    {
      id: 'cd-chest-neck', phase: 'cooldown', name: 'تهدئة النبض وفتح الصدر والرقبة',
      tools: ['mat', 'yoga_block'], defaultSec: 45, reps: '45 ثانية استرخاء عميق', easyReps: '30 ثانية استرخاء',
      targetMuscle: 'عضلات الصدر والرقبة والأكتاف',
      cue: 'افتحي صدركِ بلطف مع إرخاء الكتفين والرقبة لإغلاق التمرين بسلام ومرونة.',
      steps: [
        'استلقي بظهركِ على الفرشة (أو اجلسي مريحة) وافتحي ذراعيكِ للجانبين.',
        'أرخي الفك والرقبة تماماً وأغلقي عينيكِ لثوانٍ قليلة.',
        'خذي 4 أنفاس بطنية عميقة واشكري جسمكِ على مجهود اليوم 🤍.'
      ],
      warnings: [
        'لا تقومي فجأة بعد الاستلقاء؛ استديري على جانبكِ أولاً ثم انهضي بهدوء.'
      ],
      breath: 'شهيق عميق يملأ البطن، وزفير بطيء يُخرج كل التوتر.',
      anim: 'blockopen'
    }
  ];

  const FAMILY_VISIT_EXERCISES = [
    {
      id: 'ex-fv-walk', day: 'visit', name: 'مشي منزلي خفيف (بدون أدوات)',
      tools: [], defaultSec: 60, reps: '10–15 دقيقة مشي خفيف', easyReps: '8 دقائق مشي هادئ',
      targetMuscle: 'القلب والدورة الدموية والساقين',
      cue: 'مشي لطيف في الغرفة أو الحوش لتنشيط الحرق والمزاج في يوم زيارة أهلكِ بدون أي أدوات.',
      steps: [
        'ابدئي بخطوات مريحة مع تحريك الذراعين بتناغم طبيعي.',
        'حافظي على استقامة الظهر ورفع الصدر قليلاً للأمام.',
        'يمكنكِ تقسيمها لجولتين × 10 دقائق على مدار اليوم.'
      ],
      warnings: ['لا تجهدي نفسكِ بالسرعة؛ الهدف حركة لطيفة ومستمرة.'],
      breath: 'تنفس منتظم ومريح يسمح لكِ بالحديث بسلاسة أثناء المشي.',
      anim: 'walk'
    },
    {
      id: 'ex-fv-face', day: 'visit', name: 'شد الوجه والرقبة وإطالة الأكتاف (بدون أدوات)',
      tools: [], defaultSec: 60, reps: '5 دقائق هادئة', easyReps: '3 دقائق هادئة',
      targetMuscle: 'عضلات الفك والرقبة والأكتاف العلوية',
      cue: 'تمارين ناعمة لرفع خط الفك وإرخاء الرقبة وفتح الكتفين في أي مكان وبكل خصوصية.',
      steps: [
        'ارفعي الذقن بلطف نحو السقف مع إطباق الشفتين بابتسامة خفيفة لمدة 10 ثوانٍ.',
        'أميلي الرأس يميناً ثم يساراً مع إنزال الكتف المقابل للأسفل.',
        'شبّكي أصابعكِ خلف الظهر وافتحي صدركِ لثوانٍ مع زفير مريح.'
      ],
      warnings: ['تجنّبي شدّ الفك بقوة أو الضغط على فقرات الرقبة الخلفية.'],
      breath: 'زفير طويل وناعم عند كل إطالة لتهدئة عضلات الوجه والرقبة.',
      anim: 'stickrot'
    }
  ];

  const SVG_EXERCISES_DB = [
    // Sunday: Hips, thighs, pelvic floor
    {
      id: 'ex-bridge', day: 'sun', name: 'جسر الأرداف بالباند القماشي (Glute Bridge)',
      tools: ['mat', 'fabric_band'], defaultSec: 45, reps: '3 × 15 تكرار', easyReps: '2 × 10 تكرار',
      targetMuscle: 'الأرداف والورك + قاع الحوض',
      cue: 'اسحبي السرة للداخل، ارفعي الحوض ببطء مع فتح الركبتين قليلاً ضد الباند القماشي دون تقويس أسفل الظهر.',
      steps: [
        'استلقي على الفرشة وضعي الباند القماشي فوق الركبتين، وثبّتي قدميكِ بعرض الحوض.',
        'ازفري وارفعي الحوض للأعلى مع دفع الكعبين في الأرض وشد الأرداف في الأعلى لثانية.',
        'انزلي ببطء وتحكّم فقرة بعد فقرة دون ترك الركبتين تنضمان للداخل.'
      ],
      warnings: [
        'تجنّبي تقويس أسفل الظهر والمبالغة في الرفع — الحركة من الأرداف وليس الظهر.',
        'لا تتركي الركبتين تنهاران للداخل ضد الباند.'
      ],
      breath: 'زفير طويل أثناء رفع الحوض للأعلى، وشهيق هادئ عند النزول.',
      anim: 'bridge'
    },
    {
      id: 'ex-sidelift', day: 'sun', name: 'إبعاد الساق الجانبي بالباند (Side Leg Lift)',
      tools: ['mat', 'fabric_band'], defaultSec: 45, reps: '3 × 15 لكل جانب', easyReps: '2 × 10 لكل جانب',
      targetMuscle: 'عضلة الورك الجانبية والأفخاذ الخارجية',
      cue: 'استلقي على جانبكِ بعمود فقري مستقيم، ارفعي الساق العليا ببطء مع شد الورك الجانبي.',
      steps: [
        'استلقي على جانبكِ على خط مستقيم واسندي رأسكِ بيدكِ السفلية.',
        'ضعي الباند القماشي فوق الركبتين وارفعي الساق العليا ببطء بزاوية 35–45 درجة.',
        'ثبّتي ثانية في الأعلى ثم انزلي ببطء قبل تبديل الجانب.'
      ],
      warnings: [
        'لا تميلي بالحوض للخلف أثناء الرفع — حافظي على ثبات الورك عمودياً.',
        'تجنّبي رفع الساق بسرعة وباندفاع.'
      ],
      breath: 'ازفري ببطء عند رفع الساق، وتنفسي بشهيق هادئ عند خفضها.',
      anim: 'sidelift'
    },
    {
      id: 'ex-thighmaster', day: 'sun', name: 'ضغط أداة الفخذين وقاع الحوض (Thigh Master)',
      tools: ['mat', 'thigh_master'], defaultSec: 45, reps: '3 × 20 ضغطة مع ثبات 2 ثانية', easyReps: '2 × 12 ضغطة لطيفة',
      targetMuscle: 'الفخذ الداخلي + عضلات قاع الحوض',
      cue: 'ضعي الأداة بين الفخذين واضغطي مع الزفير وتفعيل عضلات قاع الحوض بلطف.',
      steps: [
        'استلقي على ظهركِ بثني الركبتين (أو اجلسي باستقامة) وضعي الأداة بين الفخذين.',
        'اضغطي على الأداة ببطء مع سحب قاع الحوض والبطن السفلي للداخل.',
        'ثبّتي الضغط لمدة ثانيتين ثم حرّريه ببطء وتحكّم.'
      ],
      warnings: [
        'لا تحبسي نفسكِ أثناء الضغط — الزفير أساسي لحماية قاع الحوض.',
        'تجنّبي شدّ الكتفين أو الرقبة أثناء التركيز على الفخذين.'
      ],
      breath: 'زفير طويل مع كل ضغطة، وشهيق مريح عند إرخاء الأداة.',
      anim: 'thighsqueeze'
    },
    // Monday: Chest lift & shoulder opening
    {
      id: 'ex-chestfly', day: 'mon', name: 'تجميع وفتح الصدر بأثقال 1.5 كجم (Chest Fly)',
      tools: ['mat', 'dumbbells'], defaultSec: 45, reps: '3 × 15 تكرار', easyReps: '2 × 10 تكرار',
      targetMuscle: 'عضلات الصدر والكتف الأمامي',
      cue: 'استلقي على الفرشة مع ثني خفيف بالمرفقين، افتحي الذراعين واجمعيها فوق الصدر مع الزفير.',
      steps: [
        'استلقي على ظهركِ وأمسكي الأثقال (1.5 كجم) فوق الصدر مع ثني لطيف في المرفقين.',
        'افتحي ذراعيكِ للجانبين ببطء حتى يقترب المرفقان من الفرشة دون لمسها بقوة.',
        'اجمعي الذراعين للأعلى فوق الصدر بعصر لطيف لعضلة الصدر.'
      ],
      warnings: [
        'لا تفردي المرفقين بشكل مستقيم تماماً لحماية المفصل.',
        'ثبّتي أسفل الظهر على الفرشة وتجنّبي تقويسه.'
      ],
      breath: 'شهيق عند فتح الذراعين، وزفير طويل عند تجميعهما للأعلى.',
      anim: 'chestfly'
    },
    {
      id: 'ex-blockopen', day: 'mon', name: 'إطالة الصدر والأكتاف العميقة على طوبة اليوجا',
      tools: ['mat', 'yoga_block'], defaultSec: 60, reps: 'ثبات هادئ 60 ثانية × 2', easyReps: 'ثبات هادئ 40 ثانية × 2',
      targetMuscle: 'عضلات الصدر وأعلى الظهر والأكتاف',
      cue: 'ضعي طوبة اليوجا أسفل لوحي الكتف، افتحي ذراعيكِ للجانبين وتنفسي بعمق لفتح الصدر.',
      steps: [
        'ضعي طوبة اليوجا عرضياً أسفل لوحي الكتف (وليس أسفل الظهر).',
        'استلقي ببطء واسندي رأسكِ براحة وافتحي ذراعيكِ على شكل حرف T أو W.',
        'تنفسي بعمق واتركي الأكتاف ترتخي للأسفل نحو الفرشة.'
      ],
      warnings: [
        'لا تضعي الطوبة تحت الفقرات القطنية (أسفل الظهر).',
        'إذا شعرتِ بشد قوي بالرقبة، ضعي وسادة صغيرة تحت الرأس.'
      ],
      breath: 'شهيق عميق يوسّع القفص الصدري، وزفير بطيء يُرخي الكتفين.',
      anim: 'blockopen'
    },
    {
      id: 'ex-stickrot', day: 'mon', name: 'تدوير وفتح الأكتاف بالعصا (Stick Pass-Through)',
      tools: ['stick'], defaultSec: 45, reps: '3 × 12 حركة بطيئة', easyReps: '2 × 8 حركات بطيئة',
      targetMuscle: 'مفصل الأكتاف والظهر العلوي والقوام',
      cue: 'أمسكي العصا بقبضة واسعة وارفعيها فوق الرأس وخلف الكتفين ببطء لتعديل تحدّب الأكتاف.',
      steps: [
        'قفي باستقامة وأمسكي العصا بقبضة واسعة ومريحة أمام الفخذين.',
        'ارفعي العصا ببطء فوق الرأس مع إبقاء المرفقين مفرودين بلطف.',
        'مرّريها للخلف بقدر مرونتكِ المريحة ثم عودي للأمام بتحكّم.'
      ],
      warnings: [
        'لا تضغطي بالعصا إذا شعرتِ بألم حاد في الكتف — وسّعي قبضتكِ أكثر.',
        'حافظي على شدّ البطن حتى لا يتقوّس أسفل الظهر.'
      ],
      breath: 'شهيق عند رفع العصا للأعلى، وزفير طويل عند إنزالها.',
      anim: 'stickrot'
    },
    // Tuesday: Deep core & waist Pilates + Plank progression
    {
      id: 'ex-vacuum', day: 'tue', name: 'التنفس البطني العميق / الفاكيوم (Stomach Vacuum)',
      tools: ['mat'], defaultSec: 30, reps: '4 جولات × 20–30 ثانية', easyReps: '3 جولات × 15 ثانية',
      targetMuscle: 'العضلة المستعرضة العميقة للبطن والخصر',
      cue: 'أخرجي الهواء تماماً ثم اسحبي البطن للداخل والأعلى مع إبقاء الصدر مرتفعاً والظهر مستقيماً.',
      steps: [
        'استلقي بثني الركبتين أو قفي باستقامة وخذي شهيقاً هادئاً.',
        'أخرجي الهواء بالكامل بزفير طويل ثم اسحبي السرة نحو العمود الفقري بلطف.',
        'حافظي على الشدّ الخفيف دون توتير الرقبة ثم استرخي وتنفسي طبيعياً.'
      ],
      warnings: [
        'لا تبالغي في حبس النفس لدرجة الدوخة — توقفي فور الحاجة للشهيق.',
        'يُفضّل أداؤه على معدة خفيفة وليس بعد وجبة دسمة.'
      ],
      breath: 'زفير كامل ثم سحب لطيف، يليها تنفس هادئ ومنتظم.',
      anim: 'vacuum'
    },
    {
      id: 'ex-heeltaps', day: 'tue', name: 'لمس الكعبين بيلاتس (Pilates Heel Taps)',
      tools: ['mat'], defaultSec: 45, reps: '3 × 16 تبادل', easyReps: '2 × 10 تبادل',
      targetMuscle: 'أسفل البطن والعضلات العميقة للجذع',
      cue: 'ثبّتي أسفل الظهر على الفرشة، انزلي بكعب واحد نحو الأرض ببطء مع شد البطن العميق.',
      steps: [
        'استلقي على ظهركِ وارفعي ساقيكِ بزاوية 90 درجة (وضعية الطاولة).',
        'ألصقي أسفل الظهر بالفرشة، وانزلي بكعب واحد نحو الأرض ببطء دون فرد الركبة.',
        'أعيدي الساق للأعلى وبدّلي للساق الأخرى بتحكّم تام.'
      ],
      warnings: [
        'إذا ارتفع أسفل ظهركِ عن الفرشة، قلّلي مدى نزول الكعب.',
        'لا تشدّي الرقبة — الرأس يبقى مسترخياً على الفرشة.'
      ],
      breath: 'زفير طويل أثناء إنزال الكعب، وشهيق عند إعادته.',
      anim: 'heeltaps'
    },
    {
      id: 'ex-sticktwist', day: 'tue', name: 'لف الخصر بالعصا (Posture Stick Waist Twist)',
      tools: ['stick'], defaultSec: 45, reps: '3 × 20 لفة متحكم بها', easyReps: '2 × 12 لفة بطيئة',
      targetMuscle: 'عضلات الخصر الجانبية (Obliques) والظهر',
      cue: 'ضعي العصا على الكتفين خلف الرقبة، ثبّتي الحوض ولفّي الجزء العلوي يميناً ويساراً بسلاسة.',
      steps: [
        'قفي بثبات وضعي العصا برفق على الكتفين مع شدّ البطن قليلاً.',
        'ثبّتي الحوض للأمام ولفّي الصدر والأكتاف يميناً بتحكّم.',
        'عودي للمنتصف ثم لفّي يساراً بإيقاع هادئ دون اندفاع.'
      ],
      warnings: [
        'لا تلفّي الحوض أو الركبتين مع الجذع — العزل في الخصر فقط.',
        'تجنّبي اللف السريع المفاجئ لحماية العمود الفقري.'
      ],
      breath: 'زفير عند كل التفاف للجانب، وشهيق عند العودة للمنتصف.',
      anim: 'sticktwist'
    },
    {
      id: 'ex-plank-grad', day: 'tue', name: 'تدرّج البلانك لشد البطن الكامل (Guided Plank)',
      tools: ['mat'], defaultSec: 30, reps: '3 جولات × 20–30 ثانية', easyReps: '2 جولات × 15 ثانية (على الركبتين)',
      targetMuscle: 'البطن العميق والأكتاف والظهر الكامل',
      cue: 'حافظي على خط مستقيم من الرأس حتى الكعبين (أو الركبتين) مع سحب البطن للداخل والزفير المنتظم.',
      steps: [
        'ارتكزي على الساعدين والركبتين (أو أطراف الأصابع) على الفرشة.',
        'ادفعي الأرض بساعديكِ وارفعي البطن بعيداً عن الفرشة دون هبوط الحوض.',
        'حافظي على نظر متجه للفرشة وتنفس بطيء حتى نهاية المؤقت.'
      ],
      warnings: [
        'تجنّبي هبوط أسفل الظهر أو رفع الحوض عالياً جداً.',
        'لا تحبسي نفسكِ أثناء البلانك — زفير متواصل كل 3 ثوانٍ.'
      ],
      breath: 'شهيق قصير من الأنف وزفير طويل 4 ثوانٍ مع شدّ البطن في كل زفير.',
      anim: 'vacuum'
    },
    // Wednesday: Face/Neck + Back Reach + Elastic Band & Grippers
    {
      id: 'ex-faceneck', day: 'wed', name: 'روتين شد الوجه والرقبة + تحدي الوصول للظهر',
      tools: ['stick'], defaultSec: 60, reps: '5 دقائق هادئة', easyReps: '3 دقائق هادئة',
      targetMuscle: 'عضلات الفك والرقبة ومرونة الكتفين والظهر',
      cue: 'إطالة جانبي الرقبة ورفع الفك بلطف، ثم إمساك العصا خلف الظهر لتقريب اليدين تدريجياً.',
      steps: [
        'ارفعي الذقن بلطف للأعلى وشدّي عضلة الرقبة الأمامية 10 ثوانٍ × 3 مرات.',
        'أمسكي العصا خلف ظهركِ بيد من الأعلى ويد من الأسفل.',
        'قرّبي اليدين تدريجياً على العصا بقدر مرونتكِ المريحة ثم بدّلي الجهة.'
      ],
      warnings: [
        'لا تجبري الكتف على التقارب بالقوة — المرونة تزيد أسبوعياً.',
        'أبقي الفك والأسنان مسترخية أثناء إطالة الرقبة.'
      ],
      breath: 'زفير بطيء وعميق عند كل ثبات لإرخاء عضلات الكتفين والرقبة.',
      anim: 'stickrot'
    },
    {
      id: 'ex-bandpull', day: 'wed', name: 'شد الحزام المطاطي للظهر والذراعين (Band Pull-Apart)',
      tools: ['elastic_band'], defaultSec: 45, reps: '3 × 15 تكرار', easyReps: '2 × 10 تكرار',
      targetMuscle: 'أعلى الظهر والذراعين وخلفية الأكتاف',
      cue: 'اسحبي الحزام المطاطي أمام الصدر مع تقريب لوحي الكتف لتقوية الظهر العلوي وشد الذراعين.',
      steps: [
        'أمسكي الحزام المطاطي أمامكِ بارتفاع الصدر وبذراعين ممدودتين.',
        'اسحبي الحزام للجانبين مع عصر لوحي الكتف معاً للخلف.',
        'عودي للأمام ببطء دون ترك الحزام يرتدّ فجأة.'
      ],
      warnings: [
        'لا ترفعي كتفيكِ نحو الأذنين أثناء السحب.',
        'حافظي على ثبات المعصمين على خط مستقيم مع الساعد.'
      ],
      breath: 'زفير طويل عند سحب الحزام للخارج، وشهيق عند العودة.',
      anim: 'bandpull'
    },
    {
      id: 'ex-grippers', day: 'wed', name: 'تقوية القبضة والساعدين بمقابض اليد (Hand Grippers)',
      tools: ['grippers'], defaultSec: 30, reps: '3 × 15 ضغطة لكل يد', easyReps: '2 × 10 ضغطات لكل يد',
      targetMuscle: 'عضلات الساعدين واليدين والقبضة',
      cue: 'اضغطي بمقبض اليد ببطء وثبّتي ثانية واحدة لتقوية الساعدين ودعم تمارين الأثقال.',
      steps: [
        'أمسكي مقبض اليد براحة اليد مع استقامة المعصم.',
        'اضغطي ببطء حتى يتقارب المقبضان وثبّتي ثانية واحدة.',
        'حرّري الضغط تدريجياً وكرّري ثم بدّلي لليد الأخرى.'
      ],
      warnings: [
        'تجنّبي ثني المعصم بقوة أثناء الضغط.',
        'لا تضغطي بسرعة متتالية دون تحكّم.'
      ],
      breath: 'زفير خفيف عند الضغط، وشهيق هادئ عند الفتح.',
      anim: 'grippers'
    },
    // Thursday: Full Lower Body (Thighs, Glutes, Pelvis)
    {
      id: 'ex-squatband', day: 'thu', name: 'سكوات بالباند القماشي (Banded Squat)',
      tools: ['fabric_band'], defaultSec: 45, reps: '3 × 15 تكرار', easyReps: '2 × 10 تكرار',
      targetMuscle: 'الأفخاذ الأمامية والأرداف والحوض',
      cue: 'ضعي الباند فوق الركبتين، انزلي بالحوض للخلف مع دفع الركبتين للخارج وصدر مرفوع.',
      steps: [
        'قفي بقدمين أوسع قليلاً من الحوض مع وضع الباند فوق الركبتين.',
        'ارجعي بالحوض للخلف وكأنكِ تجلسين على كرسي مع إبقاء الصدر مرفوعاً.',
        'ادفعي بالكعبين للوقوف مع شد الأرداف في الأعلى.'
      ],
      warnings: [
        'لا تتركي الركبتين تنضمان للداخل — ادفعيهما للخارج ضد الباند.',
        'وزّعي الوزن على منتصف القدم والكعبين وليس على أصابع القدم.'
      ],
      breath: 'شهيق عند النزول، وزفير قوي وطويل عند الصعود للوقوف.',
      anim: 'squat'
    },
    {
      id: 'ex-clamshell', day: 'thu', name: 'تمرين الصدفة لنحت الورك (Clamshell)',
      tools: ['mat', 'fabric_band'], defaultSec: 45, reps: '3 × 15 لكل جانب', easyReps: '2 × 10 لكل جانب',
      targetMuscle: 'الورك الجانبي والأرداف العلوية',
      cue: 'استلقي على جانبكِ مع ثني الركبتين وافتحي الركبة العليا مثل الصدفة دون ميلان الحوض للخلف.',
      steps: [
        'استلقي على جانبكِ مع ثني الركبتين بزاوية 45 درجة وإبقاء القدمين متلاصقتين.',
        'افتحي الركبة العليا للأعلى ضد الباند مع ثبات القدمين معاً.',
        'انزلي ببطء وتحكّم ثم بدّلي للجانب الآخر.'
      ],
      warnings: [
        'تجنّبي دحرجة الحوض للخلف لرفع الركبة أكثر.',
        'ركّزي على الشعور بالشد في جانب الأرداف وليس أسفل الظهر.'
      ],
      breath: 'زفير عند فتح الركبة للأعلى، وشهيق عند إغلاقها.',
      anim: 'sidelift'
    },
    {
      id: 'ex-hipstretch', day: 'thu', name: 'إطالة عضلة الحوض الأمامية (Hip Flexor Stretch)',
      tools: ['mat', 'yoga_block'], defaultSec: 45, reps: '45 ثانية لكل جانب', easyReps: '30 ثانية لكل جانب',
      targetMuscle: 'العضلة القابضة للحوض وأمامية الفخذ',
      cue: 'ارتكزي بركبة على الفرشة وسندي يدكِ على طوبة اليوجا، ادفعي الحوض للأمام بلطف لتعديل ميلان الحوض.',
      steps: [
        'ارتكزي بركبة خلفية على الفرشة وضعي القدم الأخرى أمامكِ بزاوية قائمة.',
        'اسندي يدكِ على طوبة اليوجا للتوازن وشدّي الأرداف قليلاً.',
        'ادفعي الحوض للأمام ببطء حتى تشعري بإطالة لطيفة في مقدمة الفخذ الخلفي.'
      ],
      warnings: [
        'لا تقوّسي أسفل الظهر — اسحبي البطن للداخل بلطف.',
        'ضعي منشفة مطوية تحت الركبة إذا شعرتِ بضغط.'
      ],
      breath: 'زفير طويل وهادئ يسمح لعضلة الحوض بالاسترخاء التدريجي.',
      anim: 'hipstretch'
    },
    // Friday: Full Posture Recovery & Stretch
    {
      id: 'ex-catcow', day: 'fri', name: 'تمدد العمود الفقري بيلاتس (Cat-Cow + Child Pose)',
      tools: ['mat'], defaultSec: 60, reps: 'حركة بطيئة 10 تكرارات + استرخاء', easyReps: '6 تكرارات بطيئة',
      targetMuscle: 'العمود الفقري وأسفل الظهر والحوض',
      cue: 'قوّسي وافردي العمود الفقري بسلاسة مع الشهيق والزفير لفك شد الظهر والحوض.',
      steps: [
        'ارتكزي على اليدين والركبتين على الفرشة بظهر محايد.',
        'مع الشهيق أرخي البطن قليلاً وافتحي الصدر للأمام (وضعية البقرة).',
        'مع الزفير قوّسي الظهر للأعلى واسحبي السرة للداخل (وضعية القطة).'
      ],
      warnings: ['حرّكي العمود الفقري بسلاسة دون الضغط على الرقبة أو المعصمين.'],
      breath: 'اربطي كل حركة بنَفَس كامل: شهيق للفتح وزفير للتقويس.',
      anim: 'bridge'
    },
    {
      id: 'ex-blockrest', day: 'fri', name: 'فتح الأكتاف وإطالة القوام بالطوبة والعصا',
      tools: ['mat', 'yoga_block', 'stick'], defaultSec: 60, reps: 'جولتان مريحتان', easyReps: 'جولة واحدة مريحة',
      targetMuscle: 'الصدر والأكتاف واستقامة القوام الكامل',
      cue: 'إطالة هادئة للصدر والأكتاف على الطوبة متبوعة بتدوير خفيف بالعصا.',
      steps: [
        'استلقي على طوبة اليوجا أسفل لوحي الكتف لمدة 40 ثانية مع فتح الذراعين.',
        'انهضي ببطء وأمسكي العصا بقبضة واسعة.',
        'قومي بـ 6 تدوير خفيف للأكتاف لتثبيت استقامة القوام.'
      ],
      warnings: ['لا تستعجلي؛ الجمعة يوم استشفاء عميق ومرونة هادئة.'],
      breath: 'أنفاس بطيئة وعميقة تفتح القفص الصدري بالكامل.',
      anim: 'blockopen'
    },
    // Saturday: Pre-Sunday Weigh-in Gentle Drainage, Stretching, Light Walk & Face/Neck
    {
      id: 'ex-sat-stretch', day: 'sat', name: 'إطالات لطيفة وتصريف السوائل على الفرشة والطوبة',
      tools: ['mat', 'yoga_block'], defaultSec: 60, reps: '5 دقائق إطالة هادئة', easyReps: '3 دقائق إطالة هادئة',
      targetMuscle: 'الساقين والظهر وتصريف السوائل قبل ميزان الأحد',
      cue: 'إطالات ناعمة ورفع الساقين قليلاً للاسترخاء وتقليل احتباس السوائل بدون أي مقاومة ثقيلة.',
      steps: [
        'استلقي على الفرشة وضعي طوبة اليوجا تحت الحوض (جسر مدعوم هادئ) لمدة 30 ثانية.',
        'ارفعي ساقيكِ للأعلى بلطف (أو اسنديهما على الجدار) لتنشيط التصريف اللمفاوي.',
        'انهي بإطالة خفيفة للصدر والظهر دون أي إجهاد عضلي.'
      ],
      warnings: [
        'تجنّبي تمارين المقاومة الثقيلة اليوم لتفادي احتباس الماء العضلي قبل وزن الأحد!',
        'اشربي ماءً كافياً بعد الإطالة لتصريف السوائل.'
      ],
      breath: 'تنفس بطني هادئ مع زفير طويل لتقليل الكورتيزول واحتباس الماء.',
      anim: 'blockopen'
    },
    {
      id: 'ex-walklight', day: 'sat', name: 'مشي منزلي خفيف (10–15 دقيقة) قبل يوم الميزان',
      tools: [], defaultSec: 60, reps: '10–15 دقيقة مشي لطيف', easyReps: '8–10 دقائق مشي لطيف',
      targetMuscle: 'الدورة الدموية وتصريف السوائل بلطف',
      cue: 'مشي هادئ في المكان مع تحريك الذراعين وتنفس عميق لتنشيط الدورة الدموية بدون إجهاد عضلي.',
      steps: [
        'ابدئي بالمشي المريح في المكان أو الغرفة بوتيرة هادئة ومستمرة.',
        'حرّكي ذراعيكِ بلطف مع كل خطوة لتنشيط الدورة الدموية.',
        'اختمي بدقيقة مشي أبطأ وتنفس عميق.'
      ],
      warnings: ['لا تحوّلي المشي لقفز أو جري قوي اليوم — الهدوء سرّ نتيجة الأحد الحلوة!'],
      breath: 'تنفس منتظم وهادئ طوال المشي.',
      anim: 'walk'
    },
    {
      id: 'ex-sat-face', day: 'sat', name: 'شد الوجه والرقبة وتصريف انتفاخ الوجه',
      tools: [], defaultSec: 45, reps: '4 دقائق ناعمة', easyReps: '2–3 دقائق ناعمة',
      targetMuscle: 'عضلات الوجه والفك والرقبة',
      cue: 'إطالات ناعمة للرقبة وخط الفك مع تدليك لطيف لتنشيط النضارة وتقليل الانتفاخ.',
      steps: [
        'ارفعي الذقن بلطف للأعلى وشدّي الرقبة الأمامية لـ 10 ثوانٍ × 3.',
        'حرّكي الفك بلطف يميناً ويساراً لإرخاء عضلات التوتر.',
        'مرّري أطراف أصابعكِ بلطف من منتصف الوجه للأذنين ثم أسفل الرقبة.'
      ],
      warnings: ['كوني لطيفة جداً على بشرة الوجه والرقبة بدون شدّ قاسٍ.'],
      breath: 'زفير مريح يرافق كل حركة إرخاء.',
      anim: 'stickrot'
    }
  ];

  const GENTLE_CYCLE_EXERCISES = [
    {
      id: 'ex-cycle-1', day: 'cycle', name: 'إطالة القطة والطفل لتخفيف تقلصات الدورة',
      tools: ['mat'], defaultSec: 60, reps: 'تنفس بطيء ومريح',
      cue: 'حركة لطيفة جداً على الفرشة لإرخاء أسفل الظهر والحوض أثناء أول 3 أيام من الدورة 🌸',
      anim: 'bridge'
    },
    {
      id: 'ex-cycle-2', day: 'cycle', name: 'فتح الصدر الهادئ على طوبة اليوجا',
      tools: ['mat', 'yoga_block'], defaultSec: 60, reps: 'ثبات مريح 60 ثانية',
      cue: 'استرخاء عميق للصدر والأكتاف مع تنفس بطني هادئ بدون أي ضغط على البطن.',
      anim: 'blockopen'
    },
    {
      id: 'ex-cycle-3', day: 'cycle', name: 'مشي منزلي خفيف جداً أو إطالة الرقبة',
      tools: [], defaultSec: 45, reps: '5–10 دقائق حسب طاقتكِ',
      cue: 'حركة ناعمة تنشط الدورة الدموية وتخفف التوتر بلطف وبدون أي إجهاد 🤍',
      anim: 'walk'
    }
  ];

  const buildExerciseSvg = (animType) => {
    // Lightweight, 100% offline CSS-animated SVG diagrams showing spine/pelvis/tool posture
    const commonStart = '<svg class="ex-svg-anim" viewBox="0 0 180 110" aria-hidden="true">';
    const matLine = '<rect x="14" y="92" width="152" height="6" rx="3" fill="rgba(107,184,156,0.35)"/>';
    switch (animType) {
      case 'bridge':
        return `${commonStart}${matLine}
          <g class="anim-bridge-pelvis">
            <circle cx="36" cy="82" r="8" fill="#e8b4bc"/>
            <line x1="44" y1="84" x2="96" y2="62" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
            <line x1="96" y1="62" x2="124" y2="86" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
            <rect x="92" y="57" width="14" height="10" rx="4" fill="#d48aa8" opacity="0.85"/>
          </g>
          <text x="90" y="20" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">رفع الحوض + ثبات العمود الفقري</text>
        </svg>`;
      case 'sidelift':
        return `${commonStart}${matLine}
          <circle cx="34" cy="78" r="8" fill="#e8b4bc"/>
          <line x1="42" y1="80" x2="92" y2="82" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          <line x1="92" y1="82" x2="144" y2="84" stroke="#9e92ab" stroke-width="5" stroke-linecap="round"/>
          <g class="anim-leg-lift">
            <line x1="92" y1="80" x2="142" y2="54" stroke="#6bb89c" stroke-width="5.5" stroke-linecap="round"/>
            <rect x="108" y="64" width="12" height="14" rx="3" fill="#d48aa8" opacity="0.8"/>
          </g>
          <text x="90" y="20" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">رفع جانبي متحكم به بالباند</text>
        </svg>`;
      case 'thighsqueeze':
        return `${commonStart}${matLine}
          <circle cx="90" cy="24" r="9" fill="#e8b4bc"/>
          <line x1="90" y1="33" x2="90" y2="66" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          <g class="anim-squeeze-l"><line x1="88" y1="66" x2="64" y2="90" stroke="#7d6b8a" stroke-width="5.5" stroke-linecap="round"/></g>
          <g class="anim-squeeze-r"><line x1="92" y1="66" x2="116" y2="90" stroke="#7d6b8a" stroke-width="5.5" stroke-linecap="round"/></g>
          <path class="anim-butterfly" d="M78 76 Q90 68 102 76 Q90 84 78 76 Z" fill="#b48bc7" opacity="0.9"/>
          <text x="90" y="106" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.7">ضغط الفخذين + قاع الحوض</text>
        </svg>`;
      case 'chestfly':
        return `${commonStart}${matLine}
          <circle cx="90" cy="76" r="8" fill="#e8b4bc"/>
          <ellipse cx="90" cy="84" rx="22" ry="7" fill="#7d6b8a"/>
          <g class="anim-fly-l">
            <line x1="72" y1="80" x2="46" y2="48" stroke="#6bb89c" stroke-width="5" stroke-linecap="round"/>
            <rect x="38" y="42" width="14" height="6" rx="3" fill="#d4af37"/>
          </g>
          <g class="anim-fly-r">
            <line x1="108" y1="80" x2="134" y2="48" stroke="#6bb89c" stroke-width="5" stroke-linecap="round"/>
            <rect x="128" y="42" width="14" height="6" rx="3" fill="#d4af37"/>
          </g>
          <text x="90" y="20" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">تجميع وفتح الصدر (1.5 كجم)</text>
        </svg>`;
      case 'blockopen':
        return `${commonStart}${matLine}
          <rect x="64" y="78" width="24" height="14" rx="4" fill="#a884c9" opacity="0.9"/>
          <g class="anim-breathe-chest">
            <circle cx="44" cy="76" r="8" fill="#e8b4bc"/>
            <path d="M52 78 Q76 66 106 82 L144 86" fill="none" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          </g>
          <text x="90" y="22" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">فتح الصدر والأكتاف على طوبة اليوجا</text>
        </svg>`;
      case 'stickrot':
        return `${commonStart}
          <circle cx="90" cy="34" r="9" fill="#e8b4bc"/>
          <line x1="90" y1="43" x2="90" y2="86" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          <g class="anim-stick-arc">
            <line x1="42" y1="24" x2="138" y2="24" stroke="#d4af37" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="90" y1="50" x2="54" y2="24" stroke="#6bb89c" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="90" y1="50" x2="126" y2="24" stroke="#6bb89c" stroke-width="4.5" stroke-linecap="round"/>
          </g>
          <text x="90" y="102" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">تدوير الأكتاف بالعصا</text>
        </svg>`;
      case 'vacuum':
        return `${commonStart}
          <circle cx="90" cy="24" r="9" fill="#e8b4bc"/>
          <line x1="90" y1="33" x2="90" y2="84" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          <ellipse class="anim-vacuum-core" cx="90" cy="60" rx="18" ry="12" fill="rgba(107,184,156,0.35)" stroke="#6bb89c" stroke-width="2.5"/>
          <text x="90" y="102" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">سحب البطن العميق للداخل (الفاكيوم)</text>
        </svg>`;
      case 'heeltaps':
        return `${commonStart}${matLine}
          <circle cx="34" cy="82" r="8" fill="#e8b4bc"/>
          <line x1="42" y1="84" x2="96" y2="84" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          <g class="anim-heel-tap">
            <path d="M96 84 L112 58 L136 66" fill="none" stroke="#6bb89c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <text x="90" y="22" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">لمس الكعبين مع ثبات أسفل الظهر</text>
        </svg>`;
      case 'sticktwist':
        return `${commonStart}
          <circle cx="90" cy="28" r="9" fill="#e8b4bc"/>
          <line x1="90" y1="37" x2="90" y2="86" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          <g class="anim-waist-twist">
            <line x1="44" y1="46" x2="136" y2="46" stroke="#d4af37" stroke-width="5" stroke-linecap="round"/>
          </g>
          <text x="90" y="102" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">لف الخصر بالعصا + ثبات الحوض</text>
        </svg>`;
      case 'bandpull':
        return `${commonStart}
          <circle cx="90" cy="28" r="9" fill="#e8b4bc"/>
          <line x1="90" y1="37" x2="90" y2="86" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
          <g class="anim-band-pull">
            <line x1="46" y1="54" x2="134" y2="54" stroke="#e08496" stroke-width="4.5" stroke-dasharray="6 3" stroke-linecap="round"/>
            <circle cx="46" cy="54" r="4.5" fill="#6bb89c"/>
            <circle cx="134" cy="54" r="4.5" fill="#6bb89c"/>
          </g>
          <text x="90" y="102" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">شد الحزام المطاطي لتقوية الظهر</text>
        </svg>`;
      case 'squat':
        return `${commonStart}${matLine}
          <g class="anim-squat-body">
            <circle cx="88" cy="26" r="8.5" fill="#e8b4bc"/>
            <path d="M88 35 L78 62 L102 72 L96 90" fill="none" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="88" y="65" width="14" height="8" rx="3" fill="#d48aa8" opacity="0.85"/>
          </g>
          <text x="90" y="16" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">سكوات بالباند القماشي</text>
        </svg>`;
      case 'hipstretch':
        return `${commonStart}${matLine}
          <rect x="116" y="76" width="16" height="16" rx="3" fill="#a884c9" opacity="0.85"/>
          <g class="anim-hip-lunge">
            <circle cx="92" cy="34" r="8.5" fill="#e8b4bc"/>
            <path d="M92 43 L92 68 L116 68 L116 90 M92 68 L62 90" fill="none" stroke="#7d6b8a" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <text x="90" y="18" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">إطالة عضلة الحوض الأمامية</text>
        </svg>`;
      case 'grippers':
        return `${commonStart}
          <g class="anim-gripper">
            <path d="M70 76 L90 36 L110 76" fill="none" stroke="#d4af37" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="90" cy="36" r="7" fill="#6bb89c"/>
          </g>
          <text x="90" y="98" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">ضغط مقبض اليد لتقوية الساعد</text>
        </svg>`;
      default:
        return `${commonStart}${matLine}
          <g class="anim-walk-body">
            <circle cx="90" cy="24" r="8.5" fill="#e8b4bc"/>
            <line x1="90" y1="33" x2="90" y2="64" stroke="#7d6b8a" stroke-width="6" stroke-linecap="round"/>
            <line x1="90" y1="64" x2="76" y2="90" stroke="#6bb89c" stroke-width="5" stroke-linecap="round"/>
            <line x1="90" y1="64" x2="106" y2="88" stroke="#7d6b8a" stroke-width="5" stroke-linecap="round"/>
          </g>
          <text x="90" y="106" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.7">حركة ومشي استشفائي لطيف</text>
        </svg>`;
    }
  };

  let activeExerciseTimers = {}; // { [exId]: { remaining, duration, intervalId } }
  let funCardioTimerSec = 0;
  let funCardioIntervalId = null;
  let pendingWatchPhotoDataUrl = '';

  const getCycleDayNumber = () => {
    const lp = App.state.health && App.state.health.lastPeriodDate;
    if (!lp) return null;
    const start = new Date(`${lp}T00:00:00`);
    const now = new Date(`${todayISO()}T00:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    const diff = Math.floor((now.getTime() - start.getTime()) / 86400000);
    if (diff < 0) return null;
    const len = Math.max(21, Math.min(40, Number(App.state.health.cycleLength) || 28));
    return (diff % len) + 1;
  };

  const ensureFitnessHubState = () => {
    if (!App.state.fitness) App.state.fitness = defaultState().fitness;
    const f = App.state.fitness;
    const def = defaultState().fitness;
    if (!f.eventCountdown || typeof f.eventCountdown !== 'object') f.eventCountdown = { name: '', date: '' };
    if (!Array.isArray(f.homeEquipment) || !f.homeEquipment.length) f.homeEquipment = def.homeEquipment.map((x) => ({ ...x }));
    if (!f.completedExercises || typeof f.completedExercises !== 'object') f.completedExercises = {};
    if (!Array.isArray(f.funCardioVideos)) f.funCardioVideos = def.funCardioVideos.map((x) => ({ ...x }));
    if (!Array.isArray(f.fatBurnHabits) || !f.fatBurnHabits.length) f.fatBurnHabits = def.fatBurnHabits.map((x) => ({ ...x }));
    if (!Array.isArray(f.watchLogs)) f.watchLogs = [];
    if (!f.exerciseDifficulty || typeof f.exerciseDifficulty !== 'object') f.exerciseDifficulty = {};
    return f;
  };

  const renderEventCountdown = () => {
    const disp = $('#eventCountdownDisplay');
    if (!disp) return;
    const f = ensureFitnessHubState();
    const ec = f.eventCountdown;
    if ($('#eventCountdownNameInput') && document.activeElement !== $('#eventCountdownNameInput')) {
      $('#eventCountdownNameInput').value = ec.name || '';
    }
    if ($('#eventCountdownDateInput') && document.activeElement !== $('#eventCountdownDateInput')) {
      $('#eventCountdownDateInput').value = ec.date || '';
    }
    const alert21 = $('#eventCountdownAlert21');
    if (!ec.date) {
      disp.innerHTML = '<div class="text-muted" style="font-size:0.84rem; text-align:center;">أدخلي اسم وتاريخ مناسبتكِ القادمة لبدء العدّ التنازلي والتنبيه الذكي للقياسات ✨</div>';
      if ($('#eventCountdownBadge')) $('#eventCountdownBadge').textContent = 'حدّدي مناسبتكِ ✨';
      if (alert21) alert21.classList.add('hidden');
      return;
    }
    const target = new Date(`${ec.date}T00:00:00`);
    const today = new Date(`${todayISO()}T00:00:00`);
    const daysLeft = Math.round((target.getTime() - today.getTime()) / 86400000);
    const weeksLeft = (Math.max(0, daysLeft) / 7).toFixed(1);
    const title = ec.name || 'المناسبة القادمة';

    if (daysLeft < 0) {
      if ($('#eventCountdownBadge')) $('#eventCountdownBadge').textContent = 'انتهت المناسبة 🤍';
      disp.innerHTML = `<div class="flex-between"><strong>🎉 ${escapeHtml(title)}</strong><span class="text-muted">مضى عليها ${Math.abs(daysLeft)} يوم</span></div>`;
      if (alert21) alert21.classList.add('hidden');
      return;
    }

    if ($('#eventCountdownBadge')) $('#eventCountdownBadge').textContent = daysLeft === 0 ? 'اليوم 🎉' : `متبقي ${daysLeft} يوم`;
    disp.innerHTML = `
      <div class="event-cd-stats">
        <div>
          <strong style="font-size:0.98rem;">✨ ${escapeHtml(title)}</strong>
          <div class="text-muted" style="font-size:0.78rem;">التاريخ: ${escapeHtml(ec.date)}</div>
        </div>
        <div class="event-cd-nums">
          <div class="event-cd-pill"><strong>${daysLeft}</strong><span>يوم</span></div>
          <div class="event-cd-pill"><strong>${weeksLeft}</strong><span>أسبوع</span></div>
        </div>
      </div>`;

    if (alert21) {
      const inWindow = daysLeft >= 21 && daysLeft <= 28;
      alert21.classList.toggle('hidden', !inWindow);
      if (inWindow) {
        alert21.innerHTML = `
          <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
            <div>
              <strong>📏👗 تنبيه ذهبي (${daysLeft} يوماً على «${escapeHtml(title)}»):</strong>
              <div style="font-size:0.81rem; margin-top:2px;">حان وقت <strong>أخذ القياسات الجديدة وطلب أوتفيت المناسبة + جرد الملابس</strong> لتصلكِ براحة تامة!</div>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sm btn-gold" data-goto="health" data-goto-subtab="inbody">📏 قياس InBody</button>
              <button type="button" class="btn btn-sm btn-mint" data-goto="kitchen" data-goto-subtab="groceries">🛒 المقاضي</button>
            </div>
          </div>`;
      }
    }
  };

  const renderFatBurnHabits = () => {
    const list = $('#fatBurnHabitsList');
    if (!list) return;
    const f = ensureFitnessHubState();
    if (!f.fatBurnHabits.some((h) => h && h.phase)) {
      f.fatBurnHabits = defaultState().fitness.fatBurnHabits.map((h) => ({ ...h }));
    }
    const today = todayISO();
    const doneCnt = f.fatBurnHabits.filter((h) => h.doneDate === today).length;
    if ($('#fatBurnHabitsBadge')) {
      $('#fatBurnHabitsBadge').textContent = `${doneCnt} / ${f.fatBurnHabits.length} اليوم`;
    }

    const phasesMeta = [
      { key: 'pre', title: '⏱️ قبل التمرين (بـ 30–60 دقيقة)', cls: 'phase-pre' },
      { key: 'during', title: '🔥 أثناء التمرين', cls: 'phase-during' },
      { key: 'post', title: '✨ بعد التمرين (خلال 30–60 دقيقة)', cls: 'phase-post' }
    ];

    list.innerHTML = phasesMeta.map((ph) => {
      const items = f.fatBurnHabits.filter((h) => (h.phase || 'pre') === ph.key);
      return `
        <div class="workout-phase-group ${ph.cls}">
          <div class="workout-phase-title">${ph.title}</div>
          <div class="check-list">
            ${items.map((h) => {
              const done = h.doneDate === today;
              return `
                <div class="check-item ${done ? 'checked' : ''}" data-fbh-toggle="${escapeHtml(h.id)}" style="cursor:pointer;">
                  <div class="check-left">
                    <span class="custom-check">${done ? '✓' : ''}</span>
                    <span class="check-text">${escapeHtml(h.text)}</span>
                  </div>
                  <span class="badge ${done ? 'badge-mint' : ''}" style="font-size:0.7rem;">${done ? 'تم ✓' : 'اليوم'}</span>
                </div>`;
            }).join('')}
          </div>
        </div>`;
    }).join('');
  };

  // v64-C: Smart Electrolyte Drink Mixer
  const formatScaledNum = (val) => {
    const rounded = Math.round(val * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
  };

  const buildElectrolyteFormula = (ml, includeHoney) => {
    const safeMl = Math.max(100, Math.min(3000, Number(ml) || 500));
    const ratio = safeMl / 500;
    const saltGrams = formatScaledNum(0.5 * ratio);
    const herbsTsp = formatScaledNum(1 * ratio);
    const lemonMl = Math.round(15 * ratio);
    const lemonHalf = formatScaledNum(0.5 * ratio);
    const orangeMl = Math.round(30 * ratio);
    const honeyTsp = formatScaledNum(0.5 * ratio);
    return {
      ml: safeMl,
      includeHoney: Boolean(includeHoney),
      items: [
        {
          icon: '🧂',
          title: 'الملح (تعويض الصوديوم والمعادن)',
          amount: `~${saltGrams} جم ملح خشن بحري أو صخري/هيمالايا (${ratio === 1 ? 'أقل من ⅛ ملعقة صغيرة' : `${formatScaledNum(0.12 * ratio)} ملعقة صغيرة`})`,
          tip: 'يُذاب أولاً في قليل من الماء الدافئ لضمان ذوبان الحبيبات الخشنة.',
          alts: 'البدائل: ملح هيمالايا ناعم أو ملح بحري ناعم.'
        },
        {
          icon: '🌿',
          title: 'الأعشاب المنعشة (فتح النفس وتهدئة المعدة)',
          amount: `${herbsTsp} ملعقة صغيرة خليط النعناع المجفف + الحبق الجبلي`,
          tip: 'تُنقع في قليل من الماء الدافئ لمدة 5 دقائق وتُصفّى قبل إضافتها للماء البارد.',
          alts: 'البدائل: أوراق نعناع طازجة، شرائح خيار، أو شرائح زنجبيل طازج.'
        },
        {
          icon: '🍋',
          title: 'الحمضيات (تعويض البوتاسيوم)',
          amount: `عصير ${lemonHalf} ليمونة طازجة (~${lemonMl} مل)`,
          tip: 'يعزز امتصاص المعادن ويعطي انتعاشاً فورياً أثناء التمرين.',
          alts: `البدائل: عصير برتقال طازج (${orangeMl} مل)، رشة كركديه بارد، أو ماء جوز الهند الطبيعي.`
        },
        {
          icon: '🍯',
          title: 'الطاقة السريعة (اختياري للزومبا والتعرق العالي)',
          amount: includeHoney ? `${honeyTsp} ملعقة صغيرة عسل طبيعي` : `بدون مُحلّي (أو ${honeyTsp} م.ص عسل عند التعرق العالي)`,
          tip: includeHoney ? 'مفعّل — مثالي لحصص الزومبا والكارديو الطويل.' : 'مناسب للتمارين الخفيفة والمشي المنزلي بدون سعرات إضافية.',
          alts: 'البدائل: بدون مُحلّي للتمارين الخفيفة، أو قطرة ستيفيا.'
        }
      ]
    };
  };

  const renderElectrolyteMixer = () => {
    const grid = $('#electrolyteIngredientsGrid');
    if (!grid) return;
    const f = ensureFitnessHubState();
    const ml = Math.max(100, Math.min(3000, Number(f.electrolyteBottleMl) || 500));
    const includeHoney = Boolean(f.electrolyteIncludeHoney);

    $$('#electrolyteSizePresets [data-bottle-ml]').forEach((btn) => {
      btn.classList.toggle('active-state', Number(btn.dataset.bottleMl) === ml);
    });
    if ($('#electrolyteCustomMlInput') && document.activeElement !== $('#electrolyteCustomMlInput')) {
      $('#electrolyteCustomMlInput').value = String(ml);
    }
    if ($('#electrolyteHoneyToggle')) {
      $('#electrolyteHoneyToggle').checked = includeHoney;
    }

    const formula = buildElectrolyteFormula(ml, includeHoney);
    grid.innerHTML = formula.items.map((it) => `
      <div class="electrolyte-ing-card glass-card-inner">
        <div class="flex-gap" style="align-items:flex-start; gap:8px;">
          <span class="electrolyte-ing-icon">${it.icon}</span>
          <div>
            <strong style="font-size:0.88rem;">${escapeHtml(it.title)}</strong>
            <div class="electrolyte-amount">${escapeHtml(it.amount)}</div>
          </div>
        </div>
        <div class="electrolyte-tip">💡 ${escapeHtml(it.tip)}</div>
        <div class="electrolyte-alts text-muted">🔄 ${escapeHtml(it.alts)}</div>
      </div>`).join('');
  };

  // v64-C: 4-Stage Push-up & Plank Progression Ladder
  const PUSHUP_LADDER = [
    { lvl: 1, title: 'المستوى 1: بوش أب على الحائط', desc: 'وقوفاً بزاوية مائلة مع شد البطن — 3 × 12 تكرار' },
    { lvl: 2, title: 'المستوى 2: بوش أب على حافة مرتفعة', desc: 'حافة الكنب أو السرير الثابتة — 3 × 10–12 تكرار' },
    { lvl: 3, title: 'المستوى 3: بوش أب على الركبتين فوق الفرشة', desc: 'نزول متحكم به وزفير عند الدفع — 3 × 10 تكرار' },
    { lvl: 4, title: 'المستوى 4: البوش أب الكامل', desc: 'جسم مستقيم بالكامل من الرأس للكعبين — 3 × 8–12 تكرار' }
  ];

  const PLANK_LADDER = [
    { lvl: 1, title: 'المستوى 1: بلانك مرتفع', desc: 'اليدين على حافة الكنب/السرير والقدمين على الأرض — 15–20 ثانية' },
    { lvl: 2, title: 'المستوى 2: بلانك على الركبتين والساعدين', desc: 'فوق الفرشة مع سحب السرة للداخل — 20 ثانية' },
    { lvl: 3, title: 'المستوى 3: بلانك كامل متقطع', desc: '15 ثانية تمرين + 15 ثانية راحة × 3 جولات' },
    { lvl: 4, title: 'المستوى 4: بلانك كامل متواصل', desc: 'ثبات متواصل 30+ ثانية مع تنفس منتظم' }
  ];

  const renderPushupPlankLadder = () => {
    const pushBox = $('#pushupLadderSteps');
    const plankBox = $('#plankLadderSteps');
    if (!pushBox || !plankBox) return;
    const f = ensureFitnessHubState();
    const pLvl = [1, 2, 3, 4].includes(Number(f.pushupLevel)) ? Number(f.pushupLevel) : 1;
    const plLvl = [1, 2, 3, 4].includes(Number(f.plankLevel)) ? Number(f.plankLevel) : 1;

    if ($('#progressionLadderBadge')) $('#progressionLadderBadge').textContent = `البوش أب: م${pLvl} • البلانك: م${plLvl}`;
    if ($('#pushupLevelBadge')) $('#pushupLevelBadge').textContent = `المستوى ${pLvl} / 4`;
    if ($('#plankLevelBadge')) $('#plankLevelBadge').textContent = `المستوى ${plLvl} / 4`;
    if ($('#pushupProgressBar')) $('#pushupProgressBar').style.width = `${pLvl * 25}%`;
    if ($('#plankProgressBar')) $('#plankProgressBar').style.width = `${plLvl * 25}%`;

    const renderSteps = (steps, currentLvl, attrName) => steps.map((st) => {
      const isCurrent = st.lvl === currentLvl;
      const isPassed = st.lvl < currentLvl;
      return `
        <button type="button" class="progression-step-btn ${isCurrent ? 'is-current' : ''} ${isPassed ? 'is-passed' : ''}" ${attrName}="${st.lvl}">
          <span class="prog-step-num">${isPassed ? '✓' : st.lvl}</span>
          <span class="prog-step-body">
            <strong>${escapeHtml(st.title)}</strong>
            <small>${escapeHtml(st.desc)}</small>
          </span>
          ${isCurrent ? '<span class="badge badge-gold" style="font-size:0.68rem;">مستواكِ الحالي</span>' : ''}
        </button>`;
    }).join('');

    pushBox.innerHTML = renderSteps(PUSHUP_LADDER, pLvl, 'data-pushup-lvl');
    plankBox.innerHTML = renderSteps(PLANK_LADDER, plLvl, 'data-plank-lvl');
  };

  const renderHomeEquipment = () => {
    const box = $('#homeEquipmentChips');
    if (!box) return;
    const f = ensureFitnessHubState();
    const enabledCount = f.homeEquipment.filter((e) => e.enabled).length;
    if ($('#homeEquipmentCountBadge')) {
      $('#homeEquipmentCountBadge').textContent = `${enabledCount} / ${f.homeEquipment.length} مفعّلة`;
    }
    box.innerHTML = f.homeEquipment.map((eq) => `
      <button type="button" class="equipment-chip ${eq.enabled ? 'active' : ''}" data-eq-toggle="${escapeHtml(eq.id)}" aria-pressed="${eq.enabled ? 'true' : 'false'}">
        <span class="eq-icon">${escapeHtml(eq.icon || '🏋️‍♀️')}</span>
        <span class="eq-name">${escapeHtml(eq.name)}</span>
        <span class="eq-state">${eq.enabled ? '✓' : '—'}</span>
      </button>
    `).join('');
  };

  const renderSvgWorkoutLibrary = () => {
    const grid = $('#svgExercisesGrid');
    if (!grid) return;
    const f = ensureFitnessHubState();
    const today = todayISO();
    const todayJs = new Date().getDay();
    const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const todayKey = dayKeys[todayJs] || 'sun';
    const selectedDay = f.selectedWorkoutDay && WORKOUT_DAY_META[f.selectedWorkoutDay] ? f.selectedWorkoutDay : todayKey;

    $$('#workoutDaysBar [data-wday]').forEach((btn) => {
      const isSel = btn.dataset.wday === selectedDay;
      const isT = btn.dataset.wday === todayKey;
      btn.classList.toggle('active-state', isSel);
      btn.classList.toggle('is-today-pill', isT);
    });

    const cycleDay = getCycleDayNumber();
    const isPeriodGentle = cycleDay !== null && cycleDay >= 1 && cycleDay <= 3 && selectedDay === todayKey;
    const cycleNotice = $('#svgWorkoutCycleNotice');
    if (cycleNotice) {
      cycleNotice.classList.toggle('hidden', !isPeriodGentle);
      if (isPeriodGentle) {
        cycleNotice.innerHTML = `🌸 <strong>اليوم ${cycleDay} من الدورة الشهرية:</strong> تم تكييف جدول اليوم تلقائياً إلى إطالات لطيفة واستشفاء هادئ بدون أي إجهاد 🤍`;
      }
    }

    const enabledTools = new Set(f.homeEquipment.filter((e) => e.enabled).map((e) => e.id));
    const toolNameMap = new Map(f.homeEquipment.map((e) => [e.id, `${e.icon || ''} ${e.name}`]));

    const rawList = isPeriodGentle
      ? GENTLE_CYCLE_EXERCISES
      : SVG_EXERCISES_DB.filter((ex) => ex.day === selectedDay);

    const compatible = rawList.filter((ex) => !ex.tools.length || ex.tools.every((t) => enabledTools.has(t)));
    const hiddenByTools = rawList.length - compatible.length;

    const meta = WORKOUT_DAY_META[selectedDay];
    if ($('#workoutDayHeaderBanner')) {
      $('#workoutDayHeaderBanner').innerHTML = `
        <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
          <div>
            <strong>${isPeriodGentle ? '🌸 تكييف أيام الدورة (إطالات لطيفة)' : meta.title}</strong>
            <div class="text-muted" style="font-size:0.8rem;">${isPeriodGentle ? 'حركات ناعمة لإرخاء الحوض وأسفل الظهر وتخفيف التقلصات' : meta.sub}</div>
          </div>
          ${hiddenByTools > 0 ? `<span class="badge badge-peach">تم إخفاء ${hiddenByTools} تمرين لعدم تفعيل أداته</span>` : '<span class="badge badge-mint">متوافق مع أدواتكِ المفعّلة ✓</span>'}
        </div>`;
    }

    const doneCount = compatible.filter((ex) => Boolean(f.completedExercises[`${today}|${ex.id}`])).length;
    if ($('#svgWorkoutProgressBadge')) {
      $('#svgWorkoutProgressBadge').textContent = `${doneCount} / ${compatible.length} منجز اليوم`;
    }

    if (!compatible.length) {
      grid.innerHTML = '<div class="glass-card-inner text-muted" style="grid-column:1/-1; text-align:center; padding:18px;">فعّلي الأدوات المطلوبة من «مدير أدواتكِ المنزلية» أعلاه لعرض تمارين هذا اليوم ✨</div>';
      return;
    }

    grid.innerHTML = compatible.map((ex) => {
      const done = Boolean(f.completedExercises[`${today}|${ex.id}`]);
      const tState = activeExerciseTimers[ex.id];
      const shownSec = tState ? tState.remaining : ex.defaultSec;
      const isRunning = Boolean(tState && tState.intervalId);
      const toolsChips = ex.tools.length
        ? ex.tools.map((tid) => `<span class="ex-tool-pill">${escapeHtml((toolNameMap.get(tid) || tid).split('(')[0].trim())}</span>`).join('')
        : '<span class="ex-tool-pill">🌿 بدون أدوات</span>';

      return `
        <div class="svg-ex-card glass-card-inner ${done ? 'is-done' : ''}" data-ex-card="${escapeHtml(ex.id)}">
          <div class="svg-ex-visual">
            ${buildExerciseSvg(ex.anim)}
          </div>
          <div class="svg-ex-body">
            <div class="flex-between" style="align-items:flex-start; gap:6px;">
              <strong class="svg-ex-title">${escapeHtml(ex.name)}</strong>
              <span class="badge badge-sky" style="font-size:0.7rem; white-space:nowrap;">${escapeHtml(ex.reps)}</span>
            </div>
            <p class="svg-ex-cue">${escapeHtml(ex.cue)}</p>
            <div class="ex-tools-row">${toolsChips}</div>
            <div class="ex-timer-bar">
              <div class="ex-timer-presets">
                <button type="button" class="btn btn-sm ex-preset-btn" data-ex-preset="${escapeHtml(ex.id)}|30">30ث</button>
                <button type="button" class="btn btn-sm ex-preset-btn" data-ex-preset="${escapeHtml(ex.id)}|45">45ث</button>
                <button type="button" class="btn btn-sm ex-preset-btn" data-ex-preset="${escapeHtml(ex.id)}|60">60ث</button>
              </div>
              <div class="flex-gap" style="gap:5px;">
                <span class="timer-pill" id="exTimerDisp-${escapeHtml(ex.id)}">${formatTimer(shownSec)}</span>
                <button type="button" class="btn btn-sm btn-sky" data-ex-timer-toggle="${escapeHtml(ex.id)}|${ex.defaultSec}">${isRunning ? '⏸️' : '▶'}</button>
                <button type="button" class="btn btn-sm ${done ? 'btn-mint active-state' : 'btn-gold'}" data-ex-done="${escapeHtml(ex.id)}">${done ? '✓ منجز' : 'تم الإنجاز ✓'}</button>
              </div>
            </div>
          </div>
        </div>`;
    }).join('');
  };

  const renderFunCardio = () => {
    const list = $('#funCardioList');
    if (!list) return;
    const f = ensureFitnessHubState();
    list.innerHTML = f.funCardioVideos.length
      ? f.funCardioVideos.map((v) => `
          <div class="check-item fun-cardio-row">
            <div style="flex:1 1 160px;">
              <strong>${escapeHtml(v.title)}</strong>
              <div class="flex-gap mt-4">
                <span class="badge badge-plum" style="font-size:0.7rem;">${escapeHtml(v.category || 'كارديو')}</span>
                <span class="badge badge-sky" style="font-size:0.7rem;">⏱️ ${Number(v.durationMin) || 15} د</span>
              </div>
            </div>
            <div class="flex-gap">
              ${v.url ? `<a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-mint">▶ تشغيل ↗</a>` : ''}
              <button type="button" class="btn btn-sm" data-fc-del="${escapeHtml(v.id)}" title="حذف">✕</button>
            </div>
          </div>`).join('')
      : '<div class="text-muted" style="font-size:0.82rem;">أضيفي روابط حصص الزومبا والرقص والمشي المنزلي المفضلة لديكِ 💃</div>';
  };

  const renderWatchLogs = () => {
    const list = $('#watchLogsList');
    if (!list) return;
    const f = ensureFitnessHubState();
    const logs = f.watchLogs || [];
    const totalMins = logs.reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const totalCal = logs.reduce((s, l) => s + (Number(l.calories) || 0), 0);
    if ($('#watchLogsSummaryBadge')) {
      $('#watchLogsSummaryBadge').textContent = `${logs.length} جلسات • ${totalMins} د • ${totalCal} سعرة`;
    }
    list.innerHTML = logs.length
      ? logs.slice(0, 12).map((l) => `
          <div class="watch-log-card glass-card-inner">
            ${l.photoDataUrl ? `<img src="${l.photoDataUrl}" alt="نتيجة الساعة" class="watch-log-thumb" loading="lazy" />` : '<div class="watch-log-thumb watch-log-noimg">⌚</div>'}
            <div style="flex:1 1 140px;">
              <div class="flex-between">
                <strong>${escapeHtml(l.type || 'تمرين')}</strong>
                <button type="button" class="btn btn-sm" data-watch-del="${escapeHtml(l.id)}" title="حذف">✕</button>
              </div>
              <div class="text-muted" style="font-size:0.75rem;">📅 ${escapeHtml(l.date || '')}</div>
              <div class="flex-gap mt-4">
                <span class="badge badge-sky" style="font-size:0.72rem;">⏱️ ${Number(l.minutes) || 0} دقيقة</span>
                <span class="badge badge-peach" style="font-size:0.72rem;">🔥 ${Number(l.calories) || 0} سعرة</span>
              </div>
            </div>
          </div>`).join('')
      : '<div class="text-muted" style="font-size:0.82rem; text-align:center; padding:8px;">لم توثّقي نشاطاً من الساعة بعد — أرفقي لقطة شاشة تمرينكِ القادم ⌚✨</div>';
  };

  const renderFitnessHubV64B = () => {
    renderEventCountdown();
    renderFatBurnHabits();
    renderElectrolyteMixer();
    renderPushupPlankLadder();
    renderHomeEquipment();
    renderSvgWorkoutLibrary();
    renderFunCardio();
    renderWatchLogs();
  };

  const compressImageToDataUrl = (file, maxDim = 640, quality = 0.72) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_failed'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('img_failed'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const bindFitnessHubV64BEvents = () => {
    // 1. Event Countdown Save
    if ($('#saveEventCountdownBtn')) {
      $('#saveEventCountdownBtn').addEventListener('click', () => {
        const f = ensureFitnessHubState();
        f.eventCountdown = {
          name: ($('#eventCountdownNameInput') && $('#eventCountdownNameInput').value || '').trim(),
          date: ($('#eventCountdownDateInput') && $('#eventCountdownDateInput').value) || ''
        };
        saveState();
        renderEventCountdown();
        showToast('⏳ تم حفظ العدّ التنازلي للمناسبة القادمة!');
      });
    }

    // 2. Fat-Burn Habits Toggle
    if ($('#fatBurnHabitsList')) {
      $('#fatBurnHabitsList').addEventListener('click', (e) => {
        const row = e.target.closest('[data-fbh-toggle]');
        if (!row) return;
        const f = ensureFitnessHubState();
        const h = f.fatBurnHabits.find((x) => String(x.id) === String(row.dataset.fbhToggle));
        if (!h) return;
        const today = todayISO();
        h.doneDate = h.doneDate === today ? '' : today;
        saveState();
        renderFatBurnHabits();
      });
    }

    // 2B. v64-C: Smart Electrolyte Drink Mixer Events
    if ($('#electrolyteSizePresets')) {
      $('#electrolyteSizePresets').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bottle-ml]');
        if (!btn) return;
        const f = ensureFitnessHubState();
        f.electrolyteBottleMl = Number(btn.dataset.bottleMl) || 500;
        saveState();
        renderElectrolyteMixer();
      });
    }
    if ($('#electrolyteCustomMlInput')) {
      $('#electrolyteCustomMlInput').addEventListener('input', (e) => {
        const val = Number(e.target.value);
        if (!val || val < 100) return;
        const f = ensureFitnessHubState();
        f.electrolyteBottleMl = Math.min(3000, Math.round(val));
        saveState();
        renderElectrolyteMixer();
      });
    }
    if ($('#electrolyteHoneyToggle')) {
      $('#electrolyteHoneyToggle').addEventListener('change', (e) => {
        const f = ensureFitnessHubState();
        f.electrolyteIncludeHoney = Boolean(e.target.checked);
        saveState();
        renderElectrolyteMixer();
      });
    }
    if ($('#copyElectrolyteRecipeBtn')) {
      $('#copyElectrolyteRecipeBtn').addEventListener('click', () => {
        const f = ensureFitnessHubState();
        const formula = buildElectrolyteFormula(f.electrolyteBottleMl, f.electrolyteIncludeHoney);
        const text = [
          `🥤 وصفة مشروب الإلكتروليتات الذكي (${formula.ml} مل ماء):`,
          ...formula.items.map((it) => `• ${it.icon} ${it.title}: ${it.amount}\n  (${it.tip})`),
          '💧 ملاحظة: الماء العادي يكفي للتمارين أقل من 40 دقيقة، والمشروب مثالي للزومبا والتعرق العالي.'
        ].join('\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            () => showToast(`📋 تم نسخ وصفة الإلكتروليتات (${formula.ml} مل) للحافظة!`),
            () => showToast('📋 تم تجهيز الوصفة')
          );
        } else {
          showToast(`📋 وصفة الإلكتروليتات (${formula.ml} مل) جاهزة!`);
        }
      });
    }
    if ($('#addElectrolyteToLibraryBtn')) {
      $('#addElectrolyteToLibraryBtn').addEventListener('click', () => {
        const f = ensureFitnessHubState();
        const formula = buildElectrolyteFormula(f.electrolyteBottleMl, f.electrolyteIncludeHoney);
        if (!App.state.kitchen) App.state.kitchen = defaultState().kitchen;
        if (!App.state.kitchen.recipeBooks) App.state.kitchen.recipeBooks = { migrated: true, diyMigrated: true, meals: [], desserts: [], drinks: [], diyCare: [] };
        if (!Array.isArray(App.state.kitchen.recipeBooks.drinks)) App.state.kitchen.recipeBooks.drinks = [];

        const title = `🥤 مشروب الإلكتروليتات المنعش (${formula.ml} مل)`;
        const existing = App.state.kitchen.recipeBooks.drinks.find((r) => r && r.title === title);
        const ingredients = [
          `${formula.ml} مل ماء بارد + قليل من الماء الدافئ للإذابة والنقع`,
          ...formula.items.map((it) => `${it.icon} ${it.amount}`)
        ];
        const steps = [
          'أذيبي الملح الخشن في قليل من الماء الدافئ وانقعي النعناع المجفف والحبق الجبلي 5 دقائق ثم صفّيها.',
          'أضيفي عصير الليمون الطازج (والعسل الاختياري للزومبا) ثم أكملي القارورة بالماء البارد والثلج.'
        ];

        if (existing) {
          existing.ingredients = ingredients;
          existing.steps = steps;
        } else {
          App.state.kitchen.recipeBooks.drinks.unshift({
            id: `drink-elec-${Date.now()}`,
            title,
            category: 'مشروب رياضي وتعويض',
            servings: 1,
            ingredients,
            steps,
            notes: 'مناسب للزومبا والكارديو والتعرق الغزير — بدائل الملح والحمضيات متوفرة في مُحضّر الإلكتروليتات.',
            createdAt: todayISO()
          });
        }
        saveState();
        if (App.renderRecipeBooks) App.renderRecipeBooks();
        showToast(`📚 تمت إضافة «${title}» إلى مكتبتي (كتاب مشروباتي) ✨`);
      });
    }

    // 2C. v64-C: 4-Stage Push-up & Plank Progression Ladder Events
    if ($('#pushupLadderSteps')) {
      $('#pushupLadderSteps').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pushup-lvl]');
        if (!btn) return;
        const f = ensureFitnessHubState();
        f.pushupLevel = Number(btn.dataset.pushupLvl) || 1;
        saveState();
        renderPushupPlankLadder();
        showToast(`💪 تم تحديث مستواكِ في البوش أب إلى المستوى ${f.pushupLevel} / 4 ✨`);
      });
    }
    if ($('#plankLadderSteps')) {
      $('#plankLadderSteps').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-plank-lvl]');
        if (!btn) return;
        const f = ensureFitnessHubState();
        f.plankLevel = Number(btn.dataset.plankLvl) || 1;
        saveState();
        renderPushupPlankLadder();
        showToast(`🧘‍♀️ تم تحديث مستواكِ في البلانك إلى المستوى ${f.plankLevel} / 4 ✨`);
      });
    }

    // 3. Home Equipment Manager Toggle & Add
    if ($('#homeEquipmentChips')) {
      $('#homeEquipmentChips').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-eq-toggle]');
        if (!btn) return;
        const f = ensureFitnessHubState();
        const eq = f.homeEquipment.find((x) => String(x.id) === String(btn.dataset.eqToggle));
        if (!eq) return;
        eq.enabled = !eq.enabled;
        saveState();
        renderHomeEquipment();
        renderSvgWorkoutLibrary();
      });
    }
    if ($('#addEquipmentBtn')) {
      $('#addEquipmentBtn').addEventListener('click', () => {
        const inp = $('#newEquipmentNameInput');
        const name = (inp && inp.value || '').trim();
        if (!name) return;
        const f = ensureFitnessHubState();
        f.homeEquipment.push({ id: `eq-${Date.now()}`, name, icon: '✨', enabled: true });
        if (inp) inp.value = '';
        saveState();
        renderHomeEquipment();
        renderSvgWorkoutLibrary();
        showToast(`🏋️‍♀️ تمت إضافة "${name}" إلى أدواتكِ!`);
      });
    }

    // 4. Weekly Workout Day Switcher + Exercise Timers + Done
    if ($('#workoutDaysBar')) {
      $('#workoutDaysBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-wday]');
        if (!btn) return;
        const f = ensureFitnessHubState();
        f.selectedWorkoutDay = btn.dataset.wday;
        saveState();
        renderSvgWorkoutLibrary();
      });
    }
    if ($('#svgExercisesGrid')) {
      $('#svgExercisesGrid').addEventListener('click', (e) => {
        const presetBtn = e.target.closest('[data-ex-preset]');
        if (presetBtn) {
          const [exId, secStr] = String(presetBtn.dataset.exPreset).split('|');
          const sec = Number(secStr) || 45;
          if (activeExerciseTimers[exId] && activeExerciseTimers[exId].intervalId) {
            clearInterval(activeExerciseTimers[exId].intervalId);
          }
          activeExerciseTimers[exId] = { remaining: sec, duration: sec, intervalId: null };
          const disp = $(`#exTimerDisp-${exId}`);
          if (disp) disp.textContent = formatTimer(sec);
          return;
        }

        const toggleBtn = e.target.closest('[data-ex-timer-toggle]');
        if (toggleBtn) {
          const [exId, defSecStr] = String(toggleBtn.dataset.exTimerToggle).split('|');
          const defSec = Number(defSecStr) || 45;
          const st = activeExerciseTimers[exId] || { remaining: defSec, duration: defSec, intervalId: null };
          if (st.intervalId) {
            clearInterval(st.intervalId);
            st.intervalId = null;
            activeExerciseTimers[exId] = st;
            toggleBtn.textContent = '▶';
          } else {
            if (st.remaining <= 0) st.remaining = st.duration || defSec;
            toggleBtn.textContent = '⏸️';
            st.intervalId = setInterval(() => {
              st.remaining -= 1;
              const disp = $(`#exTimerDisp-${exId}`);
              if (disp) disp.textContent = formatTimer(Math.max(0, st.remaining));
              if (st.remaining <= 0) {
                clearInterval(st.intervalId);
                st.intervalId = null;
                toggleBtn.textContent = '▶';
                showToast('🎉 أحسنتِ! انتهى مؤقت التمرين ✨');
              }
            }, 1000);
            activeExerciseTimers[exId] = st;
          }
          return;
        }

        const doneBtn = e.target.closest('[data-ex-done]');
        if (doneBtn) {
          const exId = doneBtn.dataset.exDone;
          const f = ensureFitnessHubState();
          const key = `${todayISO()}|${exId}`;
          f.completedExercises[key] = !f.completedExercises[key];
          saveState();
          renderSvgWorkoutLibrary();
          if (f.completedExercises[key]) showToast('💪 رائع! تم تسجيل إنجاز التمرين ✨');
        }
      });
    }

    // 5. Fun Cardio Add / Delete / Session Timer
    if ($('#addFunCardioBtn')) {
      $('#addFunCardioBtn').addEventListener('click', () => {
        const title = ($('#funCardioTitleInput') && $('#funCardioTitleInput').value || '').trim();
        const url = ($('#funCardioUrlInput') && $('#funCardioUrlInput').value || '').trim();
        const category = ($('#funCardioCatSelect') && $('#funCardioCatSelect').value) || 'زومبا';
        const durationMin = Math.max(5, Number($('#funCardioMinsInput') && $('#funCardioMinsInput').value) || 15);
        if (!title) return showToast('💃 اكتبي عنوان حصة الكارديو أولاً');
        const f = ensureFitnessHubState();
        f.funCardioVideos.unshift({ id: `fc-${Date.now()}`, title, category, durationMin, url });
        if ($('#funCardioTitleInput')) $('#funCardioTitleInput').value = '';
        if ($('#funCardioUrlInput')) $('#funCardioUrlInput').value = '';
        saveState();
        renderFunCardio();
        showToast(`💃 تمت إضافة "${title}" لقائمة الكارديو الممتع!`);
      });
    }
    if ($('#funCardioList')) {
      $('#funCardioList').addEventListener('click', (e) => {
        const del = e.target.closest('[data-fc-del]');
        if (!del) return;
        const f = ensureFitnessHubState();
        f.funCardioVideos = f.funCardioVideos.filter((v) => String(v.id) !== String(del.dataset.fcDel));
        saveState();
        renderFunCardio();
      });
    }
    if ($('#funCardioTimerToggleBtn')) {
      $('#funCardioTimerToggleBtn').addEventListener('click', () => {
        const btn = $('#funCardioTimerToggleBtn');
        if (funCardioIntervalId) {
          clearInterval(funCardioIntervalId);
          funCardioIntervalId = null;
          btn.textContent = '▶ استكمال';
        } else {
          btn.textContent = '⏸️ إيقاف';
          funCardioIntervalId = setInterval(() => {
            funCardioTimerSec += 1;
            if ($('#funCardioTimerDisplay')) $('#funCardioTimerDisplay').textContent = formatTimer(funCardioTimerSec);
          }, 1000);
        }
      });
    }
    if ($('#funCardioTimerResetBtn')) {
      $('#funCardioTimerResetBtn').addEventListener('click', () => {
        if (funCardioIntervalId) { clearInterval(funCardioIntervalId); funCardioIntervalId = null; }
        funCardioTimerSec = 0;
        if ($('#funCardioTimerDisplay')) $('#funCardioTimerDisplay').textContent = '00:00';
        if ($('#funCardioTimerToggleBtn')) $('#funCardioTimerToggleBtn').textContent = '▶ ابدئي';
      });
    }

    // 6. Smartwatch Photo Upload (Auto-Compressed) + Activity Logger
    if ($('#watchPhotoInput')) {
      $('#watchPhotoInput').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          pendingWatchPhotoDataUrl = await compressImageToDataUrl(file, 640, 0.72);
          if ($('#watchPhotoPreviewName')) $('#watchPhotoPreviewName').textContent = `✓ تم ضغط الصورة: ${file.name}`;
          if ($('#watchPhotoPreviewWrap')) {
            $('#watchPhotoPreviewWrap').innerHTML = `<img src="${pendingWatchPhotoDataUrl}" alt="معاينة الساعة" class="watch-preview-img" />`;
            $('#watchPhotoPreviewWrap').classList.remove('hidden');
          }
        } catch {
          pendingWatchPhotoDataUrl = '';
          showToast('تعذرت قراءة الصورة — جرّبي صورة أخرى');
        }
      });
    }
    if ($('#saveWatchLogBtn')) {
      $('#saveWatchLogBtn').addEventListener('click', () => {
        const type = ($('#watchWorkoutTypeInput') && $('#watchWorkoutTypeInput').value || '').trim() || 'تمرين منزلي';
        const minutes = Math.max(1, Number($('#watchMinutesInput') && $('#watchMinutesInput').value) || 0);
        const calories = Math.max(0, Number($('#watchCaloriesInput') && $('#watchCaloriesInput').value) || 0);
        if (!minutes && !calories && !pendingWatchPhotoDataUrl) {
          return showToast('⌚ أدخلي المدة أو السعرات أو أرفقي صورة الساعة أولاً');
        }
        const f = ensureFitnessHubState();
        f.watchLogs.unshift({
          id: `wl-${Date.now()}`,
          date: todayISO(),
          type,
          minutes,
          calories,
          photoDataUrl: pendingWatchPhotoDataUrl
        });
        pendingWatchPhotoDataUrl = '';
        if ($('#watchWorkoutTypeInput')) $('#watchWorkoutTypeInput').value = '';
        if ($('#watchMinutesInput')) $('#watchMinutesInput').value = '';
        if ($('#watchCaloriesInput')) $('#watchCaloriesInput').value = '';
        if ($('#watchPhotoInput')) $('#watchPhotoInput').value = '';
        if ($('#watchPhotoPreviewName')) $('#watchPhotoPreviewName').textContent = 'اختياري — تُضغط تلقائياً للحفظ السلس';
        if ($('#watchPhotoPreviewWrap')) { $('#watchPhotoPreviewWrap').innerHTML = ''; $('#watchPhotoPreviewWrap').classList.add('hidden'); }
        saveState();
        renderWatchLogs();
        showToast(`⌚ تم توثيق نشاط "${type}" (${minutes} د / ${calories} سعرة) في سجلكِ ✨`);
      });
    }
    if ($('#watchLogsList')) {
      $('#watchLogsList').addEventListener('click', (e) => {
        const del = e.target.closest('[data-watch-del]');
        if (!del) return;
        const f = ensureFitnessHubState();
        f.watchLogs = f.watchLogs.filter((l) => String(l.id) !== String(del.dataset.watchDel));
        saveState();
        renderWatchLogs();
      });
    }
  };

  // =========================================================================
  // v65: GUIDED OPEN-BOOK WORKOUT PLAYER (Warm-up -> Main -> Cool-down)
  //      + DAY-MODE WORKOUT & MEAL TIMING SCHEDULER
  // =========================================================================
  const MUSCLE_GLOW_COORDS = {
    bridge: [{ cx: 98, cy: 62, r: 16 }],
    sidelift: [{ cx: 112, cy: 70, r: 15 }],
    thighsqueeze: [{ cx: 90, cy: 76, r: 16 }],
    chestfly: [{ cx: 90, cy: 78, r: 17 }],
    blockopen: [{ cx: 76, cy: 74, r: 18 }],
    stickrot: [{ cx: 90, cy: 48, r: 16 }],
    vacuum: [{ cx: 90, cy: 60, r: 18 }],
    heeltaps: [{ cx: 84, cy: 82, r: 15 }],
    sticktwist: [{ cx: 90, cy: 62, r: 16 }],
    bandpull: [{ cx: 90, cy: 52, r: 17 }],
    squat: [{ cx: 92, cy: 70, r: 17 }],
    hipstretch: [{ cx: 94, cy: 68, r: 16 }],
    grippers: [{ cx: 90, cy: 54, r: 16 }],
    walk: [{ cx: 90, cy: 76, r: 16 }]
  };

  const buildGlowingWorkoutSvg = (animType) => {
    const base = buildExerciseSvg(animType);
    const pts = MUSCLE_GLOW_COORDS[animType] || [{ cx: 90, cy: 64, r: 16 }];
    const glowMarkup = pts
      .map(
        (p) =>
          `<circle class="wb-muscle-glow-outer" cx="${p.cx}" cy="${p.cy}" r="${p.r + 7}" fill="rgba(232,126,148,0.22)"/>` +
          `<circle class="wb-muscle-glow-inner" cx="${p.cx}" cy="${p.cy}" r="${p.r}" fill="rgba(232,126,148,0.42)" stroke="#e86f8c" stroke-width="2"/>`
      )
      .join('');
    return base.replace('<text ', `${glowMarkup}<text `);
  };

  const getTodayWorkoutDayKey = () => {
    const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    return dayKeys[new Date().getDay()] || 'sun';
  };

  const getActiveWeekModeKey = () => {
    if (App.state && App.state.familyVisitMode) return 'family_visit';
    if (App.state && App.state.weekMode === 'husband') return 'husband';
    return 'achieve';
  };

  const DAY_MODE_SCHEDULE_CONFIG = {
    husband: {
      badge: '🤍 وضع تواجد زوجي',
      badgeClass: 'badge-peach',
      workoutTitle: '🌅 تمرين مبكر (صباحاً: 8:30 – 9:30 ص)',
      workoutDesc: 'نُنجز حصة التمرين صباحاً قبل بدء جدول اليوم المشترك مع زوجكِ لتستمتعي ببقية يومكِ بحرية وهدوء.',
      mealIntro: 'توقيت الوجبات متكيّف مع التمرين الصباحي المبكر والوجبات المشتركة:',
      meals: [
        { icon: '☕', time: '8:00 ص', label: 'قهوة/ماء قبل التمرين المبكر' },
        { icon: '🍳', time: '9:45 ص', label: 'فطور بروتيني مشترك بعد التمرين' },
        { icon: '🍽️', time: '2:30 م', label: 'غداء مشترك متوازن' },
        { icon: '🍰', time: '5:30 م', label: 'سناك أو حلى الويكند بدون تأنيب' },
        { icon: '🥗', time: '8:30 م', label: 'عشاء مشترك خفيف' }
      ]
    },
    achieve: {
      badge: '✨ وضع الإنجاز',
      badgeClass: 'badge-mint',
      workoutTitle: '☀️/🌇 عصر أو مساء (4:30 – 6:00 م)',
      workoutDesc: 'توقيت التمرين المرن المعتاد في العصر أو المساء بعد إنهاء مهامكِ الأساسية مع كوب الإلكتروليتات.',
      mealIntro: 'توقيت وجباتكِ المعتادة وفق خطة الأخصائية وتوقيت التمرين المسائي:',
      meals: [
        { icon: '🍳', time: '9:30 ص', label: 'فطور متوازن + مكملات الصباح' },
        { icon: '🍽️', time: '1:30 م', label: 'غداء الخطة (بروتين + خضار)' },
        { icon: '⚡', time: '4:00 م', label: 'سناك خفيف/قهوة قبل التمرين بـ 30 د' },
        { icon: '💧', time: '4:30 – 6:00 م', label: 'حصة التمرين + مشروب الإلكتروليتات' },
        { icon: '🥗', time: '7:30 م', label: 'عشاء بروتيني خفيف للاستشفاء' }
      ]
    },
    family_visit: {
      badge: '🏡 وضع زيارة أهلي',
      badgeClass: 'badge-plum',
      workoutTitle: '🏡 حصة خفيفة بدون أدوات / شد الوجه والرقبة أو مشي (20 دقيقة)',
      workoutDesc: 'حركة لطيفة بدون أي أدوات (مشي منزلي 15–20 د أو شد الوجه والرقبة) لتحافظي على نشاطكِ بكل خصوصية وراحة.',
      mealIntro: 'توقيت وجبات مرن ومتكيّف مع يوم زيارة أهلكِ وتوصيات الأخصائية:',
      meals: [
        { icon: '💧', time: 'صباحاً', label: 'ماء + فطور خفيف قبل التجمع' },
        { icon: '🍽️', time: 'الغداء', label: 'التركيز على البروتين والسلطة أولاً بحصة معتدلة' },
        { icon: '🚶‍♀️', time: 'بعد العصر', label: 'مشي خفيف 20 دقيقة + شاي أخضر/أعشاب' },
        { icon: '🥗', time: 'المساء', label: 'عشاء خفيف جداً + ماء كافٍ + التزام المكملات' }
      ]
    }
  };

  const renderDayModeSchedules = () => {
    const modeKey = getActiveWeekModeKey();
    const cfg = DAY_MODE_SCHEDULE_CONFIG[modeKey] || DAY_MODE_SCHEDULE_CONFIG.achieve;
    const todayKey = getTodayWorkoutDayKey();
    const dayMeta = WORKOUT_DAY_META[todayKey] || WORKOUT_DAY_META.sun;
    const workoutFocusLabel = modeKey === 'family_visit'
      ? '🏡 حصة خفيفة بدون أدوات (مشي + شد الوجه والرقبة)'
      : `${dayMeta.label}: ${dayMeta.title}`;

    // 1. Dashboard Strip (#dashboardDayModeStrip)
    const dashEl = $('#dashboardDayModeStrip');
    if (dashEl) {
      dashEl.innerHTML = `
        <div class="dms-head">
          <div class="flex-gap" style="flex-wrap:wrap;">
            <span class="badge ${cfg.badgeClass}">${cfg.badge}</span>
            <strong>🗓️ جدولة التمرين والوجبات لليوم</strong>
          </div>
          <div class="flex-gap" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" data-launch-workout-book="today">▶️ ابدئي تمرين اليوم</button>
            <button type="button" class="btn btn-sm btn-mint" data-goto="kitchen" data-goto-subtab="meals">🍽️ جدول الوجبات</button>
          </div>
        </div>
        <div class="dms-grid">
          <div class="dms-box glass-card-inner">
            <div class="dms-label">💪 وقت التمرين اليوم</div>
            <strong class="dms-value">${cfg.workoutTitle}</strong>
            <div class="text-muted" style="font-size:0.78rem; margin-top:3px;">${escapeHtml(workoutFocusLabel)}</div>
          </div>
          <div class="dms-box glass-card-inner">
            <div class="dms-label">🍽️ إيقاع الوجبات اليوم</div>
            <div class="dms-meals-mini">
              ${cfg.meals.slice(0, 4).map((m) => `<span class="dms-meal-chip">${m.icon} <strong>${m.time}</strong>: ${escapeHtml(m.label)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // 2. Kitchen -> Meals Strip (#kitchenDayModeStrip)
    const kitEl = $('#kitchenDayModeStrip');
    if (kitEl) {
      kitEl.innerHTML = `
        <div class="dms-head">
          <div class="flex-gap" style="flex-wrap:wrap;">
            <span class="badge ${cfg.badgeClass}">${cfg.badge}</span>
            <strong>⏰ التوقيت الذكي للوجبات حسب وضع اليوم</strong>
          </div>
          <span class="badge badge-sky">${cfg.workoutTitle}</span>
        </div>
        <p class="text-muted mb-8" style="font-size:0.81rem;">${cfg.mealIntro}</p>
        <div class="dms-meals-timeline">
          ${cfg.meals.map((m) => `
            <div class="dms-meal-step glass-card-inner">
              <span class="dms-meal-icon">${m.icon}</span>
              <div>
                <strong>${m.time}</strong>
                <div class="text-muted" style="font-size:0.78rem;">${escapeHtml(m.label)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 3. Fitness Strip (#fitnessDayModeStrip)
    const fitEl = $('#fitnessDayModeStrip');
    if (fitEl) {
      fitEl.innerHTML = `
        <div class="dms-head">
          <div class="flex-gap" style="flex-wrap:wrap;">
            <span class="badge ${cfg.badgeClass}">${cfg.badge}</span>
            <strong>⏰ توقيت تمرين اليوم الموصى به</strong>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-launch-workout-book="today">▶️ ابدئي تمرين اليوم الآن</button>
        </div>
        <div class="dms-fit-row glass-card-inner">
          <div>
            <strong style="font-size:0.96rem;">${cfg.workoutTitle}</strong>
            <div class="text-muted" style="font-size:0.81rem; margin-top:3px;">${cfg.workoutDesc}</div>
          </div>
          <span class="badge badge-plum">${escapeHtml(workoutFocusLabel)}</span>
        </div>
      `;
    }
  };
  App.renderDayModeSchedules = renderDayModeSchedules;

  // ---- Guided Open-Book Workout Player State & Controls ----
  let wbSession = {
    dayKey: 'sun',
    items: [],
    index: 0,
    timerSec: 45,
    timerDefault: 45,
    timerMode: 'work', // 'work' | 'rest'
    intervalId: null
  };

  const stopWbTimer = () => {
    if (wbSession.intervalId) {
      clearInterval(wbSession.intervalId);
      wbSession.intervalId = null;
    }
    if ($('#wbTimerToggleBtn')) $('#wbTimerToggleBtn').textContent = '▶ ابدئي';
  };

  const updateWbTimerUI = () => {
    if ($('#wbTimerDisplay')) $('#wbTimerDisplay').textContent = formatTimer(wbSession.timerSec);
    if ($('#wbTimerModeTag')) {
      $('#wbTimerModeTag').textContent = wbSession.timerMode === 'rest' ? '😮‍💨 راحة بين المجموعات' : '⏱️ تمرين';
      $('#wbTimerModeTag').classList.toggle('is-rest', wbSession.timerMode === 'rest');
    }
  };

  const startWbCountdown = (seconds, mode = 'work') => {
    stopWbTimer();
    wbSession.timerMode = mode;
    wbSession.timerSec = Math.max(1, Number(seconds) || 30);
    updateWbTimerUI();
    if ($('#wbTimerToggleBtn')) $('#wbTimerToggleBtn').textContent = '⏸️ إيقاف';
    wbSession.intervalId = setInterval(() => {
      wbSession.timerSec -= 1;
      if (wbSession.timerSec <= 0) {
        stopWbTimer();
        wbSession.timerSec = 0;
        updateWbTimerUI();
        if (App.playSoftChime) App.playSoftChime();
        if (wbSession.timerMode === 'work') {
          showToast('✨ انتهت المجموعة! يبدأ مؤقت الراحة التلقائي (35 ثانية) 💧');
          startWbCountdown(35, 'rest');
        } else {
          showToast('💪 انتهت الراحة — جاهزة للمجموعة أو التمرين التالي!');
        }
        return;
      }
      updateWbTimerUI();
    }, 1000);
  };

  const buildWbSessionItems = (dayKey) => {
    const f = ensureFitnessHubState();
    const todayKey = getTodayWorkoutDayKey();
    const cycleDay = getCycleDayNumber();
    const isPeriodGentle = cycleDay !== null && cycleDay >= 1 && cycleDay <= 3 && dayKey === todayKey;
    const isFamilyVisit = getActiveWeekModeKey() === 'family_visit';
    const enabledTools = new Set(f.homeEquipment.filter((e) => e.enabled).map((e) => e.id));

    let mainRaw = [];
    if (isFamilyVisit) {
      mainRaw = FAMILY_VISIT_EXERCISES;
    } else if (isPeriodGentle) {
      mainRaw = GENTLE_CYCLE_EXERCISES;
    } else {
      const dayAll = SVG_EXERCISES_DB.filter((ex) => ex.day === dayKey);
      const compat = dayAll.filter((ex) => !ex.tools.length || ex.tools.every((t) => enabledTools.has(t)));
      mainRaw = compat.length ? compat : dayAll;
    }

    const warmups = WARMUP_EXERCISES.map((ex) => ({ ...ex, phase: 'warmup' }));
    const mains = mainRaw.map((ex) => ({ ...ex, phase: 'main' }));
    const cooldowns = COOLDOWN_EXERCISES.map((ex) => ({ ...ex, phase: 'cooldown' }));
    return [...warmups, ...mains, ...cooldowns];
  };

  const renderWorkoutBookPage = () => {
    const modal = $('#workoutBookModal');
    if (!modal) return;
    const spread = $('#wbBookSpread');
    const completeEl = $('#wbCompleteScreen');
    const bottomBar = $('#wbBottomBar');
    const items = wbSession.items;

    if (!items.length) return;

    if (wbSession.index >= items.length) {
      stopWbTimer();
      if (spread) spread.classList.add('hidden');
      if (bottomBar) bottomBar.classList.add('hidden');
      if (completeEl) completeEl.classList.remove('hidden');
      $$('#wbPhaseStepper [data-wb-phase]').forEach((p) => {
        p.classList.remove('active');
        p.classList.add('done');
      });
      if ($('#wbPageCounter')) $('#wbPageCounter').textContent = 'مكتمل 🏆';
      return;
    }

    if (spread) spread.classList.remove('hidden');
    if (bottomBar) bottomBar.classList.remove('hidden');
    if (completeEl) completeEl.classList.add('hidden');

    const ex = items[wbSession.index];
    const f = ensureFitnessHubState();
    const diff = (f.exerciseDifficulty && f.exerciseDifficulty[ex.id]) || '';
    const isHard = diff === 'hard';
    const toolNameMap = new Map(f.homeEquipment.map((e) => [e.id, `${e.icon || ''} ${e.name}`]));

    const phaseMeta = {
      warmup: { label: '🌡️ المرحلة 1: الإحماء', order: 0 },
      main: { label: '💪 المرحلة 2: التمارين الأساسية', order: 1 },
      cooldown: { label: '🧘‍♀️ المرحلة 3: الإطالة والتهدئة', order: 2 }
    };
    const curPhase = phaseMeta[ex.phase] || phaseMeta.main;

    $$('#wbPhaseStepper [data-wb-phase]').forEach((pill) => {
      const pOrder = (phaseMeta[pill.dataset.wbPhase] || { order: 1 }).order;
      pill.classList.toggle('active', pill.dataset.wbPhase === ex.phase);
      pill.classList.toggle('done', pOrder < curPhase.order);
    });

    if ($('#wbPageCounter')) $('#wbPageCounter').textContent = `${wbSession.index + 1} / ${items.length}`;
    if ($('#wbPhaseBadge')) $('#wbPhaseBadge').textContent = curPhase.label;
    if ($('#wbMuscleBadge')) $('#wbMuscleBadge').textContent = `🎯 ${ex.targetMuscle || 'تناسق القوام والمرونة'}`;
    if ($('#wbExTitle')) $('#wbExTitle').textContent = ex.name;

    if ($('#wbExTools')) {
      const tools = Array.isArray(ex.tools) ? ex.tools : [];
      $('#wbExTools').innerHTML = tools.length
        ? tools.map((tid) => `<span class="ex-tool-pill">${escapeHtml((toolNameMap.get(tid) || tid).split('(')[0].trim())}</span>`).join('')
        : '<span class="ex-tool-pill">🌿 بدون أدوات</span>';
    }

    if ($('#wbSvgStage')) {
      $('#wbSvgStage').innerHTML = buildGlowingWorkoutSvg(ex.anim || 'walk');
    }
    if ($('#wbVisualCaption')) {
      $('#wbVisualCaption').textContent = ex.cue || '';
    }

    const steps = Array.isArray(ex.steps) && ex.steps.length
      ? ex.steps
      : [
          ex.cue || 'اضبطي استقامة الظهر وشدّ البطن بلطف قبل البدء.',
          'أدّي الحركة ببطء وتحكّم كامل دون اندفاع.',
          'حافظي على الزفير الطويل في لحظة المجهود.'
        ];
    if ($('#wbStepsList')) {
      $('#wbStepsList').innerHTML = steps.map((st) => `<li>${escapeHtml(st)}</li>`).join('');
    }

    const warnings = Array.isArray(ex.warnings) && ex.warnings.length
      ? ex.warnings
      : ['تجنّبي حبس النفس أو تقويس أسفل الظهر أثناء الأداء.', 'توقفي فوراً عند الشعور بأي ألم حاد بالمفصل.'];
    if ($('#wbWarningsList')) {
      $('#wbWarningsList').innerHTML = warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('');
    }

    if ($('#wbBreathTip')) {
      $('#wbBreathTip').textContent = ex.breath || 'ازفري ببطء وطول (4 ثوانٍ) أثناء لحظة المجهود لمنع انقطاع النفس.';
    }

    const shownReps = isHard ? (ex.easyReps || `نسخة مخففة من (${ex.reps})`) : (ex.reps || '3 × 12');
    if ($('#wbRepsText')) $('#wbRepsText').textContent = shownReps;

    const adaptEl = $('#wbAdaptNote');
    if (adaptEl) {
      adaptEl.classList.toggle('hidden', !isHard);
      if (isHard) {
        adaptEl.textContent = '🤍 لأنكِ قيّمتِ هذا التمرين سابقاً بـ «صعب علي»، خفّفنا العدّات والمدة تلقائياً لراحتكِ وتدرّجكِ الآمن.';
      }
    }

    $$('.wb-diff-btn').forEach((btn) => {
      btn.classList.toggle('active-state', btn.dataset.wbDiff === diff);
    });

    if ($('#wbPrevBtn')) $('#wbPrevBtn').disabled = wbSession.index === 0;
    if ($('#wbNextBtn')) {
      $('#wbNextBtn').textContent = wbSession.index === items.length - 1
        ? '🏆 إنهاء تمرين اليوم'
        : '✓ أتممت التمرين ← التالي';
    }

    stopWbTimer();
    const baseSec = Number(ex.defaultSec) || 45;
    wbSession.timerDefault = isHard ? Math.max(20, Math.round(baseSec * 0.7)) : baseSec;
    wbSession.timerSec = wbSession.timerDefault;
    wbSession.timerMode = 'work';
    updateWbTimerUI();
  };

  const openWorkoutBookPlayer = (dayKeyArg = null) => {
    const f = ensureFitnessHubState();
    const todayKey = getTodayWorkoutDayKey();
    const resolvedDay = dayKeyArg && dayKeyArg !== 'today' && WORKOUT_DAY_META[dayKeyArg]
      ? dayKeyArg
      : (f.selectedWorkoutDay && WORKOUT_DAY_META[f.selectedWorkoutDay] && dayKeyArg !== 'today' ? f.selectedWorkoutDay : todayKey);

    wbSession.dayKey = resolvedDay;
    wbSession.items = buildWbSessionItems(resolvedDay);
    wbSession.index = 0;

    const modeKey = getActiveWeekModeKey();
    const meta = WORKOUT_DAY_META[resolvedDay] || WORKOUT_DAY_META.sun;
    if ($('#wbSessionTitle')) {
      $('#wbSessionTitle').textContent = modeKey === 'family_visit'
        ? '📖 تمرين اليوم (وضع زيارة أهلي — بدون أدوات)'
        : `📖 تمرين ${meta.label}: ${meta.title}`;
    }
    if ($('#wbSessionSub')) {
      const cfg = DAY_MODE_SCHEDULE_CONFIG[modeKey] || DAY_MODE_SCHEDULE_CONFIG.achieve;
      $('#wbSessionSub').textContent = `${cfg.workoutTitle} • إحماء ← أساسي ← إطالة`;
    }

    const modal = $('#workoutBookModal');
    if (modal) {
      modal.classList.add('open');
      renderWorkoutBookPage();
    }
  };
  App.openWorkoutBook = openWorkoutBookPlayer;

  const bindWorkoutBookEvents = () => {
    const closeModal = () => {
      stopWbTimer();
      if ($('#workoutBookModal')) $('#workoutBookModal').classList.remove('open');
    };

    if ($('#openWorkoutBookBtn')) {
      $('#openWorkoutBookBtn').addEventListener('click', () => {
        const f = ensureFitnessHubState();
        openWorkoutBookPlayer(f.selectedWorkoutDay || getTodayWorkoutDayKey());
      });
    }

    // Delegated launch button (from Dashboard & Fitness Day-Mode Strips)
    document.addEventListener('click', (e) => {
      const launchBtn = e.target.closest('[data-launch-workout-book]');
      if (!launchBtn) return;
      openWorkoutBookPlayer(launchBtn.dataset.launchWorkoutBook || 'today');
    });

    if ($('#closeWorkoutBookBtn')) $('#closeWorkoutBookBtn').addEventListener('click', closeModal);
    if ($('#wbFinishCloseBtn')) $('#wbFinishCloseBtn').addEventListener('click', closeModal);
    if ($('#workoutBookModal')) {
      $('#workoutBookModal').addEventListener('click', (e) => {
        if (e.target === $('#workoutBookModal')) closeModal();
      });
    }

    if ($('#wbRestartSessionBtn')) {
      $('#wbRestartSessionBtn').addEventListener('click', () => {
        wbSession.index = 0;
        renderWorkoutBookPage();
      });
    }

    if ($('#wbTimerToggleBtn')) {
      $('#wbTimerToggleBtn').addEventListener('click', () => {
        if (wbSession.intervalId) {
          stopWbTimer();
        } else {
          startWbCountdown(wbSession.timerSec > 0 ? wbSession.timerSec : wbSession.timerDefault, wbSession.timerMode);
        }
      });
    }
    if ($('#wbTimerResetBtn')) {
      $('#wbTimerResetBtn').addEventListener('click', () => {
        stopWbTimer();
        wbSession.timerMode = 'work';
        wbSession.timerSec = wbSession.timerDefault;
        updateWbTimerUI();
      });
    }
    if ($('#wbRest30Btn')) {
      $('#wbRest30Btn').addEventListener('click', () => startWbCountdown(30, 'rest'));
    }
    if ($('#wbRest45Btn')) {
      $('#wbRest45Btn').addEventListener('click', () => startWbCountdown(45, 'rest'));
    }

    $$('.wb-diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ex = wbSession.items[wbSession.index];
        if (!ex) return;
        const f = ensureFitnessHubState();
        const level = btn.dataset.wbDiff || 'ok';
        f.exerciseDifficulty[ex.id] = level;
        saveState();
        if (level === 'hard') {
          showToast('🤍 تم حفظ تقييمكِ — سيُخفف النظام العدّات والمدة تلقائياً في المرات القادمة!');
        } else if (level === 'easy') {
          showToast('😊 رائع! لياقتكِ في تصاعد جميل ✨');
        } else {
          showToast('💪 ممتاز! شدة مناسبة تماماً لهدفكِ');
        }
        renderWorkoutBookPage();
      });
    });

    if ($('#wbPrevBtn')) {
      $('#wbPrevBtn').addEventListener('click', () => {
        if (wbSession.index > 0) {
          wbSession.index -= 1;
          renderWorkoutBookPage();
        }
      });
    }

    if ($('#wbNextBtn')) {
      $('#wbNextBtn').addEventListener('click', () => {
        const ex = wbSession.items[wbSession.index];
        if (ex) {
          const f = ensureFitnessHubState();
          const today = todayISO();
          f.completedExercises[`${today}|${ex.id}`] = true;
          saveState();
          renderSvgWorkoutLibrary();
        }
        wbSession.index += 1;
        renderWorkoutBookPage();
      });
    }
  };

  App.renderWardrobe = renderWardrobe;
  App.renderOutfitEvents = renderOutfitEvents;
  App.renderEmergencyMedical = renderEmergencyMedical;
  App.renderFitnessHubV64B = renderFitnessHubV64B;
  App.renderVault = renderVault;
  App.renderSyncModal = renderSyncModal;
  App.fetchHealthFromSupabase = fetchHealthFromSupabase;
  App.fetchInciInboxFromSupabase = fetchInciInboxFromSupabase;

  App.registerRenderer(renderHealth);
  App.registerRenderer(renderFitness);
  App.registerRenderer(renderFitnessHubV64B);
  App.registerRenderer(renderDayModeSchedules);
  App.registerRenderer(renderWardrobe);
  App.registerRenderer(renderOutfitEvents);
  App.registerRenderer(renderEmergencyMedical);
  App.registerRenderer(renderVault);
  App.registerBinder(bindHealthLifestyleEvents);
  App.registerBinder(bindUnifiedPlansArchiveEvents);
  App.registerBinder(bindOutfitEvents);
  App.registerBinder(bindEmergencyMedicalEvents);
  App.registerBinder(bindFitnessHubV64BEvents);
  App.registerBinder(bindWorkoutBookEvents);
})();