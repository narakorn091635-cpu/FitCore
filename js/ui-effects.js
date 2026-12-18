/**
 * ============================================================================
 * FitCore RPG — Interactive UI Effects (js/ui-effects.js)
 * ============================================================================
 * หน้าที่หลัก:
 * 1. เพิ่มเอฟเฟกต์คลื่นน้ำ (Ripple Effect) เมื่อคลิกปุ่มหลัก ปุ่มรอง และเมนู Sidebar
 * 2. Page Transition: เฟดหน้าจอจางออก (opacity: 0, 0.2s) ก่อนเปลี่ยนหน้าผ่านลิงก์ภายใน
 * 3. Tab Transition: ใส่แอนิเมชันสลับเนื้อหาแท็บ (Login/Register, Leaderboard, Community, Admin)
 * 4. เคารพการตั้งค่า prefers-reduced-motion ของผู้ใช้
 * หมายเหตุ: ไม่แก้ไข id, name หรือ Event Listener เดิมของหน้าเว็บ
 * ============================================================================
 */

(function (window, document) {
  'use strict';

  // Selector ของปุ่มและองค์ประกอบ Interactive ที่ต้องการใส่ Ripple Effect
  const RIPPLE_SELECTOR = [
    '.btn-primary',
    '.btn-outline',
    '.btn-quest',
    '.btn-danger-outline',
    '.auth-tab-btn',
    '.tab-btn',
    '.main-tab-btn',
    '.section-tab-btn',
    '.chip-btn',
    '.quick-chip-btn',
    '.quick-topic-btn',
    '.menu-toggle-btn',
    '.nav-link',
    'button[type="submit"]'
  ].join(', ');

  // Selector ของเนื้อหาหลักที่รองรับ Page Transition
  const MAIN_CONTAINER_SELECTOR = 'main, .main-content, .content-area';

  /** ตรวจสอบว่าผู้ใช้ตั้งค่าลดแอนิเมชันไว้หรือไม่ */
  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /** สร้างคลื่นน้ำกระจายออกจากจุดที่กด */
  function createRipple(target, event) {
    if (!target || target.disabled || prefersReducedMotion()) return;

    const computed = window.getComputedStyle(target);
    if (computed.position === 'static') {
      target.style.position = 'relative';
    }
    if (computed.overflow !== 'hidden') {
      target.style.overflow = 'hidden';
    }

    const rect = target.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height) * 2.1;
    const radius = diameter / 2;

    const hasCoords =
      typeof event.clientX === 'number' &&
      typeof event.clientY === 'number' &&
      (event.clientX !== 0 || event.clientY !== 0);

    const x = hasCoords ? event.clientX - rect.left - radius : rect.width / 2 - radius;
    const y = hasCoords ? event.clientY - rect.top - radius : rect.height / 2 - radius;

    const ripple = document.createElement('span');
    const isPrimary =
      target.classList.contains('btn-primary') ||
      target.classList.contains('btn-quest');

    ripple.className = 'fc-ripple ' + (isPrimary ? 'fc-ripple-light' : 'fc-ripple-cyan');
    ripple.style.width = diameter + 'px';
    ripple.style.height = diameter + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';

    target.appendChild(ripple);

    const cleanup = function () {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    };

    ripple.addEventListener('animationend', cleanup, { once: true });
    window.setTimeout(cleanup, 700);
  }

  /** ผูก Event Delegation บน document เพื่อรองรับปุ่มทั้งหน้าและปุ่มที่สร้างทีหลัง */
  function initRippleEffects() {
    document.addEventListener(
      'pointerdown',
      function (event) {
        if (event.button !== undefined && event.button !== 0) return;
        const target =
          event.target && event.target.closest ? event.target.closest(RIPPLE_SELECTOR) : null;
        if (target) {
          createRipple(target, event);
        }
      },
      { passive: true }
    );
  }

  /** ลบสถานะ leaving ออกหากผู้ใช้กดปุ่ม Back/Forward ของเบราว์เซอร์ (bfcache) */
  function clearLeavingState() {
    document.querySelectorAll(MAIN_CONTAINER_SELECTOR).forEach(function (el) {
      el.classList.remove('fc-page-leaving');
    });
  }

  /** Page Transition: ดักลิงก์เปลี่ยนหน้าใน Sidebar/ภายในเว็บ แล้วเฟดจางออก 0.2s ก่อนเปลี่ยน URL */
  function initPageTransitions() {
    window.addEventListener('pageshow', clearLeavingState);

    document.addEventListener('click', function (event) {
      if (
        prefersReducedMotion() ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link =
        event.target && event.target.closest
          ? event.target.closest('.sidebar a[href], .mobile-topbar a[href], a.nav-link[href], a[href$=".html"]')
          : null;

      if (!link) return;
      if (link.hasAttribute('download')) return;
      if (link.target && link.target !== '_self') return;

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) return;

      let destUrl;
      try {
        destUrl = new URL(link.href, window.location.href);
      } catch (_err) {
        return;
      }

      // ข้ามลิงก์ข้ามโดเมนหรือลิงก์ที่ชี้มาหน้าเดิม
      if (destUrl.origin !== window.location.origin) return;
      if (destUrl.pathname === window.location.pathname && destUrl.search === window.location.search) {
        return;
      }

      const containers = document.querySelectorAll(MAIN_CONTAINER_SELECTOR);
      if (!containers.length) return;

      event.preventDefault();
      containers.forEach(function (el) {
        el.classList.add('fc-page-leaving');
      });

      window.setTimeout(function () {
        window.location.href = destUrl.href;
      }, 200);
    });
  }

  /** เล่นแอนิเมชันกับกล่องเนื้อหาเมื่อสลับแท็บ */
  function animateTabContent(element, variant) {
    if (!element || prefersReducedMotion()) return;
    const animClass = variant === 'slide' ? 'fc-tab-slide' : 'fc-tab-enter';

    element.classList.remove('fc-tab-enter', 'fc-tab-slide');
    // บังคับ reflow เพื่อให้เล่นแอนิเมชันซ้ำได้ทุกครั้งที่กดสลับแท็บ
    void element.offsetWidth;
    element.classList.add(animClass);

    const onEnd = function () {
      element.classList.remove(animClass);
    };
    element.addEventListener('animationend', onEnd, { once: true });
    window.setTimeout(onEnd, 320);
  }

  /** Tab Transition: ดักการกดแท็บในหน้า Login, Leaderboard, Community และ Admin */
  function initTabTransitions() {
    document.addEventListener('click', function (event) {
      if (prefersReducedMotion()) return;
      const target = event.target && event.target.closest ? event.target.closest(
        '.auth-tab-btn, .main-tab-btn, .chat-room-btn, .tab-btn, .section-tab-btn'
      ) : null;

      if (!target) return;

      // รอ 1 animation frame ให้สคริปต์ของหน้านั้นสลับ .hidden หรือ re-render เสร็จก่อน
      window.requestAnimationFrame(function () {
        // 1. แท็บ Login / Register (index.html)
        if (target.classList.contains('auth-tab-btn')) {
          const activeForm = document.querySelector('#login-form:not(.hidden), #register-form:not(.hidden)');
          animateTabContent(activeForm, 'enter');
          return;
        }

        // 2. แท็บหลักใน Community (community.html)
        if (target.classList.contains('main-tab-btn')) {
          const panelId = target.getAttribute('aria-controls');
          const panel = panelId ? document.getElementById(panelId) : null;
          animateTabContent(panel, 'enter');
          return;
        }

        // 3. แท็บสลับห้องแชทใน Community (community.html)
        if (target.classList.contains('chat-room-btn')) {
          const chatArea = document.getElementById('chat-messages-area');
          animateTabContent(chatArea, 'slide');
          return;
        }

        // 4. แท็บกรอง Leaderboard (leaderboard.html)
        if (target.classList.contains('tab-btn')) {
          const podium = document.getElementById('leaderboard-podium');
          const list = document.getElementById('leaderboard-list');
          const tbody = document.getElementById('leaderboard-tbody');
          if (podium || list) {
            animateTabContent(podium, 'enter');
            animateTabContent(list, 'enter');
            return;
          }
          const tableWrap = target.closest('.section-card')
            ? target.closest('.section-card').querySelector('.table-responsive')
            : null;
          animateTabContent(tbody || tableWrap, 'enter');
          return;
        }

        // 5. แท็บกรองหมวดใน Admin (admin.html)
        if (target.classList.contains('section-tab-btn')) {
          document.querySelectorAll('.admin-panel-section:not(.hidden)').forEach(function (sec) {
            if (sec.offsetParent !== null) {
              animateTabContent(sec, 'enter');
            }
          });
        }
      });
    });
  }

  function initAll() {
    initRippleEffects();
    initPageTransitions();
    initTabTransitions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  // เปิด API กลางเผื่อหน้าอื่นเรียกใช้เพิ่ม
  window.FitCoreUI = {
    triggerRipple: createRipple,
    animateTab: animateTabContent
  };
})(window, document);
