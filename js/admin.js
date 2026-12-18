/**
 * ============================================================================
 * FitCore RPG — Admin Dashboard Logic (js/admin.js)
 * ============================================================================
 * ทำงานร่วมกับไฟล์กลางของทีม (ไม่แก้ไขไฟล์กลาง):
 * - window.FitCoreData (js/mock-data.js) สำหรับจัดการคลังท่าฝึก & อาหารใน localStorage
 * - window.FitCoreNav (js/nav.js) สำหรับ Navbar/Sidebar
 * - fitcore_admin_members_v1 สำหรับจัดการรายชื่อสมาชิก สิทธิ์ และการแบน
 * - fitcore_community_v1 สำหรับลบข้อความที่ไม่เหมาะสมใน Global Chat
 * ============================================================================
 */

(function (window, document) {
  'use strict';

  const MEMBERS_STORAGE_KEY = 'fitcore_admin_members_v1';
  const COMMUNITY_STORAGE_KEY = 'fitcore_community_v1';
  const SYSTEM_PROMPT_STORAGE_KEY = 'fitcore_ai_system_prompt_v1';

  const DEFAULT_SYSTEM_PROMPT =
    'คุณคือ FitCore AI Coach เทรนเนอร์ส่วนตัวสาย RPG ที่เป็นกันเอง อธิบายเข้าใจง่าย อ้างอิงค่า BMI/TDEE ของผู้เล่นเสมอ และให้กำลังใจทุกครั้งที่ตอบ';

  // รายชื่อสมาชิกเริ่มต้นสำหรับแผงผู้ดูแลระบบ
  const DEFAULT_MEMBERS = [
    { id: 'm_u1', name: 'AresTitan', email: 'ares@fitcore.rpg', level: 12, rank: 'Diamond Vanguard', goal: 'Bulk', role: 'moderator', status: 'active' },
    { id: 'm_u2', name: 'LeanShadow', email: 'shadow@fitcore.rpg', level: 10, rank: 'Diamond Vanguard', goal: 'Cut', role: 'member', status: 'active' },
    { id: 'm_u3', name: 'ZenithFlow', email: 'zenith@fitcore.rpg', level: 9, rank: 'Gold Guardian', goal: 'Health', role: 'moderator', status: 'active' },
    { id: 'm_u4', name: 'CardioQueen', email: 'cardio@fitcore.rpg', level: 8, rank: 'Gold Guardian', goal: 'Cut', role: 'member', status: 'active' },
    { id: 'm_u5', name: 'VitalSpark', email: 'vital@fitcore.rpg', level: 6, rank: 'Silver Striker', goal: 'Health', role: 'member', status: 'active' },
    { id: 'm_u6', name: 'NovaRunner', email: 'nova@fitcore.rpg', level: 5, rank: 'Silver Striker', goal: 'Cut', role: 'member', status: 'active' },
    { id: 'm_u7', name: 'ToxicSpammer99', email: 'spam99@bot.net', level: 2, rank: 'Bronze Novice', goal: 'Cut', role: 'member', status: 'banned' }
  ];

  // ข้อความเริ่มต้นหากยังไม่เคยเข้าหน้า Community มาก่อน
  const DEFAULT_COMMUNITY_SEED = {
    matchStatuses: {
      b1: { status: 'matched', updatedAt: Date.now() - 3600000 }
    },
    globalMessages: [
      {
        id: 'g1',
        senderId: 'b3',
        senderName: 'LeanShadow',
        senderLevel: 10,
        text: 'สวัสดีนักรบ FitCore ทุกคน! เย็นนี้มีใครจัดเซ็ต HIIT บ้างครับ?',
        timestamp: '17:30'
      },
      {
        id: 'g2',
        senderId: 'b1',
        senderName: 'ZenithFlow',
        senderLevel: 9,
        text: 'เพิ่งจบ Plank 3 เซ็ตกับวิดพื้นไปครับ ได้ EXP เต็มหลอดเลย 🛡️',
        timestamp: '17:35'
      },
      {
        id: 'g_spam_1',
        senderId: 'm_u7',
        senderName: 'ToxicSpammer99',
        senderLevel: 2,
        text: 'ขายยาลดน้ำหนักด่วน ทักไลน์ @scam999 การันตีลด 10 โลใน 3 วัน! http://spam-link.example',
        timestamp: '17:40'
      },
      {
        id: 'g3',
        senderId: 'b6',
        senderName: 'CardioQueen',
        senderLevel: 8,
        text: 'เก่งมาก! ใครเป้าหมาย Cut หรือ Health มาหาบัดดี้ซ้อมด้วยกันได้นะ',
        timestamp: '17:42'
      }
    ],
    privateMessages: {}
  };

  // คลังเทมเพลตสำหรับ AI Content Generator (จำลอง)
  const AI_WORKOUT_TEMPLATES = [
    { name: 'อินคลายน์วิดพื้น (Incline Push-Ups)', category: 'Strength', targetMuscle: 'อกส่วนล่าง / ไหล่', duration: '12 นาที', sets: 3, reps: '15 ครั้ง', calories: 65, expReward: 70, difficulty: 'Beginner' },
    { name: 'เมาน์เทนไคลม์เบอร์ (Mountain Climbers)', category: 'HIIT', targetMuscle: 'แกนกลาง / เผาผลาญทั้งตัว', duration: '10 นาที', sets: 4, reps: '30 วินาที', calories: 115, expReward: 95, difficulty: 'Intermediate' },
    { name: 'จัมพ์สควอท (Jump Squats)', category: 'HIIT', targetMuscle: 'ต้นขา / สะโพก / ระเบิดพลัง', duration: '12 นาที', sets: 3, reps: '12 ครั้ง', calories: 120, expReward: 105, difficulty: 'Hard' },
    { name: 'ไบซิเคิลครันช์ (Bicycle Crunches)', category: 'Core', targetMuscle: 'หน้าท้องด้านข้าง / แกนกลาง', duration: '10 นาที', sets: 3, reps: '20 ครั้ง', calories: 55, expReward: 65, difficulty: 'Beginner' },
    { name: 'กลูตบริดจ์ (Glute Bridge)', category: 'Strength', targetMuscle: 'สะโพก / หลังส่วนล่าง', duration: '12 นาที', sets: 4, reps: '15 ครั้ง', calories: 60, expReward: 65, difficulty: 'Beginner' },
    { name: 'วิ่งสลับความเร็ว (Interval Sprint)', category: 'Cardio', targetMuscle: 'หัวใจและปอด / ขา', duration: '20 นาที', sets: 5, reps: '1 นาทีวิ่ง / 1 นาทีเดิน', calories: 185, expReward: 130, difficulty: 'Hard' },
    { name: 'ซุปเปอร์แมนโฮลด์ (Superman Hold)', category: 'Core', targetMuscle: 'หลังล่าง / แกนกลางลำตัว', duration: '8 นาที', sets: 3, reps: '30 วินาที', calories: 40, expReward: 55, difficulty: 'Beginner' },
    { name: 'ปั่นจักรยานอากาศ + กระโดดเชือก (Jump Rope)', category: 'Cardio', targetMuscle: 'น่อง / หัวใจและปอด', duration: '15 นาที', sets: 4, reps: '2 นาที', calories: 160, expReward: 110, difficulty: 'Intermediate' },
    { name: 'ไพค์วิดพื้น (Pike Push-Ups)', category: 'Strength', targetMuscle: 'หัวไหล่ / หลังแขน', duration: '14 นาที', sets: 3, reps: '10 ครั้ง', calories: 75, expReward: 85, difficulty: 'Intermediate' },
    { name: 'รัสเซียนทวิสต์ (Russian Twists)', category: 'Core', targetMuscle: 'รอบเอว / หน้าท้องด้านข้าง', duration: '10 นาที', sets: 3, reps: '24 ครั้ง', calories: 58, expReward: 65, difficulty: 'Intermediate' }
  ];

  const AI_MEAL_TEMPLATES = [
    { name: 'ข้าวกล้อง + ปลากะพงนึ่งมะนาว', mealType: 'มื้อเย็น', calories: 390, protein: 34, carbs: 42, fat: 7, goals: ['Health', 'Cut'] },
    { name: 'อกไก่ปั่นโปรตีน + กล้วยหอม', mealType: 'ของว่างหลังซ้อม', calories: 340, protein: 40, carbs: 36, fat: 4, goals: ['Cut', 'Bulk'] },
    { name: 'พาสต้าโฮลวีตซอสเนื้อสับคลีน', mealType: 'มื้อกลางวัน', calories: 640, protein: 44, carbs: 72, fat: 16, goals: ['Bulk'] },
    { name: 'ไข่คน 3 ฟอง + อะโวคาโดโทสต์', mealType: 'มื้อเช้า', calories: 430, protein: 24, carbs: 30, fat: 23, goals: ['Health', 'Bulk'] },
    { name: 'ยำทูน่าในน้ำแร่ + ไข่ต้ม + ผักสลัด', mealType: 'มื้อเย็น', calories: 295, protein: 35, carbs: 14, fat: 8, goals: ['Cut', 'Health'] },
    { name: 'แซลมอนเทอริยากิคลีน + มันหวานญี่ปุ่น', mealType: 'มื้อกลางวัน', calories: 520, protein: 38, carbs: 50, fat: 17, goals: ['Health', 'Bulk'] },
    { name: 'กรีกโยเกิร์ต + เมล็ดเจีย + อัลมอนด์', mealType: 'ของว่างหลังซ้อม', calories: 260, protein: 20, carbs: 18, fat: 12, goals: ['Cut', 'Health'] },
    { name: 'ข้าวผัดควินัวกุ้งสด', mealType: 'มื้อกลางวัน', calories: 440, protein: 32, carbs: 48, fat: 11, goals: ['Health', 'Cut'] },
    { name: 'สเต็กหมูสันใน + ข้าวอบเนยกระเทียม', mealType: 'มื้อเย็น', calories: 690, protein: 46, carbs: 68, fat: 22, goals: ['Bulk'] }
  ];

  // คีย์เวิร์ดตรวจจับข้อความไม่เหมาะสม/สแปมใน Global Chat
  const FLAGGED_KEYWORDS = [
    'http://', 'https://', '@scam', 'ยาลดน้ำหนัก', 'พนัน', 'เว็บตรง', 'แจกเครดิต',
    'ควย', 'เหี้ย', 'สัส', 'มึง', 'กู', 'ไอ้โง่', 'หลอกลวง', 'สแปม', 'spam'
  ];

  let activeSection = 'all';
  let toastTimer = null;

  /** ป้องกันอักขระ HTML */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** แสดง Toast แจ้งเตือน */
  function showToast(message) {
    const toast = document.getElementById('admin-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2800);
  }

  /** อ่านรายชื่อสมาชิกจาก localStorage */
  function loadMembers() {
    try {
      const raw = localStorage.getItem(MEMBERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn('Admin: อ่านข้อมูลสมาชิกไม่สำเร็จ', err);
    }
    const seeded = JSON.parse(JSON.stringify(DEFAULT_MEMBERS));
    saveMembers(seeded);
    return seeded;
  }

  function saveMembers(members) {
    try {
      localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(members));
    } catch (err) {
      console.error('Admin: บันทึกข้อมูลสมาชิกไม่สำเร็จ', err);
    }
  }

  /** อ่านข้อมูล Community / Global Chat จาก localStorage */
  function loadCommunityState() {
    try {
      const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const state = Object.assign(
          { matchStatuses: {}, globalMessages: [], privateMessages: {} },
          parsed || {}
        );
        state.globalMessages = Array.isArray(state.globalMessages) ? state.globalMessages : [];
        return state;
      }
    } catch (err) {
      console.warn('Admin: อ่านข้อมูล Global Chat ไม่สำเร็จ', err);
    }
    const seeded = JSON.parse(JSON.stringify(DEFAULT_COMMUNITY_SEED));
    saveCommunityState(seeded);
    return seeded;
  }

  function saveCommunityState(state) {
    try {
      localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Admin: บันทึกข้อมูล Global Chat ไม่สำเร็จ', err);
    }
  }

  /** ตรวจสอบว่าข้อความเข้าข่ายสแปมหรือไม่เหมาะสมหรือไม่ */
  function isFlaggedMessage(text) {
    const lower = String(text || '').toLowerCase();
    return FLAGGED_KEYWORDS.some(function (kw) {
      return lower.indexOf(kw.toLowerCase()) !== -1;
    });
  }

  /** อัปเดตตัวเลข KPI และตัวเลขบนแท็บทั้งหมด */
  function refreshCounters() {
    const data = window.FitCoreData.getData();
    const workouts = data.workouts || [];
    const meals = data.meals || [];
    const members = loadMembers();
    const community = loadCommunityState();
    const messages = community.globalMessages || [];

    const bannedCount = members.filter(function (m) { return m.status === 'banned'; }).length;
    const flaggedCount = messages.filter(function (msg) { return isFlaggedMessage(msg.text); }).length;

    document.getElementById('kpi-members').textContent = members.length;
    document.getElementById('kpi-members-sub').textContent =
      'สมาชิกทั้งหมด (แบน ' + bannedCount + ' คน)';
    document.getElementById('kpi-workouts').textContent = workouts.length;
    document.getElementById('kpi-meals').textContent = meals.length;
    document.getElementById('kpi-chats').textContent = messages.length;
    document.getElementById('kpi-chats-sub').textContent =
      'Global Chat (ต้องสงสัย ' + flaggedCount + ')';

    document.getElementById('pill-workouts').textContent = workouts.length;
    document.getElementById('pill-meals').textContent = meals.length;
    document.getElementById('pill-members').textContent = members.length;
    document.getElementById('pill-chats').textContent = messages.length;
  }

  /* ==========================================================================
     1. ระบบ AI Content Generator (จำลอง)
     ========================================================================== */
  function showAiResultBanner(text) {
    const banner = document.getElementById('ai-result-banner');
    const textEl = document.getElementById('ai-result-text');
    if (!banner || !textEl) return;
    textEl.innerHTML = text;
    banner.classList.add('show');
  }

  function setAiButtonLoading(btn, isLoading, loadingText, defaultText) {
    if (!btn) return;
    const labelEl = btn.querySelector ? btn.querySelector('.btn-label') : null;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
    if (labelEl) {
      labelEl.textContent = isLoading ? loadingText : defaultText;
    } else {
      btn.textContent = isLoading ? loadingText : defaultText;
    }
  }

  function generateWorkoutByAI() {
    const btn = document.getElementById('btn-ai-gen-workout');
    const categoryChoice = document.getElementById('ai-workout-category').value;
    if (!btn || btn.disabled) return;

    const labelEl = btn.querySelector ? btn.querySelector('.btn-label') : null;
    const originalLabel = labelEl ? labelEl.textContent : btn.textContent;
    setAiButtonLoading(btn, true, 'AI กำลังออกแบบท่าออกกำลังกาย...', originalLabel);

    setTimeout(function () {
      const data = window.FitCoreData.getData();
      const existingNames = (data.workouts || []).map(function (w) { return w.name; });

      let candidates = AI_WORKOUT_TEMPLATES.filter(function (tpl) {
        const catMatch = categoryChoice === 'Any' || tpl.category === categoryChoice;
        return catMatch && existingNames.indexOf(tpl.name) === -1;
      });

      let picked;
      if (candidates.length > 0) {
        picked = Object.assign({}, candidates[Math.floor(Math.random() * candidates.length)]);
      } else {
        // สร้างท่าใหม่แบบ Procedural หากเทมเพลตหลักถูกใช้ครบแล้ว
        const cat = categoryChoice === 'Any'
          ? ['Strength', 'Cardio', 'HIIT', 'Core'][Math.floor(Math.random() * 4)]
          : categoryChoice;
        const idx = (data.workouts || []).length + 1;
        const cal = 65 + Math.floor(Math.random() * 95);
        const exp = 60 + Math.floor(Math.random() * 60);
        const mins = 10 + Math.floor(Math.random() * 11);
        picked = {
          name: 'AI ' + cat + ' Challenge #' + idx,
          category: cat,
          targetMuscle: cat === 'Core' ? 'แกนกลางลำตัว' : (cat === 'Cardio' ? 'หัวใจและปอด' : 'กล้ามเนื้อรวม'),
          duration: mins + ' นาที',
          sets: 3,
          reps: cat === 'Cardio' ? '45 วินาที' : '12-15 ครั้ง',
          calories: cal,
          expReward: exp,
          difficulty: ['Beginner', 'Intermediate', 'Hard'][Math.floor(Math.random() * 3)]
        };
      }

      const newWorkout = Object.assign(
        { id: 'w_ai_' + Date.now() + '_' + Math.floor(Math.random() * 100) },
        picked
      );

      data.workouts.unshift(newWorkout);
      window.FitCoreData.saveData(data);

      renderWorkoutsTable();
      refreshCounters();
      showAiResultBanner(
        '🤖 AI สร้างท่าใหม่: <strong>' + escapeHtml(newWorkout.name) + '</strong> (' +
        escapeHtml(newWorkout.duration) + ' • ' + newWorkout.calories + ' kcal • +' + newWorkout.expReward + ' EXP)'
      );
      showToast('✨ AI เพิ่มท่า "' + newWorkout.name + '" เข้าคลังแล้ว!');

      setAiButtonLoading(btn, false, '', originalLabel);
    }, 450);
  }

  function generateMealByAI() {
    const btn = document.getElementById('btn-ai-gen-meal');
    const goalChoice = document.getElementById('ai-meal-goal').value;
    if (!btn || btn.disabled) return;

    const labelEl = btn.querySelector ? btn.querySelector('.btn-label') : null;
    const originalLabel = labelEl ? labelEl.textContent : btn.textContent;
    setAiButtonLoading(btn, true, 'AI กำลังคำนวณสารอาหารเมนูใหม่...', originalLabel);

    setTimeout(function () {
      const data = window.FitCoreData.getData();
      const existingNames = (data.meals || []).map(function (m) { return m.name; });

      let candidates = AI_MEAL_TEMPLATES.filter(function (tpl) {
        const goalMatch = goalChoice === 'Any' || tpl.goals.indexOf(goalChoice) !== -1;
        return goalMatch && existingNames.indexOf(tpl.name) === -1;
      });

      let picked;
      if (candidates.length > 0) {
        picked = Object.assign({}, candidates[Math.floor(Math.random() * candidates.length)]);
      } else {
        const targetGoal = goalChoice === 'Any' ? 'Health' : goalChoice;
        const idx = (data.meals || []).length + 1;
        const protein = 28 + Math.floor(Math.random() * 20);
        const carbs = targetGoal === 'Cut' ? 25 : (targetGoal === 'Bulk' ? 68 : 44);
        const fat = 10 + Math.floor(Math.random() * 10);
        const calories = protein * 4 + carbs * 4 + fat * 9;
        picked = {
          name: 'เมนูสูตร AI โปรตีนคลีน #' + idx,
          mealType: ['มื้อเช้า', 'มื้อกลางวัน', 'มื้อเย็น'][Math.floor(Math.random() * 3)],
          calories: calories,
          protein: protein,
          carbs: carbs,
          fat: fat,
          goals: [targetGoal]
        };
      }

      const newMeal = Object.assign(
        { id: 'm_ai_' + Date.now() + '_' + Math.floor(Math.random() * 100) },
        picked
      );

      data.meals.unshift(newMeal);
      window.FitCoreData.saveData(data);

      renderMealsTable();
      refreshCounters();
      showAiResultBanner(
        '🥗 AI สร้างเมนูใหม่: <strong>' + escapeHtml(newMeal.name) + '</strong> (' +
        newMeal.calories + ' kcal • โปรตีน ' + newMeal.protein + 'g • เป้าหมาย ' + escapeHtml(newMeal.goals.join(', ')) + ')'
      );
      showToast('✨ AI เพิ่มเมนู "' + newMeal.name + '" เข้าคลังแล้ว!');

      setAiButtonLoading(btn, false, '', originalLabel);
    }, 450);
  }

  /* ==========================================================================
     2. ตารางจัดการท่าออกกำลังกาย (Workouts CRUD)
     ========================================================================== */
  function renderWorkoutsTable() {
    const tbody = document.getElementById('workouts-tbody');
    if (!tbody || !window.FitCoreData) return;

    const search = (document.getElementById('workout-search').value || '').trim().toLowerCase();
    const catFilter = document.getElementById('workout-filter-cat').value;
    const workouts = window.FitCoreData.getWorkouts();

    const filtered = workouts.filter(function (w) {
      const catOk = catFilter === 'All' || w.category === catFilter;
      const hay = (w.name + ' ' + w.targetMuscle + ' ' + w.category).toLowerCase();
      const searchOk = !search || hay.indexOf(search) !== -1;
      return catOk && searchOk;
    });

    if (!filtered.length) {
      tbody.innerHTML =
        '<tr><td colspan="7" class="empty-state">ไม่พบรายการท่าออกกำลังกายที่ตรงกับเงื่อนไข</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (w) {
      const diffBadge =
        w.difficulty === 'Hard' ? 'badge-danger' : (w.difficulty === 'Intermediate' ? 'badge-warning' : 'badge-success');
      const timeDisplay = w.duration
        ? escapeHtml(w.duration) + ' (' + w.sets + '×' + escapeHtml(w.reps) + ')'
        : w.sets + ' เซ็ต · ' + escapeHtml(w.reps);

      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(w.name) + '</strong></td>' +
          '<td><span class="badge badge-primary">' + escapeHtml(w.category) + '</span>' +
            '<div class="text-muted" style="font-size: 0.78rem; margin-top: 4px;">' + escapeHtml(w.targetMuscle) + '</div>' +
          '</td>' +
          '<td>' + timeDisplay + '</td>' +
          '<td>' + (Number(w.calories) || 0) + ' kcal</td>' +
          '<td><span class="text-accent">+' + (Number(w.expReward) || 0) + ' EXP</span></td>' +
          '<td><span class="badge ' + diffBadge + '">' + escapeHtml(w.difficulty || 'Beginner') + '</span></td>' +
          '<td>' +
            '<div class="action-btns">' +
              '<button type="button" class="btn-outline btn-sm" data-action="edit-workout" data-id="' + escapeHtml(w.id) + '">✏️ แก้ไข</button>' +
              '<button type="button" class="btn-danger-outline" data-action="delete-workout" data-id="' + escapeHtml(w.id) + '">🗑️ ลบ</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function openWorkoutModal(workoutId) {
    const backdrop = document.getElementById('workout-modal-backdrop');
    const titleEl = document.getElementById('workout-modal-title');
    if (!backdrop) return;

    if (workoutId) {
      const workout = window.FitCoreData.getWorkouts().find(function (w) { return w.id === workoutId; });
      if (!workout) return;
      titleEl.textContent = 'แก้ไขท่าออกกำลังกาย';
      document.getElementById('edit-workout-id').value = workout.id;
      document.getElementById('edit-workout-name').value = workout.name || '';
      document.getElementById('edit-workout-category').value = workout.category || 'Strength';
      document.getElementById('edit-workout-difficulty').value = workout.difficulty || 'Beginner';
      document.getElementById('edit-workout-muscle').value = workout.targetMuscle || '';
      document.getElementById('edit-workout-duration').value = workout.duration || '12 นาที';
      document.getElementById('edit-workout-reps').value = workout.reps || '12 ครั้ง';
      document.getElementById('edit-workout-sets').value = workout.sets || 3;
      document.getElementById('edit-workout-calories').value = workout.calories || 60;
      document.getElementById('edit-workout-exp').value = workout.expReward || 60;
    } else {
      titleEl.textContent = 'เพิ่มท่าออกกำลังกายใหม่';
      document.getElementById('edit-workout-id').value = '';
      document.getElementById('workout-edit-form').reset();
      document.getElementById('edit-workout-duration').value = '12 นาที';
      document.getElementById('edit-workout-sets').value = 3;
      document.getElementById('edit-workout-reps').value = '12-15 ครั้ง';
      document.getElementById('edit-workout-calories').value = 70;
      document.getElementById('edit-workout-exp').value = 75;
    }

    backdrop.classList.add('show');
  }

  function closeWorkoutModal() {
    const backdrop = document.getElementById('workout-modal-backdrop');
    if (backdrop) backdrop.classList.remove('show');
  }

  function handleSaveWorkout(e) {
    e.preventDefault();
    const id = document.getElementById('edit-workout-id').value.trim();
    const payload = {
      name: document.getElementById('edit-workout-name').value.trim(),
      category: document.getElementById('edit-workout-category').value,
      difficulty: document.getElementById('edit-workout-difficulty').value,
      targetMuscle: document.getElementById('edit-workout-muscle').value.trim(),
      duration: document.getElementById('edit-workout-duration').value.trim(),
      reps: document.getElementById('edit-workout-reps').value.trim(),
      sets: Number(document.getElementById('edit-workout-sets').value) || 3,
      calories: Number(document.getElementById('edit-workout-calories').value) || 50,
      expReward: Number(document.getElementById('edit-workout-exp').value) || 50
    };

    const data = window.FitCoreData.getData();
    if (id) {
      const idx = data.workouts.findIndex(function (w) { return w.id === id; });
      if (idx !== -1) {
        data.workouts[idx] = Object.assign({}, data.workouts[idx], payload);
      }
      showToast('อัปเดตท่า "' + payload.name + '" เรียบร้อย');
    } else {
      data.workouts.unshift(Object.assign({ id: 'w_' + Date.now() }, payload));
      showToast('เพิ่มท่า "' + payload.name + '" เข้าคลังแล้ว');
    }

    window.FitCoreData.saveData(data);
    closeWorkoutModal();
    renderWorkoutsTable();
    refreshCounters();
  }

  function deleteWorkout(id) {
    const data = window.FitCoreData.getData();
    const target = data.workouts.find(function (w) { return w.id === id; });
    data.workouts = data.workouts.filter(function (w) { return w.id !== id; });
    window.FitCoreData.saveData(data);
    renderWorkoutsTable();
    refreshCounters();
    showToast('ลบท่า "' + (target ? target.name : id) + '" ออกจากคลังแล้ว');
  }

  /* ==========================================================================
     3. ตารางจัดการรายการอาหาร (Meals CRUD)
     ========================================================================== */
  function renderMealsTable() {
    const tbody = document.getElementById('meals-tbody');
    if (!tbody || !window.FitCoreData) return;

    const search = (document.getElementById('meal-search').value || '').trim().toLowerCase();
    const goalFilter = document.getElementById('meal-filter-goal').value;
    const meals = window.FitCoreData.getMeals();

    const filtered = meals.filter(function (m) {
      const goalOk =
        goalFilter === 'All' || (Array.isArray(m.goals) && m.goals.indexOf(goalFilter) !== -1);
      const hay = (m.name + ' ' + (m.mealType || '')).toLowerCase();
      const searchOk = !search || hay.indexOf(search) !== -1;
      return goalOk && searchOk;
    });

    if (!filtered.length) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="empty-state">ไม่พบรายการอาหารที่ตรงกับเงื่อนไข</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (m) {
      const goalBadges = (m.goals || []).map(function (g) {
        const cls = g === 'Cut' ? 'badge-warning' : (g === 'Bulk' ? 'badge-primary' : 'badge-success');
        return '<span class="badge ' + cls + '">' + escapeHtml(g) + '</span>';
      }).join(' ');

      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(m.name) + '</strong></td>' +
          '<td>' + escapeHtml(m.mealType || 'มื้ออาหาร') + '</td>' +
          '<td><strong>' + (Number(m.calories) || 0) + '</strong> kcal</td>' +
          '<td>P ' + (Number(m.protein) || 0) + 'g · C ' + (Number(m.carbs) || 0) + 'g · F ' + (Number(m.fat) || 0) + 'g</td>' +
          '<td><div style="display:flex; gap:4px; flex-wrap:wrap;">' + goalBadges + '</div></td>' +
          '<td>' +
            '<div class="action-btns">' +
              '<button type="button" class="btn-outline btn-sm" data-action="edit-meal" data-id="' + escapeHtml(m.id) + '">✏️ แก้ไข</button>' +
              '<button type="button" class="btn-danger-outline" data-action="delete-meal" data-id="' + escapeHtml(m.id) + '">🗑️ ลบ</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function openMealModal(mealId) {
    const backdrop = document.getElementById('meal-modal-backdrop');
    const titleEl = document.getElementById('meal-modal-title');
    if (!backdrop) return;

    const checkboxes = document.querySelectorAll('input[name="meal-goal"]');
    checkboxes.forEach(function (cb) { cb.checked = false; });

    if (mealId) {
      const meal = window.FitCoreData.getMeals().find(function (m) { return m.id === mealId; });
      if (!meal) return;
      titleEl.textContent = 'แก้ไขรายการอาหาร';
      document.getElementById('edit-meal-id').value = meal.id;
      document.getElementById('edit-meal-name').value = meal.name || '';
      document.getElementById('edit-meal-type').value = meal.mealType || 'มื้อกลางวัน';
      document.getElementById('edit-meal-calories').value = meal.calories || 400;
      document.getElementById('edit-meal-protein').value = meal.protein || 25;
      document.getElementById('edit-meal-carbs').value = meal.carbs || 40;
      document.getElementById('edit-meal-fat').value = meal.fat || 10;

      checkboxes.forEach(function (cb) {
        cb.checked = Array.isArray(meal.goals) && meal.goals.indexOf(cb.value) !== -1;
      });
    } else {
      titleEl.textContent = 'เพิ่มรายการอาหารใหม่';
      document.getElementById('edit-meal-id').value = '';
      document.getElementById('meal-edit-form').reset();
      document.getElementById('edit-meal-calories').value = 420;
      document.getElementById('edit-meal-protein').value = 32;
      document.getElementById('edit-meal-carbs').value = 45;
      document.getElementById('edit-meal-fat').value = 12;
      checkboxes.forEach(function (cb) {
        if (cb.value === 'Health') cb.checked = true;
      });
    }

    backdrop.classList.add('show');
  }

  function closeMealModal() {
    const backdrop = document.getElementById('meal-modal-backdrop');
    if (backdrop) backdrop.classList.remove('show');
  }

  function handleSaveMeal(e) {
    e.preventDefault();
    const id = document.getElementById('edit-meal-id').value.trim();
    const goals = [];
    document.querySelectorAll('input[name="meal-goal"]:checked').forEach(function (cb) {
      goals.push(cb.value);
    });
    if (!goals.length) goals.push('Health');

    const payload = {
      name: document.getElementById('edit-meal-name').value.trim(),
      mealType: document.getElementById('edit-meal-type').value,
      calories: Number(document.getElementById('edit-meal-calories').value) || 350,
      protein: Number(document.getElementById('edit-meal-protein').value) || 20,
      carbs: Number(document.getElementById('edit-meal-carbs').value) || 35,
      fat: Number(document.getElementById('edit-meal-fat').value) || 10,
      goals: goals
    };

    const data = window.FitCoreData.getData();
    if (id) {
      const idx = data.meals.findIndex(function (m) { return m.id === id; });
      if (idx !== -1) {
        data.meals[idx] = Object.assign({}, data.meals[idx], payload);
      }
      showToast('อัปเดตเมนู "' + payload.name + '" เรียบร้อย');
    } else {
      data.meals.unshift(Object.assign({ id: 'm_' + Date.now() }, payload));
      showToast('เพิ่มเมนู "' + payload.name + '" เข้าคลังแล้ว');
    }

    window.FitCoreData.saveData(data);
    closeMealModal();
    renderMealsTable();
    refreshCounters();
  }

  function deleteMeal(id) {
    const data = window.FitCoreData.getData();
    const target = data.meals.find(function (m) { return m.id === id; });
    data.meals = data.meals.filter(function (m) { return m.id !== id; });
    window.FitCoreData.saveData(data);
    renderMealsTable();
    refreshCounters();
    showToast('ลบเมนู "' + (target ? target.name : id) + '" ออกจากคลังแล้ว');
  }

  /* ==========================================================================
     4. ตารางจัดการสมาชิก (ดูรายชื่อ, แบน/ปลดแบน, เปลี่ยนสิทธิ์)
     ========================================================================== */
  function renderMembersTable() {
    const tbody = document.getElementById('members-tbody');
    if (!tbody) return;

    const search = (document.getElementById('member-search').value || '').trim().toLowerCase();
    const statusFilter = document.getElementById('member-filter-status').value;
    const members = loadMembers();

    const filtered = members.filter(function (m) {
      const statusOk = statusFilter === 'All' || m.status === statusFilter;
      const hay = (m.name + ' ' + m.email + ' ' + m.rank).toLowerCase();
      const searchOk = !search || hay.indexOf(search) !== -1;
      return statusOk && searchOk;
    });

    if (!filtered.length) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="empty-state">ไม่พบสมาชิกที่ตรงกับเงื่อนไข</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (m) {
      const isBanned = m.status === 'banned';
      const statusBadge = isBanned
        ? '<span class="badge badge-danger">🚫 ถูกแบน</span>'
        : '<span class="badge badge-success">● ปกติ</span>';
      const banBtn = isBanned
        ? '<button type="button" class="btn-success-outline" data-action="toggle-ban" data-id="' + escapeHtml(m.id) + '">✓ ปลดแบน</button>'
        : '<button type="button" class="btn-danger-outline" data-action="toggle-ban" data-id="' + escapeHtml(m.id) + '">🚫 แบน</button>';

      return (
        '<tr>' +
          '<td>' +
            '<strong>' + escapeHtml(m.name) + '</strong>' +
            '<div class="text-muted" style="font-size: 0.78rem;">' + escapeHtml(m.email) + '</div>' +
          '</td>' +
          '<td>Lv.' + (Number(m.level) || 1) + ' <span class="text-muted">(' + escapeHtml(m.rank) + ')</span></td>' +
          '<td><span class="badge badge-primary">' + escapeHtml(m.goal || 'Health') + '</span></td>' +
          '<td>' +
            '<select class="role-select" data-action="change-role" data-id="' + escapeHtml(m.id) + '" aria-label="เปลี่ยนสิทธิ์ของ ' + escapeHtml(m.name) + '">' +
              '<option value="member"' + (m.role === 'member' ? ' selected' : '') + '>Member</option>' +
              '<option value="moderator"' + (m.role === 'moderator' ? ' selected' : '') + '>Moderator</option>' +
              '<option value="admin"' + (m.role === 'admin' ? ' selected' : '') + '>Admin</option>' +
            '</select>' +
          '</td>' +
          '<td>' + statusBadge + '</td>' +
          '<td>' + banBtn + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function toggleMemberBan(memberId) {
    const members = loadMembers();
    const target = members.find(function (m) { return m.id === memberId; });
    if (!target) return;

    target.status = target.status === 'banned' ? 'active' : 'banned';
    saveMembers(members);
    renderMembersTable();
    refreshCounters();
    showToast(
      target.status === 'banned'
        ? 'ระงับการใช้งาน "' + target.name + '" แล้ว'
        : 'ปลดแบนสมาชิก "' + target.name + '" แล้ว'
    );
  }

  function changeMemberRole(memberId, newRole) {
    const members = loadMembers();
    const target = members.find(function (m) { return m.id === memberId; });
    if (!target) return;

    target.role = newRole;
    saveMembers(members);
    showToast('เปลี่ยนสิทธิ์ของ "' + target.name + '" เป็น ' + newRole.toUpperCase() + ' แล้ว');
  }

  /* ==========================================================================
     5. ส่วนลบข้อความที่ไม่เหมาะสมใน Global Chat
     ========================================================================== */
  function renderChatModeration() {
    const container = document.getElementById('chat-mod-list');
    if (!container) return;

    const search = (document.getElementById('chat-search').value || '').trim().toLowerCase();
    const flagFilter = document.getElementById('chat-filter-flag').value;
    const state = loadCommunityState();
    const messages = state.globalMessages || [];

    const filtered = messages.filter(function (msg) {
      const flagged = isFlaggedMessage(msg.text);
      const flagOk = flagFilter === 'All' || flagged;
      const hay = ((msg.senderName || '') + ' ' + (msg.text || '')).toLowerCase();
      const searchOk = !search || hay.indexOf(search) !== -1;
      return flagOk && searchOk;
    });

    if (!filtered.length) {
      container.innerHTML =
        '<div class="empty-state">ไม่มีข้อความใน Global Chat ที่ตรงกับเงื่อนไข</div>';
      return;
    }

    container.innerHTML = filtered.map(function (msg) {
      const flagged = isFlaggedMessage(msg.text);
      return (
        '<div class="chat-mod-item' + (flagged ? ' flagged' : '') + '">' +
          '<div class="chat-mod-content">' +
            '<div class="chat-mod-header">' +
              '<strong>' + escapeHtml(msg.senderName || 'ผู้เล่น') + '</strong>' +
              '<span class="badge badge-primary">Lv.' + (Number(msg.senderLevel) || 1) + '</span>' +
              '<span class="text-muted" style="font-size: 0.78rem;">' + escapeHtml(msg.timestamp || '') + '</span>' +
              (flagged ? '<span class="badge badge-danger">⚠️ ข้อความต้องสงสัย</span>' : '') +
            '</div>' +
            '<div class="chat-mod-text">' + escapeHtml(msg.text) + '</div>' +
          '</div>' +
          '<div class="action-btns">' +
            '<button type="button" class="btn-danger-outline" data-action="delete-chat" data-id="' + escapeHtml(msg.id) + '">🗑️ ลบข้อความ</button>' +
            (flagged
              ? '<button type="button" class="btn-outline btn-sm" data-action="ban-and-delete-chat" data-id="' + escapeHtml(msg.id) + '" data-sender="' + escapeHtml(msg.senderName || '') + '">🚫 แบน + ลบ</button>'
              : '') +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function deleteGlobalMessage(msgId) {
    const state = loadCommunityState();
    state.globalMessages = (state.globalMessages || []).filter(function (m) {
      return m.id !== msgId;
    });
    saveCommunityState(state);
    renderChatModeration();
    refreshCounters();
    showToast('ลบข้อความออกจาก Global Chat เรียบร้อยแล้ว');
  }

  function banSenderAndDeleteMessage(msgId, senderName) {
    if (senderName) {
      const members = loadMembers();
      let found = members.find(function (m) {
        return m.name.toLowerCase() === senderName.toLowerCase();
      });
      if (found) {
        found.status = 'banned';
      } else {
        members.push({
          id: 'm_ban_' + Date.now(),
          name: senderName,
          email: senderName.toLowerCase().replace(/\s+/g, '') + '@fitcore.rpg',
          level: 1,
          rank: 'Bronze Novice',
          goal: 'Health',
          role: 'member',
          status: 'banned'
        });
      }
      saveMembers(members);
      renderMembersTable();
    }
    deleteGlobalMessage(msgId);
    showToast('ลบข้อความและแบนผู้ใช้ "' + (senderName || 'ผู้ส่ง') + '" เรียบร้อย');
  }

  function cleanAllFlaggedMessages() {
    const state = loadCommunityState();
    const before = (state.globalMessages || []).length;
    state.globalMessages = (state.globalMessages || []).filter(function (m) {
      return !isFlaggedMessage(m.text);
    });
    const removed = before - state.globalMessages.length;

    if (removed === 0) {
      showToast('ไม่พบข้อความต้องสงสัยใน Global Chat');
      return;
    }

    saveCommunityState(state);
    renderChatModeration();
    refreshCounters();
    showToast('ล้างข้อความต้องสงสัยออกทั้งหมด ' + removed + ' ข้อความแล้ว');
  }

  function simulateSpamMessage() {
    const samples = [
      { senderName: 'BotPromo88', senderLevel: 1, text: 'แจกเครดิตฟรี เว็บตรงไม่ผ่านเอเย่นต์ กดเลย https://spam-promo.example' },
      { senderName: 'ToxicSpammer99', senderLevel: 2, text: 'ขายยาลดน้ำหนักสูตรเร่งด่วน ทัก @scam999 ลดไวไม่เหนื่อย!' },
      { senderName: 'RudePlayer', senderLevel: 3, text: 'เล่นกากมากไอ้โง่ หยุดเล่นไปเลยไป' }
    ];
    const pick = samples[Math.floor(Math.random() * samples.length)];
    const now = new Date();
    const ts = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    const state = loadCommunityState();
    state.globalMessages.push({
      id: 'g_sim_' + Date.now(),
      senderId: 'sim_' + Date.now(),
      senderName: pick.senderName,
      senderLevel: pick.senderLevel,
      text: pick.text,
      timestamp: ts
    });
    saveCommunityState(state);
    renderChatModeration();
    refreshCounters();
    showToast('เพิ่มข้อความจำลองสำหรับทดสอบการลบแล้ว');
  }

  /* ==========================================================================
     6. System Prompt Box (ตั้งค่าบุคลิก AI Coach)
     ========================================================================== */
  function loadSystemPrompt() {
    const textarea = document.getElementById('ai-system-prompt');
    const metaEl = document.getElementById('system-prompt-meta');
    if (!textarea) return;

    let promptValue = DEFAULT_SYSTEM_PROMPT;
    try {
      const saved = localStorage.getItem(SYSTEM_PROMPT_STORAGE_KEY);
      if (saved && saved.trim()) {
        promptValue = saved;
      }
    } catch (err) {
      console.warn('Admin: ไม่สามารถอ่าน System Prompt จาก localStorage ได้', err);
    }

    textarea.value = promptValue;
    if (metaEl) {
      metaEl.textContent = 'ความยาวปัจจุบัน: ' + promptValue.length + ' ตัวอักษร (บันทึกลง localStorage)';
    }
  }

  function saveSystemPrompt(customText) {
    const textarea = document.getElementById('ai-system-prompt');
    const metaEl = document.getElementById('system-prompt-meta');
    if (!textarea) return;

    const value = (typeof customText === 'string' ? customText : textarea.value).trim() || DEFAULT_SYSTEM_PROMPT;
    textarea.value = value;

    try {
      localStorage.setItem(SYSTEM_PROMPT_STORAGE_KEY, value);
    } catch (err) {
      console.error('Admin: บันทึก System Prompt ไม่สำเร็จ', err);
    }

    if (metaEl) {
      metaEl.textContent = 'บันทึกบุคลิก AI ล่าสุดแล้ว (' + value.length + ' ตัวอักษร)';
    }
    showToast('🧠 บันทึกการตั้งค่าบุคลิก AI Coach เรียบร้อยแล้ว');
  }

  function resetSystemPrompt() {
    saveSystemPrompt(DEFAULT_SYSTEM_PROMPT);
    showToast('↺ คืนค่า System Prompt เริ่มต้นเรียบร้อยแล้ว');
  }

  /* ==========================================================================
     7. สลับแท็บแสดงผล & ผูก Event Listeners
     ========================================================================== */
  function setActiveSection(section) {
    activeSection = section;
    document.querySelectorAll('.section-tab-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-section') === section);
    });

    const map = {
      workouts: document.getElementById('section-workouts'),
      meals: document.getElementById('section-meals'),
      members: document.getElementById('section-members'),
      chat: document.getElementById('section-chat')
    };

    Object.keys(map).forEach(function (key) {
      const el = map[key];
      if (!el) return;
      if (section === 'all' || section === key) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });
  }

  function bindEvents() {
    // ปุ่ม AI Content Generator
    document.getElementById('btn-ai-gen-workout').addEventListener('click', generateWorkoutByAI);
    document.getElementById('btn-ai-gen-meal').addEventListener('click', generateMealByAI);

    // แท็บกรอง Section
    document.querySelectorAll('.section-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveSection(btn.getAttribute('data-section') || 'all');
      });
    });

    // ค้นหาและตัวกรอง
    document.getElementById('workout-search').addEventListener('input', renderWorkoutsTable);
    document.getElementById('workout-filter-cat').addEventListener('change', renderWorkoutsTable);

    document.getElementById('meal-search').addEventListener('input', renderMealsTable);
    document.getElementById('meal-filter-goal').addEventListener('change', renderMealsTable);

    document.getElementById('member-search').addEventListener('input', renderMembersTable);
    document.getElementById('member-filter-status').addEventListener('change', renderMembersTable);

    document.getElementById('chat-search').addEventListener('input', renderChatModeration);
    document.getElementById('chat-filter-flag').addEventListener('change', renderChatModeration);

    // ปุ่มเปิด Modal เพิ่มท่า / เพิ่มเมนู
    document.getElementById('btn-add-workout').addEventListener('click', function () {
      openWorkoutModal(null);
    });
    document.getElementById('btn-add-meal').addEventListener('click', function () {
      openMealModal(null);
    });

    // Modal ท่าออกกำลังกาย
    document.getElementById('close-workout-modal').addEventListener('click', closeWorkoutModal);
    document.getElementById('cancel-workout-modal').addEventListener('click', closeWorkoutModal);
    document.getElementById('workout-edit-form').addEventListener('submit', handleSaveWorkout);
    document.getElementById('workout-modal-backdrop').addEventListener('click', function (e) {
      if (e.target === this) closeWorkoutModal();
    });

    // Modal รายการอาหาร
    document.getElementById('close-meal-modal').addEventListener('click', closeMealModal);
    document.getElementById('cancel-meal-modal').addEventListener('click', closeMealModal);
    document.getElementById('meal-edit-form').addEventListener('submit', handleSaveMeal);
    document.getElementById('meal-modal-backdrop').addEventListener('click', function (e) {
      if (e.target === this) closeMealModal();
    });

    // Global Chat Moderation buttons
    document.getElementById('btn-clean-flagged').addEventListener('click', cleanAllFlaggedMessages);
    document.getElementById('btn-simulate-spam').addEventListener('click', simulateSpamMessage);

    // System Prompt Box buttons
    const savePromptBtn = document.getElementById('btn-save-system-prompt');
    const resetPromptBtn = document.getElementById('btn-reset-system-prompt');
    if (savePromptBtn) {
      savePromptBtn.addEventListener('click', function () {
        saveSystemPrompt();
      });
    }
    if (resetPromptBtn) {
      resetPromptBtn.addEventListener('click', resetSystemPrompt);
    }
    document.querySelectorAll('[data-prompt-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const preset = btn.getAttribute('data-prompt-preset');
        if (preset) saveSystemPrompt(preset);
      });
    });

    // Event Delegation สำหรับปุ่มในตารางและรายการแชท
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');

      if (action === 'edit-workout') openWorkoutModal(id);
      else if (action === 'delete-workout') deleteWorkout(id);
      else if (action === 'edit-meal') openMealModal(id);
      else if (action === 'delete-meal') deleteMeal(id);
      else if (action === 'toggle-ban') toggleMemberBan(id);
      else if (action === 'delete-chat') deleteGlobalMessage(id);
      else if (action === 'ban-and-delete-chat') {
        banSenderAndDeleteMessage(id, btn.getAttribute('data-sender'));
      }
    });

    document.addEventListener('change', function (e) {
      const sel = e.target.closest('[data-action="change-role"]');
      if (!sel) return;
      changeMemberRole(sel.getAttribute('data-id'), sel.value);
    });
  }

  /** เริ่มต้นการทำงานของหน้า Admin Dashboard */
  function init() {
    loadSystemPrompt();
    renderWorkoutsTable();
    renderMealsTable();
    renderMembersTable();
    renderChatModeration();
    refreshCounters();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
