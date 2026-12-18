/**
 * ============================================================================
 * FitCore RPG — Interactive UI Effects (js/ui-effects.js)
 * ============================================================================
 * หน้าที่หลัก:
 * 1. เพิ่มเอฟเฟกต์คลื่นน้ำ (Ripple Effect) เมื่อคลิกปุ่มหลัก ปุ่มรอง และเมนู Sidebar
 * 2. ใช้ Event Delegation เพื่อรองรับปุ่มที่ถูกสร้างขึ้นใหม่แบบ Dynamic (เช่น ตาราง/การ์ด)
 * 3. เคารพการตั้งค่า prefers-reduced-motion ของผู้ใช้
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

    // ตรวจสอบให้ปุ่มมี position เพื่อวาง .fc-ripple ด้านในได้ถูกต้อง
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

    // คำนวณตำแหน่งคลิก (รองรับทั้งเมาส์และคีย์บอร์ด)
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

    // ลบ element ทิ้งหลังแอนิเมชันจบเพื่อไม่ให้รก DOM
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
        // เฉพาะปุ่มซ้ายของเมาส์หรือการแตะบนหน้าจอ
        if (event.button !== undefined && event.button !== 0) return;
        const target = event.target && event.target.closest ? event.target.closest(RIPPLE_SELECTOR) : null;
        if (target) {
          createRipple(target, event);
        }
      },
      { passive: true }
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRippleEffects);
  } else {
    initRippleEffects();
  }

  // เปิด API กลางเผื่อหน้าอื่นเรียกใช้เพิ่ม
  window.FitCoreUI = {
    triggerRipple: createRipple
  };
})(window, document);

