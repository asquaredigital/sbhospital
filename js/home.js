/* SB Hospital — homepage behaviour (index.html only). No dependencies. */
(function () {
  'use strict';

  // ---- Header: mobile menu ----
  var menuBtn = document.querySelector('.sb-menu-btn');
  var nav = document.getElementById('sb-nav');
  if (menuBtn && nav) {
    var setOpen = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
    };
    menuBtn.addEventListener('click', function () {
      setOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    // Close on Escape, on a link tap, or when the screen grows to desktop size.
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        menuBtn.focus();
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    var desktop = window.matchMedia('(min-width: 992px)');
    var onChange = function () { if (desktop.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else desktop.addListener(onChange);
  }

  // ---- Hero slider ----
  var slider = document.querySelector('.sb-slider');
  if (slider) {
    var slides = slider.querySelectorAll('.sb-slide');
    var dots = slider.querySelectorAll('.sb-dot');
    var pauseBtn = slider.querySelector('.sb-slider-pause');
    var current = 0;
    var timer = null;
    var DELAY = 6000;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduceMotion;   // no automatic rotation if the visitor asked for less motion
    var hoverPaused = false;

    var show = function (i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === current); });
      dots.forEach(function (d, n) {
        if (n === current) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    };
    var stop = function () { clearInterval(timer); timer = null; };
    var start = function () {
      stop();
      if (!userPaused && !hoverPaused) timer = setInterval(function () { show(current + 1); }, DELAY);
    };
    var setUserPaused = function (p) {
      userPaused = p;
      pauseBtn.classList.toggle('is-paused', p);
      pauseBtn.setAttribute('aria-label', p ? 'Play slides' : 'Pause slides');
      start();
    };

    slider.querySelector('.sb-slider-next').addEventListener('click', function () { show(current + 1); start(); });
    slider.querySelector('.sb-slider-prev').addEventListener('click', function () { show(current - 1); start(); });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); start(); }); });
    pauseBtn.addEventListener('click', function () { setUserPaused(!userPaused); });

    // Pause while keyboard focus is inside the slider. Not on mouse hover: the hero
    // fills most of the screen, so the cursor is nearly always over it. A mouse click
    // on a dot or arrow also moves focus, so only keyboard (focus-visible) focus counts.
    slider.addEventListener('focusin', function (e) {
      var keyboard = true;
      try { keyboard = e.target.matches(':focus-visible'); } catch (err) { /* old browser */ }
      if (keyboard) { hoverPaused = true; stop(); }
    });
    slider.addEventListener('focusout', function (e) {
      if (!slider.contains(e.relatedTarget)) { hoverPaused = false; start(); }
    });

    // Swipe left/right on touch screens; a swipe restarts the timer, like the arrows.
    var startX = null, startY = null;
    slider.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX; startY = e.touches[0].clientY;
    }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        show(current + (dx < 0 ? 1 : -1));
        start();
      }
      startX = null;
    }, { passive: true });

    if (reduceMotion) setUserPaused(true);
    else start();
  }

  // ---- Header: shadow once the page has scrolled ----
  var header = document.querySelector('.sb-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 4); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
