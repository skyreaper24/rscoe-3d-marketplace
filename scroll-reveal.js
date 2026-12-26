// =========================================================
// FRAMER SCROLL ZOOM REVEAL PORT (scroll-zoom-reveal-9JxzBS.js)
// 1. Sticky full-viewport Scroll-Zoom-Reveal portal (#scrollZoomPortal):
//    starts framed at scale(0.46) with flanking typography and
//    zooms smoothly into full-bleed scale(1.0) as you scroll.
// 2. Scroll-linked 3D perspective zoom unveil on .zoom-reveal panels.
// =========================================================

export function initScrollZoomReveal() {
  const targets = () => Array.from(document.querySelectorAll('.zoom-reveal'));
  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = window.innerHeight;

    // 1. Dedicated Sticky Scroll-Zoom-Reveal Portal
    const portal = document.getElementById('scrollZoomPortal');
    const frame = document.getElementById('szrFrame');
    const wordL = document.getElementById('szrWordLeft');
    const wordR = document.getElementById('szrWordRight');
    const overlay = document.getElementById('szrOverlay');

    if (portal && frame) {
      const pr = portal.getBoundingClientRect();
      const scrollable = Math.max(1, portal.offsetHeight - vh);
      const rawP = Math.max(0, Math.min(1, -pr.top / scrollable));
      // Smooth cubic-in-out feel
      const ease = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;

      const scale = 0.46 + ease * 0.54;
      const radius = Math.max(0, 34 * (1 - ease));
      frame.style.transform = `scale(${scale.toFixed(4)})`;
      frame.style.borderRadius = `${radius.toFixed(1)}px`;

      if (wordL) {
        wordL.style.transform = `translate3d(${(-ease * 220).toFixed(1)}px, -50%, 0)`;
        wordL.style.opacity = String(Math.max(0, 1 - ease * 1.45).toFixed(3));
      }
      if (wordR) {
        wordR.style.transform = `translate3d(${(ease * 220).toFixed(1)}px, -50%, 0)`;
        wordR.style.opacity = String(Math.max(0, 1 - ease * 1.45).toFixed(3));
      }
      if (overlay) {
        const textP = Math.max(0, Math.min(1, (rawP - 0.38) / 0.42));
        overlay.style.opacity = textP.toFixed(3);
        overlay.style.transform = `translateY(${((1 - textP) * 28).toFixed(1)}px)`;
      }
    }

    // 2. Section & Card 3D Scroll-Zoom-Reveal
    targets().forEach((el) => {
      const r = el.getBoundingClientRect();
      const raw = (vh - r.top) / (vh * 0.58);
      const p = Math.max(0, Math.min(1, raw));
      const ease = 1 - Math.pow(1 - p, 3);

      const scale = 0.80 + ease * 0.20;
      const ty = (1 - ease) * 64;
      const tz = (1 - ease) * -120;
      const rx = (1 - ease) * 9.0;
      const insetPct = (1 - ease) * 5.5;
      const radPx = 24 + (1 - ease) * 16;
      const op = 0.22 + ease * 0.78;

      el.style.transform = `perspective(1350px) translate3d(0px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.clipPath = `inset(${insetPct.toFixed(2)}% ${insetPct.toFixed(2)}% ${insetPct.toFixed(2)}% ${insetPct.toFixed(2)}% round ${radPx.toFixed(0)}px)`;
      el.style.opacity = op.toFixed(3);
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
