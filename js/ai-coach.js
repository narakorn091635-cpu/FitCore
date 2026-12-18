/**
 * ============================================================================
 * FitCore RPG — AI Personal Coach Logic (js/ai-coach.js)
 * ============================================================================
 * ทำงานร่วมกับไฟล์กลางของทีม (ไม่แก้ไขไฟล์กลาง):
 * - window.FitCoreData (js/mock-data.js) สำหรับดึงข้อมูลผู้ใช้ ท่าฝึก อาหาร และบันทึกแชทลง localStorage
 * - window.FitCoreNav (js/nav.js) สำหรับ Navbar/Sidebar
 * ============================================================================
 */

(function (window, document) {
  'use strict';

  const TIME_LABELS = {
    morning: 'ช่วงเช้า',
    afternoon: 'ช่วงกลางวัน',
    evening: 'ช่วงเย็น',
    night: 'ช่วงดึก'
  };

  const GOAL_DESCRIPTIONS = {
    Health: 'รักษาสุขภาพและความฟิตสมดุล',
    Cut: 'ลดไขมันและลีนหุ่น',
    Bulk: 'เพิ่มกล้ามเนื้อและพละกำลัง'
  };

  const GENDER_LABELS = {
    male: 'ชาย',
    female: 'หญิง',
    other: 'ไม่ระบุ'
  };

  let isAiTyping = false;
  let toastTimer = null;

  /** ป้องกันอักขระ HTML แปลกปลอม */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** แสดงข้อความแจ้งเตือน Toast */
  function showToast(message) {
    const toast = document.getElementById('coach-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2600);
  }

  /** คำนวณค่าสุขภาพ BMI, BMR, TDEE, แคลอรี่เป้าหมาย และโปรตีนที่แนะนำ */
  function calculateHealthStats(user) {
    const weight = Number(user.weight) || 68;
    const heightCm = Number(user.height) || 173;
    const age = Number(user.age) || 24;
    const gender = user.gender || 'male';
    const goal = user.goal || 'Health';

    const heightM = heightCm / 100;
    const bmi = Number((weight / (heightM * heightM)).toFixed(1));

    // สูตร Mifflin-St Jeor
    let bmr = 10 * weight + 6.25 * heightCm - 5 * age;
    bmr += gender === 'female' ? -161 : 5;
    bmr = Math.round(bmr);

    const tdee = Math.round(bmr * 1.55);

    let targetCalories = tdee;
    let proteinFactor = 1.6;

    if (goal === 'Cut') {
      targetCalories = Math.max(1200, tdee - 450);
      proteinFactor = 2.0;
    } else if (goal === 'Bulk') {
      targetCalories = tdee + 350;
      proteinFactor = 1.8;
    }

    let bmiStatus = 'สมส่วน (เกณฑ์ปกติ)';
    if (bmi < 18.5) bmiStatus = 'น้ำหนักน้อยกว่าเกณฑ์';
    else if (bmi >= 23 && bmi < 25) bmiStatus = 'ท้วมเล็กน้อย';
    else if (bmi >= 25 && bmi < 30) bmiStatus = 'น้ำหนักเกิน / อ้วนระดับ 1';
    else if (bmi >= 30) bmiStatus = 'อ้วนระดับ 2';

    return {
      weight: weight,
      height: heightCm,
      age: age,
      gender: gender,
      goal: goal,
      bmi: bmi,
      bmiStatus: bmiStatus,
      bmr: bmr,
      tdee: tdee,
      targetCalories: targetCalories,
      targetProtein: Math.round(weight * proteinFactor),
      waterMl: Math.round(weight * 35)
    };
  }

  /** อัปเดตแผงสรุปข้อมูลร่างกายและเป้าหมายด้านข้าง */
  function renderProfileSummary() {
    if (!window.FitCoreData) return;
    const user = window.FitCoreData.getUser();
    const workouts = window.FitCoreData.getWorkouts();
    const meals = window.FitCoreData.getMeals();
    const stats = calculateHealthStats(user);

    const goalIcons = { Health: '🌿', Cut: '🔥', Bulk: '💪' };

    document.getElementById('coach-avatar').textContent = goalIcons[stats.goal] || '🛡️';
    document.getElementById('coach-goal-badge').textContent = 'เป้าหมาย: ' + stats.goal;
    document.getElementById('chat-header-goal').textContent = stats.goal;

    document.getElementById('coach-user-name').textContent = user.name || 'นักรบฟิตคอร์';
    document.getElementById('coach-user-rank').textContent =
      'Lv.' + (user.level || 1) + ' • ' + (user.rank || 'Bronze Novice');
    document.getElementById('coach-user-streak').textContent =
      '🔥 Streak ' + (user.streak || 0) + ' วันต่อเนื่อง';

    document.getElementById('coach-weight-height').textContent =
      stats.weight + ' กก. / ' + stats.height + ' ซม.';
    document.getElementById('coach-age-gender').textContent =
      'อายุ ' + stats.age + ' ปี • ' + (GENDER_LABELS[stats.gender] || 'ไม่ระบุ');

    document.getElementById('coach-bmi').textContent = stats.bmi;
    document.getElementById('coach-bmi-status').textContent = stats.bmiStatus;
    document.getElementById('coach-bmr').textContent = stats.bmr.toLocaleString();
    document.getElementById('coach-tdee').textContent = stats.tdee.toLocaleString();

    document.getElementById('coach-preferred-time').textContent =
      TIME_LABELS[user.preferredTime] || 'ช่วงเย็น';
    document.getElementById('coach-target-cal').textContent =
      stats.targetCalories.toLocaleString() + ' kcal';
    document.getElementById('coach-target-protein').textContent =
      stats.targetProtein + ' กรัม/วัน';
    document.getElementById('coach-catalog-count').textContent =
      workouts.length + ' ท่า / ' + meals.length + ' เมนู';
  }

  /** แปลงรายการท่าฝึกเป็นข้อความแนะนำที่อ่านง่าย */
  function formatWorkoutList(items, limit) {
    const selected = items.slice(0, limit || 3);
    return selected
      .map(function (w, idx) {
        const durationOrSet = w.duration
          ? w.duration + ' (' + w.sets + ' เซ็ต × ' + w.reps + ')'
          : w.sets + ' เซ็ต × ' + w.reps;
        return (
          (idx + 1) + '. ' + w.name +
          '\n   • กล้ามเนื้อ: ' + (w.targetMuscle || w.category) +
          ' | ' + durationOrSet +
          ' | เผาผลาญ ~' + w.calories + ' kcal (+' + w.expReward + ' EXP)'
        );
      })
      .join('\n');
  }

  /** แปลงรายการอาหารเป็นข้อความแนะนำที่อ่านง่าย */
  function formatMealList(items, limit) {
    const selected = items.slice(0, limit || 3);
    return selected
      .map(function (m, idx) {
        return (
          (idx + 1) + '. ' + m.name + ' (' + (m.mealType || 'มื้ออาหาร') + ')' +
          '\n   • พลังงาน ' + m.calories + ' kcal | โปรตีน ' + m.protein + 'g • คาร์บ ' + m.carbs + 'g • ไขมัน ' + m.fat + 'g'
        );
      })
      .join('\n');
  }

  /** ตรวจสอบว่าข้อความมีคีย์เวิร์ดใดในรายการหรือไม่ */
  function hasAnyKeyword(text, keywords) {
    return keywords.some(function (kw) {
      return text.indexOf(kw) !== -1;
    });
  }

  /** ระบบจำลองการตอบกลับอัจฉริยะตามคีย์เวิร์ด + บริบทของผู้ใช้ */
  function generateSmartReply(rawInput) {
    const q = String(rawInput || '').trim().toLowerCase();
    const user = window.FitCoreData.getUser();
    const allWorkouts = window.FitCoreData.getWorkouts();
    const allMeals = window.FitCoreData.getMeals();
    const goalMeals = window.FitCoreData.getMeals(user.goal);
    const stats = calculateHealthStats(user);
    const timeText = TIME_LABELS[user.preferredTime] || 'ช่วงเย็น';

    // 1. ทักทาย
    if (
      hasAnyKeyword(q, ['สวัสดี', 'หวัดดี', 'ดีครับ', 'ดีค่ะ', 'hello', 'hi ', 'hey', 'เริ่มคุย']) &&
      q.length < 30
    ) {
      return (
        'สวัสดีครับคุณ ' + (user.name || 'นักรบ') + '! 🤖✨\n' +
        'ตอนนี้คุณอยู่ Lv.' + (user.level || 1) + ' (' + (user.rank || 'Bronze Novice') + ') เป้าหมายสาย ' + stats.goal +
        ' (' + (GOAL_DESCRIPTIONS[stats.goal] || '') + ')\n\n' +
        '💡 วันนี้แนะนำพลังงานประมาณ ' + stats.targetCalories.toLocaleString() + ' kcal และโปรตีน ' + stats.targetProtein + ' กรัมครับ\n' +
        'อยากให้ผมช่วยจัดตารางฝึก หรือแนะนำเมนูอาหารมื้อไหน พิมพ์ถามได้เลย!'
      );
    }

    // 2. คำถามเกี่ยวกับ EXP / Level / เกม
    if (hasAnyKeyword(q, ['exp', 'เวล', 'level', 'เลเวล', 'แรงค์', 'rank', 'แต้ม', 'คุ้ม'])) {
      const remainExp = Math.max(0, (user.maxExp || 500) - (user.exp || 0));
      const topExpWorkouts = allWorkouts.slice().sort(function (a, b) {
        return (b.expReward || 0) - (a.expReward || 0);
      });
      return (
        '⚡ ตอนนี้คุณมี ' + (user.exp || 0) + ' / ' + (user.maxExp || 500) + ' EXP (ขาดอีก ' + remainExp + ' EXP จะอัปเป็น Lv.' + ((user.level || 1) + 1) + '!)\n\n' +
        '🏆 ท่าที่ให้ EXP คุ้มที่สุดในคลังตอนนี้:\n' +
        formatWorkoutList(topExpWorkouts, 3) +
        '\n\nทำครบ 3 ท่านี้แล้วไปกดส่งเควสที่หน้า Dashboard ได้เลยครับ!'
      );
    }

    // 3. วิเคราะห์ร่างกาย / BMI / BMR / TDEE / น้ำหนัก
    if (hasAnyKeyword(q, ['bmi', 'bmr', 'tdee', 'วิเคราะห์', 'ร่างกาย', 'น้ำหนัก', 'ส่วนสูง', 'แคลอรี่วัน', 'ควรกินวันละ'])) {
      return (
        '🧬 ผลวิเคราะห์ร่างกายของคุณ ' + (user.name || 'นักรบ') + ':\n' +
        '• น้ำหนัก ' + stats.weight + ' กก. / ส่วนสูง ' + stats.height + ' ซม. -> BMI = ' + stats.bmi + ' (' + stats.bmiStatus + ')\n' +
        '• BMR (เผาผลาญขณะพัก): ' + stats.bmr.toLocaleString() + ' kcal/วัน\n' +
        '• TDEE (เผาผลาญรวมกิจกรรม): ' + stats.tdee.toLocaleString() + ' kcal/วัน\n\n' +
        '🎯 สำหรับเป้าหมาย ' + stats.goal + ':\n' +
        '• แคลอรี่แนะนำ: ' + stats.targetCalories.toLocaleString() + ' kcal/วัน\n' +
        '• โปรตีนเป้าหมาย: ' + stats.targetProtein + ' กรัม/วัน\n' +
        '• น้ำดื่มที่แนะนำ: ' + stats.waterMl.toLocaleString() + ' มล./วัน (~' + (stats.waterMl / 1000).toFixed(1) + ' ลิตร)'
      );
    }

    // 4. คำถามเฉพาะกลุ่มกล้ามเนื้อ: หน้าท้อง / Core / พุง
    if (hasAnyKeyword(q, ['ท้อง', 'พุง', 'ซิกแพค', 'แกนกลาง', 'แพลงก์', 'core', 'abs', 'plank'])) {
      const coreWorkouts = allWorkouts.filter(function (w) {
        return w.category === 'Core' || /ท้อง|แกนกลาง|plank/i.test(w.name + ' ' + w.targetMuscle);
      });
      const list = coreWorkouts.length ? coreWorkouts : allWorkouts.slice(0, 2);
      return (
        '🛡️ โฟกัสแกนกลางลำตัว & หน้าท้อง (Core):\n' +
        formatWorkoutList(list, 3) +
        '\n\n💡 เคล็ดลับจากโค้ช: เกร็งหน้าท้องเหมือนกำลังจะรับแรงกระแทกเบาๆ ตลอดเวลา หายใจเข้าออกสม่ำเสมอ อย่ากลั้นหายใจ และคุมแคลอรี่ที่ ~' +
        stats.targetCalories.toLocaleString() + ' kcal เพื่อลดไขมันหน้าท้องควบคู่กันครับ'
      );
    }

    // 5. คำถามเฉพาะกลุ่มกล้ามเนื้อ: ขา / ก้น / สควอท
    if (hasAnyKeyword(q, ['ขา', 'ก้น', 'สะโพก', 'สควอท', 'ลันจ์', 'squat', 'lunge', 'leg'])) {
      const legWorkouts = allWorkouts.filter(function (w) {
        return /ขา|ก้น|สะโพก|squat|lunge/i.test(w.name + ' ' + w.targetMuscle);
      });
      const list = legWorkouts.length ? legWorkouts : allWorkouts.slice(0, 3);
      return (
        '🦵 ท่าปั้นช่วงล่าง (ขา & สะโพก) ที่แนะนำ:\n' +
        formatWorkoutList(list, 3) +
        '\n\n💡 เคล็ดลับฟอร์ม: ทิ้งสะโพกไปด้านหลัง รักษาแนวหัวเข่าให้ชี้ไปทิศเดียวกับปลายเท้า และลงน้ำหนักที่ส้นเท้าครับ'
      );
    }

    // 6. คำถามเฉพาะกลุ่มกล้ามเนื้อ: อก / แขน / หลัง / ไหล่ / เวท / เพิ่มกล้าม
    if (hasAnyKeyword(q, ['อก', 'แขน', 'หลัง', 'ไหล่', 'วิดพื้น', 'ดัมเบล', 'กล้าม', 'เวท', 'strength', 'bulk', 'push'])) {
      const strengthWorkouts = allWorkouts.filter(function (w) {
        return w.category === 'Strength';
      });
      const list = strengthWorkouts.length ? strengthWorkouts : allWorkouts.slice(0, 3);
      return (
        '💪 ท่าเวทเทรนนิ่งเสริมกล้ามเนื้อ (Strength) ที่คัดมาให้:\n' +
        formatWorkoutList(list, 3) +
        '\n\n🥩 อย่าลืมเติมโปรตีนให้ถึง ~' + stats.targetProtein + ' กรัม/วัน และพักกล้ามเนื้อมัดเดิมอย่างน้อย 48 ชั่วโมงก่อนซ้อมซ้ำครับ!'
      );
    }

    // 7. เบิร์นไขมัน / ลดน้ำหนัก / คาร์ดิโอ / HIIT
    if (hasAnyKeyword(q, ['เบิร์น', 'เผาผลาญ', 'ลดไขมัน', 'ลดน้ำหนัก', 'ผอม', 'ลีน', 'คาร์ดิโอ', 'hiit', 'cardio', 'burpee', 'cut', 'fat'])) {
      const burnWorkouts = allWorkouts.filter(function (w) {
        return w.category === 'HIIT' || w.category === 'Cardio';
      });
      const list = burnWorkouts.length
        ? burnWorkouts
        : allWorkouts.slice().sort(function (a, b) { return b.calories - a.calories; });
      const cutMeals = window.FitCoreData.getMeals('Cut');
      const mealTip = cutMeals.length ? cutMeals[0].name + ' (' + cutMeals[0].calories + ' kcal)' : 'อาหารโปรตีนสูงไขมันต่ำ';

      return (
        '🔥 สายเผาผลาญ & ลีนไขมัน แนะนำท่าที่เบิร์นสูงดังนี้ครับ:\n' +
        formatWorkoutList(list, 3) +
        '\n\n🍽️ เสริมด้วยเมนูคุมแคลอรี่ เช่น ' + mealTip +
        ' และตั้งเป้ารวมทั้งวันราว ' + Math.max(1200, stats.tdee - 450).toLocaleString() + ' kcal จะเห็นผลไวและไม่โทรมครับ!'
      );
    }

    // 8. โภชนาการ / อาหาร / โปรตีน / มื้อเช้า-กลางวัน-เย็น
    if (hasAnyKeyword(q, ['อาหาร', 'กิน', 'เมนู', 'ข้าว', 'โปรตีน', 'คาร์บ', 'ไขมัน', 'โภชนาการ', 'หิว', 'มื้อ', 'เช้า', 'กลางวัน', 'เที่ยง', 'เย็น', 'ว่าง', 'meal', 'food', 'protein', 'diet'])) {
      let filteredMeals = goalMeals.length ? goalMeals : allMeals;

      if (hasAnyKeyword(q, ['เช้า'])) {
        const morning = allMeals.filter(function (m) { return /เช้า/.test(m.mealType || ''); });
        if (morning.length) filteredMeals = morning;
      } else if (hasAnyKeyword(q, ['กลางวัน', 'เที่ยง'])) {
        const lunch = allMeals.filter(function (m) { return /กลางวัน/.test(m.mealType || ''); });
        if (lunch.length) filteredMeals = lunch;
      } else if (hasAnyKeyword(q, ['เย็น'])) {
        const dinner = allMeals.filter(function (m) { return /เย็น/.test(m.mealType || ''); });
        if (dinner.length) filteredMeals = dinner;
      } else if (hasAnyKeyword(q, ['หลังซ้อม', 'ว่าง', 'เวย์'])) {
        const snack = allMeals.filter(function (m) { return /ว่าง|หลังซ้อม/.test(m.mealType || ''); });
        if (snack.length) filteredMeals = snack;
      }

      return (
        '🥗 เมนูแนะนำสำหรับเป้าหมาย ' + stats.goal + ' (เป้าแคลอรี่ ' + stats.targetCalories.toLocaleString() + ' kcal/วัน • โปรตีน ' + stats.targetProtein + 'g):\n\n' +
        formatMealList(filteredMeals, 3) +
        '\n\n💡 ทริค: พยายามแบ่งโปรตีนให้ได้มื้อละ 25-40 กรัม จะช่วยให้ร่างกายดูดซึมและซ่อมแซมกล้ามเนื้อได้ดีที่สุดครับ'
      );
    }

    // 9. การฟื้นฟู / พักผ่อน / นอน / ปวดเมื่อย / น้ำ
    if (hasAnyKeyword(q, ['พัก', 'นอน', 'เมื่อย', 'ปวด', 'เจ็บ', 'บาดเจ็บ', 'ฟื้นฟู', 'น้ำ', 'ตะคริว', 'rest', 'sleep', 'recovery'])) {
      return (
        '💧 คำแนะนำเรื่องการฟื้นฟูร่างกาย (Recovery):\n' +
        '1. ดื่มน้ำให้ได้ประมาณ ' + stats.waterMl.toLocaleString() + ' มล./วัน และจิบเพิ่มหลังซ้อม 300-500 มล.\n' +
        '2. นอนหลับให้ได้ 7-8 ชั่วโมง เพื่อให้โกรทฮอร์โมนซ่อมแซมกล้ามเนื้อเต็มที่\n' +
        '3. หากปวดล้ากล้ามเนื้อ (DOMS) สามารถยืดเหยียดเบาๆ หรือเดินโซน 2 15-20 นาทีแทนการพักนิ่งทั้งวัน\n' +
        '⚠️ หากปวดแปลบที่ข้อต่อหรือเอ็น ควรหยุดท่าที่กระตุ้นอาการทันทีครับ'
      );
    }

    // 10. จัดตารางฝึก / โปรแกรมวันนี้ / ท่าฝึกทั่วไป
    if (hasAnyKeyword(q, ['ตาราง', 'โปรแกรม', 'จัด', 'วันนี้', 'ท่าฝึก', 'ออกกำลังกาย', 'เล่นอะไร', 'เควส', 'circuit', 'workout', 'plan', 'มือใหม่'])) {
      let prioritized = allWorkouts.slice();
      if (stats.goal === 'Cut') {
        prioritized.sort(function (a, b) { return (b.calories || 0) - (a.calories || 0); });
      } else if (stats.goal === 'Bulk') {
        prioritized.sort(function (a, b) {
          const scoreA = a.category === 'Strength' ? 1 : 0;
          const scoreB = b.category === 'Strength' ? 1 : 0;
          return scoreB - scoreA || (b.expReward || 0) - (a.expReward || 0);
        });
      }

      const top3 = prioritized.slice(0, 3);
      const totalExp = top3.reduce(function (sum, w) { return sum + (Number(w.expReward) || 0); }, 0);
      const totalCal = top3.reduce(function (sum, w) { return sum + (Number(w.calories) || 0); }, 0);

      return (
        '⚔️ ตารางฝึกแนะนำสำหรับ' + timeText + ' (สาย ' + stats.goal + '):\n\n' +
        formatWorkoutList(top3, 3) +
        '\n\n🔥 สรุปผลลัพธ์ชุดนี้: เผาผลาญรวม ~' + totalCal + ' kcal | รับ +' + totalExp + ' EXP\n' +
        'อย่าลืมวอร์มอัพ 5 นาทีก่อนเริ่ม และยืดเหยียดหลังเล่นนะครับ!'
      );
    }

    // 11. กรณีคำถามทั่วไป (Smart Fallback)
    const sampleWorkout = allWorkouts[0];
    const sampleMeal = (goalMeals.length ? goalMeals : allMeals)[0];
    return (
      '🤖 รับทราบคำถามครับ! จากข้อมูลปัจจุบันของคุณ (สาย ' + stats.goal + ' | BMI ' + stats.bmi + ' | เป้า ' + stats.targetCalories.toLocaleString() + ' kcal/วัน):\n\n' +
      (sampleWorkout
        ? '• ลองเริ่มขยับร่างกายด้วยท่า "' + sampleWorkout.name + '" (+' + sampleWorkout.expReward + ' EXP)\n'
        : '') +
      (sampleMeal
        ? '• และเสริมโภชนาการด้วย "' + sampleMeal.name + '" (' + sampleMeal.calories + ' kcal, โปรตีน ' + sampleMeal.protein + 'g)\n\n'
        : '\n') +
      'คุณสามารถพิมพ์ถามเจาะจงได้เลย เช่น "จัดตารางวันนี้", "ท่าฝึกหน้าท้อง", "เมนูมื้อเย็น" หรือ "วิเคราะห์ TDEE"'
    );
  }

  /** สร้าง DOM ของข้อความแชท 1 รายการ */
  function createMessageNode(msg) {
    const row = document.createElement('div');
    const isUser = msg.sender === 'user';
    row.className = 'chat-msg-row ' + (isUser ? 'user' : 'ai');

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = isUser ? '🧑' : '🤖';

    const wrap = document.createElement('div');
    wrap.className = 'msg-bubble-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.innerHTML = escapeHtml(msg.text);

    const meta = document.createElement('div');
    meta.className = 'msg-meta';
    meta.textContent = (isUser ? 'คุณ' : 'FitCore AI Coach') + ' • ' + (msg.timestamp || 'ตอนนี้');

    wrap.appendChild(bubble);
    wrap.appendChild(meta);
    row.appendChild(avatar);
    row.appendChild(wrap);
    return row;
  }

  /** เรนเดอร์ประวัติแชททั้งหมดจาก localStorage */
  function renderChatHistory() {
    const feed = document.getElementById('chat-feed');
    if (!feed || !window.FitCoreData) return;

    const history = window.FitCoreData.getChatHistory();
    feed.innerHTML = '';

    if (!history.length) {
      const user = window.FitCoreData.getUser();
      const welcome = window.FitCoreData.addChatMessage(
        'ai',
        'สวัสดีคุณ ' + (user.name || 'นักรบ') + '! ผมคือ FitCore AI Coach พร้อมช่วยจัดตารางฝึกและเมนูอาหารสาย ' +
        (user.goal || 'Health') + ' ให้คุณแล้ว วันนี้อยากถามเรื่องอะไรดีครับ?'
      );
      feed.appendChild(createMessageNode(welcome));
    } else {
      history.forEach(function (msg) {
        feed.appendChild(createMessageNode(msg));
      });
    }

    feed.scrollTop = feed.scrollHeight;
  }

  /** แสดงแอนิเมชัน AI กำลังพิมพ์ */
  function appendTypingIndicator() {
    const feed = document.getElementById('chat-feed');
    if (!feed) return null;

    const row = document.createElement('div');
    row.className = 'chat-msg-row ai';
    row.id = 'ai-typing-row';

    row.innerHTML =
      '<div class="msg-avatar" aria-hidden="true">🤖</div>' +
      '<div class="msg-bubble-wrap">' +
        '<div class="typing-indicator" aria-label="AI กำลังวิเคราะห์คำตอบ">' +
          '<span class="typing-dot"></span>' +
          '<span class="typing-dot"></span>' +
          '<span class="typing-dot"></span>' +
        '</div>' +
        '<div class="msg-meta">AI Coach กำลังวิเคราะห์ข้อมูลของคุณ...</div>' +
      '</div>';

    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
    return row;
  }

  /** ส่งข้อความถาม AI Coach และบันทึกลง localStorage */
  function handleSendMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text || isAiTyping || !window.FitCoreData) return;

    const feed = document.getElementById('chat-feed');
    const input = document.getElementById('ai-chat-input');
    const sendBtn = document.getElementById('ai-send-btn');

    // บันทึกข้อความผู้ใช้ลง localStorage ทันที
    const userMsg = window.FitCoreData.addChatMessage('user', text);
    if (feed) {
      feed.appendChild(createMessageNode(userMsg));
      feed.scrollTop = feed.scrollHeight;
    }

    if (input) input.value = '';
    isAiTyping = true;
    if (sendBtn) sendBtn.disabled = true;

    const typingNode = appendTypingIndicator();

    setTimeout(function () {
      if (typingNode && typingNode.parentNode) {
        typingNode.parentNode.removeChild(typingNode);
      }

      const replyText = generateSmartReply(text);
      const aiMsg = window.FitCoreData.addChatMessage('ai', replyText);

      if (feed) {
        feed.appendChild(createMessageNode(aiMsg));
        feed.scrollTop = feed.scrollHeight;
      }

      isAiTyping = false;
      if (sendBtn) sendBtn.disabled = false;
      if (input) input.focus();
    }, 520);
  }

  /** ล้างประวัติแชทและรีเซ็ตเป็นข้อความต้อนรับ */
  function clearChatHistory() {
    if (!window.FitCoreData) return;
    const data = window.FitCoreData.getData();
    const user = data.user || {};
    const now = new Date();
    const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    data.chatHistory = [
      {
        id: 'c_reset_' + Date.now(),
        sender: 'ai',
        text:
          'เริ่มบทสนทนาใหม่เรียบร้อยครับคุณ ' + (user.name || 'นักรบ') + '! 🤖\n' +
          'พร้อมวางแผนเควสออกกำลังกายและโภชนาการสาย ' + (user.goal || 'Health') + ' แล้ว ถามมาได้เลย!',
        timestamp: timeStr
      }
    ];
    window.FitCoreData.saveData(data);
    renderChatHistory();
    showToast('ล้างประวัติแชทเรียบร้อยแล้ว');
  }

  /** ผูก Event Listeners ทั้งหมด */
  function bindEvents() {
    const form = document.getElementById('ai-chat-form');
    const input = document.getElementById('ai-chat-input');
    const clearBtn = document.getElementById('clear-chat-btn');

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (input) handleSendMessage(input.value);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', clearChatHistory);
    }

    // ปุ่มหัวข้อยอดนิยมด้านข้าง และปุ่มคำถามแนะนำเหนือช่องพิมพ์
    document.querySelectorAll('[data-prompt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const promptText = btn.getAttribute('data-prompt');
        if (promptText) handleSendMessage(promptText);
      });
    });
  }

  /** เริ่มต้นการทำงานของหน้า AI Coach */
  function init() {
    renderProfileSummary();
    renderChatHistory();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
