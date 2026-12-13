/* Gold in the Cracks release popup and homepage signup.
   The public preorder flow is separate from portfolio access. */
(() => {
  'use strict';
  const BOOK = 'https://goldinthecracksofficial.com/';
  const FOREWORD = BOOK + 'downloads/sonny-von-cleveland-foreword.pdf';
  const CONFIRMED = 'pv-book-preorder-confirmed-v1';
  const LEGACY_CONFIRMED = 'pv-gitc-preorder-confirmed-v1';
  const DISMISSED = 'pv-book-release-dismissed-at-v1';
  const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;
  const RELEASE = Date.parse('2027-02-16T00:00:00-07:00');
  const routes = new Set(['/', '/my-work/', '/resume/', '/contact/', '/teaching-philosophy/']);

  const read = key => {
    try { return localStorage.getItem(key); } catch (_) {
      try { return sessionStorage.getItem(key); } catch (_) { return null; }
    }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, value); } catch (_) {
      try { sessionStorage.setItem(key, value); } catch (_) {}
    }
  };
  const remove = key => {
    try { localStorage.removeItem(key); } catch (_) {}
    try { sessionStorage.removeItem(key); } catch (_) {}
  };
  const subscribed = () => read(CONFIRMED) === '1' || read(LEGACY_CONFIRMED) === '1';
  function eligible(now = Date.now()) {
    const dismissed = Number(read(DISMISSED) || 0);
    return now < RELEASE && !subscribed() &&
      (!dismissed || dismissed > now || now - dismissed >= TWO_WEEKS);
  }
  function directPrivateRoute() {
    return new URLSearchParams(location.search).has('case') ||
      /^#(?:case-|private-library|preview-)/i.test(location.hash);
  }

  function start() {
    if (!routes.has(document.body.dataset.page)) return;
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return;
    dialog.id = 'pv-book-release';
    dialog.tabIndex = -1;
    dialog.setAttribute('aria-labelledby','pv-book-title');
    dialog.setAttribute('aria-describedby','pv-book-description');
    dialog.innerHTML =
      '<button type="button" class="pv-br-close" aria-label="Dismiss book announcement" data-pv-book-dismiss>×</button>' +
      '<div class="pv-br-layout"><div class="pv-br-art"><img src="/assets/img/gitc-cover-front-488.webp" srcset="/assets/img/gitc-cover-front-488.webp 488w, /assets/img/gitc-cover-front-976.webp 976w" sizes="(max-width: 650px) 106px, 338px" alt="Front cover of Gold in the Cracks with Delft-blue flowers and gold seams" width="488" height="765" decoding="async"></div>' +
      '<div class="pv-br-copy"><div class="pv-br-initial"><p class="pv-br-kicker">MY DEBUT MEMOIR · EXIT DOOR PRESS</p>' +
      '<h2 id="pv-book-title">Gold in the Cracks</h2>' +
      '<p class="pv-br-subtitle">A memoir of silence, performance, and repair.</p>' +
      '<p class="pv-br-date">Releasing <time datetime="2027-02-16">February 16, 2027</time></p>' +
      '<p id="pv-book-description">I wrote this memoir and founded Exit Door Press to publish it. Preorders aren’t live yet, but they’re close. Join the list and read the foreword by Sonny Von Cleveland.</p>' +
      '<form id="pv-book-popup-form" class="pv-br-form" data-pv-book-signup method="post" action="/api/preorder">' +
      '<label for="pv-book-email">Email address</label>' +
      '<input id="pv-book-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="Your email address" required aria-describedby="pv-book-consent pv-book-status">' +
      '<div class="pv-br-hp" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<input name="startedAt" type="hidden" value="">' +
      '<button class="pv-br-submit" type="submit">Join the preorder list & read the foreword ↗</button>' +
      '<p id="pv-book-consent">One email when preorders open. <a href="' + BOOK + 'privacy.html" target="_blank" rel="noopener noreferrer">Privacy</a>.</p>' +
      '<p id="pv-book-status" class="pv-book-status" role="status" aria-live="polite"></p></form>' +
      '<div class="pv-br-links"><button type="button" class="pv-br-later" data-pv-book-dismiss>Not now</button>' +
      '<a href="' + BOOK + '" target="_blank" rel="noopener noreferrer">Visit the book website ↗</a></div></div>' +
      '<div class="pv-br-success" hidden><p class="pv-br-kicker">GOLD IN THE CRACKS · FEBRUARY 16, 2027</p>' +
      '<h2 id="pv-book-success-title" tabindex="-1">You’re on the list.</h2>' +
      '<p>I’ll email you when preorders open. Enjoy the foreword by Sonny Von Cleveland.</p>' +
      '<a class="pv-br-submit" href="' + FOREWORD + '" target="_blank" rel="noopener noreferrer">Read the foreword ↗</a>' +
      '<button type="button" class="pv-br-later" data-pv-book-dismiss>Back to the website</button></div>' +
      '</div></div>';
    document.body.append(dialog);

    const initial = dialog.querySelector('.pv-br-initial');
    const success = dialog.querySelector('.pv-br-success');
    const popupForm = dialog.querySelector('#pv-book-popup-form');
    let pending = false, offered = false, confirmedHere = false, previousFocus = null;
    let timerElapsed = false, timer = null;

    function revealSuccess() {
      initial.hidden = true;
      success.hidden = false;
      dialog.setAttribute('aria-labelledby','pv-book-success-title');
      dialog.removeAttribute('aria-describedby');
    }
    function open(manual = false) {
      if (dialog.open) return true;
      if (!manual && (!eligible() || directPrivateRoute())) return false;
      if (document.visibilityState === 'hidden') return false;
      if ([...document.querySelectorAll('dialog[open]')].some(d => d !== dialog)) return false;
      previousFocus = document.activeElement;
      if (subscribed()) revealSuccess();
      try {
        dialog.showModal();
        document.body.classList.add('modal-open');
        dialog.focus({preventScroll:true});
        offered = true;
        if (timer) {clearTimeout(timer);timer = null;}
        return true;
      } catch (_) { return false; }
    }

    function dismiss() {
      if (!pending && dialog.open) dialog.close();
    }
    dialog.querySelectorAll('[data-pv-book-dismiss]').forEach(button => button.addEventListener('click', dismiss));
    dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
    dialog.addEventListener('click', e => {
      e.stopPropagation();
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
      }
    });
    dialog.addEventListener('close', () => {
      if (!subscribed() && !confirmedHere) save(DISMISSED, String(Date.now()));
      document.body.classList.remove('modal-open');
      if (previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll:true});
      previousFocus = null;
    });

    function setConfirmed(form) {
      confirmedHere = true;
      save(CONFIRMED, '1');
      save(LEGACY_CONFIRMED, '1');
      remove(DISMISSED);
      if (form === popupForm) {
        revealSuccess();
        if (dialog.open) dialog.querySelector('#pv-book-success-title')?.focus({preventScroll:true});
      } else {
        form.hidden = true;
        const confirmation = document.getElementById('pv-home-book-success');
        if (confirmation) {
          confirmation.hidden = false;
          confirmation.querySelector('a[href]')?.setAttribute('href',FOREWORD);
          confirmation.focus({preventScroll:true});
        }
        if (dialog.open) dialog.close();
      }
    }

    // Open a new tab in the submit gesture, before awaiting a network response.
    // The foreword loads only if EmailOctopus-backed signup succeeds.
    function reserveTab() {
      try {
        const tab = window.open('about:blank', '_blank');
        if (tab) {
          tab.opener = null;
          tab.document.title = 'Joining the Gold in the Cracks preorder list…';
          tab.document.body.style.cssText =
            'padding:40px 20px;text-align:center;background:#fbf7ed;color:#0b2f5b;font:18px Georgia,serif';
          tab.document.body.textContent = 'Confirming your signup before opening the foreword…';
        }
        return tab;
      } catch (_) { return null; }
    }

    document.querySelectorAll('[data-pv-book-signup]').forEach(form => {
      const status = form.querySelector('[role="status"]');
      const button = form.querySelector('button[type="submit"]');
      const email = form.querySelector('input[name="email"]');
      const started = form.querySelector('input[name="startedAt"]');
      if (!status || !button || !email || !started) return;
      started.value = String(Date.now());
      const originalLabel = button.textContent;
      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (pending || !form.reportValidity()) return;
        if (Date.now() - Number(started.value) < 1200) {
          status.textContent = 'Please try again in a moment.';
          return;
        }
        const forewordTab = reserveTab();
        pending = true;
        button.disabled = true;
        status.textContent = 'Joining the list…';
        try {
          const response = await fetch('/api/preorder', {
            method:'POST', credentials:'same-origin',
            headers:{'Content-Type':'application/json','Accept':'application/json'},
            body:JSON.stringify({
              email:email.value.trim(),
              website:form.elements.namedItem('website')?.value || '',
              startedAt:Number(started.value)
            }),
            signal:AbortSignal.timeout(16000)
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok || result.ok !== true)
            throw new Error(result.message || result.error || 'The signup could not be completed. Please try again.');
          setConfirmed(form);
          if (forewordTab && !forewordTab.closed) {
            try { forewordTab.location.replace(FOREWORD); } catch (_) { /* Fallback link remains visible. */ }
          }
        } catch (error) {
          try { if (forewordTab && !forewordTab.closed) forewordTab.close(); } catch (_) {}
          status.textContent = error instanceof Error &&
            !['TimeoutError','SyntaxError','TypeError'].includes(error.name)
            ? error.message : 'The signup is temporarily unavailable. Please try again.';
        } finally {
          pending = false;
          button.disabled = false;
          button.textContent = originalLabel;
        }
      });
    });

    function eligibleToInterrupt() {
      return !offered && eligible() && !directPrivateRoute() &&
        !document.querySelector('[data-pv-book-signup]:focus-within');
    }
    function maybeOpen() {
      if (eligibleToInterrupt()) open(false);
    }
    function onFirstClick(e) {
      if (!eligibleToInterrupt() || dialog.open) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      // Don't interrupt someone entering their email or working inside another dialog.
      if (e.target.closest('[data-pv-cover], [data-pv-book-signup], input, textarea, select, dialog[open], .skip, .sr-only')) return;
      if (open(false)) {
        // This is the requested first-interaction announcement. Allow the visitor
        // to dismiss it, then activate the original navigation or project action.
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
    document.addEventListener('click', onFirstClick, true);
    document.addEventListener('visibilitychange', () => { if (timerElapsed) maybeOpen(); });
    document.addEventListener('close', () => {
      if (timerElapsed && !offered) queueMicrotask(maybeOpen);
    }, true);
    window.addEventListener('storage', e => {
      if ([CONFIRMED, LEGACY_CONFIRMED].includes(e.key) && e.newValue === '1') {
        confirmedHere = true;
        if (dialog.open && !pending) dialog.close();
      }
    });

    // First click OR five seconds after arrival, whichever happens first.
    timer = setTimeout(() => {timerElapsed = true; maybeOpen();}, 5000);
    window.PVBook = Object.freeze({open: () => open(true)});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();