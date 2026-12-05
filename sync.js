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
  const SCHEMA_VERSION = 5;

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

    // Ensure Reverse Tamara array stays intact
    if (merged.finance && !Array.isArray(merged.finance.reverseTamara)) {
      merged.finance.reverseTamara = base.finance.reverseTamara;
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
      merged.supabaseConfig = base.supabaseConfig || { url: '', anonKey: '' };
    } else {
      merged.supabaseConfig = {
        url: typeof merged.supabaseConfig.url === 'string' ? merged.supabaseConfig.url : '',
        anonKey: typeof merged.supabaseConfig.anonKey === 'string' ? merged.supabaseConfig.anonKey : ''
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
      // Upgrade legacy default workouts to Planfit 6-Week Shaping Plan + Face/Neck routine
      if (
        !Array.isArray(merged.fitness.workouts) ||
        !merged.fitness.workouts.length ||
        merged.fitness.workouts.some((w) => w && w.name === 'Yoga للمرونة والاسترخاء 🧘‍♀️')
      ) {
        merged.fitness.workouts = (base.fitness && base.fitness.workouts) || [];
      }
      // Preserve detailed InBody records & specialistNote; seed 2026-08-01 baseline if empty
      if (!Array.isArray(merged.fitness.inbody) || !merged.fitness.inbody.length) {
        merged.fitness.inbody = (base.fitness && base.fitness.inbody) || [];
      } else {
        merged.fitness.inbody = merged.fitness.inbody.map((rec, idx) => ({
          ...rec,
          id: rec.id || `ib-${rec.date || idx}-${idx}`,
          specialistNote: typeof rec.specialistNote === 'string' ? rec.specialistNote : '',
          segmental: rec.segmental && typeof rec.segmental === 'object' ? { ...rec.segmental } : undefined
        }));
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
        merged.dailyRoutine.phases = merged.dailyRoutine.phases.map((ph, idx) => ({
          ...(base.dailyRoutine.phases[idx] || {}),
          ...ph,
          tasks: Array.isArray(ph.tasks) ? ph.tasks : ((base.dailyRoutine.phases[idx] && base.dailyRoutine.phases[idx].tasks) || [])
        }));
      }
      if (!Array.isArray(merged.dailyRoutine.medicalReminders) || !merged.dailyRoutine.medicalReminders.length) {
        merged.dailyRoutine.medicalReminders = base.dailyRoutine.medicalReminders;
      }
    }

    // Ensure Career Path & Job Prep (`careerPath`) stays intact
    if (base.careerPath) {
      const parsedCp = (parsed.careerPath && typeof parsed.careerPath === 'object') ? parsed.careerPath : {};
      merged.careerPath = { ...base.careerPath, ...parsedCp };
      if (typeof merged.careerPath.targetRole !== 'string') merged.careerPath.targetRole = '';
      if (!Array.isArray(merged.careerPath.skills)) merged.careerPath.skills = [];
      if (typeof merged.careerPath.learningStepsCount !== 'number') merged.careerPath.learningStepsCount = 0;
      if (typeof merged.careerPath.lastLearningDate !== 'string') merged.careerPath.lastLearningDate = '';
    }

    // Ensure Mom's Store Assistance Tasks (`momStoreTasks`) stays intact
    if (!Array.isArray(merged.momStoreTasks)) {
      merged.momStoreTasks = Array.isArray(base.momStoreTasks) ? base.momStoreTasks : [];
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
        if (typeof merged.husbandCorner.preferences[pk] !== 'string') {
          merged.husbandCorner.preferences[pk] = '';
        }
      });
      if (!Array.isArray(merged.husbandCorner.weeklyTouches)) {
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

    // Ensure Smart Collapsible Cards State (`collapsedCards`) stays intact
    if (!merged.collapsedCards || typeof merged.collapsedCards !== 'object' || Array.isArray(merged.collapsedCards)) {
      merged.collapsedCards = { ...(base.collapsedCards || {}) };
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
