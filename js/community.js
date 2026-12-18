/**
 * ============================================================================
 * FitCore RPG — Community: Buddy Match & Chat (js/community.js)
 * ============================================================================
 * ทำงานร่วมกับไฟล์กลางของทีม (ไม่แก้ไขไฟล์กลาง):
 * - window.FitCoreData (js/mock-data.js) สำหรับอ่านข้อมูลผู้เล่นปัจจุบัน
 * - window.FitCoreNav (js/nav.js) สำหรับ Navbar/Sidebar
 * จัดเก็บสถานะการจับคู่และประวัติแชทลง localStorage แยกเฉพาะส่วน Community
 * ============================================================================
 */

(function (window, document) {
  'use strict';

  const COMMUNITY_STORAGE_KEY = 'fitcore_community_v1';
  const PENDING_ACCEPT_DELAY_MS = 900;

  // คำอธิบายช่วงเวลาออกกำลังกายให้ตรงกับ profile.html
  const TIME_LABELS = {
    morning: 'ช่วงเช้า (05:00 - 10:00)',
    afternoon: 'ช่วงกลางวัน (11:00 - 15:00)',
    evening: 'ช่วงเย็น (16:00 - 20:00)',
    night: 'ช่วงดึก (20:00 - 23:00)'
  };

  // รายชื่อเพื่อนสมาชิกจำลองในคอมมูนิตี้
  const MOCK_BUDDIES = [
    {
      id: 'b1',
      name: 'ZenithFlow',
      avatar: '🧘',
      level: 9,
      rank: 'Gold Guardian',
      goal: 'Health',
      preferredTime: 'evening',
      streak: 11,
      online: true,
      bio: 'สายเวท + ยืดเหยียดหลังเลิกงาน ชอบชวนกันทำ Plank กับ Push-Up ทุกเย็น'
    },
    {
      id: 'b2',
      name: 'VitalSpark',
      avatar: '⚡',
      level: 6,
      rank: 'Silver Striker',
      goal: 'Health',
      preferredTime: 'evening',
      streak: 7,
      online: true,
      bio: 'เน้นรักษาสุขภาพระยะยาว เล่นเวทบอดี้เวทวันละ 30 นาทีหลัง 5 โมงเย็น'
    },
    {
      id: 'b3',
      name: 'LeanShadow',
      avatar: '🔥',
      level: 10,
      rank: 'Diamond Vanguard',
      goal: 'Cut',
      preferredTime: 'evening',
      streak: 14,
      online: true,
      bio: 'สายลีนไขมัน ชอบ HIIT กับวิ่งโซน 2 ช่วงเย็น ใครอยากมีเพื่อนคุมแคลทักมาเลย'
    },
    {
      id: 'b4',
      name: 'AtlasCore',
      avatar: '🏋️',
      level: 5,
      rank: 'Silver Striker',
      goal: 'Bulk',
      preferredTime: 'evening',
      streak: 6,
      online: false,
      bio: 'กำลังปั้นกล้ามเนื้อและเพิ่มน้ำหนัก ชอบเล่น Compound Lift ช่วงหัวค่ำ'
    },
    {
      id: 'b5',
      name: 'BalanceOne',
      avatar: '🌿',
      level: 4,
      rank: 'Silver Striker',
      goal: 'Health',
      preferredTime: 'morning',
      streak: 5,
      online: true,
      bio: 'ตื่นเช้ามาคาร์ดิโอและสควอทก่อนเริ่มงาน สดชื่นตลอดวัน!'
    },
    {
      id: 'b6',
      name: 'CardioQueen',
      avatar: '🏃‍♀️',
      level: 8,
      rank: 'Gold Guardian',
      goal: 'Cut',
      preferredTime: 'morning',
      streak: 9,
      online: true,
      bio: 'วิ่งเช้า + กระโดดตบเก็บ EXP ทุกวัน หาบัดดี้ปลุกกันตื่นเช้ามาเบิร์น'
    },
    {
      id: 'b7',
      name: 'NovaRunner',
      avatar: '🚀',
      level: 5,
      rank: 'Silver Striker',
      goal: 'Cut',
      preferredTime: 'afternoon',
      streak: 4,
      online: false,
      bio: 'พักเที่ยงหรือช่วงบ่ายชอบซ้อมบอดี้เวทสั้นๆ เน้นเผาผลาญไว'
    },
    {
      id: 'b8',
      name: 'AresTitan',
      avatar: '🛡️',
      level: 12,
      rank: 'Diamond Vanguard',
      goal: 'Bulk',
      preferredTime: 'night',
      streak: 18,
      online: true,
      bio: 'สายดึกประจำยิม! เน้นเพิ่มแรงและกล้ามเนื้ออก-หลัง ใครเล่นดึกมาลุยด้วยกัน'
    },
    {
      id: 'b9',
      name: 'MoonHealth',
      avatar: '🌙',
      level: 7,
      rank: 'Gold Guardian',
      goal: 'Health',
      preferredTime: 'night',
      streak: 10,
      online: true,
      bio: 'เลิกงานดึกเลยออกกำลังกายช่วง 2 ทุ่มขึ้นไป เน้นแข็งแรงและนอนหลับดี'
    }
  ];

  // ประโยคตอบกลับจำลองสำหรับห้องแชท
  const GLOBAL_AUTO_REPLIES = [
    { name: 'LeanShadow', level: 10, text: 'สู้ๆ ครับทุกคน! วันนี้ผมเพิ่งเก็บ Burpees จบไป ได้ EXP มาเพียบ 🔥' },
    { name: 'CardioQueen', level: 8, text: 'เยี่ยมเลย! อย่าลืมดื่มน้ำและยืดเหยียดหลังซ้อมด้วยนะทุกคน 💧' },
    { name: 'AresTitan', level: 12, text: 'ใครยังไม่ได้ทำ Daily Quest รีบมาเก็บด้วยกันนะครับ เดี๋ยวอันดับตก!' },
    { name: 'BalanceOne', level: 4, text: 'วันนี้อากาศดีมาก เหมาะกับการออกไปเดินเร็วเก็บแต้มสุดๆ 💪' }
  ];

  const PRIVATE_AUTO_REPLIES = [
    'รับทราบเลย! วันนี้เรามาเก็บเควสให้ครบไปด้วยกันนะ 💪',
    'สุดยอดมาก! ไว้ช่วงเวลาซ้อมตรงกันเรามาเช็กอินด้วยกันอีกรอบนะ 🔥',
    'ได้เลยบัดดี้! ตอนนี้กำลังวอร์มอัพเตรียมลุยเซ็ตต่อไปอยู่พอดี ⚡',
    'ดีใจที่ได้จับคู่ซ้อมด้วยกันนะ มีท่าไหนอยากแนะนำบอกได้ตลอดเลย!'
  ];

  // สถานะ UI ปัจจุบัน
  let activeMainTab = 'buddy-match'; // 'buddy-match' | 'chat'
  let activeChatRoom = 'global';     // 'global' | buddyId
  let toastTimer = null;
  let lastAnimatedMsgId = null;
  const typingRooms = {};
  const pendingTimers = {};

  /** สร้างข้อมูลเริ่มต้นสำหรับ localStorage */
  function createDefaultState() {
    return {
      matchStatuses: {
        // ตั้งค่าเริ่มต้นให้มีบัดดี้ที่จับคู่แล้ว 1 คน เพื่อให้ทดสอบแชทส่วนตัวได้ทันที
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
          id: 'g3',
          senderId: 'b6',
          senderName: 'CardioQueen',
          senderLevel: 8,
          text: 'เก่งมาก! ใครเป้าหมาย Cut หรือ Health มาหาบัดดี้ซ้อมด้วยกันได้นะ',
          timestamp: '17:42'
        }
      ],
      privateMessages: {
        b1: [
          {
            id: 'p_b1_1',
            senderId: 'b1',
            senderName: 'ZenithFlow',
            senderLevel: 9,
            text: 'สวัสดีบัดดี้! เป้าหมายกับเวลาซ้อมช่วงเย็นเราตรงกันเลย วันนี้วางแผนซ้อมท่าไหนครับ?',
            timestamp: '18:00'
          }
        ]
      }
    };
  }

  /** อ่านข้อมูลจาก localStorage และจัดการคำขอที่ค้างอยู่ */
  function loadState() {
    try {
      const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
      if (!raw) {
        const initial = createDefaultState();
        saveState(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      const state = Object.assign(createDefaultState(), parsed || {});
      state.matchStatuses = state.matchStatuses || {};
      state.globalMessages = Array.isArray(state.globalMessages) ? state.globalMessages : [];
      state.privateMessages = state.privateMessages || {};

      // หากมีคำขอจับคู่ที่รอเกินเวลาที่กำหนดแล้ว (เช่น รีโหลดหน้าระหว่างรอ) ให้เปลี่ยนเป็นจับคู่สำเร็จอัตโนมัติ
      let changed = false;
      Object.keys(state.matchStatuses).forEach(function (buddyId) {
        const record = state.matchStatuses[buddyId];
        if (record && record.status === 'pending' && !pendingTimers[buddyId]) {
          if (Date.now() - (record.updatedAt || 0) >= PENDING_ACCEPT_DELAY_MS) {
            state.matchStatuses[buddyId] = { status: 'matched', updatedAt: Date.now() };
            ensurePrivateWelcome(state, buddyId);
            changed = true;
          }
        }
      });
      if (changed) saveState(state);
      return state;
    } catch (err) {
      console.warn('Community: ไม่สามารถอ่าน localStorage ได้ ใช้ค่าเริ่มต้นแทน', err);
      return createDefaultState();
    }
  }

  /** บันทึกข้อมูลลง localStorage */
  function saveState(state) {
    try {
      localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Community: ไม่สามารถบันทึกข้อมูลลง localStorage ได้', err);
    }
  }

  /** สร้างข้อความทักทายแรกเข้าในแชทส่วนตัวเมื่อจับคู่สำเร็จ */
  function ensurePrivateWelcome(state, buddyId) {
    if (!state.privateMessages[buddyId]) {
      const buddy = getBuddyById(buddyId);
      if (!buddy) return;
      state.privateMessages[buddyId] = [
        {
          id: 'p_welcome_' + buddyId + '_' + Date.now(),
          senderId: buddy.id,
          senderName: buddy.name,
          senderLevel: buddy.level,
          text: 'เย้! จับคู่สำเร็จแล้ว ยินดีที่ได้เป็นบัดดี้สาย ' + buddy.goal + ' ด้วยกันนะ ทักมาชวนซ้อมได้เลย!',
          timestamp: getCurrentTimeStr()
        }
      ];
    }
  }

  /** ดึงข้อมูลผู้ใช้ปัจจุบันจาก FitCoreData */
  function getCurrentUser() {
    if (window.FitCoreData && typeof window.FitCoreData.getUser === 'function') {
      return window.FitCoreData.getUser();
    }
    return {
      name: 'นักรบฟิตคอร์',
      level: 1,
      rank: 'Bronze Novice',
      goal: 'Health',
      preferredTime: 'evening'
    };
  }

  function getBuddyById(id) {
    return MOCK_BUDDIES.find(function (b) { return b.id === id; }) || null;
  }

  function getTimeLabel(timeKey) {
    return TIME_LABELS[timeKey] || TIME_LABELS.evening;
  }

  function getCurrentTimeStr() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getGoalBadgeClass(goal) {
    if (goal === 'Health') return 'badge-success';
    if (goal === 'Cut') return 'badge-warning';
    return 'badge-primary';
  }

  function showToast(message) {
    const toast = document.getElementById('community-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3000);
  }

  /** คำนวณสถานะการจับคู่ของเพื่อนแต่ละคน */
  function getMatchStatus(state, buddyId) {
    const record = state.matchStatuses[buddyId];
    return record ? record.status : 'none';
  }

  function getMatchedBuddies(state) {
    return MOCK_BUDDIES.filter(function (buddy) {
      return getMatchStatus(state, buddy.id) === 'matched';
    });
  }

  /** อัปเดตตัวเลขสรุปบนปุ่ม Tab และแถบโปรไฟล์ */
  function renderSummaries(state) {
    const user = getCurrentUser();
    const matchedBuddies = getMatchedBuddies(state);

    const nameEl = document.getElementById('my-profile-name');
    const goalEl = document.getElementById('my-profile-goal');
    const timeEl = document.getElementById('my-profile-time');
    const summaryBadge = document.getElementById('match-summary-badge');
    const buddyTabCount = document.getElementById('buddy-matched-count');
    const chatTabCount = document.getElementById('chat-rooms-count');

    if (nameEl) nameEl.textContent = user.name || 'นักรบฟิตคอร์';
    if (goalEl) goalEl.textContent = user.goal || 'Health';
    if (timeEl) timeEl.textContent = getTimeLabel(user.preferredTime || 'evening');
    if (summaryBadge) summaryBadge.textContent = '✅ จับคู่แล้ว ' + matchedBuddies.length + ' คน';
    if (buddyTabCount) buddyTabCount.textContent = String(matchedBuddies.length);
    if (chatTabCount) chatTabCount.textContent = String(1 + matchedBuddies.length);
  }

  /** แสดงผลแท็บ 1: Buddy Match */
  function renderBuddyMatch() {
    const state = loadState();
    const user = getCurrentUser();
    const userGoal = user.goal || 'Health';
    const userTime = user.preferredTime || 'evening';

    renderSummaries(state);

    const goalFilter = document.getElementById('filter-goal').value;
    const timeFilter = document.getElementById('filter-time').value;
    const onlyCompatible = document.getElementById('filter-only-compatible').checked;

    // กรองและคำนวณคะแนนความเข้ากัน (ทั้งเป้าหมายและช่วงเวลา)
    const enriched = MOCK_BUDDIES.map(function (buddy) {
      const sameGoal = buddy.goal === userGoal;
      const sameTime = buddy.preferredTime === userTime;
      const compatScore = (sameGoal ? 2 : 0) + (sameTime ? 1 : 0) + (sameGoal && sameTime ? 2 : 0);
      return {
        buddy: buddy,
        sameGoal: sameGoal,
        sameTime: sameTime,
        isCompatible: sameGoal || sameTime,
        compatScore: compatScore
      };
    }).filter(function (item) {
      if (goalFilter !== 'All' && item.buddy.goal !== goalFilter) return false;
      if (timeFilter !== 'All' && item.buddy.preferredTime !== timeFilter) return false;
      if (onlyCompatible && !item.isCompatible) return false;
      return true;
    }).sort(function (a, b) {
      // เรียงคนที่ตรงใจที่สุดขึ้นก่อน
      return b.compatScore - a.compatScore || b.buddy.level - a.buddy.level;
    });

    const resultCountEl = document.getElementById('buddy-result-count');
    if (resultCountEl) {
      resultCountEl.textContent = 'พบเพื่อนสมาชิก ' + enriched.length + ' คน';
    }

    const grid = document.getElementById('buddy-cards-grid');
    if (!grid) return;

    if (enriched.length === 0) {
      grid.innerHTML =
        '<div class="card empty-state-box" style="grid-column: 1 / -1;">' +
          '<div class="empty-state-icon">🔍</div>' +
          '<h3 style="margin-bottom: 6px;">ไม่พบเพื่อนสมาชิกตามเงื่อนไขที่เลือก</h3>' +
          '<p class="text-muted" style="margin-bottom: 16px;">ลองเปลี่ยนเป้าหมาย ช่วงเวลา หรือปิดตัวเลือก "เฉพาะเพื่อนที่ตรงกับฉัน"</p>' +
          '<button type="button" class="btn-outline btn-sm" id="empty-reset-filter-btn">แสดงสมาชิกทั้งหมด</button>' +
        '</div>';
      const emptyBtn = document.getElementById('empty-reset-filter-btn');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', resetFiltersToAll);
      }
      return;
    }

    grid.innerHTML = enriched.map(function (item) {
      const b = item.buddy;
      const status = getMatchStatus(state, b.id);
      const isBothMatch = item.sameGoal && item.sameTime;

      let matchBadgeHtml = '';
      if (isBothMatch) {
        matchBadgeHtml = '<span class="badge badge-primary">✨ ตรงกันทั้งเป้าหมาย &amp; เวลา</span>';
      } else if (item.sameGoal) {
        matchBadgeHtml = '<span class="badge badge-success">🎯 เป้าหมายตรงกัน</span>';
      } else if (item.sameTime) {
        matchBadgeHtml = '<span class="badge badge-warning">⏰ เวลาซ้อมตรงกัน</span>';
      } else {
        matchBadgeHtml = '<span class="badge" style="border-color: var(--border-light); color: var(--text-secondary);">🌐 สมาชิกคอมมูนิตี้</span>';
      }

      let actionHtml = '';
      if (status === 'matched') {
        actionHtml =
          '<div class="status-banner matched">✅ จับคู่สำเร็จแล้ว (Buddy)</div>' +
          '<div class="buddy-actions-row">' +
            '<button type="button" class="btn-primary btn-orange btn-sm" data-action="open-chat" data-id="' + b.id + '">💬 ทักแชทส่วนตัว</button>' +
            '<button type="button" class="btn-outline btn-sm" data-action="unmatch" data-id="' + b.id + '">ยกเลิกจับคู่</button>' +
          '</div>';
      } else if (status === 'pending') {
        actionHtml =
          '<div class="status-banner pending">⏳ ส่งคำขอแล้ว รอการตอบรับ...</div>' +
          '<button type="button" class="btn-outline btn-sm btn-block" disabled style="opacity:0.65; cursor:wait;">กำลังรอเพื่อนตอบรับ</button>';
      } else {
        actionHtml =
          '<button type="button" class="btn-primary btn-orange btn-sm btn-block" data-action="request" data-id="' + b.id + '">🤝 ส่งคำขอจับคู่</button>';
      }

      const cardClasses = [
        'card',
        'card-hover',
        'buddy-card',
        status === 'matched' ? 'is-matched' : '',
        isBothMatch && status !== 'matched' ? 'is-best-match' : ''
      ].filter(Boolean).join(' ');

      return (
        '<article class="' + cardClasses + '">' +
          '<div style="display:flex; flex-direction:column; gap:12px;">' +
            '<div class="buddy-top">' +
              '<div class="buddy-identity">' +
                '<div class="avatar-circle" aria-hidden="true">' +
                  b.avatar +
                  '<span class="online-dot' + (b.online ? ' online' : '') + '" title="' + (b.online ? 'ออนไลน์' : 'ออฟไลน์') + '"></span>' +
                '</div>' +
                '<div class="buddy-name-wrap">' +
                  '<div class="buddy-name">' + escapeHtml(b.name) + '</div>' +
                  '<div class="buddy-rank-line">' + escapeHtml(b.rank) + ' • 🔥 ' + b.streak + ' วันติด</div>' +
                '</div>' +
              '</div>' +
              '<span class="badge badge-primary">Lv.' + b.level + '</span>' +
            '</div>' +

            '<div class="buddy-badges">' +
              matchBadgeHtml +
              '<span class="badge ' + getGoalBadgeClass(b.goal) + '">สาย ' + escapeHtml(b.goal) + '</span>' +
            '</div>' +

            '<div class="buddy-meta-box">' +
              '<div class="buddy-meta-row">' +
                '<span>เป้าหมาย</span>' +
                '<strong>' + escapeHtml(b.goal) + '</strong>' +
              '</div>' +
              '<div class="buddy-meta-row">' +
                '<span>เวลาซ้อม</span>' +
                '<strong>' + escapeHtml(getTimeLabel(b.preferredTime)) + '</strong>' +
              '</div>' +
            '</div>' +

            '<p class="buddy-bio">' + escapeHtml(b.bio) + '</p>' +
          '</div>' +

          '<div class="buddy-actions">' +
            actionHtml +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /** ส่งคำขอจับคู่และจำลองการตอบรับพร้อมอัปเดตสถานะใน localStorage */
  function sendMatchRequest(buddyId) {
    const buddy = getBuddyById(buddyId);
    if (!buddy) return;

    const state = loadState();
    const currentStatus = getMatchStatus(state, buddyId);
    if (currentStatus !== 'none') return;

    state.matchStatuses[buddyId] = { status: 'pending', updatedAt: Date.now() };
    saveState(state);
    renderBuddyMatch();
    if (activeMainTab === 'chat') {
      renderChatSection();
    }
    showToast('📨 ส่งคำขอจับคู่ถึง ' + buddy.name + ' แล้ว กำลังรอการตอบรับ...');

    if (pendingTimers[buddyId]) clearTimeout(pendingTimers[buddyId]);
    pendingTimers[buddyId] = setTimeout(function () {
      const latest = loadState();
      if (getMatchStatus(latest, buddyId) === 'pending') {
        latest.matchStatuses[buddyId] = { status: 'matched', updatedAt: Date.now() };
        ensurePrivateWelcome(latest, buddyId);
        saveState(latest);
        renderBuddyMatch();
        if (activeMainTab === 'chat') {
          renderChatSection();
        }
        showToast('🎉 จับคู่สำเร็จ! คุณและ ' + buddy.name + ' เป็นบัดดี้กันแล้ว');
      }
      delete pendingTimers[buddyId];
    }, PENDING_ACCEPT_DELAY_MS);
  }

  /** ยกเลิกการจับคู่กับเพื่อน */
  function unmatchBuddy(buddyId) {
    const buddy = getBuddyById(buddyId);
    if (!buddy) return;

    const state = loadState();
    delete state.matchStatuses[buddyId];
    saveState(state);

    if (activeChatRoom === buddyId) {
      activeChatRoom = 'global';
    }

    renderBuddyMatch();
    if (activeMainTab === 'chat') {
      renderChatSection();
    }
    showToast('ยกเลิกการจับคู่กับ ' + buddy.name + ' แล้ว');
  }

  /** แสดงผลรายการห้องแชท (Global Chat + Private Chat) */
  function renderChatSidebar(state) {
    const globalList = document.getElementById('global-room-list');
    const privateList = document.getElementById('private-room-list');
    if (!globalList || !privateList) return;

    const globalMsgs = state.globalMessages || [];
    const lastGlobal = globalMsgs[globalMsgs.length - 1];
    const globalPreview = lastGlobal
      ? escapeHtml(lastGlobal.senderName + ': ' + lastGlobal.text)
      : 'ยังไม่มีข้อความ เริ่มทักทายเลย!';

    globalList.innerHTML =
      '<button type="button" class="chat-room-btn' + (activeChatRoom === 'global' ? ' active' : '') + '" data-room="global">' +
        '<span class="chat-room-icon" aria-hidden="true">🌐</span>' +
        '<div class="chat-room-meta">' +
          '<div class="chat-room-title">ห้องแชทส่วนกลาง</div>' +
          '<div class="chat-room-preview">' + globalPreview + '</div>' +
        '</div>' +
        '<span class="badge badge-primary">' + globalMsgs.length + '</span>' +
      '</button>';

    const matchedBuddies = getMatchedBuddies(state);
    if (matchedBuddies.length === 0) {
      privateList.innerHTML =
        '<div class="empty-state-box" style="padding: 18px 10px; background: var(--bg-main); border: 1px dashed var(--border-color); border-radius: var(--radius-md);">' +
          '<div style="font-size: 0.84rem; margin-bottom: 10px;">ยังไม่มีเพื่อนที่จับคู่แล้ว</div>' +
          '<button type="button" class="btn-outline btn-sm" id="goto-match-from-chat">🤝 ไปจับคู่บัดดี้</button>' +
        '</div>';
      const gotoBtn = document.getElementById('goto-match-from-chat');
      if (gotoBtn) {
        gotoBtn.addEventListener('click', function () {
          switchMainTab('buddy-match');
        });
      }
      return;
    }

    privateList.innerHTML = matchedBuddies.map(function (buddy) {
      const msgs = state.privateMessages[buddy.id] || [];
      const lastMsg = msgs[msgs.length - 1];
      const preview = lastMsg
        ? escapeHtml((lastMsg.senderId === 'me' ? 'คุณ: ' : '') + lastMsg.text)
        : 'เริ่มแชทกับบัดดี้ของคุณได้เลย!';

      return (
        '<button type="button" class="chat-room-btn' + (activeChatRoom === buddy.id ? ' active' : '') + '" data-room="' + buddy.id + '">' +
          '<span class="chat-room-icon" aria-hidden="true">' +
            buddy.avatar +
            '<span class="online-dot' + (buddy.online ? ' online' : '') + '"></span>' +
          '</span>' +
          '<div class="chat-room-meta">' +
            '<div class="chat-room-title">' + escapeHtml(buddy.name) + ' <span style="font-size:0.75rem; color:var(--accent-cyan);">Lv.' + buddy.level + '</span></div>' +
            '<div class="chat-room-preview">' + preview + '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');
  }

  /** แสดงผลข้อความในห้องแชทที่เลือกอยู่ */
  function renderActiveChatWindow(state) {
    const titleEl = document.getElementById('chat-active-title');
    const subtitleEl = document.getElementById('chat-active-subtitle');
    const badgeEl = document.getElementById('chat-active-badge');
    const messagesEl = document.getElementById('chat-messages-area');
    const inputEl = document.getElementById('chat-input');
    if (!titleEl || !subtitleEl || !badgeEl || !messagesEl) return;

    let messages = [];

    if (activeChatRoom === 'global') {
      titleEl.textContent = '🌐 ห้องแชทส่วนกลาง (Global Chat)';
      subtitleEl.textContent = 'พูดคุยแลกเปลี่ยนและชวนซ้อมกับสมาชิก FitCore RPG ทุกคน';
      badgeEl.className = 'badge badge-primary';
      badgeEl.textContent = 'Global Room';
      messages = state.globalMessages || [];
      if (inputEl) inputEl.placeholder = 'พิมพ์ข้อความถึงห้องแชทส่วนกลาง...';
    } else {
      const buddy = getBuddyById(activeChatRoom);
      if (!buddy || getMatchStatus(state, buddy.id) !== 'matched') {
        activeChatRoom = 'global';
        renderActiveChatWindow(state);
        return;
      }
      titleEl.textContent = buddy.avatar + ' ' + buddy.name + ' (Lv.' + buddy.level + ')';
      subtitleEl.textContent = 'สาย ' + buddy.goal + ' • ' + getTimeLabel(buddy.preferredTime);
      badgeEl.className = 'badge badge-success';
      badgeEl.textContent = '✅ จับคู่แล้ว (Private)';
      messages = state.privateMessages[buddy.id] || [];
      if (inputEl) inputEl.placeholder = 'พิมพ์ข้อความส่วนตัวถึง ' + buddy.name + '...';
    }

    if (messages.length === 0 && !typingRooms[activeChatRoom]) {
      messagesEl.innerHTML =
        '<div class="empty-state-box">' +
          '<div class="empty-state-icon">💬</div>' +
          '<p>ยังไม่มีข้อความในห้องนี้ พิมพ์ทักทายได้เลย!</p>' +
        '</div>';
      return;
    }

    const msgHtml = messages.map(function (msg) {
      const isMe = msg.senderId === 'me';
      const senderBuddy = isMe ? null : getBuddyById(msg.senderId);
      const avatarSymbol = isMe ? '⚔️' : (senderBuddy ? senderBuddy.avatar : '🛡️');
      const shouldAnimate = msg.id && msg.id === lastAnimatedMsgId;

      return (
        '<div class="chat-msg-row ' + (isMe ? 'is-me' : 'is-other') + (shouldAnimate ? ' msg-slide-in' : '') + '">' +
          '<div class="chat-msg-avatar" aria-hidden="true">' + avatarSymbol + '</div>' +
          '<div class="chat-msg-content">' +
            '<div class="chat-msg-sender">' +
              '<strong>' + escapeHtml(msg.senderName) + '</strong>' +
              '<span class="badge badge-primary" style="padding: 1px 6px; font-size: 0.68rem;">Lv.' + (msg.senderLevel || 1) + '</span>' +
            '</div>' +
            '<div class="chat-bubble">' + escapeHtml(msg.text) + '</div>' +
            '<div class="chat-msg-time">' + escapeHtml(msg.timestamp || '') + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    let typingHtml = '';
    if (typingRooms[activeChatRoom]) {
      const typingName = typingRooms[activeChatRoom];
      typingHtml =
        '<div class="chat-msg-row is-other msg-slide-in">' +
          '<div class="chat-msg-avatar" aria-hidden="true">💬</div>' +
          '<div class="chat-msg-content">' +
            '<div class="chat-msg-sender"><strong>' + escapeHtml(typingName) + '</strong> กำลังพิมพ์...</div>' +
            '<div class="typing-bubble" aria-label="กำลังพิมพ์ข้อความ">' +
              '<span class="typing-dot"></span>' +
              '<span class="typing-dot"></span>' +
              '<span class="typing-dot"></span>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    messagesEl.innerHTML = msgHtml + typingHtml;
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  /** แสดงผลรายชื่อบัดดี้และสมาชิกออนไลน์ฝั่งขวา (Discord Buddy Roster) */
  function renderChatRoster(state) {
    const rosterEl = document.getElementById('chat-buddy-roster');
    if (!rosterEl) return;

    const matchedList = [];
    const inviteList = [];

    MOCK_BUDDIES.slice().sort(function (a, b) {
      return Number(b.online) - Number(a.online) || b.level - a.level;
    }).forEach(function (buddy) {
      const status = getMatchStatus(state, buddy.id);
      if (status === 'matched') {
        matchedList.push(buddy);
      } else {
        inviteList.push({ buddy: buddy, status: status });
      }
    });

    const onlineCount = MOCK_BUDDIES.filter(function (b) { return b.online; }).length;

    const matchedHtml = matchedList.length > 0
      ? matchedList.map(function (b) {
          return (
            '<div class="roster-member-item">' +
              '<div class="roster-member-left">' +
                '<span class="roster-avatar" aria-hidden="true">' +
                  b.avatar +
                  '<span class="online-dot' + (b.online ? ' online' : '') + '"></span>' +
                '</span>' +
                '<div class="roster-info">' +
                  '<div class="roster-name">' +
                    '<span class="status-dot-inline' + (b.online ? ' online' : '') + '"></span>' +
                    '<span>' + escapeHtml(b.name) + '</span>' +
                  '</div>' +
                  '<div class="roster-sub">สาย ' + escapeHtml(b.goal) + ' • ' + (b.online ? 'ออนไลน์' : 'ออฟไลน์') + '</div>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn-primary btn-orange btn-sm" data-action="open-chat" data-id="' + b.id + '">ทักแชท</button>' +
            '</div>'
          );
        }).join('')
      : '<div class="text-muted" style="font-size:0.8rem; padding: 6px 2px;">ยังไม่มีบัดดี้ กดชวนด้านล่างได้เลย!</div>';

    const inviteHtml = inviteList.map(function (entry) {
      const b = entry.buddy;
      const isPending = entry.status === 'pending';
      const actionBtn = isPending
        ? '<button type="button" class="btn-outline btn-sm" disabled style="opacity:0.7; cursor:wait;">รอตอบรับ</button>'
        : '<button type="button" class="btn-primary btn-orange btn-sm" data-action="request" data-id="' + b.id + '">ชวนเป็นบัดดี้</button>';

      return (
        '<div class="roster-member-item">' +
          '<div class="roster-member-left">' +
            '<span class="roster-avatar" aria-hidden="true">' +
              b.avatar +
              '<span class="online-dot' + (b.online ? ' online' : '') + '"></span>' +
            '</span>' +
            '<div class="roster-info">' +
              '<div class="roster-name">' +
                '<span class="status-dot-inline' + (b.online ? ' online' : '') + '"></span>' +
                '<span>' + escapeHtml(b.name) + '</span>' +
              '</div>' +
              '<div class="roster-sub">Lv.' + b.level + ' • สาย ' + escapeHtml(b.goal) + '</div>' +
            '</div>' +
          '</div>' +
          actionBtn +
        '</div>'
      );
    }).join('');

    rosterEl.innerHTML =
      '<div class="roster-header">' +
        '<span style="font-family:var(--font-heading); font-weight:600; font-size:0.95rem;">👥 รายชื่อบัดดี้</span>' +
        '<span class="badge badge-success"><span class="status-dot-inline online" style="margin-right:4px;"></span>ออนไลน์ ' + onlineCount + '</span>' +
      '</div>' +
      '<div>' +
        '<div class="chat-section-label"><span>บัดดี้ของคุณ</span><span>' + matchedList.length + '</span></div>' +
        '<div class="roster-list">' + matchedHtml + '</div>' +
      '</div>' +
      '<div>' +
        '<div class="chat-section-label"><span>สมาชิกในคอมมูนิตี้</span><span>' + inviteList.length + '</span></div>' +
        '<div class="roster-list">' + inviteHtml + '</div>' +
      '</div>';
  }

  /** แสดงผลแท็บ 2: Chat ทั้งหมด */
  function renderChatSection() {
    const state = loadState();
    renderSummaries(state);
    renderChatSidebar(state);
    renderActiveChatWindow(state);
    renderChatRoster(state);
  }

  /** ส่งข้อความใหม่ลงห้องแชทปัจจุบันและบันทึกลง localStorage */
  function handleSendMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;

    const user = getCurrentUser();
    const state = loadState();
    const targetRoom = activeChatRoom;

    const newMsg = {
      id: 'msg_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      senderId: 'me',
      senderName: user.name || 'นักรบฟิตคอร์',
      senderLevel: user.level || 1,
      text: text,
      timestamp: getCurrentTimeStr()
    };

    if (targetRoom === 'global') {
      state.globalMessages.push(newMsg);
    } else {
      if (!state.privateMessages[targetRoom]) {
        state.privateMessages[targetRoom] = [];
      }
      state.privateMessages[targetRoom].push(newMsg);
    }

    lastAnimatedMsgId = newMsg.id;
    saveState(state);
    renderChatSection();
    scheduleSimulatedReply(targetRoom);
  }

  /** จำลองข้อความตอบกลับเพื่อให้ห้องแชทดูมีชีวิตชีวาและบันทึกลง localStorage */
  function scheduleSimulatedReply(roomKey) {
    if (roomKey === 'global') {
      const pick = GLOBAL_AUTO_REPLIES[Math.floor(Math.random() * GLOBAL_AUTO_REPLIES.length)];
      typingRooms[roomKey] = pick.name;
      if (activeMainTab === 'chat') renderActiveChatWindow(loadState());

      setTimeout(function () {
        delete typingRooms[roomKey];
        const latest = loadState();
        const replyId = 'auto_g_' + Date.now();
        latest.globalMessages.push({
          id: replyId,
          senderId: 'npc_global',
          senderName: pick.name,
          senderLevel: pick.level,
          text: pick.text,
          timestamp: getCurrentTimeStr()
        });
        lastAnimatedMsgId = replyId;
        saveState(latest);
        if (activeMainTab === 'chat') {
          renderChatSection();
        }
      }, 950);
    } else {
      const buddy = getBuddyById(roomKey);
      if (!buddy) return;
      typingRooms[roomKey] = buddy.name;
      if (activeMainTab === 'chat') renderActiveChatWindow(loadState());

      setTimeout(function () {
        delete typingRooms[roomKey];
        const latest = loadState();
        const currentBuddy = getBuddyById(roomKey);
        if (!currentBuddy || getMatchStatus(latest, roomKey) !== 'matched') {
          if (activeMainTab === 'chat') renderActiveChatWindow(latest);
          return;
        }
        const replyText = PRIVATE_AUTO_REPLIES[Math.floor(Math.random() * PRIVATE_AUTO_REPLIES.length)];
        if (!latest.privateMessages[roomKey]) latest.privateMessages[roomKey] = [];
        const replyId = 'auto_p_' + Date.now();
        latest.privateMessages[roomKey].push({
          id: replyId,
          senderId: currentBuddy.id,
          senderName: currentBuddy.name,
          senderLevel: currentBuddy.level,
          text: replyText,
          timestamp: getCurrentTimeStr()
        });
        lastAnimatedMsgId = replyId;
        saveState(latest);
        if (activeMainTab === 'chat') {
          renderChatSection();
        }
      }, 950);
    }
  }

  /** สลับระหว่าง 2 แท็บหลัก (Buddy Match / Chat) */
  function switchMainTab(tabName) {
    activeMainTab = tabName === 'chat' ? 'chat' : 'buddy-match';

    const btnBuddy = document.getElementById('tab-btn-buddy');
    const btnChat = document.getElementById('tab-btn-chat');
    const panelBuddy = document.getElementById('panel-buddy-match');
    const panelChat = document.getElementById('panel-chat');

    const isChat = activeMainTab === 'chat';

    if (btnBuddy) {
      btnBuddy.classList.toggle('active', !isChat);
      btnBuddy.setAttribute('aria-selected', String(!isChat));
    }
    if (btnChat) {
      btnChat.classList.toggle('active', isChat);
      btnChat.setAttribute('aria-selected', String(isChat));
    }
    if (panelBuddy) panelBuddy.classList.toggle('hidden', isChat);
    if (panelChat) panelChat.classList.toggle('hidden', !isChat);

    if (isChat) {
      renderChatSection();
      const inputEl = document.getElementById('chat-input');
      if (inputEl) inputEl.focus();
    } else {
      renderBuddyMatch();
    }
  }

  /** ล้างตัวกรองเพื่อดูสมาชิกทั้งหมด */
  function resetFiltersToAll() {
    document.getElementById('filter-goal').value = 'All';
    document.getElementById('filter-time').value = 'All';
    document.getElementById('filter-only-compatible').checked = false;
    renderBuddyMatch();
  }

  /** รีเซ็ตข้อมูลคอมมูนิตี้ใน localStorage กลับเป็นค่าเริ่มต้น */
  function resetCommunityData() {
    Object.keys(pendingTimers).forEach(function (id) {
      clearTimeout(pendingTimers[id]);
      delete pendingTimers[id];
    });
    const fresh = createDefaultState();
    saveState(fresh);
    activeChatRoom = 'global';
    renderBuddyMatch();
    if (activeMainTab === 'chat') {
      renderChatSection();
    }
    showToast('🔄 รีเซ็ตข้อมูลการจับคู่และประวัติแชทเรียบร้อยแล้ว');
  }

  /** ผูก Event Listeners ทั้งหมดในหน้า */
  function bindEvents() {
    // ปุ่มสลับแท็บหลัก
    document.querySelectorAll('.main-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchMainTab(btn.getAttribute('data-tab'));
      });
    });

    // ตัวกรอง Buddy Match (Goal, Time, Only Compatible)
    const goalSelect = document.getElementById('filter-goal');
    const timeSelect = document.getElementById('filter-time');
    const onlyCompatCheckbox = document.getElementById('filter-only-compatible');
    const clearFilterBtn = document.getElementById('clear-filters-btn');

    if (goalSelect) {
      goalSelect.addEventListener('change', function () {
        const user = getCurrentUser();
        if (goalSelect.value !== 'All' && goalSelect.value !== (user.goal || 'Health') && onlyCompatCheckbox) {
          // หากเลือกเป้าหมายต่างจากตนเอง ให้ปลดล็อกการกรองเฉพาะที่ตรงกับฉันเพื่อให้เห็นผลลัพธ์
          if (timeSelect && (timeSelect.value === 'All' || timeSelect.value !== (user.preferredTime || 'evening'))) {
            onlyCompatCheckbox.checked = false;
          }
        }
        renderBuddyMatch();
      });
    }

    if (timeSelect) {
      timeSelect.addEventListener('change', function () {
        const user = getCurrentUser();
        if (timeSelect.value !== 'All' && timeSelect.value !== (user.preferredTime || 'evening') && onlyCompatCheckbox) {
          if (goalSelect && (goalSelect.value === 'All' || goalSelect.value !== (user.goal || 'Health'))) {
            onlyCompatCheckbox.checked = false;
          }
        }
        renderBuddyMatch();
      });
    }

    if (onlyCompatCheckbox) {
      onlyCompatCheckbox.addEventListener('change', renderBuddyMatch);
    }

    if (clearFilterBtn) {
      clearFilterBtn.addEventListener('click', resetFiltersToAll);
    }

    // Event Delegation สำหรับปุ่มในการ์ด Buddy Match
    const buddyGrid = document.getElementById('buddy-cards-grid');
    if (buddyGrid) {
      buddyGrid.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const buddyId = btn.getAttribute('data-id');
        if (!buddyId) return;

        if (action === 'request') {
          sendMatchRequest(buddyId);
        } else if (action === 'unmatch') {
          unmatchBuddy(buddyId);
        } else if (action === 'open-chat') {
          activeChatRoom = buddyId;
          switchMainTab('chat');
        }
      });
    }

    // Event Delegation สำหรับการเลือกห้องแชทด้านซ้าย
    const chatSidebar = document.querySelector('.chat-sidebar-card');
    if (chatSidebar) {
      chatSidebar.addEventListener('click', function (e) {
        const roomBtn = e.target.closest('button[data-room]');
        if (!roomBtn) return;
        activeChatRoom = roomBtn.getAttribute('data-room') || 'global';
        renderChatSection();
        const inputEl = document.getElementById('chat-input');
        if (inputEl) inputEl.focus();
      });
    }

    // Event Delegation สำหรับรายชื่อบัดดี้ฝั่งขวา (ทักแชท / ชวนเป็นบัดดี้)
    const chatRoster = document.getElementById('chat-buddy-roster');
    if (chatRoster) {
      chatRoster.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const buddyId = btn.getAttribute('data-id');
        if (!buddyId) return;

        if (action === 'request') {
          sendMatchRequest(buddyId);
        } else if (action === 'open-chat') {
          activeChatRoom = buddyId;
          renderChatSection();
          const inputEl = document.getElementById('chat-input');
          if (inputEl) inputEl.focus();
        }
      });
    }

    // ปุ่มข้อความด่วน
    document.querySelectorAll('.quick-chip-btn').forEach(function (chip) {
      chip.addEventListener('click', function () {
        const inputEl = document.getElementById('chat-input');
        if (!inputEl) return;
        inputEl.value = chip.getAttribute('data-quick') || '';
        inputEl.focus();
      });
    });

    // ฟอร์มส่งข้อความแชท
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    if (chatForm && chatInput) {
      chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const val = chatInput.value;
        if (!val.trim()) return;
        chatInput.value = '';
        handleSendMessage(val);
        chatInput.focus();
      });
    }

    // ปุ่มรีเซ็ตข้อมูลจำลอง
    const resetBtn = document.getElementById('reset-community-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetCommunityData);
    }
  }

  /** เริ่มต้นทำงานเมื่อ DOM พร้อม */
  function init() {
    bindEvents();
    renderBuddyMatch();
    renderChatSection();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
