/* SB Hospital — behaviour for the redesigned pages. No dependencies; every block checks its elements exist. */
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

  // ---- Clinical treatments: tabs (WAI-ARIA tabs pattern) ----
  var tablist = document.querySelector('.sb-tabs');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var select = function (tab, moveFocus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      // Arrow keys: focus the new tab and bring it into view in the
      // sideways-scrolling row on phones (focus() alone may not).
      if (moveFocus) {
        tab.focus();
        if (tab.scrollIntoView && tablist.scrollWidth > tablist.clientWidth) {
          tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
    select(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0], false);
  }

  // ---- English | Tamil switch on one page (History) ----
  // Buttons with aria-pressed show one panel and hide the other.
  // "#tamil" in the address opens the Tamil text directly.
  var langSwitch = document.querySelector('[data-sb-lang]');
  if (langSwitch) {
    var langBtns = Array.prototype.slice.call(langSwitch.querySelectorAll('button[aria-controls]'));
    var showLang = function (btn) {
      langBtns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var panel = document.getElementById(b.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    };
    langBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        showLang(b);
        if (history.replaceState) history.replaceState(null, '', b.dataset.hash ? '#' + b.dataset.hash : location.pathname + location.search);
      });
    });
    var fromHash = langBtns.filter(function (b) { return b.dataset.hash && location.hash === '#' + b.dataset.hash; })[0];
    showLang(fromHash || langBtns[0]);
  }

  // ---- Contact form: checks fields, then posts to contactform.php, which replies "OK" or an error message ----
  var contactForm = document.querySelector('[data-sb-contact]');
  if (contactForm && window.fetch && window.FormData) {
    var status = contactForm.querySelector('.sb-form-status');
    var submit = contactForm.querySelector('.sb-form-submit');
    var fieldMsg = function (el) {
      var l = el.labels[0].textContent.toLowerCase();
      if (el.validity.valueMissing) return 'Please fill in ' + (l.indexOf('your') === 0 ? l : 'the ' + l) + '.';
      if (el.validity.typeMismatch) return 'Please enter a valid email address.';
      if (el.validity.tooShort) return el.labels[0].textContent + ' is too short.';
      return '';
    };
    var showError = function (el, msg) {
      var id = el.id + '-error', p = document.getElementById(id);
      if (!msg) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); if (p) p.remove(); return; }
      if (!p) { p = document.createElement('p'); p.id = id; p.className = 'sb-field-error'; el.parentNode.appendChild(p); }
      p.textContent = msg; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id);
    };
    var fields = Array.prototype.slice.call(contactForm.querySelectorAll('input, textarea'));
    fields.forEach(function (el) {
      el.addEventListener('input', function () { if (el.hasAttribute('aria-invalid')) showError(el, fieldMsg(el)); });
    });
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (el) {
        el.value = el.value.trim() ? el.value : '';
        var msg = fieldMsg(el); showError(el, msg);
        if (msg && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); return; }
      status.className = 'sb-form-status'; status.textContent = 'Sending…'; submit.disabled = true;
      fetch(contactForm.getAttribute('action'), {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        body: new URLSearchParams(new FormData(contactForm))
      }).then(function (r) { return r.text(); }).then(function (txt) {
        if (txt.trim() === 'OK') {
          status.className = 'sb-form-status is-ok';
          status.textContent = 'Thank you. Your message has been sent.';
          contactForm.reset();
        } else {
          status.className = 'sb-form-status is-error';
          status.textContent = txt.trim() || 'Sorry, the message could not be sent. Please call us instead.';
        }
      }).catch(function () {
        status.className = 'sb-form-status is-error';
        status.textContent = 'Sorry, the message could not be sent. Please call us instead.';
      }).then(function () { submit.disabled = false; });
    });
  }

  // ---- Photo dialogs (News & events): a button with data-sb-gallery opens <dialog id> ----
  Array.prototype.slice.call(document.querySelectorAll('[data-sb-gallery]')).forEach(function (btn) {
    var dlg = document.getElementById(btn.getAttribute('data-sb-gallery'));
    if (!dlg || typeof dlg.showModal !== 'function') return;
    btn.addEventListener('click', function () { dlg.showModal(); });
    dlg.querySelector('.sb-gallery-close').addEventListener('click', function () { dlg.close(); });
    // Click on the dark backdrop (outside the dialog box) closes it.
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { btn.focus(); });
    // A link such as news-events.html#sb-g-karaikal (from the homepage) opens that event's photos.
    if (location.hash === '#' + dlg.id) { btn.scrollIntoView({ block: 'center' }); dlg.showModal(); }
  });

  // ---- Photo viewer: a.sb-zoom links (href = full image) open in one shared dialog ----
  var zooms = Array.prototype.slice.call(document.querySelectorAll('a.sb-zoom'));
  var probe = document.createElement('dialog');
  if (zooms.length && typeof probe.showModal === 'function') {
    var svg = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var lb = document.createElement('dialog');
    lb.className = 'sb-lightbox';
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
      '<p class="sb-lightbox-count" aria-live="polite"></p>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="sb-lightbox-prev" type="button" aria-label="Previous photo">' + svg('M15 18l-6-6 6-6') + '</button>' +
      '<button class="sb-lightbox-next" type="button" aria-label="Next photo">' + svg('M9 18l6-6-6-6') + '</button>' +
      '<button class="sb-lightbox-close" type="button" aria-label="Close">' + svg('M18 6L6 18M6 6l12 12') + '</button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption'), lbCount = lb.querySelector('.sb-lightbox-count');
    var current = 0, opener = null;
    if (zooms.length < 2) lb.setAttribute('data-single', '');
    var show = function (i) {
      current = (i + zooms.length) % zooms.length;
      var link = zooms[current], thumb = link.querySelector('img');
      var alt = thumb ? thumb.getAttribute('alt') : '';
      lbImg.src = link.getAttribute('href');
      lbImg.alt = alt;
      lbCap.textContent = alt;
      lbCount.textContent = 'Photo ' + (current + 1) + ' of ' + zooms.length;
    };
    zooms.forEach(function (link, i) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        opener = link;
        show(i);
        lb.showModal();
        lb.querySelector('.sb-lightbox-close').focus();
      });
    });
    lb.querySelector('.sb-lightbox-prev').addEventListener('click', function () { show(current - 1); });
    lb.querySelector('.sb-lightbox-next').addEventListener('click', function () { show(current + 1); });
    lb.querySelector('.sb-lightbox-close').addEventListener('click', function () { lb.close(); });
    // Clicking the dark area around the photo closes the viewer.
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    lb.addEventListener('close', function () { lbImg.removeAttribute('src'); if (opener) opener.focus(); });
  }

  // ---- Header: shadow once the page has scrolled ----
  var header = document.querySelector('.sb-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 4); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
