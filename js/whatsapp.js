/* SB Hospital: floating WhatsApp chat button, bottom right on every page.
   Self-contained (adds its own styles), so it also works on the old pages that don't load css/site.css.
   Opens a WhatsApp chat with the hospital number, with "Hi, There" typed in. */
(function () {
  'use strict';
  if (document.querySelector('.sb-wa')) return;

  var NUMBER = '917094440531';          // +91 70944 40531
  var MESSAGE = 'Hi, There';

  var css =
    '.sb-wa{position:fixed;right:20px;bottom:20px;z-index:900;display:inline-flex;align-items:center;justify-content:center;' +
    'width:60px;height:60px;border-radius:50%;background:#25d366;color:#fff;text-decoration:none;' +
    'box-shadow:0 6px 20px rgba(20,32,46,.28);transition:transform .2s ease,box-shadow .2s ease}' +
    '.sb-wa:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(20,32,46,.32);color:#fff}' +
    '.sb-wa:focus-visible{outline:3px solid #f5a524;outline-offset:3px}' +
    '.sb-wa svg{width:32px;height:32px;fill:currentColor}' +
    '.sb-wa-label{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}' +
    '@media (min-width:768px){.sb-wa{right:28px;bottom:28px;width:64px;height:64px}.sb-wa svg{width:34px;height:34px}}' +
    '@media (prefers-reduced-motion:reduce){.sb-wa{transition:none}.sb-wa:hover{transform:none}}' +
    '@media print{.sb-wa{display:none}}';

  function add() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var a = document.createElement('a');
    a.className = 'sb-wa';
    a.href = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(MESSAGE);
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.41 9.41 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.07-17.53A11.33 11.33 0 0 0 12.04.63C5.75.63.64 5.74.64 12.02c0 2.01.52 3.97 1.52 5.7L.54 23.37l5.78-1.52a11.36 11.36 0 0 0 5.71 1.46h.01c6.28 0 11.39-5.11 11.4-11.4 0-3.04-1.18-5.9-3.33-8.05z"/></svg>' +
      '<span class="sb-wa-label">Chat with SB Hospital on WhatsApp (opens in a new tab)</span>';
    document.body.appendChild(a);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();
