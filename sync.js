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
  const CLOUD_SYNC_KEY_STORAGE = 'auraflow_cloud_sync_key_v1';
  const SNAPSHOTS_KEY = 'auraflow_auto_snapshots_v1';
  const MAX_SNAPSHOTS = 5;
  const SNAPSHOT_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours
  const SCHEMA_VERSION = 18;
  const DEFAULT_SUPABASE_URL = '';
  const DEFAULT_SUPABASE_KEY = '';
  const SUPABASE_BACKUP_TABLE = 'auraflow_backup';
  const CLOUD_DEBOUNCE_MS = 3000;

  const generatePrivateSyncKey = () => {
    try {
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(9);
        window.crypto.getRandomValues(bytes);
        return 'af-key-' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch {}
    return 'af-key-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  };

  const getCloudSyncKey = () => {
    try {
      const saved = (localStorage.getItem(CLOUD_SYNC_KEY_STORAGE) || '').trim();
      if (saved && saved.length >= 6) return saved;
      const generated = generatePrivateSyncKey();
      localStorage.setItem(CLOUD_SYNC_KEY_STORAGE, generated);
      return generated;
    } catch {
      return 'af-key-local';
    }
  };

  const setCloudSyncKey = (rawKey) => {
    const clean = String(rawKey || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!clean || clean.length < 6) return { ok: false, error: 'يجب أن يكون معرّف المزامنة 6 أحرف/أرقام على الأقل' };
    try {
      localStorage.setItem(CLOUD_SYNC_KEY_STORAGE, clean);
      return { ok: true, key: clean };
    } catch {
      return { ok: false, error: 'تعذّر حفظ معرّف المزامنة محلياً' };
    }
  };

  let supabaseDebounceTimer = null;
  let pendingCloudState = null;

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

    [
      'home',
      'dailyRoutine',
      'finance',
      'kitchen',
      'health',
      'fitness',
      'wardrobe',
      'coffeeTea',
      'homeNature',
      'spiritual',
      'artStudio',
      'profile',
      'supabaseConfig',
      'overviewWidgets',
      'careerPath',
      'husbandCorner',
      'pregnancyPrep',
      'collapsedCards'
    ].forEach((k) => {
      if (base[k] && parsed[k] && typeof parsed[k] === 'object') {
        merged[k] = { ...base[k], ...parsed[k] };
      }
    });

    if (typeof merged.familyVisitMode !== 'boolean') {
      merged.familyVisitMode = Boolean(base.familyVisitMode);
    }

    if (!Array.isArray(merged.smartTasks)) {
      merged.smartTasks = base.smartTasks || [];
    }
    if (!Array.isArray(merged.husbandDays)) {
      merged.husbandDays = base.husbandDays || [5, 6];
    }

    // One-time migration: set default Ja'fari Hijri offset to -1 day from Umm al-Qura & preserve Fiqh settings
    if (merged.spiritual && typeof merged.spiritual === 'object') {
      if (!parsed.spiritual || !parsed.spiritual.jafariDefaultMigrated) {
        if (merged.spiritual.jafariOffset === 0 || merged.spiritual.jafariOffset === undefined || merged.spiritual.jafariOffset === null) {
          merged.spiritual.jafariOffset = -1;
        }
        merged.spiritual.jafariDefaultMigrated = true;
      }
      if (typeof merged.spiritual.fiqhFilterEnabled !== 'boolean') {
        merged.spiritual.fiqhFilterEnabled = true;
      }
      if (typeof merged.spiritual.fiqhGeminiRuleEnabled !== 'boolean') {
        merged.spiritual.fiqhGeminiRuleEnabled = true;
      }
      if (!merged.spiritual.prayersDoneByDay || typeof merged.spiritual.prayersDoneByDay !== 'object') {
        merged.spiritual.prayersDoneByDay = {};
      }
      if (typeof merged.spiritual.religiousFontPct !== 'number' || Number.isNaN(merged.spiritual.religiousFontPct)) {
        merged.spiritual.religiousFontPct = 100;
      } else {
        merged.spiritual.religiousFontPct = Math.max(80, Math.min(160, Math.round(merged.spiritual.religiousFontPct)));
      }
      if (merged.spiritual.readingBookmark !== null && typeof merged.spiritual.readingBookmark !== 'object') {
        merged.spiritual.readingBookmark = null;
      }
      if (!Array.isArray(merged.spiritual.customBooks)) {
        merged.spiritual.customBooks = [];
      } else {
        merged.spiritual.customBooks = merged.spiritual.customBooks
          .filter((b) => b && typeof b === 'object' && String(b.title || '').trim())
          .map((b, idx) => ({
            id: b.id || `cbook-${idx + 1}`,
            title: String(b.title || '').trim(),
            category: String(b.category || 'عام'),
            cloudUrl: typeof b.cloudUrl === 'string' ? b.cloudUrl.trim() : '',
            localFileName: typeof b.localFileName === 'string' ? b.localFileName.trim() : '',
            lastPage: Math.max(1, parseInt(b.lastPage, 10) || 1),
            notes: typeof b.notes === 'string' ? b.notes : '',
            addedAt: typeof b.addedAt === 'string' ? b.addedAt : ''
          }));
      }
    }
    if (typeof merged.lastBackupDate !== 'string') {
      merged.lastBackupDate = '';
    }

    // Migrate legacy waterCups -> waterMl if importing an older backup
    if (parsed.kitchen && typeof parsed.kitchen.waterMl !== 'number' && typeof parsed.kitchen.waterCups === 'number') {
      merged.kitchen.waterMl = parsed.kitchen.waterCups * 250;
    }
    if (merged.kitchen && !Array.isArray(merged.kitchen.waterPresets)) {
      merged.kitchen.waterPresets = base.kitchen.waterPresets;
    }
    if (merged.kitchen && merged.kitchen.mealStyleMode !== 'healthy' && merged.kitchen.mealStyleMode !== 'flexible') {
      merged.kitchen.mealStyleMode = 'healthy';
    }
    if (!Array.isArray(merged.shoppingWishlist)) {
      merged.shoppingWishlist = [];
    }

    // Ensure Reverse Tamara array & Household Budget visibility toggle stay intact
    if (merged.finance && !Array.isArray(merged.finance.reverseTamara)) {
      merged.finance.reverseTamara = base.finance.reverseTamara;
    }
    if (merged.finance) {
      merged.finance.showHouseholdBudget =
        parsed.finance && typeof parsed.finance.showHouseholdBudget === 'boolean'
          ? parsed.finance.showHouseholdBudget
          : false;
    }

    // Ensure Comprehensive Household Monthly Budget (`finance.householdBudget`) stays intact across backups & cloud sync (v54 / SCHEMA v12)
    if (base.finance && base.finance.householdBudget) {
      const baseHb = base.finance.householdBudget;
      const parsedHb = (parsed.finance && parsed.finance.householdBudget && typeof parsed.finance.householdBudget === 'object')
        ? parsed.finance.householdBudget
        : {};

      // Migrate legacy v53 `monthlyIncome` -> `husbandBaseSalary` if `husbandBaseSalary` is not set yet
      const baseSalary = parsedHb.husbandBaseSalary !== undefined
        ? Math.max(0, Number(parsedHb.husbandBaseSalary) || 0)
        : Math.max(0, Number(parsedHb.monthlyIncome) || 0);

      // Sanitize sideIncomeLog & compute/sync husbandSideIncome
      const sideIncomeLog = Array.isArray(parsedHb.sideIncomeLog)
        ? parsedHb.sideIncomeLog
            .filter((entry) => entry && typeof entry === 'object' && Number(entry.amount) > 0)
            .map((entry, idx) => ({
              id: entry.id || `side-${idx + 1}`,
              amount: Math.max(0, Number(entry.amount) || 0),
              note: String(entry.note || 'توصيل 🚗').trim() || 'توصيل 🚗',
              date: typeof entry.date === 'string' ? entry.date : ''
            }))
        : [];
      const sideLogSum = sideIncomeLog.reduce((s, e) => s + e.amount, 0);
      const husbandSideIncome = sideIncomeLog.length > 0
        ? sideLogSum
        : Math.max(0, Number(parsedHb.husbandSideIncome) || 0);

      // Migrate legacy v53 `personalFunAllowance.wifeLimit` -> `wifeAllowance`
      const legacyWifeLimit = parsedHb.personalFunAllowance && typeof parsedHb.personalFunAllowance === 'object'
        ? parsedHb.personalFunAllowance.wifeLimit
        : undefined;
      const wifeAllowance = parsedHb.wifeAllowance !== undefined
        ? Math.max(0, Number(parsedHb.wifeAllowance) || 0)
        : (legacyWifeLimit !== undefined ? Math.max(0, Number(legacyWifeLimit) || 0) : Math.max(0, Number(baseHb.wifeAllowance) || 500));

      // Sanitize or migrate `fixedGroups` (preserving any v53 `fixedBills` amounts & custom bills)
      let fixedGroups;
      if (Array.isArray(parsedHb.fixedGroups) && parsedHb.fixedGroups.length) {
        fixedGroups = parsedHb.fixedGroups
          .filter((g) => g && typeof g === 'object' && String(g.title || '').trim())
          .map((g, gIdx) => ({
            id: g.id || `fg-${gIdx + 1}`,
            icon: String(g.icon || '📋'),
            title: String(g.title || '').trim(),
            items: Array.isArray(g.items)
              ? g.items
                  .filter((it) => it && typeof it === 'object' && String(it.name || '').trim())
                  .map((it, iIdx) => ({
                    id: it.id || `fgi-${gIdx + 1}-${iIdx + 1}`,
                    name: String(it.name || '').trim(),
                    amount: Math.max(0, Number(it.amount) || 0),
                    paid: Boolean(it.paid)
                  }))
              : []
          }));
      } else {
        fixedGroups = baseHb.fixedGroups.map((g) => ({
          ...g,
          items: (g.items || []).map((it) => ({ ...it }))
        }));
        if (Array.isArray(parsedHb.fixedBills) && parsedHb.fixedBills.length) {
          const idMap = {
            'fb-rent': ['fg-home-bills', 'fgi-rent'],
            'fb-elec': ['fg-home-bills', 'fgi-utilities'],
            'fb-charity': ['fg-home-bills', 'fgi-charity'],
            'fb-emergency': ['fg-home-bills', 'fgi-emergency'],
            'fb-net': ['fg-telecom', 'fgi-home-net']
          };
          const homeGroup = fixedGroups.find((g) => g.id === 'fg-home-bills') || fixedGroups[0];
          parsedHb.fixedBills.forEach((b, idx) => {
            if (!b || typeof b !== 'object' || !String(b.name || '').trim()) return;
            const mapped = idMap[b.id];
            if (mapped) {
              const grp = fixedGroups.find((g) => g.id === mapped[0]);
              const item = grp && grp.items.find((it) => it.id === mapped[1]);
              if (item) {
                item.amount = Math.max(0, Number(b.amount) || 0);
                item.paid = Boolean(b.paid);
              }
            } else if (homeGroup) {
              homeGroup.items.push({
                id: b.id || `fgi-mig-${idx + 1}`,
                name: String(b.name || '').trim(),
                amount: Math.max(0, Number(b.amount) || 0),
                paid: Boolean(b.paid)
              });
            }
          });
        }
      }

      merged.finance.householdBudget = {
        husbandBaseSalary: baseSalary,
        husbandSideIncome,
        sideIncomeLog,
        wifeAllowance,
        lastResetMonth: typeof parsedHb.lastResetMonth === 'string' ? parsedHb.lastResetMonth : (baseHb.lastResetMonth || ''),
        fixedGroups,
        sinkingFunds: Array.isArray(parsedHb.sinkingFunds)
          ? parsedHb.sinkingFunds
              .filter((sf) => sf && typeof sf === 'object' && String(sf.name || '').trim())
              .map((sf, idx) => ({
                id: sf.id || `sf-${idx + 1}`,
                name: String(sf.name || '').trim(),
                cycleMonths: Math.max(1, parseInt(sf.cycleMonths, 10) || 4),
                targetAmount: Math.max(0, Number(sf.targetAmount) || 0),
                savedAmount: Math.max(0, Number(sf.savedAmount) || 0)
              }))
          : baseHb.sinkingFunds.map((sf) => ({ ...sf })),
        envelopes: Array.isArray(parsedHb.envelopes)
          ? parsedHb.envelopes
              .filter((env) => env && typeof env === 'object' && String(env.name || '').trim())
              .map((env, idx) => ({
                id: env.id || `env-${idx + 1}`,
                name: String(env.name || '').trim(),
                limit: Math.max(0, Number(env.limit) || 0),
                spent: Math.max(0, Number(env.spent) || 0)
              }))
          : baseHb.envelopes.map((env) => ({ ...env })),
        installments: Array.isArray(parsedHb.installments)
          ? parsedHb.installments
              .filter((inst) => inst && typeof inst === 'object' && String(inst.name || '').trim())
              .map((inst, idx) => ({
                id: inst.id || `inst-${idx + 1}`,
                name: String(inst.name || '').trim(),
                monthlyAmount: Math.max(0, Number(inst.monthlyAmount) || 0),
                totalCount: Math.max(1, parseInt(inst.totalCount, 10) || 1),
                paidCount: Math.max(0, parseInt(inst.paidCount, 10) || 0)
              }))
          : [],
        jameyaList: Array.isArray(parsedHb.jameyaList)
          ? parsedHb.jameyaList
              .filter((jm) => jm && typeof jm === 'object' && String(jm.name || '').trim())
              .map((jm, idx) => ({
                id: jm.id || `jm-${idx + 1}`,
                name: String(jm.name || '').trim(),
                monthlyAmount: Math.max(0, Number(jm.monthlyAmount) || 0),
                totalMonths: Math.max(1, parseInt(jm.totalMonths, 10) || 10),
                paidMonths: Math.max(0, parseInt(jm.paidMonths, 10) || 0),
                payoutAmount: Math.max(0, Number(jm.payoutAmount) || 0),
                payoutMonth: typeof jm.payoutMonth === 'string' ? jm.payoutMonth.trim() : '',
                received: Boolean(jm.received)
              }))
          : []
      };
    }

    // Ensure Personal Independent Wallet (`finance.personalWallet`) stays intact (v62 / SCHEMA v18)
    if (base.finance && base.finance.personalWallet) {
      const parsedPw = (parsed.finance && parsed.finance.personalWallet && typeof parsed.finance.personalWallet === 'object')
        ? parsed.finance.personalWallet
        : {};
      const sanitizeLog = (arr, prefix) =>
        Array.isArray(arr)
          ? arr
              .filter((e) => e && typeof e === 'object' && Number(e.amount) > 0)
              .map((e, idx) => ({
                id: e.id || `${prefix}-${idx + 1}`,
                amount: Math.max(0, Number(e.amount) || 0),
                note: String(e.note || '').trim(),
                type: ['add', 'deduct', 'reserve', 'spend'].includes(e.type) ? e.type : 'add',
                date: typeof e.date === 'string' ? e.date : ''
              }))
          : [];
      const parsedWf = (parsedPw.wardrobeFund && typeof parsedPw.wardrobeFund === 'object') ? parsedPw.wardrobeFund : {};
      const parsedSf = (parsedPw.socialEventsFund && typeof parsedPw.socialEventsFund === 'object') ? parsedPw.socialEventsFund : {};
      merged.finance.personalWallet = {
        allowanceBalance: Math.max(0, Number(parsedPw.allowanceBalance) || 0),
        allowanceReceivedMonth: typeof parsedPw.allowanceReceivedMonth === 'string' ? parsedPw.allowanceReceivedMonth : '',
        personalIncomeBalance: Math.max(0, Number(parsedPw.personalIncomeBalance) || 0),
        personalIncomeLog: sanitizeLog(parsedPw.personalIncomeLog, 'pil'),
        cashVaultBalance: Math.max(0, Number(parsedPw.cashVaultBalance) || 0),
        cashVaultLog: sanitizeLog(parsedPw.cashVaultLog, 'cvl'),
        wardrobeFund: {
          balance: Math.max(0, Number(parsedWf.balance) || 0),
          reserved: Math.max(0, Number(parsedWf.reserved) || 0),
          log: sanitizeLog(parsedWf.log, 'wfl')
        },
        socialEventsFund: {
          balance: Math.max(0, Number(parsedSf.balance) || 0),
          spent: Math.max(0, Number(parsedSf.spent) || 0),
          log: sanitizeLog(parsedSf.log, 'sfl')
        }
      };
    }

    // Ensure nested Picky Eater profile lists & collapse state stay intact across older backups
    if (base.kitchen && base.kitchen.pickyEater) {
      const parsedPicky = (parsed.kitchen && parsed.kitchen.pickyEater) || {};
      merged.kitchen.pickyEater = { ...base.kitchen.pickyEater, ...parsedPicky };
      ['disliked', 'sensitive', 'conditional', 'neutral', 'loved', 'unknown', 'addicted', 'challenge', 'produceChallenge'].forEach((listKey) => {
        if (!Array.isArray(merged.kitchen.pickyEater[listKey])) {
          merged.kitchen.pickyEater[listKey] = base.kitchen.pickyEater[listKey];
        }
      });
    }
    if (merged.kitchen && typeof merged.kitchen.pickyCollapsed !== 'boolean') {
      merged.kitchen.pickyCollapsed = base.kitchen ? Boolean(base.kitchen.pickyCollapsed) : true;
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
        merged.kitchen.pantry.categories = base.kitchen.pantry.categories.map((c) => ({
          ...c,
          items: Array.isArray(c.items) ? c.items.slice() : []
        }));
      } else {
        merged.kitchen.pantry.categories = merged.kitchen.pantry.categories
          .filter((c) => c && typeof c === 'object' && c.id && c.name)
          .map((c) => ({
            ...c,
            items: Array.isArray(c.items) ? c.items : []
          }));
      }
    }

    if (base.kitchen && base.kitchen.dailyCalories) {
      const parsedCal = (parsed.kitchen && parsed.kitchen.dailyCalories) || {};
      merged.kitchen.dailyCalories = {
        ...base.kitchen.dailyCalories,
        ...parsedCal,
        calorieGoal: Number(parsedCal.calorieGoal) > 0 ? Number(parsedCal.calorieGoal) : base.kitchen.dailyCalories.calorieGoal,
        proteinGoal: Number(parsedCal.proteinGoal) > 0 ? Number(parsedCal.proteinGoal) : base.kitchen.dailyCalories.proteinGoal,
        lastDate: typeof parsedCal.lastDate === 'string' ? parsedCal.lastDate : (base.kitchen.dailyCalories.lastDate || ''),
        collapsed: typeof parsedCal.collapsed === 'boolean' ? parsedCal.collapsed : Boolean(base.kitchen.dailyCalories.collapsed),
        meals: Array.isArray(parsedCal.meals) ? parsedCal.meals : [],
        historyByDay: (parsedCal.historyByDay && typeof parsedCal.historyByDay === 'object' && !Array.isArray(parsedCal.historyByDay))
          ? parsedCal.historyByDay
          : {}
      };
    }

    // Ensure wardrobe arrays (including outfitEvents & weekendBag) stay intact (v62 / SCHEMA v18)
    if (base.wardrobe) {
      if (!Array.isArray(merged.wardrobe.outfits)) merged.wardrobe.outfits = base.wardrobe.outfits;
      if (!Array.isArray(merged.wardrobe.closetAudit)) merged.wardrobe.closetAudit = base.wardrobe.closetAudit;
      if (!Array.isArray(merged.wardrobe.weekendBag)) merged.wardrobe.weekendBag = base.wardrobe.weekendBag;
      if (!Array.isArray(merged.wardrobe.outfitEvents)) {
        merged.wardrobe.outfitEvents = [];
      } else {
        merged.wardrobe.outfitEvents = merged.wardrobe.outfitEvents
          .filter((ev) => ev && typeof ev === 'object' && String(ev.title || '').trim())
          .map((ev, eIdx) => ({
            id: ev.id || `oe-${eIdx + 1}`,
            title: String(ev.title || '').trim(),
            date: typeof ev.date === 'string' ? ev.date : '',
            category: ['camp', 'evening', 'dayout', 'formal', 'custom'].includes(ev.category) ? ev.category : 'custom',
            vibe: typeof ev.vibe === 'string' ? ev.vibe.trim() : 'كاجوال',
            reservedAmount: Math.max(0, Number(ev.reservedAmount) || 0),
            pieces: Array.isArray(ev.pieces)
              ? ev.pieces
                  .filter((p) => p && typeof p === 'object' && String(p.name || '').trim())
                  .map((p, pIdx) => ({
                    id: p.id || `op-${eIdx + 1}-${pIdx + 1}`,
                    name: String(p.name || '').trim(),
                    status: p.status === 'owned' ? 'owned' : 'buy',
                    price: Math.max(0, Number(p.price) || 0),
                    url: typeof p.url === 'string' ? p.url.trim() : ''
                  }))
              : []
          }));
      }
    }

    // Ensure Coffee & Tea and Home Nature arrays stay intact
    if (base.coffeeTea && !Array.isArray(merged.coffeeTea.recipes)) {
      merged.coffeeTea.recipes = base.coffeeTea.recipes;
    }

    // Ensure Interactive Recipe & DIY Books (kitchen.recipeBooks) stay intact across backups & cloud sync
    if (base.kitchen && base.kitchen.recipeBooks) {
      const parsedBooks = (parsed.kitchen && parsed.kitchen.recipeBooks) || {};
      merged.kitchen.recipeBooks = {
        migrated: Boolean(parsedBooks.migrated),
        diyMigrated: Boolean(parsedBooks.diyMigrated),
        meals: Array.isArray(parsedBooks.meals) ? parsedBooks.meals : [],
        desserts: Array.isArray(parsedBooks.desserts) ? parsedBooks.desserts : [],
        drinks: Array.isArray(parsedBooks.drinks) ? parsedBooks.drinks : [],
        diyCare: Array.isArray(parsedBooks.diyCare) ? parsedBooks.diyCare : []
      };
    }

    // Ensure Meal Prep Planner (kitchen.mealPrepPlanner) stays intact across backups & cloud sync (v52 / SCHEMA v10)
    if (base.kitchen && base.kitchen.mealPrepPlanner) {
      const baseMp = base.kitchen.mealPrepPlanner;
      const parsedMp = (parsed.kitchen && parsed.kitchen.mealPrepPlanner) || {};
      const parsedFp = (parsedMp.husbandFoodFingerprint && typeof parsedMp.husbandFoodFingerprint === 'object')
        ? parsedMp.husbandFoodFingerprint
        : {};
      const parsedPlan = (parsedMp.weeklyPrepPlan && typeof parsedMp.weeklyPrepPlan === 'object')
        ? parsedMp.weeklyPrepPlan
        : {};
      merged.kitchen.mealPrepPlanner = {
        activePerson: parsedMp.activePerson === 'mine' ? 'mine' : 'husband',
        cadence: parsedMp.cadence === 'split' ? 'split' : 'full',
        prepLevel: ['full_cook', 'half', 'season_only'].includes(parsedMp.prepLevel) ? parsedMp.prepLevel : (baseMp.prepLevel || 'half'),
        mySpecs: {
          ...baseMp.mySpecs,
          ...((parsedMp.mySpecs && typeof parsedMp.mySpecs === 'object') ? parsedMp.mySpecs : {})
        },
        husbandSpecs: {
          ...baseMp.husbandSpecs,
          ...((parsedMp.husbandSpecs && typeof parsedMp.husbandSpecs === 'object') ? parsedMp.husbandSpecs : {})
        },
        husbandFoodFingerprint: {
          loved: Array.isArray(parsedFp.loved) ? parsedFp.loved : (baseMp.husbandFoodFingerprint.loved || []).slice(),
          disliked: Array.isArray(parsedFp.disliked) ? parsedFp.disliked : (baseMp.husbandFoodFingerprint.disliked || []).slice(),
          conditional: Array.isArray(parsedFp.conditional) ? parsedFp.conditional : (baseMp.husbandFoodFingerprint.conditional || []).slice()
        },
        weeklyPrepPlan: {
          mine: Array.isArray(parsedPlan.mine) ? parsedPlan.mine : (baseMp.weeklyPrepPlan.mine || []).map((x) => ({ ...x })),
          husband: Array.isArray(parsedPlan.husband) ? parsedPlan.husband : (baseMp.weeklyPrepPlan.husband || []).map((x) => ({ ...x }))
        },
        prepStepsChecklist: Array.isArray(parsedMp.prepStepsChecklist) ? parsedMp.prepStepsChecklist : []
      };
    }

    // Ensure Herbal Pharmacy (health.herbalPharmacy) stays intact across backups & cloud sync
    if (base.health && Array.isArray(base.health.herbalPharmacy)) {
      const parsedHerbs = parsed.health && parsed.health.herbalPharmacy;
      merged.health.herbalPharmacy =
        Array.isArray(parsedHerbs) && parsedHerbs.length
          ? parsedHerbs
          : base.health.herbalPharmacy.map((h) => ({
              ...h,
              conditions: Array.isArray(h.conditions) ? h.conditions.slice() : []
            }));
    }

    // Ensure Unified Specialist Plans Archive (health.specialistPlansArchive) & Emergency Medical Card (health.emergencyMedical) stay intact (v62 / SCHEMA v18)
    if (base.health && Array.isArray(base.health.specialistPlansArchive)) {
      const parsedArchive = parsed.health && parsed.health.specialistPlansArchive;
      merged.health.specialistPlansArchive = Array.isArray(parsedArchive) ? parsedArchive : [];
    }
    if (base.health && base.health.emergencyMedical) {
      const parsedEm = (parsed.health && parsed.health.emergencyMedical && typeof parsed.health.emergencyMedical === 'object')
        ? parsed.health.emergencyMedical
        : {};
      merged.health.emergencyMedical = {
        bloodType: typeof parsedEm.bloodType === 'string' ? parsedEm.bloodType : base.health.emergencyMedical.bloodType,
        urticariaMeds: typeof parsedEm.urticariaMeds === 'string' ? parsedEm.urticariaMeds : base.health.emergencyMedical.urticariaMeds,
        eczemaMeds: typeof parsedEm.eczemaMeds === 'string' ? parsedEm.eczemaMeds : base.health.emergencyMedical.eczemaMeds,
        avoidances: typeof parsedEm.avoidances === 'string' ? parsedEm.avoidances : base.health.emergencyMedical.avoidances,
        emergencyContactName: typeof parsedEm.emergencyContactName === 'string' ? parsedEm.emergencyContactName : '',
        emergencyContactPhone: typeof parsedEm.emergencyContactPhone === 'string' ? parsedEm.emergencyContactPhone : '',
        notes: typeof parsedEm.notes === 'string' ? parsedEm.notes : ''
      };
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

    // Ensure Cat Pre-Arrival Prep Mode fields stay intact (catArrived & catPrepMode in sync)
    if (typeof parsed.catPrepMode === 'boolean' && typeof parsed.catArrived !== 'boolean') {
      merged.catArrived = !parsed.catPrepMode;
      merged.catPrepMode = parsed.catPrepMode;
    } else {
      if (typeof merged.catArrived !== 'boolean') {
        merged.catArrived = Boolean(base.catArrived);
      }
      merged.catPrepMode = !merged.catArrived;
    }
    if (typeof merged.catExpectedDate !== 'string') {
      merged.catExpectedDate = base.catExpectedDate || '';
    }
    if (!Array.isArray(merged.catPrepChecklist) || !merged.catPrepChecklist.length) {
      merged.catPrepChecklist = base.catPrepChecklist || [];
    }

    // Ensure Profile (Biometrics), Atmosphere, Supabase Config, Overview Widgets & Backup Date stay intact
    if (!merged.profile || typeof merged.profile !== 'object') {
      merged.profile = base.profile || { birthDate: '', age: 26, heightCm: 153, targetWeight: 55.4 };
    } else {
      merged.profile = {
        birthDate: typeof merged.profile.birthDate === 'string' ? merged.profile.birthDate : '',
        age: Number(merged.profile.age) > 0 ? Number(merged.profile.age) : (base.profile && base.profile.age) || 26,
        heightCm: Number(merged.profile.heightCm) > 0 ? Number(merged.profile.heightCm) : (base.profile && base.profile.heightCm) || 153,
        targetWeight: Number(merged.profile.targetWeight) > 0 ? Number(merged.profile.targetWeight) : (base.profile && base.profile.targetWeight) || 55.4
      };
    }

    const validAtmospheres = ['auto', 'frost', 'spring', 'warm'];
    if (!validAtmospheres.includes(merged.atmosphere)) {
      merged.atmosphere = base.atmosphere || 'auto';
    }

    if (!merged.supabaseConfig || typeof merged.supabaseConfig !== 'object') {
      merged.supabaseConfig = base.supabaseConfig || { url: '', anonKey: '', secret: '' };
    } else {
      merged.supabaseConfig = {
        url: typeof merged.supabaseConfig.url === 'string' ? merged.supabaseConfig.url : '',
        anonKey: typeof merged.supabaseConfig.anonKey === 'string' ? merged.supabaseConfig.anonKey : '',
        secret: typeof merged.supabaseConfig.secret === 'string' ? merged.supabaseConfig.secret : ''
      };
    }

    if (!merged.overviewWidgets || typeof merged.overviewWidgets !== 'object') {
      merged.overviewWidgets = { ...(base.overviewWidgets || {}) };
    } else {
      merged.overviewWidgets = { ...(base.overviewWidgets || {}), ...merged.overviewWidgets };
    }

    if (typeof merged.lastBackupDate !== 'string') {
      merged.lastBackupDate = base.lastBackupDate || '';
    }

    // Ensure Spiritual Prayers Tracker stays intact
    if (merged.spiritual && (!merged.spiritual.prayersDoneByDay || typeof merged.spiritual.prayersDoneByDay !== 'object')) {
      merged.spiritual.prayersDoneByDay = {};
    }

    // Ensure Health Periodic Labs, Periodic Care List, Cycle Mode & Baby Found Box (`health.babyFoundBox`) stay intact (v57 / SCHEMA v15)
    if (merged.health && base.health) {
      if (!Array.isArray(merged.health.periodicLabs) || !merged.health.periodicLabs.length) {
        merged.health.periodicLabs = (base.health.periodicLabs || []).map((x) => ({ ...x }));
      }
      if (!Array.isArray(merged.health.periodicCareList) || !merged.health.periodicCareList.length) {
        merged.health.periodicCareList = (base.health.periodicCareList || []).map((x) => ({ ...x }));
      }
      if (!['cycle', 'planning', 'pregnant'].includes(merged.health.cycleMode)) {
        merged.health.cycleMode = base.health.cycleMode || 'cycle';
      }
      if (base.health.babyFoundBox) {
        const baseBox = base.health.babyFoundBox;
        const parsedBox = (parsed.health && parsed.health.babyFoundBox && typeof parsed.health.babyFoundBox === 'object')
          ? parsed.health.babyFoundBox
          : null;
        const parsedNames = (parsedBox && parsedBox.suggestedNames && typeof parsedBox.suggestedNames === 'object')
          ? parsedBox.suggestedNames
          : {};
        const validStages = ['neutral_box', 'baby_essentials', 'hospital_bag'];
        merged.health.babyFoundBox = {
          forceShowBox: Boolean(parsedBox && parsedBox.forceShowBox),
          savingsGoal: parsedBox && parsedBox.savingsGoal !== undefined
            ? Math.max(0, Number(parsedBox.savingsGoal) || 0)
            : (Number(baseBox.savingsGoal) || 3000),
          savedAmount: parsedBox && parsedBox.savedAmount !== undefined
            ? Math.max(0, Number(parsedBox.savedAmount) || 0)
            : 0,
          suggestedNames: {
            boys: Array.isArray(parsedNames.boys)
              ? parsedNames.boys.map((n) => String(n || '').trim()).filter(Boolean)
              : [],
            girls: Array.isArray(parsedNames.girls)
              ? parsedNames.girls.map((n) => String(n || '').trim()).filter(Boolean)
              : [],
            notes: typeof parsedNames.notes === 'string' ? parsedNames.notes : ''
          },
          keepsakeNotes: parsedBox && Array.isArray(parsedBox.keepsakeNotes)
            ? parsedBox.keepsakeNotes
                .filter((k) => k && typeof k === 'object' && String(k.text || '').trim())
                .map((k, idx) => ({
                  id: k.id ? String(k.id) : `ks-${idx + 1}`,
                  text: String(k.text || '').trim(),
                  date: typeof k.date === 'string' ? k.date : ''
                }))
            : [],
          items: parsedBox && Array.isArray(parsedBox.items)
            ? parsedBox.items
                .filter((it) => it && typeof it === 'object' && String(it.title || '').trim())
                .map((it, idx) => ({
                  id: it.id ? String(it.id) : `bf-${idx + 1}`,
                  title: String(it.title || '').trim(),
                  stage: validStages.includes(it.stage) ? it.stage : 'neutral_box',
                  purchased: Boolean(it.purchased),
                  cost: Math.max(0, Number(it.cost) || 0),
                  note: typeof it.note === 'string' ? it.note : ''
                }))
            : (baseBox.items || []).map((it) => ({ ...it }))
        };
      }
    }

    // Ensure Fitness 7-Day Health History, Planfit Workouts, Back Reach & Detailed InBody stay intact
    if (merged.fitness) {
      if (!Array.isArray(merged.fitness.healthHistory)) {
        merged.fitness.healthHistory = [];
      }
      if (!merged.fitness.weeklyChartMetric) {
        merged.fitness.weeklyChartMetric = 'steps';
      }
      const validReachLevels = ['start', 'fingertips', 'full_palm'];
      if (!validReachLevels.includes(merged.fitness.backReachLevel)) {
        merged.fitness.backReachLevel = 'start';
      }
      // Upgrade workouts with Planfit Shaping Plan + Posture Correction + Pushup/Plank + Face/Neck routine (non-destructive)
      const baseWorkouts = (base.fitness && base.fitness.workouts) || [];
      if (
        !Array.isArray(merged.fitness.workouts) ||
        !merged.fitness.workouts.length ||
        merged.fitness.workouts.some((w) => w && w.name === 'Yoga للمرونة والاسترخاء 🧘‍♀️')
      ) {
        merged.fitness.workouts = baseWorkouts.map((bw) => ({ ...bw }));
      } else if (!parsed.v36DataMigrated) {
        const legacyDefaultIds = new Set(['w1', 'w-hip', 'w-birddog', 'w-ytw', 'w-doorway', 'w-shoulders', 'w-pushplank', 'w4', 'w5', 'w6']);
        const doneById = new Map(merged.fitness.workouts.map((w) => [w && w.id, Boolean(w && w.done)]));
        const customWorkouts = merged.fitness.workouts.filter((w) => w && !legacyDefaultIds.has(w.id));
        merged.fitness.workouts = [
          ...baseWorkouts.map((bw) => ({ ...bw, done: doneById.get(bw.id) || false })),
          ...customWorkouts
        ];
      }
      // Preserve detailed InBody records & specialistNote; ensure 2026-08-01 baseline exists without removing manual records
      const baseInbody = (base.fitness && base.fitness.inbody) || [];
      if (!Array.isArray(merged.fitness.inbody) || !merged.fitness.inbody.length) {
        merged.fitness.inbody = baseInbody;
      } else {
        merged.fitness.inbody = merged.fitness.inbody.map((rec, idx) => ({
          ...rec,
          id: rec.id || `ib-${rec.date || idx}-${idx}`,
          specialistNote: typeof rec.specialistNote === 'string' ? rec.specialistNote : '',
          segmental: rec.segmental && typeof rec.segmental === 'object' ? { ...rec.segmental } : undefined
        }));
        if (!parsed.v34DataSeeded && baseInbody.length) {
          const hasBaseline = merged.fitness.inbody.some(
            (r) => r && (r.id === 'ib-baseline-2026-08-01' || r.date === '2026-08-01')
          );
          if (!hasBaseline) {
            merged.fitness.inbody.unshift({ ...baseInbody[0] });
          }
        }
      }
    }

    // Ensure Happy Fitness Specialist Stock (`health.specialistStock`) & Folic Acid Supplement stay intact
    if (merged.health && base.health) {
      if (!Array.isArray(merged.health.specialistStock) || !merged.health.specialistStock.length) {
        merged.health.specialistStock = (base.health.specialistStock || []).map((x) => ({ ...x }));
      }
      if (!Array.isArray(merged.health.supplements)) {
        merged.health.supplements = (base.health.supplements || []).map((s) => ({ ...s }));
      } else if (!parsed.v39DataMigrated) {
        const hasFolic = merged.health.supplements.some(
          (s) => s && (s.id === 'supp-folic-acid' || String(s.name || '').includes('الفوليك'))
        );
        if (!hasFolic && Array.isArray(base.health.supplements) && base.health.supplements.length) {
          merged.health.supplements.unshift({ ...base.health.supplements[0] });
        }
      }
    }

    // Ensure Therapeutic Skincare & Body Protocol structure stays intact (seed default products non-destructively)
    if (base.health && base.health.skincareProtocol) {
      const parsedSp = (parsed.health && parsed.health.skincareProtocol) || {};
      merged.health.skincareProtocol = { ...base.health.skincareProtocol, ...parsedSp };
      if (!Array.isArray(merged.health.skincareProtocol.plans) || !merged.health.skincareProtocol.plans.length) {
        merged.health.skincareProtocol.plans = base.health.skincareProtocol.plans;
      }
      if (!Array.isArray(merged.health.skincareProtocol.products) || !merged.health.skincareProtocol.products.length) {
        merged.health.skincareProtocol.products = (base.health.skincareProtocol.products || []).map((p) => ({ ...p }));
      } else if (!parsed.v34DataSeeded) {
        const existingSpIds = new Set(merged.health.skincareProtocol.products.map((p) => p && p.id));
        (base.health.skincareProtocol.products || []).forEach((bp) => {
          if (!existingSpIds.has(bp.id)) {
            merged.health.skincareProtocol.products.push({ ...bp, appliedDates: [] });
          }
        });
      }
      if (!Array.isArray(merged.health.skincareProtocol.urticariaTriggers)) {
        merged.health.skincareProtocol.urticariaTriggers = [
          'العطور القوية (Fragrance/Parfum)',
          'الكحول المجفف',
          'المقشرات القاسية'
        ];
      }
      if (!Array.isArray(merged.health.skincareProtocol.eczemaTriggers)) {
        merged.health.skincareProtocol.eczemaTriggers = [
          'العطور الصناعية',
          'الصابون القلوي / السلفات (SLS)',
          'الكحول المجفف',
          'الجفاف الشديد',
          'الأحماض القوية'
        ];
      }
      if (!Array.isArray(merged.health.skincareProtocol.avoidedProducts)) {
        merged.health.skincareProtocol.avoidedProducts = [];
      } else {
        merged.health.skincareProtocol.avoidedProducts = merged.health.skincareProtocol.avoidedProducts
          .filter((ap) => ap && typeof ap === 'object' && String(ap.name || '').trim())
          .map((ap, idx) => ({
            id: ap.id ? String(ap.id) : `avoid-${idx + 1}`,
            name: String(ap.name || '').trim(),
            reason: typeof ap.reason === 'string' ? ap.reason : '',
            source: typeof ap.source === 'string' ? ap.source : 'manual',
            date: typeof ap.date === 'string' ? ap.date : ''
          }));
      }
      if (!['all', 'owned', 'wishlist', 'recommended'].includes(merged.health.skincareProtocol.activeStatusFilter)) {
        merged.health.skincareProtocol.activeStatusFilter = 'all';
      }
      if (typeof merged.health.skincareProtocol.activeAreaFilter !== 'string' || !merged.health.skincareProtocol.activeAreaFilter) {
        merged.health.skincareProtocol.activeAreaFilter = 'all';
      }
      if (!Array.isArray(merged.health.skincareProtocol.customTargetAreas)) {
        merged.health.skincareProtocol.customTargetAreas = [];
      } else {
        merged.health.skincareProtocol.customTargetAreas = merged.health.skincareProtocol.customTargetAreas
          .map((a) => String(a || '').trim())
          .filter(Boolean);
      }
      if (!Array.isArray(merged.health.skincareProtocol.inciInboxPending)) {
        merged.health.skincareProtocol.inciInboxPending = [];
      }
      // Ensure every product has valid v59/v60 status, targetAreas[] (with legacy targetArea compatibility) & optional fields
      merged.health.skincareProtocol.products = (merged.health.skincareProtocol.products || []).map((p) => {
        if (!p || typeof p !== 'object') return p;
        let areas = [];
        if (Array.isArray(p.targetAreas)) {
          areas = p.targetAreas.map((a) => String(a || '').trim()).filter(Boolean);
        } else if (typeof p.targetArea === 'string' && p.targetArea.trim()) {
          areas = [p.targetArea.trim()];
        }
        return {
          ...p,
          status: ['owned', 'wishlist', 'recommended'].includes(p.status) ? p.status : 'owned',
          recommendedFor: typeof p.recommendedFor === 'string' ? p.recommendedFor : '',
          treatmentCategory: typeof p.treatmentCategory === 'string' ? p.treatmentCategory : '',
          targetAreas: areas,
          url: typeof p.url === 'string' ? p.url : ''
        };
      });
    }

    // Ensure DIY Beauty Lab (`health.diyBeautyLab`) stays intact across backups & cloud sync
    if (merged.health) {
      const parsedDiy = parsed.health && parsed.health.diyBeautyLab;
      if (Array.isArray(parsedDiy)) {
        merged.health.diyBeautyLab = parsedDiy
          .filter((r) => r && typeof r === 'object' && r.name)
          .map((r, idx) => ({
            id: r.id || `diy-${idx + 1}`,
            name: String(r.name || '').trim(),
            category: String(r.category || 'زيت جسم'),
            videoUrl: typeof r.videoUrl === 'string' ? r.videoUrl : '',
            ingredients: Array.isArray(r.ingredients) ? r.ingredients.map((i) => String(i || '').trim()).filter(Boolean) : [],
            steps: typeof r.steps === 'string' ? r.steps : '',
            urticariaNote: typeof r.urticariaNote === 'string' ? r.urticariaNote : ''
          }));
      } else {
        merged.health.diyBeautyLab = [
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
      }
    }

    // Ensure Kitchen Prep & Storage Guide + Freezer Stock (`kitchen.prepStorageGuide`) & Disliked Foods
    if (merged.kitchen && base.kitchen) {
      if (base.kitchen.prepStorageGuide) {
        const parsedGuide = (parsed.kitchen && parsed.kitchen.prepStorageGuide) || {};
        merged.kitchen.prepStorageGuide = {
          ...base.kitchen.prepStorageGuide,
          ...parsedGuide,
          sections:
            Array.isArray(parsedGuide.sections) && parsedGuide.sections.length
              ? parsedGuide.sections
              : base.kitchen.prepStorageGuide.sections,
          quickSavers:
            Array.isArray(parsedGuide.quickSavers) && parsedGuide.quickSavers.length
              ? parsedGuide.quickSavers
              : base.kitchen.prepStorageGuide.quickSavers,
          customTips: Array.isArray(parsedGuide.customTips) ? parsedGuide.customTips : [],
          freezerStock:
            Array.isArray(parsedGuide.freezerStock) && parsedGuide.freezerStock.length
              ? parsedGuide.freezerStock
              : (base.kitchen.prepStorageGuide.freezerStock || []).map((f) => ({ ...f }))
        };

        // v36 migration: replace any air-fryer mentions with oven/pan method cleanly
        if (!parsed.v36DataMigrated) {
          const baseSectionsMap = new Map((base.kitchen.prepStorageGuide.sections || []).map((s) => [s.id, s]));
          merged.kitchen.prepStorageGuide.sections = (merged.kitchen.prepStorageGuide.sections || []).map((sec) => {
            const baseSec = baseSectionsMap.get(sec.id);
            const hasAirFryer =
              String(sec.title || '').includes('القلاية') ||
              (Array.isArray(sec.tips) && sec.tips.some((t) => String(t || '').includes('القلاية')));
            if (baseSec && (hasAirFryer || sec.id === 'ps-protein' || sec.id === 'ps-carbs')) {
              return { ...baseSec, tips: [...baseSec.tips] };
            }
            return sec;
          });
          merged.kitchen.prepStorageGuide.quickSavers = (merged.kitchen.prepStorageGuide.quickSavers || []).map((qs) =>
            String(qs || '').includes('القلاية')
              ? 'تتبيل صدور الدجاج وتقسيمها لحصص فردية في الفريزر لتكون جاهزة للشوي في الفرن أو المقلاة خلال 15 دقيقة + غرف السلطة المقطعة مسبقاً 🥗'
              : qs
          );
        }
      }
      if (!parsed.v34DataSeeded && merged.kitchen.pickyEater && Array.isArray(merged.kitchen.pickyEater.disliked)) {
        ['الكبدة', 'الشبنت', 'البازلاء'].forEach((item) => {
          if (!merged.kitchen.pickyEater.disliked.includes(item)) {
            merged.kitchen.pickyEater.disliked.push(item);
          }
        });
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

    // Ensure Dual-Apartment Cleaning & Moving Organization System (`home`) stays intact
    if (base.home) {
      const parsedHome = (parsed.home && typeof parsed.home === 'object') ? parsed.home : {};
      merged.home = { ...base.home, ...parsedHome };
      if (merged.home.cleaningMode !== 'moving' && merged.home.cleaningMode !== 'regular') {
        merged.home.cleaningMode = base.home.cleaningMode || 'moving';
      }
      if (!Array.isArray(merged.home.movingPhases) || !merged.home.movingPhases.length) {
        merged.home.movingPhases = base.home.movingPhases;
      } else {
        merged.home.movingPhases = merged.home.movingPhases.map((ph, idx) => ({
          ...(base.home.movingPhases[idx] || {}),
          ...ph,
          tasks: Array.isArray(ph.tasks) ? ph.tasks : ((base.home.movingPhases[idx] && base.home.movingPhases[idx].tasks) || [])
        }));
      }
      if (!Array.isArray(merged.home.movingPacking) || !merged.home.movingPacking.length) {
        merged.home.movingPacking = base.home.movingPacking;
      }
      const parsedReg = (parsedHome.regularSchedule && typeof parsedHome.regularSchedule === 'object') ? parsedHome.regularSchedule : {};
      merged.home.regularSchedule = {
        daily: Array.isArray(parsedReg.daily) && parsedReg.daily.length ? parsedReg.daily : base.home.regularSchedule.daily,
        weekly: Array.isArray(parsedReg.weekly) && parsedReg.weekly.length ? parsedReg.weekly : base.home.regularSchedule.weekly,
        periodic: Array.isArray(parsedReg.periodic) && parsedReg.periodic.length ? parsedReg.periodic : base.home.regularSchedule.periodic
      };

      // v36 migration: upgrade default regularSchedule texts (including warm-water & lemon microwave) while keeping done flags & custom tasks
      if (!parsed.v36DataMigrated) {
        const upgradeRegGroup = (currentList, baseList, legacyIds) => {
          const doneMap = new Map((currentList || []).map((t) => [t && t.id, Boolean(t && t.done)]));
          const customItems = (currentList || []).filter((t) => t && !legacyIds.has(t.id));
          return [
            ...(baseList || []).map((bt) => ({ ...bt, done: doneMap.get(bt.id) || false })),
            ...customItems
          ];
        };
        merged.home.regularSchedule.daily = upgradeRegGroup(
          merged.home.regularSchedule.daily,
          base.home.regularSchedule.daily,
          new Set(['reg-d1', 'reg-d2', 'reg-d3', 'reg-d4'])
        );
        merged.home.regularSchedule.weekly = upgradeRegGroup(
          merged.home.regularSchedule.weekly,
          base.home.regularSchedule.weekly,
          new Set(['reg-w1', 'reg-w2', 'reg-w3', 'reg-w4', 'reg-w5', 'reg-w6', 'reg-w7'])
        );
        merged.home.regularSchedule.periodic = upgradeRegGroup(
          merged.home.regularSchedule.periodic,
          base.home.regularSchedule.periodic,
          new Set(['reg-p1', 'reg-p2', 'reg-p3'])
        );
      }

      // Ensure Apartment Cleaning Supplies Inventory (`home.cleaningSupplies`) stays intact
      if (!Array.isArray(merged.home.cleaningSupplies) || (!merged.home.cleaningSupplies.length && !parsed.v36DataMigrated)) {
        merged.home.cleaningSupplies = (base.home.cleaningSupplies || []).map((x) => ({ ...x }));
      } else {
        merged.home.cleaningSupplies = merged.home.cleaningSupplies.map((x, idx) => ({
          id: (x && x.id) || `csup-${idx + 1}`,
          name: String((x && x.name) || '').trim(),
          status: x && (x.status === 'low' || x.status === 'out') ? x.status : 'available'
        })).filter((x) => x.name);
      }

      // Ensure Moving Graduation & Archived Snapshot stay intact
      if (typeof merged.home.movingGraduated !== 'boolean') {
        merged.home.movingGraduated = false;
      }
      if (typeof merged.home.movingGraduatedDate !== 'string') {
        merged.home.movingGraduatedDate = '';
      }
      if (merged.home.movingArchivedSnapshot !== null && typeof merged.home.movingArchivedSnapshot !== 'object') {
        merged.home.movingArchivedSnapshot = null;
      }

      // Ensure Emergency Go-Bag (`home.goBag`) stays intact & seeded
      if (!Array.isArray(merged.home.goBag) || (!merged.home.goBag.length && !parsed.v39DataMigrated)) {
        merged.home.goBag = (base.home.goBag || []).map((x) => ({ ...x }));
      } else {
        merged.home.goBag = merged.home.goBag
          .map((x, idx) => ({
            id: (x && x.id) || `gb-${idx + 1}`,
            text: String((x && x.text) || '').trim(),
            done: Boolean(x && x.done)
          }))
          .filter((x) => x.text);
      }

      // Ensure Home Warranties & Maintenance (`home.warrantiesData`) stays intact (v62 / SCHEMA v18)
      const parsedWd = (parsedHome.warrantiesData && typeof parsedHome.warrantiesData === 'object') ? parsedHome.warrantiesData : {};
      merged.home.warrantiesData = {
        acLastCleaned: typeof parsedWd.acLastCleaned === 'string' ? parsedWd.acLastCleaned : '',
        acNextDue: typeof parsedWd.acNextDue === 'string' ? parsedWd.acNextDue : '',
        warranties: Array.isArray(parsedWd.warranties)
          ? parsedWd.warranties
              .filter((w) => w && typeof w === 'object' && String(w.device || '').trim())
              .map((w, idx) => ({
                id: w.id || `war-${idx + 1}`,
                device: String(w.device || '').trim(),
                store: typeof w.store === 'string' ? w.store.trim() : '',
                purchaseDate: typeof w.purchaseDate === 'string' ? w.purchaseDate : '',
                expiryDate: typeof w.expiryDate === 'string' ? w.expiryDate : '',
                note: typeof w.note === 'string' ? w.note.trim() : ''
              }))
          : [],
        technicians: Array.isArray(parsedWd.technicians)
          ? parsedWd.technicians
              .filter((t) => t && typeof t === 'object' && String(t.name || '').trim())
              .map((t, idx) => ({
                id: t.id || `tech-${idx + 1}`,
                name: String(t.name || '').trim(),
                specialty: typeof t.specialty === 'string' ? t.specialty.trim() : '',
                phone: typeof t.phone === 'string' ? t.phone.trim() : '',
                note: typeof t.note === 'string' ? t.note.trim() : ''
              }))
          : []
      };
    }

    // Preserve `lastCleaned` date on every room task in `roomsSchedule`
    if (Array.isArray(merged.roomsSchedule)) {
      merged.roomsSchedule = merged.roomsSchedule.map((dayObj) => ({
        ...dayObj,
        tasks: Array.isArray(dayObj && dayObj.tasks)
          ? dayObj.tasks.map((t) => ({
              ...t,
              lastCleaned: typeof (t && t.lastCleaned) === 'string' ? t.lastCleaned : ''
            }))
          : []
      }));
    }

    // Ensure Flexible Daily Routine, Supplements & Medical Reminders (`dailyRoutine`) stay intact
    if (base.dailyRoutine) {
      const parsedDr = (parsed.dailyRoutine && typeof parsed.dailyRoutine === 'object') ? parsed.dailyRoutine : {};
      merged.dailyRoutine = { ...base.dailyRoutine, ...parsedDr };
      if (merged.dailyRoutine.mode !== 'normal' && merged.dailyRoutine.mode !== 'fasting') {
        merged.dailyRoutine.mode = base.dailyRoutine.mode || 'normal';
      }
      if (typeof merged.dailyRoutine.ironDay !== 'boolean') {
        merged.dailyRoutine.ironDay = Boolean(base.dailyRoutine.ironDay);
      }
      if (typeof merged.dailyRoutine.lastDate !== 'string') {
        merged.dailyRoutine.lastDate = base.dailyRoutine.lastDate || '';
      }
      if (!Array.isArray(merged.dailyRoutine.phases) || !merged.dailyRoutine.phases.length) {
        merged.dailyRoutine.phases = base.dailyRoutine.phases;
      } else {
        merged.dailyRoutine.phases = merged.dailyRoutine.phases.map((ph, idx) => {
          const basePh = base.dailyRoutine.phases.find((bp) => bp.id === ph.id) || base.dailyRoutine.phases[idx] || {};
          const baseTasks = Array.isArray(basePh.tasks) ? basePh.tasks : [];
          const baseTaskMap = new Map(baseTasks.map((bt) => [bt.id, bt]));
          let tasks = Array.isArray(ph.tasks)
            ? ph.tasks.map((t) => {
                const bt = baseTaskMap.get(t.id);
                return {
                  ...t,
                  time: typeof t.time === 'string' ? t.time : (bt && bt.time) || '',
                  priority:
                    t.priority === 'essential' || t.priority === 'flexible'
                      ? t.priority
                      : (bt && bt.priority) || 'flexible',
                  familyVisitHide: typeof t.familyVisitHide === 'boolean' ? t.familyVisitHide : Boolean(bt && bt.familyVisitHide)
                };
              })
            : baseTasks.map((bt) => ({ ...bt }));

          if (!parsed.v36DataMigrated) {
            const existingIds = new Set(tasks.map((t) => t && t.id));
            // Replace any air-fryer mention in dailyRoutine tasks and sync dr-m7 / dr-m6 metadata
            tasks = tasks.map((t) => {
              const bt = baseTaskMap.get(t.id);
              const nextTask = { ...t };
              if (String(nextTask.text || '').includes('القلاية')) {
                nextTask.text = (bt && bt.text) || 'تتبيل صدور الدجاج وتقسيمها لحصص فردية في الفريزر لتكون جاهزة للشوي في الفرن أو المقلاة خلال 15 دقيقة + غرف السلطة المقطعة مسبقاً 🥗';
              }
              if (bt && (t.id === 'dr-m6' || t.id === 'dr-m7')) {
                nextTask.familyVisitHide = true;
                if (t.id === 'dr-m7' && t.text === 'إخراج البروتين من الفريزر لتجهيز الغداء/العشاء 🍗') {
                  nextTask.text = bt.text;
                }
              }
              return nextTask;
            });
            baseTasks.forEach((bt) => {
              if (!existingIds.has(bt.id)) {
                tasks.push({ ...bt });
              }
            });
          }

          return {
            ...basePh,
            ...ph,
            tasks
          };
        });
      }
      if (!Array.isArray(merged.dailyRoutine.medicalReminders) || !merged.dailyRoutine.medicalReminders.length) {
        merged.dailyRoutine.medicalReminders = base.dailyRoutine.medicalReminders;
      } else if (!parsed.v34DataSeeded) {
        const existingMedIds = new Set(merged.dailyRoutine.medicalReminders.map((m) => m && m.id));
        (base.dailyRoutine.medicalReminders || []).forEach((bm) => {
          if (!existingMedIds.has(bm.id)) {
            merged.dailyRoutine.medicalReminders.unshift({ ...bm });
          }
        });
      }
    }

    // Ensure Career Path & Job Prep (`careerPath`) stays intact (seed defaults if empty)
    if (base.careerPath) {
      const parsedCp = (parsed.careerPath && typeof parsed.careerPath === 'object') ? parsed.careerPath : {};
      merged.careerPath = { ...base.careerPath, ...parsedCp };
      if (!merged.careerPath.targetRole || typeof merged.careerPath.targetRole !== 'string') {
        merged.careerPath.targetRole = base.careerPath.targetRole || '';
      }
      if (!Array.isArray(merged.careerPath.skills) || (!merged.careerPath.skills.length && !parsed.v34DataSeeded)) {
        merged.careerPath.skills = (base.careerPath.skills || []).map((s) => ({ ...s }));
      } else if (!parsed.v36DataMigrated) {
        const baseSkillMap = new Map((base.careerPath.skills || []).map((s) => [s.id, s]));
        merged.careerPath.skills = merged.careerPath.skills.map((s) => {
          const bs = baseSkillMap.get(s.id);
          if (bs && (s.id === 'cs-lang' || s.id === 'cs-bi')) {
            return { ...s, text: bs.text };
          }
          return s;
        });
      }
      if (typeof merged.careerPath.learningStepsCount !== 'number') merged.careerPath.learningStepsCount = 0;
      if (typeof merged.careerPath.lastLearningDate !== 'string') merged.careerPath.lastLearningDate = '';
    }

    // Ensure Mom's Store Assistance Tasks (`momStoreTasks`) stays intact (seed defaults if empty)
    if (!Array.isArray(merged.momStoreTasks) || (!merged.momStoreTasks.length && !parsed.v34DataSeeded)) {
      merged.momStoreTasks = Array.isArray(base.momStoreTasks) ? base.momStoreTasks.map((m) => ({ ...m })) : [];
    } else if (!parsed.v36DataMigrated) {
      const baseMomMap = new Map((base.momStoreTasks || []).map((m) => [m.id, m]));
      merged.momStoreTasks = merged.momStoreTasks.map((m) => {
        const bm = baseMomMap.get(m.id);
        if (bm && (m.id === 'mom-2' || m.id === 'mom-4' || m.id === 'mom-5')) {
          return { ...m, text: bm.text, category: bm.category };
        }
        return m;
      });
    }

    // Ensure Academy & Study Hub (`study`: tracks, activeTrack, weeklyFocusTrack, languageSkills, momStoreTasks, coursesList) stays intact (v56 / SCHEMA_VERSION 14)
    if (base.study) {
      const parsedStudy = (parsed.study && typeof parsed.study === 'object' && !Array.isArray(parsed.study)) ? parsed.study : {};
      merged.study = {
        ...base.study,
        ...parsedStudy
      };
      const validTracks = ['all', 'languages', 'momStore', 'certificates', 'general'];
      if (!validTracks.includes(merged.study.activeTrack)) {
        merged.study.activeTrack = 'all';
      }
      const validFocusTracks = ['languages', 'momStore', 'certificates', 'general'];
      if (!validFocusTracks.includes(merged.study.weeklyFocusTrack)) {
        merged.study.weeklyFocusTrack = base.study.weeklyFocusTrack || 'languages';
      }
      merged.study.tracks = {
        ...base.study.tracks,
        ...(parsedStudy.tracks && typeof parsedStudy.tracks === 'object' ? parsedStudy.tracks : {})
      };
      if (!Array.isArray(merged.study.languageSkills) || !merged.study.languageSkills.length) {
        merged.study.languageSkills = (base.study.languageSkills || []).map((l) => ({
          ...l,
          skills: { ...(l.skills || {}) },
          tasks: Array.isArray(l.tasks) ? l.tasks.map((t) => ({ ...t })) : []
        }));
      } else {
        merged.study.languageSkills = merged.study.languageSkills.map((l, idx) => ({
          id: l && l.id ? String(l.id) : `lang-${idx + 1}`,
          code: (l && l.code) || 'other',
          flag: (l && l.flag) || '🌐',
          name: (l && l.name) || 'لغة إضافية',
          focus: (l && l.focus) || 'استماع، قراءة، تحدث، كتابة',
          skills: {
            listening: Number(l && l.skills && l.skills.listening) || 50,
            reading: Number(l && l.skills && l.skills.reading) || 50,
            speaking: Number(l && l.skills && l.skills.speaking) || 35,
            writing: Number(l && l.skills && l.skills.writing) || 35
          },
          tasks: Array.isArray(l && l.tasks) ? l.tasks.map((t) => ({ ...t })) : []
        }));
      }

      // Safely merge legacy `momStoreTasks` + existing `study.momStoreTasks` + v56 Awrad Violet timed tasks without deleting any user task
      const existingStudyMom = Array.isArray(parsedStudy.momStoreTasks) ? parsedStudy.momStoreTasks : [];
      const legacyMom = Array.isArray(merged.momStoreTasks) ? merged.momStoreTasks : [];
      const combinedMom = [];
      const seenMomIds = new Set();
      const pushMomTask = (item) => {
        if (!item || typeof item !== 'object' || !item.text) return;
        const idStr = String(item.id || `mom-${combinedMom.length + 1}`);
        if (seenMomIds.has(idStr)) return;
        seenMomIds.add(idStr);
        combinedMom.push({ ...item, id: idStr });
      };
      if (existingStudyMom.length) {
        existingStudyMom.forEach(pushMomTask);
      } else {
        // First migration from v54 -> v56: keep all legacy user tasks first, then append v56 timed tasks
        legacyMom.forEach(pushMomTask);
      }
      if (!parsed.v56StudyMigrated) {
        (base.study.momStoreTasks || []).forEach(pushMomTask);
      }
      merged.study.momStoreTasks = combinedMom;
      // Keep legacy reference in sync for backward compatibility
      merged.momStoreTasks = combinedMom;

      if (!Array.isArray(merged.study.coursesList) || (!merged.study.coursesList.length && !parsedStudy.coursesSeededV63)) {
        merged.study.coursesList = (base.study.coursesList || []).map((c) => ({ ...c }));
      } else {
        merged.study.coursesList = merged.study.coursesList
          .filter((c) => c && typeof c === 'object' && c.title)
          .map((c, idx) => ({
            id: c.id ? String(c.id) : `course-plan-${idx + 1}`,
            title: String(c.title),
            track: ['languages', 'momStore', 'certificates', 'general'].includes(c.track) ? c.track : 'general',
            platform: String(c.platform || 'أخرى'),
            url: String(c.url || ''),
            duration: String(c.duration || ''),
            strategyStage: ['audit', 'trial7', 'exam_prep', 'hadaf_exam', 'free_flow', 'completed'].includes(c.strategyStage) ? c.strategyStage : 'free_flow',
            trialStartDate: String(c.trialStartDate || ''),
            progress: Math.max(0, Math.min(100, Number(c.progress) || 0)),
            createdAt: String(c.createdAt || '')
          }));
      }
      merged.study.coursesSeededV63 = true;
      if (typeof merged.study.coursesTrackFilter !== 'string') merged.study.coursesTrackFilter = 'all';
      if (typeof merged.study.coursesStageFilter !== 'string') merged.study.coursesStageFilter = 'all';
      if (typeof merged.study.momStoreCategoryFilter !== 'string') merged.study.momStoreCategoryFilter = 'all';
    }

    // Ensure Husband Corner (`husbandCorner`) stays intact
    if (base.husbandCorner) {
      const parsedHc = (parsed.husbandCorner && typeof parsed.husbandCorner === 'object') ? parsed.husbandCorner : {};
      merged.husbandCorner = { ...base.husbandCorner, ...parsedHc };
      const parsedPrefs = (parsedHc.preferences && typeof parsedHc.preferences === 'object') ? parsedHc.preferences : {};
      merged.husbandCorner.preferences = {
        ...base.husbandCorner.preferences,
        ...parsedPrefs
      };
      ['drink', 'food', 'sizes', 'loves'].forEach((pk) => {
        if (typeof merged.husbandCorner.preferences[pk] !== 'string' || (!merged.husbandCorner.preferences[pk].trim() && !parsed.v34DataSeeded)) {
          merged.husbandCorner.preferences[pk] = (base.husbandCorner.preferences && base.husbandCorner.preferences[pk]) || '';
        }
      });
      if (!Array.isArray(merged.husbandCorner.weeklyTouches) || !merged.husbandCorner.weeklyTouches.length) {
        merged.husbandCorner.weeklyTouches = base.husbandCorner.weeklyTouches;
      }
      if (!Array.isArray(merged.husbandCorner.occasions)) {
        merged.husbandCorner.occasions = [];
      }
    }

    // Ensure Pregnancy Preparation (`pregnancyPrep`) stays intact
    if (base.pregnancyPrep) {
      const parsedPp = (parsed.pregnancyPrep && typeof parsed.pregnancyPrep === 'object') ? parsed.pregnancyPrep : {};
      merged.pregnancyPrep = { ...base.pregnancyPrep, ...parsedPp };
      if (!Array.isArray(merged.pregnancyPrep.checklist) || !merged.pregnancyPrep.checklist.length) {
        merged.pregnancyPrep.checklist = base.pregnancyPrep.checklist;
      }
      if (typeof merged.pregnancyPrep.medicalNotes !== 'string') {
        merged.pregnancyPrep.medicalNotes = '';
      }
      if (typeof merged.pregnancyPrep.notesUpdatedAt !== 'string') {
        merged.pregnancyPrep.notesUpdatedAt = '';
      }
    }

    // Ensure End-of-Day Reviews array stays intact
    if (!Array.isArray(merged.endOfDayReviews)) {
      merged.endOfDayReviews = [];
    }

    // Ensure Smart Collapsible Cards State (`collapsedCards`) stays intact
    if (!merged.collapsedCards || typeof merged.collapsedCards !== 'object' || Array.isArray(merged.collapsedCards)) {
      merged.collapsedCards = { ...(base.collapsedCards || {}) };
    }

    // Ensure v64-B Fitness Hub (Event Countdown, 8 Home Tools, SVG Exercise Logs, Fun Cardio, Fat-Burn Habits, Watch Logs) & Specialist Stock v64-B fields stay intact
    if (merged.fitness && base.fitness) {
      if (!merged.fitness.eventCountdown || typeof merged.fitness.eventCountdown !== 'object') {
        merged.fitness.eventCountdown = { name: '', date: '' };
      }
      if (!Array.isArray(merged.fitness.homeEquipment) || !merged.fitness.homeEquipment.length) {
        merged.fitness.homeEquipment = (base.fitness.homeEquipment || []).map((eq) => ({ ...eq }));
      }
      if (!merged.fitness.completedExercises || typeof merged.fitness.completedExercises !== 'object') {
        merged.fitness.completedExercises = {};
      }
      if (!Array.isArray(merged.fitness.funCardioVideos) || !merged.fitness.funCardioVideos.length) {
        merged.fitness.funCardioVideos = (base.fitness.funCardioVideos || []).map((v) => ({ ...v }));
      }
      if (!Array.isArray(merged.fitness.fatBurnHabits) || !merged.fitness.fatBurnHabits.length || !merged.fitness.fatBurnHabits.some((h) => h && h.phase)) {
        merged.fitness.fatBurnHabits = (base.fitness.fatBurnHabits || []).map((h) => ({ ...h }));
      }
      if (typeof merged.fitness.electrolyteBottleMl !== 'number' || merged.fitness.electrolyteBottleMl < 100) {
        merged.fitness.electrolyteBottleMl = 500;
      }
      if (typeof merged.fitness.electrolyteIncludeHoney !== 'boolean') {
        merged.fitness.electrolyteIncludeHoney = false;
      }
      if (![1, 2, 3, 4].includes(Number(merged.fitness.pushupLevel))) {
        merged.fitness.pushupLevel = 1;
      }
      if (![1, 2, 3, 4].includes(Number(merged.fitness.plankLevel))) {
        merged.fitness.plankLevel = 1;
      }
      if (!Array.isArray(merged.fitness.watchLogs)) {
        merged.fitness.watchLogs = [];
      }
    }
    if (merged.health && Array.isArray(merged.health.specialistStock) && base.health && Array.isArray(base.health.specialistStock)) {
      const baseMap = new Map(base.health.specialistStock.map((b) => [b.id, b]));
      merged.health.specialistStock = merged.health.specialistStock.map((item) => {
        if (!item || typeof item !== 'object') return item;
        const b = baseMap.get(item.id);
        const parsedCount = typeof item.count === 'number' && !Number.isNaN(item.count)
          ? item.count
          : (b && typeof b.count === 'number' ? b.count : (() => {
              const m = String(item.qty || '').match(/(\d+)/);
              return m ? Number(m[1]) : 14;
            })());
        return {
          ...item,
          count: Math.max(0, parsedCount),
          unit: item.unit || (b && b.unit) || 'مغلف',
          days: Array.isArray(item.days) ? item.days : (b && Array.isArray(b.days) ? [...b.days] : ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']),
          lastUsedDate: typeof item.lastUsedDate === 'string' ? item.lastUsedDate : ''
        };
      });
    }
    if (merged.kitchen && typeof merged.kitchen.hideUnsuitableShopping !== 'boolean') {
      merged.kitchen.hideUnsuitableShopping = true;
    }

    // Ensure v64-A Smart Wardrobe Declutter Dismissed Date stays intact
    if (typeof merged.wardrobeDeclutterDismissedDate !== 'string') {
      merged.wardrobeDeclutterDismissedDate = '';
    }

    // Ensure v64-A Devices Manager (`devices`) stays intact (seed defaults only if never initialized)
    if (!Array.isArray(parsed.devices)) {
      merged.devices = Array.isArray(base.devices) ? base.devices.map((d) => ({ ...d })) : [];
    } else {
      merged.devices = parsed.devices
        .filter((d) => d && typeof d === 'object' && d.name)
        .map((d, idx) => ({
          id: d.id ? String(d.id) : `dev-${idx + 1}`,
          name: String(d.name),
          category: String(d.category || 'أخرى'),
          purchaseDate: String(d.purchaseDate || ''),
          warrantyMonths: Math.max(0, Number(d.warrantyMonths) || 0),
          maintenanceIntervalDays: Math.max(1, Number(d.maintenanceIntervalDays) || 30),
          maintenanceTask: String(d.maintenanceTask || ''),
          lastMaintDate: String(d.lastMaintDate || ''),
          technician: String(d.technician || ''),
          notes: String(d.notes || '')
        }));
    }

    // Ensure v64-A Comprehensive Cleaning Schedule (`cleaningSchedule`) stays intact
    if (base.cleaningSchedule) {
      const parsedCs = (parsed.cleaningSchedule && typeof parsed.cleaningSchedule === 'object') ? parsed.cleaningSchedule : {};
      const baseCs = base.cleaningSchedule;
      merged.cleaningSchedule = {
        activeView: parsedCs.activeView === 'monthly_seasonal' ? 'monthly_seasonal' : 'daily_weekly',
        daily: Array.isArray(parsedCs.daily) ? parsedCs.daily : baseCs.daily.map((x) => ({ ...x })),
        weekly: { ...baseCs.weekly, ...(parsedCs.weekly && typeof parsedCs.weekly === 'object' ? parsedCs.weekly : {}) },
        monthly: Array.isArray(parsedCs.monthly) ? parsedCs.monthly : baseCs.monthly.map((x) => ({ ...x, checks: { ...(x.checks || {}) } })),
        quarterly: Array.isArray(parsedCs.quarterly) ? parsedCs.quarterly : baseCs.quarterly.map((x) => ({ ...x, checks: { ...(x.checks || {}) } })),
        semiannual: Array.isArray(parsedCs.semiannual) ? parsedCs.semiannual : baseCs.semiannual.map((x) => ({ ...x, checks: { ...(x.checks || {}) } })),
        annual: Array.isArray(parsedCs.annual) ? parsedCs.annual : baseCs.annual.map((x) => ({ ...x, checks: { ...(x.checks || {}) } })),
        notes: typeof parsedCs.notes === 'string' ? parsedCs.notes : ''
      };
    }

    // Ensure Optional 4-Digit Privacy PIN (`privacyPin`) & Master Password Hash (`masterPasswordHash`) stay intact
    const pinStr = typeof merged.privacyPin === 'string' ? merged.privacyPin : '';
    const isValidPin =
      pinStr === '' ||
      /^\d{4}$/.test(pinStr) ||
      /^sha256:[a-f0-9]{64}$/i.test(pinStr) ||
      /^h1:[a-z0-9]+$/i.test(pinStr);
    if (!isValidPin) {
      merged.privacyPin = '';
    }

    const masterStr = typeof merged.masterPasswordHash === 'string' ? merged.masterPasswordHash : '';
    const isValidMaster =
      masterStr === '' ||
      /^sha256:[a-f0-9]{64}$/i.test(masterStr) ||
      /^h1:[a-z0-9]+$/i.test(masterStr);
    if (!isValidMaster) {
      merged.masterPasswordHash = '';
    }

    // Ensure Auto Daily Reset fields (`lastActiveDate` & `dailyArchive`) stay intact
    if (typeof merged.lastActiveDate !== 'string') {
      merged.lastActiveDate = '';
    }
    if (!Array.isArray(merged.dailyArchive)) {
      merged.dailyArchive = [];
    }

    // Ensure Late Wakeup Mode date (`lateWakeupDate`) stays intact
    if (typeof merged.lateWakeupDate !== 'string') {
      merged.lateWakeupDate = '';
    }

    // Ensure Milestones & Achievements Archive (`milestonesArchive`) stays intact (v62 / SCHEMA v18)
    if (!Array.isArray(merged.milestonesArchive)) {
      merged.milestonesArchive = [];
    } else {
      merged.milestonesArchive = merged.milestonesArchive
        .filter((m) => m && typeof m === 'object' && String(m.title || '').trim())
        .map((m, idx) => ({
          id: m.id || `ms-${idx + 1}`,
          title: String(m.title || '').trim(),
          date: typeof m.date === 'string' ? m.date : '',
          category: typeof m.category === 'string' && m.category.trim() ? m.category.trim() : 'إنجاز شخصي',
          note: typeof m.note === 'string' ? m.note.trim() : ''
        }));
    }

    merged.v34DataSeeded = true;
    merged.v36DataMigrated = true;
    merged.v39DataMigrated = true;
    merged.v56StudyMigrated = true;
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

  const getStateDataScore = (st) => {
    if (!st || typeof st !== 'object') return 0;
    let score = 0;
    if (Array.isArray(st.dailyArchive)) score += st.dailyArchive.length * 3;
    if (st.fitness && Array.isArray(st.fitness.inbody)) score += st.fitness.inbody.length * 3;
    if (st.fitness && Array.isArray(st.fitness.appointments)) score += st.fitness.appointments.length * 2;
    if (Array.isArray(st.appointments)) score += st.appointments.length * 2;
    if (st.kitchen && st.kitchen.recipeBooks) {
      if (Array.isArray(st.kitchen.recipeBooks)) {
        score += st.kitchen.recipeBooks.length;
      } else if (typeof st.kitchen.recipeBooks === 'object') {
        ['meals', 'desserts', 'drinks', 'diyCare'].forEach((k) => {
          if (Array.isArray(st.kitchen.recipeBooks[k])) score += st.kitchen.recipeBooks[k].length;
        });
      }
    }
    if (st.kitchen && Array.isArray(st.kitchen.pantry)) score += st.kitchen.pantry.length;
    if (st.kitchen && Number(st.kitchen.waterMl) > 0) score += 2;
    if (st.finance && Array.isArray(st.finance.transactions)) score += st.finance.transactions.length * 2;
    if (st.finance && st.finance.householdBudget && typeof st.finance.householdBudget === 'object') {
      if (Number(st.finance.householdBudget.monthlyIncome) > 0 || Number(st.finance.householdBudget.husbandBaseSalary) > 0) score += 3;
      if (Array.isArray(st.finance.householdBudget.installments)) score += st.finance.householdBudget.installments.length * 2;
      if (Array.isArray(st.finance.householdBudget.jameyaList)) score += st.finance.householdBudget.jameyaList.length * 2;
      if (Array.isArray(st.finance.householdBudget.sinkingFunds)) {
        st.finance.householdBudget.sinkingFunds.forEach((sf) => {
          if (sf && Number(sf.savedAmount) > 0) score += 2;
        });
      }
    }
    if (st.wardrobe && Array.isArray(st.wardrobe.outfitEvents)) score += st.wardrobe.outfitEvents.length * 2;
    if (Array.isArray(st.milestonesArchive)) score += st.milestonesArchive.length * 2;
    if (st.finance && st.finance.spendingByDay && typeof st.finance.spendingByDay === 'object') {
      score += Object.keys(st.finance.spendingByDay).length * 2;
    }
    if (st.spiritual && st.spiritual.prayersDoneByDay && typeof st.spiritual.prayersDoneByDay === 'object') {
      score += Object.keys(st.spiritual.prayersDoneByDay).length * 2;
    }
    if (st.habitLog && typeof st.habitLog === 'object') {
      score += Object.keys(st.habitLog).length * 2;
    }
    if (Array.isArray(st.quickIdeas)) score += st.quickIdeas.length;
    if (Array.isArray(st.winJar)) score += st.winJar.length;
    if (Number(st.weeklyPoints) > 0) score += 2;
    if (Number(st.streak) > 1) score += 2;
    return score;
  };

  const isStateEmptyOrInvalid = (st) => {
    if (!st || typeof st !== 'object') return true;
    const keys = Object.keys(st).filter((k) => k !== '_sync');
    if (keys.length < 5) return true;
    return false;
  };

  const getSnapshots = () => {
    try {
      const raw = localStorage.getItem(SNAPSHOTS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((s) => s && s.id && s.timestamp && s.state) : [];
    } catch {
      return [];
    }
  };

  const saveSnapshot = (state, reason = 'لقطة تلقائية', options = {}) => {
    if (!state || typeof state !== 'object') return { ok: false, skipped: true };
    const now = Date.now();
    const existing = getSnapshots();
    const latestTs = existing.length ? new Date(existing[0].timestamp).getTime() : 0;

    if (!options.force) {
      const minGap = typeof options.minGapMs === 'number' ? options.minGapMs : SNAPSHOT_INTERVAL_MS;
      if (latestTs > 0 && now - latestTs < minGap) {
        return { ok: true, skipped: true };
      }
    }

    const snap = {
      id: 'snap-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      timestamp: new Date(now).toISOString(),
      reason: String(reason || 'لقطة تلقائية'),
      archiveCount: Array.isArray(state.dailyArchive) ? state.dailyArchive.length : 0,
      state: JSON.parse(JSON.stringify(state))
    };

    let next = [snap, ...existing].slice(0, MAX_SNAPSHOTS);
    while (next.length > 0) {
      try {
        localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(next));
        return { ok: true, snapshot: snap, count: next.length };
      } catch {
        // Storage quota tight — drop oldest snapshot and retry
        next = next.slice(0, next.length - 1);
      }
    }
    return { ok: false, error: 'مساحة التخزين ممتلئة' };
  };

  const restoreSnapshot = (snapshotId, defaultStateFactory) => {
    const list = getSnapshots();
    const target = list.find((s) => s.id === snapshotId);
    if (!target || !target.state) {
      return { ok: false, error: 'لم يتم العثور على اللقطة المطلوبة' };
    }
    const merged = mergeWithBase(target.state, defaultStateFactory);
    saveLocal(merged, { skipSnapshot: true });
    return { ok: true, state: merged, snapshot: target };
  };

  const getSupabaseBackupEndpoint = (state) => {
    const cfg = (state && state.supabaseConfig) || {};
    const rawUrl = String(cfg.url || '').trim().replace(/\/+$/, '');
    const baseOrigin = rawUrl.includes('/rest/v1/') ? rawUrl.split('/rest/v1/')[0] : rawUrl;
    const key = String(cfg.anonKey || '').trim();
    const secret = String(cfg.secret || '').trim();
    if (!baseOrigin || !key) return null;
    return {
      endpoint: `${baseOrigin}/rest/v1/${SUPABASE_BACKUP_TABLE}`,
      key,
      secret
    };
  };

  const pushToSupabaseBackup = async (state) => {
    const ep = getSupabaseBackupEndpoint(state);
    if (!ep) return { ok: false, error: 'Supabase غير مُعدّ' };
    // Save a quiet pre-sync snapshot (throttled to 15 min so debounced saves don't flood all 5 slots)
    saveSnapshot(state, 'قبل الرفع السحابي', { minGapMs: 15 * 60 * 1000 });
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
      const res = await fetch(`${ep.endpoint}?on_conflict=id`, {
        method: 'POST',
        headers: {
          apikey: ep.key,
          Authorization: `Bearer ${ep.key}`,
          'x-auraflow-secret': ep.secret || '',
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({
          id: getCloudSyncKey(),
          state_json: payload,
          updated_at: nowIso,
          device_id: deviceId
        })
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}${errText ? `: ${errText.slice(0, 120)}` : ''}`);
      }
      const meta = getMeta();
      localStorage.setItem(
        META_KEY,
        JSON.stringify({ ...meta, deviceId, lastCloudSync: nowIso, lastCloudError: '' })
      );
      notifyStatus(getStatus());
      return { ok: true, updatedAt: nowIso };
    } catch (err) {
      const msg = (err && err.message) || 'تعذّر الحفظ السحابي';
      const meta = getMeta();
      try {
        localStorage.setItem(META_KEY, JSON.stringify({ ...meta, lastCloudError: msg }));
      } catch {}
      notifyStatus(getStatus());
      return { ok: false, error: msg };
    }
  };

  const scheduleSupabasePush = (state) => {
    pendingCloudState = state;
    if (supabaseDebounceTimer) clearTimeout(supabaseDebounceTimer);
    supabaseDebounceTimer = setTimeout(() => {
      supabaseDebounceTimer = null;
      const toPush = pendingCloudState;
      pendingCloudState = null;
      if (toPush) {
        pushToSupabaseBackup(toPush).catch(() => {});
      }
    }, CLOUD_DEBOUNCE_MS);
  };

  const pullFromSupabaseBackup = async (defaultStateFactory, localState, options = {}) => {
    const ep = getSupabaseBackupEndpoint(localState);
    if (!ep) return { ok: false, direction: 'none', error: 'Supabase غير مُعدّ' };
    try {
      const url = `${ep.endpoint}?id=eq.${encodeURIComponent(getCloudSyncKey())}&select=id,state_json,updated_at,device_id&limit=1`;
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          apikey: ep.key,
          Authorization: `Bearer ${ep.key}`,
          'x-auraflow-secret': ep.secret || '',
          Accept: 'application/json'
        }
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const rows = await res.json();
      const localScore = getStateDataScore(localState);

      // Anti-Wipe #1: If cloud is empty while local has data, auto-push local to cloud
      if (!Array.isArray(rows) || !rows.length || !rows[0] || !rows[0].state_json) {
        if (localScore > 0) {
          const pushed = await pushToSupabaseBackup(localState);
          return {
            ok: pushed.ok,
            direction: pushed.ok ? 'pushed' : 'empty',
            state: localState,
            updatedAt: pushed.updatedAt
          };
        }
        return { ok: true, direction: 'empty', state: localState };
      }

      const row = rows[0];
      const remoteState = typeof row.state_json === 'string' ? JSON.parse(row.state_json) : row.state_json;
      const remoteScore = getStateDataScore(remoteState);

      // Anti-Wipe #2: Never overwrite local data with an empty or stripped cloud payload
      if (isStateEmptyOrInvalid(remoteState) || (localScore >= 3 && remoteScore === 0)) {
        if (localScore > 0) {
          const pushed = await pushToSupabaseBackup(localState);
          return {
            ok: pushed.ok,
            direction: pushed.ok ? 'pushed' : 'protected',
            state: localState,
            updatedAt: pushed.updatedAt
          };
        }
        return { ok: true, direction: 'empty', state: localState };
      }

      const remoteUpdatedAt = row.updated_at || (remoteState && remoteState._sync && remoteState._sync.updatedAt) || '';
      const meta = getMeta();
      const localUpdatedAt =
        (localState && localState._sync && localState._sync.updatedAt) || meta.lastLocalSave || '';

      const remoteTs = remoteUpdatedAt ? new Date(remoteUpdatedAt).getTime() : 0;
      const localTs = localUpdatedAt ? new Date(localUpdatedAt).getTime() : 0;

      // Anti-Wipe #3: Never overwrite local state with an older cloud copy
      const remoteIsNewer = remoteTs > 0 && (localTs === 0 || remoteTs > localTs + 1000);
      const localIsEmptyAndRemoteHasData = localScore === 0 && remoteScore > 0;

      if (remoteIsNewer || localIsEmptyAndRemoteHasData || (options.forcePull && remoteTs >= localTs)) {
        // Save a protective snapshot of current local state before applying cloud data
        saveSnapshot(localState, 'قبل المزامنة السحابية', { force: true });
        const merged = mergeWithBase(remoteState, defaultStateFactory);
        saveLocal(merged, { skipCloudPush: true, skipSnapshot: true });
        const m = getMeta();
        localStorage.setItem(
          META_KEY,
          JSON.stringify({
            ...m,
            deviceId,
            lastLocalSave: remoteUpdatedAt || new Date().toISOString(),
            lastCloudSync: new Date().toISOString(),
            lastCloudError: ''
          })
        );
        notifyStatus(getStatus());
        return { ok: true, direction: 'pulled', state: merged, updatedAt: remoteUpdatedAt };
      }

      return { ok: true, direction: 'up-to-date', state: localState, updatedAt: remoteUpdatedAt };
    } catch (err) {
      const msg = (err && err.message) || 'تعذّر الجلب السحابي';
      const meta = getMeta();
      try {
        localStorage.setItem(META_KEY, JSON.stringify({ ...meta, lastCloudError: msg }));
      } catch {}
      notifyStatus(getStatus());
      return { ok: false, direction: 'error', error: msg };
    }
  };

  const syncAllWithSupabase = async (localState, defaultStateFactory) => {
    saveSnapshot(localState, 'قبل المزامنة الشاملة', { force: true });
    const pullRes = await pullFromSupabaseBackup(defaultStateFactory, localState, { forcePull: false });
    if (!pullRes.ok) return pullRes;
    if (pullRes.direction === 'pulled' || pullRes.direction === 'pushed') {
      return pullRes;
    }
    const pushRes = await pushToSupabaseBackup(localState);
    if (!pushRes.ok) return { ok: false, direction: 'error', error: pushRes.error };
    return { ok: true, direction: 'pushed', state: localState, updatedAt: pushRes.updatedAt };
  };

  const saveLocal = (state, options = {}) => {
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
      if (!options.skipSnapshot) {
        saveSnapshot(payload, 'لقطة تلقائية (كل 6 ساعات)');
      }
      if (!options.skipCloudPush) {
        scheduleSupabasePush(payload);
      }
      if (cloudAdapter && typeof cloudAdapter.push === 'function' && !options.skipCloudPush) {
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
      mode: cloudAdapter || meta.lastCloudSync ? 'connected' : cfg && cfg.projectId ? 'configured' : 'local-ready',
      deviceId,
      schemaVersion: SCHEMA_VERSION,
      lastLocalSave: meta.lastLocalSave || null,
      lastCloudSync: meta.lastCloudSync || null,
      lastCloudError: meta.lastCloudError || '',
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
    getSnapshots,
    saveSnapshot,
    restoreSnapshot,
    getCloudConfig,
    saveCloudConfig,
    getCloudSyncKey,
    setCloudSyncKey,
    registerCloudAdapter,
    pushToSupabaseBackup,
    pullFromSupabaseBackup,
    syncAllWithSupabase,
    getStatus,
    onStatusChange
  };
})();
